const express = require('express');
const bcrypt = require('bcryptjs');
const passport = require('passport');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { signAccessToken, signRefreshToken, verifyAccess } = require('../middleware/auth');
const { loginLimiter } = require('../middleware/rateLimiter');

const router = express.Router();


function publicUser(u) {
  if (!u) return null;
  return {
    id: u._id?.toString?.(),
    email: u.email,
    name: u.name || null,
    roles: u.roles || [],
    provider: u.provider || 'local',
    googleId: u.googleId || null,
    createdAt: u.createdAt,
    updatedAt: u.updatedAt,
  };
}
function tokenPayload(u) {
  return {
    sub: u._id.toString(),
    email: u.email,
    roles: u.roles || [],
    name: u.name || null,
  };
}
function setAuthCookies(res, access, refresh) {
  const accessMs  = (Number(process.env.ACCESS_TOKEN_TTL)  ||  900) * 1000;     
  const refreshMs = (Number(process.env.REFRESH_TOKEN_TTL) || 1209600) * 1000;  
  const base = { httpOnly: true, secure: true, sameSite: 'lax', path: '/' };
  res.cookie('access_token',  access,  { ...base, maxAge: accessMs  });
  res.cookie('refresh_token', refresh, { ...base, maxAge: refreshMs });
}
function clearAuthCookies(res) {
  const opts = { httpOnly: true, secure: true, sameSite: 'lax', path: '/', expires: new Date(0) };
  res.cookie('access_token',  '', opts);
  res.cookie('refresh_token', '', opts);
}




router.post('/register', async (req, res) => {
  try {
    const { email, password, name } = req.body || {};
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ error: 'Account already exists' });

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      email,
      passwordHash,
      name,
      provider: 'local',
      roles: ['User'],
    });

    const payload = tokenPayload(user);
    const access  = signAccessToken(payload);
    const refresh = signRefreshToken(payload);
    setAuthCookies(res, access, refresh);

    return res.status(201).json({ message: 'Registered', user: publicUser(user) });
  } catch (err) {
    console.error('REGISTER error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});


router.post('/login', loginLimiter, (req, res, next) => {
  passport.authenticate('local', { session: false }, async (err, user, info) => {
    try {
      if (err) return next(err);
      if (!user) return res.status(401).json({ error: info?.message || 'Invalid credentials' });

      const fresh = await User.findById(user._id);
      const payload = tokenPayload(fresh);
      const access  = signAccessToken(payload);
      const refresh = signRefreshToken(payload);
      setAuthCookies(res, access, refresh);

      return res.json({ message: 'Logged in', user: publicUser(fresh) });
    } catch (e) {
      return next(e);
    }
  })(req, res, next);
});


router.get(
  '/google',
  passport.authenticate('google', {
    scope: ['profile', 'email'],
    session: false,
    prompt: 'select_account' 
    
  })
);


router.get(
  '/google/callback',
  passport.authenticate('google', { failureRedirect: '/auth/failure', session: false }),
  async (req, res) => {
    try {
      const fresh = await User.findById(req.user._id);
      const payload = tokenPayload(fresh);
      const access  = signAccessToken(payload);
      const refresh = signRefreshToken(payload);
      setAuthCookies(res, access, refresh);
      return res.redirect('/dashboard');
    } catch (e) {
      console.error('GOOGLE callback error:', e);
      return res.redirect('/auth/failure');
    }
  }
);

router.get('/failure', (_req, res) => res.status(401).json({ error: 'Google SSO failed' }));


router.post('/refresh', async (req, res) => {
  const refresh = req.cookies?.refresh_token;
  if (!refresh) return res.status(401).json({ error: 'No refresh token' });
  try {
    const decoded = jwt.verify(refresh, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.sub);
    if (!user) return res.status(401).json({ error: 'User not found' });

    const payload = tokenPayload(user);
    const access  = signAccessToken(payload);
    setAuthCookies(res, access, refresh); 
    return res.json({ message: 'Refreshed', user: publicUser(user) });
  } catch {
    return res.status(401).json({ error: 'Invalid refresh token' });
  }
});


router.post('/logout', (req, res) => {
  clearAuthCookies(res);
  if (req.logout) req.logout(() => {});
  if (req.session) req.session.destroy(() => {});
  return res.json({ message: 'Logged out' });
});


router.get('/logout', (req, res) => {
  clearAuthCookies(res);
  if (req.logout) req.logout(() => {});
  if (req.session) req.session.destroy(() => {});
  return res.redirect('/');
});


router.get('/me', verifyAccess, async (req, res) => {
  try {
    const dbUser = await User.findById(req.user.sub);
    return res.json({ jwt: req.user, user: publicUser(dbUser) });
  } catch (e) {
    console.error('ME error:', e);
    return res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
