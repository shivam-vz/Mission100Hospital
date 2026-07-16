import mongoose from 'mongoose';
import { getMedicalHistory } from './apps/api/src/services/user.service.ts';
import { env } from './apps/api/src/config/index.ts';

async function run() {
  await mongoose.connect(env.mongoUri);
  const history = await getMedicalHistory('6a2d096690abdcf763fe7bf0');
  console.log(history);
  process.exit(0);
}
run();
