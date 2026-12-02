// MongoDB connection (Mongoose). Used by server.js and scripts/seed.js.

import mongoose from 'mongoose';

export async function connectMongo(uri) {
  if (!uri) throw new Error('MONGODB_URI is not set');
  await mongoose.connect(uri);
  console.log(`MongoDB connected: ${mongoose.connection.name}`);
}

export async function disconnectMongo() {
  await mongoose.disconnect();
}
