import React from 'react'
import { Link } from 'react-router-dom'
import { FiTrendingUp, FiShield, FiClock, FiZap } from 'react-icons/fi'

const LandingPage = () => {
  const features = [
    { icon: FiZap, title: 'Fast Delivery', description: 'Instant order processing with high-speed delivery' },
    { icon: FiTrendingUp, title: 'High Quality', description: 'Real engagement from active users' },
    { icon: FiShield, title: 'Secure Payments', description: 'Protected transactions with Paystack' },
    { icon: FiClock, title: '24/7 Support', description: 'Round-the-clock customer service' }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-300 via-dark-200 to-dark-100">
      {/* Navigation */}
      <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold gradient-text">SMM Pro</h1>
        <div className="space-x-4">
          <Link to="/login" className="text-gray-300 hover:text-white transition">Login</Link>
          <Link to="/register" className="bg-primary-600 hover:bg-primary-700 px-6 py-2 rounded-lg transition">Sign Up</Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-20">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-bold mb-6">
            Boost Your Social Media
            <span className="gradient-text"> Presence</span>
          </h1>
          <p className="text-xl text-gray-400 mb-10">
            Get real followers, likes, and views for all social media platforms.
            Fast, reliable, and secure SMM services.
          </p>
          <Link
            to="/register"
            className="inline-block bg-primary-600 hover:bg-primary-700 text-white px-8 py-4 rounded-lg text-lg font-semibold transition transform hover:scale-105"
          >
            Get Started Now
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20">
          {[
            { label: 'Orders Completed', value: '50K+' },
            { label: 'Happy Clients', value: '10K+' },
            { label: 'Services', value: '500+' },
            { label: 'Platforms', value: '15+' }
          ].map((stat, idx) => (
            <div key={idx} className="glass-effect rounded-lg p-6 text-center">
              <div className="text-3xl font-bold text-primary-500">{stat.value}</div>
              <div className="text-gray-400 mt-2">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-6 py-20">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
          Why Choose <span className="gradient-text">SMM Pro</span>
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, idx) => (
            <div key={idx} className="glass-effect rounded-lg p-6 card-hover">
              <feature.icon className="text-4xl text-primary-500 mb-4" />
              <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-gray-400">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-6 py-20">
        <div className="glass-effect rounded-2xl p-12 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Grow Your Social Media?
          </h2>
          <p className="text-xl text-gray-400 mb-8">
            Join thousands of satisfied customers and start growing today.
          </p>
          <Link
            to="/register"
            className="inline-block bg-primary-600 hover:bg-primary-700 text-white px-8 py-4 rounded-lg text-lg font-semibold transition"
          >
            Create Free Account
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-8">
        <div className="container mx-auto px-6 text-center text-gray-500">
          <p>&copy; 2024 SMM Pro. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage