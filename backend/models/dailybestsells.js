// models/dailybestsells.js
import mongoose from "mongoose";

const dailyBestSellSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  rating: {
    type: Number,
    required: true,
    min: 0,
    max: 5
  },
  price: {  // Changed from currentPrice to price
    type: Number,
    required: true
  },
  image: {
    type: String,
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  sortOrder: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true  // This automatically adds createdAt and updatedAt
});

const DailyBestSell = mongoose.model('DailyBestSell', dailyBestSellSchema);

export default DailyBestSell;