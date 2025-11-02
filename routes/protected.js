const express = require('express');
const { verifyAccess, requireRole } = require('../middleware/auth');

const router = express.Router();

/* /profile */
router.get('/profile', verifyAccess, (req, res) => {
  res.json({
    email: req.user.email,
    name:  req.user.name || null,
    roles: req.user.roles || [],
    message: `Profile for ${req.user.email}`
  });
});

/* /dashboard (role-based view text) */
router.get('/dashboard', verifyAccess, (req, res) => {
  const isAdmin = (req.user.roles || []).includes('Admin');
  const view = isAdmin ? 'admin-view' : 'user-view';
  const roleWord = isAdmin ? 'an Admin' : 'a User';
  res.json({
    email: req.user.email,
    name:  req.user.name || null,
    message: `Welcome ${req.user.name || req.user.email}, you are successfully logged in as ${roleWord}.`,
    view
  });
});

/* /admin (Admin only) */
router.get('/admin', verifyAccess, requireRole('Admin'), (req, res) => {
  res.json({ message: 'Welcome Admin!', email: req.user.email, name: req.user.name || null, roles: req.user.roles || [] });
});

module.exports = router;
