import 'dotenv/config';
import { PrismaClient, Role } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  const password = await argon2.hash('password123');

  const users = [
    { email: 'admin@vchuki.com', name: 'Admin', role: Role.ADMIN },
    { email: 'rahul@example.com', name: 'Rahul', role: Role.USER },
    { email: 'vikram@example.com', name: 'Vikram', role: Role.USER },
    { email: 'arjun@example.com', name: 'Arjun', role: Role.OFFICER },
    { email: 'karan@example.com', name: 'Karan', role: Role.MODERATOR },
  ];

  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: { email: u.email, name: u.name, role: u.role, password },
    });
  }

  console.log('Seeded users');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
