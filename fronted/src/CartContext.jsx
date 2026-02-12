import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const CartContext = createContext();

const getAuthHeader = () => {
    const token = localStorage.getItem("authToken");
    console.log('Auth Header - Token present:', !!token); // Debug
    
    if (!token) {
        // Return empty but with credentials for cookie-based auth
        return { withCredentials: true };
    }
    return { 
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true 
    };
};

const normalizeItems = (rawItems = []) => {
    return rawItems
        .map(item => {
            const id = item._id || item.productId || item.product?._id || item.id;
            const productId = item.productId || item.product?._id || id;
            
            // Try to get product details from various possible sources
            const name = item.product?.name || item.name || item.productDetails?.name || 'Unnamed Product';
            const price = item.price ?? item.product?.price ?? item.productDetails?.price ?? 0;
            const imageUrl = item.product?.imageUrl || item.imageUrl || item.productDetails?.image || item.image || '';
            const category = item.product?.category || item.category || item.productDetails?.category || 'Uncategorized';

            return {
                ...item,
                id,
                productId,
                name,
                price: Number(price),
                imageUrl,
                category,
                quantity: item.quantity || 1,
            };
        })
        .filter(item => item.id != null && item.productId != null);
};

export const CartProvider = ({ children }) => {
    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(true);
    const [lastAddedItem, setLastAddedItem] = useState(null); // For tracking recently added items

    useEffect(() => {
        fetchCart();
    }, []);

    const fetchCart = async () => {
        try {
            const token = localStorage.getItem("authToken");
            console.log('Fetching cart, token present:', !!token); // Debug
            
            if (!token) {
                console.log('No auth token, setting empty cart');
                setCart([]);
                setLoading(false);
                return;
            }

            const { data } = await axios.get('http://localhost:4000/api/cart', {
                headers: { Authorization: `Bearer ${token}` },
                withCredentials: true,
            });
            
            console.log('Cart API response:', data); // Debug
            
            const rawItems = Array.isArray(data) ? data : 
                           Array.isArray(data.items) ? data.items : 
                           data.cart?.items || [];
            const normalizedItems = normalizeItems(rawItems);
            setCart(normalizedItems);
            
            // If we recently added an item, try to match it with the fetched data
            if (lastAddedItem && normalizedItems.length > 0) {
                const foundItem = normalizedItems.find(item => 
                    item.productId === lastAddedItem.productId ||
                    item.name === lastAddedItem.name
                );
                if (foundItem) {
                    console.log('Found recently added item in cart:', foundItem);
                }
                setLastAddedItem(null); // Clear after processing
            }
            
        } catch (err) {
            console.error('Error Fetching cart:', err.response?.data || err.message);
            
            // If unauthorized, clear token and cart
            if (err.response?.status === 401) {
                console.log('Unauthorized, clearing auth data');
                localStorage.removeItem("authToken");
                localStorage.removeItem("userData");
                setCart([]);
                window.dispatchEvent(new Event("authStateChanged"));
            }
        } finally {
            setLoading(false);
        }
    };

    const refreshCart = async () => {
        try {
            const token = localStorage.getItem("authToken");
            if (!token) {
                setCart([]);
                return;
            }

            const { data } = await axios.get('http://localhost:4000/api/cart', {
                headers: { Authorization: `Bearer ${token}` },
                withCredentials: true,
            });
            const rawItems = Array.isArray(data) ? data : 
                           Array.isArray(data.items) ? data.items : 
                           data.cart?.items || [];
            const normalizedItems = normalizeItems(rawItems);
            setCart(normalizedItems);
            
            return normalizedItems;
        } catch (err) {
            console.error('Error refreshing cart:', err);
            if (err.response?.status === 401) {
                localStorage.removeItem("authToken");
                localStorage.removeItem("userData");
                setCart([]);
                window.dispatchEvent(new Event("authStateChanged"));
            }
            return [];
        }
    };

    const addToCart = async (productId, quantity = 1, productDetails = null) => {
        try {
            const token = localStorage.getItem("authToken");
            if (!token) {
                console.error('No auth token for adding to cart');
                // Optionally show login modal or redirect
                return { success: false, error: 'No authentication token' };
            }

            console.log('Adding to cart:', { productId, quantity, productDetails });
            
            // Store product details temporarily for better UX
            if (productDetails) {
                setLastAddedItem({
                    productId,
                    name: productDetails.name,
                    price: productDetails.price,
                    image: productDetails.image,
                    category: productDetails.category
                });
                
                // Optimistically update UI with product details
                const tempItem = {
                    id: `temp-${Date.now()}`,
                    productId,
                    name: productDetails.name || 'Adding...',
                    price: productDetails.price || 0,
                    imageUrl: productDetails.image || '',
                    category: productDetails.category || 'Uncategorized',
                    quantity: quantity,
                    isTemp: true
                };
                
                setCart(prev => [...prev, tempItem]);
            }

            // Call backend API
            const response = await axios.post('http://localhost:4000/api/cart', 
                { productId, quantity }, 
                {
                    headers: { Authorization: `Bearer ${token}` },
                    withCredentials: true
                }
            );
            
            console.log('Add to cart API response:', response.data);
            
            // Refresh cart with actual data from backend
            const updatedCart = await refreshCart();
            
            // Find the newly added item in the refreshed cart
            const newItem = updatedCart.find(item => 
                item.productId === productId ||
                (productDetails && item.name === productDetails.name)
            );
            
            // Show success notification if we have the item
            if (newItem) {
                console.log('Successfully added to cart:', newItem);
                // You could trigger a notification here
                if (window.showCartNotification) {
                    window.showCartNotification({
                        name: newItem.name,
                        price: newItem.price,
                        image: newItem.imageUrl,
                        quantity: quantity
                    });
                }
            }
            
            return { success: true, item: newItem };
            
        } catch (err) {
            console.error('Error adding to cart:', err);
            
            // Remove temporary item on error
            if (productDetails) {
                setCart(prev => prev.filter(item => !item.isTemp || item.productId !== productId));
            }
            
            if (err.response?.status === 401) {
                localStorage.removeItem("authToken");
                localStorage.removeItem("userData");
                setCart([]);
                window.dispatchEvent(new Event("authStateChanged"));
                return { success: false, error: 'Authentication required' };
            }
            
            return { success: false, error: err.response?.data?.message || err.message };
        }
    };

    const updateQuantity = async (lineId, quantity) => {
        try {
            const token = localStorage.getItem("authToken");
            if (!token) {
                console.error('No auth token for updating cart');
                return { success: false, error: 'No authentication token' };
            }

            console.log('Updating cart quantity:', { lineId, quantity });
            
            // Optimistically update UI
            setCart(prev => prev.map(item => 
                item.id === lineId ? { ...item, quantity } : item
            ));

            await axios.put(`http://localhost:4000/api/cart/${lineId}`, 
                { quantity }, 
                {
                    headers: { Authorization: `Bearer ${token}` },
                    withCredentials: true
                }
            );
            
            await refreshCart();
            return { success: true };
            
        } catch (err) {
            console.error('Error updating the cart:', err);
            
            // Revert optimistic update on error
            await refreshCart();
            
            if (err.response?.status === 401) {
                localStorage.removeItem("authToken");
                localStorage.removeItem("userData");
                setCart([]);
                window.dispatchEvent(new Event("authStateChanged"));
            }
            return { success: false, error: err.response?.data?.message || err.message };
        }
    };

    const removeFromCart = async (lineId) => {
        try {
            const token = localStorage.getItem("authToken");
            if (!token) {
                console.error('No auth token for removing from cart');
                return { success: false, error: 'No authentication token' };
            }

            console.log('Removing from cart:', lineId);
            
            // Optimistically update UI
            setCart(prev => prev.filter(item => item.id !== lineId));

            await axios.delete(`http://localhost:4000/api/cart/${lineId}`, 
                {
                    headers: { Authorization: `Bearer ${token}` },
                    withCredentials: true
                }
            );
            
            await refreshCart();
            return { success: true };
            
        } catch (err) {
            console.error('Error removing from the cart:', err);
            
            // Revert optimistic update on error
            await refreshCart();
            
            if (err.response?.status === 401) {
                localStorage.removeItem("authToken");
                localStorage.removeItem("userData");
                setCart([]);
                window.dispatchEvent(new Event("authStateChanged"));
            }
            return { success: false, error: err.response?.data?.message || err.message };
        }
    };

    const clearCart = async () => {
        try {
            const token = localStorage.getItem("authToken");
            if (!token) {
                console.error('No auth token for clearing cart');
                return { success: false, error: 'No authentication token' };
            }

            console.log('Clearing cart');
            setCart([]); // Optimistically clear

            await axios.delete(`http://localhost:4000/api/cart`, 
                {
                    headers: { Authorization: `Bearer ${token}` },
                    withCredentials: true
                }
            );
            
            return { success: true };
            
        } catch (err) {
            console.error('Error clearing cart:', err);
            
            // Revert optimistic clear on error
            await refreshCart();
            
            if (err.response?.status === 401) {
                localStorage.removeItem("authToken");
                localStorage.removeItem("userData");
                setCart([]);
                window.dispatchEvent(new Event("authStateChanged"));
            }
            return { success: false, error: err.response?.data?.message || err.message };
        }
    };

    const getCartTotal = () => {
        return cart.reduce((sum, item) => {
            const price = Number(item.price) || 0;
            const quantity = Number(item.quantity) || 1;
            return sum + (price * quantity);
        }, 0);
    };
    
    const cartCount = cart.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);

    // Helper function to get cart item by productId
    const getCartItem = (productId) => {
        return cart.find(item => item.productId === productId);
    };

    return (
        <CartContext.Provider
            value={{
                cart,
                loading,
                cartCount,
                addToCart,
                updateQuantity,
                removeFromCart,
                clearCart,
                getCartTotal,
                getCartItem, // New helper function
                refreshCart, // Expose refresh function if needed
            }}
        >
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const ctx = useContext(CartContext);
    if (!ctx) throw new Error('useCart must be inside CartProvider');
    return ctx;
};