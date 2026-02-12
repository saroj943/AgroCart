import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useCart } from '../CartContext';
import { useWishlist } from '../WishlistContext';
import { FiArrowLeft, FiHeart, FiChevronLeft, FiChevronRight, FiPlus, FiMinus, FiAlertCircle, FiAlertTriangle } from 'react-icons/fi';
import { FaShoppingCart, FaTruck, FaShieldAlt, FaTag, FaLeaf, FaSeedling, FaFire, FaGem, FaHeart, FaRegHeart } from 'react-icons/fa';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const BASE_URL = 'http://localhost:4000';

const ProductDetail = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { cart, addToCart, removeFromCart, updateQuantity, checkStockForProduct } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  
  const [product, setProduct] = useState(null);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [userOrderHistory, setUserOrderHistory] = useState([]);
  const [showSimilarProducts, setShowSimilarProducts] = useState(true);
  const [similarProductsMessage, setSimilarProductsMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('description');
  const [error, setError] = useState(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [productImages, setProductImages] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [wishlistToast, setWishlistToast] = useState({ show: false, message: '', type: '' });
  
  // Stock management states
  const [availableStock, setAvailableStock] = useState(0);
  const [isCheckingStock, setIsCheckingStock] = useState(false);
  const [stockStatus, setStockStatus] = useState('loading');
  
  // Check if main product is in cart
  const cartItem = cart.find(ci => ci.productId === product?._id);
  const isInCart = !!cartItem;
  const lineId = cartItem?.id;
  const cartQuantity = cartItem?.quantity || 0;
  
  // Check if product is in wishlist
  const isProductInWishlist = isInWishlist(product?._id);
  
  // Stock calculations
  const maxCanAdd = Math.max(0, availableStock - cartQuantity);
  const isOutOfStock = availableStock === 0;
  const isStockLimited = maxCanAdd > 0 && maxCanAdd < 10;
  
  // Helper function to fix image URLs
  const fixImageUrl = (imagePath) => {
    if (!imagePath) {
      return `https://placehold.co/600x500/2ecc71/ffffff?text=Organic+Product`;
    }
    
    if (imagePath.startsWith('http') || imagePath.startsWith('data:')) {
      return imagePath;
    }
    
    let cleanPath = imagePath;
    if (cleanPath.startsWith('/')) {
      cleanPath = cleanPath.substring(1);
    }
    
    cleanPath = cleanPath.replace(/ /g, '%20');
    return `${BASE_URL}/${cleanPath}`;
  };
  
  // Function to fetch product stock
  const fetchProductStock = async (productId) => {
    try {
      setIsCheckingStock(true);
      const response = await fetch(`${BASE_URL}/api/items/${productId}/stock`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch stock');
      }
      
      const data = await response.json();
      if (data.success) {
        setAvailableStock(data.stock);
        setStockStatus(data.stock === 0 ? 'out-of-stock' : 'in-stock');
        return data.stock;
      }
      return 0;
    } catch (error) {
      console.error('Error fetching stock:', error);
      setAvailableStock(0);
      setStockStatus('error');
      return 0;
    } finally {
      setIsCheckingStock(false);
    }
  };

  // Wishlist handler
  const handleWishlistToggle = () => {
    if (!product) return;
    
    if (isProductInWishlist) {
      removeFromWishlist(product._id);
      setWishlistToast({
        show: true,
        message: 'Removed from wishlist',
        type: 'info'
      });
    } else {
      // Only allow adding to wishlist if out of stock
      if (isOutOfStock) {
        addToWishlist({
          id: product._id,
          _id: product._id,
          name: product.name,
          price: product.price,
          image: product.imageUrl,
          category: product.category,
          originalPrice: product.oldPrice,
          stock: availableStock,
          outOfStock: true,
          addedAt: new Date().toISOString()
        });
        setWishlistToast({
          show: true,
          message: 'Added to wishlist - We\'ll notify you when back in stock!',
          type: 'success'
        });
      } else {
        setWishlistToast({
          show: true,
          message: 'Items in stock can be added directly to cart',
          type: 'warning'
        });
      }
    }
    
    // Auto-hide toast after 3 seconds
    setTimeout(() => {
      setWishlistToast({ show: false, message: '', type: '' });
    }, 3000);
  };

  // Fetch user order history
  useEffect(() => {
    const fetchUserOrderHistory = async () => {
      try {
        const userData = JSON.parse(localStorage.getItem('userData') || '{}');
        const userEmail = userData.email || '';
        
        if (userEmail) {
          console.log('Fetching order history for user:', userEmail);
          const response = await fetch(`http://localhost:4000/api/orders`);
          if (response.ok) {
            const allOrders = await response.json();
            // Filter orders for current user
            const userOrders = allOrders.filter(order => 
              order.customer?.email?.toLowerCase() === userEmail.toLowerCase()
            );
            setUserOrderHistory(userOrders);
            console.log('User order history loaded:', userOrders.length, 'orders');
          }
        }
      } catch (error) {
        console.error('Error fetching user order history:', error);
      }
    };
    
    fetchUserOrderHistory();
  }, []);

  // Fetch similar products from the same category
  const fetchSimilarProductsFromCategory = async (category, currentProductId) => {
    try {
      console.log(`Fetching similar products from category: ${category}`);
      
      // First, try to fetch from the same category
      const similarResponse = await fetch(`http://localhost:4000/api/items?category=${encodeURIComponent(category)}`);
      
      if (!similarResponse.ok) {
        throw new Error('Failed to fetch similar products');
      }
      
      let similarData = await similarResponse.json();
      
      // Filter out the current product and get only products from same category
      let sameCategoryProducts = similarData
        .filter(p => (p._id || p.id) !== currentProductId)
        .filter(p => p.category?.toLowerCase() === category?.toLowerCase())
        .slice(0, 12);
      
      console.log(`Found ${sameCategoryProducts.length} products in same category`);
      
      // If we have at least 4 products from same category, show them
      if (sameCategoryProducts.length >= 4) {
        const processedSimilarProducts = sameCategoryProducts.map(similar => ({
          ...similar,
          imageUrl: fixImageUrl(similar.imageUrl || similar.image),
          image: fixImageUrl(similar.imageUrl || similar.image),
          stock: similar.stock || 0
        }));
        
        setSimilarProducts(processedSimilarProducts);
        setSimilarProductsMessage(`Recommended from ${category}`);
        setShowSimilarProducts(true);
        return;
      }
      
      // If we have 1-3 products from same category, show them but try to supplement
      if (sameCategoryProducts.length > 0) {
        let supplementalProducts = [...sameCategoryProducts];
        
        // Try to supplement with products from user's order history
        if (userOrderHistory.length > 0) {
          console.log('Trying to supplement with user order history products');
          
          // Get all unique product IDs from user's order history (excluding current category)
          const userProductIds = new Set();
          const userCategories = new Set();
          
          userOrderHistory.forEach(order => {
            order.items?.forEach(item => {
              if (item.category && item.category.toLowerCase() !== category?.toLowerCase()) {
                userProductIds.add(item.productId || item.id);
                userCategories.add(item.category);
              }
            });
          });
          
          // If we have user categories, fetch products from those categories
          if (userCategories.size > 0) {
            const userCategoriesArray = Array.from(userCategories);
            console.log('User has purchased from categories:', userCategoriesArray);
            
            // Try each alternative category until we get enough products
            for (const altCategory of userCategoriesArray) {
              if (supplementalProducts.length >= 4) break;
              
              try {
                const altResponse = await fetch(`http://localhost:4000/api/items?category=${encodeURIComponent(altCategory)}`);
                
                if (altResponse.ok) {
                  const altData = await altResponse.json();
                  
                  const altProducts = altData
                    .filter(p => (p._id || p.id) !== currentProductId)
                    .filter(p => p.category?.toLowerCase() === altCategory?.toLowerCase())
                    .filter(p => !supplementalProducts.some(sp => (sp._id || sp.id) === (p._id || p.id)))
                    .slice(0, 4 - supplementalProducts.length);
                  
                  const processedAltProducts = altProducts.map(similar => ({
                    ...similar,
                    imageUrl: fixImageUrl(similar.imageUrl || similar.image),
                    image: fixImageUrl(similar.imageUrl || similar.image),
                    stock: similar.stock || 0
                  }));
                  
                  supplementalProducts = [...supplementalProducts, ...processedAltProducts];
                }
              } catch (err) {
                console.error('Error fetching alternative category products:', err);
              }
            }
          }
        }
        
        // Process all products
        const processedProducts = supplementalProducts.map(similar => ({
          ...similar,
          imageUrl: fixImageUrl(similar.imageUrl || similar.image),
          image: fixImageUrl(similar.imageUrl || similar.image),
          stock: similar.stock || 0
        }));
        
        setSimilarProducts(processedProducts);
        
        if (sameCategoryProducts.length === supplementalProducts.length) {
          setSimilarProductsMessage(`Only ${sameCategoryProducts.length} product(s) available in ${category}`);
        } else {
          setSimilarProductsMessage(`Recommended based on your shopping history`);
        }
        
        setShowSimilarProducts(true);
        return;
      }
      
      // No products in same category, try user's order history
      if (userOrderHistory.length > 0) {
        console.log('No products in same category, trying user order history');
        
        // Get all unique product IDs from user's order history
        const userProductIds = new Set();
        userOrderHistory.forEach(order => {
          order.items?.forEach(item => {
            userProductIds.add(item.productId || item.id);
          });
        });
        
        // Get unique categories from user's order history
        const userCategories = new Set();
        userOrderHistory.forEach(order => {
          order.items?.forEach(item => {
            if (item.category) {
              userCategories.add(item.category);
            }
          });
        });
        
        if (userCategories.size > 0) {
          const userCategoriesArray = Array.from(userCategories);
          let recommendedProducts = [];
          
          // Try each category until we get at least 4 products
          for (const altCategory of userCategoriesArray) {
            if (recommendedProducts.length >= 4) break;
            
            try {
              const altResponse = await fetch(`http://localhost:4000/api/items?category=${encodeURIComponent(altCategory)}`);
              
              if (altResponse.ok) {
                const altData = await altResponse.json();
                
                const altProducts = altData
                  .filter(p => (p._id || p.id) !== currentProductId)
                  .filter(p => p.category?.toLowerCase() === altCategory?.toLowerCase())
                  .filter(p => !recommendedProducts.some(rp => (rp._id || rp.id) === (p._id || p.id)))
                  .slice(0, 4 - recommendedProducts.length);
                
                const processedAltProducts = altProducts.map(similar => ({
                  ...similar,
                  imageUrl: fixImageUrl(similar.imageUrl || similar.image),
                  image: fixImageUrl(similar.imageUrl || similar.image),
                  stock: similar.stock || 0
                }));
                
                recommendedProducts = [...recommendedProducts, ...processedAltProducts];
              }
            } catch (err) {
              console.error('Error fetching alternative category products:', err);
            }
          }
          
          if (recommendedProducts.length > 0) {
            setSimilarProducts(recommendedProducts);
            setSimilarProductsMessage(`Recommended based on your shopping history`);
            setShowSimilarProducts(true);
            return;
          }
        }
      }
      
      // If still no products, show message
      setSimilarProducts([]);
      setSimilarProductsMessage(`No similar products available in ${category}`);
      setShowSimilarProducts(false);
      
    } catch (error) {
      console.error('Error fetching similar products:', error);
      setSimilarProducts([]);
      setSimilarProductsMessage('Unable to load recommendations');
      setShowSimilarProducts(false);
    }
  };
  
  // Fetch product details
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError(null);
        
        let response = await fetch(`http://localhost:4000/api/items/${productId}`);
        
        if (!response.ok) {
          response = await fetch(`http://localhost:4000/api/daily-best-sells/${productId}`);
          
          if (!response.ok) {
            throw new Error('Product not found in any collection');
          }
        }
        
        const data = await response.json();
        
        let productData;
        if (data.data) {
          productData = data.data;
        } else if (data.success === false) {
          throw new Error(data.message || 'Product not found');
        } else {
          productData = data;
        }
        
        // Fetch actual stock from API
        const actualStock = await fetchProductStock(productId);
        
        // Create multiple image variations for the gallery
        const mainImage = fixImageUrl(productData.imageUrl || productData.image);
        const productImagesArray = [
          mainImage,
          `https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&h=500&fit=crop&q=80`,
          `https://images.unsplash.com/photo-1514944288352-fffac99f0bdf?w=600&h=500&fit=crop&q=80`,
          `https://images.unsplash.com/photo-1490818387583-1baba5e638af?w=600&h=500&fit=crop&q=80`
        ].slice(0, 4);
        
        const processedProduct = {
          _id: productData._id || productData.id || productId,
          name: productData.name || productData.productName || 'Unknown Product',
          price: productData.price || productData.currentPrice || 0,
          oldPrice: productData.oldPrice || productData.originalPrice || productData.price || 0,
          imageUrl: mainImage,
          category: productData.category || 'Uncategorized',
          description: productData.description || 'Premium quality organic product.',
          stock: actualStock,
          tags: productData.tags || ['Organic', 'Fresh', 'Premium'],
          isActive: productData.isActive,
          sortOrder: productData.sortOrder,
          origin: productData.origin || 'Local Farm',
          shelfLife: productData.shelfLife || '6 months',
          certifications: productData.certifications || ['USDA Organic', 'Fair Trade']
        };
        
        setProduct(processedProduct);
        setProductImages(productImagesArray);
        
        // Fetch similar products from SAME CATEGORY
        if (processedProduct.category) {
          await fetchSimilarProductsFromCategory(processedProduct.category, processedProduct._id);
        }
        
      } catch (err) {
        console.error('Error fetching product:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    fetchProduct();
  }, [productId, navigate, userOrderHistory]);

  // Main product cart handlers - UPDATED with stock checks
  const handleAddToCart = async () => {
    if (!product) return;
    
    if (isOutOfStock) {
      alert('❌ This product is out of stock!');
      return;
    }
    
    if (maxCanAdd <= 0) {
      alert(`⚠️ You already have ${cartQuantity} in cart. Only ${availableStock} available in stock.`);
      return;
    }
    
    const result = await addToCart(product._id, 1, {
      name: product.name,
      price: product.price,
      image: product.imageUrl,
      category: product.category
    });
    
    if (result.success) {
      // Refresh stock after adding to cart
      await fetchProductStock(productId);
    }
  };

  const handleIncrement = async () => {
    if (!product || !lineId) return;
    
    if (cartQuantity >= availableStock) {
      alert(`🚫 Cannot add more. Only ${availableStock} items available in stock.`);
      return;
    }
    
    const result = await updateQuantity(lineId, cartQuantity + 1);
    if (result.success) {
      // Refresh stock after updating
      await fetchProductStock(productId);
    }
  };

  const handleDecrement = () => {
    if (!product || !lineId) return;
    if (cartQuantity <= 1) {
      removeFromCart(lineId);
    } else {
      updateQuantity(lineId, cartQuantity - 1);
    }
  };

  // Similar products cart handlers
  const handleSimilarAddToCart = async (similarProductId, similarName, similarPrice, similarImage, similarCategory, similarStock) => {
    if (similarStock === 0) {
      alert('❌ This product is out of stock!');
      return;
    }
    
    // Check existing quantity in cart
    const similarCartItem = cart.find(item => item.productId === similarProductId);
    const similarCartQuantity = similarCartItem?.quantity || 0;
    
    if (similarCartQuantity >= similarStock) {
      alert(`⚠️ You already have ${similarCartQuantity} in cart. Only ${similarStock} available in stock.`);
      return;
    }
    
    addToCart(similarProductId, 1, {
      name: similarName,
      price: similarPrice,
      image: similarImage,
      category: similarCategory
    });
  };

  const handleSimilarIncrement = async (lineId, currentQuantity, similarName, similarStock) => {
    if (currentQuantity >= similarStock) {
      alert(`🚫 Cannot add more. Only ${similarStock} items available in stock.`);
      return;
    }
    updateQuantity(lineId, currentQuantity + 1);
  };

  const handleSimilarDecrement = (lineId, currentQuantity, similarName) => {
    if (currentQuantity <= 1) {
      removeFromCart(lineId);
    } else {
      updateQuantity(lineId, currentQuantity - 1);
    }
  };

  const nextSlide = () => {
    if (currentSlide < Math.ceil(similarProducts.length / 4) - 1) {
      setCurrentSlide(prev => prev + 1);
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(prev => prev - 1);
    }
  };

  // Calculate visible similar products based on current slide
  const getVisibleSimilarProducts = () => {
    const startIndex = currentSlide * 4;
    return similarProducts.slice(startIndex, startIndex + 4);
  };

  // Get stock status for display
  const getStockDisplay = () => {
    if (isCheckingStock) {
      return {
        text: 'Checking stock...',
        color: 'text-gray-500',
        bgColor: 'bg-gray-100',
        icon: null
      };
    }
    
    if (isOutOfStock) {
      return {
        text: 'Out of Stock',
        color: 'text-red-600',
        bgColor: 'bg-red-100',
        icon: <FiAlertCircle className="mr-1" />
      };
    }
    
    if (isStockLimited) {
      return {
        text: `Only ${availableStock} left!`,
        color: 'text-amber-600',
        bgColor: 'bg-amber-100',
        icon: <FiAlertTriangle className="mr-1" />
      };
    }
    
    return {
      text: `${availableStock} units available`,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-100',
      icon: null
    };
  };

  const stockDisplay = getStockDisplay();

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white">
          <div className="container mx-auto px-4 py-16 flex justify-center items-center">
            <div className="text-center">
              <div className="relative">
                <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-b-4 border-emerald-500 mx-auto mb-4"></div>
                <FaLeaf className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-emerald-500 text-2xl animate-pulse" />
              </div>
              <p className="text-emerald-600 font-medium mt-4">Loading organic goodness...</p>
            </div>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  if (error || !product) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white">
          <div className="container mx-auto px-4 py-16">
            <div className="bg-white rounded-2xl shadow-xl p-12 text-center max-w-2xl mx-auto border border-emerald-100">
              <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-12 h-12 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </div>
              <h2 className="text-3xl font-bold text-gray-800 mb-4">Organic Product Not Found</h2>
              <p className="text-gray-600 mb-6">
                The organic treasure you're looking for seems to be resting in our farm. Please check back soon!
              </p>
              <div className="flex gap-4 justify-center">
                <button
                  onClick={() => navigate('/items')}
                  className="bg-gradient-to-r from-emerald-500 to-green-500 text-white px-8 py-3 rounded-full hover:from-emerald-600 hover:to-green-600 shadow-lg hover:shadow-xl transition-all duration-300 font-semibold"
                >
                  Browse Fresh Products
                </button>
                <button
                  onClick={() => navigate(-1)}
                  className="bg-white border-2 border-emerald-200 text-emerald-600 px-8 py-3 rounded-full hover:bg-emerald-50 shadow-lg hover:shadow-xl transition-all duration-300 font-semibold"
                >
                  Go Back
                </button>
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      
      {/* Wishlist Toast Notification */}
      {wishlistToast.show && (
        <div className={`fixed top-24 right-4 z-50 px-6 py-4 rounded-xl shadow-2xl animate-slide-in ${
          wishlistToast.type === 'success' ? 'bg-gradient-to-r from-emerald-500 to-green-500' :
          wishlistToast.type === 'warning' ? 'bg-gradient-to-r from-amber-500 to-orange-500' :
          'bg-gradient-to-r from-blue-500 to-indigo-500'
        } text-white`}>
          <div className="flex items-center space-x-3">
            {wishlistToast.type === 'success' ? (
              <FaHeart className="text-white text-xl" />
            ) : wishlistToast.type === 'warning' ? (
              <FiAlertCircle className="text-white text-xl" />
            ) : (
              <FiHeart className="text-white text-xl" />
            )}
            <p className="font-medium">{wishlistToast.message}</p>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fade-out {
          from { opacity: 1; transform: translateY(0); }
          to { opacity: 0; transform: translateY(-10px); }
        }
        @keyframes slide-in {
          from { opacity: 0; transform: translateX(100px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
        .animate-fade-out {
          animation: fade-out 0.3s ease-in;
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
        
        /* Add to Cart Button Styles */
        .add-to-cart-btn {
          background: linear-gradient(to right, #10b981, #059669);
          color: white;
          border: none;
          padding: 14px 28px;
          border-radius: 10px;
          font-weight: 600;
          font-size: 16px;
          cursor: pointer;
          transition: all 0.3s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          width: 180px;
          height: 50px;
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.25);
          white-space: nowrap;
          flex-shrink: 0;
        }
        
        .add-to-cart-btn:hover:not(:disabled) {
          background: linear-gradient(to right, #059669, #047857);
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(16, 185, 129, 0.35);
        }
        
        .add-to-cart-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          background: linear-gradient(to right, #9ca3af, #6b7280);
        }
        
        .add-to-cart-btn:active:not(:disabled) {
          transform: translateY(0);
        }
        
        /* Quantity Controls Styles */
        .quantity-controls {
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid #10b981;
          border-radius: 10px;
          overflow: hidden;
          width: 180px;
          height: 50px;
          white-space: nowrap;
          flex-shrink: 0;
        }
        
        .quantity-button {
          background: white;
          border: none;
          padding: 0 20px;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100%;
          flex-shrink: 0;
        }
        
        .quantity-button:hover:not(:disabled) {
          background-color: #f0f9ff;
        }
        
        .quantity-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        
        .quantity-button-left {
          border-right: 2px solid #10b981;
        }
        
        .quantity-button-right {
          border-left: 2px solid #10b981;
        }
        
        .quantity-value {
          padding: 0 20px;
          min-width: 50px;
          text-align: center;
          font-weight: 600;
          color: #065f46;
          font-size: 18px;
          flex-shrink: 0;
        }
        
        /* Similar products specific */
        .similar-add-to-cart-btn {
          background: linear-gradient(to right, #10b981, #059669);
          color: white;
          border: none;
          padding: 12px 24px;
          border-radius: 8px;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.3s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 160px;
          height: 44px;
          box-shadow: 0 2px 8px rgba(16, 185, 129, 0.2);
          white-space: nowrap;
          flex-shrink: 0;
        }
        
        .similar-add-to-cart-btn:hover:not(:disabled) {
          background: linear-gradient(to right, #059669, #047857);
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
        }
        
        .similar-add-to-cart-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          background: linear-gradient(to right, #9ca3af, #6b7280);
        }
        
        .similar-quantity-controls {
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid #10b981;
          border-radius: 8px;
          overflow: hidden;
          width: 160px;
          height: 44px;
          white-space: nowrap;
          flex-shrink: 0;
        }
        
        /* Wishlist Button Styles */
        .wishlist-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px 24px;
          border-radius: 50px;
          font-weight: 600;
          font-size: 16px;
          transition: all 0.3s;
          gap: 8px;
          border: 2px solid;
          white-space: nowrap;
        }
        
        .wishlist-btn-active {
          background: linear-gradient(to right, #f43f5e, #e11d48);
          color: white;
          border-color: #f43f5e;
          box-shadow: 0 4px 12px rgba(244, 63, 94, 0.25);
        }
        
        .wishlist-btn-active:hover:not(:disabled) {
          background: linear-gradient(to right, #e11d48, #be123c);
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(244, 63, 94, 0.35);
          border-color: #e11d48;
        }
        
        .wishlist-btn-out-of-stock {
          background: linear-gradient(to right, #f59e0b, #d97706);
          color: white;
          border-color: #f59e0b;
          box-shadow: 0 4px 12px rgba(245, 158, 11, 0.25);
        }
        
        .wishlist-btn-out-of-stock:hover:not(:disabled) {
          background: linear-gradient(to right, #d97706, #b45309);
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(245, 158, 11, 0.35);
          border-color: #d97706;
        }
        
        .wishlist-btn-in-stock {
          background: white;
          color: #6b7280;
          border-color: #d1d5db;
          cursor: not-allowed;
          opacity: 0.7;
        }
        
        .wishlist-btn-in-stock:hover {
          background: #f9fafb;
        }
        
        /* Stock badge styles */
        .stock-badge {
          animation: pulse 2s infinite;
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.8; }
        }
      `}</style>
      
      <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-emerald-50/30">
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-72 h-72 bg-emerald-200/20 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-green-200/10 rounded-full translate-x-1/3 translate-y-1/3"></div>

        {/* Breadcrumb */}
        <div className="relative bg-gradient-to-r from-emerald-900/5 to-green-900/5 py-4 backdrop-blur-sm">
          <div className="container mx-auto px-8">
            <div className="flex items-center text-sm text-emerald-800">
              <button onClick={() => navigate(-1)} className="flex items-center hover:text-emerald-600 group">
                <FiArrowLeft className="mr-2 group-hover:-translate-x-1 transition-transform" /> 
                <span className="font-medium">Back</span>
              </button>
              <span className="mx-3 text-emerald-300">•</span>
              <Link to="/items" className="hover:text-emerald-600 font-medium">All Products</Link>
              <span className="mx-3 text-emerald-300">•</span>
              <span className="text-emerald-900 font-semibold">{product.category}</span>
              <span className="mx-3 text-emerald-300">•</span>
              <span className="text-emerald-900 font-bold truncate max-w-xs">{product.name}</span>
            </div>
          </div>
        </div>

        <main className="container mx-auto px-8 py-12 relative z-10">
          {/* Main Product Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
            {/* Left Side - Product Images with Gallery */}
            <div className="space-y-6">
              {/* Main Image */}
              <div className="bg-white rounded-3xl shadow-2xl p-8 border border-emerald-100 overflow-hidden group">
                <div className="relative h-96 rounded-2xl overflow-hidden">
                  <img 
                    src={productImages[selectedImageIndex]} 
                    alt={product.name}
                    className="w-full h-full object-contain transform group-hover:scale-105 transition-transform duration-700"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = `https://placehold.co/600x500/2ecc71/ffffff?text=${encodeURIComponent(product.name)}`;
                    }}
                  />
                  {/* Organic Badge */}
                  <div className="absolute top-4 left-4 bg-gradient-to-r from-emerald-500 to-green-500 text-white px-4 py-2 rounded-full shadow-lg flex items-center space-x-2">
                    <FaLeaf className="text-white" />
                    <span className="font-bold text-sm">100% ORGANIC</span>
                  </div>
                  
                  {/* Stock Indicator */}
                  <div className={`absolute top-4 right-4 ${stockDisplay.bgColor} backdrop-blur-sm px-4 py-2 rounded-full shadow-lg flex items-center ${stockDisplay.color}`}>
                    {stockDisplay.icon}
                    <span className="font-bold">{stockDisplay.text}</span>
                  </div>
                </div>
              </div>

              {/* Image Gallery Thumbnails */}
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl p-6 border border-emerald-100">
                <h3 className="text-lg font-bold text-emerald-900 mb-4 flex items-center">
                  <FaGem className="mr-2 text-emerald-500" />
                  Product Gallery
                </h3>
                <div className="grid grid-cols-4 gap-4">
                  {productImages.map((img, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImageIndex(index)}
                      className={`relative overflow-hidden rounded-xl border-2 transition-all duration-300 transform hover:scale-105 hover:shadow-lg ${
                        selectedImageIndex === index 
                          ? 'border-emerald-500 shadow-emerald-200 shadow-lg' 
                          : 'border-emerald-100 hover:border-emerald-300'
                      }`}
                    >
                      <img 
                        src={img} 
                        alt={`${product.name} view ${index + 1}`}
                        className="w-full h-20 object-cover"
                      />
                      {selectedImageIndex === index && (
                        <div className="absolute inset-0 bg-emerald-500/20 flex items-center justify-center">
                          <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Side - Product Details */}
            <div className="space-y-6">
              {/* Category Badge */}
              <div className="inline-flex items-center space-x-2 bg-emerald-50 px-4 py-2 rounded-full">
                <FaSeedling className="text-emerald-500" />
                <span className="text-emerald-700 font-semibold">{product.category}</span>
                {product.isActive && (
                  <span className="ml-2 bg-gradient-to-r from-orange-400 to-red-400 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center">
                    <FaFire className="mr-1" /> BEST SELLER
                  </span>
                )}
              </div>

              {/* Product Name */}
              <h1 className="text-4xl font-bold text-gray-900 leading-tight">
                {product.name}
              </h1>

              {/* Price Section with Wishlist - ORIGINAL POSITION */}
              <div className="bg-gradient-to-br from-white to-emerald-50 rounded-3xl p-8 shadow-xl border border-emerald-100">
                <div className="flex items-end justify-between mb-6">
                  <div>
                    <div className="flex items-baseline">
                      <span className="text-5xl font-bold text-emerald-600">
                        Rs{product.price.toFixed(2)}
                      </span>
                      {product.oldPrice && product.oldPrice > product.price && (
                        <>
                          <span className="text-2xl text-gray-400 line-through ml-4">
                            Rs{product.oldPrice.toFixed(2)}
                          </span>
                          <span className="bg-gradient-to-r from-red-500 to-pink-500 text-white text-sm font-bold px-4 py-2 rounded-full ml-4 shadow-lg">
                            SAVE {Math.round((1 - product.price / product.oldPrice) * 100)}%
                          </span>
                        </>
                      )}
                    </div>
                    {product.oldPrice && product.oldPrice > product.price && (
                      <p className="text-emerald-700 font-bold mt-2">
                        You save: Rs{(product.oldPrice - product.price).toFixed(2)}
                      </p>
                    )}
                  </div>
                  
                  {/* Wishlist Button - ORIGINAL POSITION next to price */}
                  <button 
                    onClick={handleWishlistToggle}
                    disabled={!isOutOfStock && !isProductInWishlist}
                    className={`group relative flex items-center space-x-2 px-6 py-3 rounded-full font-semibold transition-all duration-300 ${
                      isProductInWishlist 
                        ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-lg hover:shadow-xl hover:from-pink-600 hover:to-rose-600' 
                        : isOutOfStock 
                          ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg hover:shadow-xl hover:from-amber-600 hover:to-orange-600' 
                          : 'bg-white border-2 border-pink-200 text-pink-500 hover:border-pink-300 hover:bg-pink-50 shadow-lg'
                    } ${!isOutOfStock && !isProductInWishlist ? 'opacity-70 cursor-not-allowed' : ''}`}
                    title={isOutOfStock ? 'Out of stock - Add to wishlist' : isProductInWishlist ? 'Remove from wishlist' : 'Item in stock - Add to cart instead'}
                  >
                    {isProductInWishlist ? (
                      <>
                        <FaHeart className="text-white group-hover:scale-110 transition-transform" size={18} />
                        <span>In Wishlist</span>
                      </>
                    ) : isOutOfStock ? (
                      <>
                        <FaRegHeart className="text-white group-hover:scale-110 transition-transform" size={18} />
                        <span>Add to Wishlist</span>
                      </>
                    ) : (
                      <>
                        <FiHeart size={18} />
                        <span>Add to Wishlist</span>
                      </>
                    )}
                  </button>
                </div>
                
                {/* Helpful message under wishlist button */}
                <div className="mb-6">
                  {isOutOfStock && !isProductInWishlist && (
                    <p className="text-sm text-amber-600 bg-amber-50 p-3 rounded-lg">
                      <FiAlertCircle className="inline mr-1" />
                      This item is out of stock. Add to wishlist and we'll notify you when it's back!
                    </p>
                  )}

                  {!isOutOfStock && !isProductInWishlist && (
                    <p className="text-sm text-emerald-600 bg-emerald-50 p-3 rounded-lg">
                      <FaShoppingCart className="inline mr-1" />
                      This item is in stock! Add to cart to purchase now.
                    </p>
                  )}
                </div>
                
                {/* Quantity & Add to Cart */}
                <div className="space-y-6">
                  <div>
                    {/* <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                      <FaShoppingCart className="mr-2 text-emerald-500" />
                      Add to Cart
                      {isStockLimited && !isOutOfStock && (
                        <span className="ml-3 text-sm text-amber-600 font-normal">
                          (Only {maxCanAdd} more can be added)
                        </span>
                      )}
                    </h3> */}
                    
                    {isOutOfStock ? (
                      <div className="text-center py-4 bg-red-50 rounded-xl border border-red-200">
                        <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-2">
                          <FiAlertCircle className="text-red-500 text-xl" />
                        </div>
                        <p className="text-red-600 font-bold">Out of Stock</p>
                        <p className="text-sm text-red-500">This item is currently unavailable</p>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center">
                        {isInCart ? (
                          <div className="flex flex-col items-center space-y-2">
                            <div className="quantity-controls">
                              <button 
                                onClick={handleDecrement} 
                                className="quantity-button quantity-button-left"
                              >
                                <FiMinus size={20} />
                              </button>
                              <span className="quantity-value">{cartQuantity}</span>
                              <button 
                                onClick={handleIncrement} 
                                className="quantity-button quantity-button-right"
                                disabled={cartQuantity >= availableStock}
                              >
                                <FiPlus size={20} />
                              </button>
                            </div>
                            <div className="text-sm text-emerald-600 font-medium whitespace-nowrap">
                              {cartQuantity} × Rs{product.price.toFixed(2)} = Rs{(cartQuantity * product.price).toFixed(2)}
                              {cartQuantity >= availableStock && (
                                <span className="ml-2 text-red-500 text-xs font-medium flex items-center">
                                  <FiAlertCircle className="mr-1" /> Max stock reached
                                </span>
                              )}
                            </div>
                          </div>
                        ) : (
                          <button 
                            onClick={handleAddToCart} 
                            className="add-to-cart-btn group"
                            disabled={maxCanAdd <= 0 || isCheckingStock}
                          >
                            {isCheckingStock ? (
                              <>
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                <span>Checking...</span>
                              </>
                            ) : maxCanAdd <= 0 ? (
                              <>
                                <FiAlertCircle className="text-white" size={18} />
                                <span>No Stock</span>
                              </>
                            ) : (
                              <>
                                <FaShoppingCart className="text-white group-hover:scale-110 transition-transform" size={18} />
                                <span className="whitespace-nowrap">Add To Cart</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Delivery Information */}
                  <div className="bg-gradient-to-r from-emerald-50 to-green-50/50 rounded-2xl p-6 border border-emerald-200">
                    <h4 className="font-bold text-xl mb-4 flex items-center text-emerald-900">
                      <FaTruck className="mr-3 text-emerald-500" />
                      Delivery Information
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-white p-4 rounded-xl shadow-sm border border-emerald-100">
                        <div className="flex items-center mb-3">
                          <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mr-3">
                            <FaTruck className="text-emerald-500 text-xl" />
                          </div>
                          <div>
                            <p className="font-bold text-gray-800">Free Home Delivery</p>
                            <p className="text-sm text-gray-600">On orders above Rs500</p>
                          </div>
                        </div>
                      </div>
                      <div className="bg-white p-4 rounded-xl shadow-sm border border-emerald-100">
                        <div className="flex items-center mb-3">
                          <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mr-3">
                            <FaShieldAlt className="text-emerald-500 text-xl" />
                          </div>
                          <div>
                            <p className="font-bold text-gray-800">Quality Guarantee</p>
                            <p className="text-sm text-gray-600">100% organic certified</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex items-center text-gray-700">
                        <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center mr-3">
                          <span className="text-emerald-600">📅</span>
                        </div>
                        <div>
                          <p className="font-semibold">Fast Delivery</p>
                          <p className="text-sm">Today - Next 7 days</p>
                        </div>
                      </div>
                      <div className="flex items-center text-gray-700">
                        <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center mr-3">
                          <span className="text-emerald-600">📍</span>
                        </div>
                        <div>
                          <p className="font-semibold">Wide Coverage</p>
                          <p className="text-sm">All major cities</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Description and Details Tabs */}
          <div className="bg-white rounded-3xl shadow-2xl p-8 mb-16 border border-emerald-100">
            <div className="flex space-x-8 border-b border-emerald-200 mb-8">
              <button
                className={`relative pb-4 font-bold text-lg ${activeTab === 'description' ? 'text-emerald-600' : 'text-gray-500 hover:text-emerald-500'}`}
                onClick={() => setActiveTab('description')}
              >
                Description
                {activeTab === 'description' && (
                  <span className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 to-green-400 rounded-full"></span>
                )}
              </button>
              <button
                className={`relative pb-4 font-bold text-lg ${activeTab === 'details' ? 'text-emerald-600' : 'text-gray-500 hover:text-emerald-500'}`}
                onClick={() => setActiveTab('details')}
              >
                Product Details
                {activeTab === 'details' && (
                  <span className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 to-green-400 rounded-full"></span>
                )}
              </button>
              <button
                className={`relative pb-4 font-bold text-lg ${activeTab === 'certifications' ? 'text-emerald-600' : 'text-gray-500 hover:text-emerald-500'}`}
                onClick={() => setActiveTab('certifications')}
              >
                Certifications
                {activeTab === 'certifications' && (
                  <span className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 to-green-400 rounded-full"></span>
                )}
              </button>
            </div>
            
            <div className="text-gray-700">
              {activeTab === 'description' ? (
                <div className="space-y-6">
                  <p className="text-lg leading-relaxed">{product.description}</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-emerald-50 p-6 rounded-2xl">
                      <h5 className="font-bold text-emerald-900 mb-3 flex items-center">
                        <FaLeaf className="mr-2" /> Key Benefits
                      </h5>
                      <ul className="space-y-2">
                        <li className="flex items-center">
                          <span className="w-2 h-2 bg-emerald-400 rounded-full mr-3"></span>
                          100% organic and natural
                        </li>
                        <li className="flex items-center">
                          <span className="w-2 h-2 bg-emerald-400 rounded-full mr-3"></span>
                          No pesticides or chemicals
                        </li>
                        <li className="flex items-center">
                          <span className="w-2 h-2 bg-emerald-400 rounded-full mr-3"></span>
                          Freshly harvested daily
                        </li>
                        <li className="flex items-center">
                          <span className="w-2 h-2 bg-emerald-400 rounded-full mr-3"></span>
                          Rich in essential nutrients
                        </li>
                      </ul>
                    </div>
                    <div className="bg-green-50 p-6 rounded-2xl">
                      <h5 className="font-bold text-emerald-900 mb-3 flex items-center">
                        <FaSeedling className="mr-2" /> Farm Facts
                      </h5>
                      <ul className="space-y-2">
                        <li className="flex items-center">
                          <span className="w-2 h-2 bg-green-400 rounded-full mr-3"></span>
                          Direct from farm to table
                        </li>
                        <li className="flex items-center">
                          <span className="w-2 h-2 bg-green-400 rounded-full mr-3"></span>
                          Sustainably grown
                        </li>
                        <li className="flex items-center">
                          <span className="w-2 h-2 bg-green-400 rounded-full mr-3"></span>
                          Rain-fed irrigation
                        </li>
                        <li className="flex items-center">
                          <span className="w-2 h-2 bg-green-400 rounded-full mr-3"></span>
                          Hand-picked quality
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              ) : activeTab === 'details' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="bg-gray-50 p-5 rounded-xl">
                    <p className="text-sm text-gray-500 mb-1">Category</p>
                    <p className="font-bold text-lg text-gray-800">{product.category}</p>
                  </div>
                  <div className="bg-gray-50 p-5 rounded-xl">
                    <p className="text-sm text-gray-500 mb-1">Stock</p>
                    <p className={`font-bold text-lg ${isOutOfStock ? 'text-red-600' : 'text-emerald-600'}`}>
                      {isOutOfStock ? 'Out of Stock' : `${availableStock} units available`}
                    </p>
                  </div>
                  <div className="bg-gray-50 p-5 rounded-xl">
                    <p className="text-sm text-gray-500 mb-1">SKU</p>
                    <p className="font-bold text-lg text-gray-800 font-mono">{product._id}</p>
                  </div>
                  <div className="bg-gray-50 p-5 rounded-xl">
                    <p className="text-sm text-gray-500 mb-1">Origin</p>
                    <p className="font-bold text-lg text-gray-800">{product.origin}</p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {product.certifications.map((cert, index) => (
                    <div key={index} className="bg-gradient-to-br from-emerald-50 to-white p-6 rounded-2xl border border-emerald-200 shadow-sm">
                      <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
                        <FaShieldAlt className="text-emerald-500 text-xl" />
                      </div>
                      <h4 className="font-bold text-lg text-emerald-900 mb-2">{cert}</h4>
                      <p className="text-gray-600 text-sm">Certified organic standard ensuring quality and sustainability</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Similar Products Carousel */}
          {similarProducts.length > 0 ? (
            <section className="relative">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-3xl font-bold text-gray-900 mb-2">You May Also Like</h2>
                  {similarProductsMessage && (
                    <p className="text-emerald-600 text-sm font-medium bg-emerald-50 inline-block px-4 py-1 rounded-full">
                      {similarProductsMessage}
                    </p>
                  )}
                </div>
                <div className="flex space-x-3">
                  <button
                    onClick={prevSlide}
                    disabled={currentSlide === 0}
                    className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 ${
                      currentSlide === 0 
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                        : 'bg-white text-emerald-600 hover:bg-emerald-50 hover:shadow-xl'
                    }`}
                  >
                    <FiChevronLeft className="text-xl" />
                  </button>
                  <button
                    onClick={nextSlide}
                    disabled={currentSlide >= Math.ceil(similarProducts.length / 4) - 1}
                    className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 ${
                      currentSlide >= Math.ceil(similarProducts.length / 4) - 1
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                        : 'bg-white text-emerald-600 hover:bg-emerald-50 hover:shadow-xl'
                    }`}
                  >
                    <FiChevronRight className="text-xl" />
                  </button>
                </div>
              </div>
              
              <div className="relative">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {getVisibleSimilarProducts().map((similar) => {
                    const similarProductId = similar._id || similar.id;
                    const similarCartItem = cart.find(item => item.productId === similarProductId);
                    const isSimilarInCart = !!similarCartItem;
                    const similarLineId = similarCartItem?.id;
                    const similarCartQuantity = similarCartItem?.quantity || 0;
                    const similarStock = similar.stock || 0;
                    const isSimilarOutOfStock = similarStock === 0;
                    const similarMaxCanAdd = Math.max(0, similarStock - similarCartQuantity);
                    
                    return (
                      <div 
                        key={similarProductId} 
                        className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 border border-emerald-100 cursor-pointer group"
                        onClick={() => navigate(`/product/${similarProductId}`)}
                      >
                        <div className="relative h-48 overflow-hidden">
                          <img 
                            src={similar.imageUrl || similar.image} 
                            alt={similar.name}
                            className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = `https://placehold.co/400x300/2ecc71/ffffff?text=${encodeURIComponent(similar.name.substring(0, 15))}`;
                            }}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent"></div>
                          
                          {/* Category badge */}
                          <span className="absolute top-3 left-3 bg-emerald-600/80 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                            {similar.category}
                          </span>
                          
                          {/* Stock badge for similar products */}
                          {isSimilarOutOfStock ? (
                            <span className="absolute top-3 right-3 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg flex items-center">
                              <FiAlertCircle className="mr-1" size={12} /> Out of Stock
                            </span>
                          ) : similarStock < 10 ? (
                            <span className="absolute top-3 right-3 bg-amber-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg flex items-center">
                              <FiAlertTriangle className="mr-1" size={12} /> Only {similarStock} left
                            </span>
                          ) : null}
                          
                          {similar.oldPrice && similar.oldPrice > similar.price && (
                            <span className="absolute top-12 left-3 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
                              <FaTag className="inline mr-1" size={12} /> SALE
                            </span>
                          )}
                        </div>
                        
                        <div className="p-4">
                          <div className="mb-3">
                            <h3 className="font-bold text-gray-900 line-clamp-1 mb-1">{similar.name}</h3>
                            <p className="text-sm text-emerald-600">{similar.category}</p>
                          </div>
                          
                          <div className="flex items-center justify-between mb-4">
                            <div>
                              <span className="text-lg font-bold text-emerald-600">
                                Rs{(similar.price || similar.currentPrice || 0).toFixed(2)}
                              </span>
                              {similar.oldPrice && similar.oldPrice > similar.price && (
                                <span className="ml-2 text-sm text-gray-500 line-through">
                                  Rs{similar.oldPrice.toFixed(2)}
                                </span>
                              )}
                            </div>
                          </div>
                          
                          {/* Add to Cart for Similar Products */}
                          <div onClick={(e) => e.stopPropagation()}>
                            {isSimilarInCart ? (
                              <div className="similar-quantity-controls mx-auto">
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleSimilarDecrement(similarLineId, similarCartQuantity, similar.name);
                                  }}
                                  className="quantity-button quantity-button-left"
                                >
                                  <FiMinus size={16} />
                                </button>
                                <span className="quantity-value">{similarCartQuantity}</span>
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleSimilarIncrement(similarLineId, similarCartQuantity, similar.name, similarStock);
                                  }}
                                  className="quantity-button quantity-button-right"
                                  disabled={similarCartQuantity >= similarStock}
                                >
                                  <FiPlus size={16} />
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSimilarAddToCart(
                                    similarProductId,
                                    similar.name,
                                    similar.price || similar.currentPrice || 0,
                                    similar.imageUrl || similar.image,
                                    similar.category,
                                    similarStock
                                  );
                                }}
                                className="similar-add-to-cart-btn mx-auto group"
                                disabled={isSimilarOutOfStock || similarMaxCanAdd <= 0}
                              >
                                {isSimilarOutOfStock ? (
                                  <>
                                    <FiAlertCircle className="text-white" size={14} />
                                    <span>Out of Stock</span>
                                  </>
                                ) : similarMaxCanAdd <= 0 ? (
                                  <>
                                    <FiAlertCircle className="text-white" size={14} />
                                    <span>No Stock</span>
                                  </>
                                ) : (
                                  <>
                                    <FaShoppingCart className="text-white group-hover:scale-110 transition-transform" size={14} />
                                    <span className="whitespace-nowrap">Add To Cart</span>
                                  </>
                                )}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              
              {/* Slide Indicators */}
              {similarProducts.length > 4 && (
                <div className="flex justify-center mt-8 space-x-2">
                  {Array.from({ length: Math.ceil(similarProducts.length / 4) }).map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentSlide(index)}
                      className={`w-2 h-2 rounded-full transition-all duration-300 ${
                        currentSlide === index 
                          ? 'w-8 bg-emerald-500' 
                          : 'bg-gray-300 hover:bg-gray-400'
                      }`}
                    />
                  ))}
                </div>
              )}
            </section>
          ) : (
            <section className="relative">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">You May Also Like</h2>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-8 text-center mt-4">
                <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FiAlertCircle className="text-amber-500 text-2xl" />
                </div>
                <h3 className="text-lg font-semibold text-amber-800 mb-2">
                  No Similar Products Available
                </h3>
                <p className="text-amber-600 max-w-md mx-auto">
                  We don't have any other products in the "{product.category}" category at the moment. 
                  Check back soon for new arrivals!
                </p>
                <button
                  onClick={() => navigate('/items')}
                  className="mt-6 px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors duration-300"
                >
                  Browse All Products
                </button>
              </div>
            </section>
          )}
        </main>
      </div>
      <Footer />
    </>
  );
};

export default ProductDetail;