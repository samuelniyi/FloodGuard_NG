import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import authRoutes from './routes/authRoutes.js';
import locationRoutes from './routes/locationRoutes.js';
import reportRoutes from './routes/roportRoutes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));  // Get the directory name of the current module

const app = express();

// Middlesware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));  // Serve static files from the 'public' directory

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/location', locationRoutes);
app.use('/api/report', reportRoutes);

// Test route to check if the server is running

app.get('/', (req, res) => {
  res.json({
  Message: 'FloodGuard NG API is running',
  status: 'success'
});
});

// Start server

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`FloodGuard is running on http://localhost:${PORT}`)
}
);