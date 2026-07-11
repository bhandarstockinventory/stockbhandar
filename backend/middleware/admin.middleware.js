function requireAdmin(req, res, next) {
  if (req.user && req.user.role === 'super_admin') {
    next();
  } else {
    res.status(403).json({ error: 'Access denied: Super Admin only' });
  }
}

module.exports = requireAdmin;
