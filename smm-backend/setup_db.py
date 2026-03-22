#!/usr/bin/env python3
"""
Database Setup Script for SMM Reseller Platform
This script creates all necessary tables and indexes in PostgreSQL/Supabase
"""

import os
import sys
import psycopg2
from psycopg2 import sql
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT
from dotenv import load_dotenv
import argparse
import logging

# Set up logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# Load environment variables
load_dotenv()

def get_database_url():
    """Get database URL from environment variables"""
    database_url = os.getenv("DATABASE_URL")
    
    if not database_url:
        logger.error("DATABASE_URL not found in .env file")
        logger.info("Please set DATABASE_URL in your .env file")
        logger.info("Example: DATABASE_URL=postgresql://postgres:password@localhost:5432/smm_platform")
        sys.exit(1)
    
    return database_url

def parse_database_url(url):
    """Parse database URL to extract components"""
    # Handle postgresql:// or postgres://
    if url.startswith("postgresql://"):
        url = url.replace("postgresql://", "")
    elif url.startswith("postgres://"):
        url = url.replace("postgres://", "")
    
    parts = url.split("@")
    if len(parts) != 2:
        return None, None, None, None
    
    auth_parts = parts[0].split(":")
    if len(auth_parts) != 2:
        return None, None, None, None
    
    username = auth_parts[0]
    password = auth_parts[1]
    
    host_parts = parts[1].split("/")
    if len(host_parts) < 2:
        return None, None, None, None
    
    host_port = host_parts[0]
    database = host_parts[1]
    
    # Extract host and port
    if ":" in host_port:
        host, port = host_port.split(":")
    else:
        host = host_port
        port = "5432"
    
    return username, password, host, port, database

def create_database_if_not_exists(database_url):
    """Create database if it doesn't exist"""
    username, password, host, port, database = parse_database_url(database_url)
    
    if not all([username, password, host, port, database]):
        logger.error("Invalid DATABASE_URL format")
        return False
    
    try:
        # Connect to default postgres database
        conn = psycopg2.connect(
            dbname="postgres",
            user=username,
            password=password,
            host=host,
            port=port
        )
        conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
        cursor = conn.cursor()
        
        # Check if database exists
        cursor.execute("SELECT 1 FROM pg_database WHERE datname = %s", (database,))
        exists = cursor.fetchone()
        
        if not exists:
            logger.info(f"Creating database: {database}")
            cursor.execute(sql.SQL("CREATE DATABASE {}").format(sql.Identifier(database)))
            logger.info(f"Database {database} created successfully")
        else:
            logger.info(f"Database {database} already exists")
        
        cursor.close()
        conn.close()
        return True
    
    except Exception as e:
        logger.error(f"Error creating database: {str(e)}")
        return False

def read_schema_file():
    """Read the schema.sql file"""
    schema_path = os.path.join(os.path.dirname(__file__), "schema.sql")
    
    if not os.path.exists(schema_path):
        logger.error(f"schema.sql not found at {schema_path}")
        logger.info("Please ensure schema.sql exists in the same directory as setup_db.py")
        return None
    
    try:
        with open(schema_path, 'r', encoding='utf-8') as f:
            schema_sql = f.read()
        logger.info(f"Successfully read schema.sql ({len(schema_sql)} characters)")
        return schema_sql
    except Exception as e:
        logger.error(f"Error reading schema.sql: {str(e)}")
        return None

def execute_sql_script(conn, sql_script):
    """Execute SQL script with error handling"""
    cursor = conn.cursor()
    
    # Split the script into individual statements
    # Simple split by semicolon, but be careful with comments and strings
    statements = []
    current_statement = []
    in_string = False
    string_char = None
    in_comment = False
    
    for line in sql_script.split('\n'):
        i = 0
        while i < len(line):
            char = line[i]
            
            # Handle string literals
            if char in ["'", '"'] and not in_comment:
                if not in_string:
                    in_string = True
                    string_char = char
                elif char == string_char:
                    in_string = False
                    string_char = None
            
            # Handle comments
            if not in_string:
                if line[i:i+2] == '--':
                    in_comment = True
                    break
                elif char == '\n':
                    in_comment = False
            
            if not in_comment and not (in_string and char == ';'):
                current_statement.append(char)
            
            if char == ';' and not in_string and not in_comment:
                stmt = ''.join(current_statement).strip()
                if stmt and not stmt.startswith('--'):
                    statements.append(stmt)
                current_statement = []
            
            i += 1
        
        if current_statement:
            current_statement.append('\n')
    
    # Execute each statement
    successful = 0
    failed = 0
    
    for i, stmt in enumerate(statements, 1):
        if not stmt:
            continue
        
        try:
            cursor.execute(stmt)
            if not conn.autocommit:
                conn.commit()
            successful += 1
            logger.debug(f"Executed statement {i}/{len(statements)}")
        except Exception as e:
            logger.warning(f"Error in statement {i}: {str(e)[:100]}")
            logger.debug(f"Statement: {stmt[:200]}")
            failed += 1
            if not conn.autocommit:
                conn.rollback()
    
    cursor.close()
    return successful, failed

