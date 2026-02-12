import { Product } from '../models/productModel.js';

// Get low stock products
export const getLowStockProducts = async (req, res) => {
    try {
        const lowStockProducts = await Product.find({
            $expr: { $lte: ["$stock", "$minStockLevel"] }
        }).sort({ stock: 1 });
        
        const outOfStockProducts = await Product.find({ stock: 0 }).sort({ name: 1 });
        
        // Calculate inventory value
        const inventoryValue = await Product.aggregate([
            { $match: { status: 'active' } },
            { $group: { 
                _id: null, 
                totalValue: { $sum: { $multiply: ["$price", "$stock"] } },
                totalItems: { $sum: 1 },
                totalStock: { $sum: "$stock" }
            }}
        ]);
        
        // Get category-wise stock
        const categoryStock = await Product.aggregate([
            { $group: { 
                _id: "$category", 
                count: { $sum: 1 },
                totalStock: { $sum: "$stock" },
                lowStockCount: { 
                    $sum: { 
                        $cond: [{ $lte: ["$stock", "$minStockLevel"] }, 1, 0] 
                    }
                }
            }},
            { $sort: { totalStock: -1 } }
        ]);
        
        res.json({
            success: true,
            lowStockProducts,
            outOfStockProducts,
            inventorySummary: inventoryValue[0] || { totalValue: 0, totalItems: 0, totalStock: 0 },
            categoryStock,
            timestamp: new Date()
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update stock for a product
export const updateProductStock = async (req, res) => {
    try {
        const { id } = req.params;
        const { newStock, reason } = req.body;
        
        if (newStock < 0) {
            return res.status(400).json({
                success: false,
                message: 'Stock cannot be negative'
            });
        }
        
        const product = await Product.findByIdAndUpdate(
            id,
            { 
                stock: newStock,
                lastRestocked: Date.now(),
                status: newStock > 0 ? 'active' : 'out-of-stock'
            },
            { new: true }
        );
        
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }
        
        // Log the stock update
        console.log(`📦 Stock updated: ${product.name} -> ${newStock} units (${reason || 'manual update'})`);
        
        res.json({
            success: true,
            message: 'Stock updated successfully',
            product
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get stock history (simplified)
export const getStockHistory = async (req, res) => {
    try {
        // This would typically come from a separate StockHistory model
        // For now, we'll return recent stock updates from product changes
        const recentStockChanges = await Product.find({
            $or: [
                { stock: { $lt: 10 } },
                { stock: 0 }
            ]
        })
        .select('name stock minStockLevel lastRestocked price')
        .sort({ lastRestocked: -1 })
        .limit(20);
        
        res.json({
            success: true,
            recentStockChanges,
            lastUpdated: new Date()
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Bulk restock products
export const bulkRestockProducts = async (req, res) => {
    try {
        const { updates } = req.body; // Array of { productId, addQuantity }
        
        if (!Array.isArray(updates) || updates.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Updates array is required'
            });
        }
        
        const results = [];
        
        for (const update of updates) {
            const product = await Product.findById(update.productId);
            
            if (product) {
                const newStock = product.stock + (update.addQuantity || 0);
                
                product.stock = newStock;
                product.lastRestocked = Date.now();
                
                // Update status
                if (newStock === 0) {
                    product.status = 'out-of-stock';
                } else if (newStock <= product.minStockLevel) {
                    product.status = 'active';
                } else {
                    product.status = 'active';
                }
                
                await product.save();
                results.push({
                    productId: update.productId,
                    success: true,
                    productName: product.name,
                    oldStock: product.stock - (update.addQuantity || 0),
                    newStock,
                    added: update.addQuantity || 0
                });
            } else {
                results.push({
                    productId: update.productId,
                    success: false,
                    message: 'Product not found'
                });
            }
        }
        
        res.json({
            success: true,
            message: 'Bulk restock completed',
            results,
            summary: {
                totalUpdated: results.filter(r => r.success).length,
                totalFailed: results.filter(r => !r.success).length,
                totalAdded: results.reduce((sum, r) => sum + (r.added || 0), 0)
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};