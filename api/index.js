import express from 'express';
import cors from 'cors';
import geeRoutes from '../backend/routes/geeRoutes.js';
import { initGEE } from '../backend/gee.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Middleware to initialize GEE dynamically, required for Serverless Functions cold starts
app.use(async (req, res, next) => {
  try {
    await initGEE();
    next();
  } catch (err) {
    console.error('GEE Init Error', err);
    res.status(500).json({ success: false, error: 'GEE Initialization failed' });
  }
});

app.get('/api/health', (req, res) => res.json({ success: true, message: 'API is healthy' }));
app.use('/api', geeRoutes);

export default app;
