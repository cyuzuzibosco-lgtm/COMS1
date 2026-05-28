const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const router = express.Router();

// Seed default admin user on first run
(async () => {
  try {
    const [rows] = await db.query('SELECT id FROM users WHERE username = ?', ['admin']);
    if (rows.length === 0) {
      const hash = await bcrypt.hash('Admin@2026!', 12);
      await db.query('INSERT INTO users (username, password) VALUES (?, ?)', ['admin', hash]);
      console.log('Default admin created  →  username: admin  |  password: Admin@2026!');
    }
  } catch (e) {
    console.error('Seed error:', e.message);
  }
})();

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password)
      return res.status(400).json({ message: 'Username and password are required' });

    if (username.trim().length < 3)
      return res.status(400).json({ message: 'Username must be at least 3 characters' });

    const strongPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
    if (!strongPassword.test(password))
      return res.status(400).json({
        message: 'Password must be 8+ characters with uppercase, lowercase, number and special character',
      });

    const [existing] = await db.query('SELECT id FROM users WHERE username = ?', [username.trim()]);
    if (existing.length > 0)
      return res.status(409).json({ message: 'Username already exists. Please choose another.' });

    const hash = await bcrypt.hash(password, 12);
    await db.query('INSERT INTO users (username, password) VALUES (?, ?)', [username.trim(), hash]);

    res.status(201).json({ message: 'Account created successfully' });
  } catch (e) {
    console.error('Register error:', e.message);
    next(e);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password)
      return res.status(400).json({ message: 'All fields required' });

    const [rows] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
    if (rows.length === 0)
      return res.status(401).json({ message: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, rows[0].password);
    if (!valid)
      return res.status(401).json({ message: 'Invalid credentials' });

    req.session.user = { id: rows[0].id, username: rows[0].username };
    res.json({ message: 'Login successful', username: rows[0].username });
  } catch (e) {
    console.error('Login error:', e.message);
    next(e);
  }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  req.session.destroy(() => res.json({ message: 'Logged out' }));
});

// GET /api/auth/me
router.get('/me', (req, res) => {
  if (req.session.user) return res.json({ user: req.session.user });
  res.status(401).json({ message: 'Not authenticated' });
});

module.exports = router;
