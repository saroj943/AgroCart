import { CartItem } from "../models/cartModels.js" 
import createError from 'http-errors'
import { Product } from '../models/productModel.js'  // ADD THIS IMPORT

// GET CART WITH STOCK INFORMATION
export const getCart = async (req, res, next) => {
    try {
        const items = await CartItem.find({ user: req.user._id }).populate({
            path: 'product',
            model: 'Product'
        });
        
        // Check stock availability for each item
        const cartWithStockInfo = [];
        let hasStockIssues = false;
        
        for (const cartItem of items) {
            if (cartItem.product) {
                const availableStock = cartItem.product.stock;
                const isAvailable = availableStock >= cartItem.quantity;
                
                if (!isAvailable) {
                    hasStockIssues = true;
                }
                
                cartWithStockInfo.push({
                    _id: cartItem._id.toString(),
                    product: {
                        ...cartItem.product.toObject(),
                        availableStock: availableStock,
                        isAvailable: isAvailable,
                        stockStatus: availableStock === 0 ? 'Out of Stock' : 
                                    availableStock <= cartItem.product.minStockLevel ? 'Low Stock' : 'In Stock'
                    },
                    quantity: cartItem.quantity,
                    maxQuantity: Math.min(availableStock, 10) // Limit to 10 or available stock
                });
            }
        }
        
        res.json({
            success: true,
            items: cartWithStockInfo,
            hasStockIssues,
            totalItems: cartWithStockInfo.length,
            message: hasStockIssues ? 'Some items have stock issues' : 'Cart loaded successfully'
        })
    } catch (err) {
        next(err)
    }
}

// POST METHOD TO ADD TO CART ITEMS WITH STOCK CHECK
export const addToCart = async (req, res, next) => {
    try {
        const { productId, itemId, quantity = 1 } = req.body;
        const pid = productId || itemId;

        if (!pid || typeof quantity !== 'number') {
            throw createError(400, 'Product identifier and quantity are required')
        }
        
        // Check product exists and has stock
        const product = await Product.findById(pid);
        
        if (!product) {
            throw createError(404, 'Product not found')
        }
        
        // Check if product is active
        if (product.status !== 'active') {
            throw createError(400, `Product is ${product.status}`)
        }
        
        // Check if product is in stock
        if (product.stock <= 0) {
            throw createError(400, 'This product is out of stock')
        }
        
        // Check if requested quantity exceeds available stock
        if (product.stock < quantity) {
            throw createError(400, `Only ${product.stock} units available. Please reduce quantity.`)
        }
        
        // Check if product already exists in cart
        let cartItem = await CartItem.findOne({ user: req.user._id, product: pid })
        
        if (cartItem) {
            const newTotalQuantity = cartItem.quantity + quantity;
            
            // Check if new total would exceed available stock
            if (newTotalQuantity > product.stock) {
                const maxAdditional = product.stock - cartItem.quantity;
                throw createError(400, `Cannot add ${quantity} more. You can add up to ${maxAdditional} more units.`)
            }
            
            cartItem.quantity = Math.max(1, newTotalQuantity)
            
            // If quantity becomes 0, remove item
            if (cartItem.quantity < 1) {
                await cartItem.deleteOne();
                return res.status(200).json({
                    message: "Item Removed",
                    _id: cartItem._id.toString()
                })
            }
            
            await cartItem.save();
            await cartItem.populate('product');
            
            // Add stock info to response
            const productWithStock = await Product.findById(pid);
            
            return res.status(200).json({
                success: true,
                _id: cartItem._id.toString(),
                product: {
                    ...cartItem.product.toObject(),
                    availableStock: productWithStock.stock,
                    maxQuantity: Math.min(productWithStock.stock, 10)
                },
                quantity: cartItem.quantity,
                message: 'Cart updated successfully'
            });
        }
        
        // Create new cart item
        cartItem = await CartItem.create({
            user: req.user._id,
            product: pid,
            quantity
        })
        
        await cartItem.populate('product');
        
        // Add stock info to response
        const productWithStock = await Product.findById(pid);
        
        res.status(201).json({
            success: true,
            _id: cartItem._id.toString(),
            product: {
                ...cartItem.product.toObject(),
                availableStock: productWithStock.stock,
                maxQuantity: Math.min(productWithStock.stock, 10)
            },
            quantity: cartItem.quantity,
            message: 'Item added to cart successfully'
        })

    } catch (err) {
        next(err)
    }
}

