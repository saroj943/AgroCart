import mongoose from 'mongoose';
import 'dotenv/config';
import { Product } from './models/productModel.js';

const sampleProducts = [
    // TOP SELLING AGRICULTURAL PRODUCTS
    {
        name: "4ft Notched Disc Harrow",
        description: "Heavy-duty disc harrow for soil preparation",
        category: "Equipment",
        price: 22000,
        imageUrl: "/assets/project data/4ft notched disc harrow.jpg",
        tags: ["top-selling", "popular"],
        salesCount: 150,
        stock: 10,
        status: "active"
    },
    {
        name: "Power Tiller",
        description: "Agricultural power tiller for land preparation",
        category: "Equipment",
        price: 40000,
        imageUrl: "/assets/project data/Power Tiller.jpg",
        tags: ["top-selling", "trending"],
        salesCount: 120,
        stock: 8,
        status: "active"
    },
    {
        name: "Mini Tractor",
        description: "Compact tractor for small farms",
        category: "Equipment",
        price: 320000,
        imageUrl: "/assets/project data/mini tractor.jpg",
        tags: ["top-selling"],
        salesCount: 95,
        stock: 5,
        status: "active"
    },

    // TRENDING PRODUCTS
    {
        name: "30m Drip Irrigation Kit",
        description: "Complete drip irrigation system",
        category: "Irrigation",
        price: 7500,
        imageUrl: "/assets/project data/30m drip irrigation.jpg",
        tags: ["trending"],
        salesCount: 80,
        stock: 12,
        status: "active"
    },
    {
        name: "Dragon Fruit 1Kg",
        description: "Exotic dragon fruit with vibrant color",
        category: "Fruits",
        price: 250,
        imageUrl: "/assets/project data/dragon fruit.jpg",
        tags: ["trending", "top-rated"],
        salesCount: 65,
        stock: 200,
        status: "active"
    },
    {
        name: "Apple Wine 1 Bottle",
        description: "Homemade apple wine",
        category: "Beverages",
        price: 650,
        imageUrl: "/assets/project data/apple wine.jpg",
        tags: ["trending"],
        salesCount: 110,
        stock: 75,
        status: "active"
    },

    // RECENTLY ADDED PRODUCTS
    {
        name: "Yarsagumba 100gram",
        description: "Medicinal caterpillar fungus",
        category: "Medicinal",
        price: 4500,
        imageUrl: "/assets/project data/yarsagumba.jpg",
        tags: ["recently-added"],
        salesCount: 30,
        stock: 18,
        status: "active"
    },
    {
        name: "Oyster Mushroom 1Kg",
        description: "Fresh oyster mushrooms",
        category: "Mushrooms",
        price: 200,
        imageUrl: "/assets/project data/oyster mushroom.jpg",
        tags: ["recently-added"],
        salesCount: 45,
        stock: 90,
        status: "active"
    },
    {
        name: "Ashwagandha 500gram",
        description: "Medicinal ashwagandha roots",
        category: "Medicinal",
        price: 320,
        imageUrl: "/assets/project data/ashwagandha.jpg",
        tags: ["recently-added"],
        salesCount: 55,
        stock: 160,
        status: "active"
    },

    // TOP RATED PRODUCTS
    {
        name: "Strawberries 1Kg",
        description: "Fresh organic strawberries",
        category: "Fruits",
        price: 250,
        imageUrl: "/assets/project data/strawberries.jpg",
        tags: ["top-rated"],
        salesCount: 140,
        stock: 70,
        status: "active"
    },
    {
        name: "Cardamom 200gram",
        description: "Green cardamom pods",
        category: "Spices",
        price: 420,
        imageUrl: "/assets/project data/cardamom.jpg",
        tags: ["top-rated", "trending"],
        salesCount: 200,
        stock: 50,
        status: "active"
    },
    {
        name: "Ghee 1Kg",
        description: "Pure clarified butter",
        category: "Dairy",
        price: 1000,
        imageUrl: "/assets/project data/ghee.jpg",
        tags: ["top-rated", "top-selling"],
        salesCount: 180,
        stock: 110,
        status: "active"
    },

    // DAILY BEST SELLS
    {
        name: "Coffee 500gram",
        description: "Fresh coffee beans",
        category: "Beverages",
        price: 350,
        imageUrl: "/assets/project data/coffee.jpg",
        tags: ["daily-best"],
        salesCount: 300,
        stock: 60,
        status: "active"
    },
    {
        name: "Tomato 1Kg",
        description: "Fresh red tomatoes",
        category: "Vegetables",
        price: 60,
        imageUrl: "/assets/project data/tomato.jpg",
        tags: ["daily-best"],
        salesCount: 250,
        stock: 85,
        status: "active"
    },

    // POPULAR PRODUCTS
    {
        name: "Apples 1Kg",
        description: "Fresh organic apples",
        category: "Fruits",
        price: 150,
        imageUrl: "/assets/project data/apples.jpg",
        tags: ["popular", "top-rated"],
        salesCount: 400,
        stock: 200,
        status: "active"
    },
    {
        name: "Potato 1Kg",
        description: "Fresh potatoes",
        category: "Vegetables",
        price: 40,
        imageUrl: "/assets/project data/potato.jpg",
        tags: ["popular"],
        salesCount: 350,
        stock: 150,
        status: "active"
    }
];

const seedDatabase = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Database connected');
        
        // Clear existing products
        await Product.deleteMany({});
        console.log('🔄 Updating agricultural products...');
        
        // Insert sample products
        await Product.insertMany(sampleProducts);
        console.log(`✅ Successfully added ${sampleProducts.length} agricultural products`);
        
        process.exit(0);
        
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
};

seedDatabase();