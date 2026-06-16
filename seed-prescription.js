const mongoose = require('mongoose');

const uri = 'mongodb://localhost:27017/mission100';

const UserSchema = new mongoose.Schema({}, { strict: false });
const DoctorSchema = new mongoose.Schema({}, { strict: false });
const ConsultationSchema = new mongoose.Schema({}, { strict: false });
const PrescriptionSchema = new mongoose.Schema({}, { strict: false });

const User = mongoose.model('User', UserSchema, 'users');
const Doctor = mongoose.model('Doctor', DoctorSchema, 'doctors');
const Consultation = mongoose.model('Consultation', ConsultationSchema, 'consultations');
const Prescription = mongoose.model('Prescription', PrescriptionSchema, 'prescriptions');

async function seed() {
  await mongoose.connect(uri);
  console.log('Connected to MongoDB');

  // Find the patient
  const patient = await User.findOne({ email: 'shivamkumar887722@gmail.com' });
  if (!patient) {
    console.log('Patient not found');
    process.exit(1);
  }

  // Create a Doctor User
  let doctorUser = await User.findOne({ email: 'dr.smith@mission100.health' });
  if (!doctorUser) {
    doctorUser = await User.create({
      email: 'dr.smith@mission100.health',
      role: 'DOCTOR',
      isActive: true,
      isVerified: true,
      profile: {
        firstName: 'John',
        lastName: 'Smith',
        avatarUrl: '/user-avatar.png'
      }
    });
  }

  // Create the Doctor profile
  let doctor = await Doctor.findOne({ userId: doctorUser._id });
  if (!doctor) {
    doctor = await Doctor.create({
      userId: doctorUser._id,
      specialization: 'General Physician',
      qualifications: ['MBBS', 'MD'],
      experience: 15,
      consultationFee: 500,
      rating: 4.8,
      reviewsCount: 120,
      about: 'Experienced general physician.',
      languages: ['English', 'Hindi'],
      availability: []
    });
  }

  // Create a Consultation
  const consultation = await Consultation.create({
    patientId: patient._id,
    doctorId: doctor._id,
    type: 'ONLINE',
    status: 'COMPLETED',
    scheduledAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    duration: 15,
    symptoms: ['Fever', 'Cough', 'Body Ache'],
    amount: 500,
    paymentStatus: 'COMPLETED',
    paymentId: new mongoose.Types.ObjectId()
  });

  // Create a Prescription
  await Prescription.create({
    consultationId: consultation._id,
    doctorId: doctor._id,
    patientId: patient._id,
    diagnosis: 'Viral Pharyngitis with Mild Fever',
    medicines: [
      {
        name: 'Paracetamol 500mg',
        dosage: '1 tablet',
        frequency: 'Thrice a day',
        duration: '3 days',
        timing: 'AFTER_FOOD',
        instructions: 'Take if fever > 100°F'
      },
      {
        name: 'Azithromycin 500mg',
        dosage: '1 tablet',
        frequency: 'Once a day',
        duration: '3 days',
        timing: 'AFTER_FOOD',
        instructions: 'Take in the morning'
      },
      {
        name: 'Vitamin C + Zinc',
        dosage: '1 tablet',
        frequency: 'Once a day',
        duration: '10 days',
        timing: 'AFTER_FOOD',
        instructions: 'Chewable tablet'
      }
    ],
    instructions: 'Drink plenty of warm fluids. Rest well. Follow up if symptoms persist after 3 days.',
    followUpDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) // 3 days from now
  });

  console.log('Successfully seeded real prescription data!');
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
