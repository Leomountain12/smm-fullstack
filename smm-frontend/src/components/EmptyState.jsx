import React from 'react'
import { FiInbox } from 'react-icons/fi'

const EmptyState = ({ title, message, icon: Icon = FiInbox, action }) => {
  return (
    <div className="text-center py-12">
      <div className="w-20 h-20 mx-auto mb-4 bg-dark-100 rounded-full flex items-center justify-center">
        <Icon className="text-4xl text-gray-500" />
      </div>
      <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
      <p className="text-gray-400 mb-4">{message}</p>
      {action && (
        <button
          onClick={action.onClick}
          className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2 rounded-lg transition"
        >
          {action.label}
        </button>
      )}
    </div>
  )
}

export default EmptyState