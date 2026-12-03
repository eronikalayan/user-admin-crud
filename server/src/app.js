// Express application: middleware, static frontend, API routes, error handling.
// Middleware order matters: Express runs it top to bottom.

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';

import userRoutes from './routes/userRoutes.js';
import activityRoutes from './routes/activityRoutes.js';
import notFound from './middleware/notFound.js';
import errorHandler from './middleware/errorHandler.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLIENT_DIR = path.join(__dirname, '..', '..', 'client', 'public');

const app = express();

app.use(express.json());
app.use(express.static(CLIENT_DIR));

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/users', userRoutes);
app.use('/api/activity', activityRoutes);

app.use('/api', notFound);
app.use(errorHandler);

export default app;
