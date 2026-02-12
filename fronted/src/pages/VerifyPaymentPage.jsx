import React, { useState, useEffect } from 'react';
import { useCart } from '../CartContext';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiCheckCircle, FiXCircle, FiLoader, FiShoppingBag, FiHome } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const VerifyPaymentPage = () => {
  const [statusMsg, setStatusMsg] = useState("Verifying your payment...");
  const [verificationStatus, setVerificationStatus] = useState('verifying'); // verifying, success, failed
  const [orderDetails, setOrderDetails] = useState(null);
  const { clearCart } = useCart();
  const navigate = useNavigate();
  const { search } = useLocation();

  useEffect(() => {
    const verifyPayment = async () => {
      const params = new URLSearchParams(search);
      const session_id = params.get("session_id");
      const payment_status = params.get("payment_status");
      const token = localStorage.getItem("authToken");

      // Handle payment cancellation
      if (payment_status === "cancel") {
        setStatusMsg("Payment was cancelled");
        setVerificationStatus('failed');
        
        // Restore cart from sessionStorage if available
        const pendingCart = sessionStorage.getItem('pendingCart');
        if (pendingCart) {
          // You might want to restore the cart here if needed
          sessionStorage.removeItem('pendingCart');
        }
        
        // Clear pending order data
        sessionStorage.removeItem('pendingOrder');
        
        // Redirect to checkout after 3 seconds
        setTimeout(() => {
          navigate("/checkout", { replace: true });
        }, 3000);
        return;
      }

      // Check if session_id exists
      if (!session_id) {
        setStatusMsg("No session ID provided.");
        setVerificationStatus('failed');
        return;
      }

      try {
        // Get pending order data from sessionStorage
        const pendingOrderJson = sessionStorage.getItem('pendingOrder');
        let orderId = null;
        
        if (pendingOrderJson) {
          try {
            const pendingOrder = JSON.parse(pendingOrderJson);
            orderId = pendingOrder.orderId;
          } catch (e) {
            console.error('Error parsing pending order:', e);
          }
        }

        // Verify payment with backend
        const response = await axios.get('http://localhost:4000/api/orders/confirm', {
          params: { 
            session_id,
            orderId: orderId 
          },
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });

        // Payment verification successful
        setVerificationStatus('success');
        setStatusMsg('Payment verified successfully!');
        setOrderDetails(response.data.order || response.data);
        
        // Clear cart and pending payment data
        clearCart();
        sessionStorage.removeItem('pendingOrder');
        sessionStorage.removeItem('pendingCart');
        
        // Store order ID for display
        const orderId_display = response.data.orderId || response.data._id;
        sessionStorage.setItem('lastOrderId', orderId_display);
        
      } catch (err) {
        console.error("Payment verification error:", err);
        setStatusMsg(err.response?.data?.message || "There was an error confirming your payment.");
        setVerificationStatus('failed');
        
        // Don't clear pending data immediately on error
        // Keep it in sessionStorage for retry
      }
    };

    verifyPayment();
  }, [search, clearCart, navigate]);

  // Handle manual redirect
  const handleGoToOrders = () => {
    navigate('/my-orders', { replace: true });
  };

  const handleGoHome = () => {
    navigate('/', { replace: true });
  };

  const handleRetryPayment = () => {
    navigate('/checkout', { replace: true });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Verifying State */}
        {verificationStatus === 'verifying' && (
          <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl shadow-2xl p-8 text-center">
            <div className="w-24 h-24 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-6 border-4 border-blue-400/30">
              <FiLoader className="w-12 h-12 text-blue-400 animate-spin" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">Verifying Payment</h2>
            <p className="text-gray-400 mb-2">{statusMsg}</p>
            <p className="text-sm text-gray-500">Please do not close this window</p>
            
            <div className="mt-8 flex justify-center">
              <div className="flex space-x-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
                <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}

        {/* Success State */}
        {verificationStatus === 'success' && (
          <div className="bg-gradient-to-b from-emerald-900/90 to-emerald-950/90 border border-emerald-700/50 rounded-2xl shadow-2xl p-8 text-center animate-fadeIn">
            <div className="w-24 h-24 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6 border-4 border-emerald-400/30">
              <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center">
                <FiCheckCircle className="w-10 h-10 text-white" />
              </div>
            </div>
            
            <h2 className="text-3xl font-bold text-emerald-100 mb-3">Payment Successful! 🎉</h2>
            <p className="text-emerald-300 mb-6">
              Your payment has been verified and your order is confirmed.
            </p>

            {orderDetails && (
              <div className="bg-emerald-900/50 border border-emerald-600/30 rounded-xl p-4 mb-6">
                <p className="text-emerald-400 text-sm mb-2">Order ID</p>
                <p className="text-xl font-mono font-bold text-emerald-200 tracking-wider">
                  {orderDetails.orderId || orderDetails._id || sessionStorage.getItem('lastOrderId')}
                </p>
              </div>
            )}

            <div className="mb-6 p-4 bg-emerald-950/50 rounded-xl border border-emerald-800/30">
              <div className="flex items-center justify-center text-emerald-300 mb-2">
                <FiShoppingBag className="w-5 h-5 mr-2" />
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

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleGoToOrders}
                className="flex-1 bg-emerald-700 hover:bg-emerald-600 text-white font-medium py-3 px-6 rounded-xl transition-colors duration-300 flex items-center justify-center"
              >
                <FiShoppingBag className="mr-2" />
                View My Orders
              </button>
              <button
                onClick={handleGoHome}
                className="flex-1 bg-emerald-900/50 hover:bg-emerald-800/50 border border-emerald-600/50 text-emerald-200 font-medium py-3 px-6 rounded-xl transition-colors duration-300 flex items-center justify-center"
              >
                <FiHome className="mr-2" />
                Continue Shopping
              </button>
            </div>

            <p className="mt-6 text-sm text-emerald-500">
              A confirmation email has been sent to your email address
            </p>
          </div>
        )}

        {/* Failed State */}
        {verificationStatus === 'failed' && (
          <div className="bg-gradient-to-b from-red-900/90 to-red-950/90 border border-red-700/50 rounded-2xl shadow-2xl p-8 text-center animate-fadeIn">
            <div className="w-24 h-24 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6 border-4 border-red-400/30">
              <div className="w-20 h-20 bg-red-500 rounded-full flex items-center justify-center">
                <FiXCircle className="w-10 h-10 text-white" />
              </div>
            </div>
            
            <h2 className="text-3xl font-bold text-red-100 mb-3">Payment Failed</h2>
            <p className="text-red-300 mb-2">{statusMsg}</p>
            
            {statusMsg.includes('cancelled') ? (
              <p className="text-red-400 text-sm mb-6">
                You cancelled the payment. No charges were made.
              </p>
            ) : (
              <p className="text-red-400 text-sm mb-6">
                Your payment could not be processed. Please try again.
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleRetryPayment}
                className="flex-1 bg-red-700 hover:bg-red-600 text-white font-medium py-3 px-6 rounded-xl transition-colors duration-300 flex items-center justify-center"
              >
                Try Again
              </button>
              <button
                onClick={handleGoHome}
                className="flex-1 bg-red-900/50 hover:bg-red-800/50 border border-red-600/50 text-red-200 font-medium py-3 px-6 rounded-xl transition-colors duration-300 flex items-center justify-center"
              >
                Go Home
              </button>
            </div>

            <p className="mt-6 text-sm text-red-500">
              Need help? <Link to="/contact" className="text-red-400 hover:text-red-300 underline">Contact Support</Link>
            </p>
          </div>
        )}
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
    </div>
  );
};

export default VerifyPaymentPage;