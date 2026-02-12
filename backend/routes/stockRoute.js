import express from 'express';
import {
    getLowStockProducts,
    updateProductStock,
    getStockHistory,
    bulkRestockProducts
} from '../controllers/stockController.js';

const router = express.Router();

router.get('/low-stock', getLowStockProducts);
router.get('/history', getStockHistory);
router.put('/:id', updateProductStock);
router.put('/bulk/restock', bulkRestockProducts);

export default router;