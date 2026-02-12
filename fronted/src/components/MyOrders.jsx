import React, { useEffect, useState } from 'react';
import { ordersPageStyles } from '../assets/dummyStyles';
import { FiArrowLeft, FiCreditCard, FiMapPin, FiPackage, FiPhone, FiSearch, FiTruck, FiX, FiUser, FiMail, FiTrash2, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import axios from 'axios';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [cancellingOrderId, setCancellingOrderId] = useState(null);

  const userData = JSON.parse(localStorage.getItem('userData') || '{}');
  const userEmail = userData.email || '';

  // FETCHING ORDERS
  const fetchAndFilterOrders = async () => {
    try {
      setLoading(true);
      console.log('Fetching orders for email:', userEmail);
      
      const resp = await axios.get('http://localhost:4000/api/orders');
      const allOrders = resp.data;
      console.log('All orders from API:', allOrders);

      // Filter orders by user email
      const mine = allOrders.filter(o => {
        // Check both customer.email and direct email field
        const orderEmail = o.customer?.email || o.email || '';
        console.log('Comparing:', orderEmail.toLowerCase(), 'with', userEmail.toLowerCase());
        return orderEmail.toLowerCase() === userEmail.toLowerCase();
      });
      
      console.log('Filtered orders for user:', mine);
      setOrders(mine);
      setFilteredOrders(mine);
      
    } catch (err) {
      console.error('Error Fetching Orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAndFilterOrders();
    // Removed the automatic refresh interval
  }, [userEmail]);

  // SEARCH FILTERING
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredOrders(orders);
      return;
    }
    
    const filtered = orders.filter(
      (o) =>
        o.orderId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        o._id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        o.items?.some((i) => i.name?.toLowerCase().includes(searchTerm.toLowerCase()))
    );
    setFilteredOrders(filtered);
  }, [orders, searchTerm]);

  // MODAL OPEN FOR MORE DETAIL OF ORDER
  const viewOrderDetails = (order) => {
    setSelectedOrder(order);
    setIsDetailModalOpen(true);
  };

  // CLOSE MODAL
  const closeModal = () => {
    setIsDetailModalOpen(false);
    setSelectedOrder(null);
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return dateString;
    }
  };

  // Refresh orders manually
  const handleRefresh = () => {
    fetchAndFilterOrders();
  };

  // CANCEL ORDER FUNCTION
  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order? This action cannot be undone.')) {
      return;
    }

    try {
      setCancellingOrderId(orderId);
      
      const response = await axios.put(`http://localhost:4000/api/orders/${orderId}`, {
        status: 'Cancelled',
        paymentStatus: 'Refunded' // For COD orders, set to Refunded
      });

      if (response.data.success) {
        // Update local state
        const updatedOrders = orders.map(order => {
          if (order._id === orderId || order.orderId === orderId) {
            return {
              ...order,
              status: 'Cancelled',
              paymentStatus: order.paymentMethod === 'Cash on Delivery' ? 'Refunded' : 'Refunded'
            };
          }
          return order;
        });

        setOrders(updatedOrders);
        setFilteredOrders(updatedOrders);
        
        // If the cancelled order is currently selected in modal, update it
        if (selectedOrder && (selectedOrder._id === orderId || selectedOrder.orderId === orderId)) {
          setSelectedOrder({
            ...selectedOrder,
            status: 'Cancelled',
            paymentStatus: selectedOrder.paymentMethod === 'Cash on Delivery' ? 'Refunded' : 'Refunded'
          });
        }

        alert('Order cancelled successfully!');
      }
    } catch (error) {
      console.error('Error cancelling order:', error);
      alert('Failed to cancel order. Please try again.');
    } finally {
      setCancellingOrderId(null);
    }
  };

  // Helper function to determine payment status based on order status and payment method
  const getPaymentStatus = (order) => {
    // If order is cancelled, payment status should be Refunded
    if (order.status === 'Cancelled') {
      return 'Refunded';
    }
    
    // For Cash on Delivery orders
    if (order.paymentMethod === 'Cash on Delivery') {
      // If delivered, it's paid; otherwise, it's unpaid
      return order.status === 'Delivered' ? 'Paid' : 'Unpaid';
    }
    
    // For other payment methods, use the existing paymentStatus
    return order.paymentStatus || 'Pending';
  };

  // Helper function to check if order can be cancelled
  const canCancelOrder = (order) => {
    const cancellableStatuses = ['Pending', 'Processing', 'Confirmed'];
    const nonCancellableStatuses = ['Cancelled', 'Delivered', 'Shipped'];
    
    // Check if order is in a cancellable state
    if (nonCancellableStatuses.includes(order.status)) {
      return false;
    }
    
    // Allow cancellation for pending/processing orders
    return cancellableStatuses.includes(order.status) || !order.status;
  };

  return (
    <>
      <div className={ordersPageStyles.page}>
        <div className={ordersPageStyles.container}>
          {/* HEADERS */}
          <div className={ordersPageStyles.header}>
            <Link to="/" className={ordersPageStyles.backLink}>
              <FiArrowLeft className='mr-2' />Back To Home
            </Link>
            <h1 className={ordersPageStyles.mainTitle}>
              My <span className={ordersPageStyles.titleSpan}>Orders</span>
            </h1>
            <p className={ordersPageStyles.subtitle}>View your Order History and Track Current Orders</p>
            
            {/* Refresh button */}
            <div className="mt-4 flex justify-center">
              <button 
                onClick={handleRefresh}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg flex items-center transition-colors duration-300"
              >
                <span>Refresh Orders</span>
              </button>
            </div>
            
            <div className={ordersPageStyles.titleDivider}>
              <div className={ordersPageStyles.dividerLine}></div>
            </div>
          </div>

          {/* SEARCH */}
          <div className={ordersPageStyles.searchContainer}>
            <div className={ordersPageStyles.searchForm}>
              <input
                type="text"
                placeholder="Search Orders or Products..."
                className={ordersPageStyles.searchInput}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button className={ordersPageStyles.searchButton}>
                <FiSearch size={18} />
              </button>
            </div>
          </div>

          {/* LOADING STATE */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-emerald-500"></div>
              <span className="mt-4 text-emerald-300">Loading your orders...</span>
            </div>
          ) : (
            /* ORDERS TABLE */
            <div className={ordersPageStyles.ordersTable}>
              <div className='overflow-x-auto'>
                <table className='w-full'>
                  <thead className={ordersPageStyles.tableHeader}>
                    <tr>
                      <th className={ordersPageStyles.tableHeaderCell}>Order ID</th>
                      <th className={ordersPageStyles.tableHeaderCell}>Date</th>
                      <th className={ordersPageStyles.tableHeaderCell}>Items</th>
                      <th className={ordersPageStyles.tableHeaderCell}>Total</th>
                      <th className={ordersPageStyles.tableHeaderCell}>Status</th>
                      <th className={ordersPageStyles.tableHeaderCell}>Actions</th>
                    </tr>
                  </thead>
                  <tbody className='divide-y divide-emerald-700/50'>
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan='6' className='py-12 text-center'>
                          <div className='flex flex-col items-center justify-center'>
                            <FiPackage className='text-emerald-400 text-4xl mb-4' />
                            <h3 className='text-lg font-medium text-emerald-100 mb-1'>
                              {searchTerm ? 'No Orders Found' : 'No Orders Yet'}
                            </h3>
                            <p className='text-emerald-300 mb-4'>
                              {searchTerm 
                                ? 'Try adjusting your search criteria'
                                : 'You haven\'t placed any orders yet.'}
                            </p>
                            {!searchTerm && (
                              <Link 
                                to="/items"
                                className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors duration-300"
                              >
                                Start Shopping
                              </Link>
                            )}
                            <p className="text-emerald-400 text-sm mt-4">
                              Current user email: {userEmail || 'Not logged in'}
                            </p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((order) => {
                        // Calculate total based on order structure
                        const subtotal = order.subtotal || order.total || 0;
                        const shipping = order.shipping || (subtotal > 1000 ? 0 : 120);
                        const total = subtotal + shipping;
                        const paymentStatus = getPaymentStatus(order);
                        const canCancel = canCancelOrder(order);
                        
                        return (
                          <tr key={order._id} className={ordersPageStyles.tableRow}>
                            <td className={`${ordersPageStyles.tableCell} font-medium text-emerald-200`}>
                              {order.orderId || `ORD-${order._id?.slice(-8).toUpperCase()}` || 'N/A'}
                            </td>
                            <td className={`${ordersPageStyles.tableCell} text-sm`}>
                              {order.createdAt ? formatDate(order.createdAt) : 
                               order.date ? formatDate(order.date) : 'N/A'}
                            </td>
                            <td className={ordersPageStyles.tableCell}>
                              <div className='text-emerald-100'>{order.items?.length || 0} items</div>
                            </td>
                            <td className={`${ordersPageStyles.tableCell} font-medium`}>
                              Rs{total.toFixed(2)}
                            </td>
                            <td className={ordersPageStyles.tableCell}>
                              <span className={`${ordersPageStyles.statusBadge} ${order.status === 'Delivered' ? 'bg-emerald-500/20 text-emerald-200' :
                                order.status === 'Processing' || order.status === 'Pending' || order.status === 'Confirmed' ? 'bg-amber-500/20 text-amber-200' :
                                order.status === 'Shipped' ? 'bg-blue-500/20 text-blue-200' :
                                order.status === 'Cancelled' ? 'bg-red-500/20 text-red-200' :
                                'bg-amber-500/20 text-amber-200'
                              }`}>
                                {order.status || 'Pending'}
                              </span>
                            </td>
                            <td className={ordersPageStyles.tableCell}>
                              <div className="flex space-x-2">
                                <button 
                                  onClick={() => viewOrderDetails(order)} 
                                  className={`${ordersPageStyles.actionButton} px-3 py-1`}
                                >
                                  View
                                </button>
                                {canCancel && (
                                  <button 
                                    onClick={() => handleCancelOrder(order._id || order.orderId)}
                                    disabled={cancellingOrderId === (order._id || order.orderId)}
                                    className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors duration-300 flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                                  >
                                    {cancellingOrderId === (order._id || order.orderId) ? (
                                      <>
                                        <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>
                                        Cancelling...
                                      </>
                                    ) : (
                                      <>
                                        <FiXCircle className="mr-1" size={14} />
                                        Cancel
                                      </>
                                    )}
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* ORDER DETAILS MODAL */}
        {isDetailModalOpen && selectedOrder && (
          <div className={ordersPageStyles.modalOverlay}>
            <div className={ordersPageStyles.modalContainer}>
              {/* MODAL HEADER */}
              <div className={ordersPageStyles.modalHeader}>
                <div className='flex justify-between items-center'>
                  <div className="flex items-center">
                    <h2 className={ordersPageStyles.modalTitle}>
                      Order: {selectedOrder.orderId || `ORD-${selectedOrder._id?.slice(-8).toUpperCase()}` || 'N/A'}
                    </h2>
                    {selectedOrder.status === 'Cancelled' && (
                      <span className="ml-3 px-3 py-1 bg-red-500/20 text-red-200 rounded-full text-sm font-medium">
                        Cancelled
                      </span>
                    )}
                  </div>
                  <button onClick={closeModal} className={ordersPageStyles.modalCloseButton}><FiX size={24} /></button>
                </div>
                <p className='text-emerald-300 mt-1'>
                  Ordered on {selectedOrder.createdAt ? formatDate(selectedOrder.createdAt) : 
                  selectedOrder.date ? formatDate(selectedOrder.date) : 'N/A'}
                </p>
              </div>

              {/* MODAL BODY */}
              <div className={ordersPageStyles.modalBody}>
                <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
                  {/* LEFT SIDE */}
                  <div>
                    <div className={ordersPageStyles.modalSection}>
                      <h3 className={ordersPageStyles.modalSectionTitle}>
                        <FiUser className='mr-2 text-emerald-300' />Customer Information
                      </h3>
                      <div className={ordersPageStyles.modalCard}>
                        <div className='mb-3'>
                          <div className='font-medium text-emerald-100'>{selectedOrder.customer?.name || 'N/A'}</div>
                          <div className='text-emerald-300 flex items-center mt-2'>
                            <FiMail className='mr-2 flex-shrink-0' />{selectedOrder.customer?.email || selectedOrder.email || 'No Email Found'}
                          </div>

                          <div className='text-emerald-300 flex items-center mt-2'>
                            <FiPhone className='mr-2 flex-shrink-0' />{selectedOrder.customer?.phone || 'N/A'}
                          </div>
                        </div>

                        <div className='flex items-start mt-3'>
                          <FiMapPin className='text-emerald-400 mr-2 mt-1 flex-shrink-0' />
                          <div className='text-emerald-300'>{selectedOrder.customer?.address || 'N/A'}</div>
                        </div>
                      </div>
                    </div>

                    {/* ORDER NOTES */}
                    {selectedOrder.notes && (
                      <div className={ordersPageStyles.modalSection}>
                        <h3 className={ordersPageStyles.modalSectionTitle}>Delivery Notes</h3>
                        <div className='bg-emerald-800/50 border-l-4 border-emerald-400 p-4 rounded-lg'>
                          <p className='text-emerald-200'>{selectedOrder.notes}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* RIGHT SIDE */}
                  <div>
                    <div className={ordersPageStyles.modalSection}>
                      <h3 className={ordersPageStyles.modalSectionTitle}>
                        <FiPackage className='mr-2 text-emerald-300' />Order Summary
                      </h3>
                      <div className='border border-emerald-700 rounded-xl overflow-hidden'>
                        {selectedOrder.items?.map((item, index) => (
                          <div key={item._id || index} className={`flex items-center p-4 bg-emerald-900/30 ${index !== selectedOrder.items.length - 1 ? "border-b border-emerald-700" : ""}`}>
                            {item.imageUrl ? (
                              <img 
                                src={`http://localhost:4000${item.imageUrl}`} 
                                alt={item.name} 
                                className='w-16 h-16 object-cover rounded-lg mr-4' 
                                onError={(e) => {
                                  e.target.onerror = null;
                                  e.target.src = '/no-image.png';
                                }}
                              />
                            ) : (
                              <div className='bg-emerald-800 border-2 border-dashed border-emerald-700 rounded-xl w-16 h-16 mr-4 flex items-center justify-center'>
                                <FiPackage className='text-emerald-500' />
                              </div>
                            )}
                            <div className='flex-grow'>
                              <div className='font-medium text-emerald-100'>{item.name || 'Unnamed Product'}</div>
                              <div className='text-emerald-400'>
                                Rs{(item.price || 0).toFixed(2)} x {item.quantity || 1}
                              </div>
                            </div>
                            <div className='font-medium text-emerald-100'>
                              Rs{((item.price || 0) * (item.quantity || 1)).toFixed(2)}
                            </div>
                          </div>
                        ))}

                        {/* ORDER TOTALS - UPDATED FOR NO TAX */}
                        <div className="p-4 bg-emerald-800/50">
                          <div className="flex justify-between py-2">
                            <span className="text-emerald-300">Subtotal</span>
                            <span className="font-medium text-emerald-100">
                              Rs{(selectedOrder.subtotal || selectedOrder.total || 0).toFixed(2)}
                            </span>
                          </div>
                          <div className="flex justify-between py-2">
                            <span className="text-emerald-300">Shipping</span>
                            <span className="font-medium text-emerald-400">
                              {selectedOrder.shipping === 0 ? 'Free' : `Rs${(selectedOrder.shipping || 0).toFixed(2)}`}
                            </span>
                          </div>
                          
                          {/* Show shipping note if applicable */}
                          {(selectedOrder.subtotal || selectedOrder.total || 0) <= 1000 && (
                            <div className="text-xs text-amber-600 italic text-right py-1">
                              Free shipping on orders above Rs 1000
                            </div>
                          )}
                          
                          <div className="flex justify-between pt-4 mt-2 border-t border-emerald-700">
                            <span className="text-lg font-bold text-emerald-100">Total</span>
                            <span className="text-lg font-bold text-emerald-300">
                              Rs{((selectedOrder.subtotal || selectedOrder.total || 0) + (selectedOrder.shipping || 0)).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* PAYMENT AND SHIPPING INFO */}
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                      {/* PAYMENT INFO */}
                      <div>
                        <h3 className={ordersPageStyles.modalSectionTitle}>
                          <FiCreditCard className='mr-2 text-emerald-300' />Payment
                        </h3>
                        <div className={ordersPageStyles.modalCard}>
                          <div className='flex justify-between mb-3'>
                            <span className='text-emerald-300'>Method:</span>{' '}
                            <span className='font-medium text-emerald-100'>
                              {selectedOrder.paymentMethod || 'N/A'}
                            </span>
                          </div>
                          <div className='flex justify-between'>
                            <span className='text-emerald-300'>Status:</span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPaymentStatus(selectedOrder) === "Paid" ? "bg-emerald-500/20 text-emerald-200" : 
                              getPaymentStatus(selectedOrder) === "Unpaid" ? "bg-amber-500/20 text-amber-200" : 
                              getPaymentStatus(selectedOrder) === "Refunded" ? "bg-blue-500/20 text-blue-200" : 
                              "bg-red-500/20 text-red-200"}`}>
                              {getPaymentStatus(selectedOrder)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* SHIPPING INFO */}
                      <div>
                        <h3 className={ordersPageStyles.modalSectionTitle}>
                          <FiTruck className='mr-2 text-emerald-300' />Shipping
                        </h3>
                        <div className={ordersPageStyles.modalCard}>
                          <div className='flex justify-between mb-3'>
                            <span className='text-emerald-300'>Status:</span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${selectedOrder.status === 'Delivered' ? 'bg-emerald-500/20 text-emerald-200' :
                              selectedOrder.status === 'Shipped' ? 'bg-blue-500/20 text-blue-200' :
                              selectedOrder.status === 'Cancelled' ? 'bg-red-500/20 text-red-200' :
                              'bg-amber-500/20 text-amber-200'
                            }`}>
                              {selectedOrder.status || 'Pending'}
                            </span>
                          </div>
                          {selectedOrder.status !== 'Cancelled' && canCancelOrder(selectedOrder) && (
                            <div className="mt-4 pt-3 border-t border-emerald-700">
                              <button 
                                onClick={() => {
                                  handleCancelOrder(selectedOrder._id || selectedOrder.orderId);
                                  closeModal();
                                }}
                                className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors duration-300 flex items-center justify-center"
                              >
                                <FiXCircle className="mr-2" />
                                Cancel This Order
                              </button>
                              <p className="text-xs text-amber-400 text-center mt-2">
                                * You can only cancel orders that are not yet shipped
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* MODAL FOOTER */}
              <div className={ordersPageStyles.modalFooter}>
                <div className='flex justify-end space-x-4'>
                  <Link 
                    to="/items"
                    className="px-6 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg transition-colors duration-300"
                  >
                    Continue Shopping
                  </Link>
                  <button onClick={closeModal} className={ordersPageStyles.closeButton}>
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default MyOrders;

// import React, { useEffect, useState } from 'react';
// import { ordersPageStyles } from '../assets/dummyStyles';
// import { FiArrowLeft, FiCreditCard, FiMapPin, FiPackage, FiPhone, FiSearch, FiTruck, FiX, FiUser, FiMail } from 'react-icons/fi';
// import { Link, useNavigate } from 'react-router-dom';
// import axios from 'axios';

// const MyOrders = () => {
//   const [orders, setOrders] = useState([]);
//   const [filteredOrders, setFilteredOrders] = useState([]);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [selectedOrder, setSelectedOrder] = useState(null);
//   const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
//   const navigate = useNavigate();

//   const userData = JSON.parse(localStorage.getItem('userData') || '{}');
//   const userEmail = userData.email || '';

//   // FETCHING ORDERS
//   const fetchAndFilterOrders = async () => {
//     try {
//       const resp = await axios.get('http://localhost:4000/api/orders');
//       const allOrders = resp.data;

//       const mine = allOrders.filter(o => o.customer?.email?.toLowerCase() === userEmail.toLowerCase());
//       setOrders(mine);
//       setFilteredOrders(mine); // Initialize filtered orders with all orders
//     } catch (err) {
//       console.error('Error Fetching Orders:', err);
//     }
//   };

//   useEffect(() => {
//     fetchAndFilterOrders();
//   }, []);

//   // SEARCH FILTERING
//   useEffect(() => {
//     if (!searchTerm.trim()) {
//       setFilteredOrders(orders);
//       return;
//     }
    
//     const filtered = orders.filter(
//       (o) =>
//         o.orderId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//         o._id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//         o.items?.some((i) => i.name?.toLowerCase().includes(searchTerm.toLowerCase()))
//     );
//     setFilteredOrders(filtered);
//   }, [orders, searchTerm]);

//   // MODAL OPEN FOR MORE DETAIL OF ORDER
//   const viewOrderDetails = (order) => {
//     setSelectedOrder(order);
//     setIsDetailModalOpen(true);
//   };

//   // CLOSE MODAL
//   const closeModal = () => {
//     setIsDetailModalOpen(false);
//     setSelectedOrder(null);
//   };

//   // Calculate shipping for an order based on subtotal
//   const calculateShipping = (subtotal) => {
//     return subtotal > 1000 ? 0 : 120;
//   };

//   // Calculate total with shipping (no tax)
//   const calculateTotalWithShipping = (order) => {
//     const subtotal = order.subtotal || order.total || 0;
//     const shipping = order.shipping || calculateShipping(subtotal);
//     return subtotal + shipping;
//   };

//   // Format date
//   const formatDate = (dateString) => {
//     if (!dateString) return 'N/A';
//     try {
//       const date = new Date(dateString);
//       return date.toLocaleDateString('en-US', {
//         year: 'numeric',
//         month: 'short',
//         day: 'numeric',
//         hour: '2-digit',
//         minute: '2-digit'
//       });
//     } catch (error) {
//       return dateString;
//     }
//   };

//   return (
//     <>
//       <div className={ordersPageStyles.page}>
//         <div className={ordersPageStyles.container}>
//           {/* HEADERS */}
//           <div className={ordersPageStyles.header}>
//             <Link to="/" className={ordersPageStyles.backLink}>
//               <FiArrowLeft className='mr-2' />Back To Home
//             </Link>
//             <h1 className={ordersPageStyles.mainTitle}>
//               My <span className={ordersPageStyles.titleSpan}>Orders</span>
//             </h1>
//             <p className={ordersPageStyles.subtitle}>View your Order History and Track Current Orders</p>
//             <div className={ordersPageStyles.titleDivider}>
//               <div className={ordersPageStyles.dividerLine}></div>
//             </div>
//           </div>

//           {/* SEARCH */}
//           <div className={ordersPageStyles.searchContainer}>
//             <div className={ordersPageStyles.searchForm}>
//               <input
//                 type="text"
//                 placeholder="Search Orders or Products..."
//                 className={ordersPageStyles.searchInput}
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//               />
//               <button className={ordersPageStyles.searchButton}>
//                 <FiSearch size={18} />
//               </button>
//             </div>
//           </div>

//           {/* ORDERS TABLE */}
//           <div className={ordersPageStyles.ordersTable}>
//             <div className='overflow-x-auto'>
//               <table className='w-full'>
//                 <thead className={ordersPageStyles.tableHeader}>
//                   <tr>
//                     <th className={ordersPageStyles.tableHeaderCell}>Order ID</th>
//                     <th className={ordersPageStyles.tableHeaderCell}>Date</th>
//                     <th className={ordersPageStyles.tableHeaderCell}>Items</th>
//                     <th className={ordersPageStyles.tableHeaderCell}>Total</th>
//                     <th className={ordersPageStyles.tableHeaderCell}>Status</th>
//                     <th className={ordersPageStyles.tableHeaderCell}>Actions</th>
//                   </tr>
//                 </thead>
//                 <tbody className='divide-y divide-emerald-700/50'>
//                   {filteredOrders.length === 0 ? (
//                     <tr>
//                       <td colSpan='6' className='py-12 text-center'>
//                         <div className='flex flex-col items-center justify-center'>
//                           <FiPackage className='text-emerald-400 text-4xl mb-4' />
//                           <h3 className='text-lg font-medium text-emerald-100 mb-1'>
//                             {searchTerm ? 'No Orders Found' : 'No Orders Yet'}
//                           </h3>
//                           <p className='text-emerald-300'>
//                             {searchTerm 
//                               ? 'Try adjusting your search criteria'
//                               : 'Start shopping to see your orders here!'}
//                           </p>
//                           {!searchTerm && (
//                             <button 
//                               onClick={() => navigate('/items')}
//                               className="mt-4 px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors duration-300"
//                             >
//                               Start Shopping
//                             </button>
//                           )}
//                         </div>
//                       </td>
//                     </tr>
//                   ) : (
//                     filteredOrders.map((order) => {
//                       const orderTotal = calculateTotalWithShipping(order);
//                       const shippingAmount = order.shipping || calculateShipping(order.subtotal || order.total || 0);
                      
//                       return (
//                         <tr key={order._id} className={ordersPageStyles.tableRow}>
//                           <td className={`${ordersPageStyles.tableCell} font-medium text-emerald-200`}>
//                             {order.orderId || order._id?.slice(-8).toUpperCase() || 'N/A'}
//                           </td>
//                           <td className={`${ordersPageStyles.tableCell} text-sm`}>
//                             {order.createdAt ? formatDate(order.createdAt) : 
//                              order.date ? formatDate(order.date) : 'N/A'}
//                           </td>
//                           <td className={ordersPageStyles.tableCell}>
//                             <div className='text-emerald-100'>{order.items?.length || 0} items</div>
//                           </td>
//                           <td className={`${ordersPageStyles.tableCell} font-medium`}>
//                             Rs{orderTotal.toFixed(2)}
//                           </td>
//                           <td className={ordersPageStyles.tableCell}>
//                             <span className={`${ordersPageStyles.statusBadge} ${order.status === 'Delivered' ? 'bg-emerald-500/20 text-emerald-200' :
//                               order.status === 'Processing' ? 'bg-amber-500/20 text-amber-200' :
//                               order.status === 'Shipped' ? 'bg-blue-500/20 text-blue-200' :
//                               order.status === 'Cancelled' ? 'bg-red-500/20 text-red-200' :
//                               'bg-emerald-500/20 text-emerald-200'
//                             }`}>
//                               {order.status || 'Pending'}
//                             </span>
//                           </td>
//                           <td className={ordersPageStyles.tableCell}>
//                             <button onClick={() => viewOrderDetails(order)} className={ordersPageStyles.actionButton}>
//                               View Details
//                             </button>
//                           </td>
//                         </tr>
//                       );
//                     })
//                   )}
//                 </tbody>
//               </table>
//             </div>
//           </div>
//         </div>

//         {/* ORDER DETAILS MODAL */}
//         {isDetailModalOpen && selectedOrder && (
//           <div className={ordersPageStyles.modalOverlay}>
//             <div className={ordersPageStyles.modalContainer}>
//               {/* MODAL HEADER */}
//               <div className={ordersPageStyles.modalHeader}>
//                 <div className='flex justify-between items-center'>
//                   <h2 className={ordersPageStyles.modalTitle}>
//                     Order Details: {selectedOrder.orderId || selectedOrder._id?.slice(-8).toUpperCase() || 'N/A'}
//                   </h2>
//                   <button onClick={closeModal} className={ordersPageStyles.modalCloseButton}><FiX size={24} /></button>
//                 </div>
//                 <p className='text-emerald-300 mt-1'>
//                   Ordered on {selectedOrder.createdAt ? formatDate(selectedOrder.createdAt) : 
//                   selectedOrder.date ? formatDate(selectedOrder.date) : 'N/A'}
//                 </p>
//               </div>

//               {/* MODAL BODY */}
//               <div className={ordersPageStyles.modalBody}>
//                 <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
//                   {/* LEFT SIDE */}
//                   <div>
//                     <div className={ordersPageStyles.modalSection}>
//                       <h3 className={ordersPageStyles.modalSectionTitle}>
//                         <FiUser className='mr-2 text-emerald-300' />Customer Information
//                       </h3>
//                       <div className={ordersPageStyles.modalCard}>
//                         <div className='mb-3'>
//                           <div className='font-medium text-emerald-100'>{selectedOrder.customer?.name || 'N/A'}</div>
//                           <div className='text-emerald-300 flex items-center mt-2'>
//                             <FiMail className='mr-2 flex-shrink-0' />{selectedOrder.customer?.email || 'No Email Found'}
//                           </div>

//                           <div className='text-emerald-300 flex items-center mt-2'>
//                             <FiPhone className='mr-2 flex-shrink-0' />{selectedOrder.customer?.phone || 'N/A'}
//                           </div>
//                         </div>

//                         <div className='flex items-start mt-3'>
//                           <FiMapPin className='text-emerald-400 mr-2 mt-1 flex-shrink-0' />
//                           <div className='text-emerald-300'>{selectedOrder.customer?.address || 'N/A'}</div>
//                         </div>
//                       </div>
//                     </div>

//                     {/* ORDER NOTES */}
//                     {selectedOrder.notes && (
//                       <div className={ordersPageStyles.modalSection}>
//                         <h3 className={ordersPageStyles.modalSectionTitle}>Delivery Notes</h3>
//                         <div className='bg-emerald-800/50 border-l-4 border-emerald-400 p-4 rounded-lg'>
//                           <p className='text-emerald-200'>{selectedOrder.notes}</p>
//                         </div>
//                       </div>
//                     )}
//                   </div>

//                   {/* RIGHT SIDE */}
//                   <div>
//                     <div className={ordersPageStyles.modalSection}>
//                       <h3 className={ordersPageStyles.modalSectionTitle}>
//                         <FiPackage className='mr-2 text-emerald-300' />Order Summary
//                       </h3>
//                       <div className='border border-emerald-700 rounded-xl overflow-hidden'>
//                         {selectedOrder.items?.map((item, index) => (
//                           <div key={item._id || index} className={`flex items-center p-4 bg-emerald-900/30 ${index !== selectedOrder.items.length - 1 ? "border-b border-emerald-700" : ""}`}>
//                             {item.imageUrl ? (
//                               <img 
//                                 src={`http://localhost:4000${item.imageUrl}`} 
//                                 alt={item.name} 
//                                 className='w-16 h-16 object-cover rounded-lg mr-4' 
//                                 onError={(e) => {
//                                   e.target.onerror = null;
//                                   e.target.src = '/no-image.png';
//                                 }}
//                               />
//                             ) : (
//                               <div className='bg-emerald-800 border-2 border-dashed border-emerald-700 rounded-xl w-16 h-16 mr-4 flex items-center justify-center'>
//                                 <FiPackage className='text-emerald-500' />
//                               </div>
//                             )}
//                             <div className='flex-grow'>
//                               <div className='font-medium text-emerald-100'>{item.name || 'Unnamed Product'}</div>
//                               <div className='text-emerald-400'>
//                                 Rs{(item.price || 0).toFixed(2)} x {item.quantity || 1}
//                               </div>
//                             </div>
//                             <div className='font-medium text-emerald-100'>
//                               Rs{((item.price || 0) * (item.quantity || 1)).toFixed(2)}
//                             </div>
//                           </div>
//                         ))}

//                         {/* ORDER TOTALS - UPDATED FOR NO TAX */}
//                         <div className="p-4 bg-emerald-800/50">
//                           <div className="flex justify-between py-2">
//                             <span className="text-emerald-300">Subtotal</span>
//                             <span className="font-medium text-emerald-100">
//                               Rs{(selectedOrder.subtotal || selectedOrder.total || 0).toFixed(2)}
//                             </span>
//                           </div>
//                           <div className="flex justify-between py-2">
//                             <span className="text-emerald-300">Shipping</span>
//                             <span className="font-medium text-emerald-400">
//                               {selectedOrder.shipping === 0 ? 'Free' : `Rs${(selectedOrder.shipping || 0).toFixed(2)}`}
//                             </span>
//                           </div>
                          
//                           {/* Show shipping note if applicable */}
//                           {(selectedOrder.subtotal || selectedOrder.total || 0) <= 1000 && (
//                             <div className="text-xs text-amber-600 italic text-right py-1">
//                               Free shipping on orders above Rs 1000
//                             </div>
//                           )}
                          
//                           <div className="flex justify-between pt-4 mt-2 border-t border-emerald-700">
//                             <span className="text-lg font-bold text-emerald-100">Total</span>
//                             <span className="text-lg font-bold text-emerald-300">
//                               Rs{calculateTotalWithShipping(selectedOrder).toFixed(2)}
//                             </span>
//                           </div>
//                         </div>
//                       </div>
//                     </div>

//                     {/* PAYMENT AND SHIPPING INFO */}
//                     <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
//                       {/* PAYMENT INFO */}
//                       <div>
//                         <h3 className={ordersPageStyles.modalSectionTitle}>
//                           <FiCreditCard className='mr-2 text-emerald-300' />Payment
//                         </h3>
//                         <div className={ordersPageStyles.modalCard}>
//                           <div className='flex justify-between mb-3'>
//                             <span className='text-emerald-300'>Method:</span>{' '}
//                             <span className='font-medium text-emerald-100'>
//                               {selectedOrder.paymentMethod || 'N/A'}
//                             </span>
//                           </div>
//                           <div className='flex justify-between'>
//                             <span className='text-emerald-300'>Status:</span>
//                             <span className={`px-2 py-1 rounded-full text-xs font-medium ${selectedOrder.paymentStatus === "Paid" || selectedOrder.paymentStatus === "paid" ? "bg-emerald-500/20 text-emerald-200" : 
//                               selectedOrder.paymentStatus === "Pending" || selectedOrder.paymentStatus === "pending" ? "bg-amber-500/20 text-amber-200" : 
//                               "bg-red-500/20 text-red-200"}`}>
//                               {selectedOrder.paymentStatus || 'Pending'}
//                             </span>
//                           </div>
//                         </div>
//                       </div>

//                       {/* SHIPPING INFO */}
//                       <div>
//                         <h3 className={ordersPageStyles.modalSectionTitle}>
//                           <FiTruck className='mr-2 text-emerald-300' />Shipping
//                         </h3>
//                         <div className={ordersPageStyles.modalCard}>
//                           <div className='flex justify-between mb-3'>
//                             <span className='text-emerald-300'>Status:</span>
//                             <span className={`px-2 py-1 rounded-full text-xs font-medium ${selectedOrder.status === 'Delivered' ? 'bg-emerald-500/20 text-emerald-200' :
//                               selectedOrder.status === 'Shipped' ? 'bg-blue-500/20 text-blue-200' :
//                               selectedOrder.status === 'Cancelled' ? 'bg-red-500/20 text-red-200' :
//                               'bg-amber-500/20 text-amber-200'
//                             }`}>
//                               {selectedOrder.status || 'Pending'}
//                             </span>
//                           </div>
//                           <div className='flex justify-between'>
//                             <span className='text-emerald-300'>Delivery:</span>
//                             <span className='font-medium text-emerald-100'>
//                               {selectedOrder.deliveryDate ? formatDate(selectedOrder.deliveryDate) : 'Estimated 3 days'}
//                             </span>
//                           </div>
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               </div>

//               {/* MODAL FOOTER */}
//               <div className={ordersPageStyles.modalFooter}>
//                 <div className='flex justify-end space-x-4'>
//                   <button 
//                     onClick={() => navigate('/items')}
//                     className="px-6 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg transition-colors duration-300"
//                   >
//                     Continue Shopping
//                   </button>
//                   <button onClick={closeModal} className={ordersPageStyles.closeButton}>
//                     Close
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>
//     </>
//   );
// };

// export default MyOrders;