import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// Direct connection to Atlas
const MONGODB_URI = 'mongodb+srv://appmission100hospital_db_user:WeqgFzgY0eyM3Z6C@cluster0.4rsdaiz.mongodb.net/mission100?retryWrites=true&w=majority';

import { User, Doctor } from '../models';

async function seed() {
  console.log('Connecting to MongoDB Atlas...');
  console.log('URI:', MONGODB_URI.replace(/:[^@]+@/, ':****@'));
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to:', mongoose.connection.name, 'Host:', mongoose.connection.host);

  const doctorsData = [
    {
      firstName: 'Souvik',
      lastName: 'Mahapatra',
      email: 'souvik@mission100.health',
      spec: 'General Physician',
      dept: 'General Medicine',
      exp: 8,
      fee: 499,
      rating: 4.9,
      avatar: 'assets/souvik.jpeg',
      bio: 'Dr. Souvik Mahapatra is an experienced general physician with 8+ years of practice. Specializes in preventive care, lifestyle medicine and chronic disease management.',
      qualification: 'MBBS, MD',
      languages: ['Hindi', 'English']
    },
    {
      firstName: 'Ayushi',
      lastName: 'Gangwar',
      email: 'ayushi@mission100.health',
      spec: 'Nutritionist & Dietitian',
      dept: 'Nutrition',
      exp: 6,
      fee: 399,
      rating: 4.8,
      avatar: 'assets/ayushi.jpeg',
      bio: 'Dr. Ayushi Gangwar is a certified nutritionist and dietitian. She creates personalized diet plans for weight management, PCOS, diabetes, and sports nutrition.',
      qualification: 'M.Sc (Food and Nutrition)',
      languages: ['Hindi', 'English']
    },
    {
      firstName: 'Shikha',
      lastName: 'Sharma',
      email: 'shikha@mission100.health',
      spec: 'Clinical Nutritionist',
      dept: 'Nutrition',
      exp: 5,
      fee: 349,
      rating: 4.7,
      avatar: 'assets/shikha-sharma.jpeg',
      bio: 'Shikha Sharma is a clinical nutritionist focusing on therapeutic diets, gut health, and metabolic disorders. She helps patients achieve lasting lifestyle changes.',
      qualification: 'MSc Nutrition Science',
      languages: ['Hindi', 'English']
    },
    {
      firstName: 'Ujjwal',
      lastName: 'Kumar',
      email: 'ujjwal@mission100.health',
      spec: 'Homeopathic Doctor',
      dept: 'Homeopathy',
      exp: 10,
      fee: 299,
      rating: 4.8,
      avatar: 'assets/ujjawal2.jpeg',
      bio: 'Dr. Ujjwal Kumar is a seasoned homeopathic physician with over 10 years of experience treating chronic illnesses, skin conditions, and autoimmune disorders naturally.',
      qualification: 'BHMS',
      languages: ['Hindi', 'English']
    },
    {
      firstName: 'Laxmi',
      lastName: 'Singh',
      email: 'laxmi@mission100.health',
      spec: 'Yoga & Wellness Expert',
      dept: 'Wellness',
      exp: 7,
      fee: 249,
      rating: 4.9,
      avatar: 'assets/laxmi-singh2.jpeg',
      bio: 'Laxmi Singh is a certified yoga educator and wellness coach. She offers personalized yoga therapy sessions for stress relief, flexibility, back pain and mental health.',
      qualification: 'PG Diploma in Yoga Education',
      languages: ['Hindi', 'English']
    },
    {
      firstName: 'Priyanka',
      lastName: 'Bhagat',
      email: 'priyanka@mission100.health',
      spec: 'Certified Nutritionist',
      dept: 'Nutrition',
      exp: 4,
      fee: 329,
      rating: 4.8,
      avatar: 'assets/priyanka-bhagat.jpeg',
      bio: 'Priyanka Bhagat is a certified nutritionist and health coach. She specializes in weight management, hormonal balance, and plant-based nutrition plans.',
      qualification: 'Certified Nutritionist & Health Coach',
      languages: ['Hindi', 'English']
    },
    {
      firstName: 'Aswin',
      lastName: 'Kumar',
      email: 'aswin@mission100.health',
      spec: 'Fitness Coach',
      dept: 'Fitness',
      exp: 5,
      fee: 199,
      rating: 4.7,
      avatar: 'assets/aswiin.jpeg',
      bio: 'Aswin Kumar is a certified fitness coach with expertise in strength training, weight loss, and functional fitness. He creates custom workout plans for all fitness levels.',
      qualification: 'Certified Personal Trainer',
      languages: ['Hindi', 'English']
    }
  ];

  let created = 0;
  for (const doc of doctorsData) {
    try {
      let user = await User.findOne({ email: doc.email });
      if (!user) {
        const passwordHash = await bcrypt.hash('Mission100@2026', 12);
        user = await User.create({
          email: doc.email,
          passwordHash,
          role: 'DOCTOR',
          isActive: true,
          isVerified: true,
          profile: {
            firstName: doc.firstName,
            lastName: doc.lastName,
            avatarUrl: doc.avatar,
          }
        });
        console.log(`  Created user: ${doc.email}`);
      } else {
        console.log(`  User exists: ${doc.email}`);
      }

      const existingDoc = await Doctor.findOne({ userId: user._id });
      if (!existingDoc) {
        const doctor = await Doctor.create({
          userId: user._id,
          specialization: doc.spec,
          department: doc.dept,
          experience: doc.exp,
          qualification: doc.qualification,
          registrationNumber: `REG-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
          consultationFee: doc.fee,
          onlineConsultationFee: doc.fee,
          rating: doc.rating,
          totalReviews: 120,
          bio: doc.bio,
          languages: doc.languages,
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
        console.log(`  Created doctor: Dr. ${doc.firstName} ${doc.lastName} (${doc.spec}) _id=${doctor._id}`);
        created++;
      } else {
        console.log(`  Doctor exists: Dr. ${doc.firstName} ${doc.lastName}`);
      }
    } catch (err: any) {
      console.error(`  ERROR for ${doc.email}:`, err.message);
    }
  }

  console.log(`\nDone! Created ${created} doctors.`);
  
  // Verify
  const totalDocs = await Doctor.countDocuments();
  const totalUsers = await User.countDocuments({ role: 'DOCTOR' });
  console.log(`Verification: ${totalUsers} doctor users, ${totalDocs} doctor profiles in DB`);
  
  process.exit(0);
}

seed().catch(err => {
  console.error('FATAL:', err.message);
  process.exit(1);
});
