import 'dotenv/config'
import { PrismaPg } from '@prisma/adapter-pg'
import bcrypt from 'bcrypt'

import { PrismaClient } from '../server/src/generated/prisma/client.js'

const connectionString = process.env.DATABASE_URL

if (!connectionString) {
  throw new Error('DATABASE_URL is required to seed the database.')
}

const adapter = new PrismaPg({ connectionString })
const prisma = new PrismaClient({ adapter })

const demoPassword = 'DemoPass123!'

const demoUsers = {
  doctor: {
    id: '00000000-0000-4000-8000-000000000001',
    name: 'Dr. Maya Kapoor',
    email: 'doctor@sweety.test',
    role: 'DOCTOR' as const,
  },
  assignedPatient: {
    id: '00000000-0000-4000-8000-000000000002',
    name: 'Aarav Sharma',
    email: 'patient@sweety.test',
    role: 'PATIENT' as const,
  },
  unassignedPatient: {
    id: '00000000-0000-4000-8000-000000000003',
    name: 'Meera Iyer',
    email: 'unassigned@sweety.test',
    role: 'PATIENT' as const,
  },
}

const sampleReadings = [
  ['00000000-0000-4000-8000-000000000002', '2026-09-30', 'MORNING_FASTING', 96],
  ['00000000-0000-4000-8000-000000000002', '2026-09-30', 'AFTER_DINNER', 156],
  ['00000000-0000-4000-8000-000000000002', '2026-10-01', 'MORNING_FASTING', 92],
  [
    '00000000-0000-4000-8000-000000000002',
    '2026-10-01',
    'AFTER_BREAKFAST',
    138,
  ],
  ['00000000-0000-4000-8000-000000000002', '2026-10-15', 'MORNING_FASTING', 88],
  [
    '00000000-0000-4000-8000-000000000002',
    '2026-10-15',
    'AFTER_BREAKFAST',
    142,
  ],
  ['00000000-0000-4000-8000-000000000002', '2026-10-15', 'AFTER_LUNCH', 151],
  ['00000000-0000-4000-8000-000000000002', '2026-10-15', 'AFTER_DINNER', 164],
  [
    '00000000-0000-4000-8000-000000000003',
    '2026-10-15',
    'MORNING_FASTING',
    104,
  ],
  ['00000000-0000-4000-8000-000000000003', '2026-10-15', 'AFTER_LUNCH', 173],
] as const

const toDatabaseDate = (date: string) => new Date(`${date}T00:00:00.000Z`)

async function seed() {
  const passwordHash = await bcrypt.hash(demoPassword, 12)

  for (const user of Object.values(demoUsers)) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {
        name: user.name,
        passwordHash,
        role: user.role,
      },
      create: {
        ...user,
        passwordHash,
      },
    })
  }

  await prisma.doctorPatientAssignment.upsert({
    where: {
      doctorId_patientId: {
        doctorId: demoUsers.doctor.id,
        patientId: demoUsers.assignedPatient.id,
      },
    },
    update: {},
    create: {
      doctorId: demoUsers.doctor.id,
      patientId: demoUsers.assignedPatient.id,
    },
  })

  for (const [userId, date, slot, value] of sampleReadings) {
    const readingDate = toDatabaseDate(date)

    await prisma.reading.upsert({
      where: {
        userId_date_slot: {
          userId,
          date: readingDate,
          slot,
        },
      },
      update: { value },
      create: {
        userId,
        date: readingDate,
        slot,
        value,
      },
    })
  }

  console.log('Seeded Sweety demo users, assignment, and readings.')
  console.log(`Demo password for all users: ${demoPassword}`)
}

seed()
  .catch((error: unknown) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
