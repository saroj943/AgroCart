// backend/addProducts.js
import mongoose from 'mongoose';
import { Product } from './models/productModel.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const sampleProducts = [
  // ========== AGRICULTURAL EQUIPMENT ==========
  {
    name: "4ft Notched Disc Harrow",
    description: "Heavy-duty disc harrow for soil preparation",
    category: "Equipment",
    price: 22000,
    image: "/assets/project data/4ft notched disc harrow.jpg",
    tags: ["top-selling", "popular"],
    salesCount: 150,
    stock: 10,
    minStockLevel: 2,
    status: "active",
    isPopular: true
  },
  {
    name: "4 Stroke Grass Cutter",
    description: "Powerful grass cutter for lawn maintenance",
    category: "Equipment",
    price: 15500,
    image: "/assets/project data/4stroke grass cutter.jpg",
    stock: 8,
    minStockLevel: 2,
    status: "active"
  },
  {
    name: "Big Chainsaw",
    description: "Heavy-duty chainsaw for tree cutting",
    category: "Equipment",
    price: 13000,
    image: "/assets/project data/big chainsaw.jpg",
    stock: 12,
    minStockLevel: 3,
    status: "active"
  },
  {
    name: "Power Tiller",
    description: "Agricultural power tiller for land preparation",
    category: "Equipment",
    price: 40000,
    image: "/assets/project data/Power Tiller.jpg",
    tags: ["top-selling", "trending"],
    salesCount: 120,
    stock: 8,
    minStockLevel: 2,
    status: "active",
    isPopular: true
  },
  {
    name: "Mini Tractor",
    description: "Compact tractor for small farms",
    category: "Equipment",
    price: 320000,
    image: "/assets/project data/mini tractor.jpg",
    tags: ["top-selling"],
    salesCount: 95,
    stock: 5,
    minStockLevel: 1,
    status: "active",
    isPopular: true
  },
  {
    name: "Rotavator",
    description: "Rotary tiller for soil cultivation",
    category: "Equipment",
    price: 25000,
    image: "/assets/project data/Rotavator.jpg",
    stock: 15,
    minStockLevel: 3,
    status: "active"
  },
  {
    name: "Disc Plough",
    description: "Disc plough for primary tillage",
    category: "Equipment",
    price: 19500,
    image: "/assets/project data/disc plough.jpg",
    stock: 10,
    minStockLevel: 2,
    status: "active"
  },
  {
    name: "Chaff Cutter",
    description: "Machine for cutting fodder",
    category: "Equipment",
    price: 10500,
    image: "/assets/project data/chaff cutter.jpg",
    stock: 8,
    minStockLevel: 2,
    status: "active"
  },
  {
    name: "Reaper Machine",
    description: "Crop reaper for harvesting",
    category: "Equipment",
    price: 28500,
    image: "/assets/project data/Reaper Machine.jpg",
    stock: 7,
    minStockLevel: 2,
    status: "active"
  },
  {
    name: "Multi Crop Thresher",
    description: "Thresher for multiple crops",
    category: "Equipment",
    price: 25000,
    image: "/assets/project data/multi crop thresher.jpg",
    stock: 9,
    minStockLevel: 2,
    status: "active"
  },

  // ========== IRRIGATION EQUIPMENT ==========
  {
    name: "30m Drip Irrigation Kit",
    description: "Complete drip irrigation system",
    category: "Irrigation",
    price: 7500,
    image: "/assets/project data/30m drip irrigation.jpg",
    tags: ["trending"],
    salesCount: 80,
    stock: 12,
    minStockLevel: 3,
    status: "active",
    isPopular: true
  },
  {
    name: "Drip Irrigation Kit 20m",
    description: "Basic drip irrigation setup",
    category: "Irrigation",
    price: 4200,
    image: "/assets/project data/drip irrigation kit.jpg",
    stock: 20,
    minStockLevel: 4,
    status: "active"
  },
  {
    name: "Water Sprinkler",
    description: "Garden sprinkler for irrigation",
    category: "Irrigation",
    price: 950,
    image: "/assets/project data/water sprinkler.jpg",
    stock: 25,
    minStockLevel: 5,
    status: "active"
  },
  {
    name: "Garden Hose",
    description: "Flexible garden hose pipe",
    category: "Irrigation",
    price: 650,
    image: "/assets/project data/garden hose.jpg",
    stock: 30,
    minStockLevel: 6,
    status: "active"
  },
  {
    name: "Water Pump",
    description: "Agricultural water pump",
    category: "Irrigation",
    price: 6800,
    image: "/assets/project data/water pump.jpg",
    stock: 15,
    minStockLevel: 3,
    status: "active"
  },
  {
    name: "Rotary Sprinkler",
    description: "Rotating sprinkler for large areas",
    category: "Irrigation",
    price: 1250,
    image: "/assets/project data/rotatary sprinkle.jpg",
    stock: 18,
    minStockLevel: 4,
    status: "active"
  },

  // ========== SPRAYERS & PROTECTIVE GEAR ==========
  {
    name: "Big Machine Sprayer",
    description: "Large capacity agricultural sprayer",
    category: "Equipment",
    price: 10500,
    image: "/assets/project data/big machine sprayer.jpg",
    stock: 10,
    minStockLevel: 2,
    status: "active"
  },
  {
    name: "Knapsack Sprayer",
    description: "Backpack sprayer for pesticides",
    category: "Equipment",
    price: 2200,
    image: "/assets/project data/knapsack Sprayer.jpg",
    stock: 15,
    minStockLevel: 3,
    status: "active"
  },
  {
    name: "Hand Sprayer",
    description: "Manual hand sprayer",
    category: "Equipment",
    price: 650,
    image: "/assets/project data/hand sprayer.jpg",
    stock: 25,
    minStockLevel: 5,
    status: "active"
  },
  {
    name: "Beekeeping Mask",
    description: "Protective mask for beekeeping",
    category: "Protective Gear",
    price: 950,
    image: "/assets/project data/beekeeping mask.jpg",
    stock: 20,
    minStockLevel: 4,
    status: "active"
  },
  {
    name: "Gas Mask",
    description: "Chemical protection mask",
    category: "Protective Gear",
    price: 1200,
    image: "/assets/project data/gas mask.jpg",
    stock: 15,
    minStockLevel: 3,
    status: "active"
  },
  {
    name: "Personal Protective Kit",
    description: "Complete farming safety kit",
    category: "Protective Gear",
    price: 2100,
    image: "/assets/project data/personal protective kit.jpg",
    stock: 12,
    minStockLevel: 3,
    status: "active"
  },
  {
    name: "Hand Gloves",
    description: "Protective farming gloves",
    category: "Protective Gear",
    price: 250,
    image: "/assets/project data/hand gloves.jpg",
    stock: 50,
    minStockLevel: 10,
    status: "active"
  },

  // ========== HAND TOOLS ==========
  {
    name: "Kodalo (Spade)",
    description: "Traditional Nepali farming tool",
    category: "Tools",
    price: 650,
    image: "/assets/project data/kodalo.jpg",
    stock: 30,
    minStockLevel: 6,
    status: "active"
  },
  {
    name: "Sickle",
    description: "Traditional harvesting sickle",
    category: "Tools",
    price: 350,
    image: "/assets/project data/sickle.jpg",
    stock: 40,
    minStockLevel: 8,
    status: "active"
  },
  {
    name: "Pickaxe",
    description: "Heavy-duty pickaxe",
    category: "Tools",
    price: 1000,
    image: "/assets/project data/pickaxe.jpg",
    stock: 25,
    minStockLevel: 5,
    status: "active"
  },
  {
    name: "Scythe",
    description: "Traditional grass cutting tool",
    category: "Tools",
    price: 1250,
    image: "/assets/project data/Scythe.jpg",
    stock: 20,
    minStockLevel: 4,
    status: "active"
  },
  {
    name: "Hand Trowel",
    description: "Gardening hand trowel",
    category: "Tools",
    price: 250,
    image: "/assets/project data/hand trowel.jpg",
    stock: 35,
    minStockLevel: 7,
    status: "active"
  },
  {
    name: "Garden Rake",
    description: "Steel garden rake",
    category: "Tools",
    price: 500,
    image: "/assets/project data/garden rake.png",
    stock: 30,
    minStockLevel: 6,
    status: "active"
  },
  {
    name: "Pruning Shears",
    description: "Gardening pruning scissors",
    category: "Tools",
    price: 400,
    image: "/assets/project data/pruning shears.jpg",
    stock: 25,
    minStockLevel: 5,
    status: "active"
  },
  {
    name: "Dibber",
    description: "Planting dibber tool",
    category: "Tools",
    price: 200,
    image: "/assets/project data/dibber.jpg",
    stock: 40,
    minStockLevel: 8,
    status: "active"
  },

  // ========== SEEDS & SEEDLINGS ==========
  {
    name: "Apple Seedling 6 pics",
    description: "Healthy apple plant seedling",
    category: "Plants",
    price: 250,
    image: "/assets/project data/apple seedling.jpg",
    stock: 100,
    minStockLevel: 20,
    status: "active"
  },
  {
    name: "Banana Seedling 6 pics",
    description: "Banana plant sapling",
    category: "Plants",
    price: 120,
    image: "/assets/project data/banana seedling.jpg",
    stock: 120,
    minStockLevel: 24,
    status: "active"
  },
  {
    name: "Mango Seedling 6 pics",
    description: "Mango plant seedling",
    category: "Plants",
    price: 200,
    image: "/assets/project data/mango seedling.jpg",
    stock: 80,
    minStockLevel: 16,
    status: "active"
  },
  {
    name: "Tomato Seedling 6 pics",
    description: "Tomato plant seedling",
    category: "Plants",
    price: 40,
    image: "/assets/project data/tomato seedling.jpg",
    stock: 150,
    minStockLevel: 30,
    status: "active"
  },
  {
    name: "Cabbage Seedling 6 pics",
    description: "Cabbage plant seedling",
    category: "Plants",
    price: 30,
    image: "/assets/project data/cabbage seedling.jpg",
    stock: 200,
    minStockLevel: 40,
    status: "active"
  },
  {
    name: "Onion Seedling 12 pics",
    description: "Onion plant seedling",
    category: "Plants",
    price: 25,
    image: "/assets/project data/onion seedling.jpg",
    stock: 180,
    minStockLevel: 36,
    status: "active"
  },
  {
    name: "Dragon Fruit Seedling 6 pics",
    description: "Exotic dragon fruit plant",
    category: "Plants",
    price: 400,
    image: "/assets/project data/dragon fruit seedling.jpg",
    stock: 60,
    minStockLevel: 12,
    status: "active"
  },
  {
    name: "Jackfruit Seedling 6 pics",
    description: "Jackfruit plant seedling",
    category: "Plants",
    price: 280,
    image: "/assets/project data/jackfruit seedling.jpg",
    stock: 70,
    minStockLevel: 14,
    status: "active"
  },
  {
    name: "Paddy Seeds 1 Bundle",
    description: "High quality paddy seeds",
    category: "Seeds",
    price: 95,
    image: "/assets/project data/paddy seeds.jpg",
    stock: 50,
    minStockLevel: 10,
    status: "active"
  },
  {
    name: "Bitter Gourd Seeds 200gram Packet",
    description: "Organic bitter gourd seeds",
    category: "Seeds",
    price: 65,
    image: "/assets/project data/bitter gourd seeds.jpg",
    stock: 45,
    minStockLevel: 9,
    status: "active"
  },

  // ========== FRUITS ==========
  {
    name: "Apples 1 Kg",
    description: "Fresh organic apples",
    category: "Fruits",
    price: 150,
    image: "/assets/project data/apples.jpg",
    tags: ["popular", "top-rated"],
    salesCount: 400,
    stock: 200,
    minStockLevel: 40,
    status: "active",
    isPopular: true
  },
  {
    name: "Avocados 1Kg",
    description: "Fresh ripe avocados",
    category: "Fruits",
    price: 200,
    image: "/assets/project data/avocados-1518880_640.jpg",
    stock: 80,
    minStockLevel: 16,
    status: "active"
  },
  {
    name: "Dragon Fruit 1Kg",
    description: "Exotic dragon fruit",
    category: "Fruits",
    price: 250,
    image: "/assets/project data/dragon fruit.jpg",
    tags: ["trending", "top-rated"],
    salesCount: 65,
    stock: 200,
    minStockLevel: 40,
    status: "active",
    isPopular: true
  },
  {
    name: "Guava 1Kg",
    description: "Fresh guava fruits",
    category: "Fruits",
    price: 95,
    image: "/assets/project data/guava.jpg",
    stock: 120,
    minStockLevel: 24,
    status: "active"
  },
  {
    name: "Kiwi 1Kg",
    description: "Imported kiwi fruit",
    category: "Fruits",
    price: 150,
    image: "/assets/project data/kiwi.jpg",
    stock: 90,
    minStockLevel: 18,
    status: "active"
  },
  {
    name: "Papaya 1Kg",
    description: "Sweet ripe papaya",
    category: "Fruits",
    price: 80,
    image: "/assets/project data/papaya.jpg",
    stock: 110,
    minStockLevel: 22,
    status: "active"
  },
  {
    name: "Pineapple 1Kg",
    description: "Fresh pineapple",
    category: "Fruits",
    price: 120,
    image: "/assets/project data/pineapple.jpg",
    stock: 95,
    minStockLevel: 19,
    status: "active"
  },
  {
    name: "Pomegranate 1Kg",
    description: "Fresh pomegranate",
    category: "Fruits",
    price: 150,
    image: "/assets/project data/pomegranate.jpg",
    stock: 85,
    minStockLevel: 17,
    status: "active"
  },
  {
    name: "Strawberries 1Kg",
    description: "Fresh organic strawberries",
    category: "Fruits",
    price: 250,
    image: "/assets/project data/strawberries.jpg",
    tags: ["top-rated"],
    salesCount: 140,
    stock: 70,
    minStockLevel: 14,
    status: "active",
    isPopular: true
  },

  // ========== VEGETABLES ==========
  {
    name: "Tomato 1Kg",
    description: "Fresh red tomatoes",
    category: "Vegetables",
    price: 60,
    image: "/assets/project data/tomato.jpg",
    tags: ["daily-best"],
    salesCount: 250,
    stock: 85,
    minStockLevel: 17,
    status: "active",
    isPopular: true
  },
  {
    name: "Potato 1Kg",
    description: "Fresh potatoes",
    category: "Vegetables",
    price: 40,
    image: "/assets/project data/potato.jpg",
    tags: ["popular"],
    salesCount: 350,
    stock: 150,
    minStockLevel: 30,
    status: "active",
    isPopular: true
  },
  {
    name: "Onion 1Kg",
    description: "Fresh onions",
    category: "Vegetables",
    price: 45,
    image: "/assets/project data/onion.jpg",
    stock: 130,
    minStockLevel: 26,
    status: "active"
  },
  {
    name: "Carrot 1Kg",
    description: "Fresh carrots",
    category: "Vegetables",
    price: 55,
    image: "/assets/project data/carrot.jpg",
    stock: 100,
    minStockLevel: 20,
    status: "active"
  },
  {
    name: "Cabbage 1Kg",
    description: "Fresh cabbage",
    category: "Vegetables",
    price: 30,
    image: "/assets/project data/cabbage.jpg",
    stock: 140,
    minStockLevel: 28,
    status: "active"
  },
  {
    name: "Cauliflower 1Kg",
    description: "Fresh cauliflower",
    category: "Vegetables",
    price: 45,
    image: "/assets/project data/cauliflower.jpg",
    stock: 95,
    minStockLevel: 19,
    status: "active"
  },
  {
    name: "Cucumber 1Kg",
    description: "Fresh cucumber",
    category: "Vegetables",
    price: 30,
    image: "/assets/project data/cucumber.jpg",
    stock: 110,
    minStockLevel: 22,
    status: "active"
  },
  {
    name: "Brinjal (Eggplant) 1Kg",
    description: "Fresh brinjal",
    category: "Vegetables",
    price: 55,
    image: "/assets/project data/brinjal.jpg",
    stock: 90,
    minStockLevel: 18,
    status: "active"
  },
  {
    name: "Bottle Gourd 1Kg",
    description: "Fresh bottle gourd",
    category: "Vegetables",
    price: 40,
    image: "/assets/project data/bottle gourd.jpg",
    stock: 105,
    minStockLevel: 21,
    status: "active"
  },
  {
    name: "Okra 1Kg",
    description: "Fresh okra/lady finger",
    category: "Vegetables",
    price: 70,
    image: "/assets/project data/okra.jpg",
    stock: 80,
    minStockLevel: 16,
    status: "active"
  },

  // ========== HERBS & SPICES ==========
  {
    name: "Ginger 500gram",
    description: "Fresh ginger root",
    category: "Spices",
    price: 95,
    image: "/assets/project data/ginger.jpg",
    stock: 60,
    minStockLevel: 12,
    status: "active"
  },
  {
    name: "Garlic 500gram",
    description: "Fresh garlic bulbs",
    category: "Spices",
    price: 80,
    image: "/assets/project data/garlic.jpg",
    stock: 75,
    minStockLevel: 15,
    status: "active"
  },
  {
    name: "Turmeric 500gram",
    description: "Fresh turmeric root",
    category: "Spices",
    price: 90,
    image: "/assets/project data/turmeric.jpg",
    stock: 65,
    minStockLevel: 13,
    status: "active"
  },
  {
    name: "Coriander 200gram",
    description: "Fresh coriander leaves",
    category: "Herbs",
    price: 25,
    image: "/assets/project data/coriander.jpg",
    stock: 120,
    minStockLevel: 24,
    status: "active"
  },
  {
    name: "Mint 200gram",
    description: "Fresh mint leaves",
    category: "Herbs",
    price: 30,
    image: "/assets/project data/mint.jpg",
    stock: 100,
    minStockLevel: 20,
    status: "active"
  },
  {
    name: "Fenugreek 200gram",
    description: "Fresh fenugreek leaves",
    category: "Herbs",
    price: 25,
    image: "/assets/project data/fenugreek.jpg",
    stock: 90,
    minStockLevel: 18,
    status: "active"
  },
  {
    name: "Cinnamon 200gram",
    description: "Cinnamon sticks",
    category: "Spices",
    price: 160,
    image: "/assets/project data/cinnamon.jpg",
    stock: 40,
    minStockLevel: 8,
    status: "active"
  },
  {
    name: "Cardamom 200gram",
    description: "Green cardamom pods",
    category: "Spices",
    price: 420,
    image: "/assets/project data/cardamom.jpg",
    tags: ["top-rated", "trending"],
    salesCount: 200,
    stock: 50,
    minStockLevel: 10,
    status: "active",
    isPopular: true
  },
  {
    name: "Bay Leaf 100gram",
    description: "Dried bay leaves",
    category: "Spices",
    price: 120,
    image: "/assets/project data/bay leaf.jpg",
    stock: 55,
    minStockLevel: 11,
    status: "active"
  },

  // ========== MUSHROOMS ==========
  {
    name: "Oyster Mushroom 1Kg",
    description: "Fresh oyster mushrooms",
    category: "Mushrooms",
    price: 200,
    image: "/assets/project data/oyster mushroom.jpg",
    tags: ["recently-added"],
    salesCount: 45,
    stock: 90,
    minStockLevel: 18,
    status: "active",
    isPopular: true
  },
  {
    name: "Button Mushroom 1Kg",
    description: "Fresh button mushrooms",
    category: "Mushrooms",
    price: 160,
    image: "/assets/project data/button mushroom.jpg",
    stock: 110,
    minStockLevel: 22,
    status: "active"
  },
  {
    name: "Shiitake Mushroom 1Kg",
    description: "Fresh shiitake mushrooms",
    category: "Mushrooms",
    price: 250,
    image: "/assets/project data/shiitake.jpg",
    stock: 70,
    minStockLevel: 14,
    status: "active"
  },
  {
    name: "Morel Mushroom 1Kg",
    description: "Exotic morel mushrooms",
    category: "Mushrooms",
    price: 650,
    image: "/assets/project data/morel mushroom.jpg",
    stock: 30,
    minStockLevel: 6,
    status: "active"
  },

  // ========== MEDICINAL PLANTS ==========
  {
    name: "Ashwagandha 500gram",
    description: "Medicinal ashwagandha roots",
    category: "Medicinal",
    price: 320,
    image: "/assets/project data/ashwagandha.jpg",
    tags: ["recently-added"],
    salesCount: 55,
    stock: 160,
    minStockLevel: 32,
    status: "active",
    isPopular: true
  },
  {
    name: "Tulsi (Holy Basil) 200gram",
    description: "Holy basil plant",
    category: "Medicinal",
    price: 80,
    image: "/assets/project data/tulsi.jpg",
    stock: 140,
    minStockLevel: 28,
    status: "active"
  },
  {
    name: "Aloe Vera 500gram",
    description: "Fresh aloe vera plant",
    category: "Medicinal",
    price: 120,
    image: "/assets/project data/aloevera.jpg",
    stock: 130,
    minStockLevel: 26,
    status: "active"
  },
  {
    name: "Yarsagumba 100gram",
    description: "Medicinal caterpillar fungus",
    category: "Medicinal",
    price: 4500,
    image: "/assets/project data/yarsagumba.jpg",
    tags: ["recently-added"],
    salesCount: 30,
    stock: 18,
    minStockLevel: 4,
    status: "active",
    isPopular: true
  },

  // ========== BEVERAGES ==========
  {
    name: "Apple Wine 1 Bottle",
    description: "Homemade apple wine",
    category: "Beverages",
    price: 650,
    image: "/assets/project data/apple wine.jpg",
    tags: ["trending"],
    salesCount: 110,
    stock: 75,
    minStockLevel: 15,
    status: "active",
    isPopular: true
  },
  {
    name: "Apricot Wine 1 Bottle",
    description: "Homemade apricot wine",
    category: "Beverages",
    price: 700,
    image: "/assets/project data/apricot wine.jpg",
    stock: 60,
    minStockLevel: 12,
    status: "active"
  },
  {
    name: "Coffee Beans 500gram",
    description: "Premium coffee beans",
    category: "Beverages",
    price: 500,
    image: "/assets/project data/coffee-beans-386096_640.jpg",
    stock: 85,
    minStockLevel: 17,
    status: "active"
  },
  {
    name: "Coffee 500gram",
    description: "Fresh coffee",
    category: "Beverages",
    price: 350,
    image: "/assets/project data/coffee.jpg",
    tags: ["daily-best"],
    salesCount: 300,
    stock: 60,
    minStockLevel: 12,
    status: "active",
    isPopular: true
  },

  // ========== FERTILIZERS ==========
  {
    name: "NPK Fertilizer 1Kg",
    description: "Complete NPK fertilizer",
    category: "Fertilizers",
    price: 1000,
    image: "/assets/project data/NPK fertilizer.jpg",
    stock: 45,
    minStockLevel: 9,
    status: "active"
  },
  {
    name: "Urea 1Kg",
    description: "Agricultural urea fertilizer",
    category: "Fertilizers",
    price: 750,
    image: "/assets/project data/urea.jpg",
    stock: 50,
    minStockLevel: 10,
    status: "active"
  },
  {
    name: "Di-Ammonium Phosphate 1Kg",
    description: "DAP fertilizer",
    category: "Fertilizers",
    price: 950,
    image: "/assets/project data/Di-Ammonium Phosphate.jpg",
    stock: 40,
    minStockLevel: 8,
    status: "active"
  },
  {
    name: "Farmyard Manure 1Kg",
    description: "Organic farmyard manure",
    category: "Fertilizers",
    price: 650,
    image: "/assets/project data/Farmyard Manure.jpg",
    stock: 55,
    minStockLevel: 11,
    status: "active"
  },
  {
    name: "Vermi Compost 1Kg",
    description: "Organic vermicompost",
    category: "Fertilizers",
    price: 600,
    image: "/assets/project data/vermi compost bin.jpg",
    stock: 60,
    minStockLevel: 12,
    status: "active"
  },

  // ========== BIOLOGICAL PRODUCTS ==========
  {
    name: "Azotobacter 1Kg",
    description: "Nitrogen fixing bacteria",
    category: "BioProducts",
    price: 250,
    image: "/assets/project data/Azotobacter.jpg",
    stock: 35,
    minStockLevel: 7,
    status: "active"
  },
  {
    name: "Trichoderma 1Kg",
    description: "Fungus for plant protection",
    category: "BioProducts",
    price: 280,
    image: "/assets/project data/Trichoderma.jpg",
    stock: 40,
    minStockLevel: 8,
    status: "active"
  },
  {
    name: "Mycorrhiza 1Kg",
    description: "Root enhancing fungus",
    category: "BioProducts",
    price: 320,
    image: "/assets/project data/Mycorrhiza.jpg",
    stock: 30,
    minStockLevel: 6,
    status: "active"
  },
  {
    name: "Rhizobium 1Kg",
    description: "Legume nitrogen fixing bacteria",
    category: "BioProducts",
    price: 230,
    image: "/assets/project data/Rhizobium.jpg",
    stock: 45,
    minStockLevel: 9,
    status: "active"
  },

  // ========== PESTICIDES ==========
  {
    name: "Neem Oil 200gram",
    description: "Organic neem oil pesticide",
    category: "Pesticides",
    price: 200,
    image: "/assets/project data/Neem Oil.jpg",
    stock: 65,
    minStockLevel: 13,
    status: "active"
  },
  {
    name: "Neem Cake Fertilizer 1Kg",
    description: "Neem cake fertilizer",
    category: "Pesticides",
    price: 160,
    image: "/assets/project data/Neem Cake.jpg",
    stock: 50,
    minStockLevel: 10,
    status: "active"
  },
  {
    name: "Cow Urine Mix 1Kg",
    description: "Organic pesticide from cow urine",
    category: "Pesticides",
    price: 120,
    image: "/assets/project data/Cow Urine Mix.jpg",
    stock: 70,
    minStockLevel: 14,
    status: "active"
  },

  // ========== DAIRY PRODUCTS ==========
  {
    name: "Ghee 1Kg",
    description: "Pure clarified butter",
    category: "Dairy",
    price: 1000,
    image: "/assets/project data/ghee.jpg",
    tags: ["top-rated", "top-selling"],
    salesCount: 180,
    stock: 110,
    minStockLevel: 22,
    status: "active",
    isPopular: true
  },

  // ========== PACKAGING & STORAGE ==========
  {
    name: "Jute Bags 5 pics",
    description: "Eco-friendly jute bags",
    category: "Packaging",
    price: 80,
    image: "/assets/project data/jute bags.jpg",
    stock: 200,
    minStockLevel: 40,
    status: "active"
  },
  {
    name: "Plastic Crates 1 pics",
    description: "Plastic storage crates",
    category: "Storage",
    price: 500,
    image: "/assets/project data/plastic crates.jpg",
    stock: 85,
    minStockLevel: 17,
    status: "active"
  },
  {
    name: "Grow Bags 10 pics",
    description: "Planting grow bags",
    category: "Planting",
    price: 40,
    image: "/assets/project data/grow bags.jpg",
    stock: 150,
    minStockLevel: 30,
    status: "active"
  },
  {
    name: "Nursery Tray 2 pics",
    description: "Seedling nursery tray",
    category: "Planting",
    price: 160,
    image: "/assets/project data/nursery tray.jpg",
    stock: 90,
    minStockLevel: 18,
    status: "active"
  },

  // ========== GRAINS & PULSES ==========
  {
    name: "Black Gram 1Kg",
    description: "Organic black gram",
    category: "Grains",
    price: 120,
    image: "/assets/project data/Black Gram.jpg",
    stock: 75,
    minStockLevel: 15,
    status: "active"
  },
  {
    name: "Horse Gram 1Kg",
    description: "Nutritional horse gram",
    category: "Grains",
    price: 100,
    image: "/assets/project data/Horse Gram.jpg",
    stock: 80,
    minStockLevel: 16,
    status: "active"
  },
  {
    name: "Mung Bean 1Kg",
    description: "Green mung beans",
    category: "Grains",
    price: 110,
    image: "/assets/project data/Mung Bean.jpg",
    stock: 85,
    minStockLevel: 17,
    status: "active"
  },
  {
    name: "Black Bean 1Kg",
    description: "Organic black beans",
    category: "Grains",
    price: 130,
    image: "/assets/project data/black bean.jpg",
    stock: 70,
    minStockLevel: 14,
    status: "active"
  }
];

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Database connected');
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    process.exit(1);
  }
}

