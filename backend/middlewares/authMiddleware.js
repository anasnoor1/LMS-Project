const jwt = require('jsonwebtoken');
   const secretKey = 'mysecretkeybro'; // Get from environment variables

   const authenticateToken = (req, res, next) => {
       const authHeader = req.headers.authorization;
       const token = authHeader && authHeader.split(' ')[1];

       if (!token) {
           return res.status(401).json({ message: 'Authentication token required' });
       }

       jwt.verify(token, secretKey, (err,decoded) => {
           if (err) {
               return res.status(403).json({ message: 'Invalid or expired token' });
           }
           // Attach possible identities from token
           req.teacherID = decoded.teacherID;
           req.studentID = decoded.studentID;
           next();
       });
   };

   module.exports = authenticateToken;