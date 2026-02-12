import express from 'express';
import { 
    getProductsByCategory,
    getAllCategorizedProducts 
} from '../controllers/colsproducts.js'; // FIXED: Correct import

const router = express.Router();

// GET /api/cols-products/all - Get all 4 categories at once
router.get('/all', getAllCategorizedProducts);

// GET /api/cols-products/:category - Get products by specific category
router.get('/:category', getProductsByCategory);

export default router;