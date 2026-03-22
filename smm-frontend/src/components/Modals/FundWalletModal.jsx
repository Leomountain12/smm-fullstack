import React, { useState } from 'react';
import { FiX, FiDollarSign, FiCreditCard } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import walletService from '../../services/walletService';  // Import walletService

const FundWalletModal = ({ isOpen, onClose, onSuccess }) => {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const handleAmountClick = (value) => {
    setAmount(value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!amount || parseFloat(amount) < 100) {
      toast.error('Minimum amount is ₦100');
      return;
    }

    setLoading(true);
    
    try {
      // Use the correct walletService instead of direct API call
      const response = await walletService.fundWallet(parseFloat(amount));

      if (response.authorization_url) {
        // Redirect to Paystack payment page
        window.location.href = response.authorization_url;
      } else {
        toast.error('Failed to initialize payment');
      }
    } catch (error) {
      console.error('Payment initialization error:', error);
      toast.error(error.detail || 'Payment initialization failed');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 bg-black bg-opacity-75 transition-opacity" onClick={onClose}></div>
      
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-dark-200 rounded-xl shadow-xl max-w-md w-full transform transition-all">
          {/* Header */}
          <div className="flex justify-between items-center p-6 border-b border-dark-100">
            <h2 className="text-2xl font-bold text-white">Fund Wallet</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <FiX className="w-6 h-6" />
            </button>
          </div>

          {/* Body */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Amount (₦)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiDollarSign className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-dark-100 border border-gray-700 rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none focus:border-primary-500"
                  placeholder="Enter amount"
                  min="100"
                  step="100"
                  required
                />
              </div>
            </div>

            {/* Quick Amount Buttons */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Quick Select
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[1000, 5000, 10000, 50000].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => handleAmountClick(value)}
                    className="bg-dark-100 hover:bg-primary-600 text-gray-300 hover:text-white font-semibold py-2 px-3 rounded-lg transition duration-200 text-sm"
                  >
                    ₦{value.toLocaleString()}
                  </button>
                ))}
              </div>
            </div>

            {/* Payment Methods */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Payment Method
              </label>
              <div className="bg-dark-100 rounded-lg p-4">
                <div className="flex items-center space-x-3">
                  <FiCreditCard className="w-5 h-5 text-primary-500" />
                  <span className="text-gray-300">Paystack (Card, Bank Transfer, USSD)</span>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary-600 hover:bg-primary-700 text-white py-3 rounded-lg font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Processing...
                </div>
              ) : (
                `Fund Wallet with ₦${amount || '0'}`
              )}
            </button>

            {/* Note */}
            <p className="text-xs text-gray-400 text-center">
              You will be redirected to Paystack to complete the payment securely.
              Minimum funding amount is ₦100.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default FundWalletModal;