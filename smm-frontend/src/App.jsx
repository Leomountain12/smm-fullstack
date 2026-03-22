import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { OrderProvider } from './context/OrderContext'

// Layout Components
import DashboardLayout from './components/Layout/DashboardLayout'
import ProtectedRoute from './components/ProtectedRoute'

// Public Pages
import LandingPage from './pages/LandingPage'
import Login from './pages/Login'
import Register from './pages/Register'

// Protected Pages (Dashboard)
import Dashboard from './pages/Dashboard'
import Services from './pages/Services'
import CreateOrder from './pages/CreateOrder'
import OrderHistory from './pages/OrderHistory'
import Wallet from './pages/Wallet'

function App() {
  return (
    <AuthProvider>
      <OrderProvider>
        {/* Toast Notifications */}
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1e293b',
              color: '#fff',
              border: '1px solid #4f46e5',
              borderRadius: '12px',
              padding: '16px',
            },
            success: {
              iconTheme: {
                primary: '#4f46e5',
                secondary: '#fff',
              },
              duration: 3000,
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
              duration: 4000,
            },
            loading: {
              duration: 2000,
            },
          }}
        />
        
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Protected Routes - Require Authentication */}
          <Route element={<ProtectedRoute />}>
            {/* Dashboard Layout with Sidebar */}
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/services" element={<Services />} />
              <Route path="/create-order" element={<CreateOrder />} />
              <Route path="/create-order/:serviceId" element={<CreateOrder />} />
              <Route path="/orders" element={<OrderHistory />} />
              <Route path="/wallet" element={<Wallet />} />
            </Route>
          </Route>
          
          {/* 404 - Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </OrderProvider>
    </AuthProvider>
  )
}

export default App