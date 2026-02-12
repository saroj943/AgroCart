import React from 'react';
import { useCart } from '../CartContext';
import { cartStyles } from '../assets/dummyStyles';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiPlus, FiMinus, FiTrash2, FiCheckCircle } from 'react-icons/fi';

const CartPage = () => {
  const {
    cart,
    removeFromCart,
    updateQuantity,
    clearCart,
  } = useCart();

  const getItemPrice = item => item.price ?? item.product?.price ?? 0;
  const getItemName = item => item.name ?? item.product?.name ?? 'Unnamed item';
  const getItemImage = item => {
    const path = item.image ?? item.product?.imageUrl ?? '';
    return path ? `http://localhost:4000${path}` : '';
  };

  // SUBTOTAL
  const subtotal = cart.reduce((sum, item) => {
    return sum + getItemPrice(item) * item.quantity;
  }, 0);

  // Calculate shipping - CHANGED TO Rs 40 with Rs 500 free shipping threshold
  const shipping = subtotal > 500 ? 0 : 40;
  
  // Calculate total
  const total = subtotal + shipping;

  const handleQuantityChange = async (itemId, delta) => {
    const item = cart.find((i) => i.id === itemId);
    if (!item) return;

    const newQty = item.quantity + delta;
    if (newQty > 0) {
      await updateQuantity(itemId, newQty);
    } else {
      await removeFromCart(itemId);
    }
  };

  if (cart.length === 0) {
    return (
      <div className={cartStyles.pageContainer}>
        <div className={cartStyles.maxContainer}>
          <Link to='/items' className={cartStyles.continueShopping}>
            <FiArrowLeft className='mr-2' />Continue Shopping
          </Link>

          <div className={cartStyles.emptyCartContainer}>
            <div className={cartStyles.emptyCartIcon}>🛒</div>
            <h1 className={cartStyles.emptyCartHeading}>Your Cart is Empty.</h1>
            <p className={cartStyles.emptyCartText}>
              Looks like you haven't added any organic products to your Cart yet.
            </p>
            <Link to='/items' className={cartStyles.emptyCartButton}>
              Browse Products
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cartStyles.pageContainer}>
      <div className={cartStyles.maxContainerLarge}>
        <div className={cartStyles.headerContainer}>
          <div className="flex items-center justify-between w-full">
            <div>
              <h1 className={cartStyles.headerTitle}>Your Shopping Cart</h1>
              <p className="text-emerald-400 mt-1">{cart.length} item{cart.length !== 1 ? 's' : ''} in your cart</p>
            </div>
            <button onClick={clearCart} className={cartStyles.clearCartButton}>
              <FiTrash2 className='mr-1' />Clear Cart
            </button>
          </div>
        </div>

        <div className={cartStyles.cartGrid}>
          <div className={cartStyles.cartItemsSection}>
            <div className={cartStyles.cartItemsGrid}>
              {cart.map(item => {
                const id = item.id;
                const name = getItemName(item);
                const price = getItemPrice(item);
                const img = getItemImage(item);
                const itemTotal = price * item.quantity;

                return (
                  <div key={id} className={`${cartStyles.cartItemCard} relative group hover:bg-emerald-900/30 transition-all duration-300`}>
                    <div className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <button onClick={() => removeFromCart(id)} className="p-1.5 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-lg">
                        <FiTrash2 size={14} />
                      </button>
                    </div>
                    
                    <div className={cartStyles.cartItemImageContainer}>
                      {img ? (
                        <img src={img} alt={name} className={`${cartStyles.cartItemImage} transition-transform duration-300 group-hover:scale-105`} onError={e => {
                          e.target.onError = null;
                          e.target.src = '/no-image.png';
                        }} />
                      ) : (
                        <div className='w-full h-full flex items-center justify-center bg-emerald-800/50 text-emerald-300 rounded-lg'>
                          <FiCheckCircle size={24} />
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-1">
                      <h3 className={`${cartStyles.cartItemName} line-clamp-2 group-hover:text-emerald-200 transition-colors duration-300`}>{name}</h3>
                      <div className="flex items-center justify-between mt-3">
                        <div>
                          <p className={cartStyles.cartItemPrice}>Rs{price.toFixed(2)}</p>
                          <p className="text-sm text-emerald-400 mt-1">Total: <span className="font-semibold text-emerald-200">Rs{itemTotal.toFixed(2)}</span></p>
                        </div>
                        
                        <div className={cartStyles.cartItemQuantityContainer}>
                          <button className={`${cartStyles.cartItemQuantityButton} hover:bg-emerald-700 active:bg-emerald-800`} onClick={() => handleQuantityChange(id, -1)}><FiMinus /></button>
                          <span className={cartStyles.cartItemQuantity}>{item.quantity}</span>
                          <button onClick={() => handleQuantityChange(id, 1)} className={`${cartStyles.cartItemQuantityButton} hover:bg-emerald-700 active:bg-emerald-800`}><FiPlus /></button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* SIMPLIFIED ORDER SUMMARY */}
          <div className='lg:col-span-1'>
            <div className="sticky top-6">
              <div className="bg-gradient-to-br from-emerald-900/50 to-emerald-800/30 backdrop-blur-sm border border-emerald-700/50 rounded-2xl shadow-2xl shadow-emerald-900/30 overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-emerald-800/80 to-emerald-900/80 p-6 border-b border-emerald-700/50">
                  <h2 className="text-2xl font-bold text-white flex items-center">
                    <FiCheckCircle className="mr-3 text-emerald-300" />
                    Order Summary
                  </h2>
                  <p className="text-emerald-300 mt-1">Review your items and proceed to checkout</p>
                </div>

                {/* Order Details */}
                <div className="p-6 space-y-5">
                  {/* Items Count */}
                  <div className="flex items-center justify-between p-3 bg-emerald-800/30 rounded-lg">
                    <span className="text-emerald-300">Items ({cart.length})</span>
                    <span className="font-semibold text-white">Rs{subtotal.toFixed(2)}</span>
                  </div>

                  {/* Shipping */}
                  <div className="flex items-center justify-between p-3 bg-emerald-800/30 rounded-lg">
                    <span className="text-emerald-300">Shipping</span>
                    {shipping === 0 ? (
                      <div className="text-right">
                        <span className="font-semibold text-emerald-300">FREE</span>
                        <p className="text-xs text-emerald-400 mt-1">Orders above Rs 500</p>
                      </div>
                    ) : (
                      <div className="text-right">
                        <span className="font-semibold text-white">Rs{shipping.toFixed(2)}</span>
                        <p className="text-xs text-emerald-400 mt-1">Add Rs{(500 - subtotal).toFixed(2)} more for free shipping</p>
                      </div>
                    )}
                  </div>

                  {/* Divider */}
                  <div className="relative py-2">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-emerald-700/50"></div>
                    </div>
                  </div>

                  {/* Total */}
                  <div className="p-4 bg-gradient-to-r from-emerald-800/40 to-emerald-900/40 rounded-xl">
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-medium text-emerald-300">Order Total</span>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-white">Rs{total.toFixed(2)}</div>
                        <div className="text-xs text-emerald-400">Including all charges</div>
                      </div>
                    </div>
                  </div>

                  {/* Free Shipping Progress Bar */}
                  {subtotal < 500 && (
                    <div className="mt-2">
                      <div className="flex justify-between text-xs text-emerald-400 mb-1">
                        <span>Free shipping at Rs 500</span>
                        <span>{Math.min(100, Math.round((subtotal / 500) * 100))}%</span>
                      </div>
                      <div className="w-full bg-emerald-800/30 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-emerald-500 to-emerald-400 h-2 rounded-full transition-all duration-300" 
                          style={{ width: `${Math.min(100, (subtotal / 500) * 100)}%` }}
                        ></div>
                      </div>
                      <p className="text-xs text-emerald-400 mt-2 text-center">
                        Add Rs{(500 - subtotal).toFixed(2)} more to get free shipping!
                      </p>
                    </div>
                  )}

                  {/* CTA Buttons */}
                  <div className="space-y-4 mt-8">
                    <Link 
                      to='/checkout' 
                      className="block w-full py-4 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-semibold rounded-xl text-center transition-all duration-300 transform hover:scale-[1.02] shadow-lg hover:shadow-emerald-500/25"
                    >
                      Proceed to Checkout
                    </Link>

                    <div className="text-center">
                      <Link 
                        to='/items' 
                        className="inline-flex items-center justify-center w-full py-3 border border-emerald-700 text-emerald-300 hover:bg-emerald-800/30 rounded-xl transition-colors duration-300"
                      >
                        <FiArrowLeft className='mr-2' />Continue Shopping
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;