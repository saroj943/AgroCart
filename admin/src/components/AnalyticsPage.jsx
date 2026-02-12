import React from 'react'
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts'
import { FiTrendingUp, FiShoppingBag, FiUser, FiDollarSign } from 'react-icons/fi'

const AnalyticsPage = () => {
  // Sample data
  const salesData = [
    { month: 'Jan', sales: 12000, orders: 45, visitors: 1200 },
    { month: 'Feb', sales: 19000, orders: 52, visitors: 1500 },
    { month: 'Mar', sales: 15000, orders: 48, visitors: 1300 },
    { month: 'Apr', sales: 22000, orders: 65, visitors: 1800 },
    { month: 'May', sales: 18000, orders: 58, visitors: 1600 },
    { month: 'Jun', sales: 24000, orders: 72, visitors: 2000 },
  ]

  const categoryData = [
    { name: 'Fruits', value: 35, color: '#10b981' },
    { name: 'Vegetables', value: 25, color: '#3b82f6' },
    { name: 'Dairy', value: 20, color: '#8b5cf6' },
    { name: 'Bakery', value: 15, color: '#f59e0b' },
    { name: 'Meat', value: 5, color: '#ef4444' },
  ]

  const COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444']

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-emerald-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-emerald-800 mb-2">Analytics Dashboard</h1>
          <p className="text-gray-600">Detailed insights and performance metrics</p>
        </div>

        {/* Main Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Sales Trend */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Sales Trend</h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" stroke="#666" />
                  <YAxis stroke="#666" />
                  <Tooltip />
                  <Area 
                    type="monotone" 
                    dataKey="sales" 
                    fill="url(#colorSales)" 
                    stroke="#10b981" 
                    fillOpacity={0.3}
                  />
                  <defs>
                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Orders vs Visitors */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Orders vs Visitors</h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" stroke="#666" />
                  <YAxis stroke="#666" />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="orders" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="visitors" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Category Distribution */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Product Category Distribution</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value}%`, 'Share']} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-xl shadow-lg p-6">
            <div className="flex items-center">
              <div className="bg-white bg-opacity-20 p-3 rounded-lg mr-4">
                <FiDollarSign size={24} />
              </div>
              <div>
                <p className="text-sm opacity-80">Avg. Order Value</p>
                <p className="text-2xl font-bold">₹1,240</p>
                <p className="text-xs opacity-80 mt-1">+12% from last month</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl shadow-lg p-6">
            <div className="flex items-center">
              <div className="bg-white bg-opacity-20 p-3 rounded-lg mr-4">
                <FiShoppingBag size={24} />
              </div>
              <div>
                <p className="text-sm opacity-80">Conversion Rate</p>
                <p className="text-2xl font-bold">3.2%</p>
                <p className="text-xs opacity-80 mt-1">+0.4% from last month</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl shadow-lg p-6">
            <div className="flex items-center">
              <div className="bg-white bg-opacity-20 p-3 rounded-lg mr-4">
                <FiUser size={24} />
              </div>
              <div>
                <p className="text-sm opacity-80">Repeat Customers</p>
                <p className="text-2xl font-bold">42%</p>
                <p className="text-xs opacity-80 mt-1">+8% from last month</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-xl shadow-lg p-6">
            <div className="flex items-center">
              <div className="bg-white bg-opacity-20 p-3 rounded-lg mr-4">
                <FiTrendingUp size={24} />
              </div>
              <div>
                <p className="text-sm opacity-80">Growth Rate</p>
                <p className="text-2xl font-bold">18.5%</p>
                <p className="text-xs opacity-80 mt-1">+2.3% from last month</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AnalyticsPage