import Stripe from 'stripe'
import Order from '../models/orderModel.js'
import { Product } from '../models/productModel.js'  // ADD THIS IMPORT
import { v4 as uuidv4 } from 'uuid'
import { CartItem } from '../models/cartModels.js'   // ADD THIS IMPORT

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

// STOCK VALIDATION HELPER
const validateStock = async (items) => {
    const stockValidation = [];
    const insufficientStockItems = [];
    
    for (const item of items) {
        const product = await Product.findById(item.id || item.productId);
        
        if (!product) {
            stockValidation.push({
                productId: item.id,
                name: item.name,
                available: 0,
                requested: item.quantity,
                insufficient: true,
                message: 'Product not found'
            });
            insufficientStockItems.push({
                name: item.name,
                requested: item.quantity,
                available: 0
            });
        } else {
            const availableStock = product.stock;
            const isSufficient = availableStock >= item.quantity;
            
            stockValidation.push({
                productId: product._id,
                name: product.name,
                available: availableStock,
                requested: item.quantity,
                insufficient: !isSufficient,
                message: !isSufficient ? `Only ${availableStock} units available` : 'In stock'
            });
            
            if (!isSufficient) {
                insufficientStockItems.push({
                    name: product.name,
                    requested: item.quantity,
                    available: availableStock
                });
            }
        }
    }
    
    return { stockValidation, insufficientStockItems };
};

// CREATE A NEW ORDER WITH STOCK MANAGEMENT
export const createOrder = async (req, res) => {
    try {
        const { customer, items, paymentMethod, notes, deliveryDate } = req.body;
        if (!Array.isArray(items) || !items.length) {
            return res.status(400).json({
                message: 'Invalid or empty items array'
            })
        }

        // Validate stock before proceeding
        const { stockValidation, insufficientStockItems } = await validateStock(items);
        
        if (insufficientStockItems.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Insufficient stock for some items',
                stockValidation,
                insufficientStockItems
            });
        }

        const normalizedPM = paymentMethod === 'COD' ? 'Cash on Delivery' : 'Online Payment';

        const orderItems = items.map(i => ({
            id: i.id,
            name: i.name,
            price: Number(i.price),
            quantity: Number(i.quantity),
            imageUrl: i.imageUrl
        }));
        
        const orderId = `ORD-${uuidv4().slice(0, 8).toUpperCase()}`;
        let newOrder;

        if (normalizedPM === 'Online Payment') {
            const session = await stripe.checkout.sessions.create({
                payment_method_types: ['card'],
                mode: 'payment',
                line_items: orderItems.map(o => ({
                    price_data: {
                        currency: 'inr',
                        product_data: { name: o.name },
                        unit_amount: Math.round(o.price * 100)
                    },
                    quantity: o.quantity
                })),
                customer_email: customer.email,
                success_url: `${process.env.FRONTEND_URL}/myorders/verify?session_id={CHECKOUT_SESSION_ID}`,
                cancel_url: `${process.env.FRONTEND_URL}/checkout?payment_status=cancel`,
                metadata: { orderId }
            });
            
            newOrder = new Order({
                orderId,
                user: req.user._id,
                customer,
                items: orderItems,
                shipping: 0,
                paymentMethod: normalizedPM,
                paymentStatus: 'Unpaid',
                sessionId: session.id,
                paymentIntentId: session.payment_intent,
                notes,
                deliveryDate
            });
            
            await newOrder.save();
            
            // Reduce stock for online payments
            for (const item of items) {
                await Product.findByIdAndUpdate(
                    item.id,
                    {
                        $inc: { 
                            stock: -item.quantity,
                            salesCount: item.quantity,
                            soldCount: item.quantity
                        }
                    }
                );
                
                // Check stock status after reduction
                const updatedProduct = await Product.findById(item.id);
                if (updatedProduct.stock === 0) {
                    console.log(`⚠️ Product out of stock: ${updatedProduct.name}`);
                } else if (updatedProduct.stock <= updatedProduct.minStockLevel) {
                    console.log(`⚠️ Low stock alert: ${updatedProduct.name} (${updatedProduct.stock} left)`);
                }
            }
            
            // Clear user's cart
            await CartItem.deleteMany({ user: req.user._id });
            
            return res.status(201).json({ 
                order: newOrder, 
                checkoutUrl: session.url,
                stockValidation 
            });
        }
        
        // FOR COD - Create order and reduce stock immediately
        newOrder = new Order({
            orderId,
            user: req.user._id,
            customer,
            items: orderItems,
            shipping: 0,
            paymentMethod: normalizedPM,
            paymentStatus: 'Paid',
            notes,
            deliveryDate
        });
        
        await newOrder.save();
        
        // Reduce stock for COD orders
        const stockUpdates = [];
        for (const item of items) {
            const product = await Product.findByIdAndUpdate(
                item.id,
                {
                    $inc: { 
                        stock: -item.quantity,
                        salesCount: item.quantity,
                        soldCount: item.quantity
                    }
                },
                { new: true }
            );
            
            stockUpdates.push({
                productId: item.id,
                name: product.name,
                newStock: product.stock,
                quantitySold: item.quantity
            });
            
            // Check stock status
            if (product.stock === 0) {
                console.log(`⚠️ Product out of stock: ${product.name}`);
            } else if (product.stock <= product.minStockLevel) {
                console.log(`⚠️ Low stock alert: ${product.name} (${product.stock} left)`);
            }
        }
        
        // Clear user's cart
        await CartItem.deleteMany({ user: req.user._id });
        
        res.status(201).json({ 
            order: newOrder, 
            checkoutUrl: null,
            stockValidation,
            stockUpdates 
        });
        
    } catch (err) {
        console.error('CreateOrder Error:', err)
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
}

// CONFIRM STRIPE PAYMENT AND UPDATE STOCK IF NOT ALREADY DONE
export const confirmPayment = async (req, res) => {
    try {
        const { session_id } = req.query;
        if (!session_id) return res.status(400).json({ message: 'session_id required' })
        const session = await stripe.checkout.sessions.retrieve(session_id);

        if (session.payment_status !== 'paid') {
            return res.status(400).json({ message: 'Payment not completed' })
        }
        
        const order = await Order.findOne({ sessionId: session_id });
        if (!order) return res.status(404).json({ message: 'Order not found' })
        
        // Update payment status
        order.paymentStatus = 'Paid';
        await order.save();
        
        // If stock wasn't reduced during order creation (online payment), reduce it now
        const firstProduct = await Product.findById(order.items[0]?.id);
        if (firstProduct && firstProduct.salesCount === 0) {
            // Stock wasn't reduced, do it now
            for (const item of order.items) {
                await Product.findByIdAndUpdate(
                    item.id,
                    {
                        $inc: { 
                            stock: -item.quantity,
                            salesCount: item.quantity,
                            soldCount: item.quantity
                        }
                    }
                );
            }
        }
        
        res.json(order)
    } catch (err) {
        console.error('ConfirmPayment Error:', err)
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
}

// GET ALL ORDERS
export const getOrders = async (req, res, next) => {
    try {
        const orders = await Order.find({})
            .sort({ createdAt: -1 })
            .lean();
        res.json(orders)
    } catch (err) {
        console.error('GetOrders Error:', err)
        next(err)
    }
}

// GET ORDERS BY ID
export const getOrderById = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id).lean();
        if (!order) {
            return res.status(404).json({ message: "Order not found" })
        }
        res.json(order)
    } catch (err) {
        console.error('GetOrderById Error:', err)
        next(err)
    }
}

