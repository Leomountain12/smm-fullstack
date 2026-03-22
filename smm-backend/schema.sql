-- ============================================
-- SMM RESELLER PLATFORM DATABASE SCHEMA
-- For PostgreSQL / Supabase
-- ============================================

-- Drop existing tables if they exist (be careful in production!)
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS transactions CASCADE;
DROP TABLE IF EXISTS services CASCADE;
DROP TABLE IF EXISTS wallets CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Drop existing types
DROP TYPE IF EXISTS transaction_type CASCADE;
DROP TYPE IF EXISTS transaction_status CASCADE;
DROP TYPE IF EXISTS order_status CASCADE;

-- ============================================
-- CREATE ENUM TYPES
-- ============================================

CREATE TYPE transaction_type AS ENUM ('deposit', 'withdrawal', 'order_payment', 'refund');
CREATE TYPE transaction_status AS ENUM ('pending', 'success', 'failed', 'cancelled');
CREATE TYPE order_status AS ENUM ('pending', 'processing', 'completed', 'cancelled', 'failed');

-- ============================================
-- USERS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    full_name VARCHAR(255),
    hashed_password VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    is_admin BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- WALLETS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS wallets (
    id SERIAL PRIMARY KEY,
    user_id INTEGER UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    balance FLOAT DEFAULT 0.0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- TRANSACTIONS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS transactions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    amount FLOAT NOT NULL,
    type transaction_type NOT NULL,
    status transaction_status DEFAULT 'pending',
    reference VARCHAR(255) UNIQUE NOT NULL,
    description VARCHAR(500),
    payment_method VARCHAR(50),
    meta_data TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- SERVICES TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS services (
    id SERIAL PRIMARY KEY,
    service_id VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    price FLOAT NOT NULL,
    min_quantity INTEGER DEFAULT 1,
    max_quantity INTEGER DEFAULT 10000,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    platform VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- ORDERS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    service_id INTEGER NOT NULL REFERENCES services(id),
    order_reference VARCHAR(255) UNIQUE NOT NULL,
    peakerr_order_id VARCHAR(255),
    quantity INTEGER NOT NULL,
    link VARCHAR(500) NOT NULL,
    amount FLOAT NOT NULL,
    status order_status DEFAULT 'pending',
    start_count INTEGER DEFAULT 0,
    remains INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- CREATE INDEXES FOR PERFORMANCE
-- ============================================

-- Users indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);

-- Transactions indexes
CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_reference ON transactions(reference);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_created_at ON transactions(created_at);

-- Orders indexes
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_reference ON orders(order_reference);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at);

-- Services indexes
CREATE INDEX idx_services_service_id ON services(service_id);
CREATE INDEX idx_services_category ON services(category);
CREATE INDEX idx_services_platform ON services(platform);
CREATE INDEX idx_services_is_active ON services(is_active);

-- Wallets indexes
CREATE INDEX idx_wallets_user_id ON wallets(user_id);

-- ============================================
-- CREATE TRIGGER FOR UPDATED_AT
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply triggers
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_wallets_updated_at BEFORE UPDATE ON wallets
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_transactions_updated_at BEFORE UPDATE ON transactions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- INSERT SAMPLE DATA (OPTIONAL)
-- ============================================

-- Insert sample admin user (password: admin123)
-- Password hash is for 'admin123' using bcrypt
INSERT INTO users (email, username, full_name, hashed_password, is_admin) 
VALUES (
    'admin@smm.com',
    'admin',
    'Admin User',
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewKyBP3gJZJ5ZjWq',
    TRUE
) ON CONFLICT (email) DO NOTHING;

-- Insert sample services (these are examples - will be replaced by Peakerr API)
INSERT INTO services (service_id, name, category, price, min_quantity, max_quantity, platform) VALUES
('1', 'Instagram Followers', 'Instagram', 0.50, 100, 10000, 'instagram'),
('2', 'Instagram Likes', 'Instagram', 0.10, 50, 5000, 'instagram'),
('3', 'YouTube Views', 'YouTube', 0.80, 100, 50000, 'youtube'),
('4', 'Twitter Followers', 'Twitter', 0.60, 50, 10000, 'twitter'),
('5', 'Facebook Page Likes', 'Facebook', 0.40, 100, 5000, 'facebook'),
('6', 'TikTok Followers', 'TikTok', 0.70, 100, 10000, 'tiktok'),
('7', 'Instagram Comments', 'Instagram', 0.20, 10, 1000, 'instagram'),
('8', 'YouTube Subscribers', 'YouTube', 1.00, 50, 10000, 'youtube')
ON CONFLICT (service_id) DO NOTHING;

-- ============================================
-- VERIFY DATABASE SETUP
-- ============================================

-- Check tables
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_type = 'BASE TABLE'
ORDER BY table_name;

-- Count records
SELECT 'users' as table_name, COUNT(*) as count FROM users
UNION ALL
SELECT 'wallets', COUNT(*) FROM wallets
UNION ALL
SELECT 'transactions', COUNT(*) FROM transactions
UNION ALL
SELECT 'services', COUNT(*) FROM services
UNION ALL
SELECT 'orders', COUNT(*) FROM orders;