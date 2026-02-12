// import express from 'express'
// import multer from 'multer'
// import { 
//     createProduct, 
//     deleteProduct, 
//     getProducts,
//     getPopularProducts,
//     getProductById,
//     checkProductStock,
//     updateProductStock,
//     updateProduct,
//     getLowStockProducts,
//     bulkUpdateStock
// } from '../controllers/productController.js'
// import path from 'path'

// const itemRouter = express.Router()

// // MULTER SETUP
// const storage = multer.diskStorage({
//     destination: (req, file, cb) => cb(null, 'uploads/'),
//     filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
// })
// const upload = multer({ storage })

// // ROUTES
// itemRouter.get('/', getProducts)                    
// itemRouter.get('/popular', getPopularProducts)       
// itemRouter.get('/low-stock', getLowStockProducts)    // NEW: Get low stock products
// itemRouter.get('/:id', getProductById)             
// itemRouter.post('/', upload.single('image'), createProduct)  
// itemRouter.put('/:id', updateProduct)                // NEW: Update product
// itemRouter.delete('/:id', deleteProduct)            

// // STOCK MANAGEMENT ROUTES
// itemRouter.get('/:id/stock', checkProductStock)        // Check stock
// itemRouter.put('/:id/stock', updateProductStock)       // Update stock (reserve/sell/restore)
// itemRouter.put('/:id/update', updateProduct)           // Update product info

// // BULK OPERATIONS
// itemRouter.put('/bulk/stock', bulkUpdateStock)         // NEW: Bulk update stock

// export default itemRouter

import express from 'express'
import multer from 'multer'
import { 
    createProduct, 
    deleteProduct, 
    getProducts,
    getPopularProducts,
    getProductById,
    checkProductStock,
    updateProductStock,
    updateProduct,
    getLowStockProducts,
    bulkUpdateStock
} from '../controllers/productController.js'
import path from 'path'

const itemRouter = express.Router()

// MULTER SETUP
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
})
const upload = multer({ storage })

// ========== PRODUCT ROUTES ==========
// GET all products
itemRouter.get('/', getProducts)                    

// GET popular products
itemRouter.get('/popular', getPopularProducts)       

// GET low stock products (for admin)
itemRouter.get('/low-stock', getLowStockProducts)    

// GET product by ID
itemRouter.get('/:id', getProductById)             

// CREATE new product
itemRouter.post('/', upload.single('image'), createProduct)  

// UPDATE product
itemRouter.put('/:id', updateProduct)                

// DELETE product
itemRouter.delete('/:id', deleteProduct)            

// ========== STOCK MANAGEMENT ROUTES ==========
// Check stock for a specific product
itemRouter.get('/:id/stock', checkProductStock)        

// Update stock for a product (reserve, sell, restore)
itemRouter.put('/:id/stock', updateProductStock)       

// Update product information (including stock)
itemRouter.put('/:id/update', updateProduct)           

// ========== BULK OPERATIONS ==========
// Bulk update stock
itemRouter.put('/bulk/stock', bulkUpdateStock)         

export default itemRouter