async function addProducts() {
  try {
    // Connect to database
    if (!await connectDB()) return;
    
    console.log('📝 Updating product database with stock management...');
    
    // Clear existing products
    const deleteResult = await Product.deleteMany({});
    console.log(`🗑️ Cleared ${deleteResult.deletedCount} existing products`);
    
    // Add new products with stock management
    let successCount = 0;
    let errorCount = 0;
    
    for (const productData of sampleProducts) {
      try {
        // Ensure all required fields are set
        const productToAdd = {
          name: productData.name,
          description: productData.description,
          category: productData.category,
          price: productData.price,
          oldPrice: productData.oldPrice || null,
          imageUrl: productData.image,
          image: productData.image, // Keep for backward compatibility
          tags: productData.tags || [],
          salesCount: productData.salesCount || 0,
          stock: productData.stock || 10,
          minStockLevel: productData.minStockLevel || Math.ceil((productData.stock || 10) * 0.2),
          soldCount: productData.salesCount || 0, // Initialize with salesCount if available
          status: productData.status || 'active',
          isPopular: productData.isPopular || false,
          brand: productData.brand || 'Our Store',
          rating: productData.rating || 4.5,
          reservedStock: 0, // Initialize reserved stock
          lastRestocked: new Date()
        };
        
        const product = new Product(productToAdd);
        await product.save();
        successCount++;
        
        // Show stock info for expensive items
        if (productData.price > 10000) {
          console.log(`✅ Added: ${productData.name} | Price: Rs ${productData.price} | Stock: ${productToAdd.stock} | Min: ${productToAdd.minStockLevel}`);
        }
      } catch (error) {
        errorCount++;
        console.error(`❌ Error adding "${productData.name}": ${error.message}`);
      }
    }
    
    console.log('='.repeat(60));
    console.log(`✅ Successfully added ${successCount} products`);
    console.log(`❌ Failed: ${errorCount} products`);
    console.log(`📊 Total products in database: ${successCount}`);
    
    // Verify the insertion
    const totalInDB = await Product.countDocuments();
    console.log(`📦 Products in database after insertion: ${totalInDB}`);
    
    // Show stock summary
    console.log('\n📈 STOCK SUMMARY:');
    const totalStock = await Product.aggregate([
      { $group: { _id: null, totalStock: { $sum: "$stock" }, totalValue: { $sum: { $multiply: ["$price", "$stock"] } } } }
    ]);
    
    if (totalStock.length > 0) {
      console.log(`   Total Stock Value: Rs ${totalStock[0].totalValue.toLocaleString()}`);
      console.log(`   Total Units in Stock: ${totalStock[0].totalStock}`);
    }
    
    // Show low stock products (below min level)
    const lowStockProducts = await Product.find({
      $expr: { $lte: ["$stock", "$minStockLevel"] }
    }).select('name stock minStockLevel price');
    
    if (lowStockProducts.length > 0) {
      console.log('\n⚠️  LOW STOCK ALERTS:');
      lowStockProducts.forEach(product => {
        console.log(`   ${product.name}: ${product.stock} units (Min: ${product.minStockLevel}) - Price: Rs ${product.price}`);
      });
    } else {
      console.log('\n✅ All products have sufficient stock');
    }
    
    // Show out of stock products
    const outOfStockProducts = await Product.find({ stock: 0 }).select('name price');
    if (outOfStockProducts.length > 0) {
      console.log('\n⛔ OUT OF STOCK:');
      outOfStockProducts.forEach(product => {
        console.log(`   ${product.name} - Price: Rs ${product.price}`);
      });
    }
    
    // Show sample of inserted products
    const sampleProductsFromDB = await Product.find().limit(3).select('name price stock minStockLevel soldCount');
    console.log('\n📋 SAMPLE PRODUCTS:');
    sampleProductsFromDB.forEach((product, index) => {
      console.log(`${index + 1}. ${product.name}`);
      console.log(`   Price: Rs ${product.price} | Stock: ${product.stock} | Min: ${product.minStockLevel} | Sold: ${product.soldCount || 0}`);
    });
    
    // Show category-wise stock
    console.log('\n📊 CATEGORY-WISE STOCK:');
    const categoryStock = await Product.aggregate([
      { $group: { 
        _id: "$category", 
        count: { $sum: 1 },
        totalStock: { $sum: "$stock" },
        avgPrice: { $avg: "$price" }
      }},
      { $sort: { totalStock: -1 } }
    ]);
    
    categoryStock.forEach(cat => {
      console.log(`   ${cat._id}: ${cat.count} products, ${cat.totalStock} units, Avg Price: Rs ${Math.round(cat.avgPrice)}`);
    });
    
    // Create indexes
    await Product.syncIndexes();
    console.log('\n🔍 Indexes synchronized for stock management');
    
    console.log('\n🎯 STOCK MANAGEMENT FEATURES ENABLED:');
    console.log('   1. Real-time stock tracking');
    console.log('   2. Low stock alerts');
    console.log('   3. Sales tracking');
    console.log('   4. Category-wise inventory');
    console.log('   5. Auto-status update (active/out-of-stock)');
    
  } catch (error) {
    console.error('❌ Operation failed:', error.message);
    console.error(error.stack);
  } finally {
    // Close connection
    await mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
    process.exit(0);
  }
}

// Run the function
addProducts();