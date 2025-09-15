import mongoose from 'mongoose';

const supportSchema = new mongoose.Schema({
  fan_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  creator_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true }
}, { timestamps: true });

export default mongoose.model('Support', supportSchema);
