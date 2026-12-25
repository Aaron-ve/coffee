import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// Menu categories from the brief. Order = display order.
const CATEGORIES = [
  'Traditional Ethiopian Coffee',
  'Espresso',
  'Cappuccino and Latte',
  'Cold Coffee',
  'Tea',
  'Fresh Juices',
  'Smoothies',
  'Bakery',
  'Breakfast',
  'Food and Snacks',
];

const slugify = (s) =>
  s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// Sample items only. Prices stay null (not yet confirmed) until the client supplies the real menu.
const SAMPLE_PRODUCTS = {
  'Traditional Ethiopian Coffee': [
    { name: 'Buna Ethiopian Coffee (Sample)', description: 'Sample entry. Replace with the real description.' },
  ],
  Espresso: [
    { name: 'Espresso (Sample)', description: 'Sample entry. Replace with the real description.' },
  ],
};

async function seedAdmin() {
  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!email || !password) {
    throw new Error('SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD must be set in .env');
  }
  if (password.length < 12) {
    throw new Error('SEED_ADMIN_PASSWORD must be at least 12 characters');
  }
  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.adminUser.upsert({
    where: { email },
    update: {},
    create: { email, passwordHash, name: 'Site Owner', role: 'SUPER_ADMIN' },
  });
  console.log(`Admin ensured: ${email}`);
}

async function seedCategories() {
  for (let i = 0; i < CATEGORIES.length; i++) {
    const name = CATEGORIES[i];
    const slug = slugify(name);
    const category = await prisma.category.upsert({
      where: { slug },
      update: {},
      create: { slug, name, displayOrder: i },
    });

    for (let j = 0; j < (SAMPLE_PRODUCTS[name] ?? []).length; j++) {
      const p = SAMPLE_PRODUCTS[name][j];
      const pSlug = slugify(p.name);
      await prisma.product.upsert({
        where: { slug: pSlug },
        update: {},
        create: {
          slug: pSlug,
          name: p.name,
          description: p.description,
          priceEtb: null,
          isSample: true,
          displayOrder: j,
          categoryId: category.id,
        },
      });
    }
  }
  console.log(`Categories ensured: ${CATEGORIES.length}`);
}

async function seedSettings() {
  // Empty placeholders. Real values come from the admin dashboard.
  const defaults = {
    'contact.phone': '',
    'contact.email': '',
    'contact.address': '',
    'contact.mapsUrl': '',
    'social.instagram': '',
    'social.facebook': '',
    'social.tiktok': '',
  };
  for (const [key, value] of Object.entries(defaults)) {
    await prisma.siteSetting.upsert({ where: { key }, update: {}, create: { key, value } });
  }
  console.log('Site settings ensured (empty placeholders)');
}

async function seedOpeningHours() {
  for (let day = 0; day < 7; day++) {
    await prisma.openingHour.upsert({
      where: { dayOfWeek: day },
      update: {},
      create: { dayOfWeek: day, opensAt: null, closesAt: null, isClosed: false },
    });
  }
  console.log('Opening hours ensured (unset placeholders)');
}

async function main() {
  await seedAdmin();
  await seedCategories();
  await seedSettings();
  await seedOpeningHours();
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
