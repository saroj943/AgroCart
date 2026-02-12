import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import { connectDB } from './config/db.js'
import userRouter from './routes/userRoute.js'
import path from 'path'
import { fileURLToPath } from 'url'
import itemRouter from './routes/productRoute.js'
import authMiddleware from './middleware/auth.js'
import cartRouter from './routes/cartRoute.js'
import orderRouter from './routes/orderRoute.js'
import fs from 'fs'
import dailyBestSellsRouter from './routes/dailybestsells.js'
import stockRoute from './routes/stockRoute.js'
// CHANGE THIS LINE: Use named imports instead of default import
import { checkOrderStock, getCartStockLevels, cancelOrder } from './controllers/orderController.js'
import colsProductsRouter from './routes/colsproductsRoute.js'

const app = express()
const port = process.env.PORT || 4000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename)

// MIDDLEWARE - Fix CORS configuration
app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}))

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Connect to database
connectDB()

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads')
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true })
    console.log('Uploads directory created')
}

// ROUTES
app.use('/api/users', userRouter)
app.use('/api/cart', authMiddleware, cartRouter)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/api/items', itemRouter)
app.use('/api/orders', orderRouter)
app.use('/api/daily-best-sells', dailyBestSellsRouter)
app.use('/api/stock',stockRoute)
app.use('/api/cols-products', colsProductsRouter)

app.use('/assets', express.static(path.join(__dirname, 'assets')));

// Test route for daily-best-sells
app.get('/api/daily-best-sells/test', (req, res) => {
    res.json({ message: 'Daily Best Sells API is working!' });
});

// Test route for cols-products
app.get('/api/cols-products/test', (req, res) => {
    res.json({ message: 'Cols Products API is working!' });
});

// Database status check
app.get('/api/status', async (req, res) => {
    try {
        const Product = (await import('./models/productModel.js')).Product;
        
        const totalProducts = await Product.countDocuments();
        const byTags = {};
        
        const tags = ['top-selling', 'trending', 'recently-added', 'top-rated', 'popular', 'daily-best'];
        for (const tag of tags) {
            byTags[tag] = await Product.countDocuments({ tags: tag });
        }
        
        res.json({
            success: true,
            database: 'Connected',
            totalProducts,
            byTags,
            endpoints: {
                allProducts: '/api/items',
                popularProducts: '/api/items/popular',
                dailyBestSells: '/api/daily-best-sells',
                colsProducts: '/api/cols-products/all',
                adminPanel: '/admin'
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Database error',
            error: error.message
        });
    }
});

// ADD TEST ROUTES FOR DEBUGGING
app.get('/api/debug/routes', (req, res) => {
    const routes = [];
    app._router.stack.forEach((middleware) => {
        if (middleware.route) {
            routes.push({
                path: middleware.route.path,
                methods: Object.keys(middleware.route.methods)
            });
        } else if (middleware.name === 'router') {
            middleware.handle.stack.forEach((handler) => {
                if (handler.route) {
                    routes.push({
                        path: handler.route.path,
                        methods: Object.keys(handler.route.methods)
                    });
                }
            });
        }
    });
    res.json({ 
        message: 'Available API Routes',
        routes: routes 
    });
});

// Serve admin panel
app.use('/admin', express.static(path.join(__dirname, 'public')));

// Create public directory if it doesn't exist
const publicDir = path.join(__dirname, 'public');
if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
    console.log('Public directory created for admin panel');
}

// CHANGE THESE LINES: Use the imported functions directly
app.post('/api/orders/check-stock', checkOrderStock);
app.post('/api/orders/cart-stock', getCartStockLevels);
app.put('/api/orders/:id/cancel', cancelOrder);

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err.message)
    res.status(500).json({ 
        success: false, 
        message: 'Something went wrong!',
        error: process.env.NODE_ENV === 'development' ? err.message : {}
    })
})

app.listen(port, () => {
    // Server started message kept minimal
    console.log(`Server started on http://localhost:${port}`)
})