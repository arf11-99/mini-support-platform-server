import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  orderId: { type: String, required: true, unique: true },
  creatorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  fanId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // penting!
  transactionStatus: { type: String, default: 'pending' }, // pending/settlement/cancelled
  grossAmount: { type: Number, required: true },
  paymentType: { type: String },
  fraudStatus: { type: String },
  customerName: String,
  customerEmail: String,
  midtransResponse: Object
}, { timestamps: true });

export default mongoose.model('Payment', paymentSchema);
