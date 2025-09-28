const express = require('express');
const { pool } = require('../db');
const { authenticate } = require('../middleware/auth');
const { body, validationResult, query } = require('express-validator');

const router = express.Router();


router.get(
  '/stores',
  [query('q').optional().isString()],
  async (req, res) => {
    try {
      const q = (req.query.q || '').trim();
      
      const userId = req.session?.user?.id || null;
      let rows;
      if (q) {
        const like = `%${q}%`;
        [rows] = await pool.query(
          `SELECT s.*, 
           (SELECT AVG(r.rating) FROM ratings r WHERE r.store_id = s.id) as average_rating,
           (SELECT r.rating FROM ratings r WHERE r.store_id = s.id AND r.user_id = ?) as user_rating
           FROM stores s WHERE s.name LIKE ? OR s.address LIKE ? ORDER BY s.name ASC`,
          [userId, like, like]
        );
      } else {
        [rows] = await pool.query(
          `SELECT s.*, 
           (SELECT AVG(r.rating) FROM ratings r WHERE r.store_id = s.id) as average_rating,
           (SELECT r.rating FROM ratings r WHERE r.store_id = s.id AND r.user_id = ?) as user_rating
           FROM stores s ORDER BY s.name ASC`,
          [userId]
        );
      }
      res.json(rows);
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

router.get('/stores/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [[store]] = await pool.query('SELECT * FROM stores WHERE id = ?', [id]);
    if (!store) return res.status(404).json({ message: 'Store not found' });
    const [ratings] = await pool.query('SELECT r.*, u.name as user_name FROM ratings r JOIN users u ON u.id = r.user_id WHERE r.store_id = ? ORDER BY r.created_at DESC', [id]);
    const [[avg]] = await pool.query('SELECT AVG(rating) as average FROM ratings WHERE store_id = ?', [id]);
    res.json({ store, ratings, average: avg.average });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post(
  '/stores/:id/ratings',
  authenticate,
  [body('rating').isInt({ min: 1, max: 5 }), body('comment').optional().isLength({ max: 400 })],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    try {
      const { id } = req.params;
      const { rating, comment } = req.body;
      const userId = req.user.id;

      const [[existing]] = await pool.query('SELECT id FROM ratings WHERE user_id = ? AND store_id = ?', [userId, id]);
      if (existing) {
        await pool.query('UPDATE ratings SET rating = ?, comment = ? WHERE id = ?', [rating, comment || '', existing.id]);
        return res.json({ updated: true });
      }
      const [result] = await pool.query('INSERT INTO ratings (user_id, store_id, rating, comment) VALUES (?, ?, ?, ?)', [userId, id, rating, comment || '']);
      res.status(201).json({ id: result.insertId });
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

router.put(
  '/password',
  authenticate,
  [body('currentPassword').isString(), body('newPassword').isLength({ min: 8, max: 16 }).matches(/[A-Z]/).matches(/[^A-Za-z0-9]/)],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;
    
    try {
      const [[user]] = await pool.query('SELECT password_hash FROM users WHERE id = ?', [userId]);
      if (!user) return res.status(404).json({ message: 'User not found' });
      
      const bcrypt = require('bcryptjs');
      const valid = await bcrypt.compare(currentPassword, user.password_hash);
      if (!valid) return res.status(400).json({ message: 'Current password is incorrect' });
      
      const hash = await bcrypt.hash(newPassword, 10);
      await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [hash, userId]);
      
      res.json({ message: 'Password updated successfully' });
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

module.exports = router;


