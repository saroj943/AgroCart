import React, { useState, useEffect } from 'react';
import { FaShoppingCart } from 'react-icons/fa';
import { FiMinus, FiPlus } from 'react-icons/fi';
import Nature from '../assets/Nature.png';
import { useCart } from '../CartContext';
import { useNavigate } from 'react-router-dom';

const DailyBestSells = () => {
  const [hoveredProduct, setHoveredProduct] = useState(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [dailyBestProducts, setDailyBestProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const { cart, addToCart, removeFromCart, updateQuantity } = useCart();
  const navigate = useNavigate();

  const API_URL = 'http://localhost:4000/api';

  useEffect(() => {
    const fetchDailyBestSells = async () => {
      try {
        setLoading(true);
        setError(null);
        
        console.log('🔄 Fetching daily best sells...');
        
        // Add cache-busting parameter
        const timestamp = new Date().getTime();
        const response = await fetch(`${API_URL}/daily-best-sells?_=${timestamp}`, {
          cache: 'no-store'
        });
        
        console.log('Response status:', response.status);
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        console.log('✅ API Response received:', data.length, 'products');
        
        if (!Array.isArray(data)) {
          throw new Error('Invalid data format from API');
        }
        
        const transformedProducts = data.map((product, index) => {
          const productId = product._id || `daily-best-${index + 1}`;
          let productImage = product.imageUrl || product.image;
          
          // Fix image URL if needed
          if (productImage && !productImage.startsWith('http') && !productImage.startsWith('data:')) {
            if (productImage.startsWith('/')) {
              productImage = `${API_URL.replace('/api', '')}${productImage}`;
            } else {
              productImage = `${API_URL.replace('/api', '')}/${productImage}`;
            }
          }
          
          return {
            id: productId,
            _id: productId,
            name: product.name || 'Unknown Product',
            price: Number(product.price) || 0,
            currentPrice: Number(product.price) || 0,
            image: productImage || 'https://via.placeholder.com/300x200?text=No+Image',
            imageUrl: productImage || 'https://via.placeholder.com/300x200?text=No+Image',
            category: product.category || 'Uncategorized',
            description: product.description || '',
            tags: product.tags || [],
            stock: product.stock || 0
          };
        });
        
        console.log('✅ Transformed products:', transformedProducts.length);
        setDailyBestProducts(transformedProducts);
      } catch (err) {
        console.error('❌ Error fetching daily best sells:', err);
        setError(`Failed to load daily best sells: ${err.message}`);
        setDailyBestProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchDailyBestSells();
  }, []);

  const productHeight = 370;
  const extendedProducts = [...dailyBestProducts, ...dailyBestProducts.slice(0, 4)];

  useEffect(() => {
    if (dailyBestProducts.length === 0) return;
    
    const interval = setInterval(() => {
      setCurrentSlide((prev) => {
        if (prev >= dailyBestProducts.length) {
          setTimeout(() => {
            setCurrentSlide(0);
          }, 50);
          return prev + 1;
        }
        return prev + 1;
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [dailyBestProducts.length]);

  const handleAddToCart = (product, e) => {
    e.stopPropagation();
    
    const existingItem = cart.find(item => item.productId === product.id);
    
    if (existingItem) {
      updateQuantity(existingItem.id, existingItem.quantity + 1);
    } else {
      addToCart(product.id, 1, {
        name: product.name,
        price: product.currentPrice,
        image: product.image,
        category: product.category,
        description: product.description
      });
    }
  };

  const getCartQuantity = (productId) => {
    const cartItem = cart.find(ci => ci.productId === productId);
    return cartItem?.quantity || 0;
  };

  const ProductCard = ({ product }) => {
    const quantity = getCartQuantity(product.id);
    const cartItem = cart.find(ci => ci.productId === product.id);
    const lineId = cartItem?.id;
    
    const handleProductClick = () => {
      navigate(`/product/${product.id}`);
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
        className="bg-white rounded-lg p-4 border border-gray-200 hover:shadow-xl transition-all duration-300 group relative overflow-visible flex flex-col cursor-pointer"
        style={{ height: `${productHeight}px` }}
        onMouseEnter={() => setHoveredProduct(product.id)}
        onMouseLeave={() => setHoveredProduct(null)}
        onClick={handleProductClick}
      >
        {/* Product Image */}
        <div className="relative mb-3 overflow-hidden rounded-lg flex-1">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = 'https://via.placeholder.com/300x200?text=No+Image';
              e.target.className = 'w-full h-full object-contain bg-gray-100 p-4';
            }}
          />
          {product.tags && product.tags.includes('daily-best') && (
            <div className="absolute top-2 right-2 bg-yellow-500 text-white text-xs px-2 py-1 rounded">
              Daily Best
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-2 flex flex-col flex-1">
          <h4 className="font-semibold text-gray-800 text-sm leading-tight line-clamp-2 group-hover:text-green-600 transition-colors min-h-[2.5rem]">
            {product.name}
          </h4>
          
          <p className="text-xs text-gray-500">{product.category}</p>
          
          <div className="flex items-center space-x-2">
            {/* Only show the current price - no discount price */}
            <span className="text-lg font-bold text-green-600">
              Rs {product.currentPrice.toFixed(2)}
            </span>
          </div>
          
          {/* Add to Cart / Quantity Controls */}
          <div 
            className="mt-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {quantity > 0 ? (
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
                  {quantity} × Rs{product.currentPrice.toFixed(2)} = Rs{(quantity * product.currentPrice).toFixed(2)}
                </div>
              </div>
            ) : (
              <button
                onClick={(e) => handleAddToCart(product, e)}
                className="add-to-cart-btn group w-full"
              >
                <FaShoppingCart className="text-white group-hover:scale-110 transition-transform" size={16} />
                <span className="whitespace-nowrap">Add To Cart</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="mt-15">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-800 mb-4">
            Daily Best Sells
          </h2>
        </div>
        <div className="flex flex-col justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-green-500 mb-4"></div>
          <div className="text-gray-500">Loading daily best sells from our store...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-15">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-800 mb-4">
            Daily Best Sells
          </h2>
        </div>
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="text-red-500 mb-2">⚠️ {error}</div>
            <p className="text-gray-500 text-sm">
              Make sure the backend server is running on http://localhost:4000
            </p>
            <div className="flex gap-2 mt-4">
              <button 
                onClick={() => window.location.reload()} 
                className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
              >
                Retry
              </button>
              <button 
                onClick={() => {
                  window.open('http://localhost:4000/api/daily-best-sells', '_blank');
                }}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Test API
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (dailyBestProducts.length === 0) {
    return (
      <div className="mt-15">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-800 mb-4">
            Daily Best Sells
          </h2>
        </div>
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="text-gray-500 mb-2">No daily best sells available</div>
            <p className="text-gray-400 text-sm">
              Add "daily-best" tag to products to see them here
            </p>
            <button 
              onClick={() => {
                window.open('http://localhost:4000/api/items', '_blank');
              }}
              className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              View All Products
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-15">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold text-gray-800 mb-4">
          Daily Best Sells
        </h2>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <div 
          className="lg:w-1/5 rounded-lg p-6 flex flex-col justify-between min-h-[400px] relative overflow-hidden"
          style={{
            backgroundImage: `url(${Nature})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat'
          }}
        >
          <div className="relative z-10 text-black">
            <div>
              <h3 className="text-2xl font-bold mt-2 mb-4">
                Bring nature into your home
              </h3>
            </div>
            
            <div className="mt-8 flex justify-center lg:justify-start">
              <button 
                onClick={() => navigate('/items')}
                className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg font-semibold transition-colors"
              >
                Shop Now →
              </button>
            </div>
          </div>
        </div>

        <div className="lg:w-4/5 flex items-center">
          <div className="relative w-full overflow-hidden">
            <div 
              className="flex transition-transform duration-500 ease-in-out"
              style={{
                transform: `translateX(-${currentSlide * (100 / 4)}%)`,
                transition: currentSlide > dailyBestProducts.length ? 'none' : 'transform 500ms ease-in-out'
              }}
            >
              {extendedProducts.map((product, index) => (
                <div 
                  key={`${product.id}-${index}`} 
                  className="w-1/4 flex-shrink-0 px-2"
                >
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          </div>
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

export default DailyBestSells;