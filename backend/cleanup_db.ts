import { MongoClient } from 'mongodb';

async function main() {
  const url = 'mongodb://localhost:27017';
  const client = new MongoClient(url);
  try {
    await client.connect();
    const db = client.db('healthcare_crm');
    await db.collection('User').drop().catch(() => {});
    await db.collection('users').deleteMany({});
    console.log('Cleaned up User and users collections');
  } finally {
    await client.close();
  }
}
main().catch(console.error);
