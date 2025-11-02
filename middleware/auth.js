const jwt = require('jsonwebtoken');

function signAccessToken(payload) {
  return jwt.sign(payload, process.env.JWT_ACCESS_SECRET || 'dev_access_secret', {
    expiresIn: Number(process.env.ACCESS_TOKEN_TTL) || 15 * 60 
  });
}

function signRefreshToken(payload) {
  return jwt.sign(payload, process.env.JWT_REFRESH_SECRET || 'dev_refresh_secret', {
    expiresIn: Number(process.env.REFRESH_TOKEN_TTL) || 14 * 24 * 60 * 60 
  });
}

function verifyAccess(req, res, next) {
  try {
    const token = req.cookies?.access_token;
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET || 'dev_access_secret');
    req.user = decoded; 
    return next();
  } catch (e) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
}

function requireRole(role) {
  return (req, res, next) => {
    const roles = req.user?.roles || [];
    if (!roles.includes(role)) return res.status(403).json({ error: 'Forbidden' });
    return next();
  };
}

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccess,
  requireRole
};
