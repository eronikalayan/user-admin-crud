// Entry point: connect to both databases first, then start the HTTP server.

import app from './app.js';
import { connectMongo } from './config/mongo.js';
import { connectPostgres } from './config/postgres.js';

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await Promise.all([connectPostgres(), connectMongo(process.env.MONGODB_URI)]);
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();
