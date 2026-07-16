const mongoose = require('mongoose');

const uri = 'mongodb://localhost:27017/mission100

async function checkDoctors() {
  try {
    await mongoose.connect(uri);
    const db = mongoose.connection.db;
    const doctors = await db.collection('doctors').find({}).toArray();
    console.log(`Found ${doctors.length} doctors`);
    doctors.forEach(d => {
        console.log(`- Doctor ID: ${d._id}, userId: ${d.userId}, isVerified: ${d.isVerified}, name: ${d.name || d.bio || 'Unknown'}, specialization: ${d.specialization}`);
    });
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkDoctors();
