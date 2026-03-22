import React from 'react'
import { FiTrendingUp, FiTrendingDown } from 'react-icons/fi'

const StatsCard = ({ title, value, icon: Icon, change, changeType = 'up', color = 'primary' }) => {
  const colorClasses = {
    primary: 'text-primary-500 bg-primary-500/10',
    green: 'text-green-500 bg-green-500/10',
    blue: 'text-blue-500 bg-blue-500/10',
    yellow: 'text-yellow-500 bg-yellow-500/10',
    red: 'text-red-500 bg-red-500/10',
    purple: 'text-purple-500 bg-purple-500/10'
  }

  return (
    <div className="glass-effect rounded-xl p-6 card-hover">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
          <Icon className="text-2xl" />
        </div>
        {change && (
          <div className={`flex items-center space-x-1 text-sm ${
            changeType === 'up' ? 'text-green-500' : 'text-red-500'
          }`}>
            {changeType === 'up' ? <FiTrendingUp /> : <FiTrendingDown />}
            <span>{change}%</span>
          </div>
        )}
      </div>
      
      <h3 className="text-gray-400 text-sm mb-1">{title}</h3>
      <p className="text-2xl font-bold text-white">{value}</p>
    </div>
  )
}

export default StatsCard