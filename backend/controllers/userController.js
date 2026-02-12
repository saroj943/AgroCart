// import Users from '../models/userModel.js'
// import { Admin } from '../models/adminModel.js'  // ADD THIS IMPORT
// import validator from 'validator'
// import bcrypt from 'bcryptjs'
// import jwt from 'jsonwebtoken'

// const TOKEN_EXPIRES = '24h'

// const createToken = (userId, isAdmin = false) => jwt.sign(
//   { id: userId, isAdmin }, 
//   process.env.JWT_SECRET, 
//   { expiresIn: TOKEN_EXPIRES }
// )

// // REGISTER FUNCTION
// export async function registerUser(req, res) {
//     const { name, email, password } = req.body;
//     if (!name || !email || !password) {
//         return res.status(400).json({
//             success: false,
//             message: 'All fields are required.'
//         })
//     }
//     if (!validator.isEmail(email)) {
//         return res.status(400).json({
//             success: false,
//             message: 'Invalid Email'
//         })
//     }
//     if (password.length < 8) {
//         return res.status(400).json({
//             success: false,
//             message: 'Password must be at least 8 characters.'
//         })
//     }
//     try {
//         if (await Users.findOne({ email })) {
//             return res.status(409).json({
//                 success: false,
//                 message: 'User already exists'
//             })
//         }
//         const hashed = await bcrypt.hash(password, 10)
//         const user = await Users.create({
//             name,
//             email,
//             password: hashed
//         })
//         const token = createToken(user._id);
//         res.status(201).json({
//             success: true,
//             token,
//             user: { id: user._id, name: user.name, email: user.email }
//         })
//     } catch (err) {
//         console.error(err);
//         res.status(500).json({
//             success: false,
//             message: 'Server Error'
//         })
//     }
// }

// // LOGIN FUNCTION
// export async function loginUser(req, res) {
//     const { email, password } = req.body;

//     if (!email || !password) {
//         return res.status(400).json({
//             success: false,
//             message: 'Email and password required.'
//         })
//     }
//     try {
//         const user = await Users.findOne({ email })
//         if (!user) {
//             return res.status(401).json({
//                 success: false,
//                 message: "Invalid Credentials"
//             })
//         }
//         const isMatch = await bcrypt.compare(password, user.password)
//         if (!isMatch) {
//             return res.status(401).json({
//                 success: false,
//                 message: "Invalid Credentials"
//             })
//         }
//         const token = createToken(user._id)
//         res.json({
//             success: true,
//             token,
//             user: {
//                 id: user._id, name: user.name, email: user.email
//             }
//         })
//     } catch (err) {
//         console.error(err);
//         res.status(500).json({
//             success: false,
//             message: 'Server Error'
//         })
//     }
// }

// // ============ ADD ADMIN FUNCTIONS BELOW ============

// // ADMIN LOGIN FUNCTION
// export async function adminLogin(req, res) {
//     const { email, password } = req.body;

//     if (!email || !password) {
//         return res.status(400).json({
//             success: false,
//             message: 'Email and password required.'
//         })
//     }

//     try {
//         // Check in Admin collection
//         const admin = await Admin.findOne({ email })
//         if (!admin) {
//             return res.status(401).json({
//                 success: false,
//                 message: "Invalid Admin Credentials"
//             })
//         }

//         const isMatch = await admin.comparePassword(password)
//         if (!isMatch) {
//             return res.status(401).json({
//                 success: false,
//                 message: "Invalid Admin Credentials"
//             })
//         }

//         const token = createToken(admin._id, true)
//         res.json({
//             success: true,
//             token,
//             admin: {
//                 id: admin._id, 
//                 name: admin.name, 
//                 email: admin.email,
//                 isAdmin: true
//             }
//         })
//     } catch (err) {
//         console.error('Admin login error:', err);
//         res.status(500).json({
//             success: false,
//             message: 'Server Error'
//         })
//     }
// }

// // ADMIN REGISTER FUNCTION
// export async function adminRegister(req, res) {
//     const { name, email, password, secretKey } = req.body;
    
//     if (!name || !email || !password || !secretKey) {
//         return res.status(400).json({
//             success: false,
//             message: 'All fields are required.'
//         })
//     }

//     if (!validator.isEmail(email)) {
//         return res.status(400).json({
//             success: false,
//             message: 'Invalid Email'
//         })
//     }

//     if (password.length < 8) {
//         return res.status(400).json({
//             success: false,
//             message: 'Password must be at least 8 characters.'
//         })
//     }

//     // Check secret key
//     if (secretKey !== process.env.ADMIN_SECRET_KEY) {
//         return res.status(403).json({
//             success: false,
//             message: 'Invalid admin key'
//         })
//     }

//     try {
//         // Check if admin already exists
//         const existingAdmin = await Admin.findOne({ email })
//         if (existingAdmin) {
//             return res.status(409).json({
//                 success: false,
//                 message: 'Admin already exists'
//             })
//         }

//         // Create admin (password will be hashed by pre-save middleware)
//         const admin = await Admin.create({
//             name,
//             email,
//             password
//         })

//         const token = createToken(admin._id, true)
//         res.status(201).json({
//             success: true,
//             token,
//             admin: {
//                 id: admin._id, 
//                 name: admin.name, 
//                 email: admin.email,
//                 isAdmin: true
//             }
//         })
//     } catch (err) {
//         console.error('Admin registration error:', err);
//         res.status(500).json({
//             success: false,
//             message: 'Server Error'
//         })
//     }
// }

// // GET CURRENT ADMIN
// export async function getCurrentAdmin(req, res) {
//     try {
//         const admin = await Admin.findById(req.admin.id).select('-password')
//         if (!admin) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Admin not found'
//             })
//         }

//         res.json({
//             success: true,
//             admin
//         })
//     } catch (err) {
//         console.error('Get admin error:', err);
//         res.status(500).json({
//             success: false,
//             message: 'Server Error'
//         })
//     }
// }

import Users from '../models/userModel.js'
import validator from 'validator'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

const TOKEN_EXPIRES = '24h'

const createToken = (userId) => jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: TOKEN_EXPIRES })

// REGISTER FUNCTION
export async function registerUser(req, res) {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
        return res.status(400).json({
            success: false,
            message: 'All fields are required.'
        })
    }
    if (!validator.isEmail(email)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid Email'
        })
    }
    if (password.length < 8) {
        return res.status(400).json({
            success: false,
            message: 'Password must be at least 8 characters.'
        })
    }
    try {
        if (await Users.findOne({ email })) {
            return res.status(409).json({
                success: false,
                message: 'User already exists'
            })
        }
        const hashed = await bcrypt.hash(password, 10)
        const user = await Users.create({
            name,
            email,
            password: hashed
        })
        const token = createToken(user._id);
        res.status(201).json({
            success: true,
            token,
            user: { id: user._id, name: user.name, email: user.email }
        })
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server Error'
        })
    }
}

// LOGIN FUNCTION
export async function loginUser(req, res) {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: 'Email and password required.'
        })
    }
    try {
        const user = await Users.findOne({ email })
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid Credentials"
            })
        }
        const isMatch = await bcrypt.compare(password, user.password)
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid Credentials"
            })
        }
        const token = createToken(user._id)
        res.json({
            success: true,
            token,
            user: {
                id: user._id, name: user.name, email: user.email
            }
        })
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server Error'
        })
    }
}