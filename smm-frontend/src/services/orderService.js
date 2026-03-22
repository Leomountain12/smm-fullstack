import api from './api'

class OrderService {
  async createOrder(orderData) {
    try {
      const response = await api.post('/api/orders', orderData)
      return response.data
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to create order' }
    }
  }

  async getOrders(params = {}) {
    try {
      const response = await api.get('/api/orders', { params })
      return response.data
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to fetch orders' }
    }
  }

  async getOrder(orderId) {
    try {
      const response = await api.get(`/api/orders/${orderId}`)
      return response.data
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to fetch order' }
    }
  }

  async getOrderStatus(orderId) {
    try {
      const response = await api.get(`/api/orders/${orderId}/status`)
      return response.data
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to check order status' }
    }
  }

  async checkOrderStatus(orderId) {
    return this.getOrderStatus(orderId)
  }
}

export default new OrderService()