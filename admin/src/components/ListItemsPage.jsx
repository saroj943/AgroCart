import React, { useEffect, useState } from 'react'
import { listItemsPageStyles as styles } from '../assets/adminStyles.js'
import { FiPackage, FiTrash2, FiFilter, FiCheck, FiAlertCircle, FiX, FiInfo, FiEdit, FiSave, FiXCircle, FiTrendingUp, FiTrendingDown, FiRefreshCw } from 'react-icons/fi'
import axios from 'axios'

const StatsCard = ({ icon: Icon, color, border, label, value, subtext }) => (
    <div className={styles.statsCard(border)}>
        <div className={styles.statsCardInner}>
            <div className={styles.statsCardIconContainer(color)}>
                <Icon className={styles.statsCardIcon(color)} />
            </div>
            <div>
                <p className={styles.statsCardLabel}>{label}</p>
                <p className={styles.statsCardValue}>{value}</p>
                {subtext && <p className="text-xs text-gray-500 mt-1">{subtext}</p>}
            </div>
        </div>
    </div>
)

const InventoryStatusBadge = ({ stock, minStockLevel }) => {
    if (stock <= 0) {
        return (
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800">
                <FiXCircle className="mr-1" size={12} /> Out of Stock
            </span>
        )
    } else if (stock <= minStockLevel) {
        return (
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800">
                <FiAlertCircle className="mr-1" size={12} /> Low Stock
            </span>
        )
    } else {
        return (
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                <FiCheck className="mr-1" size={12} /> In Stock
            </span>
        )
    }
}

