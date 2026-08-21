import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

import { User, Doctor } from './models';

async function seed() {
  console.log('Connecting to MongoDB...');
  await mongoose.connect(process.env.MONGODB_URI as string);

  console.log('Connected.');

  console.log('Clearing existing seed data...');
  // Only delete seed doctors to preserve any user-added doctors (e.g. John Smith)
  const seedEmails = [
    'souvik@mission100.com',
    'priya@mission100.com',
    'rahul@mission100.com',
    'anita@mission100.com',
    'suresh@mission100.com'
  ];
  const usersToDelete = await User.find({ email: { $in: seedEmails } }).distinct('_id');
  await Doctor.deleteMany({ userId: { $in: usersToDelete } });
  await User.deleteMany({ email: { $in: seedEmails } });

  // Create sample doctors
  const doctorsData = [
    {
      name: 'Dr. Souvik Mahapatra',
      spec: 'General Physician',
      exp: 5,
      fee: 500,
      rating: 4.9,
      avatar: '👨‍⚕️',
      email: 'souvik@mission100.com',
      bio: 'Dr. Souvik Mahapatra is a dedicated and compassionate healthcare professional. With clinical experience as a General Physician and a background in comprehensive medical care, he is committed to providing holistic healthcare solutions and comprehensive patient care.\n\nAreas of Clinical Focus:\n- Comprehensive Medical Care\n- Patient Management\n- Preventive Healthcare',
      qualification: 'MBBS',
      languages: ['Hindi', 'English']
    },
    {
      name: 'Dr. Priya Sharma',
      spec: 'Cardiology',
      exp: 12,
      fee: 500,
      rating: 4.9,
      avatar: '👩‍⚕️',
      email: 'priya@mission100.com',
      bio: 'Dr. Priya Sharma is a certified cardiologist specializing in coronary artery disease, heart failure, and preventive cardiology.',
      qualification: 'MD, DM (Cardiology)',
      languages: ['Hindi', 'English']
    },
    {
      name: 'Dr. Rahul Verma',
      spec: 'Dermatology',
      exp: 8,
      fee: 400,
      rating: 4.7,
      avatar: '👨‍⚕️',
      email: 'rahul@mission100.com',
      bio: 'Dr. Rahul Verma is an expert dermatologist offering advanced treatments for skin, hair, and nail disorders.',
      qualification: 'MD (Dermatology)',
      languages: ['Hindi', 'English']
    },
    {
      name: 'Dr. Anita Desai',
      spec: 'Neurology',
      exp: 15,
      fee: 700,
      rating: 4.8,
      avatar: '👩‍⚕️',
      email: 'anita@mission100.com',
      bio: 'Dr. Anita Desai is a senior neurologist specializing in stroke care, epilepsy, and neurodegenerative disorders.',
      qualification: 'MD, DM (Neurology)',
      languages: ['Hindi', 'English']
    },
    {
      name: 'Dr. Suresh Kumar',
      spec: 'General Medicine',
      exp: 6,
      fee: 300,
      rating: 4.6,
      avatar: '👨‍⚕️',
      email: 'suresh@mission100.com',
      bio: 'Dr. Suresh Kumar is a general physician committed to providing comprehensive primary care and lifestyle advice.',
      qualification: 'MBBS',
      languages: ['Hindi', 'English']
    }
  ];

  // Create sample patient
  const patientHash = await bcrypt.hash('Mission100@2025', 12);
  await User.findOneAndUpdate(
    { email: 'patient@mission100.health' },
    {
      email: 'patient@mission100.health',
      passwordHash: patientHash,
      role: 'PATIENT',
      isActive: true,
      isVerified: true,
      profile: {
        firstName: 'John',
        lastName: 'Doe',
        avatarUrl: '👨',
      }
    },
    { upsert: true, new: true }
  );

  for (const doc of doctorsData) {
    // Check if user exists
    let user = await User.findOne({ email: doc.email });
    if (!user) {
      const passwordHash = await bcrypt.hash('password123', 12);

      // Parse name: strip common title prefixes (Dr., Mr., Mrs., Ms.) then split
      const nameWithoutTitle = doc.name.replace(/^(Dr\.|Mr\.|Mrs\.|Ms\.)\s+/i, '').trim();
      const nameParts = nameWithoutTitle.split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ') || '';

      user = await User.create({
        email: doc.email,
        passwordHash,
        role: 'DOCTOR',
        isActive: true,
        isVerified: true,
        profile: {
          firstName,
          lastName,
          avatarUrl: doc.avatar,
        }
      });
    }

    await Doctor.create({
      userId: user._id,
      specialization: doc.spec,
      department: doc.spec,
      experience: doc.exp,
      qualification: doc.qualification || 'MBBS, MD',
      registrationNumber: `REG-${Math.floor(Math.random() * 10000)}`,
      consultationFee: 999,
      onlineConsultationFee: 499,
      rating: doc.rating,
      totalReviews: 120,
      bio: doc.bio || `Expert in ${doc.spec}`,
      languages: doc.languages || ['English', 'Hindi'],
      isVerified: true,
      isAvailableOnline: true,
      schedules: [
        { dayOfWeek: 'MONDAY', startTime: '09:00', endTime: '17:00', slotDuration: 30, consultationType: 'BOTH', isActive: true },
        { dayOfWeek: 'TUESDAY', startTime: '09:00', endTime: '17:00', slotDuration: 30, consultationType: 'BOTH', isActive: true },
        { dayOfWeek: 'WEDNESDAY', startTime: '09:00', endTime: '17:00', slotDuration: 30, consultationType: 'BOTH', isActive: true },
        { dayOfWeek: 'THURSDAY', startTime: '09:00', endTime: '17:00', slotDuration: 30, consultationType: 'BOTH', isActive: true },
        { dayOfWeek: 'FRIDAY', startTime: '09:00', endTime: '17:00', slotDuration: 30, consultationType: 'BOTH', isActive: true },
      ]
    });
  }

  console.log(`Seeded ${doctorsData.length} doctors.`);
  process.exit(0);
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
