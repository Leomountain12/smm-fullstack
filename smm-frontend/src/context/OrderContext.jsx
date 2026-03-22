// import React, { createContext, useState, useContext } from 'react'
// import axios from 'axios'
// import toast from 'react-hot-toast'
// import { useAuth } from './AuthContext'

// const OrderContext = createContext()

// export const useOrders = () => {
//   const context = useContext(OrderContext)
//   if (!context) {
//     throw new Error('useOrders must be used within OrderProvider')
//   }
//   return context
// }

// export const OrderProvider = ({ children }) => {
//   const [orders, setOrders] = useState([])
//   const [services, setServices] = useState([])
//   const [loading, setLoading] = useState(false)
//   const { token } = useAuth()

//   const fetchServices = async () => {
//     setLoading(true)
//     try {
//       const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/services`, {
//         headers: { Authorization: `Bearer ${token}` }
//       })
//       setServices(response.data)
//       return response.data
//     } catch (error) {
//       toast.error('Failed to fetch services')
//       return []
//     } finally {
//       setLoading(false)
//     }
//   }

//   const createOrder = async (orderData) => {
//     try {
//       const response = await axios.post(`${import.meta.env.VITE_API_URL}/api/orders`, orderData, {
//         headers: { Authorization: `Bearer ${token}` }
//       })
//       toast.success('Order created successfully!')
//       return { success: true, order: response.data }
//     } catch (error) {
//       toast.error(error.response?.data?.detail || 'Failed to create order')
//       return { success: false, error: error.response?.data?.detail }
//     }
//   }

//   const fetchOrders = async () => {
//     setLoading(true)
//     try {
//       const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/orders`, {
//         headers: { Authorization: `Bearer ${token}` }
//       })
//       setOrders(response.data)
//       return response.data
//     } catch (error) {
//       toast.error('Failed to fetch orders')
//       return []
//     } finally {
//       setLoading(false)
//     }
//   }

//   const checkOrderStatus = async (orderId) => {
//     try {
//       const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/orders/${orderId}/status`, {
//         headers: { Authorization: `Bearer ${token}` }
//       })
//       return response.data
//     } catch (error) {
//       toast.error('Failed to check order status')
//       return null
//     }
//   }

//   const value = {
//     orders,
//     services,
//     loading,
//     fetchServices,
//     createOrder,
//     fetchOrders,
//     checkOrderStatus
//   }

//   return (
//     <OrderContext.Provider value={value}>
//       {children}
//     </OrderContext.Provider>
//   )
// }

import React, { createContext, useState, useContext } from 'react'
import api from '../services/api'
import toast from 'react-hot-toast'
import { useAuth } from './AuthContext'

const OrderContext = createContext()

export const useOrders = () => {
  const context = useContext(OrderContext)
  if (!context) {
    throw new Error('useOrders must be used within OrderProvider')
  }
  return context
}

export const OrderProvider = ({ children }) => {
  const [orders, setOrders] = useState([])
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(false)
  const [currentOrder, setCurrentOrder] = useState(null)
  const { token } = useAuth()

  // Fetch all services
  const fetchServices = async () => {
    setLoading(true)
    try {
      const response = await api.get('/api/services/')
      setServices(response.data)
      return response.data
    } catch (error) {
      console.error('Fetch services error:', error)
      toast.error('Failed to load services')
      return []
    } finally {
      setLoading(false)
    }
  }

  // Get single service by ID
  const getService = async (serviceId) => {
    try {
      const response = await api.get(`/api/services/${serviceId}`)
      return response.data
    } catch (error) {
      console.error('Get service error:', error)
      toast.error('Service not found')
      throw error
    }
  }

  // Create new order
  const createOrder = async (orderData) => {
    setLoading(true)
    try {
      const response = await api.post('/api/orders/create', orderData)
      toast.success('Order created successfully!')
      setCurrentOrder(response.data)
      return { success: true, order: response.data }
    } catch (error) {
      console.error('Create order error:', error)
      const message = error.response?.data?.detail || 'Failed to create order'
      toast.error(message)
      return { success: false, error: message }
    } finally {
      setLoading(false)
    }
  }

  // Fetch user orders
  const fetchOrders = async (params = {}) => {
    setLoading(true)
    try {
      const response = await api.get('/api/orders/history', { params })
      setOrders(response.data)
      return response.data
    } catch (error) {
      console.error('Fetch orders error:', error)
      toast.error('Failed to load orders')
      return []
    } finally {
      setLoading(false)
    }
  }

  // Get order status
  const getOrderStatus = async (orderReference) => {
    try {
      const response = await api.get(`/api/orders/status/${orderReference}`)
      return response.data
    } catch (error) {
      console.error('Get order status error:', error)
      return null
    }
  }

  // Cancel order
  const cancelOrder = async (orderReference) => {
    try {
      const response = await api.post(`/api/orders/${orderReference}/cancel`)
      toast.success('Order cancelled successfully')
      return { success: true, data: response.data }
    } catch (error) {
      console.error('Cancel order error:', error)
      toast.error(error.response?.data?.detail || 'Failed to cancel order')
      return { success: false }
    }
  }

  // Get order statistics
  const getOrderStats = async () => {
    try {
      const response = await api.get('/api/orders/stats/summary')
      return response.data
    } catch (error) {
      console.error('Get order stats error:', error)
      return null
    }
  }

  // Refresh single order (update status)
  const refreshOrderStatus = async (orderReference) => {
    try {
      const newStatus = await getOrderStatus(orderReference)
      if (newStatus) {
        setOrders(prev => prev.map(order => 
          order.order_reference === orderReference 
            ? { ...order, ...newStatus }
            : order
        ))
      }
      return newStatus
    } catch (error) {
      console.error('Refresh order status error:', error)
      return null
    }
  }

  const value = {
    orders,
    services,
    loading,
    currentOrder,
    fetchServices,
    getService,
    createOrder,
    fetchOrders,
    getOrderStatus,
    cancelOrder,
    getOrderStats,
    refreshOrderStatus,
    setOrders
  }

  return (
    <OrderContext.Provider value={value}>
      {children}
    </OrderContext.Provider>
  )
}