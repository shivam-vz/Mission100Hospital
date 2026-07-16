const mongoose = require('mongoose');
async function run() {
  await mongoose.connect('mongodb://localhost:27017/mission100');
  const docs = await mongoose.connection.db.collection('doctors').find({}).toArray();
  console.log(docs.map(d => d.specialization));
  process.exit(0);
}
run();
