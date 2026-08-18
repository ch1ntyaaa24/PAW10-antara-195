const bcrypt = require('bcrypt');
const sendResponse = require('../utils/response');
// Import model Admin dan ChatHistory dari index models kamu
const { Admin, ChatHistory } = require('../models');

// ==========================================
// 1. AUTHENTICATION (Bawaan Kode Kamu)
// ==========================================

async function login(req, res) {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return sendResponse(res, {
        code: 400,
        success: false,
        message: 'username dan password wajib diisi',
      });
    }

    const admin = await Admin.findOne({ where: { username } });
    if (!admin) {
      return sendResponse(res, {
        code: 401,
        success: false,
        message: 'username atau password salah',
      });
    }

    const match = await bcrypt.compare(password, admin.password);
    if (!match) {
      return sendResponse(res, {
        code: 401,
        success: false,
        message: 'username atau password salah',
      });
    }

    req.session.adminId = admin.id;

    return sendResponse(res, {
      message: 'Login berhasil',
      data: { id: admin.id, username: admin.username },
    });
  } catch (err) {
    return sendResponse(res, { code: 500, success: false, message: err.message });
  }
}

function logout(req, res) {
  req.session.destroy((err) => {
    if (err) {
      return sendResponse(res, { code: 500, success: false, message: 'Gagal logout' });
    }
    res.clearCookie('connect.sid');
    return sendResponse(res, { message: 'Logout berhasil' });
  });
}

// ==========================================
// 2. FITUR ADMIN: CRUD CHAT HISTORY
// ==========================================

// READ ALL: Mengambil seluruh log chat tersimpan untuk admin dashboard
async function getAllLogs(req, res) {
  try {
    const logs = await ChatHistory.findAll({
      order: [['createdAt', 'DESC']],
    });

    return sendResponse(res, {
      message: 'Berhasil mengambil semua log chat',
      data: logs,
    });
  } catch (err) {
    console.error('GetAllLogs error:', err.message);
    return sendResponse(res, {
      code: 500,
      success: false,
      message: 'Gagal mengambil log chat',
    });
  }
}

// UPDATE: Mengedit teks pesan log chat berdasarkan ID
async function updateLog(req, res) {
  try {
    const { id } = req.params;
    const { message } = req.body;

    if (!message) {
      return sendResponse(res, {
        code: 400,
        success: false,
        message: 'Pesan baru wajib diisi',
      });
    }

    const chatLog = await ChatHistory.findByPk(id);
    if (!chatLog) {
      return sendResponse(res, {
        code: 404,
        success: false,
        message: 'Log chat tidak ditemukan',
      });
    }

    chatLog.message = message;
    await chatLog.save();

    return sendResponse(res, {
      message: 'Log chat berhasil diperbarui',
      data: chatLog,
    });
  } catch (err) {
    console.error('UpdateLog error:', err.message);
    return sendResponse(res, {
      code: 500,
      success: false,
      message: 'Gagal memperbarui log chat',
    });
  }
}

// DELETE: Menghapus 1 pesan spesifik berdasarkan ID
async function deleteLog(req, res) {
  try {
    const { id } = req.params;

    const chatLog = await ChatHistory.findByPk(id);
    if (!chatLog) {
      return sendResponse(res, {
        code: 404,
        success: false,
        message: 'Log chat tidak ditemukan',
      });
    }

    await chatLog.destroy();

    return sendResponse(res, {
      message: 'Log chat berhasil dihapus',
    });
  } catch (err) {
    console.error('DeleteLog error:', err.message);
    return sendResponse(res, {
      code: 500,
      success: false,
      message: 'Gagal menghapus log chat',
    });
  }
}

// ⚠️ PASTIKAN SEMUA FUNGSI TER-EXPORT DI SINI ⚠️
module.exports = {
  login,
  logout,
  getAllLogs,
  updateLog,
  deleteLog,
};