// UPDATE ORDERS BY ID
export const updateOrder = async (req, res, next) => {
    try {
        const allowed = ['status', 'paymentStatus', 'deliveryDate', 'notes'];
        const updateData = {};
        allowed.forEach(field => {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field]
            }
        });
        const updated = await Order.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        ).lean();

        if (!updated) {
            return res.status(404).json({ message: 'Order not found' })
        }
        res.json(updated);
    } catch (err) {
        console.error('UpdateOrder Error:', err)
        next(err)
    }
}

// DELETE METHOD TO DELETE ORDERS AND RESTORE STOCK
export const deleteOrder = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ message: 'Order not found' })
        }
        
        // Restore stock for all items in the order
        if (order.status !== 'Cancelled') {
            for (const item of order.items) {
                await Product.findByIdAndUpdate(
                    item.id,
                    {
                        $inc: { 
                            stock: item.quantity,
                            salesCount: -item.quantity,
                            soldCount: -item.quantity
                        }
                    }
                );
            }
        }
        
        await order.deleteOne();
        
        res.json({ 
            message: 'Order deleted successfully and stock restored',
            orderId: order.orderId 
        })
    } catch (err) {
        console.error('DeleteOrder Error:', err)
        next(err)
    }
}

// CANCEL ORDER AND RESTORE STOCK
export const cancelOrder = async (req, res) => {
    try {
        const { id } = req.params;
        const order = await Order.findById(id);
        
        if (!order) {
            return res.status(404).json({ message: 'Order not found' })
        }
        
        // Check if order can be cancelled
        if (!['Pending', 'Processing'].includes(order.status)) {
            return res.status(400).json({ 
                message: `Cannot cancel order with status: ${order.status}` 
            });
        }
        
        // Restore stock
        const stockRestored = [];
        for (const item of order.items) {
            const product = await Product.findByIdAndUpdate(
                item.id,
                {
                    $inc: { 
                        stock: item.quantity,
                        salesCount: -item.quantity,
                        soldCount: -item.quantity
                    }
                },
                { new: true }
            );
            
            stockRestored.push({
                productId: item.id,
                name: item.name,
                quantityRestored: item.quantity,
                newStock: product.stock
            });
        }
        
        // Update order status
        order.status = 'Cancelled';
        order.paymentStatus = 'Unpaid';
        await order.save();
        
        res.json({
            message: 'Order cancelled successfully',
            order,
            stockRestored
        });
    } catch (err) {
        console.error('CancelOrder Error:', err);
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
}

// CHECK STOCK BEFORE ORDER (NEW FUNCTION)
export const checkOrderStock = async (req, res) => {
    try {
        const { items } = req.body;
        
        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Items array is required'
            });
        }
        
        const { stockValidation, insufficientStockItems } = await validateStock(items);
        
        if (insufficientStockItems.length > 0) {
            return res.status(200).json({
                success: false,
                message: 'Some items have insufficient stock',
                stockValidation,
                insufficientStockItems
            });
        }
        
        res.json({
            success: true,
            message: 'All items have sufficient stock',
            stockValidation
        });
        
    } catch (error) {
        console.error('Stock check error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// GET STOCK LEVELS FOR PRODUCTS IN CART
export const getCartStockLevels = async (req, res) => {
    try {
        const { items } = req.body; // Array of { id, quantity }
        
        if (!Array.isArray(items)) {
            return res.status(400).json({
                success: false,
                message: 'Items array is required'
            });
        }
        
        const stockLevels = [];
        
        for (const item of items) {
            const product = await Product.findById(item.id || item.productId);
            
            if (product) {
                stockLevels.push({
                    productId: product._id,
                    name: product.name,
                    requestedQuantity: item.quantity || 1,
                    availableStock: product.stock,
                    isAvailable: product.stock >= (item.quantity || 1),
                    status: product.stock === 0 ? 'Out of Stock' : 
                           product.stock <= product.minStockLevel ? 'Low Stock' : 'In Stock',
                    minStockLevel: product.minStockLevel
                });
            }
        }
        
        res.json({
            success: true,
            stockLevels,
            timestamp: new Date()
        });
    } catch (error) {
        console.error('Get cart stock levels error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}