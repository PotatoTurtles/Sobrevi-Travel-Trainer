import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const prisma = new PrismaClient();
const here = path.dirname(fileURLToPath(import.meta.url));
const packsPath = path.resolve(here, '../../language-packs');

try {
  const packFiles = (await readdir(packsPath)).filter((file) => file.endsWith('.json'));
  const packs = await Promise.all(packFiles.map(async (file) =>
    JSON.parse(await readFile(path.join(packsPath, file), 'utf8'))));
  const sourcePack = packs.find((pack) => pack.code === 'es');
  if (!sourcePack) throw new Error('The Spanish source pack is missing.');
  const readyPacks = packs.filter((pack) => {
    const valid = pack.status !== 'incomplete' && Array.isArray(pack.items)
      && pack.items.length === sourcePack.items.length
      && sourcePack.items.every((source) => pack.items.some((item) => item.id === source.id
        && item.english === source.english && typeof item.translation === 'string' && item.translation.trim()));
    if (!valid) console.warn(`Skipping incomplete language pack: ${pack.code}`);
    return valid;
  });
  // Progress references these item IDs. Keep offsets stable across catalog edits.
  const languageOffsets = {
    es: 0, fr: 100, it: 200,
    ar: 1000, bam: 1100, dv: 1500, fil: 1800, fi: 1900, ff: 2100,
    de: 2200, mey: 2300, ha: 2400, is: 2500, id: 2600, ga: 2700,
    rw: 3100, rn: 3200, ln: 3300, lb: 3400, mg: 3500, ms: 3600,
    mt: 3700, mnk: 3900, mlq: 4000, fuc: 4100, rm: 4200, sag: 4300,
    si: 4500, sw: 4800, sv: 4900, kab: 5200, ta: 5300, lua: 5400,
    ur: 5500, vi: 5600, wol: 5700,
  };
  await prisma.language.upsert({ where: { code: 'en' }, update: { name: 'English' }, create: { code: 'en', name: 'English' } });

  for (const pack of readyPacks) {
    await prisma.language.upsert({ where: { code: pack.code }, update: { name: pack.name }, create: { code: pack.code, name: pack.name } });
    const description = pack.status === 'unverified' ? `Translation draft. ${pack.description}` : pack.description;
    const studySet = await prisma.studySet.upsert({
      where: { slug: pack.slug },
      update: { title: pack.title, description, sourceLang: pack.sourceLanguage, targetLang: pack.code },
      create: { slug: pack.slug, title: pack.title, description, sourceLang: pack.sourceLanguage, targetLang: pack.code },
    });
    const offset = languageOffsets[pack.code];
    if (offset === undefined) throw new Error(`Unsupported language pack: ${pack.code}`);
    const items = pack.items.map((source) => ({ id: source.id + offset, english: source.english, targetText: source.translation, studySetId: studySet.id }));
    const existing = await prisma.studyItem.findMany({ where: { id: { in: items.map(({ id }) => id) } } });
    if (existing.some((item) => item.studySetId !== studySet.id)) throw new Error(`Study item ID collision for ${pack.code}.`);
    const byId = new Map(existing.map((item) => [item.id, item]));
    const missing = items.filter(({ id }) => !byId.has(id));
    const changed = items.filter((item) => byId.has(item.id) && (byId.get(item.id).english !== item.english || byId.get(item.id).targetText !== item.targetText));
    if (missing.length) await prisma.studyItem.createMany({ data: missing });
    if (changed.length) await prisma.$transaction(changed.map(({ id, english, targetText }) => prisma.studyItem.update({ where: { id }, data: { english, targetText } })));
  }

  const spanishPack = packs.find((pack) => pack.code === 'es');
  const spanishSet = await prisma.studySet.findUniqueOrThrow({ where: { slug: spanishPack.slug }, select: { id: true } });
  const users = await prisma.user.findMany({ select: { id: true } });
  if (users.length) {
    await prisma.userStudySet.createMany({
      data: users.map(({ id: userId }) => ({ userId, studySetId: spanishSet.id })),
      skipDuplicates: true,
    });
    await prisma.user.updateMany({ where: { lastStudySetSlug: null }, data: { lastStudySetSlug: spanishPack.slug } });
  }
  console.log(`Seeded ${readyPacks.map((pack) => `${pack.items.length} ${pack.name}`).join(', ')} words.`);
} finally {
  await prisma.$disconnect();
}
