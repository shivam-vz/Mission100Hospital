import Razorpay from 'razorpay';
import dotenv from 'dotenv';
dotenv.config();

async function testRazorpay() {
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;
  
  console.log('Testing Razorpay with Key ID:', key_id);
  
  if (!key_id || !key_secret) {
    console.error('Missing RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET in .env');
    process.exit(1);
  }

  const rzp = new Razorpay({ key_id, key_secret });
  
  try {
    const order = await rzp.orders.create({
      amount: 100, // 1 INR
      currency: 'INR',
      receipt: 'test_receipt_' + Date.now()
    });
    console.log('✅ Razorpay is working! Successfully created a test order:');
    console.log(order);
  } catch (err) {
    console.error('❌ Razorpay Error:', err);
  }
}

testRazorpay();
