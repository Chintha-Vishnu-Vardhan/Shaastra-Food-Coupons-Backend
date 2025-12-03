const isFinanceCore = (req, res, next) => {
  // This middleware should run AFTER the authMiddleware
  if (req.user && req.user.role === 'Finance Core') {
    next(); // User has the correct role, proceed
  } else {
    res.status(403).json({ message: 'Forbidden: Access is restricted to Finance Cores.' });
  }
};
// Add this new function in middleware/roleMiddleware.js

const isCore = (req, res, next) => {
  if (req.user && (req.user.role === 'Core' || req.user.role === 'Finance Core')) {
    next();
  } else {
    res.status(403).json({ message: 'Forbidden: Access is restricted to Cores.' });
  }
};

// Make sure to export the new function
module.exports = { isFinanceCore, isCore };