// import React, { useState } from 'react'
// import { Link, useNavigate } from 'react-router-dom'
// import { useAuth } from '../context/AuthContext'
// import { FiUser, FiMail, FiLock, FiEye, FiEyeOff } from 'react-icons/fi'

// const Register = () => {
//   const [formData, setFormData] = useState({
//     full_name: '',
//     email: '',
//     password: '',
//     confirm_password: ''
//   })
//   const [showPassword, setShowPassword] = useState(false)
//   const [loading, setLoading] = useState(false)
//   const { register } = useAuth()
//   const navigate = useNavigate()

//   const handleSubmit = async (e) => {
//     e.preventDefault()
    
//     if (formData.password !== formData.confirm_password) {
//       alert('Passwords do not match')
//       return
//     }

//     setLoading(true)
//     const result = await register({
//       full_name: formData.full_name,
//       email: formData.email,
//       password: formData.password
//     })
    
//     if (result.success) {
//       navigate('/login')
//     }
//     setLoading(false)
//   }

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-dark-300 via-dark-200 to-dark-100">
//       <div className="glass-effect rounded-2xl p-8 w-full max-w-md">
//         <div className="text-center mb-8">
//           <h1 className="text-3xl font-bold gradient-text">Create Account</h1>
//           <p className="text-gray-400 mt-2">Start growing your social media</p>
//         </div>

//         <form onSubmit={handleSubmit} className="space-y-5">
//           <div>
//             <label className="block text-gray-300 mb-2">Full Name</label>
//             <div className="relative">
//               <FiUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
//               <input
//                 type="text"
//                 value={formData.full_name}
//                 onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
//                 className="w-full bg-dark-100 border border-gray-700 rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none focus:border-primary-500 transition"
//                 required
//               />
//             </div>
//           </div>

//           <div>
//             <label className="block text-gray-300 mb-2">Email Address</label>
//             <div className="relative">
//               <FiMail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
//               <input
//                 type="email"
//                 value={formData.email}
//                 onChange={(e) => setFormData({ ...formData, email: e.target.value })}
//                 className="w-full bg-dark-100 border border-gray-700 rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none focus:border-primary-500 transition"
//                 required
//               />
//             </div>
//           </div>

//           <div>
//             <label className="block text-gray-300 mb-2">Password</label>
//             <div className="relative">
//               <FiLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
//               <input
//                 type={showPassword ? 'text' : 'password'}
//                 value={formData.password}
//                 onChange={(e) => setFormData({ ...formData, password: e.target.value })}
//                 className="w-full bg-dark-100 border border-gray-700 rounded-lg pl-10 pr-12 py-3 text-white focus:outline-none focus:border-primary-500 transition"
//                 required
//               />
//             </div>
//           </div>

//           <div>
//             <label className="block text-gray-300 mb-2">Confirm Password</label>
//             <div className="relative">
//               <FiLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
//               <input
//                 type={showPassword ? 'text' : 'password'}
//                 value={formData.confirm_password}
//                 onChange={(e) => setFormData({ ...formData, confirm_password: e.target.value })}
//                 className="w-full bg-dark-100 border border-gray-700 rounded-lg pl-10 pr-12 py-3 text-white focus:outline-none focus:border-primary-500 transition"
//                 required
//               />
//               <button
//                 type="button"
//                 onClick={() => setShowPassword(!showPassword)}
//                 className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-300"
//               >
//                 {showPassword ? <FiEyeOff /> : <FiEye />}
//               </button>
//             </div>
//           </div>

//           <button
//             type="submit"
//             disabled={loading}
//             className="w-full bg-primary-600 hover:bg-primary-700 text-white py-3 rounded-lg font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
//           >
//             {loading ? 'Creating Account...' : 'Sign Up'}
//           </button>
//         </form>

//         <div className="mt-6 text-center">
//           <p className="text-gray-400">
//             Already have an account?{' '}
//             <Link to="/login" className="text-primary-500 hover:text-primary-400">
//               Sign In
//             </Link>
//           </p>
//         </div>
//       </div>
//     </div>
//   )
// }

// export default Register

