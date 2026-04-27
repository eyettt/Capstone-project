const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET;

const protect = (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);
      
      // ✅ ADD THIS LINE to see what the middleware gets
      console.log('Decoded token in protect middleware:', decoded);

      req.user = decoded; // Attach user payload to the request
      next();
    } catch (error) {

      res.status(401).json({ error: 'Not authorized, token failed' });
    }
  }
  if (!token) {
    res.status(401).json({ error: 'Not authorized, no token' });
  }
};

const isAdmin = (req, res, next) => {
    if (req.user && req.user.role === 'Admin') {
        next();
    } else {
        res.status(403).json({ error: 'Not authorized as an Admin' });
    }
};

// ✅ ADD THIS NEW MIDDLEWARE FUNCTION
const isOperatorOrAdmin = (req, res, next) => {
    if (req.user && (req.user.role === 'Operator' || req.user.role === 'Admin')) {
        next();
    } else {
        res.status(403).json({ error: 'Not authorized for this resource.' });
    }
};


// ✅ ADD THIS NEW MIDDLEWARE
const canViewData = (req, res, next) => {
    // This middleware only checks if a user is present after the 'protect' middleware has run.
    // It allows any authenticated role (Admin, Operator, or Viewer) to proceed.
    if (req.user) {
        next();
    } else {
        res.status(403).json({ error: 'Not authorized for this resource.' });
    }
};


const isSuperAdmin = (req, res, next) => {
    if (req.user && req.user.role === 'SuperAdmin') {
        next();
    } else {
        res.status(403).json({ error: 'Not authorized as a Super Admin' });
    }
};

// ✅ EXPORT THE NEW FUNCTION
module.exports = { protect, isAdmin, isOperatorOrAdmin, canViewData, isSuperAdmin };