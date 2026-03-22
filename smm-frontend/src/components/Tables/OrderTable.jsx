import React from 'react'

const OrderTable = ({ orders }) => {
  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-500/20 text-yellow-500',
      processing: 'bg-blue-500/20 text-blue-500',
      completed: 'bg-green-500/20 text-green-500',
      failed: 'bg-red-500/20 text-red-500'
    }
    return colors[status] || 'bg-gray-500/20 text-gray-500'
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-800">
            <th className="text-left py-3 px-4">Order ID</th>
            <th className="text-left py-3 px-4">Service</th>
            <th className="text-left py-3 px-4">Link</th>
            <th className="text-left py-3 px-4">Quantity</th>
            <th className="text-left py-3 px-4">Price</th>
            <th className="text-left py-3 px-4">Status</th>
            <th className="text-left py-3 px-4">Date</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id} className="border-b border-gray-800 hover:bg-dark-100 transition">
              <td className="py-3 px-4 font-mono text-sm">#{order.id.slice(-8)}</td>
              <td className="py-3 px-4">{order.service_name}</td>
              <td className="py-3 px-4">
                <a href={order.link} target="_blank" rel="noopener noreferrer" className="text-primary-500 hover:underline text-sm">
                  {order.link.length > 30 ? order.link.slice(0, 30) + '...' : order.link}
                </a>
              </td>
              <td className="py-3 px-4">{order.quantity}</td>
              <td className="py-3 px-4">${order.price.toFixed(2)}</td>
              <td className="py-3 px-4">
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                  {order.status}
                </span>
              </td>
              <td className="py-3 px-4 text-sm text-gray-400">
                {new Date(order.created_at).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      
      {orders.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-400">No orders found</p>
        </div>
      )}
    </div>
  )
}

export default OrderTable