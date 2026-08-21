import { connectDB, closeConnection } from './src/config/database';
import { OTPCode, User } from './src/models';

async function run() {
  await connectDB();
  const user = await User.findOne({ email: 'shivamkumar88722@gmail.com' });
  if (user) {
    const otp = await OTPCode.findOne({ userId: user._id }).sort({ createdAt: -1 });
    console.log('OTP for shivamkumar88722@gmail.com is:', otp ? otp.code : 'Not found');
  } else {
    console.log('User not found');
  }
  await closeConnection();
}

run();
