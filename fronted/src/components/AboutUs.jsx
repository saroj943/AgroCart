import React from "react";
import { 
  FaAward, 
  FaUsers, 
  FaShippingFast, 
  FaLeaf, 
  FaHandHoldingHeart, 
  FaRecycle,
  FaTruck,
  FaHeart,
  FaStar,
  FaChartLine,
  FaSeedling
} from "react-icons/fa";
import { Link } from "react-router-dom";

const AboutUs = () => {
  const features = [
    {
      icon: <FaLeaf className="text-3xl text-emerald-300" />,
      title: "100% Organic",
      description: "All products are certified organic and sourced directly from trusted local farms."
    },
    {
      icon: <FaShippingFast className="text-3xl text-emerald-300" />,
      title: "Fast Delivery",
      description: "Fresh groceries delivered to your doorstep within 24 hours guaranteed."
    },
    {
      icon: <FaHandHoldingHeart className="text-3xl text-emerald-300" />,
      title: "Quality Guarantee",
      description: "We stand behind the freshness and quality of every single product."
    },
    {
      icon: <FaRecycle className="text-3xl text-emerald-300" />,
      title: "Eco-Friendly",
      description: "Sustainable packaging and environmentally conscious practices always."
    },
    {
      icon: <FaUsers className="text-3xl text-emerald-300" />,
      title: "Community Focus",
      description: "Supporting local farmers and building stronger communities together."
    },
    {
      icon: <FaAward className="text-3xl text-emerald-300" />,
      title: "Award Winning",
      description: "Recognized for excellence in organic grocery delivery nationwide."
    }
  ];

  const stats = [
    { value: "50+", label: "Local Farms", icon: <FaSeedling /> },
    { value: "10K+", label: "Happy Customers", icon: <FaHeart /> },
    { value: "24/7", label: "Delivery Service", icon: <FaTruck /> },
    { value: "100%", label: "Organic Products", icon: <FaLeaf /> }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-950 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-20 left-10 w-64 h-64 bg-emerald-400 rounded-full mix-blend-screen filter blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-80 h-80 bg-green-400 rounded-full mix-blend-screen filter blur-3xl"></div>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header Section - REMOVED "Our Story" badge */}
        <div className="text-center mb-16 pt-8">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            <span className="text-emerald-100">About </span>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-green-300">
              AgroCart
            </span>
          </h1>
          
          <div className="w-32 h-1.5 bg-gradient-to-r from-emerald-400 to-green-300 rounded-full mx-auto mb-8 shadow-lg shadow-emerald-500/30"></div>
          
          <p className="text-xl text-emerald-200 max-w-3xl mx-auto leading-relaxed backdrop-blur-sm bg-emerald-900/30 p-6 rounded-2xl border border-emerald-700/50">
            Your trusted partner for farm-fresh, organic groceries delivered straight to your door. 
            We're committed to exceptional quality, sustainable practices, and supporting local communities.
          </p>
        </div>

        {/* Mission Section */}
        <div className="bg-emerald-900/40 backdrop-blur-sm rounded-2xl shadow-2xl shadow-emerald-950/50 p-8 mb-16 border border-emerald-700/50 hover:border-emerald-600/50 transition-all duration-500">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div className="space-y-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-green-500 rounded-xl flex items-center justify-center">
                  <FaSeedling className="text-white text-lg" />
                </div>
                <h2 className="text-3xl font-bold text-emerald-100">Our Mission</h2>
              </div>
              
              <p className="text-lg text-emerald-200 leading-relaxed">
                At AgroCart, we believe everyone deserves access to fresh, healthy, and affordable groceries. 
                We bridge the gap between local farmers and urban consumers, ensuring you get premium quality 
                produce while supporting sustainable agriculture practices that respect our planet.
              </p>
              
              <div className="space-y-4">
                {[
                  "Direct partnerships with certified local farmers",
                  "Rigorous quality control and freshness standards",
                  "Eco-friendly packaging and carbon-neutral delivery",
                  "Transparent pricing and fair trade practices"
                ].map((item, index) => (
                  <div key={index} className="flex items-center group">
                    <div className="w-8 h-8 bg-emerald-800/50 rounded-full flex items-center justify-center mr-3 group-hover:scale-110 transition-transform">
                      <div className="w-2 h-2 bg-gradient-to-r from-emerald-400 to-green-300 rounded-full"></div>
                    </div>
                    <span className="text-emerald-300 group-hover:text-emerald-100 transition-colors">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-emerald-900/80 to-green-900/80 backdrop-blur-sm rounded-2xl p-8 text-emerald-100 border border-emerald-700/50 relative overflow-hidden">
              <div className="absolute top-4 right-4 w-16 h-16 bg-emerald-500/10 rounded-full"></div>
              <div className="absolute bottom-4 left-4 w-12 h-12 bg-green-500/10 rounded-full"></div>
              
              <h3 className="text-2xl font-bold mb-6 text-emerald-50 relative z-10">Why Choose Us?</h3>
              <ul className="space-y-4 relative z-10">
                {[
                  "Farm-fresh quality with 100% satisfaction guarantee",
                  "24-hour delivery promise for ultimate convenience",
                  "Competitive prices with no hidden charges",
                  "Personalized customer support available 24/7"
                ].map((item, index) => (
                  <li key={index} className="flex items-center group">
                    <div className="w-8 h-8 bg-gradient-to-r from-emerald-500/20 to-green-500/20 rounded-lg flex items-center justify-center mr-3 group-hover:bg-gradient-to-r group-hover:from-emerald-500/30 group-hover:to-green-500/30 transition-all">
                      <FaStar className="text-emerald-300 text-xs" />
                    </div>
                    <span className="group-hover:text-emerald-50 transition-colors">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-emerald-100 mb-4">
              What Makes Us <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-green-300">Different</span>
            </h2>
            <p className="text-emerald-300 max-w-2xl mx-auto">
              Discover the unique values that set AgroCart apart in delivering exceptional quality
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div 
                key={index} 
                className="group bg-emerald-900/40 backdrop-blur-sm rounded-2xl p-6 border border-emerald-700/50 hover:border-emerald-600/50 hover:shadow-2xl hover:shadow-emerald-900/30 transition-all duration-500 hover:-translate-y-2"
              >
                <div className="flex flex-col items-center text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-emerald-900 to-emerald-800 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                    {feature.icon}
                  </div>
                  
                  <h3 className="text-xl font-bold text-emerald-100 mb-3 group-hover:text-emerald-50 transition-colors">
                    {feature.title}
                  </h3>
                  
                  <p className="text-emerald-300 group-hover:text-emerald-200 transition-colors leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Stats Section - UPDATED year to 2025 */}
        <div className="bg-gradient-to-r from-emerald-900/60 to-green-900/60 backdrop-blur-sm rounded-2xl p-8 text-emerald-100 border border-emerald-700/50 shadow-xl shadow-emerald-950/50 relative overflow-hidden">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {stats.map((stat, index) => (
              <div key={index} className="group relative">
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 to-green-500/10 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                <div className="flex justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
                  <div className="w-12 h-12 bg-gradient-to-br from-emerald-800 to-emerald-700 rounded-xl flex items-center justify-center">
                    <div className="text-emerald-300 text-lg">
                      {stat.icon}
                    </div>
                  </div>
                </div>
                
                <div className="text-3xl md:text-4xl font-bold mb-2 text-emerald-50 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-emerald-300 group-hover:to-green-300 transition-all">
                  {stat.value}
                </div>
                
                <div className="text-emerald-300 group-hover:text-emerald-200 transition-colors">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
          
          {/* CHANGED to 2025 */}
          <div className="mt-8 pt-8 border-t border-emerald-700/50 text-center">
            <div className="inline-flex items-center space-x-2 bg-emerald-800/50 px-4 py-2 rounded-full">
              <FaChartLine className="text-emerald-300" />
              <span className="text-emerald-200 text-sm">Growing together since 2025</span>
            </div>
          </div>
        </div>

        {/* Call to Action - UPDATED button to link to Items page */}
        <div className="mt-16 text-center">
          <div className="inline-block bg-gradient-to-r from-emerald-900/50 to-green-900/50 backdrop-blur-sm p-8 rounded-2xl border border-emerald-700/50 max-w-2xl mx-auto">
            <h3 className="text-2xl font-bold text-emerald-100 mb-4">
              Join Our Green Revolution
            </h3>
            <p className="text-emerald-300 mb-6">
              Experience the difference with AgroCart - where quality meets sustainability
            </p>
            <Link to="/items">
              <button className="bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-600 hover:to-green-600 text-white font-semibold py-3 px-8 rounded-full transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-emerald-500/30">
                Shop Fresh Now
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutUs;