import React, { useRef, useState } from 'react'
import { addItemPageStyles as styles } from '../assets/adminStyles.js'
import axios from 'axios'
import { FiX, FiUpload, FiSave, FiPercent, FiCheck, FiAlertCircle, FiPackage } from 'react-icons/fi'

const initialFormState = {
    name: '',
    description: '',
    category: '',
    oldPrice: '',
    price: '',
    stock: '10',
    minStockLevel: '5',
    image: null,
    preview: '',
};

const categories = [
    'Equipment',
    'Tools',
    'Irrigation',
    'Plants',
    'Seeds',
    'Fruits',
    'Vegetables',
    'Spices',
    'Herbs',
    'Mushrooms',
    'Medicinal',
    'Beverages',
    'Fertilizers',
    'Pesticides',
    'Grains',
    'Packaging',
    'Storage',
    'BioProducts',
    'Protective Gear',
    'Dairy'
];

const AddItemPage = () => {
    const [formData, setFormData] = useState(initialFormState)
    const [showOldPrice, setShowOldPrice] = useState(false)
    const [notification, setNotification] = useState(null)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const fileInputRef = useRef();

    // Calculate discount percentage when both prices are entered
    const calculateDiscount = () => {
        if (!formData.oldPrice || !formData.price) return 0;
        
        const oldPriceNum = parseFloat(formData.oldPrice);
        const priceNum = parseFloat(formData.price);
        
        if (oldPriceNum <= 0 || priceNum <= 0) return 0;
        if (oldPriceNum <= priceNum) return 0; // No discount if old price is lower
        
        const discount = ((oldPriceNum - priceNum) / oldPriceNum) * 100;
        return Math.round(discount);
    }

    // Show notification function
    const showNotification = (message, type = 'success') => {
        setNotification({ message, type });
        
        // Auto-hide notification after 4 seconds
        setTimeout(() => {
            setNotification(null);
        }, 4000);
    }

    const handleChange = (e) => {
        const { name, value } = e.target;
        
        // If it's a number field, allow only numbers
        if (name === 'oldPrice' || name === 'price' || name === 'stock' || name === 'minStockLevel') {
            // Allow only numbers
            if (value === '' || /^\d*\.?\d*$/.test(value)) {
                setFormData((f) => ({ ...f, [name]: value }));
            }
        } else {
            setFormData((f) => ({ ...f, [name]: value }));
        }
    }

    // Toggle old price field visibility
    const toggleOldPrice = () => {
        if (showOldPrice) {
            // If hiding old price, clear the field
            setFormData((f) => ({ ...f, oldPrice: '' }));
        }
        setShowOldPrice(!showOldPrice);
    }

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        // Check file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            showNotification('File size too large. Maximum size is 5MB.', 'error');
            return;
        }
        
        setFormData((f) => ({ ...f, image: file, preview: URL.createObjectURL(file) }));
    }

    const removeImage = async () => {
        setFormData((f) => ({ ...f, image: null, preview: '' }))
        fileInputRef.current.value = '';
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validation
        if (!formData.name.trim()) {
            showNotification('Product name is required', 'error');
            return;
        }
        
        if (!formData.category) {
            showNotification('Please select a category', 'error');
            return;
        }
        
        if (!formData.price) {
            showNotification('Selling price is required', 'error');
            return;
        }
        
        const priceNum = parseFloat(formData.price);
        if (priceNum <= 0) {
            showNotification('Selling price must be greater than 0', 'error');
            return;
        }
        
        // Validate stock
        const stockNum = parseInt(formData.stock);
        if (stockNum < 0) {
            showNotification('Stock quantity cannot be negative', 'error');
            return;
        }
        
        const minStockNum = parseInt(formData.minStockLevel);
        if (minStockNum < 0) {
            showNotification('Minimum stock level cannot be negative', 'error');
            return;
        }
        
        if (minStockNum > stockNum) {
            showNotification('Minimum stock level cannot be greater than initial stock', 'error');
            return;
        }
        
        // If old price is provided, validate it
        if (formData.oldPrice) {
            const oldPriceNum = parseFloat(formData.oldPrice);
            if (oldPriceNum <= 0) {
                showNotification('Original price must be greater than 0', 'error');
                return;
            }
            if (oldPriceNum <= priceNum) {
                showNotification('Original price must be greater than selling price for discount', 'error');
                return;
            }
        }

        setIsSubmitting(true);
        
        try {
            const body = new FormData();
            body.append('name', formData.name);
            body.append('description', formData.description);
            body.append('category', formData.category);
            
            // Only send oldPrice if it's provided and valid
            if (formData.oldPrice && parseFloat(formData.oldPrice) > parseFloat(formData.price)) {
                body.append('oldPrice', formData.oldPrice);
            } else {
                body.append('oldPrice', formData.price); // Same as selling price
            }
            
            body.append('price', formData.price);
            body.append('stock', formData.stock);
            body.append('minStockLevel', formData.minStockLevel);
            
            if (formData.image) {
                body.append('image', formData.image);
            }

            const res = await axios.post('http://localhost:4000/api/items', body, {
                headers: {'Content-Type': 'multipart/form-data'},
            });
            
            console.log('Created', res.data);
            
            // Show success notification
            showNotification(
                `"${formData.name}" has been added successfully! Stock: ${formData.stock} units`, 
                'success'
            );
            
            // RESET FORM
            setFormData(initialFormState);
            setShowOldPrice(false);
            fileInputRef.current.value = '';
            
        } catch (error) {
            console.error('Error adding product:', error);
            
            let errorMessage = 'Upload failed. Please try again.';
            if (error.response) {
                errorMessage = error.response.data.message || error.response.data.error || errorMessage;
            } else if (error.request) {
                errorMessage = 'No response from server. Please check your connection.';
            }
            
            showNotification(errorMessage, 'error');
        } finally {
            setIsSubmitting(false);
        }
    }

    const { name, description, category, oldPrice, price, stock, minStockLevel, preview } = formData;
    const discount = calculateDiscount();
    const stockNum = parseInt(stock);
    const minStockNum = parseInt(minStockLevel);

    return (
        <>
            {/* Notification Container */}
            {notification && (
                <div className="fixed top-4 right-4 z-50 max-w-md animate-slide-in">
                    <div className={`rounded-lg shadow-lg p-4 flex items-center justify-between ${
                        notification.type === 'success' 
                            ? 'bg-emerald-50 border border-emerald-200 text-emerald-800' 
                            : 'bg-red-50 border border-red-200 text-red-800'
                    }`}>
                        <div className="flex items-center">
                            {notification.type === 'success' ? (
                                <FiCheck className="mr-3 text-emerald-600 text-xl" />
                            ) : (
                                <FiAlertCircle className="mr-3 text-red-600 text-xl" />
                            )}
                            <div>
                                <p className="font-medium">{notification.message}</p>
                                {notification.type === 'success' && (
                                    <p className="text-sm opacity-80 mt-1">Product has been saved to the database.</p>
                                )}
                            </div>
                        </div>
                        <button 
                            onClick={() => setNotification(null)}
                            className={`ml-4 p-1 rounded-full hover:bg-opacity-20 ${
                                notification.type === 'success' 
                                    ? 'hover:bg-emerald-600 text-emerald-600' 
                                    : 'hover:bg-red-600 text-red-600'
                            }`}
                        >
                            <FiX size={20} />
                        </button>
                    </div>
                </div>
            )}

            <div className={styles.pageContainer}>
                <div className={styles.innerContainer}>
                    <div className="flex justify-between items-center mb-6">
                        <h1 className={styles.heading}>Add New Product</h1>
                        {isSubmitting && (
                            <div className="flex items-center text-emerald-600">
                                <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mr-2"></div>
                                <span className="text-sm">Saving product...</span>
                            </div>
                        )}
                    </div>

                    <form className={styles.form} onSubmit={handleSubmit}>
                        <div className={styles.gridContainer}>
                            <div>
                                <label className={styles.label}>Product Name*</label>
                                <input 
                                    type="text" 
                                    name='name' 
                                    value={name} 
                                    onChange={handleChange} 
                                    required 
                                    className={styles.input}
                                    placeholder="Enter product name"
                                    disabled={isSubmitting}
                                />
                            </div>
                            <div>
                                <label className={styles.label}>Category*</label>
                                <select 
                                    name="category" 
                                    value={category} 
                                    onChange={handleChange} 
                                    required 
                                    className={styles.input}
                                    disabled={isSubmitting}
                                >
                                    <option value="">Select Category</option>
                                    {categories.map((c) => (
                                        <option value={c} key={c}>{c}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* DESCRIPTION */}
                        <div>
                            <label className={styles.label}>Description</label>
                            <textarea 
                                name="description" 
                                value={description} 
                                onChange={handleChange} 
                                rows='3' 
                                className={styles.textarea}
                                placeholder="Enter product description (optional)"
                                disabled={isSubmitting}
                            ></textarea>
                        </div>

                        {/* STOCK MANAGEMENT SECTION */}
                        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                            <div className="flex items-center mb-3">
                                <FiPackage className="mr-2 text-blue-600" />
                                <h3 className="text-lg font-semibold text-blue-800">Stock Management</h3>
                            </div>
                            
                            <div className={styles.priceGrid}>
                                <div>
                                    <label className={styles.label}>
                                        Initial Stock Quantity*
                                    </label>
                                    <div className="relative">
                                        <input 
                                            type="text" 
                                            name='stock' 
                                            value={stock} 
                                            onChange={handleChange} 
                                            required 
                                            min="0"
                                            className={styles.input}
                                            placeholder="e.g., 100"
                                            disabled={isSubmitting}
                                        />
                                        <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                                            units
                                        </span>
                                    </div>
                                </div>

                                <div>
                                    <label className={styles.label}>
                                        Low Stock Alert Level*
                                    </label>
                                    <div className="relative">
                                        <input 
                                            type="text" 
                                            name='minStockLevel' 
                                            value={minStockLevel} 
                                            onChange={handleChange} 
                                            required 
                                            min="0"
                                            className={styles.input}
                                            placeholder="e.g., 10"
                                            disabled={isSubmitting}
                                        />
                                        <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                                            units
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* PRICING SECTION */}
                        <div className="mb-6">
                            <div className="flex items-center justify-between mb-4">
                                <label className={styles.label}>Pricing Information</label>
                                <div className="flex items-center">
                                    <input 
                                        type="checkbox" 
                                        id="showDiscount" 
                                        checked={showOldPrice}
                                        onChange={toggleOldPrice}
                                        className="mr-2 h-4 w-4 text-green-600"
                                        disabled={isSubmitting}
                                    />
                                    <label htmlFor="showDiscount" className="text-sm text-gray-600">
                                        Add discount price
                                    </label>
                                </div>
                            </div>

                            <div className={styles.priceGrid}>
                                {/* Selling Price (Required) */}
                                <div>
                                    <label className={styles.label}>
                                        Selling Price (Rs)*
                                    </label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">Rs</span>
                                        <input 
                                            type="text" 
                                            name='price' 
                                            value={price} 
                                            onChange={handleChange} 
                                            required 
                                            className={`${styles.input} pl-10`}
                                            placeholder="0.00"
                                            disabled={isSubmitting}
                                        />
                                    </div>
                                </div>

                                {/* Original Price (Optional) */}
                                {showOldPrice && (
                                    <div>
                                        <label className={styles.label}>
                                            Original Price (Rs)
                                        </label>
                                        <div className="relative">
                                            <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">Rs</span>
                                            <input 
                                                type="text" 
                                                name='oldPrice' 
                                                value={oldPrice} 
                                                onChange={handleChange} 
                                                className={`${styles.input} pl-10`}
                                                placeholder="0.00"
                                                disabled={isSubmitting}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Discount Display */}
                            {showOldPrice && oldPrice && price && parseFloat(oldPrice) > parseFloat(price) && (
                                <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-md">
                                    <div className="flex justify-between items-center">
                                        <div className="flex items-center">
                                            <FiPercent className="mr-2 text-green-600" />
                                            <span className="font-bold text-green-700">
                                                {discount}% OFF
                                            </span>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-sm text-gray-500 line-through mr-2">
                                                Rs {parseFloat(oldPrice).toFixed(2)}
                                            </span>
                                            <span className="text-lg font-bold text-green-700">
                                                Rs {parseFloat(price).toFixed(2)}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="text-xs text-gray-500 mt-1">
                                        Customers save: Rs {(parseFloat(oldPrice) - parseFloat(price)).toFixed(2)}
                                    </div>
                                </div>
                            )}

                            {/* Warning if old price is lower */}
                            {showOldPrice && oldPrice && price && parseFloat(oldPrice) <= parseFloat(price) && parseFloat(oldPrice) > 0 && (
                                <div className="mt-3 p-2 bg-yellow-50 border border-yellow-200 rounded-md">
                                    <p className="text-sm text-yellow-700">
                                        ⚠️ Original price should be higher than selling price for discount.
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* IMAGE UPLOAD */}
                        <div>
                            <label className={styles.label}>Product Image</label>
                            <div 
                                onClick={() => !isSubmitting && fileInputRef.current.click()} 
                                className={`${styles.imageUploadContainer} ${
                                    !preview ? 'cursor-pointer hover:bg-gray-50' : ''
                                } ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                {preview ? (
                                    <div className='relative'>
                                        <img src={preview} alt="Preview" className={styles.previewImage} />
                                        <button 
                                            type='button' 
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                !isSubmitting && removeImage();
                                            }} 
                                            className={styles.removeButton}
                                            disabled={isSubmitting}
                                        >
                                            <FiX size={16}/>
                                        </button>
                                    </div>
                                ):( 
                                    <>
                                        <FiUpload className={styles.uploadIcon} />
                                        <p className={styles.uploadText}>
                                            {isSubmitting ? 'Upload disabled while saving...' : 'Click to Upload image (max 5 MB)'}
                                        </p>
                                    </>
                                )}

                                <input 
                                    type="file" 
                                    accept='image/*' 
                                    ref={fileInputRef} 
                                    onChange={handleImageUpload} 
                                    className={styles.hiddenInput}
                                    disabled={isSubmitting}
                                />
                            </div>
                        </div>

                        {/* SUBMIT BUTTON */}
                        <button 
                            type='Submit' 
                            className={`${styles.submitButton} ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
                            disabled={!name || !category || !price || !stock || isSubmitting}
                        >
                            {isSubmitting ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <FiSave className='mr-2' />
                                    {!name || !category || !price || !stock ? 'Fill Required Fields' : `Add Product (${stock} units)`}
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </div>

            {/* Add CSS animation for notification */}
            <style jsx="true">{`
                @keyframes slide-in {
                    from {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }
                .animate-slide-in {
                    animation: slide-in 0.3s ease-out;
                }
            `}</style>
        </>
    )
}

export default AddItemPage