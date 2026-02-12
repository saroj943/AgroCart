import { Product } from '../models/productModel.js';

// Helper function for consistent image URLs
const getProperImageUrl = (imagePath) => {
  if (!imagePath || imagePath === '') {
    return 'https://via.placeholder.com/300x200?text=Product';
  }
  
  if (imagePath.startsWith('http')) {
    return imagePath;
  }
  
  // Trim and return local path
  return imagePath.trim();
};

// Get products by category
export const getProductsByCategory = async (req, res) => {
    try {
        const { category } = req.params;
        const limit = parseInt(req.query.limit) || 3; // Default 3 products per section
        
        let query = {};
        let sort = { createdAt: -1 };
        
        // Define logic for each category
        switch(category) {
            case 'top-selling':
                query = { tags: 'top-selling' };
                sort = { salesCount: -1, createdAt: -1 };
                break;
            case 'trending':
                query = { tags: 'trending' };
                sort = { rating: -1, createdAt: -1 };
                break;
            case 'recently-added':
                query = { tags: 'recently-added' };
                sort = { createdAt: -1 };
                break;
            case 'top-rated':
                query = { tags: 'top-rated' };
                sort = { rating: -1, salesCount: -1 };
                break;
            default:
                return res.status(400).json({
                    success: false,
                    message: 'Invalid category. Use: top-selling, trending, recently-added, top-rated'
                });
        }
        
        // Get products
        let products = await Product.find(query)
            .sort(sort)
            .limit(limit);
        
        // If no tagged products found, get fallback based on category
        if (products.length === 0) {
            switch(category) {
                case 'top-selling':
                    // Get products with highest salesCount
                    products = await Product.find()
                        .sort({ salesCount: -1, createdAt: -1 })
                        .limit(limit);
                    break;
                case 'trending':
                    // Get products with highest rating created in last 30 days
                    const thirtyDaysAgo = new Date();
                    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                    products = await Product.find({ createdAt: { $gte: thirtyDaysAgo } })
                        .sort({ rating: -1 })
                        .limit(limit);
                    break;
                case 'recently-added':
                    // Get latest products
                    products = await Product.find()
                        .sort({ createdAt: -1 })
                        .limit(limit);
                    break;
                case 'top-rated':
                    // Get highest rated products
                    products = await Product.find()
                        .sort({ rating: -1 })
                        .limit(limit);
                    break;
            }
        }
        
        // Format response
        const formattedProducts = products.map(product => ({
            _id: product._id,
            id: product._id,
            name: product.name,
            rating: product.rating || 4.0,
            currentPrice: product.price || 0,
            originalPrice: product.oldPrice || 0,
            image: getProperImageUrl(product.imageUrl),
            category: product.category || 'Uncategorized',
            tags: product.tags || []
        }));
        
        res.json(formattedProducts);
        
    } catch (error) {
        console.error(`Error fetching ${req.params.category} products:`, error);
        res.status(500).json({
            success: false,
            message: `Error fetching ${req.params.category} products`,
            error: error.message
        });
    }
};

// Get all categorized products at once (for your 4-column component)
export const getAllCategorizedProducts = async (req, res) => {
    try {
        // Define categories and their queries
        const categories = [
            { key: 'top-selling', tag: 'top-selling', sort: { salesCount: -1 } },
            { key: 'trending', tag: 'trending', sort: { rating: -1 } },
            { key: 'recently-added', tag: 'recently-added', sort: { createdAt: -1 } },
            { key: 'top-rated', tag: 'top-rated', sort: { rating: -1 } }
        ];
        
        const result = {};
        
        // Fetch products for each category in parallel
        await Promise.all(categories.map(async ({ key, tag, sort }) => {
            try {
                // Try to get tagged products first
                let products = await Product.find({ tags: tag })
                    .sort(sort)
                    .limit(3);
                
                // Fallback if no tagged products
                if (products.length === 0) {
                    switch(key) {
                        case 'top-selling':
                            products = await Product.find().sort({ salesCount: -1 }).limit(3);
                            break;
                        case 'trending':
                            products = await Product.find().sort({ rating: -1, createdAt: -1 }).limit(3);
                            break;
                        case 'recently-added':
                            products = await Product.find().sort({ createdAt: -1 }).limit(3);
                            break;
                        case 'top-rated':
                            products = await Product.find().sort({ rating: -1 }).limit(3);
                            break;
                    }
                }
                
                // Format products
                result[key] = products.map(product => ({
                    _id: product._id,
                    id: product._id,
                    name: product.name,
                    rating: product.rating || 4.0,
                    currentPrice: product.price || 0,
                    originalPrice: product.oldPrice || 0,
                    image: getProperImageUrl(product.imageUrl),
                    category: product.category || 'Uncategorized'
                }));
                
            } catch (err) {
                console.error(`Error fetching ${key} products:`, err);
                result[key] = []; // Return empty array on error
            }
        }));
        
        res.json({
            success: true,
            data: result
        });
        
    } catch (error) {
        console.error('Error fetching all categorized products:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching categorized products',
            error: error.message
        });
    }
};