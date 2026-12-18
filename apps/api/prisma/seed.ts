import 'dotenv/config';
import { Permission, PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { syncStarterCatalog } from '../src/catalog/starter-catalog';

const prisma = new PrismaClient();

const ALL_PERMISSIONS: Permission[] = [
  Permission.manage_products,
  Permission.manage_inventory,
  Permission.manage_taxonomy,
  Permission.manage_orders,
  Permission.manage_staff,
];

async function main(): Promise<void> {
  const adminEmail = (process.env.ADMIN_EMAIL || 'alihossen0646@gmail.com')
    .trim()
    .toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = (process.env.ADMIN_NAME || 'Ali Hossen (Root Admin)').trim();

  if (!adminPassword || adminPassword.length < 8) {
    throw new Error(
      'ADMIN_PASSWORD must be set in apps/api/.env and be at least 8 characters long.',
    );
  }

  // 1) Starter catalog -> PostgreSQL (categories, brands, products, variants, colors)
  const synced = await syncStarterCatalog(prisma, adminEmail);
  console.log(
    `Seeded catalog: ${synced.categories} categories, ${synced.brands} brands, ${synced.products} products.`,
  );

  // 2) Root Super Admin account
  const passwordHash = await bcrypt.hash(adminPassword, 12);
  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    create: {
      email: adminEmail,
      passwordHash,
      name: adminName,
      department: 'Executive Operations',
      designation: 'Super Admin (Root)',
      branch: 'Head Office — Dhaka',
      role: Role.admin,
      permissions: ALL_PERMISSIONS,
      active: true,
      assignedBy: adminEmail,
    },
    update: {
      passwordHash,
      name: adminName,
      role: Role.admin,
      permissions: ALL_PERMISSIONS,
      active: true,
    },
  });
  console.log(`Seeded root Super Admin: ${admin.email}`);
}

main()
  .catch((error) => {
    console.error('Database seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
