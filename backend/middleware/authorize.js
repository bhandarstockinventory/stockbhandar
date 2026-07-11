/**
 * Role-based authorization middleware.
 * Usage: authorize('admin', 'manager') — allows only those roles.
 * Must be used AFTER the authenticate middleware.
 */
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    // super_admin can always access
    if (req.user.role === 'super_admin') return next();

    // owner can access anything admin can access
    const rolesToCheck = allowedRoles.includes('admin') ? [...allowedRoles, 'owner'] : allowedRoles;

    if (!rolesToCheck.includes(req.user.role)) {
      return res.status(403).json({ error: `Access denied. Required role: ${allowedRoles.join(' or ')}` });
    }

    next();
  };
}

module.exports = authorize;
