const mongoose = require('mongoose');

async function seed() {
  await mongoose.connect('mongodb://localhost:27017/mission100');
  
  const User = mongoose.model('User', new mongoose.Schema({}, { strict: false }), 'users');
  const Doctor = mongoose.model('Doctor', new mongoose.Schema({}, { strict: false }), 'doctors');
  const Consultation = mongoose.model('Consultation', new mongoose.Schema({}, { strict: false }), 'consultations');
  const Prescription = mongoose.model('Prescription', new mongoose.Schema({}, { strict: false }), 'prescriptions');
  
  const patient = await User.findOne({ email: 'shivamkumar887722@gmail.com' });
  
  // Get all doctors
  const doctors = await Doctor.find({});
  
  let count = 0;
  for (const doc of doctors) {
    // Check if prescription already exists for this doctor and patient
    const existing = await Prescription.findOne({ doctorId: doc._id, patientId: patient._id });
    if (!existing) {
      // Create fake consultation
      const consultation = await Consultation.create({
        patientId: patient._id,
        doctorId: doc._id,
        type: 'ONLINE',
        status: 'COMPLETED',
        scheduledAt: new Date(Date.now() - Math.floor(Math.random() * 10) * 24 * 60 * 60 * 1000),
        duration: 15,
        symptoms: ['Routine checkup'],
        amount: 500,
        paymentStatus: 'COMPLETED',
        paymentId: new mongoose.Types.ObjectId()
      });
      
      // Create prescription
      await Prescription.create({
        consultationId: consultation._id,
        doctorId: doc._id,
        patientId: patient._id,
        diagnosis: 'General Health Assessment',
        medicines: [
          {
            name: 'Multivitamin',
            dosage: '1 tablet',
            frequency: 'Once a day',
            duration: '30 days',
            timing: 'AFTER_FOOD',
            instructions: 'Take in the morning for daily immunity'
          }
        ],
        instructions: 'Maintain a healthy diet and stay hydrated.',
        followUpDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      });
      count++;
    }
  }
  
  console.log(`Successfully added ${count} new prescriptions from our doctors!`);
  process.exit(0);
}

seed().catch(console.error);
