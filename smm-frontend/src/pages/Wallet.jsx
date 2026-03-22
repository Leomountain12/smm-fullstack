import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import walletService from '../services/walletService'
import FundWalletModal from '../components/Modals/FundWalletModal'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'
import { FiDollarSign, FiPlus } from 'react-icons/fi'

const Wallet = () => {
  const { user, refreshUser } = useAuth()
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [showFundModal, setShowFundModal] = useState(false)

  useEffect(() => {
    loadTransactions()
  }, [])

  const loadTransactions = async () => {
    setLoading(true)
    try {
      const data = await walletService.getTransactions()
      setTransactions(data)
    } catch (error) {
      console.error('Failed to load transactions:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleFundSuccess = async () => {
    await refreshUser()
    await loadTransactions()
    setShowFundModal(false)
  }

  if (loading) {
    return <LoadingSpinner />
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Wallet Management</h1>
        <button
          onClick={() => setShowFundModal(true)}
          className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition"
        >
          <FiPlus />
          <span>Fund Wallet</span>
        </button>
      </div>
      
      {/* Balance Card */}
      <div className="glass-effect rounded-xl p-6 bg-gradient-to-r from-primary-900/20 to-dark-100">
        <p className="text-gray-400 mb-2">Current Balance</p>
        <div className="text-4xl font-bold text-white">${user?.balance?.toFixed(2) || '0.00'}</div>
        <p className="text-gray-400 text-sm mt-2">Available for orders</p>
      </div>

      {/* Transaction History */}
      <div className="glass-effect rounded-xl p-6">
        <h2 className="text-xl font-bold mb-4">Transaction History</h2>
        
        {transactions.length === 0 ? (
          <EmptyState
            title="No transactions yet"
            message="Your transaction history will appear here once you make your first deposit or order."
            icon={FiDollarSign}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left py-3 px-4">Date</th>
                  <th className="text-left py-3 px-4">Type</th>
                  <th className="text-left py-3 px-4">Amount</th>
                  <th className="text-left py-3 px-4">Status</th>
                  <th className="text-left py-3 px-4">Reference</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((transaction) => (
                  <tr key={transaction.id} className="border-b border-gray-800">
                    <td className="py-3 px-4">
                      {new Date(transaction.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 capitalize">{transaction.type.replace('_', ' ')}</td>
                    <td className={`py-3 px-4 font-semibold ${
                      transaction.amount > 0 ? 'text-green-500' : 'text-red-500'
                    }`}>
                      {transaction.amount > 0 ? '+' : ''}${Math.abs(transaction.amount).toFixed(2)}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        transaction.status === 'completed' ? 'bg-green-500/20 text-green-500' : 
                        transaction.status === 'failed' ? 'bg-red-500/20 text-red-500' :
                        'bg-yellow-500/20 text-yellow-500'
                      }`}>
                        {transaction.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs">{transaction.reference?.slice(0, 12)}...</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <FundWalletModal
        isOpen={showFundModal}
        onClose={() => setShowFundModal(false)}
        onSuccess={handleFundSuccess}
      />
    </div>
  )
}

export default Wallet