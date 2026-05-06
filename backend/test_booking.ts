import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  try {
    // Get a patient and a doctor
    const patient = await prisma.user.findFirst({ where: { role: 'PATIENT' } });
    const doctor = await prisma.user.findFirst({ where: { role: 'DOCTOR' } });

    if (!patient || !doctor) {
      console.error('Test data missing (patient or doctor)');
      return;
    }

    console.log(`Booking for patient: ${patient.email} with doctor: ${doctor.email}`);

    const appt = await prisma.appointment.create({
      data: {
        patientId: patient.id,
        providerId: doctor.id,
        scheduledDate: new Date(),
        notes: 'Regular checkup',
        type: 'TELEHEALTH',
        status: 'SCHEDULED'
      }
    });

    console.log('Appointment created:', appt.id);
  } catch (err: any) {
    console.error('Failed to create appointment:', err.message);
  } finally {
    await prisma.$disconnect();
  }
}

main();
