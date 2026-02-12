// const jwt = require('jsonwebtoken');

// const adminAuth = (req, res, next) => {
//   // Get token from header
//   const token = req.header('Authorization')?.replace('Bearer ', '');
  
//   // Check if no token
//   if (!token) {
//     return res.status(401).json({ 
//       success: false, 
//       message: 'No token, authorization denied' 
//     });
//   }
  
//   try {
//     // Verify token
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
//     // Check if user is admin
//     if (!decoded.isAdmin) {
//       return res.status(403).json({ 
//         success: false, 
//         message: 'Admin access required' 
//       });
//     }
    
//     // Add admin to request
//     req.admin = decoded;
//     next();
//   } catch (error) {
//     console.error('Token verification error:', error);
//     res.status(401).json({ 
//       success: false, 
//       message: 'Token is not valid' 
//     });
//   }
// };

// module.exports = adminAuth;