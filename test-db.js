const mongoose = require('mongoose');

const uri = 'mongodb+srv://shivamkumar981198_db_user:6LWnepvny4kBj0m2@cluster0.av9exse.mongodb.net/mission100?appName=Cluster0';

async function testConnection() {
  try {
    console.log('⏳ Connecting to MongoDB Atlas...');
    await mongoose.connect(uri);
    console.log('✅ Connection Successful!');
    console.log('🔗 Database:', mongoose.connection.name);
    console.log('📡 Host:', mongoose.connection.host);
    process.exit(0);
  } catch (error) {
    console.error('❌ Connection Failed:', error);
    process.exit(1);
  }
}

testConnection();
