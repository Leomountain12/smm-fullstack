// import React, { useState, useEffect } from 'react'
// import { useOrders } from '../context/OrderContext'
// import OrderTable from '../components/Tables/OrderTable'

// const OrderHistory = () => {
//   const { orders, fetchOrders, loading } = useOrders()
//   const [filter, setFilter] = useState('all')

//   useEffect(() => {
//     fetchOrders()
//   }, [])

//   const filteredOrders = orders.filter(order => {
//     if (filter === 'all') return true
//     return order.status === filter
//   })

//   const stats = {
//     total: orders.length,
//     completed: orders.filter(o => o.status === 'completed').length,
//     processing: orders.filter(o => o.status === 'processing').length,
//     pending: orders.filter(o => o.status === 'pending').length
//   }

//   return (
//     <div className="space-y-6">
//       <h1 className="text-2xl font-bold">Order History</h1>

//       {/* Stats */}
//       <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
//         {Object.entries(stats).map(([key, value]) => (
//           <div key={key} className="glass-effect rounded-lg p-4 text-center">
//             <div className="text-2xl font-bold text-primary-500">{value}</div>
//             <div className="text-gray-400 capitalize">{key}</div>
//           </div>
//         ))}
//       </div>

//       {/* Filter */}
//       <div className="flex space-x-2">
//         {['all', 'pending', 'processing', 'completed', 'failed'].map(status => (
//           <button
//             key={status}
//             onClick={() => setFilter(status)}
//             className={`px-4 py-2 rounded-lg transition ${
//               filter === status
//                 ? 'bg-primary-600 text-white'
//                 : 'bg-dark-100 text-gray-400 hover:text-white'
//             }`}
//           >
//             {status.charAt(0).toUpperCase() + status.slice(1)}
//           </button>
//         ))}
//       </div>

//       {/* Orders Table */}
//       {loading ? (
//         <div className="flex justify-center py-12">
//           <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
//         </div>
//       ) : (
//         <OrderTable orders={filteredOrders} />
//       )}
//     </div>
//   )
// }

// export default OrderHistory
import React, { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useOrders } from '../context/OrderContext'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'
import toast from 'react-hot-toast'
import { FiPackage, FiClock, FiCheckCircle, FiXCircle, FiRefreshCw, FiEye, FiShoppingBag } from 'react-icons/fi'

