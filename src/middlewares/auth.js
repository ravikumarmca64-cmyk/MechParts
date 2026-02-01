const jwt = require('jsonwebtoken');

// Ensure this matches exactly what is used in your login route
const JWT_SECRET = process.env.JWT_SECRET; 

exports.authRequired = (req, res, next) => {
  const auth = req.headers.authorization;
  
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Missing or malformed token' });
  }

  const token = auth.split(' ')[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    console.error("JWT Verification Error:", err.message);
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

exports.adminRequired = (req, res, next) => {
  // Call authRequired first
  exports.authRequired(req, res, () => {
    // Once authRequired calls next(), check the role
    if (req.user && req.user.role === 'admin') {
      return next();
    }
    return res.status(403).json({ message: 'Forbidden: Admin access only' });
  });
};