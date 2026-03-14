// Admin Middleware - Checks if user has ADMIN role
const adminMiddleware = (req, res, next) => {
  // This middleware should be used AFTER authMiddleware
  // So req.user should already be set
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({ message: 'Admin access only' });
  }

  next();
};

module.exports = adminMiddleware;

