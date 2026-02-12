import React from 'react';
import { useWishlist } from '../WishlistContext';
import { Link, useNavigate } from 'react-router-dom';
import { FaHeart, FaTrash, FaShoppingCart,FaArrowRight } from 'react-icons/fa';
import { useCart } from '../CartContext';
import Navbar from '../components/Navbar';

const WishlistPage = () => {
    const { wishlistItems, removeFromWishlist, clearWishlist } = useWishlist();
    const { addToCart } = useCart();
    const navigate = useNavigate();

    const handleAddToCart = (item) => {
        addToCart(item);

    };

    return (
        <>
        <Navbar/>
        <div className="min-h-screen bg-gradient-to-br from-emerald-950 to-emerald-900 pt-24 px-4 pb-12">
            <div className="container mx-auto max-w-6xl">

                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                    <h1 className="text-3xl md:text-4xl font-bold text-emerald-100 flex items-center">
                        <FaHeart className="mr-3 text-red-400" />
                        My Wishlist
                        {wishlistItems.length > 0 && (
                            <span className="ml-3 text-lg font-normal text-emerald-300">
                                ({wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'})
                            </span>
                        )}
                    </h1>
                    
                    {wishlistItems.length > 0 && (
                        <button
                            onClick={clearWishlist}
                            className="flex items-center px-5 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 rounded-xl transition-all duration-300 border border-red-500/30 hover:border-red-500/50"
                        >
                            <FaTrash className="mr-2" />
                            Clear All
                        </button>
                    )}
                </div>

                {/* Wishlist Items */}
                {wishlistItems.length === 0 ? (
                    <div className="bg-emerald-800/30 backdrop-blur-sm rounded-2xl p-12 text-center border border-emerald-700/50 shadow-2xl">
                        <div className="w-24 h-24 bg-emerald-700/30 rounded-full flex items-center justify-center mx-auto mb-6">
                            <FaHeart className="text-4xl text-emerald-400" />
                        </div>
                        <h2 className="text-2xl font-bold text-emerald-100 mb-3">Your wishlist is empty</h2>
                        <p className="text-emerald-300 mb-8 max-w-md mx-auto">
                            Save your favorite items here and they'll appear whenever you need them!
                        </p>
                        <Link
                            to="/items"
                            className="inline-block bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white px-8 py-3 rounded-full font-medium transition-all duration-300 hover:scale-105 shadow-lg shadow-emerald-900/30"
                        >
                            Browse Items
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {wishlistItems.map((item) => (
                            <div 
                                key={item.id || item._id} 
                                className="group bg-emerald-800/30 backdrop-blur-sm rounded-xl overflow-hidden border border-emerald-700/50 hover:border-emerald-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-emerald-900/30 hover:-translate-y-1"
                            >
                                {/* Image Container */}
                                <Link to={`/product/${item.id || item._id}`} className="block">
                                    <div className="h-48 bg-gradient-to-br from-emerald-900 to-emerald-800 flex items-center justify-center p-4 relative overflow-hidden">
                                        <div className="absolute inset-0 bg-gradient-to-t from-emerald-900/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                        {item.image ? (
                                            <img 
                                                src={item.image} 
                                                alt={item.name}
                                                className="max-h-full max-w-full object-contain transform group-hover:scale-110 transition-transform duration-500"
                                            />
                                        ) : (
                                            <div className="text-emerald-400 text-6xl">
                                                <FaHeart />
                                            </div>
                                        )}
                                    </div>
                                </Link>

                                {/* Content */}
                                <div className="p-5">
                                    <Link to={`/product/${item.id || item._id}`} className="block group-hover:text-emerald-300">
                                        <h3 className="text-emerald-100 font-semibold mb-2 truncate hover:text-emerald-300 transition-colors">
                                            {item.name || 'Product Name'}
                                        </h3>
                                    </Link>
                                    
                                    <p className="text-emerald-400 text-xs mb-2">
                                        {item.category || 'Uncategorized'}
                                    </p>
                                    
                                    <div className="flex justify-between items-center mb-4">
                                        <span className="text-white font-bold text-xl">
                                            ₹{item.price?.toLocaleString() || '0'}
                                        </span>
                                        {item.originalPrice && (
                                            <span className="text-emerald-500 text-sm line-through">
                                                ₹{item.originalPrice.toLocaleString()}
                                            </span>
                                        )}
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex space-x-2">
                                        <button
                                            onClick={() => handleAddToCart(item)}
                                            className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-black font-medium py-2.5 rounded-lg flex items-center justify-center transition-all duration-300 group/btn"
                                        >
                                            <FaShoppingCart className="mr-2 group-hover/btn:scale-110 transition-transform" />
                                            Add to Cart
                                        </button>
                                        
                                        <button
                                            onClick={() => removeFromWishlist(item.id || item._id)}
                                            className="p-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 rounded-lg transition-all duration-300 border border-red-500/30 hover:border-red-500/50"
                                            title="Remove from wishlist"
                                        >
                                            <FaTrash className="group-hover:scale-110 transition-transform" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Continue Shopping Button */}
                {wishlistItems.length > 0 && (
                    <div className="mt-12 text-center">
                        <Link
                            to="/items"
                            className="inline-flex items-center text-emerald-300 hover:text-emerald-100 transition-colors group"
                        >
                            <span className="mr-2">Continue Shopping</span>
                            <FaArrowRight className="group-hover:translate-x-1 transition-transform" />
                        </Link>
                    </div>
                )}
            </div>
        </div>
    </>
    );
};

export default WishlistPage;