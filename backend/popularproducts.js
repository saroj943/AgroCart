// backend/addPopularProducts.js
import mongoose from 'mongoose';
import { Product } from './models/productModel.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// AGRICULTURAL POPULAR PRODUCTS
const popularProductsData = [
  {
    name: "Apples 1Kg",
    description: "Fresh organic apples, crisp and juicy",
    category: "Fruits",
    price: 150,
    imageUrl: "/assets/project data/apples.jpg",
    isPopular: true
  },
  {
    name: "Potato 1Kg",
    description: "Fresh potatoes, versatile for cooking",
    category: "Vegetables",
    price: 40,
    imageUrl: "/assets/project data/potato.jpg",
    isPopular: true
  },
  {
    name: "Tomato 1Kg",
    description: "Fresh red tomatoes, perfect for salads",
    category: "Vegetables",
    price: 60,
    imageUrl: "/assets/project data/tomato.jpg",
    isPopular: true
  },
  {
    name: "Coffee 500gram",
    description: "Fresh coffee beans",
    category: "Beverages",
    price: 350,
    imageUrl: "/assets/project data/coffee.jpg",
    isPopular: true
  },
  {
    name: "Strawberries 1Kg",
    description: "Fresh organic strawberries",
    category: "Fruits",
    price: 250,
    imageUrl: "/assets/project data/strawberries.jpg",
    isPopular: true
  },
  {
    name: "Dragon Fruit 1Kg",
    description: "Exotic dragon fruit with vibrant color",
    category: "Fruits",
    price: 250,
    imageUrl: "/assets/project data/dragon fruit.jpg",
    isPopular: true
  },
  {
    name: "Cardamom 200gram",
    description: "Green cardamom pods",
    category: "Spices",
    price: 420,
    imageUrl: "/assets/project data/cardamom.jpg",
    isPopular: true
  },
  {
    name: "Ghee 1Kg",
    description: "Pure clarified butter",
    category: "Dairy",
    price: 1000,
    imageUrl: "/assets/project data/ghee.jpg",
    isPopular: true
  },
  {
    name: "Apple Wine 1 Bottle",
    description: "Homemade apple wine",
    category: "Beverages",
    price: 650,
    imageUrl: "/assets/project data/apple wine.jpg",
    isPopular: true
  },
  {
    name: "4ft Notched Disc Harrow",
    description: "Heavy-duty disc harrow for soil preparation",
    category: "Equipment",
    price: 22000,
    imageUrl: "/assets/project data/4ft notched disc harrow.jpg",
    isPopular: true
  }
];

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    process.exit(1);
  }
}

async function addPopularProducts() {
  try {
    // Connect to database
    await connectDB();
    
    console.log('🚀 Adding Popular Agricultural Products...');
    console.log('========================================');
    console.log(`📦 Total popular products: ${popularProductsData.length}`);
    console.log('========================================\n');
    
    // Add popular products
    let addedCount = 0;
    let errors = [];
    
    for (const productData of popularProductsData) {
      try {
        // Check if product already exists
        const exists = await Product.findOne({ 
          name: productData.name
        });
        
        if (exists) {
          // Update existing product with isPopular flag
          await Product.findByIdAndUpdate(exists._id, {
            isPopular: true
          });
        } else {
          // Create new product
          const product = new Product(productData);
          await product.save();
          addedCount++;
        }
        
      } catch (error) {
        console.error(`❌ Error adding "${productData.name}":`, error.message);
        errors.push({ name: productData.name, error: error.message });
      }
    }
    
    console.log('\n========================================');
    console.log('🎉 AGRICULTURAL POPULAR PRODUCTS ADDED!');
    console.log('========================================');
    console.log(`📊 Added: ${addedCount} products`);
    
    if (errors.length > 0) {
      console.log(`❌ Errors: ${errors.length} products failed`);
    }
    
    // Show statistics
    const popularCount = await Product.countDocuments({ isPopular: true });
    const totalCount = await Product.countDocuments();
    
    console.log(`\n📦 Total popular products in database: ${popularCount}`);
    console.log(`📦 Total all products in database: ${totalCount}`);
    
    console.log('\n🔌 Database connection closed');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    // Close connection
    mongoose.connection.close();
  }
}

// Run the function
addPopularProducts();