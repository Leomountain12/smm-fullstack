// import React, { createContext, useState, useContext, useEffect } from 'react'
// import api from '../services/api'
// import toast from 'react-hot-toast'

// const AuthContext = createContext()

// export const useAuth = () => {
//   const context = useContext(AuthContext)
//   if (!context) {
//     throw new Error('useAuth must be used within AuthProvider')
//   }
//   return context
// }

// export const AuthProvider = ({ children }) => {
//   const [user, setUser] = useState(null)
//   const [loading, setLoading] = useState(true)
//   const [token, setToken] = useState(localStorage.getItem('token'))

//   useEffect(() => {
//     if (token) {
//       fetchUser()
//     } else {
//       setLoading(false)
//     }
//   }, [token])

//   const fetchUser = async () => {
//     try {
//       // Always fetch fresh user data from backend
//       const response = await api.get('/api/auth/me')
//       setUser(response.data)
//     } catch (error) {
//       console.error('Fetch user error:', error)
//       // If token is invalid, clear it
//       if (error.response?.status === 401) {
//         logout()
//       }
//     } finally {
//       setLoading(false)
//     }
//   }

//   const login = async (email, password) => {
//     try {
//       const response = await api.post('/api/auth/login', { email, password })
      
//       const { access_token } = response.data
//       localStorage.setItem('token', access_token)
//       setToken(access_token)
      
//       // Fetch fresh user data
//       const userResponse = await api.get('/api/auth/me')
//       setUser(userResponse.data)
      
//       toast.success('Login successful!')
//       return { success: true }
//     } catch (error) {
//       toast.error(error.response?.data?.detail || 'Login failed')
//       return { success: false, error: error.response?.data?.detail }
//     }
//   }

//   const register = async (userData) => {
//     try {
//       await api.post('/api/auth/register', userData)
//       toast.success('Registration successful! Please login.')
//       return { success: true }
//     } catch (error) {
//       toast.error(error.response?.data?.detail || 'Registration failed')
//       return { success: false, error: error.response?.data?.detail }
//     }
//   }

//   const logout = () => {
//     localStorage.removeItem('token')
//     setToken(null)
//     setUser(null)
//     toast.success('Logged out successfully')
//   }

//   const refreshUser = async () => {
//     try {
//       const response = await api.get('/api/auth/me')
//       setUser(response.data)
//       return response.data
//     } catch (error) {
//       console.error('Failed to refresh user:', error)
//       return null
//     }
//   }

//   const value = {
//     user,
//     login,
//     register,
//     logout,
//     refreshUser,
//     loading,
//     isAuthenticated: !!token && !!user
//   }

//   return (
//     <AuthContext.Provider value={value}>
//       {children}
//     </AuthContext.Provider>
//   )
// }

import React, { createContext, useState, useContext, useEffect } from 'react'
import api from '../services/api'
import toast from 'react-hot-toast'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [token, setToken] = useState(localStorage.getItem('token'))

  // Fetch user data when token exists
  useEffect(() => {
    if (token) {
      fetchUser()
    } else {
      setLoading(false)
    }
  }, [token])

  // Fetch current user from backend
  const fetchUser = async () => {
    try {
      const response = await api.get('/api/auth/me')
      setUser(response.data)
    } catch (error) {
      console.error('Fetch user error:', error)
      // If token is invalid, clear it
      if (error.response?.status === 401) {
        logout()
      }
    } finally {
      setLoading(false)
    }
  }

  // Login user with email and password
  const login = async (email, password) => {
    try {
      // Create form data for OAuth2 password flow
      const formData = new URLSearchParams()
      formData.append('username', email)  // Backend expects 'username' field
      formData.append('password', password)
      
      const response = await api.post('/api/auth/login', formData, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      })
      
      const { access_token } = response.data
      localStorage.setItem('token', access_token)
      setToken(access_token)
      
      // Fetch fresh user data
      const userResponse = await api.get('/api/auth/me')
      setUser(userResponse.data)
      
      toast.success('Login successful!')
      return { success: true }
    } catch (error) {
      console.error('Login error:', error)
      const message = error.response?.data?.detail || 'Login failed'
      toast.error(message)
      return { success: false, error: message }
    }
  }

  // Register new user
  const register = async (userData) => {
    try {
      const response = await api.post('/api/auth/register', {
        email: userData.email,
        username: userData.username,
        full_name: userData.full_name,
        password: userData.password
      })
      
      toast.success('Registration successful! Please login.')
      return { success: true, data: response.data }
    } catch (error) {
      console.error('Registration error:', error)
      const message = error.response?.data?.detail || 'Registration failed'
      toast.error(message)
      return { success: false, error: message }
    }
  }

  // Logout user
  const logout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
    toast.success('Logged out successfully')
  }

  // Refresh user data
  const refreshUser = async () => {
    try {
      const response = await api.get('/api/auth/me')
      setUser(response.data)
      return response.data
    } catch (error) {
      console.error('Failed to refresh user:', error)
      return null
    }
  }

  // Update user profile (optional)
  const updateProfile = async (userData) => {
    try {
      const response = await api.put('/api/auth/profile', userData)
      setUser(response.data)
      toast.success('Profile updated successfully!')
      return { success: true, data: response.data }
    } catch (error) {
      console.error('Update profile error:', error)
      const message = error.response?.data?.detail || 'Update failed'
      toast.error(message)
      return { success: false, error: message }
    }
  }

  // Change password (optional)
  const changePassword = async (currentPassword, newPassword) => {
    try {
      await api.post('/api/auth/change-password', {
        current_password: currentPassword,
        new_password: newPassword
      })
      toast.success('Password changed successfully!')
      return { success: true }
    } catch (error) {
      console.error('Change password error:', error)
      const message = error.response?.data?.detail || 'Password change failed'
      toast.error(message)
      return { success: false, error: message }
    }
  }

  const value = {
    user,
    login,
    register,
    logout,
    refreshUser,
    updateProfile,
    changePassword,
    loading,
    isAuthenticated: !!token && !!user,
    token
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}