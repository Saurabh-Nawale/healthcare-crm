import { PrismaClient } from '@prisma/client';
import { MongoClient } from 'mongodb';

const prisma = new PrismaClient();

async function testPrisma() {
  console.log('Testing Prisma Create...');
  try {
    const user = await prisma.user.create({
      data: {
        email: `prisma_${Date.now()}@test.com`,
        passwordHash: 'hash',
        firstName: 'Prisma',
        lastName: 'User',
        role: 'PATIENT'
      }
    });
    console.log('Prisma Success:', user.id);
  } catch (err: any) {
    console.error('Prisma Failed:', err.message);
  } finally {
    await prisma.$disconnect();
  }
}

async function testRaw() {
  console.log('Testing Raw Mongo Create...');
  const client = new MongoClient("mongodb://localhost:27017/healthcare_crm?authSource=admin&directConnection=true");
  try {
    await client.connect();
    const db = client.db();
    const result = await db.collection('users').insertOne({
      email: `raw_${Date.now()}@test.com`,
      password_hash: 'hash',
      first_name: 'Raw',
      last_name: 'User',
      role: 'PATIENT',
      is_active: true,
      created_at: new Date(),
      updated_at: new Date()
    });
    console.log('Raw Success:', result.insertedId);
  } catch (err: any) {
    console.error('Raw Failed:', err.message);
  } finally {
    await client.close();
  }
}

async function run() {
  await testPrisma();
  await testRaw();
}

run();
