const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const db = require('./models/db');

module.exports = function() {
  // If Google credentials are not configured, skip registering the strategy so the app still runs
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    console.warn('Google OAuth not configured (missing GOOGLE_CLIENT_ID/SECRET).');
    return passport;
  }

  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:3000/api/auth/google/callback'
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      const email = profile.emails && profile.emails[0] && profile.emails[0].value;
      const name = profile.displayName || (profile.name && `${profile.name.givenName} ${profile.name.familyName}`) || email;
      if (!email) return done(null, false);

      const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
      if (rows.length) return done(null, rows[0]);

      // create a new customer user for Google sign-ins
      const [res] = await db.query('INSERT INTO users (name,email,password,role) VALUES (?,?,?,?)', [name, email, null, 'customer']);
      const user = { id: res.insertId, name, email, role: 'customer' };
      return done(null, user);
    } catch (err) {
      return done(err);
    }
  }));

  return passport;
};