// import React, { useState, useEffect } from 'react'
// import { useParams, useNavigate } from 'react-router-dom'
// import { useOrders } from '../context/OrderContext'
// import { useAuth } from '../context/AuthContext'
// import toast from 'react-hot-toast'

// const CreateOrder = () => {
//   const { serviceId } = useParams()
//   const { services, createOrder } = useOrders()
//   const { user } = useAuth()
//   const navigate = useNavigate()
  
//   const [selectedService, setSelectedService] = useState(null)
//   const [formData, setFormData] = useState({
//     service_id: '',
//     quantity: '',
//     link: ''
//   })
//   const [loading, setLoading] = useState(false)

//   useEffect(() => {
//     if (serviceId) {
//       const service = services.find(s => s.id === parseInt(serviceId))
//       if (service) {
//         setSelectedService(service)
//         setFormData(prev => ({ ...prev, service_id: service.id }))
//       }
//     }
//   }, [serviceId, services])

//   const calculatePrice = () => {
//     if (!selectedService || !formData.quantity) return 0
//     const quantity = parseInt(formData.quantity)
//     if (quantity < selectedService.min) return 0
//     if (quantity > selectedService.max) return 0
//     return (quantity / 1000) * selectedService.price_per_k
//   }

//   const handleSubmit = async (e) => {
//     e.preventDefault()
    
//     const quantity = parseInt(formData.quantity)
//     if (quantity < selectedService.min) {
//       toast.error(`Minimum quantity is ${selectedService.min}`)
//       return
//     }
//     if (quantity > selectedService.max) {
//       toast.error(`Maximum quantity is ${selectedService.max}`)
//       return
//     }

//     const price = calculatePrice()
//     if (price > user.balance) {
//       toast.error('Insufficient balance. Please fund your wallet.')
//       return
//     }

//     setLoading(true)
//     const result = await createOrder({
//       ...formData,
//       quantity: parseInt(formData.quantity),
//       price: price
//     })
    
//     if (result.success) {
//       navigate('/orders')
//     }
//     setLoading(false)
//   }

//   return (
//     <div className="max-w-2xl mx-auto">
//       <h1 className="text-2xl font-bold mb-6">Create New Order</h1>
      
//       <form onSubmit={handleSubmit} className="glass-effect rounded-xl p-6 space-y-6">
//         {!selectedService ? (
//           <div>
//             <label className="block text-gray-300 mb-2">Select Service</label>
//             <select
//               value={formData.service_id}
//               onChange={(e) => {
//                 const service = services.find(s => s.id === parseInt(e.target.value))
//                 setSelectedService(service)
//                 setFormData({ ...formData, service_id: e.target.value })
//               }}
//               className="w-full bg-dark-100 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary-500"
//               required
//             >
//               <option value="">Choose a service...</option>
//               {services.map(service => (
//                 <option key={service.id} value={service.id}>{service.name}</option>
//               ))}
//             </select>
//           </div>
//         ) : (
//           <>
//             <div className="bg-dark-100 rounded-lg p-4">
//               <h3 className="text-lg font-semibold mb-2">{selectedService.name}</h3>
//               <p className="text-gray-400 text-sm">{selectedService.description}</p>
//               <div className="grid grid-cols-2 gap-4 mt-4 text-sm">
//                 <div>Min: {selectedService.min}</div>
//                 <div>Max: {selectedService.max}</div>
//                 <div>Price/1000: ${selectedService.price_per_k}</div>
//                 <div>Delivery: {selectedService.delivery_time}</div>
//               </div>
//             </div>

//             <div>
//               <label className="block text-gray-300 mb-2">Target Link</label>
//               <input
//                 type="url"
//                 value={formData.link}
//                 onChange={(e) => setFormData({ ...formData, link: e.target.value })}
//                 className="w-full bg-dark-100 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary-500"
//                 placeholder="https://instagram.com/p/..."
//                 required
//               />
//             </div>

