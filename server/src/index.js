import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';

const app = express();
const prisma = new PrismaClient();
const port = Number(process.env.PORT || 3001);

app.use(cors({ origin: process.env.WEB_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', database: 'connected' });
  } catch {
    res.status(503).json({ status: 'error', database: 'unavailable' });
  }
});

app.get('/api/study-sets', async (_req, res, next) => {
  try {
    const sets = await prisma.studySet.findMany({
      select: { slug: true, title: true, description: true, _count: { select: { items: true } } },
      orderBy: { title: 'asc' },
    });
    res.json(sets.map(({ _count, ...set }) => ({ ...set, itemCount: _count.items })));
  } catch (error) { next(error); }
});

app.get('/api/study-sets/:slug/items', async (req, res, next) => {
  try {
    const set = await prisma.studySet.findUnique({
      where: { slug: req.params.slug },
      include: { items: { orderBy: { id: 'asc' } } },
    });
    if (!set) return res.status(404).json({ error: 'Study set not found.' });
    res.json({ slug: set.slug, title: set.title, description: set.description, items: set.items });
  } catch (error) { next(error); }
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: 'Something went wrong.' });
});

const server = app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
const close = async () => { server.close(); await prisma.$disconnect(); };
process.on('SIGINT', close);
process.on('SIGTERM', close);
