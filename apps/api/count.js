const { MongoClient } = require('mongodb');
const uri = "mongodb+srv://shivamkumar981198_db_user:%40Shivam98@cluster0.av9exse.mongodb.net/mission100?appName=Cluster0";
async function run() {
  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db('mission100');
  const doctors = await db.collection('doctors').find().toArray();
  const users = await db.collection('users').find({ role: 'DOCTOR' }).toArray();
  console.log("Doctors collection count:", doctors.length);
  console.log("Doctors in Users collection:", users.length);
  for (let u of users) console.log(u.profile.firstName, u.profile.lastName);
  await client.close();
}
run().catch(console.error);
