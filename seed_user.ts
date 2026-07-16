import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

async function seed() {
  await mongoose.connect('mongodb+srv://appmission100hospital_db_user:WeqgFzgY0eyM3Z6C@cluster0.4rsdaiz.mongodb.net/mission100?retryWrites=true&w=majority');
  console.log('Connected to DB');
  
  const UserSchema = new mongoose.Schema({
    firstName: String,
    lastName: String,
    email: String,
    phone: String,
    password: String,
    role: String
  });
  const User = mongoose.model('User', UserSchema);
  
  const hashedPassword = await bcrypt.hash('Mission100@2025', 10);
  
  await User.findOneAndUpdate(
    { email: 'patient@mission100.health' },
    {
      firstName: 'Test',
      lastName: 'Patient',
      email: 'patient@mission100.health',
      phone: '+919876543210',
      password: hashedPassword,
      role: 'PATIENT'
    },
    { upsert: true, new: true }
  );
  
  console.log('User created!');
  process.exit(0);
}
seed();
