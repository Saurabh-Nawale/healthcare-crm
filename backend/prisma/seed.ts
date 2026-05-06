import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const email = 'riddhi.chatterjee@mitwpu.edu.in';
  const password = 'riddhi';
  const passwordHash = await bcrypt.hash(password, 12);

  const existing = await prisma.user.findUnique({ where: { email } });
  if (!existing) {
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        firstName: 'Riddhi',
        lastName: 'Chatterjee',
        role: 'ADMIN',
        isActive: true,
      },
    });
    console.log('Created user:', user.email);
  } else {
    console.log('User already exists:', existing.email);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
