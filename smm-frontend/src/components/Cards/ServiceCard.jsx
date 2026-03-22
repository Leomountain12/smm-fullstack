import React from 'react'
import { FiShoppingCart, FiTrendingUp, FiInstagram, FiYoutube, FiTwitter, FiFacebook } from 'react-icons/fi'
import { FaTiktok } from 'react-icons/fa'

const getPlatformIcon = (platform) => {
  switch (platform?.toLowerCase()) {
    case 'instagram':
      return <FiInstagram className="text-pink-500" size={24} />
    case 'youtube':
      return <FiYoutube className="text-red-500" size={24} />
    case 'tiktok':
      return <FaTiktok className="text-white" size={22} />
    case 'twitter':
      return <FiTwitter className="text-blue-400" size={24} />
    case 'facebook':
      return <FiFacebook className="text-blue-600" size={24} />
    default:
      return <FiTrendingUp className="text-primary-500" size={24} />
  }
}

const ServiceCard = ({ service, onClick }) => {
  return (
    <div
      onClick={onClick}
      className="glass-effect rounded-xl p-5 cursor-pointer transition-all duration-300 hover:transform hover:scale-105 hover:shadow-xl border border-gray-800 hover:border-primary-500 group"
    >
      {/* Platform Icon & Category */}
      <div className="flex justify-between items-start mb-3">
        <div className="text-2xl group-hover:scale-110 transition-transform">
          {getPlatformIcon(service.platform)}
        </div>
        <span className="text-xs bg-dark-100 text-gray-400 px-2 py-1 rounded-full capitalize">
          {service.category || 'General'}
        </span>
      </div>

      {/* Service Name */}
      <h3 className="text-lg font-semibold text-white mb-2 line-clamp-1">{service.name}</h3>
      
      {/* Description */}
      <p className="text-gray-400 text-sm mb-3 line-clamp-2">
        {service.description || `Get ${service.name.toLowerCase()} for your ${service.platform} account`}
      </p>

      {/* Price & Quantity Range */}
      <div className="space-y-2 mb-4">
        <div className="flex justify-between items-center">
          <span className="text-gray-500 text-sm">Price per unit</span>
          <span className="text-primary-500 font-bold">${service.price}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-500 text-sm">Quantity Range</span>
          <span className="text-gray-300 text-sm">
            {service.min_quantity} - {service.max_quantity}
          </span>
        </div>
      </div>

      {/* Order Button */}
      <button
        className="w-full bg-primary-600 hover:bg-primary-700 text-white py-2 rounded-lg transition flex items-center justify-center gap-2 group-hover:shadow-lg"
        onClick={(e) => {
          e.stopPropagation()
          onClick()
        }}
      >
        <FiShoppingCart size={16} />
        <span>Order Now</span>
      </button>
    </div>
  )
}

export default ServiceCard