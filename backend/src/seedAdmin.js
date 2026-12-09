import 'dotenv/config';
import { pathToFileURL } from 'node:url';
import mongoose from 'mongoose';
import { connectDatabase } from './config/db.js';
import User from './models/User.js';
import { hashPassword } from './utils/password.js';

export const DEFAULT_ADMIN = {
  fullName: 'Admin',
  employeeId: 'QCU-ADM-0001',
  department: null,
  email: 'admin@gmail.com',
  username: 'admin',
  password: 'password123',
  role: 'admin',
};

export async function ensureDefaultAdmin() {
  const existing = await User.findOne({ email: DEFAULT_ADMIN.email });
  if (existing) {
    return existing;
  }

  return User.create({
    ...DEFAULT_ADMIN,
    password: hashPassword(DEFAULT_ADMIN.password),
    joinedDate: new Date().toISOString().slice(0, 10),
    lastActive: 'Just now',
  });
}

async function runCliSeed() {
  await connectDatabase();
  const existing = await User.findOne({ email: DEFAULT_ADMIN.email });
  if (existing) {
    existing.password = hashPassword(DEFAULT_ADMIN.password);
    existing.role = 'admin';
    await existing.save();
    console.log('Updated existing admin@gmail.com in MongoDB');
  } else {
    await ensureDefaultAdmin();
    console.log('Inserted admin@gmail.com in MongoDB');
  }
  await mongoose.disconnect();
}

const isDirectRun =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun) {
  runCliSeed().catch((err) => {
    console.error('Failed to seed admin:', err);
    process.exit(1);
  });
}
