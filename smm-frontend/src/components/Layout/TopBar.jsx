import React from 'react'
import { FiMenu, FiUser, FiDollarSign } from 'react-icons/fi'
import { useAuth } from '../../context/AuthContext'

const TopBar = ({ sidebarOpen, setSidebarOpen }) => {
  const { user } = useAuth()

  return (
    <header className="bg-dark-100/50 backdrop-blur-lg border-b border-gray-800 h-16 flex items-center justify-between px-6">
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="text-gray-400 hover:text-white transition-colors"
      >
        <FiMenu className="text-2xl" />
      </button>

      <div className="flex items-center space-x-4">
        {/* Balance */}
        <div className="flex items-center space-x-2 bg-dark-200 px-4 py-2 rounded-lg">
          <FiDollarSign className="text-primary-500" />
          <span className="text-white font-semibold">
            ${user?.balance?.toLocaleString() || '0.00'}
          </span>
        </div>

        {/* User Info */}
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center">
            <FiUser className="text-white" />
          </div>
          <div className="hidden md:block">
            <p className="text-sm text-gray-300">{user?.full_name || user?.email}</p>
            <p className="text-xs text-gray-500">Member</p>
          </div>
        </div>
      </div>
    </header>
  )
}

export default TopBar