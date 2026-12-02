// Replaces all users with sample data.  Run: npm run seed

import { connectMongo, disconnectMongo } from '../config/mongo.js';
import User from '../models/User.js';
// TODO #30: seed users into PostgreSQL instead and clear the activity log:
//   connectPostgres() + connectMongo(), query('DELETE FROM users'), Activity.deleteMany({}),
//   userRepository.create(sample) for each sample, then close both connections in finally.

const SAMPLE_USERS = [
  { fullName: 'Avery Morgan', email: 'avery@example.com', role: 'Admin', status: 'Active' },
  { fullName: 'Jordan Lee', email: 'jordan@example.com', role: 'Member', status: 'Active' },
  { fullName: 'Taylor Reed', email: 'taylor@example.com', role: 'Member', status: 'Inactive' },
];

async function seed() {
  try {
    await connectMongo(process.env.MONGODB_URI);
    await User.deleteMany({});
    await User.insertMany(SAMPLE_USERS);
    console.log(`Inserted ${SAMPLE_USERS.length} users`);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exitCode = 1;
  } finally {
    await disconnectMongo();
  }
}

seed();