// PUT METHOD TO UPDATE CART ITEMS WITH STOCK CHECK
export const updateCartItem = async (req, res, next) => {
    try {
        const { quantity } = req.body;
        const cartItem = await CartItem.findOne({ _id: req.params.id, user: req.user._id })

        if (!cartItem) {
            throw createError(404, 'Cart item not found.')
        }
        
        // Get product info
        await cartItem.populate('product');
        const product = cartItem.product;
        
        if (!product) {
            throw createError(404, 'Product not found')
        }
        
        // Validate quantity
        if (quantity < 1) {
            throw createError(400, 'Quantity must be at least 1')
        }
        
        // Check stock availability
        if (product.stock < quantity) {
            throw createError(400, `Only ${product.stock} units available. Please reduce quantity.`)
        }
        
        // Check if product is active
        if (product.status !== 'active') {
            throw createError(400, `Cannot update quantity. Product is ${product.status}`)
        }
        
        cartItem.quantity = Math.max(1, quantity)
        await cartItem.save();
        await cartItem.populate('product')
        
        // Get updated stock info
        const productWithStock = await Product.findById(product._id);
        
        res.json({
            success: true,
            _id: cartItem._id.toString(),
            product: {
                ...cartItem.product.toObject(),
                availableStock: productWithStock.stock,
                maxQuantity: Math.min(productWithStock.stock, 10)
            },
            quantity: cartItem.quantity,
            message: 'Cart item updated successfully'
        })
    } catch (err) {
        next(err)
    }
}

// DELETE METHOD TO DELETE CART ITEM 
export const deleteCartItem = async (req, res, next) => {
    try {
        const cartItem = await CartItem.findOne({ _id: req.params.id, user: req.user._id })
        if (!cartItem) {
            throw createError(404, 'Cart item not found.')
        }
        await cartItem.deleteOne();
        res.json({ 
            success: true,
            message: 'Item deleted from cart', 
            _id: req.params.id 
        })
    } catch (err) {
        next(err)
    }
}

// CLEAR CART METHOD
export const clearCart = async (req, res, next) => {
    try {
        await CartItem.deleteMany({ user: req.user._id });
        res.json({ 
            success: true,
            message: 'Cart Cleared' 
        })
    } catch (err) {
        next(err)
    }
}

// CHECK CART STOCK (NEW FUNCTION)
export const checkCartStock = async (req, res, next) => {
    try {
        const items = await CartItem.find({ user: req.user._id }).populate({
            path: 'product',
            model: 'Product'
        });
        
        const stockCheckResults = [];
        let allItemsAvailable = true;
        let totalUnavailable = 0;
        
        for (const cartItem of items) {
            if (cartItem.product) {
                const availableStock = cartItem.product.stock;
                const isAvailable = availableStock >= cartItem.quantity;
                
                if (!isAvailable) {
                    allItemsAvailable = false;
                    totalUnavailable++;
                }
                
                stockCheckResults.push({
                    cartItemId: cartItem._id.toString(),
                    productId: cartItem.product._id,
                    productName: cartItem.product.name,
                    requestedQuantity: cartItem.quantity,
                    availableStock: availableStock,
                    isAvailable: isAvailable,
                    status: availableStock === 0 ? 'Out of Stock' : 
                           availableStock <= cartItem.product.minStockLevel ? 'Low Stock' : 'In Stock',
                    message: isAvailable ? 
                        'Available' : 
                        `Only ${availableStock} units available (requested: ${cartItem.quantity})`
                });
            }
        }
        
        res.json({
            success: true,
            allItemsAvailable,
            totalItems: items.length,
            totalUnavailable,
            stockCheckResults,
            message: allItemsAvailable ? 
                'All items in cart are available' : 
                `${totalUnavailable} item(s) have insufficient stock`
        });
    } catch (err) {
        next(err)
    }
}

// GET CART SUMMARY WITH STOCK INFO (NEW FUNCTION)
export const getCartSummary = async (req, res, next) => {
    try {
        const items = await CartItem.find({ user: req.user._id }).populate({
            path: 'product',
            model: 'Product'
        });
        
        let subtotal = 0;
        let totalItems = 0;
        let availableItems = 0;
        let unavailableItems = 0;
        const itemDetails = [];
        
        for (const cartItem of items) {
            if (cartItem.product) {
                const itemTotal = cartItem.product.price * cartItem.quantity;
                subtotal += itemTotal;
                totalItems += cartItem.quantity;
                
                const isAvailable = cartItem.product.stock >= cartItem.quantity;
                
                if (isAvailable) {
                    availableItems += cartItem.quantity;
                } else {
                    unavailableItems += cartItem.quantity;
                }
                
                itemDetails.push({
                    productId: cartItem.product._id,
                    name: cartItem.product.name,
                    price: cartItem.product.price,
                    quantity: cartItem.quantity,
                    total: itemTotal,
                    available: isAvailable,
                    stockStatus: cartItem.product.stock === 0 ? 'Out of Stock' : 
                               cartItem.product.stock <= cartItem.product.minStockLevel ? 'Low Stock' : 'In Stock',
                    availableStock: cartItem.product.stock
                });
            }
        }
        
        const tax = subtotal * 0.13; // 13% tax
        const shipping = subtotal > 1000 ? 0 : 100;
        const total = subtotal + tax + shipping;
        
        res.json({
            success: true,
            summary: {
                subtotal,
                tax,
                shipping,
                total,
                totalItems,
                availableItems,
                unavailableItems,
                allItemsAvailable: unavailableItems === 0
            },
            items: itemDetails,
            message: unavailableItems === 0 ? 
                'All items are available' : 
                `${unavailableItems} item(s) may not be available`
        });
    } catch (err) {
        next(err)
    }
}