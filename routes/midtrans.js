// server/routes/midtrans.js
import express from 'express';
import Payment from '../models/Payment.js';
import Support from '../models/Support.js';
import User from '../models/User.js';

const router = express.Router();

// Webhook Midtrans
router.post('/midtrans-notification', async (req, res) => {
  try {
    console.log('📩 Midtrans notif:', req.body);

    const notif = req.body;
    const orderId = notif.order_id;
    const transactionStatus = notif.transaction_status;

    // cari payment
    const payment = await Payment.findOne({ orderId });
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    // update status payment
    payment.transactionStatus = transactionStatus;
    payment.paymentType = notif.payment_type;
    payment.fraudStatus = notif.fraud_status;
    await payment.save();

    // jika berhasil settlement
    if (transactionStatus === 'settlement') {
      const support = await Support.create({
        fan_id: payment.fanId,
        creator_id: payment.creatorId,
        amount: payment.grossAmount,
      });

      const creator = await User.findById(payment.creatorId);
      creator.balance += payment.grossAmount;
      await creator.save();

      // kirim notifikasi realtime ke creator via socket.io
      if (req.io) {
        req.io.to(payment.creatorId.toString()).emit('balanceUpdated', {
          creatorId: payment.creatorId,
          newBalance: creator.balance,
          amount: payment.grossAmount,
        });
        

        req.io.to(payment.creatorId.toString()).emit('newSupport', {
          message: `${support.amount} received from fan ${support.fan_id}`,
          support,
        });
      }
    }

    res.json({ message: 'ok' });
  } catch (err) {
    console.error('❌ Midtrans notif error:', err);
    res.status(500).json({ message: 'Webhook error', error: err.message });
  }
});

export default router;
