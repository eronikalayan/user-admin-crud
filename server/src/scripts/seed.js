// Replaces all users (PostgreSQL) with sample data and clears the activity log (MongoDB).
// Run: npm run seed

import { connectPostgres, closePostgres, query } from '../config/postgres.js';
import { connectMongo, disconnectMongo } from '../config/mongo.js';
import * as userRepository from '../repositories/userRepository.js';
import Activity from '../models/Activity.js';

const SAMPLE_USERS = [
  { fullName: 'Avery Morgan', email: 'avery@example.com', role: 'Admin', status: 'Active' },
  { fullName: 'Jordan Lee', email: 'jordan@example.com', role: 'Member', status: 'Active' },
  { fullName: 'Taylor Reed', email: 'taylor@example.com', role: 'Member', status: 'Inactive' },
];

async function seed() {
  try {
    await Promise.all([connectPostgres(), connectMongo(process.env.MONGODB_URI)]);
    await query('DELETE FROM users');
    await Activity.deleteMany({});
    for (const user of SAMPLE_USERS) {
      await userRepository.create(user); // one by one, so created_at keeps the list order
    }
    console.log(`Inserted ${SAMPLE_USERS.length} users and cleared the activity log`);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exitCode = 1;
  } finally {
    await Promise.allSettled([closePostgres(), disconnectMongo()]);
  }
}

seed();
