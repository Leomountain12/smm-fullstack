import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useOrders } from '../context/OrderContext'
import { FiDollarSign, FiShoppingBag, FiCheckCircle, FiClock } from 'react-icons/fi'
import StatsCard from '../components/Cards/StatsCard'
import LoadingSpinner from '../components/LoadingSpinner'

const Dashboard = () => {
  const { user, refreshUser } = useAuth()
  const { orders, fetchOrders, loading: ordersLoading } = useOrders()
  const [stats, setStats] = useState({
    totalSpent: 0,
    totalOrders: 0,
    completedOrders: 0,
    pendingOrders: 0
  })

  useEffect(() => {
    loadData()
    // Refresh user data every 30 seconds to keep balance updated
    const interval = setInterval(() => {
      refreshUser()
    }, 30000)
    
    return () => clearInterval(interval)
  }, [])

  const loadData = async () => {
    const ordersData = await fetchOrders()
    if (ordersData && ordersData.length > 0) {
      const totalSpent = ordersData.reduce((sum, order) => sum + order.price, 0)
      const completedOrders = ordersData.filter(o => o.status === 'completed').length
      const pendingOrders = ordersData.filter(o => o.status === 'pending' || o.status === 'processing').length
      
      setStats({
        totalSpent,
        totalOrders: ordersData.length,
        completedOrders,
        pendingOrders
      })
    }
  }

  if (ordersLoading) {
    return <LoadingSpinner size="lg" />
  }

  const statCards = [
    { title: 'Wallet Balance', value: `$${user?.balance?.toLocaleString() || '0.00'}`, icon: FiDollarSign, color: 'green' },
    { title: 'Total Orders', value: stats.totalOrders, icon: FiShoppingBag, color: 'blue' },
    { title: 'Completed', value: stats.completedOrders, icon: FiCheckCircle, color: 'green' },
    { title: 'Pending', value: stats.pendingOrders, icon: FiClock, color: 'yellow' }
  ]

  const recentOrders = orders?.slice(0, 5) || []

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="glass-effect rounded-xl p-6">
        <h1 className="text-2xl font-bold mb-2">
          Welcome back, {user?.full_name?.split(' ')[0] || 'User'}!
        </h1>
        <p className="text-gray-400">Here's what's happening with your account today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, idx) => (
          <StatsCard
            key={idx}
            title={stat.title}
            value={stat.value}
            icon={stat.icon}
            color={stat.color}
          />
        ))}
      </div>

      {/* Recent Orders */}
      <div className="glass-effect rounded-xl p-6">
        <h2 className="text-xl font-bold mb-4">Recent Orders</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left py-3 px-4">Order ID</th>
                <th className="text-left py-3 px-4">Service</th>
                <th className="text-left py-3 px-4">Quantity</th>
                <th className="text-left py-3 px-4">Price</th>
                <th className="text-left py-3 px-4">Status</th>
               </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr key={order.id} className="border-b border-gray-800">
                  <td className="py-3 px-4 font-mono text-sm">#{order.id?.toString().slice(-8)}</td>
                  <td className="py-3 px-4">{order.service_name}</td>
                  <td className="py-3 px-4">{order.quantity?.toLocaleString()}</td>
                  <td className="py-3 px-4">${order.price?.toFixed(2)}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      order.status === 'completed' ? 'bg-green-500/20 text-green-500' :
                      order.status === 'processing' ? 'bg-blue-500/20 text-blue-500' :
                      order.status === 'failed' ? 'bg-red-500/20 text-red-500' :
                      'bg-yellow-500/20 text-yellow-500'
                    }`}>
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))}
              {recentOrders.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center py-8 text-gray-400">
                    No orders yet. Start by creating your first order!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Dashboard