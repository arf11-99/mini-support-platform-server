import mongoose from 'mongoose';

const postSchema = new mongoose.Schema({
  creator_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  text: String,
  media_url: String
}, { timestamps: true });

export default mongoose.model('Post', postSchema);
