import express from 'express';
import Post from '../models/Post.js';

const router = express.Router();

// Buat posting baru
router.post('/', async (req,res)=>{
  const { creator_id, text, media_url } = req.body;
  const post = await Post.create({ creator_id, text, media_url });
  res.json(post);
});

// Ambil semua posting milik creator
router.get('/creator/:creatorId', async (req,res)=>{
  const posts = await Post.find({ creator_id: req.params.creatorId });
  res.json(posts);
});

export default router;
