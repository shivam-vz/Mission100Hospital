import mongoose from 'mongoose';
import { Doctor } from './src/models/Doctor';
import { env } from './src/config';

async function updateFees() {
  await mongoose.connect(env.mongodbUri);
  const result = await Doctor.updateMany({}, {
    $set: {
      consultationFee: 999,
      onlineConsultationFee: 499
    }
  });
  console.log('Updated:', result.modifiedCount);
  await mongoose.disconnect();
}
updateFees().catch(console.error);
