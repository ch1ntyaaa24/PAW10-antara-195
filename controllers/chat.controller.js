const axios = require('axios');
const { ChatHistory, Product } = require('../models');
const sendResponse = require('../utils/response');

// 1. Send Message to AI Bot via OpenRouter
async function chat(req, res) {
  try {
    const { userId, message, allowSave } = req.body;

    if (!message) {
      return sendResponse(res, {
        code: 400,
        success: false,
        message: 'message wajib diisi',
      });
    }

    // Ambil data produk dari database untuk konteks AI
    let productListText = 'Belum ada produk terdaftar.';
    try {
      if (Product) {
        const products = await Product.findAll();
        if (products && products.length > 0) {
          productListText = products
            .map((p) => `- ${p.name}: Rp${p.price} (${p.description})`)
            .join('\n');
        }
      }
    } catch (dbErr) {
      console.warn('Gagal mengambil data produk dari DB:', dbErr.message);
    }

    const systemPrompt = `Kamu adalah Customer Service untuk ${process.env.STORE_NAME || 'Toko Kami'}. 
Jawablah pertanyaan pelanggan dengan sopan, ramah, dan informatif berdasarkan daftar produk berikut:
${productListText}`;

    // Panggil OpenRouter API
    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'google/gemini-2.0-flash-001', // Bisa pakai model gratis di OpenRouter
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: message },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const botReply = response.data.choices[0].message.content;

    // Simpan riwayat jika allowSave = true
    if (allowSave && ChatHistory) {
      try {
        await ChatHistory.create({
          userId: userId || 'anonymous',
          message: `User: ${message} | Bot: ${botReply}`,
          allowSave: true,
        });
      } catch (saveErr) {
        console.warn('Gagal menyimpan riwayat chat:', saveErr.message);
      }
    }

    return sendResponse(res, {
      message: 'Berhasil mendapat respon AI',
      data: {
        reply: botReply,
        savedToHistory: Boolean(allowSave),
      },
    });
  } catch (err) {
    console.error('OpenRouter API Error:', err.response?.data || err.message);
    return sendResponse(res, {
      code: 500,
      success: false,
      message: 'Gagal menghubungi AI, coba lagi nanti',
    });
  }
}

// 2. Ambil Riwayat Chat
async function getHistory(req, res) {
  try {
    const { userId } = req.params;
    const history = await ChatHistory.findAll({
      where: { userId },
      order: [['createdAt', 'ASC']],
    });

    return sendResponse(res, {
      message: 'Berhasil mengambil riwayat chat',
      data: history,
    });
  } catch (err) {
    return sendResponse(res, {
      code: 500,
      success: false,
      message: 'Gagal mengambil riwayat chat',
    });
  }
}

// 3. Hapus Riwayat Chat
async function deleteHistory(req, res) {
  try {
    const { userId } = req.params;
    await ChatHistory.destroy({ where: { userId } });

    return sendResponse(res, {
      message: 'Berhasil menghapus riwayat chat',
    });
  } catch (err) {
    return sendResponse(res, {
      code: 500,
      success: false,
      message: 'Gagal menghapus riwayat chat',
    });
  }
}

module.exports = { chat, getHistory, deleteHistory };