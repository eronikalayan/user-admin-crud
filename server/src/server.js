// Entry point: connect to the databases first, then start the HTTP server.

import app from './app.js';
import { connectMongo } from './config/mongo.js';
// TODO #29: import { connectPostgres } from './config/postgres.js';

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await connectMongo(process.env.MONGODB_URI);
    // TODO #29: await connectPostgres();
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();
