import React, { useState, useEffect } from 'react';
import { FaShoppingCart } from 'react-icons/fa';
import { useCart } from '../CartContext';
import { useNavigate } from 'react-router-dom';
import { FiMinus, FiPlus } from 'react-icons/fi';

const ColsProducts = () => {
  const [categoriesData, setCategoriesData] = useState({
    'top-selling': [],
    'trending': [],
    'recently-added': [],
    'top-rated': []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const { cart, addToCart, removeFromCart, updateQuantity } = useCart();
  const navigate = useNavigate();
  
  useEffect(() => {
    const fetchCategorizedProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        
        console.log('Fetching categorized products from backend...');
        const response = await fetch('http://localhost:4000/api/cols-products/all');
        
        if (!response.ok) {
          throw new Error(`Failed to fetch: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('API Response:', data);
        
        if (data.success && data.data) {
          const transformedData = {};
          
          Object.keys(data.data).forEach(category => {
            transformedData[category] = (data.data[category] || []).map(product => {
              let productImage = product.image || product.imageUrl;
              
              if (productImage && !productImage.startsWith('http') && !productImage.startsWith('data:')) {
                productImage = `http://localhost:4000${productImage.startsWith('/') ? '' : '/'}${productImage}`;
              }
              
              return {
                ...product,
                image: productImage || 'https://via.placeholder.com/300x200?text=Product',
                imageUrl: productImage || 'https://via.placeholder.com/300x200?text=Product'
              };
            });
          });
          
          setCategoriesData({
            'top-selling': transformedData['top-selling'] || [],
            'trending': transformedData['trending'] || [],
            'recently-added': transformedData['recently-added'] || [],
            'top-rated': transformedData['top-rated'] || []
          });
        } else {
          throw new Error('Invalid response format from server');
        }
        
      } catch (err) {
        console.error('Error fetching categorized products:', err);
        setError(`Failed to load products. ${err.message}`);
      } finally {
        setLoading(false);
      }
    };
    
    fetchCategorizedProducts();
  }, []);

  const getCartItemInfo = (productId) => {
    const cartItem = cart.find(ci => ci.productId === productId);
    return {
      inCart: !!cartItem,
      quantity: cartItem?.quantity || 0,
      lineId: cartItem?.id
    };
  };

  const ProductCard = ({ product }) => {
    const cartInfo = getCartItemInfo(product._id || product.id);
    const quantity = cartInfo.quantity;
    const lineId = cartInfo.lineId;
    
    const handleProductClick = () => {
      const productId = product._id || product.id;
      navigate(`/product/${productId}`);
    };
    
    const handleAddToCart = (e) => {
      e.stopPropagation();
      const productId = product._id || product.id;
      addToCart(productId, 1, {
        name: product.name,
        price: product.currentPrice || product.price,
        image: product.image || product.imageUrl,
        category: product.category
      });
    };

    const handleIncrement = (e) => {
      e.stopPropagation();
      updateQuantity(lineId, quantity + 1);
    };

    const handleDecrement = (e) => {
      e.stopPropagation();
      if (quantity <= 1) {
        removeFromCart(lineId);
      } else {
        updateQuantity(lineId, quantity - 1);
      }
    };

    return (
      <div 
        className="bg-white rounded-lg p-4 border border-gray-200 hover:shadow-lg transition-all duration-300 group cursor-pointer"
        onClick={handleProductClick}
      >
        <div className="flex gap-4">
          {/* Product Image */}
          <div className="w-20 h-20 flex-shrink-0 overflow-hidden rounded-lg">
            <img
              src={product.image || product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://via.placeholder.com/300x200?text=No+Image';
              }}
            />
          </div>

          {/* Product Info */}
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-gray-800 text-sm leading-tight line-clamp-2 group-hover:text-green-600 transition-colors mb-3">
              {product.name}
            </h4>
            
            <div className="flex items-center space-x-2 mb-3">
              <span className="text-lg font-bold text-green-600">
                Rs {(product.currentPrice || product.price || 0).toFixed(2)}
              </span>
              {(product.originalPrice || product.oldPrice || 0) > (product.currentPrice || product.price || 0) && (
                <span className="text-sm text-gray-500 line-through">
                  Rs {(product.originalPrice || product.oldPrice || 0).toFixed(2)}
                </span>
              )}
            </div>
            
            {/* Add to Cart Button - Consistent Design */}
            <div 
              className="mt-2"
              onClick={(e) => e.stopPropagation()}
            >
              {quantity > 0 ? (
                <div className="flex flex-col items-center space-y-2">
                  <div className="quantity-controls">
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
                    {quantity} × Rs{(product.currentPrice || product.price || 0).toFixed(2)} = Rs{(quantity * (product.currentPrice || product.price || 0)).toFixed(2)}
                  </div>
                </div>
              ) : (
                <button
                  onClick={handleAddToCart}
                  className="add-to-cart-btn group w-full"
                >
                  <FaShoppingCart className="text-white group-hover:scale-110 transition-transform" size={16} />
                  <span className="whitespace-nowrap">Add To Cart</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const ProductSection = ({ title, products, categoryKey }) => (
    <div className="bg-white rounded-lg p-6 border border-gray-200 h-full">
      <h3 className="text-xl font-bold text-gray-800 mb-6 pb-3 border-b border-gray-200">
        {title}
      </h3>
      <div className="space-y-4">
        {products && products.length > 0 ? (
          products.map((product, index) => (
            <ProductCard 
              key={product.id || product._id || `${categoryKey}-${index}`} 
              product={product} 
            />
          ))
        ) : (
          <div className="text-center py-4 text-gray-500">
            No {title.toLowerCase()} products found
          </div>
        )}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="py-12">
        <div className="w-full px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">
              Popular Categories
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-lg p-6 border border-gray-200">
                <div className="animate-pulse">
                  <div className="h-7 bg-gray-200 rounded mb-6"></div>
                  {[...Array(3)].map((_, j) => (
                    <div key={j} className="mb-4">
                      <div className="flex gap-4">
                        <div className="w-20 h-20 bg-gray-200 rounded-lg"></div>
                        <div className="flex-1 space-y-2">
                          <div className="h-4 bg-gray-200 rounded"></div>
                          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                          <div className="h-6 bg-gray-200 rounded w-1/2"></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-12">
        <div className="w-full px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">
              Popular Products
            </h2>
            <div className="text-red-500 mb-4">{error}</div>
            <div className="flex justify-center gap-2">
              <button 
                onClick={() => window.location.reload()}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                Retry
              </button>
              <button 
                onClick={() => {
                  window.open('http://localhost:4000/api/cols-products/all', '_blank');
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Test API
              </button>
              <button 
                onClick={() => {
                  window.open('http://localhost:4000/api/status', '_blank');
                }}
                className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
              >
                Check Status
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12">
      <div className="w-full px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-800 mb-4">
            Popular Products Categories
          </h2>
        </div>

        {/* Four Column Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
          <ProductSection 
            title="Top Selling" 
            products={categoriesData['top-selling']}
            categoryKey="top-selling"
          />
          
          <ProductSection 
            title="Trending Products" 
            products={categoriesData['trending']}
            categoryKey="trending"
          />
          
          <ProductSection 
            title="Recently Added" 
            products={categoriesData['recently-added']}
            categoryKey="recently-added"
          />
          
          <ProductSection 
            title="Top Rated" 
            products={categoriesData['top-rated']}
            categoryKey="top-rated"
          />
        </div>
      </div>

      <style jsx>{`
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        
        /* Add to Cart Button Styles */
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
        
        /* Quantity Controls Styles */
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

export default ColsProducts;