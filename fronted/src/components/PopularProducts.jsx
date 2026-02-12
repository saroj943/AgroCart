// PopularProducts.jsx
import React, { useState, useEffect } from 'react';
import { FaShoppingCart, FaExclamationCircle } from 'react-icons/fa';
import { FiMinus, FiPlus } from 'react-icons/fi';
import { useCart } from '../CartContext';
import { useNavigate } from 'react-router-dom';

const PopularProducts = () => {
  const [hoveredProduct, setHoveredProduct] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const { cart, addToCart, removeFromCart, updateQuantity } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPopularProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetch('http://localhost:4000/api/items');
        
        if (!response.ok) {
          throw new Error(`Failed to fetch: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (!Array.isArray(data)) {
          throw new Error('Invalid data format received from server');
        }
        
        console.log('📦 Total items fetched:', data.length);
        
        const popularProducts = data.filter(item => 
          item.tags?.includes('popular') || 
          item.tags?.includes('top-selling') || 
          item.tags?.includes('trending') ||
          item.tags?.includes('top-rated') ||
          item.isPopular === true ||
          (item.salesCount && item.salesCount > 50)
        );
        
        console.log('⭐ Popular items found:', popularProducts.length);
        
        let displayProducts = [];
        
        if (popularProducts.length >= 10) {
          displayProducts = popularProducts.slice(0, 10);
        } else if (popularProducts.length > 0) {
          displayProducts = [...popularProducts];
          const regularProducts = data
            .filter(item => !displayProducts.some(p => p._id === item._id))
            .slice(0, 10 - displayProducts.length);
          displayProducts = [...displayProducts, ...regularProducts];
        } else {
          displayProducts = data.slice(0, 10);
        }
        
        console.log('🎯 Display products:', displayProducts.length);
        
        const transformedProducts = displayProducts.map((product, index) => {
          let productImage = product.imageUrl || product.image;
          
          if (productImage) {
            if (!productImage.startsWith('http') && !productImage.startsWith('data:')) {
              if (productImage.startsWith('/')) {
                productImage = `http://localhost:4000${productImage}`;
              } else {
                productImage = `http://localhost:4000/${productImage}`;
              }
            }
          } else {
            productImage = 'https://via.placeholder.com/300x200?text=Product';
          }
          
          let originalPrice = product.oldPrice || 0;
          const currentPrice = product.price || 0;
          
          if (!product.oldPrice && product.price > 0) {
            originalPrice = product.price * 1.15;
          }
          
          const hasDiscount = originalPrice > currentPrice && currentPrice > 0;
          
          // Determine stock status
          const stock = product.stock || 0;
          const isOutOfStock = stock <= 0;
          
          return {
            id: product._id || `popular-${index + 1}`,
            _id: product._id,
            name: product.name || 'Unknown Product',
            currentPrice: currentPrice,
            originalPrice: originalPrice,
            oldPrice: originalPrice,
            price: currentPrice,
            image: productImage,
            imageUrl: productImage,
            category: product.category || 'Uncategorized',
            description: product.description || '',
            tags: product.tags || [],
            stock: stock,
            salesCount: product.salesCount || 0,
            isPopular: product.isPopular || false,
            hasDiscount: hasDiscount,
            discountPercentage: hasDiscount ? 
              Math.round(((originalPrice - currentPrice) / originalPrice) * 100) : 0,
            isOutOfStock: isOutOfStock
          };
        });
        
        console.log('✅ Transformed products:', transformedProducts.length);
        setProducts(transformedProducts);
      } catch (err) {
        console.error('Error fetching popular products:', err);
        setError(`Failed to load popular products. Please try again later. Error: ${err.message}`);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPopularProducts();
  }, []);

  const handleAddToCart = (product, e) => {
    e.stopPropagation();
    if (product.isOutOfStock) {
      alert('This item is currently out of stock and cannot be added to cart');
      return;
    }
    addToCart(product.id, 1, {
      name: product.name,
      price: product.currentPrice,
      image: product.image,
      category: product.category
    });
  };

  const getCartQuantity = (productId) => {
    const cartItem = cart.find(ci => ci.productId === productId);
    return cartItem?.quantity || 0;
  };

  const handleProductClick = (productId) => {
    navigate(`/product/${productId}`);
  };

  if (loading) {
    return (
      <div className="mt-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-800 mb-4">
            Popular Products
          </h2>
        </div>
        <div className="flex flex-col justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-green-500 mb-4"></div>
          <div className="text-gray-500">Loading popular products from our store...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-800 mb-4">
            Popular Products
          </h2>
        </div>
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="text-red-500 mb-2">⚠️ {error}</div>
            <p className="text-gray-500 text-sm">
              Make sure the backend server is running on http://localhost:4000
            </p>
            <button 
              onClick={() => window.location.reload()} 
              className="mt-4 px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
            >
              Retry Loading
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="mt-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-800 mb-4">
            Popular Products
          </h2>
        </div>
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="text-gray-500 mb-2">No products available</div>
            <p className="text-gray-400 text-sm mb-4">
              Add products through the admin panel
            </p>
            <button 
              onClick={() => window.location.reload()} 
              className="mt-2 px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
            >
              Refresh
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-4">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold text-gray-800 mb-4">
          Popular Products
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {products.map((product) => {
          const quantity = getCartQuantity(product.id);
          const cartItem = cart.find(ci => ci.productId === product.id);
          const lineId = cartItem?.id;
          const isOutOfStock = product.stock <= 0;
          
          const handleIncrement = (e) => {
            e.stopPropagation();
            if (isOutOfStock) {
              alert('This item is currently out of stock and cannot be added to cart');
              return;
            }
            updateQuantity(lineId, quantity + 1);
          };

          const handleDecrement = (e) => {
            e.stopPropagation();
            if (quantity <= 1) removeFromCart(lineId);
            else updateQuantity(lineId, quantity - 1);
          };

          return (
            <div 
              key={product.id} 
              className={`bg-white rounded-lg p-4 border border-gray-200 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 group relative overflow-visible cursor-pointer ${
                isOutOfStock ? 'opacity-80' : ''
              }`}
              onMouseEnter={() => setHoveredProduct(product.id)}
              onMouseLeave={() => setHoveredProduct(null)}
              onClick={() => handleProductClick(product.id)}
            >
              {/* Discount Badge - Only show if in stock */}
              {product.hasDiscount && product.discountPercentage > 0 && !isOutOfStock && (
                <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded z-10">
                  -{product.discountPercentage}%
                </div>
              )}
              
              {/* Popular Badge - Only show if in stock */}
              {product.isPopular && !isOutOfStock && (
                <div className="absolute top-3 left-3 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded z-10">
                  POPULAR
                </div>
              )}
              
              {/* Top Selling Badge - Only show if in stock */}
              {product.tags?.includes('top-selling') && !isOutOfStock && (
                <div className="absolute top-3 left-3 bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded z-10">
                  TOP SELLING
                </div>
              )}

              {/* Out of Stock Badge - Always show when out of stock */}
              {isOutOfStock && (
                <div className="absolute top-3 left-3 bg-gray-800 text-white text-xs font-bold px-3 py-1.5 rounded z-20 flex items-center gap-1">
                  <FaExclamationCircle className="text-yellow-300" />
                  OUT OF STOCK
                </div>
              )}

              {/* Product Image */}
              <div className="relative mb-4 overflow-hidden rounded-lg">
                <img
                  src={product.image}
                  alt={product.name}
                  className={`w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300 ${
                    isOutOfStock ? 'opacity-60 grayscale' : ''
                  }`}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'https://via.placeholder.com/300x200?text=No+Image';
                  }}
                />
                {/* Out of Stock Overlay */}
                {isOutOfStock && (
                  <div className="absolute inset-0 bg-black bg-opacity-10 flex items-center justify-center">
                    <span className="bg-white bg-opacity-90 text-gray-800 text-xs font-semibold px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1">
                      <FaExclamationCircle className="text-yellow-600" />
                      Out of Stock
                    </span>
                  </div>
                )}
              </div>

              {/* Product Info */}
              <div className="space-y-2">
                <h3 className={`font-semibold text-gray-800 text-sm leading-tight line-clamp-2 group-hover:text-green-600 transition-colors ${
                  isOutOfStock ? 'text-gray-500' : ''
                }`}>
                  {product.name}
                </h3>
                
                <p className="text-xs text-gray-500">{product.category}</p>
                
                <div 
                  className="flex flex-col space-y-2 mt-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className={`text-lg font-bold ${
                        isOutOfStock ? 'text-gray-400' : 'text-green-600'
                      }`}>
                        Rs {product.currentPrice.toFixed(2)}
                      </span>
                      {product.hasDiscount && !isOutOfStock && (
                        <span className="text-sm text-gray-500 line-through">
                          Rs {product.originalPrice.toFixed(2)}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  {isOutOfStock ? (
                    <div className="w-full">
                      {/* Out of Stock Message */}
                      <div className="w-full bg-gray-100 text-gray-500 border border-gray-300 rounded-lg py-3 px-4 text-sm font-medium flex items-center justify-center gap-2">
                        <FaExclamationCircle className="text-gray-400" />
                        <span>Out of Stock</span>
                      </div>
                      
                      {/* Out of Stock helper text */}
                      <div className="mt-2 text-xs text-gray-400 bg-gray-50 p-2 rounded-lg flex items-center justify-center gap-1">
                        <FaExclamationCircle className="text-yellow-500" />
                        <span>Currently out of stock</span>
                      </div>
                    </div>
                  ) : (
                    quantity > 0 ? (
                      <div className="flex flex-col items-center space-y-2">
                        <div className="quantity-controls w-full">
                          <button
                            onClick={handleDecrement}
                            className="quantity-button quantity-button-left"
                          >
                            <FiMinus size={16} />
                          </button>
                          <span className="quantity-value">{quantity}</span>
                          <button
                            onClick={handleIncrement}
                            className="quantity-button quantity-button-right"
                          >
                            <FiPlus size={16} />
                          </button>
                        </div>
                        <div className="text-sm text-green-600 font-medium whitespace-nowrap">
                          {quantity} × Rs {product.currentPrice.toFixed(2)} = Rs {(quantity * product.currentPrice).toFixed(2)}
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={(e) => handleAddToCart(product, e)}
                        className="add-to-cart-btn group w-full"
                        disabled={isOutOfStock}
                      >
                        <FaShoppingCart className="text-white group-hover:scale-110 transition-transform" size={16} />
                        <span className="whitespace-nowrap">Add To Cart</span>
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <style jsx>{`
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        
        .add-to-cart-btn {
          background: linear-gradient(to right, #10b981, #059669);
          color: white;
          border: none;
          padding: 12px 20px;
          border-radius: 8px;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.3s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 100%;
          height: 44px;
          box-shadow: 0 2px 8px rgba(16, 185, 129, 0.2);
          white-space: nowrap;
          flex-shrink: 0;
        }
        
        .add-to-cart-btn:hover {
          background: linear-gradient(to right, #059669, #047857);
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.35);
        }
        
        .add-to-cart-btn:active {
          transform: translateY(0);
        }
        
        .add-to-cart-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }
        
        .quantity-controls {
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid #10b981;
          border-radius: 8px;
          overflow: hidden;
          width: 100%;
          height: 44px;
          white-space: nowrap;
          flex-shrink: 0;
        }
        
        .quantity-button {
          background: white;
          border: none;
          padding: 0 16px;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100%;
          flex-shrink: 0;
        }
        
        .quantity-button:hover {
          background-color: #f0f9ff;
        }
        
        .quantity-button-left {
          border-right: 2px solid #10b981;
        }
        
        .quantity-button-right {
          border-left: 2px solid #10b981;
        }
        
        .quantity-value {
          padding: 0 16px;
          min-width: 40px;
          text-align: center;
          font-weight: 600;
          color: #065f46;
          font-size: 16px;
          flex-shrink: 0;
        }
      `}</style>
    </div>
  );
};

export default PopularProducts;