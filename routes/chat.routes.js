const express = require('express');
const router = express.Router();
const validateChatInput = require('../middlewares/validateChatInput.middleware');

// 1. Tambahkan import getHistory dan deleteHistory dari controller
const { chat, getHistory, deleteHistory } = require('../controllers/chat.controller');

// Endpoint public kirim pesan (POST /api/chat) - Bawaan kamu
router.post('/', validateChatInput, chat);

// 2. TAMBAHAN: Endpoint untuk manajemen riwayat chat pengguna
router.get('/history/:userId', getHistory);       // GET    /api/chat/history/:userId (Ambil riwayat chat user)
router.delete('/history/:userId', deleteHistory); // DELETE /api/chat/history/:userId (Hapus riwayat chat user)

module.exports = router;