//             <div>
//               <label className="block text-gray-300 mb-2">Quantity</label>
//               <input
//                 type="number"
//                 value={formData.quantity}
//                 onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
//                 className="w-full bg-dark-100 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary-500"
//                 placeholder={`Min: ${selectedService.min}, Max: ${selectedService.max}`}
//                 required
//               />
//             </div>

//             <div className="bg-primary-600/20 border border-primary-500 rounded-lg p-4">
//               <div className="flex justify-between items-center">
//                 <span className="text-gray-300">Total Price:</span>
//                 <span className="text-2xl font-bold text-primary-500">
//                   ${calculatePrice().toFixed(2)}
//                 </span>
//               </div>
//               <div className="flex justify-between items-center mt-2 text-sm">
//                 <span className="text-gray-400">Your Balance:</span>
//                 <span className="text-white">${user?.balance?.toFixed(2)}</span>
//               </div>
//             </div>

//             <button
//               type="submit"
//               disabled={loading}
//               className="w-full bg-primary-600 hover:bg-primary-700 text-white py-3 rounded-lg font-semibold transition disabled:opacity-50"
//             >
//               {loading ? 'Processing...' : 'Place Order'}
//             </button>
//           </>
//         )}
//       </form>
//     </div>
//   )
// }

// export default CreateOrder

import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useOrders } from '../context/OrderContext'
import { useAuth } from '../context/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'
import { FiInfo, FiLink, FiUsers, FiAlertCircle, FiDollarSign } from 'react-icons/fi'
import toast from 'react-hot-toast'

