// Usage: router.use(auth, allow('admin'))  or  router.get('/x', auth, allow('admin', 'teacher'), handler)
module.exports = (...roles) => (req, res, next) => {
  if (req.user && roles.includes(req.user.role)) return next();
  return res.status(403).json({ success: false, message: 'You do not have permission to do this' });
};
