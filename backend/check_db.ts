import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
  const users = await prisma.user.findMany();
  console.log('Users in DB:', users.length);
  const appointments = await prisma.appointment.findMany();
  console.log('Appointments in DB:', appointments.length);
  if (appointments.length > 0) {
    console.log('Latest Appointment:', JSON.stringify(appointments[0]));
  }
}
main().catch(console.error).finally(() => prisma.$disconnect());
