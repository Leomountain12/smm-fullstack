import api from './api'

class AuthService {
  async login(email, password) {
    try {
      const response = await api.post('/api/auth/login', { email, password })
      if (response.data.access_token) {
        // Only store the JWT token
        localStorage.setItem('token', response.data.access_token)
      }
      return response.data
    } catch (error) {
      throw error.response?.data || { detail: 'Login failed' }
    }
  }

  async register(userData) {
    try {
      const response = await api.post('/api/auth/register', userData)
      return response.data
    } catch (error) {
      throw error.response?.data || { detail: 'Registration failed' }
    }
  }

  async getCurrentUser() {
    try {
      const response = await api.get('/api/auth/me')
      return response.data
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to get user' }
    }
  }

  logout() {
    // Only remove the JWT token
    localStorage.removeItem('token')
  }

  getToken() {
    return localStorage.getItem('token')
  }

  isAuthenticated() {
    return !!this.getToken()
  }
}

export default new AuthService()