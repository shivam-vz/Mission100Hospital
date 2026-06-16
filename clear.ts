import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected.');
  
  const appointments = await mongoose.connection.collection('appointments').find({}).toArray();
  const doctorIds = [...new Set(appointments.map(a => a.doctorId))];
  
  const doctors = await mongoose.connection.collection('doctors').find({ _id: { $in: doctorIds } }).toArray();
  const validDoctorIds = new Set(doctors.map(d => d._id.toString()));
  
  const orphanedApptIds = appointments
    .filter(a => !validDoctorIds.has(a.doctorId.toString()))
    .map(a => a._id);
    
  if (orphanedApptIds.length > 0) {
    const res = await mongoose.connection.collection('appointments').deleteMany({ _id: { $in: orphanedApptIds } });
    console.log(`Deleted ${res.deletedCount} orphaned appointments.`);
  } else {
    console.log('No orphaned appointments found.');
  }
  
  process.exit(0);
}
run();
