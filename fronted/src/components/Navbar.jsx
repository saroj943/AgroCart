import React, { useEffect, useRef, useState } from 'react';
import { navbarStyles } from '../assets/dummyStyles';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import logo from '../assets/logo.png';
import { 
  FiUser, FiX, FiMenu, FiLogOut, FiMail, FiPhone, FiMapPin, 
  FiCalendar, FiUserCheck, FiEdit2, FiSave, FiXCircle, FiCamera,
  FiCheck, FiAlertCircle, FiTrash2, FiHeart 
} from 'react-icons/fi';
import { FaOpencart, FaHeart } from 'react-icons/fa'; 
import { useCart } from '../CartContext';
import { useWishlist } from '../WishlistContext';
import { navItems } from '../assets/Dummy'; 

const Navbar = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { cartCount } = useCart();
    const { wishlistCount } = useWishlist(); // Add wishlist count

    const [scrolled, setScrolled] = useState(false);
    const [activeTab, setActiveTab] = useState(location.pathname);
    const [isOpen, setIsOpen] = useState(false);
    const [cartBounce, setCartBounce] = useState(false);
    const [wishlistBounce, setWishlistBounce] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);
    const [saveError, setSaveError] = useState('');
    const prevCartCountRef = useRef(cartCount);
    const prevWishlistCountRef = useRef(wishlistCount);

    const [isLoggedIn, setIsLoggedIn] = useState(Boolean(localStorage.getItem('authToken')));
    const [userData, setUserData] = useState(null);
    const [editedData, setEditedData] = useState({});
    const [profileImage, setProfileImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);

    const mobileMenuRef = useRef(null);
    const profileRef = useRef(null);
    const fileInputRef = useRef(null);

    // Load user data from localStorage
    useEffect(() => {
        if (isLoggedIn) {
            const storedUserData = localStorage.getItem('userData');
            if (storedUserData) {
                try {
                    const parsedData = JSON.parse(storedUserData);
                    setUserData(parsedData);
                    setEditedData(parsedData);
                    
                    // Load profile image from localStorage
                    const storedImage = localStorage.getItem(`profileImage_${parsedData.id || parsedData._id || parsedData.email}`);
                    if (storedImage) {
                        setProfileImage(storedImage);
                        setImagePreview(storedImage);
                    }
                } catch (e) {
                    console.error('Error parsing user data:', e);
                }
            }
        }
    }, [isLoggedIn]);

    useEffect(() => {
        setActiveTab(location.pathname);
        setIsOpen(false);
        setIsProfileOpen(false);
        setIsEditing(false);
    }, [location]);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Cart bounce animation
    useEffect(() => {
        if (cartCount > prevCartCountRef.current) {
            setCartBounce(true);
            const timer = setTimeout(() => setCartBounce(false), 3000);
            return () => clearTimeout(timer);
        }
        prevCartCountRef.current = cartCount;
    }, [cartCount]);

    // Wishlist bounce animation
    useEffect(() => {
        if (wishlistCount > prevWishlistCountRef.current) {
            setWishlistBounce(true);
            const timer = setTimeout(() => setWishlistBounce(false), 3000);
            return () => clearTimeout(timer);
        }
        prevWishlistCountRef.current = wishlistCount;
    }, [wishlistCount]);

    useEffect(() => {
        const handler = () => {
            const isLoggedInNow = Boolean(localStorage.getItem('authToken'));
            setIsLoggedIn(isLoggedInNow);
            if (isLoggedInNow) {
                const storedUserData = localStorage.getItem('userData');
                if (storedUserData) {
                    try {
                        const parsedData = JSON.parse(storedUserData);
                        setUserData(parsedData);
                        setEditedData(parsedData);
                        
                        // Load profile image
                        const storedImage = localStorage.getItem(`profileImage_${parsedData.id || parsedData._id || parsedData.email}`);
                        if (storedImage) {
                            setProfileImage(storedImage);
                            setImagePreview(storedImage);
                        }
                    } catch (e) {
                        console.error('Error parsing user data:', e);
                    }
                }
            } else {
                setUserData(null);
                setEditedData({});
                setProfileImage(null);
                setImagePreview(null);
                setIsProfileOpen(false);
                setIsEditing(false);
            }
        };
        window.addEventListener('authStateChanged', handler);
        return () => window.removeEventListener('authStateChanged', handler);
    }, []);

    // Close profile popup when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (profileRef.current && !profileRef.current.contains(event.target)) {
                setIsProfileOpen(false);
                setIsEditing(false);
                setSaveSuccess(false);
                setSaveError('');
                // Reset edited data when closing
                if (userData) {
                    setEditedData(userData);
                    setImagePreview(profileImage);
                }
            }
            if (isOpen && mobileMenuRef.current && !mobileMenuRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen, userData, profileImage]);

    const handleLogout = () => {
        localStorage.removeItem('authToken');
        localStorage.removeItem('userData');
        window.dispatchEvent(new Event('authStateChanged'));
        setIsProfileOpen(false);
        setIsEditing(false);
        navigate('/');
    };

    // Handle image upload
    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Check file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                setSaveError('Image size should be less than 5MB');
                return;
            }
            
            // Check file type
            if (!file.type.startsWith('image/')) {
                setSaveError('Please upload an image file');
                return;
            }

            const reader = new FileReader();
            reader.onloadend = () => {
                const imageData = reader.result;
                setImagePreview(imageData);
                setEditedData(prev => ({ ...prev, profileImage: imageData }));
                // Clear any previous error
                setSaveError('');
            };
            reader.readAsDataURL(file);
        }
    };

    // Trigger file input click
    const triggerFileInput = () => {
        fileInputRef.current?.click();
    };

    // Remove profile image
    const removeProfileImage = (e) => {
        e.stopPropagation();
        setImagePreview(null);
        setProfileImage(null);
        
        setEditedData(prev => {
            const newData = { ...prev };
            delete newData.profileImage;
            return newData;
        });
        
        if (userData) {
            const userId = userData?.id || userData?._id || userData?.email;
            localStorage.removeItem(`profileImage_${userId}`);
        }
        
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 2000);
    };

    // Handle edit input changes
    const handleInputChange = (field, value) => {
        setEditedData(prev => ({
            ...prev,
            [field]: value
        }));
        setSaveError('');
        setSaveSuccess(false);
    };

    // Save edited profile
    const saveProfile = async () => {
        setIsSaving(true);
        setSaveError('');
        
        try {
            // Validate required fields
            if (!editedData.name?.trim()) {
                throw new Error('Name is required');
            }
            if (!editedData.email?.trim()) {
                throw new Error('Email is required');
            }
            if (!editedData.email.includes('@')) {
                throw new Error('Please enter a valid email');
            }

            // Validate phone if provided
            if (editedData.phone && !/^[\d\s\-+()]{10,}$/.test(editedData.phone.replace(/\s/g, ''))) {
                throw new Error('Please enter a valid phone number');
            }

            // Prepare updated user data
            const updatedUserData = {
                ...userData,
                ...editedData,
                updatedAt: new Date().toISOString()
            };

            // Save to localStorage
            localStorage.setItem('userData', JSON.stringify(updatedUserData));
            
            // Save profile image if changed
            const userId = userData?.id || userData?._id || userData?.email;
            if (imagePreview) {
                localStorage.setItem(`profileImage_${userId}`, imagePreview);
                setProfileImage(imagePreview);
            } else {
                localStorage.removeItem(`profileImage_${userId}`);
                setProfileImage(null);
            }

            // Update state
            setUserData(updatedUserData);
            setEditedData(updatedUserData);
            
            setSaveSuccess(true);
            setTimeout(() => setSaveSuccess(false), 3000);
            
            setIsEditing(false);
            
            window.dispatchEvent(new Event('profileUpdated'));
            
        } catch (error) {
            setSaveError(error.message);
        } finally {
            setIsSaving(false);
        }
    };

    // Cancel editing
    const cancelEdit = () => {
        setEditedData(userData);
        setImagePreview(profileImage);
        setIsEditing(false);
        setSaveError('');
        setSaveSuccess(false);
    };

    // Get user initials for avatar
    const getUserInitials = () => {
        if (userData?.name) {
            return userData.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
        }
        if (userData?.email) {
            return userData.email.charAt(0).toUpperCase();
        }
        return 'U';
    };

    // Get user display name
    const getUserDisplayName = () => {
        if (userData?.name) {
            return userData.name.split(' ')[0];
        }
        if (userData?.email) {
            return userData.email.split('@')[0];
        }
        return 'User';
    };

    // Toggle profile popup
    const toggleProfile = (e) => {
        e.stopPropagation();
        if (!isProfileOpen) {
            setEditedData(userData);
            setImagePreview(profileImage);
            setIsEditing(false);
            setSaveError('');
            setSaveSuccess(false);
        }
        setIsProfileOpen(!isProfileOpen);
    };

    // Format date if available
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        } catch (e) {
            return 'N/A';
        }
    };

    return (
        <nav className={`${navbarStyles.nav} ${scrolled ? navbarStyles.scrolledNav : navbarStyles.unscrolledNav}`}>
            <div className={navbarStyles.borderGradient} />
            <div className={navbarStyles.particlesContainer}>
                <div className={`${navbarStyles.particle} w-24 h-24 bg-emerald-500/5 -top-12 left-1/4 ${navbarStyles.floatAnimation}`} />
                <div className={`${navbarStyles.particle} w-32 h-32 bg-green-500/5 -bottom-16 left-2/3 ${navbarStyles.floatSlowAnimation}`} />
                <div className={`${navbarStyles.particle} w-16 h-16 bg-teal-500/5 -top-8 left-3/4 ${navbarStyles.floatSlowerAnimation}`} />
            </div>

            <div className={navbarStyles.container}>
                <div className={navbarStyles.innerContainer}>
                    <Link to='/' className={navbarStyles.logoLink}>
                        <img
                            src={logo}
                            alt="AgroCart logo"
                            className={`${navbarStyles.logoImage} ${scrolled ? 'h-14 w-14' : 'h-18 w-18'}`}
                        />
                        <span className={navbarStyles.logoText}>AgroCart</span>
                    </Link>

                    <div className={navbarStyles.desktopNav}>
                        {navItems.map(item => (
                            <Link
                                key={item.name}
                                to={item.path}
                                className={`${navbarStyles.navItem} ${activeTab === item.path ? navbarStyles.activeNavItem : navbarStyles.inactiveNavItem}`}
                            >
                                <div className='flex items-center'>
                                    <span className={`${navbarStyles.navIcon} ${activeTab === item.path ? navbarStyles.activeNavIcon : navbarStyles.inactiveNavIcon}`}>
                                        {item.icon}
                                    </span>
                                    <span>{item.name}</span>
                                </div>
                                <div className={`${navbarStyles.navIndicator} ${activeTab === item.path ? navbarStyles.activeIndicator : navbarStyles.inactiveIndicator}`} />
                            </Link>
                        ))}
                    </div>

                    <div className={navbarStyles.iconsContainer}>
                        {isLoggedIn ? (
                            <div className="relative" ref={profileRef}>
                                {/* User Avatar Button */}
                                <button 
                                    onClick={toggleProfile}
                                    className="hidden lg:flex items-center space-x-2 p-1.5 pr-3 rounded-full hover:bg-slate-700/50 transition-all duration-300 group"
                                    aria-label="User profile"
                                >
                                    {profileImage || imagePreview ? (
                                        <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-emerald-500 group-hover:scale-110 transition-transform">
                                            <img 
                                                src={imagePreview || profileImage} 
                                                alt={getUserDisplayName()}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                    ) : (
                                        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-emerald-500 to-green-500 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                                            <span className="text-white font-bold text-sm">
                                                {getUserInitials()}
                                            </span>
                                        </div>
                                    )}
                                    <span className="text-white text-sm font-medium max-w-[80px] truncate">
                                        {getUserDisplayName()}
                                    </span>
                                    <svg 
                                        className={`w-4 h-4 text-emerald-300 transition-transform duration-300 ${isProfileOpen ? 'rotate-180' : ''}`} 
                                        fill="none" 
                                        stroke="currentColor" 
                                        viewBox="0 0 24 24"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>

                                {/* Profile Popup - Shows User Data with Edit Options */}
                                {isProfileOpen && (
                                    <div className="absolute right-0 mt-2 w-96 bg-gradient-to-br from-gray-900 to-slate-900 rounded-2xl shadow-2xl border border-emerald-700/30 overflow-hidden z-50 backdrop-blur-xl">
                                        {/* Success Message */}
                                        {saveSuccess && (
                                            <div className="absolute top-0 left-0 right-0 bg-green-500 text-white px-4 py-2 flex items-center justify-center space-x-2 text-sm z-10">
                                                <FiCheck className="w-4 h-4" />
                                                <span>Profile updated successfully!</span>
                                            </div>
                                        )}

                                        {/* Error Message */}
                                        {saveError && (
                                            <div className="absolute top-0 left-0 right-0 bg-red-500 text-white px-4 py-2 flex items-center justify-center space-x-2 text-sm z-10">
                                                <FiAlertCircle className="w-4 h-4" />
                                                <span>{saveError}</span>
                                            </div>
                                        )}

                                        {/* Header with Gradient and Edit Toggle */}
                                        <div className={`bg-gradient-to-r from-emerald-600 to-green-600 px-6 py-4 ${saveSuccess || saveError ? 'pt-12' : ''}`}>
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center space-x-4">
                                                    {/* Profile Image with Action Buttons on Left Side */}
                                                    <div className="relative flex items-center">
                                                        {/* Image Display */}
                                                        {imagePreview || profileImage ? (
                                                            <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-white/50">
                                                                <img 
                                                                    src={imagePreview || profileImage} 
                                                                    alt={getUserDisplayName()}
                                                                    className="w-full h-full object-cover"
                                                                />
                                                            </div>
                                                        ) : (
                                                            <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur flex items-center justify-center border-2 border-white/50">
                                                                <span className="text-white font-bold text-2xl">
                                                                    {getUserInitials()}
                                                                </span>
                                                            </div>
                                                        )}
                                                        
                                                        {/* Action Buttons on LEFT SIDE */}
                                                        {isEditing && (
                                                            <div className="absolute -left-2 flex flex-col space-y-2">
                                                                {/* Camera/Upload Button */}
                                                                <button 
                                                                    onClick={triggerFileInput}
                                                                    className="w-8 h-8 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white flex items-center justify-center shadow-lg transition-all hover:scale-110"
                                                                    title="Upload photo"
                                                                >
                                                                    <FiCamera className="w-4 h-4" />
                                                                </button>
                                                                
                                                                {/* Remove/Cancel Image Button */}
                                                                {(imagePreview || profileImage) && (
                                                                    <button 
                                                                        onClick={removeProfileImage}
                                                                        className="w-8 h-8 rounded-full bg-red-500 hover:bg-red-400 text-white flex items-center justify-center shadow-lg transition-all hover:scale-110"
                                                                        title="Remove photo"
                                                                    >
                                                                        <FiTrash2 className="w-4 h-4" />
                                                                    </button>
                                                                )}
                                                            </div>
                                                        )}
                                                        
                                                        {/* Hidden File Input */}
                                                        <input 
                                                            type="file"
                                                            ref={fileInputRef}
                                                            onChange={handleImageUpload}
                                                            accept="image/*"
                                                            className="hidden"
                                                        />
                                                    </div>
                                                    
                                                    <div className="flex-1 ml-12">
                                                        {isEditing ? (
                                                            <input
                                                                type="text"
                                                                value={editedData?.name || ''}
                                                                onChange={(e) => handleInputChange('name', e.target.value)}
                                                                className="bg-white/20 backdrop-blur text-white font-bold text-lg rounded-lg px-3 py-1 w-full border border-white/30 focus:outline-none focus:border-white/60"
                                                                placeholder="Your Name"
                                                            />
                                                        ) : (
                                                            <h3 className="text-white font-bold text-lg truncate">
                                                                {userData?.name || getUserDisplayName()}
                                                            </h3>
                                                        )}
                                                        <p className="text-emerald-100 text-sm opacity-90">
                                                            Member
                                                        </p>
                                                    </div>
                                                </div>
                                                
                                                {/* Edit/Save/Cancel Buttons */}
                                                {!isEditing ? (
                                                    <button 
                                                        onClick={() => setIsEditing(true)}
                                                        className="p-2 rounded-full hover:bg-white/20 transition-colors"
                                                        title="Edit profile"
                                                    >
                                                        <FiEdit2 className="w-5 h-5 text-white" />
                                                    </button>
                                                ) : (
                                                    <div className="flex space-x-2">
                                                        <button 
                                                            onClick={saveProfile}
                                                            disabled={isSaving}
                                                            className="p-2 rounded-full hover:bg-green-500/30 transition-colors disabled:opacity-50"
                                                            title="Save changes"
                                                        >
                                                            <FiSave className={`w-5 h-5 text-white ${isSaving ? 'animate-spin' : ''}`} />
                                                        </button>
                                                        <button 
                                                            onClick={cancelEdit}
                                                            className="p-2 rounded-full hover:bg-red-500/30 transition-colors"
                                                            title="Cancel"
                                                        >
                                                            <FiXCircle className="w-5 h-5 text-white" />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* User Details */}
                                        <div className="p-6 space-y-4">
                                            {/* Email */}
                                            <div className="flex items-start space-x-3">
                                                <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                                                    <FiMail className="w-4 h-4 text-emerald-400" />
                                                </div>
                                                <div className="flex-1">
                                                    <p className="text-xs text-emerald-400 font-medium">Email Address</p>
                                                    {isEditing ? (
                                                        <input
                                                            type="email"
                                                            value={editedData?.email || ''}
                                                            onChange={(e) => handleInputChange('email', e.target.value)}
                                                            className="w-full bg-gray-800 text-white text-sm rounded-lg px-3 py-2 border border-gray-700 focus:outline-none focus:border-emerald-500"
                                                            placeholder="your@email.com"
                                                        />
                                                    ) : (
                                                        <p className="text-white text-sm break-all">
                                                            {userData?.email || 'Not provided'}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Phone Number */}
                                            <div className="flex items-start space-x-3">
                                                <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                                                    <FiPhone className="w-4 h-4 text-emerald-400" />
                                                </div>
                                                <div className="flex-1">
                                                    <p className="text-xs text-emerald-400 font-medium">Phone Number</p>
                                                    {isEditing ? (
                                                        <input
                                                            type="tel"
                                                            value={editedData?.phone || editedData?.mobile || ''}
                                                            onChange={(e) => handleInputChange('phone', e.target.value)}
                                                            className="w-full bg-gray-800 text-white text-sm rounded-lg px-3 py-2 border border-gray-700 focus:outline-none focus:border-emerald-500"
                                                            placeholder="+1 (555) 000-0000"
                                                        />
                                                    ) : (
                                                        <p className="text-white text-sm">
                                                            {userData?.phone || userData?.mobile || 'Not provided'}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Address */}
                                            <div className="flex items-start space-x-3">
                                                <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                                                    <FiMapPin className="w-4 h-4 text-emerald-400" />
                                                </div>
                                                <div className="flex-1">
                                                    <p className="text-xs text-emerald-400 font-medium">Address</p>
                                                    {isEditing ? (
                                                        <textarea
                                                            value={editedData?.address || ''}
                                                            onChange={(e) => handleInputChange('address', e.target.value)}
                                                            className="w-full bg-gray-800 text-white text-sm rounded-lg px-3 py-2 border border-gray-700 focus:outline-none focus:border-emerald-500 resize-none"
                                                            placeholder="Your address"
                                                            rows="2"
                                                        />
                                                    ) : (
                                                        <p className="text-white text-sm">
                                                            {userData?.address || 'Not provided'}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Member Since */}
                                            {userData?.createdAt && (
                                                <div className="flex items-start space-x-3">
                                                    <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                                                        <FiCalendar className="w-4 h-4 text-emerald-400" />
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="text-xs text-emerald-400 font-medium">Member Since</p>
                                                        <p className="text-white text-sm">
                                                            {formatDate(userData.createdAt)}
                                                        </p>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Additional Editable Fields */}
                                            {isEditing && (
                                                <div className="pt-2">
                                                    <p className="text-xs text-emerald-400 font-medium mb-2">Additional Information</p>
                                                    <div className="space-y-3">
                                                        <input
                                                            type="text"
                                                            value={editedData?.city || ''}
                                                            onChange={(e) => handleInputChange('city', e.target.value)}
                                                            className="w-full bg-gray-800 text-white text-sm rounded-lg px-3 py-2 border border-gray-700 focus:outline-none focus:border-emerald-500"
                                                            placeholder="City"
                                                        />
                                                        <input
                                                            type="text"
                                                            value={editedData?.state || ''}
                                                            onChange={(e) => handleInputChange('state', e.target.value)}
                                                            className="w-full bg-gray-800 text-white text-sm rounded-lg px-3 py-2 border border-gray-700 focus:outline-none focus:border-emerald-500"
                                                            placeholder="State"
                                                        />
                                                        <input
                                                            type="text"
                                                            value={editedData?.zipCode || editedData?.postalCode || ''}
                                                            onChange={(e) => handleInputChange('zipCode', e.target.value)}
                                                            className="w-full bg-gray-800 text-white text-sm rounded-lg px-3 py-2 border border-gray-700 focus:outline-none focus:border-emerald-500"
                                                            placeholder="Zip/Postal Code"
                                                        />
                                                        <input
                                                            type="text"
                                                            value={editedData?.country || ''}
                                                            onChange={(e) => handleInputChange('country', e.target.value)}
                                                            className="w-full bg-gray-800 text-white text-sm rounded-lg px-3 py-2 border border-gray-700 focus:outline-none focus:border-emerald-500"
                                                            placeholder="Country"
                                                        />
                                                    </div>
                                                </div>
                                            )}

                                            {/* Display Additional Fields in View Mode */}
                                            {!isEditing && (
                                                <>
                                                    {userData?.city && (
                                                        <div className="flex items-start space-x-3">
                                                            <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                                                                <FiMapPin className="w-4 h-4 text-emerald-400" />
                                                            </div>
                                                            <div className="flex-1">
                                                                <p className="text-xs text-emerald-400 font-medium">City</p>
                                                                <p className="text-white text-sm">{userData.city}</p>
                                                            </div>
                                                        </div>
                                                    )}
                                                    {userData?.state && (
                                                        <div className="flex items-start space-x-3">
                                                            <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                                                                <FiMapPin className="w-4 h-4 text-emerald-400" />
                                                            </div>
                                                            <div className="flex-1">
                                                                <p className="text-xs text-emerald-400 font-medium">State</p>
                                                                <p className="text-white text-sm">{userData.state}</p>
                                                            </div>
                                                        </div>
                                                    )}
                                                </>
                                            )}
                                        </div>

                                        {/* Logout Button */}
                                        <div className="border-t border-emerald-700/30 p-4">
                                            <button 
                                                onClick={handleLogout}
                                                className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 rounded-xl transition-all duration-200 group"
                                            >
                                                <FiLogOut className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                                <span className="font-medium">Logout</span>
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <Link to='/login' className={`${navbarStyles.loginLink} hidden lg:flex items-center mr-2`}>
                                <FiUser className={navbarStyles.loginIcon} />
                                <span className='ml-1 text-white'>Login</span>
                            </Link>
                        )}

                        {/* WISHLIST BUTTON - Added to the right of cart */}
                        <Link to='/wishlist' className={navbarStyles.cartLink}>
                            <FaHeart className={`${navbarStyles.cartIcon} text-red-400 hover:text-red-300 ${wishlistBounce ? 'animate-bounce' : ''}`} />
                            {wishlistCount > 0 && (
                                <span className={`${navbarStyles.cartBadge} bg-red-500`}>{wishlistCount}</span>
                            )}
                        </Link>

                        {/* CART BUTTON */}
                        <Link to='/cart' className={navbarStyles.cartLink}>
                            <FaOpencart className={`${navbarStyles.cartIcon} ${cartBounce ? 'animate-bounce' : ''}`} />
                            {cartCount > 0 && (
                                <span className={navbarStyles.cartBadge}>{cartCount}</span>
                            )}
                        </Link>

                        <button onClick={() => setIsOpen(!isOpen)} className={navbarStyles.hamburgerButton} aria-label={isOpen ? 'Close menu' : 'Open menu'}>
                            {isOpen ? <FiX className='h-6 w-6 text-white' /> : <FiMenu className='h-6 w-6 text-white' />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            <div className={`${navbarStyles.mobileOverlay} ${isOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'}`}
                onClick={() => setIsOpen(false)}>
                <div className={`${navbarStyles.mobilePanel} bg-gradient-to-b from-gray-900 to-slate-900 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
                    onClick={(e) => e.stopPropagation()}
                    ref={mobileMenuRef}>
                    <div className={navbarStyles.mobileHeader}>
                        <div className={navbarStyles.mobileLogo}>
                            <img src={logo} alt="Logo" className={navbarStyles.mobileLogoImage} />
                            <span className={navbarStyles.mobileLogoText}>AgroCart</span>
                        </div>
                        <button onClick={() => setIsOpen(false)} className={navbarStyles.closeButton} aria-label='Close menu'>
                            <FiX className='h-6 w-6 text-white' />
                        </button>
                    </div>

                    <div className={navbarStyles.mobileItemsContainer}>
                        {/* Mobile User Profile Card */}
                        {isLoggedIn && userData && (
                            <div className="bg-gradient-to-r from-emerald-900/50 to-green-900/50 rounded-xl p-4 mb-4 border border-emerald-700/30">
                                <div className="flex items-center space-x-3 mb-3">
                                    {profileImage || imagePreview ? (
                                        <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-emerald-500">
                                            <img 
                                                src={imagePreview || profileImage} 
                                                alt={getUserDisplayName()}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                    ) : (
                                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center">
                                            <span className="text-white font-bold text-lg">
                                                {getUserInitials()}
                                            </span>
                                        </div>
                                    )}
                                    <div className="flex-1">
                                        <p className="text-white font-semibold">
                                            {userData?.name || getUserDisplayName()}
                                        </p>
                                        <p className="text-emerald-300 text-xs truncate">
                                            {userData?.email || 'User Account'}
                                        </p>
                                    </div>
                                </div>
                                
                                {/* Quick user info for mobile */}
                                <div className="border-t border-emerald-700/30 pt-3 mt-1">
                                    {userData?.phone && (
                                        <p className="text-emerald-200 text-xs flex items-center">
                                            <FiPhone className="mr-2 text-emerald-400" />
                                            {userData.phone}
                                        </p>
                                    )}
                                    {userData?.address && (
                                        <p className="text-emerald-200 text-xs flex items-center mt-2">
                                            <FiMapPin className="mr-2 text-emerald-400" />
                                            <span className="truncate">{userData.address}</span>
                                        </p>
                                    )}
                                </div>
                            </div>
                        )}

                        {navItems.map((item, idx) => (
                            <Link key={item.name} to={item.path} className={navbarStyles.mobileItem}
                                style={{
                                    transitionDelay: isOpen ? `${idx * 100}ms` : '0ms',
                                    opacity: isOpen ? 1 : 0,
                                    transform: `translateX(${isOpen ? 0 : '20px'})`,
                                }}
                                onClick={() => setIsOpen(false)}>
                                <span className={navbarStyles.mobileItemIcon}>{item.icon}</span>
                                <span className={navbarStyles.mobileItemText}>{item.name}</span>
                            </Link>
                        ))}
                        
                        <div className={navbarStyles.mobileButtons}>
                            {isLoggedIn ? (
                                <>
                                    <button 
                                        onClick={() => {
                                            setIsProfileOpen(true);
                                            setIsOpen(false);
                                        }}
                                        className="col-span-1 flex items-center justify-center p-3 bg-emerald-800/50 text-white rounded-xl hover:bg-emerald-700 transition-all duration-300"
                                    >
                                        <FiUserCheck className="mr-2" />
                                        Profile
                                    </button>
                                    <button 
                                        onClick={() => {
                                            handleLogout();
                                            setIsOpen(false);
                                        }}
                                        className="col-span-1 flex items-center justify-center p-3 bg-red-600/20 text-red-300 rounded-xl hover:bg-red-600/30 transition-all duration-300"
                                    >
                                        <FiLogOut className="mr-2" />
                                        Logout
                                    </button>
                                </>
                            ) : (
                                <Link to='/login' className={navbarStyles.loginButton} onClick={() => setIsOpen(false)}>
                                    <FiUser className={navbarStyles.loginButtonIcon} />
                                    Login
                                </Link>
                            )}
                        </div>

                        {/* Mobile Wishlist Link */}
                        <div className="mt-4 pt-4 border-t border-emerald-700/30">
                            <Link 
                                to='/wishlist' 
                                className="flex items-center justify-center p-3 bg-red-500/20 text-red-300 rounded-xl hover:bg-red-500/30 transition-all duration-300"
                                onClick={() => setIsOpen(false)}
                            >
                                <FaHeart className="mr-2" />
                                Wishlist
                                {wishlistCount > 0 && (
                                    <span className="ml-2 px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                                        {wishlistCount}
                                    </span>
                                )}
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            <style>{navbarStyles.customCSS}</style>
        </nav>
    );
};

export default Navbar;