// import React, { useState, useEffect } from 'react'
// import { useNavigate } from 'react-router-dom'
// import { useOrders } from '../context/OrderContext'
// import ServiceCard from '../components/Cards/ServiceCard'

// const Services = () => {
//   const { services, fetchServices, loading } = useOrders()
//   const [searchTerm, setSearchTerm] = useState('')
//   const [selectedCategory, setSelectedCategory] = useState('all')
//   const navigate = useNavigate()

//   useEffect(() => {
//     fetchServices()
//   }, [])

//   const categories = ['all', ...new Set(services.map(s => s.category))]

//   const filteredServices = services.filter(service => {
//     const matchesSearch = service.name.toLowerCase().includes(searchTerm.toLowerCase())
//     const matchesCategory = selectedCategory === 'all' || service.category === selectedCategory
//     return matchesSearch && matchesCategory
//   })

//   return (
//     <div className="space-y-6">
//       <div className="flex justify-between items-center">
//         <h1 className="text-2xl font-bold">Available Services</h1>
//       </div>

//       {/* Filters */}
//       <div className="glass-effect rounded-xl p-6">
//         <div className="grid md:grid-cols-2 gap-4">
//           <input
//             type="text"
//             placeholder="Search services..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//             className="bg-dark-100 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary-500"
//           />
//           <select
//             value={selectedCategory}
//             onChange={(e) => setSelectedCategory(e.target.value)}
//             className="bg-dark-100 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary-500"
//           >
//             {categories.map(cat => (
//               <option key={cat} value={cat}>{cat.toUpperCase()}</option>
//             ))}
//           </select>
//         </div>
//       </div>

//       {/* Services Grid */}
//       {loading ? (
//         <div className="flex justify-center py-12">
//           <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
//         </div>
//       ) : (
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//           {filteredServices.map(service => (
//             <ServiceCard
//               key={service.id}
//               service={service}
//               onOrder={() => navigate(`/create-order/${service.id}`)}
//             />
//           ))}
//         </div>
//       )}
//     </div>
//   )
// }

// export default Services
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useOrders } from '../context/OrderContext'
import ServiceCard from '../components/Cards/ServiceCard'
import LoadingSpinner from '../components/LoadingSpinner'
import { FiSearch, FiFilter, FiGrid, FiList, FiInstagram, FiYoutube, FiTwitter, FiFacebook } from 'react-icons/fi'
import { FaTiktok } from 'react-icons/fa'

// Add this function - it was missing!
const getPlatformIcon = (platform) => {
  switch (platform?.toLowerCase()) {
    case 'instagram':
      return <FiInstagram className="text-pink-500" size={20} />
    case 'youtube':
      return <FiYoutube className="text-red-500" size={20} />
    case 'tiktok':
      return <FaTiktok className="text-white" size={18} />
    case 'twitter':
      return <FiTwitter className="text-blue-400" size={20} />
    case 'facebook':
      return <FiFacebook className="text-blue-600" size={20} />
    default:
      return null
  }
}

const Services = () => {
  const [services, setServices] = useState([])
  const [filteredServices, setFilteredServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedPlatform, setSelectedPlatform] = useState('all')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [platforms, setPlatforms] = useState([])
  const [categories, setCategories] = useState([])
  const [viewMode, setViewMode] = useState('grid')
  const { fetchServices } = useOrders()
  const navigate = useNavigate()

  useEffect(() => {
    loadServices()
  }, [])

  useEffect(() => {
    filterServices()
  }, [searchTerm, selectedPlatform, selectedCategory, services])

  const loadServices = async () => {
    setLoading(true)
    try {
      const data = await fetchServices()
      console.log('Loaded services:', data) // Debug log
      setServices(data)
      setFilteredServices(data)
      
      // Extract unique platforms
      const uniquePlatforms = [...new Set(data.map(s => s.platform).filter(Boolean))]
      setPlatforms(uniquePlatforms)
      
      // Extract unique categories
      const uniqueCategories = [...new Set(data.map(s => s.category).filter(Boolean))]
      setCategories(uniqueCategories)
    } catch (error) {
      console.error('Failed to load services:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterServices = () => {
    let filtered = [...services]
    
    // Filter by platform
    if (selectedPlatform !== 'all') {
      filtered = filtered.filter(s => s.platform === selectedPlatform)
    }
    
    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(s => s.category === selectedCategory)
    }
    
    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(s => 
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.platform?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }
    
    setFilteredServices(filtered)
  }

  const handleServiceClick = (service) => {
    navigate(`/create-order/${service.service_id}`)
  }

  if (loading) {
    return <LoadingSpinner />
  }

  return (
    <div className="p-4 md:p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-white">Social Media Services</h1>
        <p className="text-gray-400 mt-2">Boost your social media presence with our high-quality services</p>
      </div>

      {/* Filters */}
      <div className="glass-effect rounded-xl p-4 mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search Bar */}
          <div className="flex-1 relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
            <input
              type="text"
              placeholder="Search services by name, platform, or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-dark-100 border border-gray-700 rounded-lg pl-10 pr-4 py-2 text-white focus:outline-none focus:border-primary-500"
            />
          </div>
          
          {/* Platform Filter */}
          <div className="flex items-center gap-2">
            <FiFilter className="text-gray-500" />
            <select
              value={selectedPlatform}
              onChange={(e) => setSelectedPlatform(e.target.value)}
              className="bg-dark-100 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary-500"
            >
              <option value="all">All Platforms</option>
              {platforms.map(platform => (
                <option key={platform} value={platform}>
                  {platform.charAt(0).toUpperCase() + platform.slice(1)}
                </option>
              ))}
            </select>
          </div>
          
          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-dark-100 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary-500"
          >
            <option value="all">All Categories</option>
            {categories.map(category => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          
          {/* View Toggle */}
          <div className="flex gap-1 bg-dark-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded ${viewMode === 'grid' ? 'bg-primary-600 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              <FiGrid size={18} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded ${viewMode === 'list' ? 'bg-primary-600 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              <FiList size={18} />
            </button>
          </div>
        </div>
        
        {/* Results Count */}
        <div className="mt-3 text-sm text-gray-500">
          Found {filteredServices.length} service{filteredServices.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Services Grid/List */}
      {filteredServices.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-400 text-lg">No services found</p>
          <p className="text-gray-500 text-sm mt-2">Try adjusting your search or filter</p>
          <button
            onClick={() => {
              setSearchTerm('')
              setSelectedPlatform('all')
              setSelectedCategory('all')
            }}
            className="mt-4 text-primary-500 hover:text-primary-400"
          >
            Clear all filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredServices.map((service) => (
            <ServiceCard
              key={service.id}
              service={service}
              onClick={() => handleServiceClick(service)}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredServices.map((service) => (
            <div
              key={service.id}
              onClick={() => handleServiceClick(service)}
              className="glass-effect rounded-xl p-4 cursor-pointer hover:border-primary-500 transition flex flex-wrap items-center justify-between gap-4"
            >
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  {getPlatformIcon(service.platform)}
                  <h3 className="text-white font-semibold">{service.name}</h3>
                  <span className="text-xs bg-dark-100 text-gray-400 px-2 py-1 rounded capitalize">
                    {service.category}
                  </span>
                </div>
                <p className="text-gray-400 text-sm">{service.description?.substring(0, 100)}...</p>
              </div>
              <div className="text-right">
                <div className="text-primary-500 font-bold">${service.price}/unit</div>
                <div className="text-gray-500 text-xs">Min: {service.min_quantity}</div>
                <button className="mt-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-1 rounded text-sm">
                  Order Now
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Services