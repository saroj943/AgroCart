import React, { createContext, useState, useContext, useEffect } from 'react';

const WishlistContext = createContext();

export const useWishlist = () => {
    const context = useContext(WishlistContext);
    if (!context) {
        throw new Error('useWishlist must be used within a WishlistProvider');
    }
    return context;
};

export const WishlistProvider = ({ children }) => {
    const [wishlistItems, setWishlistItems] = useState([]);
    const [wishlistCount, setWishlistCount] = useState(0);

    // Load wishlist from localStorage on initial load
    useEffect(() => {
        const storedWishlist = localStorage.getItem('wishlist');
        if (storedWishlist) {
            try {
                const items = JSON.parse(storedWishlist);
                setWishlistItems(items);
                setWishlistCount(items.length);
            } catch (e) {
                console.error('Error parsing wishlist:', e);
            }
        }
    }, []);

    // Add to wishlist
    const addToWishlist = (item) => {
        setWishlistItems(prev => {
            // Check if item already exists
            const exists = prev.some(i => i.id === item.id || i._id === item._id);
            if (!exists) {
                const newItems = [...prev, { ...item, addedAt: new Date().toISOString() }];
                localStorage.setItem('wishlist', JSON.stringify(newItems));
                setWishlistCount(newItems.length);
                return newItems;
            }
            return prev;
        });
    };

    // Remove from wishlist
    const removeFromWishlist = (itemId) => {
        setWishlistItems(prev => {
            const newItems = prev.filter(item => (item.id !== itemId && item._id !== itemId));
            localStorage.setItem('wishlist', JSON.stringify(newItems));
            setWishlistCount(newItems.length);
            return newItems;
        });
    };

    // Check if item is in wishlist
    const isInWishlist = (itemId) => {
        return wishlistItems.some(item => item.id === itemId || item._id === itemId);
    };

    // Clear wishlist
    const clearWishlist = () => {
        setWishlistItems([]);
        setWishlistCount(0);
        localStorage.removeItem('wishlist');
    };

    return (
        <WishlistContext.Provider value={{
            wishlistItems,
            wishlistCount,
            addToWishlist,
            removeFromWishlist,
            isInWishlist,
            clearWishlist
        }}>
            {children}
        </WishlistContext.Provider>
    );
};