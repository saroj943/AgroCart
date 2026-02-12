// addDailyBestSells.js
import mongoose from 'mongoose';
import DailyBestSell from './models/dailybestsells.js';
import 'dotenv/config';

const dailyBestProducts = [
  {
    name: "Apples 1Kg",
    price: 150,
    image: "/assets/project data/apples.jpg",
    sortOrder: 1,
    isActive: true
  },
  {
    name: "Potato 1Kg",
    price: 40,
    image: "/assets/project data/potato.jpg",
    sortOrder: 2,
    isActive: true
  },
  {
    name: "Tomato 1Kg",
    price: 60,
    image: "/assets/project data/tomato.jpg",
    sortOrder: 3,
    isActive: true
  },
  {
    name: "Coffee 500gram",
    price: 350,
    image: "/assets/project data/coffee.jpg",
    sortOrder: 4,
    isActive: true
  },
  {
    name: "Strawberries 1Kg",
    price: 250,
    image: "/assets/project data/strawberries.jpg",
    sortOrder: 5,
    isActive: true
  },
  {
    name: "Dragon Fruit 1Kg",
    price: 250,
    image: "/assets/project data/dragon fruit.jpg",
    sortOrder: 6,
    isActive: true
  },
  {
    name: "Cardamom 200gram",
    price: 420,
    image: "/assets/project data/cardamom.jpg",
    sortOrder: 7,
    isActive: true
  },
  {
    name: "Ghee 1Kg",
    price: 1000,
    image: "/assets/project data/ghee.jpg",
    sortOrder: 8,
    isActive: true
  },
  {
    name: "Apple Wine 1 Bottle",
    price: 650,
    image: "/assets/project data/apple wine.jpg",
    sortOrder: 9,
    isActive: true
  },
  {
    name: "Ashwagandha 500gram",
    price: 320,
    image: "/assets/project data/ashwagandha.jpg",
    sortOrder: 10,
    isActive: true
  },
  {
    name: "Oyster Mushroom 1Kg",
    price: 200,
    image: "/assets/project data/oyster mushroom.jpg",
    sortOrder: 11,
    isActive: true
  },
  {
    name: "Yarsagumba 100gram",
    price: 4500,
    image: "/assets/project data/yarsagumba.jpg",
    sortOrder: 12,
    isActive: true
  },
  {
    name: "30m Drip Irrigation Kit",
    price: 7500,
    image: "/assets/project data/30m drip irrigation.jpg",
    sortOrder: 13,
    isActive: true
  },
  {
    name: "Power Tiller",
    price: 40000,
    image: "/assets/project data/Power Tiller.jpg",
    sortOrder: 14,
    isActive: true
  },
  {
    name: "Mini Tractor",
    price: 320000,
    image: "/assets/project data/mini tractor.jpg",
    sortOrder: 15,
    isActive: true
  },
  {
    name: "4ft Notched Disc Harrow",
    price: 22000,
    image: "/assets/project data/4ft notched disc harrow.jpg",
    sortOrder: 16,
    isActive: true
  }
];

const addData = async () => {
  try {
    console.log('✅ Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/agrocart');
    console.log('✅ Connected to MongoDB');
    
    // Clear existing data
    await DailyBestSell.deleteMany({});
    console.log('🔄 Updating daily best sells...');
    
    // Add new data
    await DailyBestSell.insertMany(dailyBestProducts);
    console.log(`✅ Added ${dailyBestProducts.length} agricultural products to daily best sells`);
    
    // Verify
    const count = await DailyBestSell.countDocuments();
    console.log(`📦 Total products in daily best sells: ${count}`);
    
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

addData();