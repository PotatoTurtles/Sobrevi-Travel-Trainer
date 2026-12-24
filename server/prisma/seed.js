import { PrismaClient } from '@prisma/client';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const prisma = new PrismaClient();
const here = path.dirname(fileURLToPath(import.meta.url));
const studySetPath = path.resolve(here, '../../study-set.json');

try {
  const rawStudySet = await readFile(studySetPath, 'utf8');
  const items = JSON.parse(rawStudySet.replace(/^\uFEFF/, ''));
  await prisma.studySet.upsert({
    where: { slug: 'travel-spanish-basics' },
    update: {
      title: 'Spanish for travel',
      description: '100 useful words and phrases for getting around.',
      items: {
        deleteMany: {},
        create: items.map(({ id, english, spanish }) => ({ id, english, spanish })),
      },
    },
    create: {
      slug: 'travel-spanish-basics',
      title: 'Spanish for travel',
      description: '100 useful words and phrases for getting around.',
      items: { create: items.map(({ id, english, spanish }) => ({ id, english, spanish })) },
    },
  });
  console.log(`Seeded ${items.length} Spanish study items.`);
} finally {
  await prisma.$disconnect();
}
