const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const bcrypt = require('bcryptjs');
const User = require('../models/User');


passport.use(new LocalStrategy({
  usernameField: 'email',
  passwordField: 'password',
  passReqToCallback: false
}, async (email, password, done) => {
  try {
    const user = await User.findOne({ email });
    if (!user || !user.passwordHash) return done(null, false, { message: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return done(null, false, { message: 'Invalid credentials' });
    return done(null, user);
  } catch (e) {
    return done(e);
  }
}));


passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID || '',
  clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
  callbackURL: process.env.GOOGLE_CALLBACK_URL || 'https://localhost:3001/auth/google/callback'
}, async (_accessToken, _refreshToken, profile, done) => {
  try {
    const email = profile.emails && profile.emails[0]?.value;
    const name = profile.displayName || '';
    const googleId = profile.id;

    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({
        email,
        name,
        provider: 'google',
        googleId,
        roles: ['User']
      });
    } else if (!user.googleId) {
      user.googleId = googleId;
      user.provider = 'google';
      await user.save();
    }
    return done(null, user);
  } catch (e) {
    return done(e);
  }
}));


