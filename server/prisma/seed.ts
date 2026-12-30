import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcryptjs';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL belum diset');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

const WASTE_TYPES = [
  { name: 'Plastik', pricePerKg: 3000 },
  { name: 'Kertas', pricePerKg: 1500 },
  { name: 'Botol Kaca', pricePerKg: 2000 },
  { name: 'Logam', pricePerKg: 5000 },
  { name: 'Kardus', pricePerKg: 1800 },
  { name: 'Elektronik', pricePerKg: 0 },
];

async function main() {
  const unit = await prisma.unit.upsert({
    where: { id: 'unit-pusat' },
    update: {},
    create: {
      id: 'unit-pusat',
      name: 'Unit Bank Sampah Pusat',
      address: 'Jl. Lingkungan Hijau No. 123, Kebumen',
      phone: '+62 812-3456-7890',
    },
  });

  for (const type of WASTE_TYPES) {
    await prisma.wasteType.upsert({
      where: { name: type.name },
      update: { pricePerKg: type.pricePerKg },
      create: type,
    });
  }

  const passwordHash = await bcrypt.hash('password123', 10);

  const users = [
    { name: 'Admin SIMBAS', email: 'admin@simbas.id', role: 'ADMIN' as const, unitId: unit.id },
    {
      name: 'Petugas Lapangan',
      email: 'petugas@simbas.id',
      role: 'PETUGAS' as const,
      unitId: unit.id,
    },
    {
      name: 'Nasabah Contoh',
      email: 'nasabah@simbas.id',
      role: 'NASABAH' as const,
      unitId: unit.id,
      address: 'Jl. Melati No. 5, Kebumen',
      phone: '+62 813-0000-1111',
    },
  ];

  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: { ...user, passwordHash },
    });
  }

  console.log(
    'Seed selesai: 1 unit, %d jenis sampah, %d pengguna.',
    WASTE_TYPES.length,
    users.length,
  );
}

main()
  .catch((err) => {
    console.error('Seed gagal:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
