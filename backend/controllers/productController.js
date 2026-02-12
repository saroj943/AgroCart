// backend/controllers/productController.js
import { Product } from '../models/productModel.js'

// GET FUNCTION TO FETCH PRODUCTS
export const getProducts = async (req, res, next) => {
    try {
        console.log('🔍 Fetching all products...');
        
        // Get all active products
        const products = await Product.find({ status: 'active' }).sort({ createdAt: -1 });
        
        console.log(`✅ Found ${products.length} products in database`);
        
        // Format products properly for frontend
        const formattedProducts = products.map(product => {
            // Build correct image URL
            let imageUrl = product.imageUrl || '';
            if (imageUrl && !imageUrl.startsWith('http')) {
                // Make sure imageUrl starts with /
                if (!imageUrl.startsWith('/')) {
                    imageUrl = '/' + imageUrl;
                }
            }
            
            return {
                _id: product._id,
                id: product._id, // Add id field for frontend compatibility
                name: product.name,
                description: product.description || '',
                price: product.price,
                oldPrice: product.oldPrice || product.price, // Include oldPrice
                category: product.category || 'Uncategorized',
                imageUrl: imageUrl,
                image: imageUrl, // Add image alias for Item.jsx
                stock: product.stock || 0,
                minStockLevel: product.minStockLevel || 10,
                tags: product.tags || [],
                isPopular: product.isPopular || false,
                status: product.status || 'active',
                soldCount: product.soldCount || 0
            };
        });
        
        console.log(`📤 Sending ${formattedProducts.length} formatted products`);
        res.json(formattedProducts);
        
    } catch (err) {
        console.error('❌ Error fetching products:', err);
        next(err);
    }
}

// GET SINGLE PRODUCT BY ID
export const getProductById = async (req, res, next) => {
    try {
        console.log(`🔍 Fetching product with ID: ${req.params.id}`);
        
        const product = await Product.findById(req.params.id);
        
        if (!product) {
            res.status(404);
            throw new Error('Product not found');
        }
        
        // Format the product
        let imageUrl = product.imageUrl || '';
        if (imageUrl && !imageUrl.startsWith('http')) {
            if (!imageUrl.startsWith('/')) {
                imageUrl = '/' + imageUrl;
            }
        }
        
        const formattedProduct = {
            _id: product._id,
            id: product._id,
            name: product.name,
            description: product.description || '',
            price: product.price,
            oldPrice: product.oldPrice || product.price,
            category: product.category || 'Uncategorized',
            imageUrl: imageUrl,
            image: imageUrl,
            stock: product.stock || 0,
            minStockLevel: product.minStockLevel || 10,
            tags: product.tags || [],
            isPopular: product.isPopular || false,
            soldCount: product.soldCount || 0
        };
        
        console.log(`✅ Found product: ${product.name}`);
        res.json(formattedProduct);
    } catch (err) {
        console.error('❌ Error fetching product:', err);
        next(err);
    }
}

// CREATE A PRODUCT
export const createProduct = async (req, res, next) => {
    try {
        const filename = req.file?.filename ?? null;
        const imageUrl = filename ? `/uploads/${filename}` : null;
        const { name, description, category, oldPrice, price, stock, minStockLevel } = req.body;

        // Default values
        const defaultStock = stock ? Number(stock) : 100;
        const defaultMinStock = minStockLevel ? Number(minStockLevel) : 10;

        const product = await Product.create({
            name,
            description,
            category,
            oldPrice: oldPrice ? Number(oldPrice) : Number(price),
            price: Number(price),
            imageUrl,
            stock: defaultStock,
            minStockLevel: defaultMinStock,
            status: defaultStock > 0 ? 'active' : 'out-of-stock'
        })
        
        console.log(`✅ Created product: ${product.name} with stock: ${product.stock}`);
        res.status(201).json(product);
        
    } catch (err) {
        next(err)
    }
}

// DELETE A PRODUCT BY ID
export const deleteProduct = async (req, res, next) => {
    try {
        const deleted = await Product.findByIdAndDelete(req.params.id)
        if (!deleted) {
            res.status(404);
            throw new Error('Product not found')
        }
        res.json({ message: "Product Removed" })
    } catch (err) {
        next(err)
    }
}

// GET POPULAR PRODUCTS
export const getPopularProducts = async (req, res, next) => {
    try {
        // Get popular products (with isPopular flag) or get latest products
        let popularProducts = await Product.find({ 
            status: 'active',
            $or: [
                { isPopular: true },
                { tags: { $in: ['top-selling', 'popular', 'trending'] } }
            ]
        })
        .sort({ createdAt: -1 })
        .limit(8);
        
        // If no popular products, get latest products
        if (!popularProducts || popularProducts.length === 0) {
            popularProducts = await Product.find({ status: 'active' })
                .sort({ createdAt: -1 })
                .limit(8);
        }
        
        // Format products
        const formattedProducts = popularProducts.map(product => {
            let imageUrl = product.imageUrl || '';
            if (imageUrl && !imageUrl.startsWith('http')) {
                if (!imageUrl.startsWith('/')) {
                    imageUrl = '/' + imageUrl;
                }
            }
            
            return {
                _id: product._id,
                id: product._id,
                name: product.name,
                productName: product.name,
                brand: 'Our Store',
                rating: 4.5,
                price: product.price || 0,
                currentPrice: product.price || 0,
                oldPrice: product.oldPrice || 0,
                originalPrice: product.oldPrice || 0,
                imageUrl: imageUrl,
                image: imageUrl,
                category: product.category || 'Uncategorized',
                description: product.description || '',
                stock: product.stock || 0,
                isPopular: true
            };
        });
        
        res.json(formattedProducts);
        
    } catch (err) {
        console.error('Error in getPopularProducts:', err);
        next(err);
    }
}

// Check product stock
export const checkProductStock = async (req, res) => {
    try {
        const { id } = req.params;
        
        const product = await Product.findById(id);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }
        
        // Calculate available stock (excluding reserved)
        const availableStock = product.stock - product.reservedStock;
        
        res.json({
            success: true,
            stock: product.stock,
            availableStock: availableStock > 0 ? availableStock : 0,
            reservedStock: product.reservedStock,
            productId: product._id,
            productName: product.name,
            status: product.status,
            minStockLevel: product.minStockLevel
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// Update product stock (when adding to cart)
export const updateProductStock = async (req, res) => {
    try {
        const { id } = req.params;
        const { quantity, action = 'reserve' } = req.body; // action: 'reserve', 'sell', 'restore'
        
        const product = await Product.findById(id);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }
        
        let message = '';
        let newStock = product.stock;
        let newReservedStock = product.reservedStock;
        
        switch(action) {
            case 'reserve':
                // Reserve stock when adding to cart
                if (product.stock - product.reservedStock < quantity) {
                    return res.status(400).json({
                        success: false,
                        message: `Insufficient stock. Available: ${product.stock - product.reservedStock}`
                    });
                }
                newReservedStock = product.reservedStock + quantity;
                message = 'Stock reserved successfully';
                break;
                
            case 'sell':
                // Final sale - reduce stock and clear reserved
                if (product.stock < quantity) {
                    return res.status(400).json({
                        success: false,
                        message: `Insufficient stock. Available: ${product.stock}`
                    });
                }
                newStock = product.stock - quantity;
                newReservedStock = Math.max(0, product.reservedStock - quantity);
                product.soldCount += quantity;
                product.salesCount += quantity;
                message = 'Stock sold successfully';
                break;
                
            case 'restore':
                // Restore reserved stock when removing from cart
                newReservedStock = Math.max(0, product.reservedStock - quantity);
                message = 'Stock restored successfully';
                break;
                
            default:
                return res.status(400).json({
                    success: false,
                    message: 'Invalid action'
                });
        }
        
        // Update product
        product.stock = newStock;
        product.reservedStock = newReservedStock;
        
        // Update status if stock becomes 0
        if (product.stock === 0) {
            product.status = 'out-of-stock';
        } else if (product.stock <= product.minStockLevel) {
            product.status = 'active'; // Still active but low
        } else {
            product.status = 'active';
        }
        
        await product.save();
        
        res.json({
            success: true,
            message,
            stock: product.stock,
            availableStock: product.stock - product.reservedStock,
            reservedStock: product.reservedStock,
            soldCount: product.soldCount,
            status: product.status
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// Update product information
export const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        
        // If stock is being updated, update lastRestocked
        if (updates.stock !== undefined) {
            updates.lastRestocked = Date.now();
        }
        
        const product = await Product.findByIdAndUpdate(
            id,
            updates,
            { new: true, runValidators: true }
        );
        
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }
        
        res.json({
            success: true,
            message: 'Product updated successfully',
            product
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// Get low stock products
export const getLowStockProducts = async (req, res) => {
    try {
        const lowStockProducts = await Product.find({
            stock: { $lte: { $min: ['$minStockLevel', 10] } },
            status: { $ne: 'out-of-stock' }
        }).sort({ stock: 1 });
        
        res.json({
            success: true,
            count: lowStockProducts.length,
            products: lowStockProducts
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// Bulk update stock (for restocking)
export const bulkUpdateStock = async (req, res) => {
    try {
        const { updates } = req.body; // Array of { productId, newStock }
        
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
                product.stock = update.newStock;
                product.lastRestocked = Date.now();
                
                // Update status
                if (product.stock === 0) {
                    product.status = 'out-of-stock';
                } else if (product.stock <= product.minStockLevel) {
                    product.status = 'active';
                } else {
                    product.status = 'active';
                }
                
                await product.save();
                results.push({
                    productId: update.productId,
                    success: true,
                    newStock: product.stock,
                    productName: product.name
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
            message: 'Bulk update completed',
            results
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}