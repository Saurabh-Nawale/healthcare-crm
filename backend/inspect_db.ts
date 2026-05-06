import { MongoClient } from 'mongodb';

async function main() {
  const url = 'mongodb://localhost:27017';
  const client = new MongoClient(url);
  try {
    await client.connect();
    const db = client.db('healthcare_crm');
    const collections = await db.listCollections().toArray();
    console.log('Collections:', collections.map(c => c.name));
    for (const coll of collections) {
      const count = await db.collection(coll.name).countDocuments();
      console.log(`- ${coll.name}: ${count}`);
      if (count > 0) {
        const doc = await db.collection(coll.name).findOne();
        console.log(`  Sample:`, JSON.stringify(doc));
      }
    }
  } finally {
    await client.close();
  }
}
main().catch(console.error);
