const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../db');
const { authenticate, authorize } = require('../middleware/auth');
const bcrypt = require('bcryptjs');

const router = express.Router();

router.use(authenticate, authorize(['OWNER']));

router.get('/my-store', async (req, res) => {
  try {
    const userId = req.user.id;

    const [[store]] = await pool.query(
      'SELECT * FROM stores WHERE owner_id = ?',
      [userId]
    );

    if (!store) {
      return res.json({ store: null, ratings: [], average: null });
    }

    const [ratings] = await pool.query(
      `SELECT r.*, u.name as user_name, u.email as user_email
       FROM ratings r
       JOIN users u ON u.id = r.user_id
       WHERE r.store_id = ?
       ORDER BY r.created_at DESC`,
      [store.id]
    );

    const [[avg]] = await pool.query(
      'SELECT AVG(rating) as average FROM ratings WHERE store_id = ?',
      [store.id]
    );

    res.json({ store, ratings, average: avg.average });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});


router.post(
  '/my-store',
  [
    body('name').isLength({ min: 2, max: 60 }),
    body('address').isLength({ max: 400 }),
    body('email').isEmail()
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, address, email } = req.body;
    const ownerId = req.user.id;

    try {
      
      const [[existing]] = await pool.query(
        'SELECT id FROM stores WHERE owner_id = ?',
        [ownerId]
      );

      if (existing) {
   
        await pool.query(
          'UPDATE stores SET name=?, address=?, email=? WHERE owner_id=?',
          [name, address || '', email, ownerId]
        );
        return res.json({ message: 'Store updated successfully' });
      }

      const [result] = await pool.query(
        'INSERT INTO stores (name, address, email, owner_id) VALUES (?, ?, ?, ?)',
        [name, address || '', email, ownerId]
      );

      res.status(201).json({ message: 'Store created successfully', id: result.insertId });
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: 'Server error' });
    }
  }
);


router.put(
  '/password',
  [
    body('currentPassword').isString(),
    body('newPassword')
      .isLength({ min: 8, max: 16 })
      .matches(/[A-Z]/) // must contain uppercase
      .matches(/[^A-Za-z0-9]/) // must contain special char
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    try {
      const [[user]] = await pool.query(
        'SELECT password_hash FROM users WHERE id = ?',
        [userId]
      );
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      const valid = await bcrypt.compare(currentPassword, user.password_hash);
      if (!valid) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }

      const hash = await bcrypt.hash(newPassword, 10);
      await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [
        hash,
        userId
      ]);

      res.json({ message: 'Password updated successfully' });
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

module.exports = router;
