import React from 'react'
import { NavLink } from 'react-router-dom'
import { 
  FiHome, 
  FiShoppingBag, 
  FiPlusCircle, 
  FiList, 
  FiCreditCard,
  FiLogOut,
  FiChevronLeft,
  FiChevronRight
} from 'react-icons/fi'
import { useAuth } from '../../context/AuthContext'

const Sidebar = ({ sidebarOpen, setSidebarOpen }) => {
  const { logout } = useAuth()

  const menuItems = [
    { path: '/dashboard', icon: FiHome, label: 'Dashboard' },
    { path: '/services', icon: FiShoppingBag, label: 'Services' },
    { path: '/create-order', icon: FiPlusCircle, label: 'Create Order' },
    { path: '/orders', icon: FiList, label: 'Order History' },
    { path: '/wallet', icon: FiCreditCard, label: 'Wallet' },
  ]

  return (
    <aside className={`fixed left-0 top-0 h-full bg-dark-100 border-r border-gray-800 transition-all duration-300 z-20 ${sidebarOpen ? 'w-64' : 'w-20'}`}>
      <div className="flex flex-col h-full">
        {/* Logo */}
        <div className="h-16 flex items-center justify-center border-b border-gray-800">
          {sidebarOpen ? (
            <h1 className="text-2xl font-bold gradient-text">SMM Pro</h1>
          ) : (
            <h1 className="text-2xl font-bold gradient-text">SP</h1>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-6">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center px-4 py-3 mx-2 mb-2 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-400 hover:bg-dark-200 hover:text-white'
                }`
              }
            >
              <item.icon className="text-xl" />
              {sidebarOpen && <span className="ml-3">{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t border-gray-800">
          <button
            onClick={logout}
            className="flex items-center w-full px-4 py-2 text-gray-400 hover:text-white hover:bg-dark-200 rounded-lg transition-colors"
          >
            <FiLogOut className="text-xl" />
            {sidebarOpen && <span className="ml-3">Logout</span>}
          </button>
        </div>

        {/* Toggle Button */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="absolute -right-3 top-20 bg-primary-600 rounded-full p-1 text-white"
        >
          {sidebarOpen ? <FiChevronLeft /> : <FiChevronRight />}
        </button>
      </div>
    </aside>
  )
}

export default Sidebar