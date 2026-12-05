import 'dotenv/config';
import express from 'express';
import authRoutes from './routes/authRoutes.js'
import locationRoutes from './src/routes/locationRoutes.js';
import reportRoutes from './src/routes/reportRoutes.js';
import watchRoutes from './src/routes/watchRoutes.js';

const app = express();
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/watched', watchRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`FloodGuard NG running on http://localhost:${PORT}`));