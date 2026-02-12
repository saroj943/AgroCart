// Item.jsx - Fix the fetchProducts function
import React, { useEffect, useState } from 'react';
import { useCart } from '../CartContext';
import { itemsPageStyles } from '../assets/dummyStyles';
import { FiArrowLeft, FiPlus, FiMinus, FiSearch, FiChevronUp, FiChevronDown } from 'react-icons/fi';
import { Link, useLocation, useNavigate } from 'react-router-dom';

// API URL - Update if your backend runs on different port
const API_URL = 'http://localhost:4000/api';

const ProductCard = ({ item }) => {
  const { cart, addToCart, removeFromCart, updateQuantity } = useCart();
  const navigate = useNavigate();
  
  const productId = item.id;
  const cartItem = cart.find(ci => ci.productId === productId);
  const lineId = cartItem?.id;
  const quantity = cartItem?.quantity || 0;

  // Navigate to product detail page
  const handleProductClick = () => {
    navigate(`/product/${productId}`);
  };

  const handleAddToCart = (e) => {
    e.stopPropagation();
    addToCart(productId, 1, {
      name: item.name,
      price: item.price,
      image: item.image,
      category: item.category
    });
  };

  const handleIncrement = (e) => {
    e.stopPropagation();
    updateQuantity(lineId, quantity + 1);
  };

  const handleDecrement = (e) => {
    e.stopPropagation();
    if (quantity <= 1) removeFromCart(lineId);
    else updateQuantity(lineId, quantity - 1);
  };

  return (
    <div 
      className={`${itemsPageStyles.productCard} cursor-pointer hover:shadow-xl transition-shadow duration-300 relative group`}
      onClick={handleProductClick}
    >
      <div className={itemsPageStyles.imageContainer}>
        <img 
          src={item.image} 
          alt={item.name} 
          className={itemsPageStyles.productImage}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://via.placeholder.com/300x200?text=No+Image';
          }}
        />
      </div>
      <div className={itemsPageStyles.cardContent}>
        <div className={itemsPageStyles.titleContainer}>
          <h3 className={itemsPageStyles.productTitle}>{item.name}</h3>
          <span className={itemsPageStyles.organicTag}>Organic</span>
        </div>
        <p className={itemsPageStyles.productDescription}>
          {item.description || 'Fresh organic product from local farms'}
        </p>
        <div className={itemsPageStyles.priceContainer}>
          <span className={itemsPageStyles.currentPrice}>
            Rs {item.price.toFixed(2)}
          </span>
          {item.oldPrice && item.oldPrice > item.price && (
            <span className={itemsPageStyles.oldPrice}>
              Rs {item.oldPrice.toFixed(2)}
            </span>
          )}
        </div>

        <div className='mt-3' onClick={(e) => e.stopPropagation()}>
          {quantity > 0 ? (
            <div className={itemsPageStyles.quantityControls}>
              <button onClick={handleDecrement} className={`${itemsPageStyles.quantityButton} ${itemsPageStyles.quantityButtonLeft}`}>
                <FiMinus />
              </button>
              <span className={itemsPageStyles.quantityValue}>{quantity}</span>
              <button onClick={handleIncrement} className={`${itemsPageStyles.quantityButton} ${itemsPageStyles.quantityButtonRight}`}>
                <FiPlus />
              </button>
            </div>
          ) : (
            <button onClick={handleAddToCart} className={itemsPageStyles.addButton}>
              <span> Add To Cart</span>
              <span className={itemsPageStyles.addButtonArrow}>►</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const Item = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedCategories, setExpandedCategories] = useState({});
  const [allExpanded, setAllExpanded] = useState(false);
  const [data, setData] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const search = queryParams.get('search');
    const category = queryParams.get('category');
    
    if (search) {
      setSearchTerm(search);
    }

    if (category) {
      setSelectedCategory(category);
    }
  }, [location]);

  // Fetch data from API - FIXED VERSION
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError(null);
      
      try {
        console.log('📡 Fetching products from:', `${API_URL}/items`);
        
        // Add cache busting for debugging
        const response = await fetch(`${API_URL}/items?t=${Date.now()}`, {
          headers: {
            'Content-Type': 'application/json',
          }
        });
        
        console.log('📊 Response status:', response.status);
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error('❌ Response error:', errorText);
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const products = await response.json();
        console.log('✅ Products received:', products.length);
        
        // Log sample data for debugging
        if (products.length > 0) {
          console.log('📝 First product sample:', products[0]);
        }
        
        // If no products returned
        if (!products || products.length === 0) {
          console.log('⚠️ No products found in database');
          setData([]);
          setLoading(false);
          return;
        }
        
        // Group products by category
        const categoriesMap = {};
        
        products.forEach(product => {
          const categoryName = product.category || 'Uncategorized';
          
          if (!categoriesMap[categoryName]) {
            categoriesMap[categoryName] = {
              id: categoryName.toLowerCase().replace(/\s+/g, '-'),
              name: categoryName,
              items: []
            };
          }
          
          // Construct full image URL
          let imageUrl = 'https://via.placeholder.com/300x200?text=No+Image';
          if (product.imageUrl) {
            if (product.imageUrl.startsWith('http')) {
              imageUrl = product.imageUrl;
            } else {
              // Ensure imageUrl starts with /
              const cleanImageUrl = product.imageUrl.startsWith('/') 
                ? product.imageUrl 
                : '/' + product.imageUrl;
              imageUrl = `${API_URL.replace('/api', '')}${cleanImageUrl}`;
            }
          }
          
          categoriesMap[categoryName].items.push({
            id: product._id || product.id,
            name: product.name,
            price: product.price,
            description: product.description,
            image: imageUrl,
            category: categoryName,
            oldPrice: product.oldPrice || product.price // Use provided oldPrice or default to price
          });
        });
        
        // Convert to array format
        const transformedData = Object.values(categoriesMap);
        console.log('🗂️ Transformed data categories:', transformedData.map(c => ({ 
          name: c.name, 
          count: c.items.length 
        })));
        console.log('📊 Total categories:', transformedData.length);
        console.log('📦 Total products:', products.length);
        
        setData(transformedData);
        
        // Auto-expand selected category if it exists
        if (selectedCategory && selectedCategory !== 'ALL') {
          const categoryToExpand = transformedData.find(cat => 
            cat.name.toLowerCase() === selectedCategory.toLowerCase()
          );
          if (categoryToExpand) {
            setExpandedCategories(prev => ({
              ...prev,
              [categoryToExpand.id]: true
            }));
          }
        }
      } catch (err) {
        console.error('❌ Error fetching data:', err);
        setError(`Failed to load products. Error: ${err.message}`);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [selectedCategory]);

  // Handle search submission
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/items?search=${encodeURIComponent(searchTerm)}`);
    }
  };

  // Client-side search function
  const itemMatchesSearch = (item, term) => {
    if (!term) return true;
    const cleanTerm = term.trim().toLowerCase();
    const searchWords = cleanTerm.split(/\s+/);
    return searchWords.every(word => 
      item.name.toLowerCase().includes(word) || 
      (item.description && item.description.toLowerCase().includes(word)) ||
      item.category.toLowerCase().includes(word)
    );
  };

  // Filter data based on search term and selected category
  let filteredData = data;
  
  if (selectedCategory && selectedCategory !== 'ALL') {
    filteredData = data.filter(category => 
      category.name.toLowerCase().includes(selectedCategory.toLowerCase())
    );
  }
  
  if (searchTerm) {
    filteredData = filteredData.map(category => ({
      ...category,
      items: category.items.filter(item => itemMatchesSearch(item, searchTerm))
    })).filter(category => category.items.length > 0);
  }

  const clearSearch = () => {
    setSearchTerm('');
    setSelectedCategory(null);
    navigate('/items');
  };

  const clearCategoryFilter = () => {
    setSelectedCategory(null);
    navigate('/items');
  };

  const toggleCategory = (categoryId) => {
    setExpandedCategories(prev => ({
      ...prev,
      [categoryId]: !prev[categoryId]
    }));
  };

  const toggleAllCategories = () => {
    if (allExpanded) {
      setExpandedCategories({});
    } else {
      const expanded = {};
      data.forEach(category => {
        expanded[category.id] = true;
      });
      setExpandedCategories(expanded);
    }
    setAllExpanded(!allExpanded);
  };

  // Show loading state
  if (loading) {
    return (
      <div className={itemsPageStyles.page}>
        <div className={itemsPageStyles.container}>
          <header className={itemsPageStyles.header}>
            <Link to='/' className={itemsPageStyles.backLink}>
              <FiArrowLeft className='mr-2' />
              <span>Back</span>
            </Link>
            <h1 className={itemsPageStyles.mainTitle}>
              <span className={itemsPageStyles.titleSpan}>ORGANIC</span> PANTRY
            </h1>
            <p className={itemsPageStyles.subtitle}>
              Premium quality groceries sourced from local Organic Farms.
            </p>
          </header>
          
          <div className="flex flex-col justify-center items-center py-20 min-h-[50vh]">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-green-500"></div>
            <span className="ml-3 text-gray-600 mt-4 text-lg">Loading products from our store...</span>
          </div>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className={itemsPageStyles.page}>
        <div className={itemsPageStyles.container}>
          <header className={itemsPageStyles.header}>
            <Link to='/' className={itemsPageStyles.backLink}>
              <FiArrowLeft className='mr-2' />
              <span>Back</span>
            </Link>
            <h1 className={itemsPageStyles.mainTitle}>
              <span className={itemsPageStyles.titleSpan}>ORGANIC</span> PANTRY
            </h1>
            <p className={itemsPageStyles.subtitle}>
              Premium quality groceries sourced from local Organic Farms.
            </p>
          </header>
          
          <div className={itemsPageStyles.noProductsContainer}>
            <div className={itemsPageStyles.noProductsCard}>
              <div className={itemsPageStyles.noProductsIcon}>
                <span className="text-red-500 text-4xl">⚠️</span>
              </div>
              <h3 className={itemsPageStyles.noProductsTitle}>
                Connection Error
              </h3>
              <p className={itemsPageStyles.noProductsText}>
                {error}
              </p>
              <p className="text-gray-500 text-sm mt-2">
                Make sure your backend server is running on http://localhost:4000
              </p>
              <div className="flex gap-4 mt-6">
                <button 
                  onClick={() => window.location.reload()} 
                  className={itemsPageStyles.clearSearchButton}
                >
                  Retry Connection
                </button>
                <button 
                  onClick={() => navigate('/')}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition"
                >
                  Go Home
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={itemsPageStyles.page}>
      <div className={itemsPageStyles.container}>
        <header className={itemsPageStyles.header}>
          <Link to='/' className={itemsPageStyles.backLink}>
            <FiArrowLeft className='mr-2' />
            <span>Back</span>
          </Link>
          <h1 className={itemsPageStyles.mainTitle}>
            <span className={itemsPageStyles.titleSpan}>ORGANIC</span> PANTRY
          </h1>
          <p className={itemsPageStyles.subtitle}>
            Premium quality groceries sourced from local Organic Farms.
          </p>
          
          {/* Show selected category filter */}
          {selectedCategory && selectedCategory !== 'ALL' && (
            <div className="mt-4 flex justify-center items-center">
              <span className="text-green-600 font-medium mr-2">
                Showing: {selectedCategory}
              </span>
              <button 
                onClick={clearCategoryFilter}
                className="text-gray-500 hover:text-gray-700 text-sm bg-gray-100 px-2 py-1 rounded"
              >
                Clear Filter
              </button>
            </div>
          )}
          
          <div className={itemsPageStyles.titleDivider}>
            <div className={itemsPageStyles.dividerLine} />
          </div>
        </header>

        <div className={itemsPageStyles.searchContainer}>
          <form onSubmit={handleSearchSubmit} className={itemsPageStyles.searchForm}>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder='Search Fruits, Vegetables, Equipment...'
              className={itemsPageStyles.searchInput}
            />
            <button type='submit' className={itemsPageStyles.searchButton}>
              <FiSearch className='h-5 w-5' />
            </button>
          </form>
        </div>

        {data.length > 0 && (
          <div className='flex justify-center mb-10'>
            <button onClick={toggleAllCategories} className={itemsPageStyles.expandButton}>
              <span className='mr-2 font-medium'>
                {allExpanded ? 'Collapse All' : 'Expand All'}
              </span>
              {allExpanded ? <FiMinus className='text-lg' /> : <FiPlus className='text-lg' />}
            </button>
          </div>
        )}

        {filteredData.length > 0 ? (
          filteredData.map(category => {
            const isExpanded = expandedCategories[category.id] || allExpanded;
            const visibleItems = isExpanded ? category.items : category.items.slice(0, 4);
            const hasMoreItems = category.items.length > 4;

            return (
              <section key={category.id} className={itemsPageStyles.categorySection}>
                <div className={itemsPageStyles.categoryHeader}>
                  <div className={itemsPageStyles.categoryIcon}></div>
                  <h2 className={itemsPageStyles.categoryTitle}> {category.name} </h2>
                  <div className={itemsPageStyles.categoryDivider}></div>
                </div>
                <div className={itemsPageStyles.productsGrid}>
                  {visibleItems.map(item => (
                    <ProductCard key={item.id} item={item} />
                  ))}
                </div>
                {hasMoreItems && (
                  <div className='mt-8 flex justify-center'>
                    <button onClick={() => toggleCategory(category.id)} className={itemsPageStyles.showMoreButton}>
                      <span className='mr-2 font-medium'>
                        {isExpanded ? `Show Less ${category.name}` : `Show More ${category.name} (${category.items.length - 4}+)`}
                      </span>
                      {isExpanded ? <FiChevronUp className='text-lg' /> : <FiChevronDown className='text-lg' />}
                    </button>
                  </div>
                )}
              </section>
            );
          })
        ) : (
          <div className={itemsPageStyles.noProductsContainer}>
            <div className={itemsPageStyles.noProductsCard}>
              <div className={itemsPageStyles.noProductsIcon}>
                <FiSearch className='mx-auto h-16 w-16' />
              </div>
              <h3 className={itemsPageStyles.noProductsTitle}>
                {data.length === 0 ? 'No Products Available' : 'No Products Found'}
              </h3>
              <p className={itemsPageStyles.noProductsText}>
                {data.length === 0 
                  ? 'No products have been added to the store yet. Please add products through the admin panel.'
                  : selectedCategory 
                    ? `We couldn't find any items in "${selectedCategory}"`
                    : searchTerm
                    ? `We couldn't find any items matching "${searchTerm}"`
                    : 'No products match your criteria.'
                }
              </p>
              <button onClick={clearSearch} className={itemsPageStyles.clearSearchButton}>
                {selectedCategory || searchTerm ? 'Clear Filters' : 'Browse All'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Item;