import 'dotenv/config';
import express from 'express';
import cors from "cors";




import authRoutes from './routes/authRoutes.js'
import locationRoutes from './routes/locationRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import watchRoutes from './routes/watchRoutes.js';

import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


const app = express();
app.use(express.json());

app.use(cors());

app.use(express.static(path.join(__dirname, "../public")));


app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/watched', watchRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT,'0.0.0.0', () => console.log(`FloodGuard NG running on http://localhost:${PORT}`));