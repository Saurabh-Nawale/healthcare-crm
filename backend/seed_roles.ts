import { MongoClient } from 'mongodb';
import bcrypt from 'bcryptjs';

async function main() {
  const url = 'mongodb://localhost:27017';
  const client = new MongoClient(url);

  try {
    await client.connect();
    const db = client.db('healthcare_crm');
    const users = db.collection('users');

    const passwordHash = await bcrypt.hash('riddhi', 12);
    const now = new Date();

    const testUsers = [
      {
        email: 'doctor@healthcrm.com',
        password_hash: passwordHash,
        first_name: 'Sarah',
        last_name: 'Jenkins',
        role: 'DOCTOR',
        department: 'Cardiology',
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        email: 'patient@healthcrm.com',
        password_hash: passwordHash,
        first_name: 'John',
        last_name: 'Doe',
        role: 'PATIENT',
        is_active: true,
        created_at: now,
        updated_at: now,
      }
    ];

    for (const u of testUsers) {
      const existing = await users.findOne({ email: u.email });
      if (!existing) {
        await users.insertOne(u);
        console.log(`Created ${u.role}: ${u.email}`);
      } else {
        console.log(`${u.role} already exists: ${u.email}`);
      }
    }
  } finally {
    await client.close();
  }
}

main().catch(console.error);
