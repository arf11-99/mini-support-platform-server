import express from 'express';

const router = express.Router();

// dummy AI caption
router.post('/caption', (req,res)=>{
  // bisa panggil OpenAI API di sini, tapi kita dummy dulu
  const captions = [
    'Thank you for supporting my art 💖',
    'Your support means the world 🌍',
    'Grateful for your kindness 🙏'
  ];
  const randomCaption = captions[Math.floor(Math.random()*captions.length)];
  res.json({ caption: randomCaption });
});

export default router;