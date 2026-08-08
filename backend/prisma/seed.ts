import { PrismaClient, Role, CustomerType, CustomerStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Password Hashes
  const defaultPasswordHash = await bcrypt.hash('Password@123', 10);
  const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
  const salesPasswordHash = await bcrypt.hash('Sales@123', 10);
  const warehousePasswordHash = await bcrypt.hash('Warehouse@123', 10);
  const accountsPasswordHash = await bcrypt.hash('Accounts@123', 10);

  // 2. Create Users for all 4 roles
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      passwordHash: adminPasswordHash,
      name: 'System Admin',
      role: Role.ADMIN,
    },
  });

  const salesUser = await prisma.user.upsert({
    where: { email: 'sales@example.com' },
    update: {},
    create: {
      email: 'sales@example.com',
      passwordHash: salesPasswordHash,
      name: 'Sarah Sales Manager',
      role: Role.SALES,
    },
  });

  const warehouseUser = await prisma.user.upsert({
    where: { email: 'warehouse@example.com' },
    update: {},
    create: {
      email: 'warehouse@example.com',
      passwordHash: warehousePasswordHash,
      name: 'William Warehouse Supervisor',
      role: Role.WAREHOUSE,
    },
  });

  const accountsUser = await prisma.user.upsert({
    where: { email: 'accounts@example.com' },
    update: {},
    create: {
      email: 'accounts@example.com',
      passwordHash: accountsPasswordHash,
      name: 'Alex Accounts Executive',
      role: Role.ACCOUNTS,
    },
  });

  console.log('Created Users:', {
    admin: adminUser.email,
    sales: salesUser.email,
    warehouse: warehouseUser.email,
    accounts: accountsUser.email,
  });

  // 3. Create Sample Customers
  const customer1 = await prisma.customer.upsert({
    where: { id: '00000000-0000-0000-0000-000000000001' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000001',
      name: 'Rajesh Kumar',
      mobile: '+919876543210',
      email: 'rajesh@apexindustrial.com',
      businessName: 'Apex Industrial Tools Pvt Ltd',
      gstNumber: '27AAAAA0000A1Z5',
      customerType: CustomerType.WHOLESALE,
      address: 'Plot 45, MIDC Industrial Area, Andheri East, Mumbai, Maharashtra 400093',
      status: CustomerStatus.ACTIVE,
      followUpDate: new Date(Date.now() + 86400000 * 3), // 3 days in future
      notes: 'Key distributor for heavy machinery tools. Requested catalog update.',
      createdById: salesUser.id,
    },
  });

  const customer2 = await prisma.customer.upsert({
    where: { id: '00000000-0000-0000-0000-000000000002' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000002',
      name: 'Priya Sharma',
      mobile: '+919123456789',
      email: 'priya@metroretail.com',
      businessName: 'Metro Hardware Stores',
      gstNumber: '27BBBBB1111B1Z2',
      customerType: CustomerType.RETAIL,
      address: 'Shop 12, Main Commercial Complex, Connaught Place, New Delhi 110001',
      status: CustomerStatus.LEAD,
      followUpDate: new Date(Date.now() + 86400000 * 1), // 1 day in future
      notes: 'Interested in bulk orders of power drills and safety gear.',
      createdById: salesUser.id,
    },
  });

  // 4. Create Initial Follow-up Notes
  await prisma.customerNote.createMany({
    data: [
      {
        customerId: customer1.id,
        note: 'Called client to discuss bulk pricing tiers for Q3.',
        createdById: salesUser.id,
      },
      {
        customerId: customer1.id,
        note: 'Sent revised quotation via email.',
        createdById: salesUser.id,
      },
    ],
    skipDuplicates: true,
  });

  // 5. Create Sample Products
  const product1 = await prisma.product.upsert({
    where: { sku: 'DR-HEAVY-2000' },
    update: {},
    create: {
      name: 'Heavy Duty Rotary Drill 2000W',
      sku: 'DR-HEAVY-2000',
      category: 'Power Tools',
      unitPrice: 4500.00,
      currentStock: 50,
      minStockAlert: 10,
      location: 'Warehouse A - Bay 3',
    },
  });

  const product2 = await prisma.product.upsert({
    where: { sku: 'SA-HELMET-PRO' },
    update: {},
    create: {
      name: 'Industrial Safety Helmet - Pro Yellow',
      sku: 'SA-HELMET-PRO',
      category: 'Safety Equipment',
      unitPrice: 650.00,
      currentStock: 120,
      minStockAlert: 20,
      location: 'Warehouse B - Rack 1',
    },
  });

  const product3 = await prisma.product.upsert({
    where: { sku: 'TL-WRENCH-SET' },
    update: {},
    create: {
      name: 'Precision Socket Wrench Set 24-Piece',
      sku: 'TL-WRENCH-SET',
      category: 'Hand Tools',
      unitPrice: 2200.00,
      currentStock: 4, // Intentionally low stock to trigger alert UI
      minStockAlert: 10,
      location: 'Warehouse A - Shelf C2',
    },
  });

  console.log('Seeded Products:', [product1.sku, product2.sku, product3.sku]);
  console.log('Database seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
