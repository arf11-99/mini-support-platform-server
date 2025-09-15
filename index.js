import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import { Server } from 'socket.io';
import http from 'http';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.js';
import creatorsRoutes from './routes/creators.js';
import supportsRoutes from './routes/supports.js';
import aiRoutes from './routes/ai.js';
import postsRoutes from './routes/posts.js';
import paymentsRoutes from './routes/payments.js';
import midtransRoutes from './routes/midtrans.js';

dotenv.config();

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

app.use(cors());
app.use(express.json());

// inject io ke req
app.use((req, res, next) => {
  req.io = io;
  next();
});

// routes
app.use('/api/auth', authRoutes);
app.use('/api/creators', creatorsRoutes);
app.use('/api/supports', supportsRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/posts', postsRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/payments', midtransRoutes);

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB connected'))
.catch(err => console.error('❌ MongoDB connection error:', err));

io.on('connection', (socket) => {
  console.log('user connected', socket.id);

  socket.on('joinCreator', (creatorId) => {
    if (!creatorId) return;
    socket.join(creatorId.toString());
    console.log(`socket ${socket.id} joined room ${creatorId}`);
  });
});

app.get('/', (req, res) => res.send('API Running'));

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
