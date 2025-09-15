// server/routes/payments.js
import express from 'express';
import midtransClient from 'midtrans-client';
import Payment from '../models/Payment.js';

const router = express.Router();

// Konfigurasi Midtrans
const snap = new midtransClient.Snap({
  isProduction: false,
  serverKey: process.env.MIDTRANS_SERVER_KEY,
});

// Buat transaksi
router.post('/create', async (req, res) => {
  try {
    const { orderId, amount, customerName, customerEmail, creatorId, fanId } = req.body;

    if (!creatorId || !fanId) {
      return res.status(400).json({ message: 'creatorId dan fanId wajib dikirim' });
    }

    // parameter untuk Midtrans
    const parameter = {
      transaction_details: {
        order_id: orderId,
        gross_amount: amount,
      },
      customer_details: {
        first_name: customerName,
        email: customerEmail,
      },
    };

    // bikin transaksi di midtrans
    const transaction = await snap.createTransaction(parameter);

    // simpan payment ke DB
    await Payment.create({
      orderId,
      creatorId,
      fanId,
      grossAmount: amount,
      customerName,
      customerEmail,
      midtransResponse: transaction,
    });

    res.json({ token: transaction.token });
  } catch (err) {
    console.error('❌ Error create payment:', err);
    res.status(500).json({ message: 'Payment creation failed', error: err.message });
  }
});

export default router;
