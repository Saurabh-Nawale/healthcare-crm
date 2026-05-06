import { MongoClient } from 'mongodb';
import bcrypt from 'bcryptjs';

async function main() {
  const url = 'mongodb://localhost:27017';
  const client = new MongoClient(url);

  try {
    await client.connect();
    console.log('Connected to MongoDB');
    const db = client.db('healthcare_crm');
    const users = db.collection('users');

    const email = 'riddhi.chatterjee@mitwpu.edu.in';
    const password = 'riddhi';
    const passwordHash = await bcrypt.hash(password, 12);

    const existing = await users.findOne({ email });
    if (!existing) {
      const result = await users.insertOne({
        email,
        password_hash: passwordHash,
        first_name: 'Riddhi',
        last_name: 'Chatterjee',
        role: 'ADMIN',
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      });
      console.log('Created user with raw driver:', result.insertedId);
    } else {
      console.log('User already exists in DB');
    }
  } finally {
    await client.close();
  }
}

main().catch(console.error);