def setup_database(reset=False):
    """Main function to set up the database"""
    logger.info("=" * 60)
    logger.info("SMM Reseller Platform - Database Setup")
    logger.info("=" * 60)
    
    # Get database URL
    database_url = get_database_url()
    logger.info(f"Using database: {database_url.split('@')[1] if '@' in database_url else database_url}")
    
    # Create database if it doesn't exist
    if not create_database_if_not_exists(database_url):
        logger.error("Failed to create database")
        return False
    
    # Connect to the target database
    try:
        conn = psycopg2.connect(database_url)
        conn.autocommit = False
        
        logger.info("Connected to database successfully")
        
        # Read schema file
        schema_sql = read_schema_file()
        if not schema_sql:
            return False
        
        # If reset flag is set, drop all tables first
        if reset:
            logger.warning("RESET MODE: Dropping all existing tables...")
            cursor = conn.cursor()
            cursor.execute("""
                DO $$ DECLARE
                    r RECORD;
                BEGIN
                    FOR r IN (SELECT tablename FROM pg_tables WHERE schemaname = 'public') LOOP
                        EXECUTE 'DROP TABLE IF EXISTS ' || quote_ident(r.tablename) || ' CASCADE';
                    END LOOP;
                END $$;
            """)
            conn.commit()
            cursor.close()
            logger.info("All tables dropped")
        
        # Execute the schema
        logger.info("Creating database schema...")
        successful, failed = execute_sql_script(conn, schema_sql)
        
        if failed > 0:
            logger.warning(f"Completed with {failed} errors")
        
        conn.commit()
        conn.close()
        
        logger.info(f"Database setup completed! {successful} statements executed successfully")
        
        # Verify tables
        verify_tables(database_url)
        
        return True
    
    except Exception as e:
        logger.error(f"Error setting up database: {str(e)}")
        return False

def verify_tables(database_url):
    """Verify that all required tables were created"""
    try:
        conn = psycopg2.connect(database_url)
        cursor = conn.cursor()
        
        required_tables = ['users', 'wallets', 'transactions', 'services', 'orders']
        
        cursor.execute("""
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
            AND table_type = 'BASE TABLE'
        """)
        
        existing_tables = [row[0] for row in cursor.fetchall()]
        
        logger.info("\n" + "=" * 60)
        logger.info("VERIFICATION RESULTS:")
        logger.info("=" * 60)
        
        for table in required_tables:
            if table in existing_tables:
                # Get row count
                cursor.execute(f"SELECT COUNT(*) FROM {table}")
                count = cursor.fetchone()[0]
                logger.info(f"✓ {table} table exists ({count} records)")
            else:
                logger.error(f"✗ {table} table is missing")
        
        # Check indexes
        cursor.execute("""
            SELECT tablename, indexname 
            FROM pg_indexes 
            WHERE schemaname = 'public'
        """)
        
        indexes = cursor.fetchall()
        logger.info(f"\nTotal indexes: {len(indexes)}")
        
        cursor.close()
        conn.close()
        
    except Exception as e:
        logger.error(f"Error verifying tables: {str(e)}")

def main():
    """Main entry point"""
    parser = argparse.ArgumentParser(description='Setup database for SMM Reseller Platform')
    parser.add_argument('--reset', action='store_true', help='Reset database (drop all existing tables)')
    parser.add_argument('--verify', action='store_true', help='Verify database setup')
    
    args = parser.parse_args()
    
    if args.verify:
        verify_tables(get_database_url())
    else:
        success = setup_database(reset=args.reset)
        if success:
            logger.info("\n✓ Database setup completed successfully!")
            logger.info("\nNext steps:")
            logger.info("1. Update your .env file with correct credentials")
            logger.info("2. Run the backend: python run.py")
            logger.info("3. Or run: uvicorn app.main:app --reload")
        else:
            logger.error("\n✗ Database setup failed!")
            sys.exit(1)

if __name__ == "__main__":
    main()