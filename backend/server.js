import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import connectDB from './src/config/db.js';

import ticketRoutes from './src/routes/ticketRoutes.js';
import authRoutes from './src/routes/authRoutes.js';
import { upload, createReport } from './src/controllers/reportController.js';
import { startEscalationMonitor } from './src/services/escalationService.js';
import { initSocket } from './src/services/socketService.js';

connectDB();

const app = express();
const httpServer = createServer(app);
const io = initSocket(httpServer);

app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));

app.use('/api/tickets', ticketRoutes);
app.use('/api/auth', authRoutes);
app.post('/api/reports', upload.single('photo'), createReport);

startEscalationMonitor(io);

const PORT = parseInt(process.env.PORT, 10) || 5000;

httpServer.on('error', (error) => {
  if (error.syscall !== 'listen') {
    throw error;
  }

  const bind = typeof PORT === 'string' ? `Pipe ${PORT}` : `Port ${PORT}`;

  if (error.code === 'EADDRINUSE') {
    console.error(`❌ ${bind} is already in use. Stop the other process or set PORT in .env to a different free port.`);
    process.exit(1);
  }

  throw error;
});

httpServer.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
