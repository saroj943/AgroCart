import express from 'express'
import authMiddleware from '../middleware/auth.js'
import { confirmPayment, createOrder, deleteOrder, getOrderById, getOrders, updateOrder } from '../controllers/orderController.js'

const orderRouter = express.Router();

// PROTECTED ROUTES
orderRouter.post('/', authMiddleware, createOrder);
orderRouter.get('/confirm', authMiddleware, confirmPayment);

// PUBLIC ROUTES
orderRouter.get('/', getOrders);
orderRouter.get('/:id', getOrderById);
orderRouter.put('/:id', updateOrder);
orderRouter.delete('/:id', deleteOrder);

export default orderRouter

// import express from 'express'
// import { createOrder, confirmPayment, getOrders, getOrderById, updateOrder, deleteOrder } from '../controllers/orderController.js'
// import authMiddleware from '../middleware/auth.js'
// import adminAuth from '../middleware/AdminAuth.js'

// const router = express.Router()

// // User routes (authenticated users)
// router.post('/', authMiddleware, createOrder)
// router.get('/verify', confirmPayment)

// // Admin-only routes
// router.get('/admin', adminAuth, getOrders) // GET all orders (admin view)
// router.get('/admin/:id', adminAuth, getOrderById) // GET order by ID (admin view)
// router.put('/admin/:id', adminAuth, updateOrder) // UPDATE order (admin)
// router.delete('/admin/:id', adminAuth, deleteOrder) // DELETE order (admin)

// // User-specific routes
// router.get('/my-orders', authMiddleware, async (req, res) => {
//   // This would be a separate function to get user's own orders
//   // For now, you can use getOrders with user filter
// })

// export default router