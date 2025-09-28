const express = require('express');
const { pool } = require('../db');
const { authenticate, authorize } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

const router = express.Router();

router.use(authenticate, authorize(['ADMIN']));

router.get('/stats', async (req, res) => {
  try {
    const [[usersCount]] = await pool.query('SELECT COUNT(*) as count FROM users');
    const [[storesCount]] = await pool.query('SELECT COUNT(*) as count FROM stores');
    const [[ratingsCount]] = await pool.query('SELECT COUNT(*) as count FROM ratings');
    res.json({ totalUsers: usersCount.count, totalStores: storesCount.count, totalRatings: ratingsCount.count });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [[user]] = await pool.query('SELECT id, name, email, address, role FROM users WHERE id = ?', [id]);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (user.role === 'OWNER') {
      const [[store]] = await pool.query('SELECT id, name, email, address FROM stores WHERE owner_id = ?', [user.id]);
      if (store) {
        const [[avg]] = await pool.query('SELECT AVG(rating) as average_rating FROM ratings WHERE store_id = ?', [store.id]);
        return res.json({ ...user, owner: { store, average_rating: avg.average_rating } });
      }
      return res.json({ ...user, owner: { store: null, average_rating: null } });
    }

    res.json(user);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/users', async (req, res) => {
  try {
    const { name, email, address, role } = req.query;
    let whereClause = 'WHERE 1=1';
    let params = [];
    
    if (name) {
      whereClause += ' AND name LIKE ?';
      params.push(`%${name}%`);
    }
    if (email) {
      whereClause += ' AND email LIKE ?';
      params.push(`%${email}%`);
    }
    if (address) {
      whereClause += ' AND address LIKE ?';
      params.push(`%${address}%`);
    }
    if (role) {
      whereClause += ' AND role = ?';
      params.push(role);
    }
    
    const [rows] = await pool.query(`SELECT id, name, email, address, role FROM users ${whereClause} ORDER BY name ASC`, params);
    res.json(rows);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post(
  '/users',
  [body('name').isLength({ min: 2, max: 60 }), body('email').isEmail(), body('address').isLength({ max: 400 }), body('password').isLength({ min: 8, max: 16 }).matches(/[A-Z]/).matches(/[^A-Za-z0-9]/), body('role').isIn(['ADMIN', 'USER', 'OWNER'])],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    
    const { name, email, address, password, role } = req.body;
    try {
      const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
      if (existing.length) return res.status(400).json({ message: 'Email already in use' });
      
      const bcrypt = require('bcryptjs');
      const hash = await bcrypt.hash(password, 10);
      const [result] = await pool.query(
        'INSERT INTO users (name, email, address, password_hash, role) VALUES (?, ?, ?, ?, ?)',
        [name, email, address || '', hash, role]
      );
      
      res.status(201).json({ id: result.insertId });
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

router.post(
  '/stores',
  [body('name').isLength({ min: 2, max: 60 }), body('address').isLength({ max: 400 }), body('email').isEmail()],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { name, address, email, ownerId } = req.body;
    try {
      const [result] = await pool.query(
        'INSERT INTO stores (name, address, email, owner_id) VALUES (?, ?, ?, ?)',
        [name, address || '', email, ownerId || null]
      );
      res.status(201).json({ id: result.insertId });
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

router.put(
  '/stores/:id',
  [body('name').optional().isLength({ min: 2, max: 60 }), body('address').optional().isLength({ max: 400 }), body('email').optional().isEmail()],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { id } = req.params;
    const { name, address, email, ownerId } = req.body;
    try {
      await pool.query('UPDATE stores SET name = COALESCE(?, name), address = COALESCE(?, address), email = COALESCE(?, email), owner_id = COALESCE(?, owner_id) WHERE id = ?', [name, address, email, ownerId, id]);
      res.json({ ok: true });
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

router.get('/stores', async (req, res) => {
  try {
    const { name, email, address } = req.query;
    let whereClause = 'WHERE 1=1';
    let params = [];
    
    if (name) {
      whereClause += ' AND s.name LIKE ?';
      params.push(`%${name}%`);
    }
    if (email) {
      whereClause += ' AND s.email LIKE ?';
      params.push(`%${email}%`);
    }
    if (address) {
      whereClause += ' AND s.address LIKE ?';
      params.push(`%${address}%`);
    }
    
    const [rows] = await pool.query(`SELECT s.*, (SELECT AVG(r.rating) FROM ratings r WHERE r.store_id = s.id) as average_rating FROM stores s ${whereClause} ORDER BY s.name ASC`, params);
    res.json(rows);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;


