import mongoose from 'mongoose';

/**
 * Connect to MongoDB using MONGODB_URI from environment variables.
 */
export async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not defined in environment variables.');
  }

  await mongoose.connect(uri);
  console.log('Connected to MongoDB');
}