const OrderHistory = () => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [refreshing, setRefreshing] = useState(null)
  const { fetchOrders, getOrderStatus, cancelOrder } = useOrders()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const successRef = searchParams.get('success')

  useEffect(() => {
    loadOrders()
  }, [])

  useEffect(() => {
    if (successRef) {
      toast.success(`Order ${successRef} created successfully!`)
    }
  }, [successRef])

  const loadOrders = async () => {
    setLoading(true)
    const data = await fetchOrders()
    setOrders(data)
    setLoading(false)
  }

  const handleRefreshStatus = async (orderReference) => {
    setRefreshing(orderReference)
    try {
      const status = await getOrderStatus(orderReference)
      if (status) {
        setOrders(prev => prev.map(order => 
          order.order_reference === orderReference 
            ? { ...order, status: status.status, start_count: status.start_count, remains: status.remains }
            : order
        ))
        toast.success('Order status updated')
      }
    } catch (error) {
      toast.error('Failed to refresh status')
    } finally {
      setRefreshing(null)
    }
  }

  const handleCancelOrder = async (orderReference) => {
    if (window.confirm('Are you sure you want to cancel this order? This action cannot be undone.')) {
      const result = await cancelOrder(orderReference)
      if (result.success) {
        loadOrders()
      }
    }
  }

  const filteredOrders = orders.filter(order => 
    filter === 'all' ? true : order.status === filter
  )

  const getStatusBadge = (status) => {
    const config = {
      pending: { color: 'bg-yellow-500/20 text-yellow-500', icon: FiClock, label: 'Pending' },
      processing: { color: 'bg-blue-500/20 text-blue-500', icon: FiRefreshCw, label: 'Processing' },
      completed: { color: 'bg-green-500/20 text-green-500', icon: FiCheckCircle, label: 'Completed' },
      failed: { color: 'bg-red-500/20 text-red-500', icon: FiXCircle, label: 'Failed' },
      cancelled: { color: 'bg-gray-500/20 text-gray-400', icon: FiXCircle, label: 'Cancelled' }
    }
    const { color, icon: Icon, label } = config[status] || config.pending
    return { color, icon: Icon, label }
  }

  const getProgressPercentage = (order) => {
    if (order.status === 'completed') return 100
    if (order.status === 'processing' && order.start_count > 0) {
      return Math.min(100, Math.floor((order.start_count / order.quantity) * 100))
    }
    return 0
  }

  if (loading) {
    return <LoadingSpinner />
  }

  return (
    <div className="p-4 md:p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-white">Order History</h1>
        <p className="text-gray-400 mt-2">Track and manage your orders</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-6 overflow-x-auto pb-2">
        {['all', 'pending', 'processing', 'completed', 'failed', 'cancelled'].map((status) => {
          const counts = {
            all: orders.length,
            pending: orders.filter(o => o.status === 'pending').length,
            processing: orders.filter(o => o.status === 'processing').length,
            completed: orders.filter(o => o.status === 'completed').length,
            failed: orders.filter(o => o.status === 'failed').length,
            cancelled: orders.filter(o => o.status === 'cancelled').length
          }
          return (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg capitalize transition flex items-center gap-2 ${
                filter === status
                  ? 'bg-primary-600 text-white'
                  : 'bg-dark-100 text-gray-400 hover:text-white'
              }`}
            >
              {status}
              {counts[status] > 0 && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                  filter === status ? 'bg-white/20' : 'bg-gray-700'
                }`}>
                  {counts[status]}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <EmptyState
          title="No orders found"
          message="You haven't placed any orders yet. Browse services to get started."
          icon={FiShoppingBag}
          action={{
            label: "Browse Services",
            onClick: () => navigate('/services')
          }}
        />
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const { color, icon: StatusIcon, label } = getStatusBadge(order.status)
            const progress = getProgressPercentage(order)
            
            return (
              <div key={order.id} className="glass-effect rounded-xl p-5 hover:border-primary-500 transition">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  {/* Order Info */}
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-3 mb-2">
                      <h3 className="text-white font-semibold text-lg">{order.service_name}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs flex items-center gap-1 ${color}`}>
                        <StatusIcon size={12} />
                        {label}
                      </span>
                    </div>
                    
                    <p className="text-gray-400 text-sm mb-2 break-all">Link: {order.link}</p>
                    
                    <div className="flex flex-wrap gap-4 text-sm mb-3">
                      <span className="text-gray-500">Quantity: {order.quantity}</span>
                      <span className="text-primary-500 font-semibold">Amount: ${order.amount}</span>
                      <span className="text-gray-500 font-mono text-xs">Ref: {order.order_reference}</span>
                      <span className="text-gray-500">
                        {new Date(order.created_at).toLocaleString()}
                      </span>
                    </div>
                    
                    {/* Progress Bar for processing orders */}
                    {order.status === 'processing' && order.start_count > 0 && (
                      <div className="mt-2">
                        <div className="flex justify-between text-xs text-gray-400 mb-1">
                          <span>Progress</span>
                          <span>{order.start_count} / {order.quantity}</span>
                        </div>
                        <div className="w-full bg-dark-200 rounded-full h-2">
                          <div 
                            className="bg-primary-500 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        {order.remains > 0 && (
                          <p className="text-xs text-gray-500 mt-1">{order.remains} remaining</p>
                        )}
                      </div>
                    )}
                  </div>
                  
                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleRefreshStatus(order.order_reference)}
                      disabled={refreshing === order.order_reference}
                      className="p-2 bg-dark-100 hover:bg-dark-200 rounded-lg text-gray-400 hover:text-white transition disabled:opacity-50"
                      title="Refresh Status"
                    >
                      <FiRefreshCw size={18} className={refreshing === order.order_reference ? 'animate-spin' : ''} />
                    </button>
                    <button
                      onClick={() => navigate(`/orders/${order.order_reference}`)}
                      className="p-2 bg-dark-100 hover:bg-dark-200 rounded-lg text-gray-400 hover:text-white transition"
                      title="View Details"
                    >
                      <FiEye size={18} />
                    </button>
                    {(order.status === 'pending' || order.status === 'processing') && (
                      <button
                        onClick={() => handleCancelOrder(order.order_reference)}
                        className="p-2 bg-dark-100 hover:bg-red-500/20 rounded-lg text-red-400 hover:text-red-300 transition"
                        title="Cancel Order"
                      >
                        <FiXCircle size={18} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default OrderHistory