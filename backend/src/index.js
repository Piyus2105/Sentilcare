/**
 * backend/src/index.js — Express server entry point
 */
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const app = express();
const server = require('http').createServer(app);
const io = require('socket.io')(server, {
  cors: { origin: "*", methods: ["GET", "POST"] }
});

app.use(cors());
app.use(express.json());

// Socket.IO Logic
const Vitals = require('./models/Vitals');
io.on('connection', (socket) => {
  console.log(`🔌 New client connected: ${socket.id}`);

  socket.on('vitals_stream', async (data) => {
    try {
      // Data format: { userId, heartRate, systolic, diastolic, steps, calories, source, etc }
      const vitals = new Vitals(data);
      await vitals.save();
      
      // Optionally broadcast to other interested clients or log
      console.log(`[Socket] Saved vitals for user ${data.userId || 'unknown'}`);
    } catch (err) {
      console.error('[Socket] Error saving vitals:', err.message);
    }
  });

  socket.on('disconnect', () => {
    console.log(`🔌 Client disconnected: ${socket.id}`);
  });
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/vitals', require('./routes/vitals'));
app.use('/api/risk', require('./routes/risk'));
app.use('/api/alerts', require('./routes/alerts'));
app.use('/api/contacts', require('./routes/contacts'));

app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'SentinelCare API' }));

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`✅ SentinelCare API + Socket.IO running on port ${PORT}`);
});
