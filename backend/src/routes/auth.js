const express = require('express');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const { pool } = require('../db');

const router = express.Router();

const passwordRules = [
  body('password')
    .isLength({ min: 8, max: 16 })
    .matches(/[A-Z]/)
    .matches(/[^A-Za-z0-9]/)
];

router.post(
  '/register',
  [
    body('name').isLength({ min: 2, max: 60 }),
    body('email').isEmail(),
    body('address').isLength({ max: 400 }),
    ...passwordRules,
    body('role').isIn(['ADMIN', 'USER', 'OWNER'])
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Validation errors:', errors.array());
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, address, password, role } = req.body;
    console.log('Registration attempt:', { name, email, role });
    
    try {
      const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
      if (existing.length) return res.status(400).json({ message: 'Email already in use' });

      const hash = await bcrypt.hash(password, 10);
      const [result] = await pool.query(
        'INSERT INTO users (name, email, address, password_hash, role) VALUES (?, ?, ?, ?, ?)',
        [name, email, address || '', hash, role]
      );

      console.log('User created successfully:', result.insertId);
      return res.status(201).json({ id: result.insertId });
    } catch (e) {
      console.error('Registration error:', e);
      return res.status(500).json({ message: 'Server error: ' + e.message });
    }
  }
);

router.post(
  '/login',
  [body('email').isEmail(), body('password').isString()],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { email, password } = req.body;
    try {
      const [rows] = await pool.query('SELECT id, name, email, password_hash, role FROM users WHERE email = ?', [email]);
      if (!rows.length) return res.status(401).json({ message: 'Invalid credentials' });
      const user = rows[0];
      const ok = await bcrypt.compare(password, user.password_hash);
      if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
      req.session.user = { id: user.id, role: user.role, name: user.name, email: user.email };
      return res.json({ user: req.session.user });
    } catch (e) {
      console.error(e);
      return res.status(500).json({ message: 'Server error' });
    }
  }
);

router.post('/logout', (req, res) => {
  if (req.session) {
    req.session.destroy(() => {
      res.clearCookie('connect.sid');
      return res.json({ ok: true });
    });
  } else {
    res.json({ ok: true });
  }
});

module.exports = router;


