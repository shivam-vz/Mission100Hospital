// Quick script to clean up the duplicate user and test registration
const mongoose = require('mongoose');

const uri = 'mongodb+srv://shivamkumar981198_db_user:6LWnepvny4kBj0m2@cluster0.av9exse.mongodb.net/mission100?appName=Cluster0';

async function cleanup() {
  await mongoose.connect(uri);
  console.log('Connected to MongoDB');
  
  // List all users
  const users = await mongoose.connection.db.collection('users').find({}).toArray();
  console.log(`\nFound ${users.length} users:`);
  users.forEach(u => {
    console.log(`  - ${u.email} (role: ${u.role}, id: ${u._id})`);
  });

  // Delete the stuck user so they can re-register
  if (users.length > 0) {
    const result = await mongoose.connection.db.collection('users').deleteMany({});
    console.log(`\nDeleted ${result.deletedCount} users. You can now register fresh!`);
  }

  await mongoose.disconnect();
  console.log('Done.');
  process.exit(0);
}

cleanup().catch(err => { console.error(err); process.exit(1); });
