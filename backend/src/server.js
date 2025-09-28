const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const userRoutes = require('./routes/user');
const ownerRoutes = require('./routes/owner');
const session = require('express-session');
const { pool } = require('./db');

dotenv.config();

const app = express();
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'dev_session_secret',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax' }
}));

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'rating-to-store', timestamp: Date.now() });
});

app.get('/api/test', (req, res) => {
  res.json({ message: 'Backend is working!', timestamp: Date.now() });
});

app.get('/api/public/stats', async (req, res) => {
  try{
    const [[usersCount]] = await pool.query('SELECT COUNT(*) as count FROM users');
    const [[storesCount]] = await pool.query('SELECT COUNT(*) as count FROM stores');
    const [[ratingsCount]] = await pool.query('SELECT COUNT(*) as count FROM ratings');
    res.json({ totalUsers: usersCount.count, totalStores: storesCount.count, totalRatings: ratingsCount.count });
  }catch(e){
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/user', userRoutes);
app.use('/api/owner', ownerRoutes);

app.get('/api/owner/test', (req, res) => {
  res.json({ message: 'Owner routes are working!' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});


