import express from 'express';
import {
  getDailyBestSells,
  getDailyBestSellById,
  createDailyBestSell,
  updateDailyBestSell,
  deleteDailyBestSell
} from '../controllers/dailybestsellsController.js';

const router = express.Router();

// Routes
router.get('/', getDailyBestSells);
router.get('/:id', getDailyBestSellById);
router.post('/', createDailyBestSell);
router.put('/:id', updateDailyBestSell);
router.delete('/:id', deleteDailyBestSell);

export default router;