const CreateOrder = () => {
  const { serviceId } = useParams()
  const [service, setService] = useState(null)
  const [quantity, setQuantity] = useState('')
  const [link, setLink] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [debug, setDebug] = useState('')
  const { getService, createOrder } = useOrders()
  const { user, refreshUser, token } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    console.log('CreateOrder mounted. serviceId:', serviceId)
    console.log('Token exists:', !!token)
    console.log('User:', user)
    
    if (serviceId) {
      loadService()
    } else {
      setError('No service selected')
      setLoading(false)
      setDebug('No serviceId in URL')
    }
  }, [serviceId])

  const loadService = async () => {
    setLoading(true)
    setDebug('Loading service...')
    try {
      console.log('Fetching service with ID:', serviceId)
      const data = await getService(serviceId)
      console.log('Service data received:', data)
      
      if (!data) {
        throw new Error('No data returned from API')
      }
      
      setService(data)
      setQuantity(data.min_quantity.toString())
      setDebug(`Service loaded: ${data.name}`)
    } catch (error) {
      console.error('Failed to load service:', error)
      setError(error.response?.data?.detail || error.message || 'Service not found')
      setDebug(`Error: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const calculateTotal = () => {
    const qty = parseInt(quantity) || 0
    const total = (qty * (service?.price || 0)).toFixed(2)
    return total
  }

  const validateLink = (url) => {
    if (!url) return false
    try {
      new URL(url)
      return true
    } catch {
      return false
    }
  }

  const getPlatformPlaceholder = () => {
    const platforms = {
      instagram: 'https://instagram.com/p/XXXXX or https://instagram.com/username',
      youtube: 'https://youtube.com/watch?v=XXXXX or https://youtube.com/@channel',
      tiktok: 'https://tiktok.com/@username/video/XXXXX',
      twitter: 'https://twitter.com/username/status/XXXXX',
      facebook: 'https://facebook.com/username/posts/XXXXX'
    }
    return platforms[service?.platform?.toLowerCase()] || 'https://example.com/post/123'
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setDebug('Submitting order...')
    
    console.log('Submitting order with:', {
      service_id: service?.service_id,
      quantity: quantity,
      link: link
    })
    
    // Validate quantity
    const qty = parseInt(quantity)
    if (isNaN(qty) || qty < service.min_quantity) {
      setError(`Minimum quantity is ${service.min_quantity}`)
      setDebug(`Quantity validation failed: ${qty} < ${service.min_quantity}`)
      return
    }
    if (qty > service.max_quantity) {
      setError(`Maximum quantity is ${service.max_quantity}`)
      setDebug(`Quantity validation failed: ${qty} > ${service.max_quantity}`)
      return
    }
    
    // Validate link
    if (!link.trim()) {
      setError('Please enter a target URL')
      setDebug('Link validation failed: empty')
      return
    }
    if (!validateLink(link)) {
      setError('Please enter a valid URL (e.g., https://instagram.com/p/123)')
      setDebug(`Link validation failed: ${link}`)
      return
    }
    
    // Check balance
    const total = parseFloat(calculateTotal())
    const currentBalance = user?.balance || 0
    
    console.log('Balance check:', { total, currentBalance })
    
    if (currentBalance < total) {
      setError(`Insufficient balance. Available: $${currentBalance.toFixed(2)}, Required: $${total}`)
      setDebug(`Insufficient balance: ${currentBalance} < ${total}`)
      return
    }
    
    setSubmitting(true)
    try {
      const orderData = {
        service_id: service.service_id,
        quantity: qty,
        link: link.trim()
      }
      
      console.log('Calling createOrder with:', orderData)
      const result = await createOrder(orderData)
      console.log('Create order result:', result)
      
      if (result.success) {
        await refreshUser() // Refresh user balance
        toast.success(`Order ${result.order.order_reference} created successfully!`)
        navigate(`/orders?success=${result.order.order_reference}`)
      } else {
        setError(result.error || 'Failed to create order')
        setDebug(`Order creation failed: ${result.error}`)
      }
    } catch (error) {
      console.error('Order creation error:', error)
      const errorMsg = error.response?.data?.detail || error.message || 'An error occurred'
      setError(errorMsg)
      setDebug(`Exception: ${errorMsg}`)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner />
      </div>
    )
  }

  if (error && !service) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center max-w-md mx-auto">
          <FiAlertCircle className="text-red-500 text-5xl mx-auto mb-4" />
          <p className="text-red-500 text-lg mb-4">{error}</p>
          <p className="text-gray-400 text-sm mb-4">{debug}</p>
          <div className="space-x-3">
            <button
              onClick={() => navigate('/services')}
              className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2 rounded-lg transition"
            >
              Back to Services
            </button>
            <button
              onClick={() => window.location.reload()}
              className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded-lg transition"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!service) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <p className="text-gray-400">No service found</p>
          <button
            onClick={() => navigate('/services')}
            className="mt-4 bg-primary-600 hover:bg-primary-700 text-white px-6 py-2 rounded-lg transition"
          >
            Browse Services
          </button>
        </div>
      </div>
    )
  }

  const totalAmount = calculateTotal()
  const currentBalance = user?.balance || 0
  const hasSufficientBalance = currentBalance >= parseFloat(totalAmount)

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate('/services')}
          className="text-gray-400 hover:text-white mb-4 inline-flex items-center gap-2 transition"
        >
          ← Back to Services
        </button>
        <h1 className="text-2xl md:text-3xl font-bold text-white">Create Order</h1>
        <p className="text-gray-400 mt-2">Order social media engagement services</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Order Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="glass-effect rounded-xl p-6 space-y-6">
            {/* Debug Info - Remove in production */}
            {debug && (
              <div className="bg-blue-500/10 border border-blue-500/50 rounded-lg p-2 text-blue-400 text-xs">
                <strong>Debug:</strong> {debug}
              </div>
            )}

            {/* Service Info */}
            <div className="bg-dark-100 rounded-lg p-4">
              <h3 className="text-white font-semibold text-lg mb-2">{service.name}</h3>
              <p className="text-gray-400 text-sm">{service.description || `Get ${service.name} for your ${service.platform} account`}</p>
              <div className="flex flex-wrap gap-4 mt-3 text-sm">
                <span className="text-primary-500 font-semibold">${service.price}/unit</span>
                <span className="text-gray-500">Min: {service.min_quantity}</span>
                <span className="text-gray-500">Max: {service.max_quantity}</span>
                <span className="text-gray-500 capitalize">Platform: {service.platform}</span>
              </div>
            </div>

            {/* Link Field */}
            <div>
              <label className="block text-gray-300 mb-2 flex items-center gap-2">
                <FiLink className="text-primary-500" /> Target URL <span className="text-red-400">*</span>
              </label>
              <input
                type="url"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                placeholder={getPlatformPlaceholder()}
                className="w-full bg-dark-100 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary-500 transition"
                required
              />
              <p className="text-gray-500 text-xs mt-1">
                Enter the post/video/profile URL where you want the service delivered
              </p>
            </div>

            {/* Quantity Field */}
            <div>
              <label className="block text-gray-300 mb-2 flex items-center gap-2">
                <FiUsers className="text-primary-500" /> Quantity <span className="text-red-400">*</span>
              </label>
              <div className="flex gap-3">
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  min={service.min_quantity}
                  max={service.max_quantity}
                  step={service.min_quantity}
                  className="flex-1 bg-dark-100 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary-500 transition"
                  required
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(service.min_quantity, (parseInt(quantity) || service.min_quantity) - service.min_quantity).toString())}
                    className="px-4 py-2 bg-dark-100 hover:bg-dark-200 text-white rounded-lg transition"
                  >
                    -
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.min(service.max_quantity, (parseInt(quantity) || service.min_quantity) + service.min_quantity).toString())}
                    className="px-4 py-2 bg-dark-100 hover:bg-dark-200 text-white rounded-lg transition"
                  >
                    +
                  </button>
                </div>
              </div>
              <p className="text-gray-500 text-xs mt-1">
                Range: {service.min_quantity} - {service.max_quantity}
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-3 text-red-400 text-sm flex items-start gap-2">
                <FiAlertCircle className="mt-0.5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting || !hasSufficientBalance}
              className="w-full bg-primary-600 hover:bg-primary-700 text-white py-3 rounded-lg font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Processing...
                </div>
              ) : (
                `Order Now - $${totalAmount}`
              )}
            </button>
          </form>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="glass-effect rounded-xl p-6 sticky top-6">
            <h3 className="text-lg font-semibold text-white mb-4">Order Summary</h3>
            
            <div className="space-y-3 mb-4">
              <div className="flex justify-between">
                <span className="text-gray-400">Service</span>
                <span className="text-white text-right break-words max-w-[150px]">{service?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Quantity</span>
                <span className="text-white">{quantity || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Price per unit</span>
                <span className="text-white">${service?.price}</span>
              </div>
              <div className="border-t border-gray-800 pt-3 mt-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-300 font-semibold">Total</span>
                  <span className="text-primary-500 font-bold text-xl">${totalAmount}</span>
                </div>
              </div>
            </div>

            {/* Balance Info */}
            <div className={`rounded-lg p-3 mt-4 ${!hasSufficientBalance ? 'bg-red-500/10 border border-red-500/50' : 'bg-dark-100'}`}>
              <div className="flex justify-between items-center">
                <span className="text-gray-400 text-sm">Your Balance</span>
                <span className={`font-semibold ${!hasSufficientBalance ? 'text-red-400' : 'text-white'}`}>
                  ${currentBalance.toFixed(2)}
                </span>
              </div>
              {!hasSufficientBalance && (
                <div className="mt-2">
                  <p className="text-red-400 text-xs mb-2">
                    Need ${(parseFloat(totalAmount) - currentBalance).toFixed(2)} more.
                  </p>
                  <button
                    onClick={() => navigate('/wallet')}
                    className="w-full bg-primary-600/20 hover:bg-primary-600/30 text-primary-400 text-sm py-1.5 rounded-lg transition"
                  >
                    Fund Wallet
                  </button>
                </div>
              )}
            </div>

            {/* Info Note */}
            <div className="flex items-start gap-2 mt-4 pt-4 border-t border-gray-800">
              <FiInfo className="text-gray-500 mt-0.5 flex-shrink-0" />
              <div className="text-xs text-gray-500 space-y-1">
                <p>• Orders are processed automatically</p>
                <p>• Delivery time: 5-30 minutes depending on service</p>
                <p>• Track order status in your dashboard</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CreateOrder