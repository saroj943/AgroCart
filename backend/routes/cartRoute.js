import express from 'express'
import authMiddleware from '../middleware/auth.js'
import { 
    addToCart, 
    clearCart, 
    deleteCartItem, 
    getCart, 
    updateCartItem,
    checkCartStock,
    getCartSummary 
} from '../controllers/cartController.js'

const cartRouter = express.Router();
cartRouter.use(authMiddleware);

// ========== CART ROUTES ==========
cartRouter.get('/', getCart);                    // Get cart items
cartRouter.get('/summary', getCartSummary);      // Get cart summary with stock info
cartRouter.get('/check-stock', checkCartStock);  // Check stock for cart items
cartRouter.post('/', addToCart);                 // Add item to cart
cartRouter.put('/:id', updateCartItem);          // Update cart item quantity
cartRouter.delete('/:id', deleteCartItem);       // Remove item from cart
cartRouter.delete('/', clearCart);               // Clear entire cart

export default cartRouter