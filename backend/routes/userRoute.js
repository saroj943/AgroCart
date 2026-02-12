// import express from 'express'
// import { loginUser, registerUser, adminLogin, adminRegister, getCurrentAdmin } from '../controllers/userController.js' // UPDATED IMPORT
// import adminAuth from '../middleware/AdminAuth.js'

// const userRouter = express.Router();

// // User Routes
// userRouter.post('/register', registerUser)
// userRouter.post('/login', loginUser)

// // ============ ADD ADMIN ROUTES BELOW ============

// // Admin Routes
// userRouter.post('/admin/login', adminLogin)
// userRouter.post('/admin/register', adminRegister)
// userRouter.get('/admin/me', adminAuth, getCurrentAdmin)

// export default userRouter

import express from 'express'
import { loginUser, registerUser } from '../controllers/userController.js'

const userRouter = express.Router();

userRouter.post('/register', registerUser)
userRouter.post('/login', loginUser)

export default userRouter