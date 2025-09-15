// routes/auth.js
import express from 'express';
import User from '../models/User.js';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config(); // load .env file

const router = express.Router();

// ===== KONFIGURASI EMAIL TRANSPORTER =====
const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,  // contoh: "sandbox.smtp.mailtrap.io"
  port: process.env.MAIL_PORT,  // contoh: 2525
  auth: {
    user: process.env.MAIL_USER, // ambil dari .env
    pass: process.env.MAIL_PASS  // ambil dari .env
  }
});

// ===== 1. KIRIM OTP LOGIN =====
router.post('/send-otp', async (req, res) => {
  try {
    const { email, name, role } = req.body;
    if (!email) return res.status(400).json({ message: 'Email diperlukan' });

    // generate OTP random 6 digit
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // cari user berdasar email
    let user = await User.findOne({ email });

    if (!user) {
      // buat user baru dengan OTP
      user = await User.create({ email, name, role, otp, balance: 0 });
    } else {
      // update user lama dengan OTP baru
      user.otp = otp;
      if (name) user.name = name;
      if (role) user.role = role;
      await user.save();
    }

    // kirim email OTP
    await transporter.sendMail({
      from: '"Mini Support" <no-reply@minisupport.com>',
      to: email,
      subject: 'Kode OTP Login Anda',
      text: `Kode OTP Anda adalah ${otp}`
    });

    res.json({ message: 'OTP terkirim' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal mengirim OTP', error: err.message });
  }
});

// ===== 2. VERIFIKASI OTP =====
router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ message: 'Email dan OTP diperlukan' });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User tidak ditemukan' });

    if (user.otp !== otp) {
      return res.status(400).json({ message: 'OTP salah' });
    }

    // bersihkan OTP
    user.otp = null;
    await user.save();

    // generate token sederhana (nanti bisa JWT)
    const token = `token-${user._id}-${Date.now()}`;
    res.json({
      token,
      user
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal verifikasi OTP', error: err.message });
  }
});

// ===== 3. LOGIN DUMMY (FALLBACK) =====
router.post('/login', async (req, res) => {
  try {
    const { name, role } = req.body;
    let user = await User.findOne({ name, role });
    if (!user) {
      user = await User.create({ name, role, balance: 0 });
    }
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal login dummy', error: err.message });
  }
});

export default router;
