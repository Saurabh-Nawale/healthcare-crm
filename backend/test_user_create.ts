import { prisma } from './src/config/database';

async function test() {
  try {
    const user = await prisma.user.create({
      data: {
        email: `test_${Date.now()}@example.com`,
        passwordHash: 'hash',
        firstName: 'Test',
        lastName: 'User',
        role: 'PATIENT'
      }
    });
    console.log('User created:', user.id);
  } catch (err: any) {
    console.error('Prisma Error:', err.message);
  } finally {
    await prisma.$disconnect();
  }
}

test();
