import React from 'react'
import { FiX, FiCopy, FiCheckCircle, FiClock, FiAlertCircle } from 'react-icons/fi'
import { formatCurrency, formatDate, formatOrderStatus } from '../../utils/formatters'
import toast from 'react-hot-toast'

const OrderDetailsModal = ({ order, isOpen, onClose }) => {
  if (!isOpen || !order) return null

  const statusInfo = formatOrderStatus(order.status)
  const statusColors = {
    yellow: 'bg-yellow-500/20 text-yellow-500',
    blue: 'bg-blue-500/20 text-blue-500',
    green: 'bg-green-500/20 text-green-500',
    red: 'bg-red-500/20 text-red-500'
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
    toast.success('Copied to clipboard!')
  }

  const getStatusIcon = () => {
    switch (order.status) {
      case 'completed':
        return <FiCheckCircle className="text-4xl text-green-500" />
      case 'pending':
        return <FiClock className="text-4xl text-yellow-500" />
      case 'failed':
        return <FiAlertCircle className="text-4xl text-red-500" />
      default:
        return <FiClock className="text-4xl text-blue-500" />
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="glass-effect rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto relative">
        <button
          onClick={onClose}
          className="sticky top-0 float-right m-4 text-gray-400 hover:text-white transition z-10"
        >
          <FiX className="text-2xl" />
        </button>
        
        <div className="p-6 pt-0">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="flex justify-center mb-4">
              {getStatusIcon()}
            </div>
            <h2 className="text-2xl font-bold">Order Details</h2>
            <p className="text-gray-400 mt-1">Order #{order.id.slice(-8)}</p>
          </div>

          {/* Status Badge */}
          <div className="flex justify-center mb-6">
            <span className={`px-4 py-2 rounded-full text-sm font-semibold ${statusColors[statusInfo.color]}`}>
              {statusInfo.label.toUpperCase()}
            </span>
          </div>

          {/* Order Info Grid */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-dark-100 rounded-lg p-4">
                <p className="text-gray-400 text-sm mb-1">Service</p>
                <p className="text-white font-semibold">{order.service_name}</p>
              </div>
              <div className="bg-dark-100 rounded-lg p-4">
                <p className="text-gray-400 text-sm mb-1">Quantity</p>
                <p className="text-white font-semibold">{order.quantity.toLocaleString()}</p>
              </div>
              <div className="bg-dark-100 rounded-lg p-4">
                <p className="text-gray-400 text-sm mb-1">Price</p>
                <p className="text-primary-500 font-bold text-lg">{formatCurrency(order.price)}</p>
              </div>
              <div className="bg-dark-100 rounded-lg p-4">
                <p className="text-gray-400 text-sm mb-1">Date</p>
                <p className="text-white text-sm">{formatDate(order.created_at)}</p>
              </div>
            </div>

            {/* Link Section */}
            <div className="bg-dark-100 rounded-lg p-4">
              <p className="text-gray-400 text-sm mb-2">Target Link</p>
              <div className="flex items-center space-x-2">
                <a 
                  href={order.link} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary-500 hover:underline flex-1 break-all text-sm"
                >
                  {order.link}
                </a>
                <button
                  onClick={() => copyToClipboard(order.link)}
                  className="p-2 hover:bg-dark-200 rounded-lg transition"
                >
                  <FiCopy className="text-gray-400" />
                </button>
              </div>
            </div>

            {/* Peakerr Order ID */}
            {order.peakerr_order_id && (
              <div className="bg-dark-100 rounded-lg p-4">
                <p className="text-gray-400 text-sm mb-2">Peakerr Order ID</p>
                <div className="flex items-center space-x-2">
                  <code className="text-primary-500 text-sm flex-1">{order.peakerr_order_id}</code>
                  <button
                    onClick={() => copyToClipboard(order.peakerr_order_id)}
                    className="p-2 hover:bg-dark-200 rounded-lg transition"
                  >
                    <FiCopy className="text-gray-400" />
                  </button>
                </div>
              </div>
            )}

            {/* Progress Bar for Processing Orders */}
            {order.status === 'processing' && (
              <div className="bg-dark-100 rounded-lg p-4">
                <p className="text-gray-400 text-sm mb-2">Order Progress</p>
                <div className="w-full bg-dark-200 rounded-full h-2">
                  <div className="bg-primary-500 h-2 rounded-full animate-pulse" style={{ width: '50%' }}></div>
                </div>
                <p className="text-gray-500 text-xs mt-2 text-center">Processing - Estimated delivery in progress</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default OrderDetailsModal