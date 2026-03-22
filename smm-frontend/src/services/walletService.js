import api from './api'

class WalletService {
  async getBalance() {
    try {
      const response = await api.get('/api/wallet/balance')
      return response.data
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to fetch balance' }
    }
  }

  async fundWallet(amount) {
    try {
      const response = await api.post('/api/wallet/fund', { amount })
      return response.data
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to initialize payment' }
    }
  }

  async getTransactions(params = {}) {
    try {
      const response = await api.get('/api/wallet/transactions', { params })
      return response.data
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to fetch transactions' }
    }
  }
}

export default new WalletService()