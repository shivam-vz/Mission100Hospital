const mongoose = require('mongoose');

async function fix() {
  await mongoose.connect('mongodb://localhost:27017/mission100');
  const User = mongoose.model('User', new mongoose.Schema({}, { strict: false }), 'users');
  const Doctor = mongoose.model('Doctor', new mongoose.Schema({}, { strict: false }), 'doctors');
  const Prescription = mongoose.model('Prescription', new mongoose.Schema({}, { strict: false }), 'prescriptions');
  
  const souvikUser = await User.findOne({ email: 'souvik@mission100.com' });
  const souvikDoctor = await Doctor.findOne({ userId: souvikUser._id });
  
  await Prescription.updateMany({}, {
    $set: { doctorId: souvikDoctor._id }
  });
  
  console.log('Updated prescriptions to link to Dr. Souvik');
  process.exit(0);
}

fix().catch(console.error);
