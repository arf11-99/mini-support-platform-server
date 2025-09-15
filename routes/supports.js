// server/routes/supports.js
import express from 'express';
import User from '../models/User.js';     // kita pakai User, bukan Creator
import Support from '../models/Support.js';

const router = express.Router();

/**
 * POST /api/supports
 * Body: { fan_id, creator_id, amount }
 */
router.post('/', async (req, res) => {
  try {
    const { fan_id, creator_id, amount } = req.body;

    // validasi input
    if (!fan_id || !creator_id || !amount) {
      return res.status(400).json({ message: 'fan_id, creator_id, dan amount wajib diisi' });
    }

    // cek fan
    const fan = await User.findById(fan_id);
    if (!fan || fan.role !== 'fan') {
      return res.status(400).json({ message: 'Fan tidak valid' });
    }

    // cek creator
    const creator = await User.findById(creator_id);
    if (!creator || creator.role !== 'creator') {
      return res.status(400).json({ message: 'Creator tidak valid' });
    }

    // simpan record support
    const support = await Support.create({
      fan_id,
      creator_id,
      amount: Number(amount)
    });

    // update saldo creator
    creator.balance += Number(amount);
    await creator.save();

    res.json({ 
      message: 'Support berhasil dikirim',
      support,
      creatorBalance: creator.balance 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memberi support', error: err.message });
  }
});

/**
 * GET /api/supports/:creator_id
 * Untuk mengambil semua support untuk 1 creator
 */
router.get('/creator/:creator_id', async (req, res) => {
  try {
    const supports = await Support.find({ creator_id: req.params.creator_id })
      .populate('fan_id', 'name')
      .sort({ createdAt: -1 });

    res.json(supports);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal mengambil data support', error: err.message });
  }
});

export default router;
