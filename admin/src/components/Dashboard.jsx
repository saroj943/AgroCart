import React, { useState, useEffect } from 'react'
import { 
  FiPackage, FiShoppingBag, FiUsers, 
  FiTrendingUp, FiActivity, FiCalendar, FiStar, FiEye,
  FiChevronRight, FiFilter, FiRefreshCw, FiAlertCircle,
  FiDollarSign
} from 'react-icons/fi'
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    revenue: 0,
    customers: 0,
    todayOrders: 0,
    lowStock: 0,
    paidOrdersCount: 0
  })
  
  const [recentOrders, setRecentOrders] = useState([])
  const [topProducts, setTopProducts] = useState([])
  const [salesData, setSalesData] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [ordersByDate, setOrdersByDate] = useState({})
  const navigate = useNavigate()

  useEffect(() => {
    fetchDashboardData()
  }, [])

  // Helper function to determine if order is paid AND delivered
  const isOrderPaidAndDelivered = (order) => {
    // Order must be delivered
    if (order.status !== 'Delivered') {
      return false;
    }
    
    // Check payment status
    if (order.paymentStatus === 'Paid') {
      return true;
    }
    
    // For COD orders, status delivered automatically means paid
    if (order.paymentMethod === 'COD' || order.paymentMethod === 'Cash on Delivery') {
      return true; // COD orders are paid when delivered
    }
    
    return false;
  }

  const fetchDashboardData = async () => {
    try {
      setLoading(true); // Show loading when refreshing
      // Fetch products
      const productsRes = await axios.get('http://localhost:4000/api/items')
      const ordersRes = await axios.get('http://localhost:4000/api/orders')
      
      const products = productsRes.data
      const orders = ordersRes.data
      
      // Group orders by date
      const ordersGroupedByDate = {}
      orders.forEach(order => {
        const orderDate = order.date.split('T')[0] // Get YYYY-MM-DD format
        if (!ordersGroupedByDate[orderDate]) {
          ordersGroupedByDate[orderDate] = []
        }
        ordersGroupedByDate[orderDate].push(order)
      })
      
      setOrdersByDate(ordersGroupedByDate)
      
      // Calculate today's orders
      const today = new Date().toISOString().split('T')[0]
      const todayOrdersList = ordersGroupedByDate[today] || []
      
      // Get ONLY paid AND delivered orders
      const paidDeliveredOrders = orders.filter(order => isOrderPaidAndDelivered(order));
      
      // Calculate revenue ONLY from paid AND delivered orders
      const totalRevenue = paidDeliveredOrders.reduce((sum, order) => {
        const subtotal = order.subtotal || order.total || 0
        const shipping = order.shipping || (subtotal > 1000 ? 0 : 120)
        return sum + subtotal + shipping
      }, 0)
      
      // Get unique customers from PAID AND DELIVERED orders
      const customers = new Set(paidDeliveredOrders.map(order => order.customer.email || order.customer.phone)).size
      
      // Calculate low stock items - SYNCED WITH ListItemsPage
      // ListItemsPage uses: stock > 0 && stock <= minStockLevel (default is 5 in ListItemsPage)
      const lowStockItems = products.filter(product => {
        const currentStock = product.stock || 0;
        const minStockLevel = product.minStockLevel || 5; // Match ListItemsPage default of 5
        return currentStock > 0 && currentStock <= minStockLevel;
      }).length;
      
      setStats({
        totalProducts: products.length,
        totalOrders: orders.length, // Total orders (all statuses)
        revenue: totalRevenue, // Only from paid AND delivered orders
        customers,
        todayOrders: todayOrdersList.length,
        lowStock: lowStockItems, // Synchronized with ListItemsPage
        paidOrdersCount: paidDeliveredOrders.length
      })
      
      // Recent orders (last 5, including all statuses)
      setRecentOrders(orders.slice(0, 5))
      
      // Generate sales data from PAID AND DELIVERED orders only (last 6 months)
      const last6MonthsData = generateSalesData(paidDeliveredOrders)
      setSalesData(last6MonthsData)
      
      // Top products (based on order frequency from PAID AND DELIVERED orders)
      setTopProducts(getTopProducts(products, paidDeliveredOrders))
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  // Generate sales data from actual PAID AND DELIVERED orders
  const generateSalesData = (orders) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const currentMonth = new Date().getMonth()
    
    // Create data for last 6 months
    const data = []
    for (let i = 5; i >= 0; i--) {
      const monthIndex = (currentMonth - i + 12) % 12
      const monthName = months[monthIndex]
      
      // Filter PAID AND DELIVERED orders for this month
      const monthOrders = orders.filter(order => {
        const orderMonth = new Date(order.date).getMonth()
        return orderMonth === monthIndex
      })
      
      const monthSales = monthOrders.reduce((sum, order) => {
        const subtotal = order.subtotal || order.total || 0
        const shipping = order.shipping || (subtotal > 1000 ? 0 : 120)
        return sum + subtotal + shipping
      }, 0)
      
      data.push({
        month: monthName,
        sales: monthSales,
        orders: monthOrders.length
      })
    }
    
    return data
  }

  // Get top selling products from PAID AND DELIVERED orders
  const getTopProducts = (products, orders) => {
    // Count product occurrences in PAID AND DELIVERED orders
    const productCount = {}
    orders.forEach(order => {
      order.items?.forEach(item => {
        productCount[item.id] = (productCount[item.id] || 0) + item.quantity
      })
    })
    
    // Sort products by order count and take top 5
    const sortedProductIds = Object.entries(productCount)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([id]) => id)
    
    return sortedProductIds
      .map(id => products.find(p => p._id === id))
      .filter(Boolean)
      .slice(0, 5)
  }

  // Handle date selection for calendar
  const handleDateSelect = (date) => {
    const today = new Date()
    const selected = new Date(date)
    
    // Prevent selecting future dates
    if (selected > today) {
      return
    }
    
    setSelectedDate(date)
  }

  // Get orders for selected date
  const getOrdersForSelectedDate = () => {
    return ordersByDate[selectedDate] || []
  }

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })
  }

  // Navigate to all orders page
  const handleViewAllOrders = () => {
    navigate('/admin/orders')
  }

  // Navigate to order details
  const handleViewOrderDetails = (orderId) => {
    navigate(`/admin/orders?order=${orderId}`)
  }

  // Calculate max date for calendar (today)
  const maxDate = new Date().toISOString().split('T')[0]

  const StatCard = ({ title, value, icon: Icon, color, change, subtitle }) => (
    <div className="bg-white rounded-xl shadow-lg p-6 border-l-4" style={{ borderLeftColor: color }}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-500 text-sm mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-800">{value}</p>
          {subtitle && (
            <p className="text-xs text-gray-500 mt-1">{subtitle}</p>
          )}
          {change && (
            <div className="flex items-center mt-2">
              <FiTrendingUp className={`mr-1 ${change > 0 ? 'text-green-500' : 'text-red-500'}`} />
              <span className={`text-sm ${change > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {change > 0 ? '+' : ''}{change}% from last month
              </span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-full`} style={{ backgroundColor: `${color}20` }}>
          <Icon className="text-2xl" style={{ color }} />
        </div>
      </div>
    </div>
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-emerald-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-emerald-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-emerald-800 mb-1">Dashboard Overview</h1>
              <div className="flex items-center text-sm text-gray-500">
                <FiCalendar className="mr-2" />
                {formatDate(new Date().toISOString())}
              </div>
            </div>
            
            {/* Date Picker */}
            <div className="flex items-center space-x-4">
              <div className="bg-white rounded-lg shadow p-2">
                <div className="flex items-center">
                  <FiFilter className="text-gray-400 mr-2" />
                  <label htmlFor="date-select" className="text-sm text-gray-600 mr-2">
                    View Orders for:
                  </label>
                  <input
                    type="date"
                    id="date-select"
                    value={selectedDate}
                    max={maxDate}
                    onChange={(e) => handleDateSelect(e.target.value)}
                    className="border border-gray-300 rounded px-3 py-1 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                </div>
              </div>
              <button
                onClick={fetchDashboardData}
                className="bg-white p-2 rounded-lg shadow hover:shadow-md transition-shadow hover:bg-gray-50 active:scale-95"
                title="Refresh Data"
              >
                <FiRefreshCw className="text-gray-600" />
              </button>
            </div>
          </div>

          {/* Selected Date Orders Summary */}
          {selectedDate !== new Date().toISOString().split('T')[0] && (
            <div className="mb-6 bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-4">
              <div className="flex items-center">
                <FiCalendar className="text-blue-600 mr-3" />
                <div>
                  <h3 className="font-medium text-blue-800">Orders on {formatDate(selectedDate)}</h3>
                  <p className="text-sm text-blue-600">
                    {getOrdersForSelectedDate().length} orders totaling 
                    Rs{getOrdersForSelectedDate().reduce((sum, order) => {
                      const subtotal = order.subtotal || order.total || 0
                      const shipping = order.shipping || (subtotal > 1000 ? 0 : 120)
                      return sum + subtotal + shipping
                    }, 0).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
          <StatCard 
            title="Total Products" 
            value={stats.totalProducts} 
            icon={FiPackage} 
            color="#10b981"
            change={12}
          />
          <StatCard 
            title="Total Orders" 
            value={stats.totalOrders} 
            icon={FiShoppingBag} 
            color="#3b82f6"
            change={8}
          />
          <StatCard 
            title="Paid Revenue" 
            value={`Rs${stats.revenue.toLocaleString('en-IN')}`} 
            icon={FiDollarSign} 
            color="#8b5cf6"
            change={15}
          />
          <StatCard 
            title="Paid Customers" 
            value={stats.customers} 
            icon={FiUsers} 
            color="#f59e0b"
            change={5}
          />
          <StatCard 
            title="Today's Orders" 
            value={stats.todayOrders} 
            icon={FiActivity} 
            color="#ef4444"
          />
          <StatCard 
            title="Low Stock Items" 
            value={stats.lowStock} 
            icon={FiPackage} 
            color="#f97316"
            subtitle="Stock ≤ min level (default: 5)"
          />
        </div>

        {/* Charts and Tables Grid - SWAPPED ORDER HERE */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Date-wise Order Summary (NOW ON LEFT SIDE) */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
              <FiCalendar className="mr-2 text-purple-600" />
              Order Summary for {formatDate(selectedDate)}
            </h2>
            
            {getOrdersForSelectedDate().length > 0 ? (
              <div className="space-y-4">
                {getOrdersForSelectedDate().slice(0, 5).map((order) => {
                  const isPaidDelivered = isOrderPaidAndDelivered(order);
                  return (
                    <div key={order._id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <span className="font-medium text-emerald-700">{order.orderId || order._id}</span>
                          <span className={`ml-3 px-2 py-1 rounded-full text-xs font-medium ${order.status === 'Delivered' ? 'bg-emerald-100 text-emerald-800' :
                            order.status === 'Processing' ? 'bg-blue-100 text-blue-800' :
                            order.status === 'Cancelled' ? 'bg-red-100 text-red-800' :
                            'bg-amber-100 text-amber-800'
                          }`}>
                            {order.status}
                          </span>
                          {isPaidDelivered && (
                            <span className="ml-2 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              Paid
                            </span>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-emerald-600">
                            Rs{((order.subtotal || order.total || 0) + (order.shipping || 0)).toFixed(2)}
                          </p>
                          <p className="text-xs text-gray-500">
                            {new Date(order.date).toLocaleTimeString('en-IN', { 
                              hour: '2-digit', 
                              minute: '2-digit',
                              hour12: true 
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="mb-2">
                        <p className="font-medium text-gray-800">{order.customer.name}</p>
                        <p className="text-sm text-gray-500">{order.customer.phone}</p>
                      </div>
                      <div className="flex justify-between items-center">
                        <p className="text-sm text-gray-600">
                          {order.items?.length || 0} items
                        </p>
                        <button 
                          onClick={() => handleViewOrderDetails(order._id)}
                          className="text-sm bg-emerald-50 hover:bg-emerald-100 text-emerald-700 py-1 px-3 rounded-lg transition-colors flex items-center"
                        >
                          <FiEye className="mr-1" /> View
                        </button>
                      </div>
                    </div>
                  );
                })}
                
                {getOrdersForSelectedDate().length > 5 && (
                  <div className="text-center pt-2">
                    <button className="text-sm text-emerald-600 hover:text-emerald-700">
                      + {getOrdersForSelectedDate().length - 5} more orders on this date
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12">
                <FiAlertCircle className="text-4xl text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Orders on This Date</h3>
                <p className="text-gray-500">Select a different date to view orders.</p>
              </div>
            )}
          </div>

          {/* Top Products (NOW ON RIGHT SIDE) */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
              <FiStar className="mr-2 text-amber-500" />
              Top Selling Products (Paid & Delivered)
            </h2>
            <div className="space-y-4">
              {topProducts.length > 0 ? topProducts.map((product, index) => (
                <div key={product._id} className="flex items-center p-3 hover:bg-gray-50 rounded-lg transition-colors">
                  <div className="w-10 h-10 flex items-center justify-center bg-emerald-100 text-emerald-800 rounded-lg font-bold mr-4">
                    #{index + 1}
                  </div>
                  {product.imageUrl ? (
                    <img 
                      src={`http://localhost:4000${product.imageUrl}`} 
                      alt={product.name}
                      className="w-12 h-12 object-cover rounded-lg mr-4"
                    />
                  ) : (
                    <div className="w-12 h-12 bg-gray-200 rounded-lg mr-4 flex items-center justify-center">
                      <FiPackage className="text-gray-400" />
                    </div>
                  )}
                  <div className="flex-grow">
                    <p className="font-medium text-gray-800">{product.name}</p>
                    <p className="text-sm text-gray-500">{product.category}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-emerald-600">Rs{product.price}</p>
                    <p className="text-xs text-gray-500">In stock</p>
                  </div>
                </div>
              )) : (
                <div className="text-center py-8 text-gray-500">
                  <FiPackage className="text-3xl mx-auto mb-2 opacity-50" />
                  <p>No paid product sales data available</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Recent Orders (NOW BELOW IN FULL WIDTH) */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-800 flex items-center">
              <FiShoppingBag className="mr-2 text-blue-600" />
              Recent Orders
            </h2>
            <button 
              onClick={handleViewAllOrders}
              className="text-emerald-600 hover:text-emerald-700 font-medium flex items-center hover:underline"
            >
              View All Orders <FiChevronRight className="ml-1" />
            </button>
          </div>
          
          {recentOrders.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-gray-600 font-medium">Order ID</th>
                    <th className="text-left py-3 px-4 text-gray-600 font-medium">Customer</th>
                    <th className="text-left py-3 px-4 text-gray-600 font-medium">Date</th>
                    <th className="text-left py-3 px-4 text-gray-600 font-medium">Amount</th>
                    <th className="text-left py-3 px-4 text-gray-600 font-medium">Status</th>
                    <th className="text-left py-3 px-4 text-gray-600 font-medium">Payment</th>
                    <th className="text-left py-3 px-4 text-gray-600 font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => {
                    const isPaidDelivered = isOrderPaidAndDelivered(order);
                    return (
                      <tr key={order._id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-4 px-4">
                          <span className="font-medium text-emerald-700">{order.orderId || order._id}</span>
                        </td>
                        <td className="py-4 px-4">
                          <div>
                            <p className="font-medium">{order.customer.name}</p>
                            <p className="text-sm text-gray-500">{order.customer.phone}</p>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-gray-600">
                          {new Date(order.date).toLocaleDateString('en-IN')}
                        </td>
                        <td className="py-4 px-4 font-bold text-gray-800">
                          Rs{((order.subtotal || order.total || 0) + (order.shipping || 0)).toFixed(2)}
                          {isPaidDelivered && (
                            <div className="text-xs text-emerald-600 font-normal">Added to Revenue</div>
                          )}
                        </td>
                        <td className="py-4 px-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${order.status === 'Delivered' ? 'bg-emerald-100 text-emerald-800' :
                            order.status === 'Processing' ? 'bg-blue-100 text-blue-800' :
                            order.status === 'Cancelled' ? 'bg-red-100 text-red-800' :
                            'bg-amber-100 text-amber-800'
                          }`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${isPaidDelivered ? 'bg-emerald-100 text-emerald-800' :
                            'bg-amber-100 text-amber-800'
                          }`}>
                            {isPaidDelivered ? 'Paid' : 'Pending'}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <button 
                            onClick={() => handleViewOrderDetails(order._id)}
                            className="text-sm bg-emerald-50 hover:bg-emerald-100 text-emerald-700 py-2 px-4 rounded-lg transition-colors flex items-center"
                          >
                            <FiEye className="mr-2" /> Details
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <FiShoppingBag className="text-4xl text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Recent Orders</h3>
              <p className="text-gray-500">Orders will appear here once they are placed.</p>
            </div>
          )}
        </div>

        {/* Sales Chart (NOW BELOW RECENT ORDERS) */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-800 flex items-center">
              <FiTrendingUp className="mr-2 text-emerald-600" />
              Monthly Sales Overview (Paid & Delivered Orders)
            </h2>
            <div className="text-sm text-gray-500">
              Last 6 months
            </div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" stroke="#666" />
                <YAxis stroke="#666" />
                <Tooltip 
                  formatter={(value, name) => {
                    if (name === 'sales') return [`Rs${value.toLocaleString('en-IN')}`, 'Sales']
                    return [value, 'Orders']
                  }}
                  labelStyle={{ color: '#333' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="sales" 
                  stroke="#10b981" 
                  strokeWidth={3}
                  dot={{ stroke: '#10b981', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 8 }}
                  name="Sales (Rs)"
                />
                <Line 
                  type="monotone" 
                  dataKey="orders" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  name="Paid Orders"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-emerald-100 mb-2">Average Paid Order Value</p>
                <p className="text-2xl font-bold">
                  Rs{stats.paidOrdersCount > 0 ? Math.round(stats.revenue / stats.paidOrdersCount) : 0}
                </p>
                <p className="text-xs opacity-80 mt-1">Based on {stats.paidOrdersCount} paid orders</p>
              </div>
              <FiTrendingUp className="text-3xl opacity-80" />
            </div>
          </div>
          
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 mb-2">Paid Order Rate</p>
                <p className="text-2xl font-bold">
                  {stats.totalOrders > 0 ? Math.round((stats.paidOrdersCount / stats.totalOrders) * 100) : 0}%
                </p>
                <p className="text-xs opacity-80 mt-1">Orders delivered & paid</p>
              </div>
              <FiTrendingUp className="text-3xl opacity-80" />
            </div>
          </div>
          
          <div className="bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-amber-100 mb-2">Customer Satisfaction</p>
                <p className="text-2xl font-bold">94.5%</p>
                <p className="text-xs opacity-80 mt-1">Based on recent feedback</p>
              </div>
              <FiStar className="text-3xl opacity-80" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard