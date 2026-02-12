import DailyBestSell from '../models/dailybestsells.js';
import { Product } from '../models/productModel.js'; // Import Product model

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

// Get all daily best sells
export const getDailyBestSells = async (req, res) => {
  try {
    // First try to get from DailyBestSell collection
    let dailyBestProducts = await DailyBestSell.find({ isActive: true })
      .sort({ sortOrder: 1, createdAt: -1 })
      .limit(8);
    
    // If no daily best sells exist, get from regular products
    if (!dailyBestProducts || dailyBestProducts.length === 0) {
      dailyBestProducts = await Product.find()
        .sort({ createdAt: -1 })
        .limit(8);
      
      // If we got products from Product model, transform them
      if (dailyBestProducts && dailyBestProducts.length > 0) {
        dailyBestProducts = dailyBestProducts.map(product => ({
          _id: product._id,
          name: product.name,
          price: product.price,
          oldPrice: product.oldPrice,
          imageUrl: getProperImageUrl(product.imageUrl),
          category: product.category,
          rating: 4.5, // Default rating
          isActive: true,
          sortOrder: 1
        }));
      }
    }
    
    // If still no products, create mock data for testing (using YOUR images)
    if (!dailyBestProducts || dailyBestProducts.length === 0) {
      dailyBestProducts = [
        {
          _id: 'mock-1',
          name: 'Coffee',
          price: 350,
          oldPrice: 400,
          rating: 4.7,
          imageUrl: '/assets/project data/coffee.jpg',
          category: 'Beverages',
          isActive: true,
          sortOrder: 1
        },
        {
          _id: 'mock-2',
          name: 'Strawberries',
          price: 250,
          oldPrice: 300,
          rating: 4.9,
          imageUrl: '/assets/project data/strawberries.jpg',
          category: 'Fruits',
          isActive: true,
          sortOrder: 2
        },
        {
          _id: 'mock-3',
          name: 'Cardamom',
          price: 420,
          oldPrice: 500,
          rating: 4.8,
          imageUrl: '/assets/project data/cardamom.jpg',
          category: 'Spices',
          isActive: true,
          sortOrder: 3
        },
        {
          _id: 'mock-4',
          name: 'Tomato',
          price: 60,
          oldPrice: 80,
          rating: 4.8,
          imageUrl: '/assets/project data/tomato.jpg',
          category: 'Vegetables',
          isActive: true,
          sortOrder: 4
        }
      ];
    }
    
    // Return in the format your frontend expects
    res.status(200).json(dailyBestProducts);
    
  } catch (error) {
    console.error('Error fetching daily best sells:', error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};

// Get single product by ID
export const getDailyBestSellById = async (req, res) => {
  try {
    const product = await DailyBestSell.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};

// Create new daily best sell product
export const createDailyBestSell = async (req, res) => {
  try {
    const product = new DailyBestSell(req.body);
    await product.save();
    
    res.status(201).json({
      success: true,
      data: product
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Validation Error',
      error: error.message
    });
  }
};

// Update product
export const updateDailyBestSell = async (req, res) => {
  try {
    const product = await DailyBestSell.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: product
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Validation Error',
      error: error.message
    });
  }
};

// Delete product
export const deleteDailyBestSell = async (req, res) => {
  try {
    const product = await DailyBestSell.findByIdAndDelete(req.params.id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};