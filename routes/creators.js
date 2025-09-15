import express from 'express';
import User from '../models/User.js';
import Post from '../models/Post.js';

const router = express.Router();

// Ambil semua user yang role = creator
router.get('/', async (req,res)=>{
  const creators = await User.find({ role:'creator' });
  res.json(creators);
});

// Ambil detail creator + postingannya
router.get('/:id', async (req,res)=>{
  const creator = await User.findById(req.params.id);
  const posts = await Post.find({ creator_id: req.params.id });
  res.json({ creator, posts });
});

export default router;