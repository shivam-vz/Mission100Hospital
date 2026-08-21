import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

import dotenv from 'dotenv';
dotenv.config();

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mission100';

const UserSchema = new mongoose.Schema({}, { strict: false, collection: 'users' });
const User = mongoose.models.User || mongoose.model('User', UserSchema);

async function createAdmin() {
  await mongoose.connect(MONGO_URI);
  const email = 'admin@mission100.health';
  const password = 'Mission100@2025';
  const passwordHash = await bcrypt.hash(password, 12);

  const existing = await User.findOne({ email });
  if (existing) {
    await User.updateOne({ email }, { $set: { role: 'ADMIN', passwordHash } });
    console.log(`Updated ${email} → ADMIN`);
  } else {
    await User.create({
      email, passwordHash, role: 'ADMIN', isActive: true, isVerified: true,
      profile: { firstName: 'Mission100', lastName: 'Admin' },
      medicalHistory: [], allergies: [], medications: [],
    });
    console.log(`Created admin: ${email}`);
  }
  console.log(`\n🔑 Login:\n  Email: ${email}\n  Password: ${password}`);
  await mongoose.disconnect();
}

createAdmin().catch(console.error);
