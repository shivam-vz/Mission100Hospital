import { connectDB, closeConnection } from './src/config/database';
import { User, OTPCode } from './src/models';

async function run() {
  await connectDB();
  await User.deleteMany({ email: { $in: ['shivamkumar88722@gmail.com', 'shivamkumar836833@gmail.com'] } });
  await OTPCode.deleteMany({});
  console.log('Deleted test users');
  await closeConnection();
}

run();
