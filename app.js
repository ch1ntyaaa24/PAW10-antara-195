require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path'); // 1. Modul path bawaan Node.js
const { sequelize } = require('./models');

const adminRoutes = require('./routes/admin.routes');
const productRoutes = require('./routes/product.routes');
const chatRoutes = require('./routes/chat.routes');

const app = express();

app.use(express.json());

// 2. TAMBAHAN: Serve file static (CSS, JS Frontend, Gambar) dari folder 'public'
app.use(express.static(path.join(__dirname, 'public')));

// Serve file HTML dari folder 'views'
app.use(express.static(path.join(__dirname, 'views')));

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'secret-default',
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24, // 1 hari
      httpOnly: true,
    },
  })
);

// Routing API
app.use('/api/admin', adminRoutes);
app.use('/api/products', productRoutes);
app.use('/api/chat', chatRoutes);

// 3. TAMBAHAN: Endpoint Rute untuk Menampilkan Halaman HTML UI
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'landing.html'));
});

app.get('/chat', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'chat.html'));
});

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'admin.html'));
});

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await sequelize.authenticate();
    console.log('Koneksi database berhasil');

    await sequelize.sync();
    console.log('Sync model selesai');

    app.listen(PORT, () => {
      console.log(`Server jalan di http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Gagal konek ke database:', err.message);
  }
}

start();