const ListItemsPage = () => {
    const [items, setItems] = useState([]);
    const [filteredItems, setFilteredItems] = useState([])
    const [categories, setCategories] = useState([])
    const [selectedCategory, setSelectedCategory] = useState('All')
    const [notification, setNotification] = useState(null)
    const [deletingItemId, setDeletingItemId] = useState(null)
    const [editingItemId, setEditingItemId] = useState(null)
    const [editForm, setEditForm] = useState({})
    const [stockAdjustment, setStockAdjustment] = useState({})
    
    // For delete confirmation modal
    const [showDeleteModal, setShowDeleteModal] = useState(false)
    const [itemToDelete, setItemToDelete] = useState(null)

    // Inventory stats
    const [inventoryStats, setInventoryStats] = useState({
        lowStockItems: 0,
        outOfStockItems: 0,
        totalItems: 0
    })

    useEffect(() => {
        const loadItems = async () => {
            try {
                const response = await axios.get('http://localhost:4000/api/items')
                const data = response.data;

                const withUrls = data.map(item => ({
                    ...item, 
                    imageUrl: item.imageUrl ? `http://localhost:4000${item.imageUrl}` : null
                }));

                const itemCategories = data.map(item => item.category);
                const uniqueCategories = ['All', ...new Set(itemCategories)];

                setCategories(uniqueCategories)
                setItems(withUrls)
                setFilteredItems(withUrls)
                
                // Calculate inventory stats
                calculateInventoryStats(withUrls);
            } catch (err) {
                console.error('Failed to load items:', err);
                showNotification('Could not load products. Please try again.', 'error')
            }
        }
        loadItems();
    }, []);

    const calculateInventoryStats = (items) => {
        let lowStockItems = 0;
        let outOfStockItems = 0;
        
        items.forEach(item => {
            if (item.stock <= 0) {
                outOfStockItems++;
            } else if (item.stock <= item.minStockLevel) {
                lowStockItems++;
            }
        });
        
        setInventoryStats({
            lowStockItems,
            outOfStockItems,
            totalItems: items.length
        });
    }

    useEffect(() => {
        if (selectedCategory === 'All') {
            setFilteredItems(items);
        } else {
            setFilteredItems(items.filter((item) => item.category === selectedCategory))
        }
        calculateInventoryStats(items);
    }, [selectedCategory, items]);

    // Show notification function
    const showNotification = (message, type = 'success', itemName = '') => {
        setNotification({ message, type, itemName });
        
        // Auto-hide notification after 4 seconds
        setTimeout(() => {
            setNotification(null);
        }, 4000);
    }

    // Open delete confirmation modal
    const openDeleteModal = (item) => {
        setItemToDelete(item);
        setShowDeleteModal(true);
    }

    // Close delete confirmation modal
    const closeDeleteModal = () => {
        setShowDeleteModal(false);
        setItemToDelete(null);
    }

    // Start editing an item
    const startEditing = (item) => {
        setEditingItemId(item._id);
        setEditForm({
            name: item.name,
            description: item.description || '',
            category: item.category,
            price: item.price,
            stock: item.stock,
            minStockLevel: item.minStockLevel || 5,
            oldPrice: item.oldPrice || item.price
        });
    }

    // Cancel editing
    const cancelEditing = () => {
        setEditingItemId(null);
        setEditForm({});
    }

    // Handle edit form changes
    const handleEditChange = (e) => {
        const { name, value } = e.target;
        
        // If it's a number field, allow only numbers
        if (name === 'price' || name === 'stock' || name === 'minStockLevel' || name === 'oldPrice') {
            // Allow only numbers
            if (value === '' || /^\d*\.?\d*$/.test(value)) {
                setEditForm(prev => ({ ...prev, [name]: value }));
            }
        } else {
            setEditForm(prev => ({ ...prev, [name]: value }));
        }
    }

    // Save edited item
    const saveEdit = async (itemId) => {
        try {
            const response = await axios.put(`http://localhost:4000/api/items/${itemId}`, editForm);
            
            // Update the item in state
            setItems(prev => prev.map(item => 
                item._id === itemId ? { ...item, ...editForm } : item
            ));
            
            setFilteredItems(prev => prev.map(item => 
                item._id === itemId ? { ...item, ...editForm } : item
            ));
            
            setEditingItemId(null);
            setEditForm({});
            
            showNotification('Product updated successfully!', 'success');
            
        } catch (error) {
            console.error('Failed to update item:', error);
            showNotification('Failed to update product', 'error');
        }
    }

    // Handle stock adjustment
    const handleStockAdjustment = (itemId, adjustmentType) => {
        const currentItem = items.find(item => item._id === itemId);
        if (!currentItem) return;
        
        const currentStock = parseInt(currentItem.stock);
        const adjustment = stockAdjustment[itemId] || '0';
        const adjustmentNum = parseInt(adjustment) || 0;
        
        if (adjustmentType === 'add') {
            const newStock = currentStock + adjustmentNum;
            updateStock(itemId, newStock, `Added ${adjustmentNum} units`);
        } else if (adjustmentType === 'subtract') {
            const newStock = Math.max(0, currentStock - adjustmentNum);
            updateStock(itemId, newStock, `Removed ${adjustmentNum} units`);
        } else if (adjustmentType === 'set') {
            updateStock(itemId, adjustmentNum, `Stock set to ${adjustmentNum} units`);
        }
        
        // Clear the adjustment input
        setStockAdjustment(prev => ({ ...prev, [itemId]: '' }));
    }

    // Update stock function
    const updateStock = async (itemId, newStock, actionMessage) => {
        try {
            const response = await axios.put(`http://localhost:4000/api/items/${itemId}`, {
                stock: newStock
            });
            
            // Update the item in state
            setItems(prev => prev.map(item => 
                item._id === itemId ? { ...item, stock: newStock } : item
            ));
            
            setFilteredItems(prev => prev.map(item => 
                item._id === itemId ? { ...item, stock: newStock } : item
            ));
            
            const item = items.find(i => i._id === itemId);
            showNotification(`${item.name}: ${actionMessage}`, 'success');
            
        } catch (error) {
            console.error('Failed to update stock:', error);
            showNotification('Failed to update stock', 'error');
        }
    }

    // DELETE PRODUCT
    const handleDelete = async () => {
        if (!itemToDelete) return;

        setDeletingItemId(itemToDelete._id);

        try {
            await axios.delete(`http://localhost:4000/api/items/${itemToDelete._id}`);
            
            // Update state
            setItems((prev) => prev.filter((i) => i._id !== itemToDelete._id));
            setFilteredItems((prev) => prev.filter((i) => i._id !== itemToDelete._id));
            
            // Show success notification
            showNotification('Product deleted successfully!', 'success', itemToDelete.name);
            
        } catch (err) {
            console.error("Delete Failed", err.response?.status, err.response?.data);
            
            let errorMessage = 'Delete failed. Please try again.';
            if (err.response?.data?.message) {
                errorMessage = err.response.data.message;
            }
            
            showNotification(errorMessage, 'error', itemToDelete.name);
        } finally {
            setDeletingItemId(null);
            closeDeleteModal();
        }
    }

    return (
        <>
            {/* Delete Confirmation Modal */}
            {showDeleteModal && itemToDelete && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    {/* Backdrop */}
                    <div className="fixed inset-0 bg-black bg-opacity-50 transition-opacity" onClick={closeDeleteModal}></div>
                    
                    {/* Modal */}
                    <div className="flex min-h-full items-center justify-center p-4">
                        <div className="relative transform overflow-hidden rounded-lg bg-white shadow-xl transition-all w-full max-w-md">
                            {/* Header */}
                            <div className="bg-red-50 px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                                <div className="sm:flex sm:items-start">
                                    <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                                        <FiAlertCircle className="h-6 w-6 text-red-600" />
                                    </div>
                                    <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                                        <h3 className="text-lg font-medium text-gray-900">Delete Product</h3>
                                        <div className="mt-2">
                                            <p className="text-sm text-gray-500">
                                                Are you sure you want to delete <span className="font-semibold text-red-600">"{itemToDelete.name}"</span>? 
                                                This action cannot be undone.
                                            </p>
                                            <div className="mt-2 space-y-1 text-sm text-gray-500">
                                                {itemToDelete.category && (
                                                    <div className="flex items-center">
                                                        <FiInfo className="mr-2 text-gray-400" size={16} />
                                                        Category: {itemToDelete.category}
                                                    </div>
                                                )}
                                                <div className="flex items-center">
                                                    <FiPackage className="mr-2 text-gray-400" size={16} />
                                                    Current Stock: {itemToDelete.stock} units
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            {/* Actions */}
                            <div className="bg-gray-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
                                <button
                                    type="button"
                                    onClick={handleDelete}
                                    disabled={deletingItemId}
                                    className="inline-flex w-full justify-center rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-700 sm:ml-3 sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {deletingItemId ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                                            Deleting...
                                        </>
                                    ) : (
                                        'Delete Product'
                                    )}
                                </button>
                                <button
                                    type="button"
                                    onClick={closeDeleteModal}
                                    disabled={deletingItemId}
                                    className="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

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
                                {notification.itemName && (
                                    <p className="text-sm opacity-80 mt-1">
                                        {notification.type === 'success' ? 
                                            `"${notification.itemName}" has been updated.` : 
                                            `Failed to update "${notification.itemName}".`
                                        }
                                    </p>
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
                    <div className={styles.headerContainer}>
                        <h1 className={styles.headerTitle}>Product Inventory Management</h1>
                        <p className={styles.headerSubtitle}>Track and manage your product inventory in real-time</p>
                    </div>
                    
                    {/* Inventory Stats - All same size */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                        <StatsCard 
                            icon={FiPackage} 
                            color='bg-blue-100' 
                            border='border-blue-500' 
                            label='Total Products' 
                            value={inventoryStats.totalItems}
                            subtext="Across all categories"
                        />
                        <StatsCard 
                            icon={FiAlertCircle} 
                            color='bg-yellow-100' 
                            border='border-yellow-500' 
                            label='Low Stock' 
                            value={inventoryStats.lowStockItems}
                            subtext="Needs attention"
                        />
                        <StatsCard 
                            icon={FiXCircle} 
                            color='bg-red-100' 
                            border='border-red-500' 
                            label='Out of Stock' 
                            value={inventoryStats.outOfStockItems}
                            subtext="Requires restocking"
                        />
                    </div>
                    
                    <div className="w-full -mx-4">
                        <div className={styles.contentContainer}>
                            <div className={styles.headerFlex}>
                                <h2 className={styles.headerTitleSmall}>
                                    Products ({filteredItems.length})
                                    {selectedCategory !== 'All' && ` in ${selectedCategory}`}
                                </h2>
                                <div className={styles.filterContainer}>
                                    <div className={styles.filterSelectContainer}>
                                        <div className={styles.filterIconContainer}>
                                            <FiFilter className={styles.filterIcon} />
                                        </div>
                                        <select 
                                            value={selectedCategory} 
                                            onChange={(e) => setSelectedCategory(e.target.value)} 
                                            className={styles.filterSelect}
                                        >
                                            {categories.map((category) => (
                                                <option value={category} key={category}>{category}</option>
                                            ))}
                                        </select>
                                        <div className={styles.filterSelectArrow}>
                                            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                                                <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                                            </svg>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            {filteredItems.length === 0 ? (
                                <div className={styles.emptyStateContainer}>
                                    <div className={styles.emptyStateIconContainer}>
                                        <FiPackage className={styles.emptyStateIcon} />
                                    </div>
                                    <h3 className={styles.emptyStateTitle}>No Products Found</h3>
                                    <p className={styles.emptyStateText}>
                                        {selectedCategory === 'All' ? 'Try adding a new product' : `No product in ${selectedCategory} category.`}
                                    </p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto w-full">
                                    <table className={styles.table}>
                                        <thead className={styles.tableHead}>
                                            <tr>
                                                <th className={styles.tableHeaderCell}>Product</th>
                                                <th className={styles.tableHeaderCell}>Category</th>
                                                <th className={styles.tableHeaderCell}>Price</th>
                                                <th className={styles.tableHeaderCell}>Stock Status</th>
                                                <th className={styles.tableHeaderCell}>Inventory Actions</th>
                                                <th className={styles.tableHeaderCell}>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className={styles.tableBody}>
                                            {filteredItems.map(item => (
                                                <tr key={item._id} className={styles.tableRowHover}>
                                                    <td className={styles.tableDataCell}>
                                                        {editingItemId === item._id ? (
                                                            <div className="space-y-2">
                                                                <input
                                                                    type="text"
                                                                    name="name"
                                                                    value={editForm.name}
                                                                    onChange={handleEditChange}
                                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                                                    placeholder="Product Name"
                                                                />
                                                                <textarea
                                                                    name="description"
                                                                    value={editForm.description}
                                                                    onChange={handleEditChange}
                                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                                                    placeholder="Description"
                                                                    rows="2"
                                                                />
                                                            </div>
                                                        ) : (
                                                            <div className={styles.productCell}>
                                                                {item.imageUrl ? (
                                                                    <img src={item.imageUrl} alt={item.name} className={styles.productImage} />
                                                                ) : (
                                                                    <div className={styles.placeholderImage}></div>
                                                                )}
                                                                <div>
                                                                    <div className={styles.productName}>{item.name}</div>
                                                                    <div className={styles.productDescription}>{item.description}</div>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </td>

                                                    <td className={styles.tableDataCell}>
                                                        {editingItemId === item._id ? (
                                                            <select
                                                                name="category"
                                                                value={editForm.category}
                                                                onChange={handleEditChange}
                                                                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                                            >
                                                                {categories.filter(c => c !== 'All').map(category => (
                                                                    <option key={category} value={category}>{category}</option>
                                                                ))}
                                                            </select>
                                                        ) : (
                                                            <span className={styles.categoryText}>{item.category}</span>
                                                        )}
                                                    </td>

                                                    <td className={styles.tableDataCell}>
                                                        {editingItemId === item._id ? (
                                                            <div className="space-y-2">
                                                                <div className="relative">
                                                                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2">Rs</span>
                                                                    <input
                                                                        type="text"
                                                                        name="price"
                                                                        value={editForm.price}
                                                                        onChange={handleEditChange}
                                                                        className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md"
                                                                        placeholder="Price"
                                                                    />
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div>
                                                                <div className={styles.price}>Rs{item.price.toFixed(2)}</div>
                                                                {item.oldPrice > item.price && (
                                                                    <div className={styles.oldPrice}>Rs{item.oldPrice.toFixed(2)}</div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </td>

                                                    <td className={styles.tableDataCell}>
                                                        {editingItemId === item._id ? (
                                                            <div className="space-y-2">
                                                                <div className="relative">
                                                                    <input
                                                                        type="text"
                                                                        name="stock"
                                                                        value={editForm.stock}
                                                                        onChange={handleEditChange}
                                                                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                                                        placeholder="Stock Quantity"
                                                                    />
                                                                    <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                                                                        units
                                                                    </span>
                                                                </div>
                                                                <div className="relative">
                                                                    <input
                                                                        type="text"
                                                                        name="minStockLevel"
                                                                        value={editForm.minStockLevel}
                                                                        onChange={handleEditChange}
                                                                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                                                        placeholder="Min Stock Level"
                                                                    />
                                                                    <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                                                                        units
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div className="space-y-2">
                                                                <div className="flex items-center justify-between">
                                                                    <span className="font-semibold">{item.stock} units</span>
                                                                    <InventoryStatusBadge 
                                                                        stock={item.stock} 
                                                                        minStockLevel={item.minStockLevel || 5} 
                                                                    />
                                                                </div>
                                                            </div>
                                                        )}
                                                    </td>

                                                    <td className={styles.tableDataCell}>
                                                        <div className="space-y-2">
                                                            <div className="flex items-center space-x-2">
                                                                <input
                                                                    type="text"
                                                                    value={stockAdjustment[item._id] || ''}
                                                                    onChange={(e) => setStockAdjustment(prev => ({ 
                                                                        ...prev, 
                                                                        [item._id]: e.target.value 
                                                                    }))}
                                                                    className="w-20 px-2 py-1 border border-gray-300 rounded-md text-sm"
                                                                    placeholder="Qty"
                                                                />
                                                                <button
                                                                    onClick={() => handleStockAdjustment(item._id, 'add')}
                                                                    className="px-2 py-1 bg-green-100 text-green-700 rounded-md text-sm hover:bg-green-200 flex items-center"
                                                                >
                                                                    <FiTrendingUp className="mr-1" size={14} /> Add
                                                                </button>
                                                                <button
                                                                    onClick={() => handleStockAdjustment(item._id, 'subtract')}
                                                                    className="px-2 py-1 bg-red-100 text-red-700 rounded-md text-sm hover:bg-red-200 flex items-center"
                                                                >
                                                                    <FiTrendingDown className="mr-1" size={14} /> Remove
                                                                </button>
                                                                <button
                                                                    onClick={() => handleStockAdjustment(item._id, 'set')}
                                                                    className="px-2 py-1 bg-blue-100 text-blue-700 rounded-md text-sm hover:bg-blue-200 flex items-center"
                                                                >
                                                                    <FiRefreshCw className="mr-1" size={14} /> Set
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    <td className={styles.tableDataCell}>
                                                        <div className={styles.actionButtons}>
                                                            {editingItemId === item._id ? (
                                                                <>
                                                                    <button 
                                                                        onClick={() => saveEdit(item._id)} 
                                                                        className="px-3 py-1 bg-green-600 text-white rounded-md hover:bg-green-700 flex items-center text-sm mr-2"
                                                                    >
                                                                        <FiSave className="mr-1" size={14} /> Save
                                                                    </button>
                                                                    <button 
                                                                        onClick={cancelEditing} 
                                                                        className="px-3 py-1 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 flex items-center text-sm"
                                                                    >
                                                                        <FiX className="mr-1" size={14} /> Cancel
                                                                    </button>
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <button 
                                                                        onClick={() => startEditing(item)} 
                                                                        className="px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center text-sm mr-2"
                                                                    >
                                                                        <FiEdit className="mr-1" size={14} /> Edit
                                                                    </button>
                                                                    <button 
                                                                        onClick={() => openDeleteModal(item)} 
                                                                        className={`px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700 flex items-center text-sm ${
                                                                            deletingItemId === item._id ? 'opacity-50 cursor-not-allowed' : ''
                                                                        }`}
                                                                        disabled={deletingItemId === item._id}
                                                                    >
                                                                        <FiTrash2 className="mr-1" size={14} /> Delete
                                                                    </button>
                                                                </>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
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

export default ListItemsPage