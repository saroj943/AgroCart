import React, { useState } from 'react';
import { checkoutStyles } from "../assets/dummyStyles";
import { useCart } from "../CartContext";
import { Link, useNavigate } from "react-router-dom";
import { FiArrowLeft, FiCheck, FiCreditCard, FiPackage, FiTruck, FiUser, FiShoppingBag } from "react-icons/fi";
import axios from 'axios';

const Checkout = () => {
  const { cart, getCartTotal, clearCart } = useCart();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    paymentMethod: 'COD',
    notes: ''
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [orderId, setOrderId] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      newErrors.email = 'Invalid email format';
    if (!formData.phone.trim()) newErrors.phone = 'Phone is required';
    else if (!/^\d{10}$/.test(formData.phone))
      newErrors.phone = 'Invalid phone number';
    if (!formData.address.trim()) newErrors.address = 'Address is required';
    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!validateForm()) return;
    
    // Check if cart is empty
    if (!cart || cart.length === 0) {
      alert('Your cart is empty!');
      navigate('/cart');
      return;
    }
    
    setIsSubmitting(true);

    // Calculate shipping - Rs 40 with Rs 500 free shipping threshold
    const subtotal = getCartTotal();
    const shipping = subtotal > 500 ? 0 : 40;
    const orderTotal = subtotal + shipping;

    // Prepare order data
    const orderData = {
      customer: {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        address: formData.address
      },
      items: cart.map(item => ({
        id: item.productId || item.id,
        name: item.name || item.product?.name || 'Unnamed Product',
        price: item.price || item.product?.price || 0,
        quantity: item.quantity,
        imageUrl: item.imageUrl || item.image || item.product?.imageUrl || ''
      })),
      subtotal: subtotal,
      shipping: shipping,
      total: orderTotal,
      paymentMethod: formData.paymentMethod,
      notes: formData.notes,
      // Add return URLs for payment gateway
      success_url: `${window.location.origin}/verify-payment?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${window.location.origin}/verify-payment?payment_status=cancel`
    };

    try {
      const token = localStorage.getItem('authToken');
      const headers = {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` })
      };

      // FOR ONLINE PAYMENT - Create checkout session
      if (formData.paymentMethod === 'Online') {
        const response = await axios.post(
          'http://localhost:4000/api/create-checkout-session', 
          orderData,
          { headers }
        );
        
        if (response.data.CheckoutUrl) {
          // Store order details in sessionStorage for verification
          sessionStorage.setItem('pendingOrder', JSON.stringify({
            orderData: orderData,
            sessionId: response.data.session_id,
            timestamp: Date.now()
          }));
          
          // Store cart items in case we need to restore if payment fails
          sessionStorage.setItem('pendingCart', JSON.stringify(cart));
          
          // Redirect to payment gateway
          window.location.href = response.data.CheckoutUrl;
          return;
        } else {
          throw new Error('No checkout URL received');
        }
      }
      
      // FOR COD - Direct order placement
      if (formData.paymentMethod === 'COD') {
        const response = await axios.post(
          'http://localhost:4000/api/orders',
          { ...orderData, orderStatus: 'Pending', paymentStatus: 'Pending' },
          { headers }
        );
        
        if (response.status === 201 || response.status === 200) {
          const createdOrder = response.data.order || response.data;
          const displayId = createdOrder.orderId || createdOrder._id || 'ORD-' + Math.random().toString(36).substr(2, 9).toUpperCase();
          
          setOrderId(displayId);
          setShowSuccessModal(true);
          clearCart();
          
          // Clear any pending payment data
          sessionStorage.removeItem('pendingOrder');
          sessionStorage.removeItem('pendingCart');
        }
      }
    } catch (err) {
      console.error('Order submission error:', err);
      alert(err.response?.data?.message || 'Failed to place order. Please Try Again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseModal = () => {
    setShowSuccessModal(false);
    navigate('/');
  };

  const handleViewOrders = () => {
    setShowSuccessModal(false);
    navigate('/my-orders');
  };

  // Calculate totals with shipping logic
  const subtotal = getCartTotal();
  const shipping = subtotal > 500 ? 0 : 40;
  const grandTotal = subtotal + shipping;

  // Prevent form submission on Enter key in non-submit elements
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && e.target.type !== 'submit' && e.target.tagName !== 'TEXTAREA') {
      e.preventDefault();
    }
  };

  // If cart is empty, redirect or show message
  if (!cart || cart.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="text-center p-8 bg-gray-800 rounded-2xl shadow-xl">
          <FiShoppingBag className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-4">Your cart is empty</h2>
          <p className="text-gray-400 mb-6">Add some items to your cart before checkout</p>
          <Link 
            to="/" 
            className="inline-flex items-center px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-colors"
          >
            <FiArrowLeft className="mr-2" />
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Success Modal - Only for COD orders */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="bg-gradient-to-b from-emerald-900/90 to-emerald-950/90 border border-emerald-700/50 rounded-2xl shadow-2xl p-8 mx-4 max-w-md w-full transform transition-all duration-300 scale-100 animate-fadeIn">
            <div className="text-center">
              {/* Success Icon */}
              <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6 border-4 border-emerald-400/30">
                <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center">
                  <FiShoppingBag className="w-8 h-8 text-white" />
                </div>
              </div>

              {/* Success Title */}
              <h2 className="text-2xl font-bold text-emerald-100 mb-3">Order Confirmed! 🎉</h2>
              
              {/* Success Message */}
              <p className="text-emerald-300 mb-6">
                Thank you for your purchase! Your order has been successfully placed.
              </p>

              {/* Order ID Card */}
              <div className="bg-emerald-900/50 border border-emerald-600/30 rounded-xl p-4 mb-6">
                <p className="text-emerald-400 text-sm mb-2">Your Order ID</p>
                <p className="text-xl font-mono font-bold text-emerald-200 tracking-wider">
                  {orderId}
                </p>
              </div>

              {/* Estimated Delivery */}
              <div className="mb-6 p-4 bg-emerald-950/50 rounded-xl border border-emerald-800/30">
                <div className="flex items-center justify-center text-emerald-300 mb-2">
                  <FiTruck className="w-5 h-5 mr-2" />
                  <span className="font-medium">Estimated Delivery</span>
                </div>
                <p className="text-emerald-400">
                  {new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={handleCloseModal}
                  className="flex-1 bg-emerald-700 hover:bg-emerald-600 text-white font-medium py-3 px-6 rounded-xl transition-colors duration-300"
                >
                  Continue Shopping
                </button>
                <button
                  onClick={handleViewOrders}
                  className="flex-1 bg-emerald-900/50 hover:bg-emerald-800/50 border border-emerald-600/50 text-emerald-200 font-medium py-3 px-6 rounded-xl transition-colors duration-300"
                >
                  View Orders
                </button>
              </div>

              {/* Thank You Message */}
              <p className="mt-6 text-sm text-emerald-500">
                A confirmation email has been sent to {formData.email}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className={checkoutStyles.page}>
        <div className={checkoutStyles.container}>
          <Link to="/cart" className={checkoutStyles.backLink}>
            <FiArrowLeft className='mr-2' />Back To Cart
          </Link>
          <div className={checkoutStyles.header}>
            <h1 className={checkoutStyles.mainTitle}>Checkout</h1>
            <p className={checkoutStyles.subtitle}>Complete your purchase with secure checkout.</p>
          </div>
          <div className='grid grid-cols-1 lg:grid-cols-2 gap-8'>
            {/* CUSTOMER INFO */}
            <div className={checkoutStyles.card}>
              <h2 className={checkoutStyles.sectionTitle}>
                <FiUser className='mr-2 text-emerald-300' />Customer Information
              </h2>

              <form onSubmit={handleSubmit} className='space-y-6' onKeyDown={handleKeyDown}>
                <div>
                  <label className='block text-sm font-medium text-emerald-300 mb-2'>Full Name *</label>
                  <input 
                    type="text" 
                    name='name' 
                    value={formData.name} 
                    onChange={handleChange} 
                    className={`${checkoutStyles.input} ${errors.name ? checkoutStyles.inputError : ""}`} 
                    placeholder='Enter your full name' 
                  />
                  {errors.name && (
                    <p className='mt-2 text-sm text-red-400'>{errors.name}</p>
                  )}
                </div>

                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                  <div>
                    <label className='block text-sm font-medium text-emerald-300 mb-2'>Email Address *</label>
                    <input 
                      type="email" 
                      name='email' 
                      value={formData.email} 
                      onChange={handleChange} 
                      className={`${checkoutStyles.input} ${errors.email ? checkoutStyles.inputError : ""}`} 
                      placeholder='your@example.com' 
                    />
                    {errors.email && (
                      <p className='mt-2 text-sm text-red-400'>{errors.email}</p>
                    )}
                  </div>

                  <div>
                    <label className='block text-sm font-medium text-emerald-300 mb-2'>Phone Number *</label>
                    <input 
                      type="tel" 
                      name='phone' 
                      value={formData.phone} 
                      onChange={handleChange} 
                      className={`${checkoutStyles.input} ${errors.phone ? checkoutStyles.inputError : ""}`} 
                      placeholder='10-digits phone number' 
                    />
                    {errors.phone && (
                      <p className='mt-2 text-sm text-red-400'>{errors.phone}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className='block text-sm font-medium text-emerald-300 mb-2'>Delivery Address *</label>
                  <textarea 
                    rows="3" 
                    name='address' 
                    value={formData.address} 
                    onChange={handleChange} 
                    className={`${checkoutStyles.input} ${errors.address ? checkoutStyles.inputError : ""}`} 
                    placeholder='Full Address' 
                  />
                  {errors.address && (
                    <p className='mt-2 text-sm text-red-400'>{errors.address}</p>
                  )}
                </div>

                <div>
                  <label className='block text-sm font-medium text-emerald-300 mb-2'>Delivery Notes</label>
                  <textarea 
                    rows="2" 
                    name='notes' 
                    value={formData.notes} 
                    onChange={handleChange} 
                    className={checkoutStyles.input} 
                    placeholder='Special instructions, gate code, etc.' 
                  />
                </div>

                {/* PAYMENT METHOD */}
                <div>
                  <h3 className={checkoutStyles.sectionTitle}>
                    <FiCreditCard className='mr-2 text-emerald-300' />Payment Method
                  </h3>
                  
                  {/* Cash on Delivery Option */}
                  <label className={checkoutStyles.radioCard}>
                    <input 
                      type="radio" 
                      name='paymentMethod' 
                      value='COD' 
                      checked={formData.paymentMethod === 'COD'} 
                      onChange={handleChange} 
                      className='h-5 w-5 text-emerald-600 focus:ring-emerald-500' 
                    />
                    <div className='ml-3'>
                      <span className='font-medium text-emerald-100'>Cash On Delivery</span>
                      <span className='block text-sm text-emerald-400'>Pay when you receive your order</span>
                    </div>
                  </label>

                  {/* Online Payment Option */}
                  <label className={checkoutStyles.radioCard}>
                    <input 
                      type="radio" 
                      name='paymentMethod' 
                      value='Online' 
                      checked={formData.paymentMethod === 'Online'} 
                      onChange={handleChange} 
                      className='h-5 w-5 text-emerald-600 focus:ring-emerald-500' 
                    />
                    <div className='ml-3'>
                      <span className='font-medium text-emerald-100'>Online Payment</span>
                      <span className='block text-sm text-emerald-400'>
                        Pay now via Khalti, eSewa, or Card
                      </span>
                    </div>
                  </label>
                </div>
              </form>
            </div>

            {/* ORDER SUMMARY */}
            <div className={checkoutStyles.card}>
              <h2 className={checkoutStyles.sectionTitle}>
                <FiPackage className='mr-2 text-emerald-300' />Order Summary
              </h2>
              <div className='mb-6'>
                <h3 className='font-medium text-emerald-300 mb-4'>Your Items ({cart.length})</h3>
                <div className='space-y-4 max-h-96 overflow-y-auto pr-2'>
                  {cart.map((item, index) => {
                    const itemName = item.name || item.product?.name || 'Unnamed Product';
                    const itemPrice = item.price || item.product?.price || 0;
                    const itemImage = item.imageUrl || item.image || item.product?.imageUrl || '';
                    const itemQuantity = item.quantity || 1;
                    const itemId = item.id || item.productId || index;

                    return (
                      <div key={itemId} className={checkoutStyles.cartItem}>
                        <div className={checkoutStyles.cartImage}>
                          {itemImage ? (
                            <img 
                              src={`http://localhost:4000${itemImage}`} 
                              alt={itemName} 
                              className='w-full h-full object-cover rounded' 
                              onError={e => {
                                e.target.onerror = null;
                                e.target.src = 'https://via.placeholder.com/80x80?text=No+Image';
                              }} 
                            />
                          ) : (
                            <FiPackage className='text-emerald-500 w-8 h-8' />
                          )}
                        </div>

                        <div className='flex-grow'>
                          <div className='font-medium text-emerald-100'>{itemName}</div>
                          <div className='flex items-center justify-between mt-2'>
                            <span className='text-emerald-400'>Rs {itemPrice.toFixed(2)} x {itemQuantity}</span>
                            <span className='font-medium text-emerald-100'>Rs {(itemPrice * itemQuantity).toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className='border-t border-emerald-700/50 pt-4 space-y-3'>
                <div className='flex justify-between'>
                  <span className='text-emerald-300'>Subtotal</span>
                  <span className='font-medium text-emerald-100'>Rs {subtotal.toFixed(2)}</span>
                </div>
                <div className='flex justify-between'>
                  <span className='text-emerald-300'>Delivery</span>
                  <span className='text-emerald-300 font-medium'>
                    {shipping === 0 ? (
                      <div className="text-right">
                        <span className="font-semibold text-emerald-300">FREE</span>
                        <p className="text-xs text-emerald-400">Orders above Rs 500</p>
                      </div>
                    ) : (
                      <div className="text-right">
                        <span className="font-semibold text-white">Rs {shipping.toFixed(2)}</span>
                        <p className="text-xs text-emerald-400">Standard Delivery</p>
                      </div>
                    )}
                  </span>
                </div>
                
                {subtotal <= 500 && (
                  <div className="text-xs text-amber-400 bg-amber-400/10 p-2 rounded-lg">
                    Add Rs {(500 - subtotal).toFixed(2)} more for free shipping!
                  </div>
                )}
                
                <div className='flex justify-between pt-3 mt-3 border-t border-emerald-700/50'>
                  <span className='text-lg font-bold text-emerald-100'>Total</span>
                  <span className='text-lg font-bold text-emerald-300'>Rs {grandTotal.toFixed(2)}</span>
                </div>
              </div>

              <button 
                type="button" 
                onClick={handleSubmit} 
                disabled={isSubmitting} 
                className={`${checkoutStyles.button} ${isSubmitting ? checkoutStyles.disabledButton : checkoutStyles.submitButton} mt-6 w-full flex items-center justify-center`}
              >
                {isSubmitting ? (
                  <>
                    <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></span>
                    {formData.paymentMethod === 'Online' ? 'Redirecting to Payment...' : 'Processing Order...'}
                  </>
                ) : (
                  <>
                    <FiCheck className='mr-3' />
                    {formData.paymentMethod === 'Online' ? 'Proceed to Payment' : 'Place Order'}
                  </>
                )}
              </button>

              {formData.paymentMethod === 'Online' && (
                <div className="mt-4 p-4 bg-blue-900/30 border border-blue-700/50 rounded-xl">
                  <p className="text-sm text-blue-300 flex items-center">
                    <FiCreditCard className="mr-2 flex-shrink-0" />
                    You will be redirected to our secure payment gateway to complete your payment.
                  </p>
                </div>
              )}

              <p className='mt-4 text-center text-sm text-emerald-400'>
                By placing your order you agree to our{' '}
                <a href="#" className={checkoutStyles.link}>Terms of Service</a>{' '}
                and{' '}
                <a href="#" className={checkoutStyles.link}>Privacy Policy</a>
              </p>
            </div>
          </div>

          <div className={checkoutStyles.deliveryInfo}>
            <h3 className={checkoutStyles.deliveryTitle}>
              <FiTruck className='mr-2' />Delivery Information
            </h3>
            <p className={checkoutStyles.deliveryText}>
              We deliver within 24-48 hours. Orders placed after 8 PM will be delivered the next day.
              {shipping === 0 ? (
                <span className="block text-emerald-300 mt-1">🎉 Your order qualifies for FREE shipping!</span>
              ) : (
                <span className="block text-amber-300 mt-1">Standard delivery fee: Rs 40</span>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Add custom CSS for fade-in animation */}
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </>
  );
};

export default Checkout;