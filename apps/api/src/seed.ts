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
  await Doctor.deleteMany({});

  // Create sample doctors
  const doctorsData = [
    {
      name: 'Dr. Souvik Mahapatra',
      spec: 'General Physician',
      exp: 5,
      fee: 500,
      rating: 4.9,
      avatar: '/souvik.jpeg',
      email: 'souvik@mission100.com',
      bio: 'Dr. Souvik Mahapatra is a dedicated and compassionate healthcare professional. With clinical experience as a General Physician and a background in comprehensive medical care, he is committed to providing holistic healthcare solutions and comprehensive patient care.\n\nAreas of Clinical Focus:\n- Comprehensive Medical Care\n- Patient Management\n- Preventive Healthcare',
      qualification: 'MBBS',
      languages: ['Hindi', 'English']
    },
    {
      name: 'Ayushi Gangwar',
      spec: 'Dietitian',
      exp: 4,
      fee: 400,
      rating: 4.8,
      avatar: '/ayushi.jpeg',
      email: 'ayushi@mission100.com',
      bio: 'Ayushi has expertise in clinical nutrition, personalized diet planning, and therapeutic nutrition counseling. She provides practical, evidence-based dietary guidance to help patients improve their health, drawing from her experience at Chandan Hospital.\n\nAreas of Clinical Focus:\n- Diabetes Management\n- Hypertension\n- Weight Management\n- Gluten-Free Diets',
      qualification: 'M.Sc (Food and Nutrition)',
      languages: ['Hindi', 'English']
    },
    {
      name: 'Shikha Sharma',
      spec: 'Clinical Nutritionist',
      exp: 5,
      fee: 450,
      rating: 4.7,
      avatar: '/shikha-sharma.jpeg',
      email: 'shikha@mission100.com',
      bio: 'Shikha Sharma is a clinical nutritionist with experience in hospital settings. She specializes in creating balanced, personalized diet plans tailored to both vegetarian and non-vegetarian lifestyles to support overall health and clinical recovery.\n\nAreas of Clinical Focus:\n- Clinical Nutrition\n- Vegetarian & Non-Vegetarian Diets\n- Medical Nutritional Therapy\n\nProfessional Accreditations:\n- Certified Dietitian Nutritionist',
      qualification: 'MSc Nutrition Science',
      languages: ['Hindi', 'English']
    },
    {
      name: 'Dr. Ujjwal Kumar',
      spec: 'General Physician',
      exp: 7,
      fee: 400,
      rating: 4.8,
      avatar: '/ujjawal2.jpeg',
      email: 'ujjwal@mission100.com',
      bio: 'Dr. Ujjwal Kumar is a dedicated and compassionate healthcare professional. With clinical experience as a Duty Medical Officer and a background in homeopathic medicine, he is committed to providing holistic healthcare solutions and comprehensive patient care.\n\nAreas of Clinical Focus:\n- Holistic Healthcare\n- Homeopathic Treatment\n- Patient Management\n- Emergency Handling',
      qualification: 'BHMS',
      languages: ['Hindi', 'English']
    },
    {
      name: 'Ms. Laxmi Singh',
      spec: 'Yoga Instructor',
      exp: 6,
      fee: 350,
      rating: 4.9,
      avatar: '/laxmi-singh2.jpeg',
      email: 'laxmi@mission100.com',
      bio: 'Ms. Laxmi Singh is a certified Yoga Instructor dedicated to promoting physical, mental, and emotional well-being through yoga. She holds a Post Graduation Diploma in Yoga Education and is certified by the Yoga Certification Board in Yoga Teaching and Evaluation. Her approach combines traditional yoga practices with modern wellness techniques to help individuals achieve a healthier and balanced lifestyle.\n\nAreas of Clinical Focus:\n- Yoga Teaching\n- Yoga Evaluation\n- Stress Management\n- Holistic Wellness\n- Lifestyle Improvement',
      qualification: 'PG Diploma in Yoga Education',
      languages: ['Hindi', 'English']
    },
    {
      name: 'Priyanka Bhagat',
      spec: 'Nutritionist & Weight Loss Expert',
      exp: 6,
      fee: 500,
      rating: 4.8,
      avatar: '/priyanka-bhagat.jpeg',
      email: 'priyanka@mission100.com',
      bio: 'Priyanka Bhagat is a Nutritionist and Weight Loss Expert with 6 years of experience in the health and wellness industry. She specializes in nutrition counseling, lifestyle modification, weight management, and holistic wellness. With certifications in Principles of Nutrition, Gut Health, Holistic Health, and Integrative Dietetics, she helps clients achieve sustainable health goals through personalized nutrition strategies and evidence-based guidance. She has successfully guided more than 100 clients toward healthier lifestyles through consistent coaching, education, and wellness consultations.\n\nAreas of Clinical Focus:\n- Weight Loss Management\n- Nutrition Counseling\n- Lifestyle Modification\n- Holistic Wellness\n- Gut Health\n- Weight Gain Programs\n- Healthy Eating Habits\n- Preventive Healthcare',
      qualification: 'Principles of Nutrition, Gut Health, Holistic Health, Integrative Dietetics',
      languages: ['Hindi', 'English']
    },
    {
      name: 'Mr. Aswin',
      spec: 'Gym Trainer',
      exp: 5,
      fee: 300,
      rating: 4.7,
      avatar: '/aswiin.jpeg',
      email: 'aswin@mission100.com',
      bio: 'Mr. Aswin is a dedicated and compassionate fitness professional. With experience as a Fitness Trainer and Gym Coach at Anytime Fitness, he is committed to providing holistic fitness solutions and comprehensive client care.\n\nAreas of Clinical Focus:\n- Strength Training\n- Body Conditioning\n- Weight Management\n- Holistic Fitness\n- Gym Coaching\n- Personal Training\n- Exercise Programming\n- Injury Prevention\n\nProfessional Accreditations:\n- Certified Gym Trainer and Coach',
      qualification: 'Anytime Fitness Gym Trainer and Coach',
      languages: ['Hindi', 'English']
    },
    { name: 'Dr. Priya Sharma', spec: 'Cardiology', exp: 12, fee: 500, rating: 4.9, avatar: '👩‍⚕️', email: 'priya@mission100.com' },
    { name: 'Dr. Rahul Verma', spec: 'Dermatology', exp: 8, fee: 400, rating: 4.7, avatar: '👨‍⚕️', email: 'rahul@mission100.com' },
    { name: 'Dr. Anita Desai', spec: 'Neurology', exp: 15, fee: 700, rating: 4.8, avatar: '👩‍⚕️', email: 'anita@mission100.com' },
    { name: 'Dr. Suresh Kumar', spec: 'General', exp: 6, fee: 300, rating: 4.6, avatar: '👨‍⚕️', email: 'suresh@mission100.com' },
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
      consultationFee: doc.fee,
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
