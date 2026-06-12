const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const passport = require('passport');
const db = require('../db');

router.get('/signup', (req, res) => {
  if (req.isAuthenticated && req.isAuthenticated()) return res.redirect('/dashboard');
  res.render('signup', { error: null });
});

router.post('/signup', async (req, res) => {
  const { fullName, email, password, phone, role } = req.body;
  if (!fullName || !email || !password) return res.render('signup', { error: 'Missing required fields' });
  try {
    const existing = await db.getUserByEmail(email);
    if (existing) return res.render('signup', { error: 'Email already registered' });
    const hash = await bcrypt.hash(password, 10);
    const user = await db.createUser({ full_name: fullName, email, password_hash: hash, phone, role });
    req.login(user, err => {
      if (err) return res.render('signup', { error: 'Could not log in after signup' });
      return res.redirect('/dashboard');
    });
  } catch (err) {
    console.error(err);
    res.render('signup', { error: 'Server error' });
  }
});

router.get('/login', (req, res) => {
  if (req.isAuthenticated && req.isAuthenticated()) return res.redirect('/dashboard');
  res.render('login', { error: req.query.error || null });
});

router.post('/login', (req, res, next) => {
  passport.authenticate('local', (err, user, info) => {
    if (err) return next(err);
    if (!user) {
      return res.render('login', { error: info?.message || 'Login failed' });
    }
    req.logIn(user, err => {
      if (err) return next(err);
      return res.redirect('/dashboard');
    });
  })(req, res, next);
});

router.post('/logout', (req, res) => {
  req.logout(() => {
    res.redirect('/login');
  });
});

// OAuth stubs (configure real strategies later)
router.get('/auth/google', (req, res) => {
  res.send('Google OAuth not configured yet. Add GOOGLE_CLIENT_ID/SECRET to .env and implement strategy.');
});

router.get('/auth/facebook', (req, res) => {
  res.send('Facebook OAuth not configured yet. Add FACEBOOK_APP_ID/SECRET to .env and implement strategy.');
});

module.exports = router;
