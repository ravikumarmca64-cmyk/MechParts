const express = require('express');
const router = express.Router();
const controller = require('../controllers/authController');
const passport = require('passport');
require('../passport')();
const jwt = require('jsonwebtoken');

router.post('/register', controller.register);
router.post('/login', controller.login);

// Google OAuth (only enabled when configured)
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  router.get('/google', passport.authenticate('google', { scope: ['profile','email'] }));
  router.get('/google/callback', passport.authenticate('google', { session: false, failureRedirect: '/auth.html' }), (req, res) => {
    const user = req.user;
    const token = jwt.sign({ id: user.id, role: user.role, email: user.email }, process.env.JWT_SECRET || 'change-me', { expiresIn: '8h' });
    // Redirect to home with token in query string (client will store it)
    res.redirect(`/?token=${token}&name=${encodeURIComponent(user.name)}&role=${user.role}`);
  });
} else {
  console.warn('Google OAuth routes not configured - GOOGLE_CLIENT_ID/SECRET not set');
}

// status endpoint for frontend to know if Google sign-in is available
router.get('/google/status', (req, res) => {
  res.json({ enabled: !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) });
});

module.exports = router;
