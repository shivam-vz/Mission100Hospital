const mongoose = require('mongoose');

const uri = 'mongodb://localhost:27017/mission100';

async function fixNames() {
  await mongoose.connect(uri);
  console.log('Connected to MongoDB');
  
  const users = await mongoose.connection.db.collection('users').find({}).toArray();
  
  for (const u of users) {
    if (u.email === 'shivamkumar887722@gmail.com') {
      await mongoose.connection.db.collection('users').updateOne(
        { _id: u._id },
        { $set: { 'profile.firstName': 'Shivam', 'profile.lastName': 'Kumar' } }
      );
      console.log(`Updated user ${u.email} name to Shivam Kumar`);
    }
  }

  await mongoose.disconnect();
  console.log('Done.');
  process.exit(0);
}

fixNames().catch(err => { console.error(err); process.exit(1); });
