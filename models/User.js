import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  name: { type: String },
  role: { type: String, enum: ['creator', 'fan'], default: 'fan' },
  balance: { type: Number, default: 0 },
  otp: { type: String, default: null }
}, { timestamps: true });

export default mongoose.model('User', userSchema);
