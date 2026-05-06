const { MongoClient, ObjectId } = require('mongodb');
require('dotenv').config();

async function seed() {
  const client = new MongoClient(process.env.DATABASE_URL);
  try {
    await client.connect();
    const db = client.db();
    
    // Find all patients
    const patients = await db.collection('patients').find({}).toArray();
    console.log(`Found \${patients.length} patients.`);

    for (const patient of patients) {
      const bills = [
        {
          patient_id: patient._id,
          amount: 150.00,
          balance: 150.00,
          description: 'General Consultation',
          service_date: new Date('2026-04-20'),
          due_date: new Date('2026-05-20'),
          status: 'PENDING',
          created_at: new Date(),
          updated_at: new Date()
        },
        {
          patient_id: patient._id,
          amount: 75.00,
          balance: 75.00,
          description: 'Specialist Referral',
          service_date: new Date('2026-04-25'),
          due_date: new Date('2026-05-25'),
          status: 'PENDING',
          created_at: new Date(),
          updated_at: new Date()
        }
      ];
      await db.collection('billing_records').insertMany(bills);
      console.log('Seeded bills for:', patient.email);
    }
  } finally {
    await client.close();
  }
}

seed().catch(console.error);
