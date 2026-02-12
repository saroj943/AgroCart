import React, { useState, useEffect } from 'react'
import { ordersPageStyles as styles } from '../assets/adminStyles.js'
import { FiCheck, FiPackage, FiTruck, FiUser, FiX, FiMail, FiPhone, FiMapPin, FiEdit, FiCreditCard, FiDollarSign } from 'react-icons/fi'
import axios from 'axios'

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [paymentFilter, setPaymentFilter] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const statusOptions = ['All', 'Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

  const fetchOrders = async () => {
    try {
      const { data } = await axios.get('http://localhost:4000/api/orders');
      setOrders(data);
      setFilteredOrders(data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  }

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    let result = [...orders];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(order =>
        order.id.toLowerCase().includes(term) ||
        order.customer.name.toLowerCase().includes(term) ||
        order.customer.phone.includes(term) ||
        (order.customer.email && order.customer.email.toLowerCase().includes(term)))
    }
    if (statusFilter !== "All") {
      result = result.filter((order) => order.status === statusFilter);
    }
    setFilteredOrders(result);
  }, [orders, searchTerm, statusFilter, paymentFilter]);

  // Calculate shipping based on subtotal - UPDATED: Rs 500 threshold, Rs 40 shipping
  const calculateShipping = (subtotal) => {
    return subtotal > 500 ? 0 : 40;
  };

  // Calculate total with shipping (NO TAX)
  const calculateTotalWithShipping = (order) => {
    const subtotal = order.subtotal || order.total || 0;
    const shipping = order.shipping || calculateShipping(subtotal);
    return subtotal + shipping;
  };

  // Calculate grand total for display
  const getOrderTotal = (order) => {
    return calculateTotalWithShipping(order);
  };

  // Helper function to determine payment status
  const getPaymentStatus = (order) => {
    // For Cash on Delivery orders
    if (order.paymentMethod === 'COD' || order.paymentMethod === 'Cash on Delivery') {
      // If order is delivered, it's paid; otherwise, it's unpaid
      return order.status === 'Delivered' ? 'Paid' : 'Unpaid';
    }
    
    // For other payment methods, use the existing paymentStatus
    return order.paymentStatus || 'Pending';
  };

  // UPDATE THE ORDERS USING ID
  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const orderToUpdate = orders.find(order => order._id === orderId);
      let paymentStatusUpdate = {};
      
      // If order is Cash on Delivery and status is changed to Delivered, update payment status
      if ((orderToUpdate?.paymentMethod === 'COD' || orderToUpdate?.paymentMethod === 'Cash on Delivery') && 
          newStatus === 'Delivered') {
        paymentStatusUpdate = { paymentStatus: 'Paid' };
      }
      
      await axios.put(`http://localhost:4000/api/orders/${orderId}`, {
        status: newStatus,
        ...paymentStatusUpdate
      });
      
      // Update local state
      setOrders((prev) => prev.map((order) => {
        if (order._id === orderId) {
          const updatedOrder = { ...order, status: newStatus };
          // Update payment status if COD and delivered
          if ((order.paymentMethod === 'COD' || order.paymentMethod === 'Cash on Delivery') && 
              newStatus === 'Delivered') {
            updatedOrder.paymentStatus = 'Paid';
          }
          return updatedOrder;
        }
        return order;
      }));
      
      setFilteredOrders((prev) => prev.map((o) => {
        if (o._id === orderId) {
          const updatedOrder = { ...o, status: newStatus };
          // Update payment status if COD and delivered
          if ((o.paymentMethod === 'COD' || o.paymentMethod === 'Cash on Delivery') && 
              newStatus === 'Delivered') {
            updatedOrder.paymentStatus = 'Paid';
          }
          return updatedOrder;
        }
        return o;
      }))
      
      // Update selected order if it's the same
      if (selectedOrder && selectedOrder._id === orderId) {
        const updatedSelected = { ...selectedOrder, status: newStatus };
        if ((selectedOrder.paymentMethod === 'COD' || selectedOrder.paymentMethod === 'Cash on Delivery') && 
            newStatus === 'Delivered') {
          updatedSelected.paymentStatus = 'Paid';
        }
        setSelectedOrder(updatedSelected);
      }
    } catch (error) {
      console.error('Error updating order status:', error)
    }
  }

  // CANCEL ORDERS
  const cancelOrder = (orderId) => {
    updateOrderStatus(orderId, 'Cancelled');
  }

  // MODEL OPEN FOR MORE DETAIL OF ORDER
  const viewOrderDetails = (order) => {
    setSelectedOrder(order);
    setIsDetailModalOpen(true);
  }

  // CLOSE MODEL
  const closeModal = () => {
    setIsDetailModalOpen(false);
    setSelectedOrder(null);
  }

  return (
    <>
      <div className={styles.pageContainer}>
        <div className={styles.innerContainer}>
          {/* HEADER */}
          <div className={styles.headerContainer}>
            <h1 className={styles.headerTitle}>Order Management</h1>
            <p className={styles.headerSubtitle}>View, Manage and Track customer orders</p>
          </div>

          {/* STATS GRID */}
          <div className={styles.statsGrid}>
            <div className={styles.statsCard('border-blue-500')}>
              <div className={styles.statsCardInner}>
                <div className={styles.statsCardIconContainer('bg-blue-100')}>
                  <FiPackage className={styles.statsCardIcon('text-blue-600')} />
                </div>
                <div>
                  <p className={styles.statsCardLabel}>Total Orders</p>
                  <p className={styles.statsCardValue}>{orders.length}</p>
                </div>
              </div>
            </div>

            <div className={styles.statsCard('border-amber-500')}>
              <div className={styles.statsCardInner}>
                <div className={styles.statsCardIconContainer('bg-amber-100')}>
                  <FiTruck className={styles.statsCardIcon('text-amber-600')} />
                </div>
                <div>
                  <p className={styles.statsCardLabel}>Processing</p>
                  <p className={styles.statsCardValue}>{orders.filter((o) => o.status === 'Processing').length}</p>
                </div>
              </div>
            </div>

            <div className={styles.statsCard('border-emerald-500')}>
              <div className={styles.statsCardInner}>
                <div className={styles.statsCardIconContainer('bg-emerald-100')}>
                  <FiCheck className={styles.statsCardIcon('text-emerald-600')} />
                </div>
                <div>
                  <p className={styles.statsCardLabel}>Delivered</p>
                  <p className={styles.statsCardValue}>{orders.filter(o => o.status === 'Delivered').length}</p>
                </div>
              </div>
            </div>

            <div className={styles.statsCard('border-red-500')}>
              <div className={styles.statsCardInner}>
                <div className={styles.statsCardIconContainer('bg-red-100')}>
                  <FiDollarSign className={styles.statsCardIcon('text-red-600')} />
                </div>
                <div>
                  <p className={styles.statsCardLabel}>Unpaid COD</p>
                  <p className={styles.statsCardValue}>
                    {orders.filter((o) => 
                      (o.paymentMethod === 'COD' || o.paymentMethod === 'Cash on Delivery') && 
                      o.status !== 'Delivered' && 
                      o.status !== 'Cancelled'
                    ).length}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* ORDERS TABLE */}
          <div className={styles.contentContainer}>
            <div className='overflow-x-auto'>
              <table className={styles.table}>
                <thead className={styles.tableHead}>
                  <tr>
                    <th className={styles.tableHeaderCell}>Order ID</th>
                    <th className={styles.tableHeaderCell}>Customer</th>
                    <th className={styles.tableHeaderCell}>Date</th>
                    <th className={styles.tableHeaderCell}>Items</th>
                    <th className={styles.tableHeaderCell}>Total</th>
                    <th className={styles.tableHeaderCell}>Status</th>
                    <th className={styles.tableHeaderCell}>Payment</th>
                    <th className={styles.tableHeaderCell}>Actions</th>
                  </tr>
                </thead>

                <tbody className={styles.tableBody}>
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan='8' className={styles.emptyStateCell}>
                        <div className={styles.emptyStateContainer}>
                          <FiPackage className={styles.emptyStateIcon} />
                          <h3 className={styles.emptyStateTitle}>No Orders Found</h3>
                          <p className={styles.emptyStateText}>Try Changing Your Filters</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map(order => {
                      const orderTotal = getOrderTotal(order);
                      const subtotal = order.subtotal || order.total || 0;
                      const shipping = order.shipping || calculateShipping(subtotal);
                      const paymentStatus = getPaymentStatus(order);
                      
                      return (
                        <tr key={order._id} className={styles.tableRowHover}>
                          <td className={`${styles.tableDataCell} ${styles.orderId}`}>{order.orderId}</td>
                          <td className={styles.tableDataCell}>
                            <div className='font-medium'>{order.customer.name}</div>
                            <div className="text-sm text-gray-500">{order.customer.phone}</div>
                          </td>
                          <td className={`${styles.tableDataCell} text-sm text-gray-500`}>{order.date}</td>

                          <td className={`${styles.tableDataCell} text-sm text-gray-500`}>{order.items.length} items</td>

                          <td className={`${styles.tableDataCell} font-medium`}>
                            Rs {orderTotal.toFixed(2)}
                            {shipping > 0 && (
                              <div className="text-xs text-amber-600">+Rs {shipping} shipping</div>
                            )}
                          </td>

                          <td className={styles.tableDataCell}>
                            <span className={styles.statusBadge(order.status)}>{order.status}</span>
                          </td>

                          <td className={styles.tableDataCell}>
                            <div>
                              <div className="text-xs text-gray-500 mb-1">{order.paymentMethod}</div>
                              <span className={styles.paymentBadge(paymentStatus)}>{paymentStatus}</span>
                            </div>
                          </td>

                          <td className={styles.tableDataCell}>
                            <div className={styles.actionButtons}>
                              <button className={styles.viewButton} onClick={() => viewOrderDetails(order)}>View</button>
                              {order.status !== 'Cancelled' && order.status !== 'Delivered' && (
                                <button 
                                  className={styles.cancelButton(false)} 
                                  onClick={() => cancelOrder(order._id)}
                                >
                                  Cancel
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
        </div>

        {/* ORDER DETAILS */}
        {isDetailModalOpen && selectedOrder && (
          <div className={styles.modalOverlay}>
            <div className={styles.modalContainer}>
              {/* MODAL HEADER */}
              <div className={styles.modalHeader}>
                <div className='flex justify-between items-center'>
                  <h2 className={styles.modalHeaderTitle}>Order Details: {selectedOrder._id}</h2>
                  <button onClick={closeModal} className={styles.modalHeaderClose}>
                    <FiX size={24} />
                  </button>
                </div>
                <p className='text-gray-600 mt-1'>Ordered on {selectedOrder.date}</p>
              </div>

              {/* MODAL BODY */}
              <div className={styles.modalBody}>
                <div className={styles.modalGrid}>
                  {/* LEFT SIDE */}
                  <div>
                    <div className={styles.modalSection}>
                      <h3 className={styles.modalSectionTitle}>
                        <FiUser className={styles.modalIcon} />Customer Information
                      </h3>
                      <div className={styles.modalInfoBox}>
                        <div className='mb-3'>
                          <div className='font-medium'>{selectedOrder.customer.name}</div>
                          <div className='text-gray-600 flex items-center mt-1'>
                            <FiMail className='mr-2 flex-shrink-0' />{selectedOrder.customer.email || 'No Email Provided'}
                          </div>
                          <div className='text-gray-600 flex items-center mt-1'>
                            <FiPhone className='mr-2 flex-shrink-0' />{selectedOrder.customer.phone}
                          </div>
                        </div>

                        <div className='flex items-start mt-3'>
                          <FiMapPin className='text-gray-500 mr-2 mt-1 flex-shrink-0' />
                          <div className='text-gray-600'>{selectedOrder.customer.address}</div>
                        </div>
                      </div>
                    </div>

                    {/* ORDER NOTES */}
                    {selectedOrder.notes && (
                      <div className={styles.modalSection}>
                        <h3 className={styles.modalSectionTitle}>
                          <FiEdit className={styles.modalIcon} />Delivery Notes
                        </h3>
                        <div className={styles.modalNoteBox}>
                          <p className='text-gray-700'>{selectedOrder.notes}</p>
                        </div>
                      </div>
                    )}

                    {/* STATUS CONTROLS */}
                    <div className={styles.modalSection}>
                      <h3 className={styles.modalSectionTitle}>Update Order Status</h3>
                      <div className={styles.modalStatusControl}>
                        <div>
                          <label className='block text-sm font-medium text-gray-700 mb-2'>Order Status</label>
                          <select 
                            value={selectedOrder.status} 
                            onChange={(e) => {
                              const newStatus = e.target.value;
                              setSelectedOrder({ ...selectedOrder, status: newStatus });
                              updateOrderStatus(selectedOrder._id, newStatus);
                            }} 
                            className={styles.modalSelect}
                          >
                            {statusOptions.filter(o => o !== 'All').map(option => (
                              <option value={option} key={option}>{option}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* RIGHT SIDE */}
                  <div>
                    <div className={styles.modalSection}>
                      <h3 className={styles.modalSectionTitle}>
                        <FiPackage className={styles.modalIcon} />Order Summary
                      </h3>
                      <div className={styles.modalOrderSummary}>
                        {selectedOrder.items.map((item, index) => (
                          <div key={item.id || index} className={styles.modalOrderItem(index, selectedOrder.items.length)}>
                            {item.imageUrl ? (
                              <img src={`http://localhost:4000${item.imageUrl}`} alt={item.name} className={styles.modalOrderImage} />
                            ) : (
                              <div className={styles.modalPlaceholderImage} />
                            )}

                            <div className='flex-grow'>
                              <div className='font-medium'>{item.name}</div>
                              <div className='text-gray-600'>Rs {item.price.toFixed(2)} x {item.quantity}</div>
                            </div>
                            <div className='font-medium'>Rs {(item.price * item.quantity).toFixed(2)}</div>
                          </div>
                        ))}

                        {/* ORDER TOTALS - UPDATED FOR Rs 500 THRESHOLD AND Rs 40 SHIPPING */}
                        <div className={styles.modalOrderTotalSection}>
                          <div className={styles.modalOrderTotalRow}>
                            <span className="text-gray-600">Subtotal</span>
                            <span className="font-medium">Rs {(selectedOrder.subtotal || selectedOrder.total || 0).toFixed(2)}</span>
                          </div>
                          <div className={styles.modalOrderTotalRow}>
                            <span className="text-gray-600">Shipping</span>
                            <span className="font-medium text-emerald-600">
                              {calculateShipping(selectedOrder.subtotal || selectedOrder.total || 0) === 0 
                                ? 'Free' 
                                : `Rs ${calculateShipping(selectedOrder.subtotal || selectedOrder.total || 0).toFixed(2)}`
                              }
                            </span>
                          </div>
                          
                          {/* Show shipping note if applicable */}
                          {(selectedOrder.subtotal || selectedOrder.total || 0) <= 500 && (
                            <div className="text-xs text-amber-600 italic text-center py-1">
                              Free shipping on orders above Rs 500
                            </div>
                          )}
                          
                          <div className={styles.modalOrderTotalRowLast}>
                            <span className="text-lg font-bold">Total</span>
                            <span className="text-lg font-bold text-emerald-700">
                              Rs {calculateTotalWithShipping(selectedOrder).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* PAYMENT INFO */}
                    <div className={styles.modalSection}>
                      <h3 className={styles.modalSectionTitle}>
                        <FiCreditCard className={styles.modalIcon} />Payment Information
                      </h3>
                      <div className={styles.modalInfoBox}>
                        <div className='flex justify-between mb-3'>
                          <span className='text-gray-600'>Payment Method</span>
                          <span className='font-medium'>{selectedOrder.paymentMethod}</span>
                        </div>

                        <div className='flex justify-between'>
                          <span className='text-gray-600'>Payment Status:</span>
                          <span className={styles.paymentBadge(getPaymentStatus(selectedOrder))}>
                            {getPaymentStatus(selectedOrder)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* MODAL FOOTER */}
              <div className={styles.modalFooter}>
                <div className='flex justify-end space-x-3'>
                  <button className={styles.modalFooterButton} onClick={closeModal}>Close</button>
                  <button onClick={closeModal} className={styles.modalFooterPrimaryButton}>Save Changes</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}

export default OrdersPage