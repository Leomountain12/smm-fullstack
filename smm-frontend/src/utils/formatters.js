// Format currency
export const formatCurrency = (amount, currency = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount)
}

// Format date
export const formatDate = (dateString, format = 'MMM DD, YYYY') => {
  const date = new Date(dateString)
  const options = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }
  return date.toLocaleDateString('en-US', options)
}

// Format number with commas
export const formatNumber = (num) => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

// Truncate text
export const truncateText = (text, length = 50) => {
  if (text.length <= length) return text
  return text.substring(0, length) + '...'
}

// Format order status
export const formatOrderStatus = (status) => {
  const statusMap = {
    pending: { label: 'Pending', color: 'yellow' },
    processing: { label: 'Processing', color: 'blue' },
    completed: { label: 'Completed', color: 'green' },
    failed: { label: 'Failed', color: 'red' }
  }
  return statusMap[status] || { label: status, color: 'gray' }
}

// Format transaction type
export const formatTransactionType = (type) => {
  const typeMap = {
    deposit: { label: 'Deposit', icon: '💰' },
    order_payment: { label: 'Order Payment', icon: '🛒' },
    refund: { label: 'Refund', icon: '↩️' }
  }
  return typeMap[type] || { label: type, icon: '💳' }
}

// Calculate order progress
export const calculateProgress = (order) => {
  if (order.status === 'completed') return 100
  if (order.status === 'processing') return 50
  if (order.status === 'pending') return 25
  return 0
}