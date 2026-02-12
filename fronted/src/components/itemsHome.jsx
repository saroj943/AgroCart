// ItemsHome.jsx - Fix the fetchProducts function
import React, { useState, useEffect } from 'react';
import { itemsHomeStyles } from '../assets/dummyStyles';
import { useNavigate } from 'react-router-dom';
import { FaShoppingCart, FaChevronRight, FaChevronLeft, FaSpinner } from 'react-icons/fa';
import { FiMinus, FiPlus } from 'react-icons/fi';
import { useCart } from '../CartContext';

const ItemsHome = () => {
  const [products, setProducts] = useState([]);
  const [activeCategory, setActiveCategory] = useState('ALL');
  const navigate = useNavigate();
  const { cart, addToCart, updateQuantity, removeFromCart } = useCart();
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(8);

  const API_URL = 'http://localhost:4000/api';

  useEffect(() => {
    localStorage.setItem('activeCategory', activeCategory);
  }, [activeCategory]);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError(null);

      try {
        console.log('📡 Fetching products for ItemsHome...');

        const response = await fetch(`${API_URL}/items`, {
          headers: {
            'Content-Type': 'application/json',
          }
        });

        console.log('📊 Response status:', response.status);

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const productsData = await response.json();
        console.log('✅ Products received:', productsData.length);

        // Log first product for debugging
        if (productsData.length > 0) {
          console.log('📝 First product sample:', productsData[0]);
        }

        const transformedProducts = productsData.map(product => {
          // Build correct image URL
          let imageUrl = product.imageUrl || '';
          if (imageUrl && !imageUrl.startsWith('http')) {
            // Ensure imageUrl starts with /
            const cleanImageUrl = imageUrl.startsWith('/')
              ? imageUrl
              : '/' + imageUrl;
            imageUrl = `${API_URL.replace('/api', '')}${cleanImageUrl}`;
          }

          return {
            id: product._id || product.id,
            _id: product._id || product.id,
            name: product.name,
            price: product.price,
            category: product.category || 'Uncategorized',
            imageUrl: imageUrl || 'https://via.placeholder.com/300x200?text=No+Image',
            description: product.description || ''
          };
        });

        console.log(`🔄 Transformed ${transformedProducts.length} products`);
        setProducts(transformedProducts);

      } catch (err) {
        console.error('❌ Error fetching products:', err);
        setError(`Failed to load products: ${err.message}`);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const productMatchesSearch = (product, term) => {
    if (!term) return true;
    const cleanTerm = term.trim().toLowerCase();
    const searchWords = cleanTerm.split(/\s+/);
    return searchWords.every(word =>
      product.name.toLowerCase().includes(word) ||
      (product.description && product.description.toLowerCase().includes(word)) ||
      product.category.toLowerCase().includes(word)
    );
  };

  const searchProducts = searchTerm
    ? products.filter(product => productMatchesSearch(product, searchTerm))
    : (activeCategory === "ALL"
      ? products
      : products.filter(product => product.category === activeCategory));

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = searchProducts.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(searchProducts.length / itemsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, activeCategory]);

  const getQuantity = (productId) => {
    const item = cart.find((ci) => ci.productId === productId);
    return item ? item.quantity : 0;
  };

  const getLineItemId = (productId) => {
    const item = cart.find((ci) => ci.productId === productId);
    return item ? item.id : null;
  };

  const handleIncrease = (product, e) => {
    e.stopPropagation();
    const lineId = getLineItemId(product._id || product.id);
    if (lineId) {
      updateQuantity(lineId, getQuantity(product._id || product.id) + 1);
    } else {
      addToCart(product._id || product.id, 1, {
        name: product.name,
        price: product.price,
        image: product.imageUrl,
        category: product.category
      });
    }
  };

  const handleDecrease = (product, e) => {
    e.stopPropagation();
    const qty = getQuantity(product._id || product.id);
    const lineId = getLineItemId(product._id || product.id);
    if (qty > 1 && lineId) {
      updateQuantity(lineId, qty - 1);
    } else if (lineId) {
      removeFromCart(lineId);
    }
  };

  const redirectToItemsPage = () => {
    navigate('/items', { state: { category: activeCategory } });
  };

  const handleProductClick = (productId) => {
    navigate(`/product/${productId}`);
  };

  const getPageNumbers = () => {
    const pageNumbers = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pageNumbers.push(i);
        }
        pageNumbers.push('...');
        pageNumbers.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pageNumbers.push(1);
        pageNumbers.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pageNumbers.push(i);
        }
      } else {
        pageNumbers.push(1);
        pageNumbers.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pageNumbers.push(i);
        }
        pageNumbers.push('...');
        pageNumbers.push(totalPages);
      }
    }

    return pageNumbers;
  };

  if (loading) {
    return (
      <div className={itemsHomeStyles.page}>
        <div className='flex flex-col flex-1 max-w-7xl mx-auto w-full'>
          <main className={itemsHomeStyles.mainContent}>
            <div className="flex flex-col justify-center items-center py-20 min-h-[50vh]">
              <FaSpinner className="animate-spin text-green-500 h-16 w-16" />
              <span className="ml-3 text-gray-600 mt-4 text-lg">
                Loading products from our store...
              </span>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={itemsHomeStyles.page}>
        <div className='flex flex-col flex-1 max-w-7xl mx-auto w-full'>
          <main className={itemsHomeStyles.mainContent}>
            <div className="flex flex-col justify-center items-center py-20 min-h-[50vh]">
              <div className="text-red-500 text-4xl mb-4">⚠️</div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">
                Connection Error
              </h3>
              <p className="text-gray-600 mb-4">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
              >
                Retry Connection
              </button>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className={itemsHomeStyles.page}>
      <div className='flex flex-col flex-1 max-w-7xl mx-auto w-full'>
        {/* MAIN CONTENT */}
        <main className={itemsHomeStyles.mainContent}>
          {/* SEARCH RESULT */}
          {searchTerm && (
            <div className={itemsHomeStyles.searchResults}>
              <div className='flex items-center justify-center'>
                <span className='text-gray-700 font-medium'>
                  Search results for: <span className='font-bold'>"{searchTerm}"</span>
                </span>
                <button
                  onClick={() => setSearchTerm('')}
                  className='ml-4 text-green-600 hover:text-green-700 p-1 rounded-full transition-colors'
                >
                  <span className='text-sm bg-green-100 px-2 py-1 rounded-full'>Clear</span>
                </button>
              </div>
            </div>
          )}

          {/* SECTION TITLE */}
          <div className='text-center mb-12'>
            <h2 className="text-4xl font-bold text-gray-800 mb-4">
              {searchTerm ? "Search Results" : 'Featured Products'}
            </h2>
          </div>

          {/* PRODUCTS GRID */}
          <div className={itemsHomeStyles.productsGrid}>
            {currentItems.length > 0 ? (
              currentItems.map((product) => {
                const qty = getQuantity(product.id);

                return (
                  <div
                    key={product.id}
                    className={`${itemsHomeStyles.productCard} cursor-pointer relative group`}
                    onClick={() => handleProductClick(product.id)}
                  >
                    <div className={itemsHomeStyles.imageContainer}>
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className={itemsHomeStyles.productImage}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = 'https://via.placeholder.com/300x200?text=No+Image';
                        }}
                      />
                    </div>
                    <div className={itemsHomeStyles.productContent}>
                      <h3 className={itemsHomeStyles.productTitle}>
                        {product.name}
                      </h3>
                      <div
                        className={itemsHomeStyles.priceContainer}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div>
                          <p className={itemsHomeStyles.currentPrice}>
                            Rs{product.price.toFixed(2)}
                          </p>
                        </div>
                        <div
                          className="mt-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {qty === 0 ? (
                            <button
                              onClick={(e) => handleIncrease(product, e)}
                              className="add-to-cart-btn group"
                            >
                              <FaShoppingCart className="text-white group-hover:scale-110 transition-transform" size={16} />
                              <span className="whitespace-nowrap">Add To Cart</span>
                            </button>
                          ) : (
                            <div className="flex flex-col items-center space-y-2">
                              <div className="quantity-controls">
                                <button
                                  onClick={(e) => handleDecrease(product, e)}
                                  className="quantity-button quantity-button-left"
                                >
                                  <FiMinus size={16} />
                                </button>
                                <span className="quantity-value">{qty}</span>
                                <button
                                  onClick={(e) => handleIncrease(product, e)}
                                  className="quantity-button quantity-button-right"
                                >
                                  <FiPlus size={16} />
                                </button>
                              </div>
                              <div className="text-sm text-green-600 font-medium whitespace-nowrap">
                                {qty} × Rs{product.price.toFixed(2)} = Rs{(qty * product.price).toFixed(2)}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className={itemsHomeStyles.noProducts}>
                <div className={itemsHomeStyles.noProductsText}>
                  {products.length === 0
                    ? 'No products available. Please add products through the admin panel.'
                    : 'No products found matching your search.'}
                </div>
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className={itemsHomeStyles.clearSearchButton}
                  >
                    Clear Search
                  </button>
                )}
              </div>
            )}
          </div>

          {/* PAGINATION CONTROLS */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center mt-12 space-x-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className={`p-2 rounded-full ${currentPage === 1
                    ? 'text-gray-400 cursor-not-allowed'
                    : 'text-green-600 hover:bg-green-100'
                  }`}
              >
                <FaChevronLeft />
              </button>

              {getPageNumbers().map((number, index) => (
                <button
                  key={index}
                  onClick={() => typeof number === 'number' && setCurrentPage(number)}
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${currentPage === number
                      ? 'bg-green-600 text-white'
                      : number === '...'
                        ? 'text-gray-500 cursor-default'
                        : 'text-gray-700 hover:bg-green-100'
                    }`}
                  disabled={number === '...'}
                >
                  {number}
                </button>
              ))}

              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className={`p-2 rounded-full ${currentPage === totalPages
                    ? 'text-gray-400 cursor-not-allowed'
                    : 'text-green-600 hover:bg-green-100'
                  }`}
              >
                <FaChevronRight />
              </button>
            </div>
          )}

          {/* VIEW ALL BUTTON */}
          {!searchTerm && products.length > 0 && (
            <div className='text-center mt-12'>
              <button
                onClick={redirectToItemsPage}
                className="bg-green-600 hover:bg-green-700 text-white px-10 py-4 rounded-full font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 inline-flex items-center"
              >
                View All Products ({products.length})
                <FaChevronRight className='ml-3 transform group-hover:translate-x-1 transition-transform' />
              </button>
            </div>
          )}
        </main>
      </div>

      <style jsx>{`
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

export default ItemsHome;