import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiUserPlus } from 'react-icons/fi'

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',        // ← ADD THIS
    full_name: '',
    email: '',
    password: '',
    confirm_password: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const { register } = useAuth()
  const navigate = useNavigate()

  const validateForm = () => {
    const newErrors = {}
    
    // Validate username
    if (!formData.username.trim()) {
      newErrors.username = 'Username is required'
    } else if (formData.username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters'
    } else if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
      newErrors.username = 'Username can only contain letters, numbers, and underscore'
    }
    
    // Validate email
    if (!formData.email) {
      newErrors.email = 'Email is required'
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid'
    }
    
    // Validate password
    if (!formData.password) {
      newErrors.password = 'Password is required'
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters'
    }
    
    // Validate confirm password
    if (formData.password !== formData.confirm_password) {
      newErrors.confirm_password = 'Passwords do not match'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    setLoading(true)
    
    // Prepare data for backend
    const userData = {
      username: formData.username,
      email: formData.email,
      full_name: formData.full_name || formData.username,  // Use username if full_name empty
      password: formData.password
    }
    
    console.log('Sending registration data:', { ...userData, password: '***' })
    
    const result = await register(userData)
    
    if (result.success) {
      navigate('/login')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-dark-300 via-dark-200 to-dark-100 p-4">
      <div className="bg-dark-200 rounded-2xl p-8 w-full max-w-md border border-gray-700">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white">Create Account</h1>
          <p className="text-gray-400 mt-2">Start growing your social media presence</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Username Field - NEW */}
          <div>
            <label className="block text-gray-300 mb-2">
              Username <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <FiUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                placeholder="e.g., john_doe"
                value={formData.username}
                onChange={(e) => {
                  const value = e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '')
                  setFormData({ ...formData, username: value })
                  if (errors.username) setErrors({ ...errors, username: '' })
                }}
                className={`w-full bg-dark-100 border ${errors.username ? 'border-red-500' : 'border-gray-700'} rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none focus:border-primary-500 transition`}
                required
              />
            </div>
            {errors.username && (
              <p className="text-red-400 text-xs mt-1">{errors.username}</p>
            )}
            <p className="text-gray-500 text-xs mt-1">
              Username must be at least 3 characters (letters, numbers, underscore)
            </p>
          </div>

          {/* Full Name Field - Optional */}
          <div>
            <label className="block text-gray-300 mb-2">
              Full Name <span className="text-gray-500 text-xs">(Optional)</span>
            </label>
            <div className="relative">
              <FiUserPlus className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                placeholder="e.g., John Doe"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                className="w-full bg-dark-100 border border-gray-700 rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none focus:border-primary-500 transition"
              />
            </div>
          </div>

          {/* Email Field */}
          <div>
            <label className="block text-gray-300 mb-2">
              Email Address <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <FiMail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
              <input
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={(e) => {
                  setFormData({ ...formData, email: e.target.value })
                  if (errors.email) setErrors({ ...errors, email: '' })
                }}
                className={`w-full bg-dark-100 border ${errors.email ? 'border-red-500' : 'border-gray-700'} rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none focus:border-primary-500 transition`}
                required
              />
            </div>
            {errors.email && (
              <p className="text-red-400 text-xs mt-1">{errors.email}</p>
            )}
          </div>

          {/* Password Field */}
          <div>
            <label className="block text-gray-300 mb-2">
              Password <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <FiLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => {
                  setFormData({ ...formData, password: e.target.value })
                  if (errors.password) setErrors({ ...errors, password: '' })
                }}
                className={`w-full bg-dark-100 border ${errors.password ? 'border-red-500' : 'border-gray-700'} rounded-lg pl-10 pr-12 py-3 text-white focus:outline-none focus:border-primary-500 transition`}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-300"
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
            {errors.password && (
              <p className="text-red-400 text-xs mt-1">{errors.password}</p>
            )}
            <p className="text-gray-500 text-xs mt-1">
              Password must be at least 6 characters
            </p>
          </div>

          {/* Confirm Password Field */}
          <div>
            <label className="block text-gray-300 mb-2">
              Confirm Password <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <FiLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={formData.confirm_password}
                onChange={(e) => {
                  setFormData({ ...formData, confirm_password: e.target.value })
                  if (errors.confirm_password) setErrors({ ...errors, confirm_password: '' })
                }}
                className={`w-full bg-dark-100 border ${errors.confirm_password ? 'border-red-500' : 'border-gray-700'} rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none focus:border-primary-500 transition`}
                required
              />
            </div>
            {errors.confirm_password && (
              <p className="text-red-400 text-xs mt-1">{errors.confirm_password}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary-600 hover:bg-primary-700 text-white py-3 rounded-lg font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-gray-400">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-500 hover:text-primary-400">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Register