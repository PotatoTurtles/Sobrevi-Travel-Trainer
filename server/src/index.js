import { saveStudyProgress } from './xp.js';
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import jwt from 'jsonwebtoken';
import passport from 'passport';
import { PrismaClient } from '@prisma/client';
import { configurePassport, safeUser, SESSION_COOKIE } from './passport.js';

if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET must be set in server/.env');

const app = express();
const prisma = new PrismaClient();
const port = Number(process.env.PORT || 3001);
const webOrigin = process.env.WEB_ORIGIN || 'http://localhost:5173';

app.use(cors({ origin: webOrigin, credentials: true }));
app.use(express.json({ limit: '20kb' }));
app.use(cookieParser());
configurePassport(passport, prisma);
app.use(passport.initialize());

const requireAuth = passport.authenticate('jwt', { session: false });
const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
});

function issueToken(res, user) {
  const token = jwt.sign({ sub: user.id, authVersion: user.authVersion }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.cookie(SESSION_COOKIE, token, { ...cookieOptions(), maxAge: 7 * 24 * 60 * 60 * 1000 });
}

function scenarioForItem(item) {
  const word = item.english.toLowerCase();
  const scenarios = {
    bakery: { id: 'bakery-counter', image: '/images/level-four/bakery.svg', alt: 'A small bakery with bread in its window', promptContext: 'A traveler is at a neighborhood bakery with fresh bread displayed in the front window.', behindCounter: true },
    store: { id: 'shop-counter', image: '/images/level-four/store.svg', alt: 'A small neighborhood shop', promptContext: 'A traveler is shopping in a small neighborhood store and speaking with the shopkeeper.', behindCounter: true },
    hotel: { id: 'hotel-desk', image: '/images/level-four/hotel-desk.svg', alt: 'A hotel reception desk with a room key', promptContext: 'A traveler is at a hotel reception desk asking the clerk for a room key or reservation.', behindCounter: true },
    tickets: { id: 'ticket-counter', image: '/images/level-four/ticket-station.svg', alt: 'A station ticket counter', promptContext: 'A traveler is at a train station ticket counter asking about a ticket and a trip.', behindCounter: true },
    exit: { id: 'station-exit', image: '/images/level-four/exit-sign.svg', alt: 'A marked exit sign with an arrow', promptContext: 'A traveler is inside a station and is looking for the exit shown by the sign.', behindCounter: false },
    conversation: { id: 'traveler-conversation', image: '/images/level-four/text-bubble.svg', alt: 'A conversation bubble', promptContext: 'Two travelers are having a short, everyday conversation while getting around on a trip.', behindCounter: false },
  };
  let key = 'conversation';
  if (/bread|breakfast|bakery/.test(word)) key = 'bakery';
  else if (/ticket|station|train|bus|airport|taxi/.test(word)) key = 'tickets';
  else if (/key|hotel|room|reservation/.test(word)) key = 'hotel';
  else if (/money|credit card|cash|price|cheap|expensive|food|water|menu|bill|milk|chicken|fish|vegetarian|coffee|tea|open|closed|room|hotel/.test(word)) key = 'store';
  else if (/exit|left|right|straight|near|far|where|here|there|map/.test(word)) key = 'exit';
  const scenario = scenarios[key];
  const accessories = [
    '/images/level-four/hair-short.svg', '/images/level-four/hair-curly.svg',
    '/images/level-four/hat-cap.svg', '/images/level-four/hat-sun.svg',
  ];
  return {
    id: scenario.id,
    image: scenario.image,
    alt: scenario.alt,
    promptContext: scenario.promptContext,
    behindCounter: scenario.behindCounter,
    showPerson: scenario.behindCounter ? Math.random() < 0.75 : true,
    accessory: accessories[Math.floor(Math.random() * accessories.length)],
  };
}

function shuffled(values) {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

function containsTargetLanguageMarkers(values, languageCode) {
  const markers = {
    es: /\b(el|la|los|las|un|una|unos|unas|del|con|para|por|sobre|cliente|vendedor|comerciante|efectivo|cambio|billetes|pregunta|acepta|paga)\b/i,
    fr: /\b(le|la|les|un|une|des|du|dans|avec|pour|client|vendeur|monnaie|billets|demande|accepte|paie)\b/i,
    it: /\b(il|lo|la|gli|un|una|del|della|con|per|cliente|venditore|contanti|cambio|chiede|accetta|paga)\b/i,
  };
  return values.some((value) => markers[languageCode]?.test(value) || /[¿¡ñ]/i.test(value));
}

function gistChoicesAreTooSimilar(values) {
  const stopWords = new Set(['a', 'an', 'the', 'is', 'are', 'was', 'were', 'to', 'for', 'of', 'with', 'on', 'in', 'at', 'and', 'or', 'someone', 'something', 'this', 'that', 'about', 'what', 'happens', 'happening']);
  const topics = values.map((value) => new Set(value.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((word) => word && !stopWords.has(word))));
  for (let left = 0; left < topics.length; left += 1) {
    for (let right = left + 1; right < topics.length; right += 1) {
      if ([...topics[left]].some((word) => topics[right].has(word))) return true;
    }
  }
  return false;
}

function fallbackGists(scenarioId) {
  const choicesByScene = {
    'bakery-counter': ['A customer buys bread at a bakery.', 'A hotel guest loses a passport.', 'A doctor gives a patient medicine.', 'A storm delays a flight.'],
    'shop-counter': ['A shopper pays at a store.', 'A train leaves the station.', 'A doctor treats a patient.', 'A hotel guest checks in.'],
    'hotel-desk': ['A guest asks for a room key.', 'A baker prepares fresh bread.', 'A commuter buys a train ticket.', 'A doctor gives someone medicine.'],
    'ticket-counter': ['A commuter asks about a train ticket.', 'A customer orders dinner.', 'A patient needs medical help.', 'A storm delays a flight.'],
    'station-exit': ['A passenger finds the station exit.', 'A shopper buys groceries.', 'A cook serves breakfast.', 'A hotel guest requests a key.'],
    'traveler-conversation': ['A tourist asks someone for help.', 'A train ticket is missing.', 'A baker makes fresh bread.', 'A storm delays a flight.'],
  };
  return choicesByScene[scenarioId] || choicesByScene['traveler-conversation'];
}

app.get('/api/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', database: 'connected' });
  } catch {
    res.status(503).json({ status: 'error', database: 'unavailable' });
  }
});

app.post('/api/auth/register', async (req, res, next) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const displayName = typeof req.body?.displayName === 'string' ? req.body.displayName.trim() : null;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Enter a valid email address.' });
    if (password.length < 10 || password.length > 200) return res.status(400).json({ error: 'Password must be at least 10 characters.' });
    if (displayName && displayName.length > 60) return res.status(400).json({ error: 'Display name must be 60 characters or fewer.' });

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        displayName: displayName || null,
        lastStudySetSlug: 'travel-spanish-basics',
        studySets: { create: { studySet: { connect: { slug: 'travel-spanish-basics' } } } },
      },
    });
    issueToken(res, user);
    return res.status(201).json({ user: safeUser(user) });
  } catch (error) {
    if (error.code === 'P2002') return res.status(409).json({ error: 'An account with this email already exists.' });
    return next(error);
  }
});

app.post('/api/auth/login', (req, res, next) => {
  passport.authenticate('local', { session: false }, (error, user, info) => {
    if (error) return next(error);
    if (!user) return res.status(401).json({ error: info?.message || 'Unable to sign in.' });
    issueToken(res, user);
    return res.json({ user: safeUser(user) });
  })(req, res, next);
});

app.post('/api/auth/logout', requireAuth, async (req, res, next) => {
  try {
    await prisma.user.update({ where: { id: req.user.id }, data: { authVersion: { increment: 1 } } });
    res.clearCookie(SESSION_COOKIE, cookieOptions());
    res.status(204).end();
  } catch (error) { next(error); }
});

app.get('/api/me', requireAuth, (req, res) => res.json({ user: safeUser(req.user) }));

app.get('/api/me/xp', requireAuth, async (req, res, next) => {
  try {
    const events = await prisma.xpEvent.findMany({
      where: { userId: req.user.id },
      select: { id: true, amount: true, reason: true, metadata: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
      take: 25,
    });
    res.json({ total: req.user.xpTotal, events });
  } catch (error) { next(error); }
});

app.get('/api/me/study-sets', requireAuth, async (req, res, next) => {
  try {
    const memberships = await prisma.userStudySet.findMany({
      where: { userId: req.user.id },
      include: { studySet: { select: { slug: true, title: true, description: true, sourceLang: true, targetLang: true, _count: { select: { items: true } } } } },
      orderBy: { createdAt: 'asc' },
    });
    res.json(memberships.map(({ studySet }) => ({ ...studySet, itemCount: studySet._count.items, _count: undefined })));
  } catch (error) { next(error); }
});

app.post('/api/me/study-sets/:slug', requireAuth, async (req, res, next) => {
  try {
    const set = await prisma.studySet.findUnique({ where: { slug: req.params.slug }, include: { items: { select: { id: true } } } });
    if (!set) return res.status(404).json({ error: 'Study set not found.' });
    await prisma.$transaction([
      prisma.userStudySet.upsert({
        where: { userId_studySetId: { userId: req.user.id, studySetId: set.id } },
        create: { userId: req.user.id, studySetId: set.id },
        update: {},
      }),
      prisma.userWordProgress.createMany({
        data: set.items.map(({ id }) => ({ userId: req.user.id, languageCode: set.targetLang, studyItemId: id, level: 1, status: 'NOT_LEARNED' })),
        skipDuplicates: true,
      }),
    ]);
    res.status(201).json({ slug: set.slug, title: set.title, targetLang: set.targetLang, itemCount: set.items.length });
  } catch (error) { next(error); }
});

app.post('/api/me/study-sets/:slug/recent', requireAuth, async (req, res, next) => {
  try {
    const set = await prisma.studySet.findUnique({ where: { slug: req.params.slug }, select: { id: true, slug: true } });
    if (!set) return res.status(404).json({ error: 'Study set not found.' });
    const membership = await prisma.userStudySet.findUnique({ where: { userId_studySetId: { userId: req.user.id, studySetId: set.id } }, select: { id: true } });
    if (!membership) return res.status(403).json({ error: 'Add this study set to your library first.' });
    const user = await prisma.user.update({ where: { id: req.user.id }, data: { lastStudySetSlug: set.slug } });
    res.json({ lastStudySetSlug: user.lastStudySetSlug });
  } catch (error) { next(error); }
});

app.put('/api/me/study-sets/:slug/initial-levels', requireAuth, async (req, res, next) => {
  try {
    const set = await prisma.studySet.findUnique({ where: { slug: req.params.slug }, include: { items: { select: { id: true } } } });
    if (!set) return res.status(404).json({ error: 'Study set not found.' });
    const membership = await prisma.userStudySet.findUnique({ where: { userId_studySetId: { userId: req.user.id, studySetId: set.id } }, select: { id: true } });
    if (!membership) return res.status(403).json({ error: 'Add this study set to your library first.' });
    const levels = req.body?.levels;
    if (!Array.isArray(levels) || levels.length !== set.items.length) return res.status(400).json({ error: 'Choose a starting level for every word.' });
    const validIds = new Set(set.items.map(({ id }) => id));
    const submittedIds = new Set();
    for (const entry of levels) {
      if (!Number.isInteger(entry?.studyItemId) || !validIds.has(entry.studyItemId) || submittedIds.has(entry.studyItemId) || ![1, 2, 5].includes(entry.level)) {
        return res.status(400).json({ error: 'One or more word levels are invalid.' });
      }
      submittedIds.add(entry.studyItemId);
    }
    const now = new Date();
    await prisma.$transaction(levels.map(({ studyItemId, level }) => prisma.userWordProgress.upsert({
      where: { userId_languageCode_studyItemId: { userId: req.user.id, languageCode: set.targetLang, studyItemId } },
      create: { userId: req.user.id, languageCode: set.targetLang, studyItemId, level, status: level === 1 ? 'NOT_LEARNED' : level === 2 ? 'LEARNING' : 'CONFIDENT', introducedAt: level === 1 ? null : now },
      update: { level, status: level === 1 ? 'NOT_LEARNED' : level === 2 ? 'LEARNING' : 'CONFIDENT', introducedAt: level === 1 ? null : now },
    })));
    res.json({ slug: set.slug, updatedCount: levels.length });
  } catch (error) { next(error); }
});

app.get('/api/me/progress/:languageCode', requireAuth, async (req, res, next) => {
  try {
    const languageCode = req.params.languageCode.toLowerCase();
    const language = await prisma.language.findUnique({ where: { code: languageCode } });
    if (!language) return res.status(404).json({ error: 'Language not found.' });
    const requestedStatus = req.query.status?.toString().toUpperCase();
    const allowedStatuses = ['NOT_LEARNED', 'LEARNING', 'CONFIDENT'];
    if (requestedStatus && !allowedStatuses.includes(requestedStatus)) return res.status(400).json({ error: 'Invalid word status.' });

    const items = await prisma.studyItem.findMany({
      where: { studySet: { targetLang: languageCode } },
      orderBy: { id: 'asc' },
      include: { userProgress: { where: { userId: req.user.id, languageCode } } },
    });
    const allWords = items.map((item) => ({
      studyItemId: item.id,
      word: item.english,
      translation: item.targetText,
      status: item.userProgress[0]?.status || 'NOT_LEARNED',
      level: item.userProgress[0]?.level || 1,
      introducedAt: item.userProgress[0]?.introducedAt || null,
      updatedAt: item.userProgress[0]?.updatedAt || null,
    }));
    const words = allWords.filter((item) => !requestedStatus || item.status === requestedStatus);
    res.json({ language: { code: language.code, name: language.name }, counts: {
      NOT_LEARNED: allWords.filter((word) => word.status === 'NOT_LEARNED').length,
      LEARNING: allWords.filter((word) => word.status === 'LEARNING').length,
      CONFIDENT: allWords.filter((word) => word.status === 'CONFIDENT').length,
    }, words });
  } catch (error) { next(error); }
});

app.put('/api/me/progress/:languageCode/:studyItemId', requireAuth, async (req, res, next) => {
  try {
    const languageCode = req.params.languageCode.toLowerCase();
    const studyItemId = Number(req.params.studyItemId);
    const requestedStatus = typeof req.body?.status === 'string' ? req.body.status.toUpperCase() : '';
    const requestedLevel = Number(req.body?.level);
    if (!Number.isInteger(studyItemId) || studyItemId < 1) return res.status(400).json({ error: 'Invalid study item ID.' });
    const level = Number.isInteger(requestedLevel) && requestedLevel >= 1 && requestedLevel <= 5
      ? requestedLevel
      : ({ NOT_LEARNED: 1, LEARNING: 2, CONFIDENT: 3 }[requestedStatus]);
    if (!level) return res.status(400).json({ error: 'Invalid word level or status.' });
    const status = level === 1 ? 'NOT_LEARNED' : level === 2 ? 'LEARNING' : 'CONFIDENT';
    const [language, item] = await Promise.all([
      prisma.language.findUnique({ where: { code: languageCode } }),
      prisma.studyItem.findUnique({ where: { id: studyItemId }, select: { id: true, studySet: { select: { targetLang: true } } } }),
    ]);
    if (!language) return res.status(404).json({ error: 'Language not found.' });
    if (!item) return res.status(404).json({ error: 'Study item not found.' });
    if (item.studySet.targetLang !== languageCode) return res.status(400).json({ error: 'This word is not part of that language set.' });
    const attemptId = req.body?.attemptId;
    if (attemptId !== undefined && (typeof attemptId !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(attemptId))) {
      return res.status(400).json({ error: 'Invalid study attempt.' });
    }
    const { progress, xpAwarded, xpTotal } = await saveStudyProgress(prisma, {
      userId: req.user.id, languageCode, studyItemId, status, level, attemptId,
      introduced: req.body?.introduced === true, finalReview: req.body?.finalReview === true,
    });
    res.json({ studyItemId, languageCode, status: progress.status, level: progress.level,
      introducedAt: progress.introducedAt, updatedAt: progress.updatedAt, xpAwarded, xpTotal });
  } catch (error) { next(error); }
});

app.post('/api/me/progress/:languageCode/:studyItemId/sentence', requireAuth, async (req, res, next) => {
  try {
    const languageCode = req.params.languageCode.toLowerCase();
    const studyItemId = Number(req.params.studyItemId);
    if (!Number.isInteger(studyItemId) || studyItemId < 1) return res.status(400).json({ error: 'Invalid study item ID.' });

    const [language, item] = await Promise.all([
      prisma.language.findUnique({ where: { code: languageCode } }),
      prisma.studyItem.findUnique({ where: { id: studyItemId }, select: { english: true, targetText: true, studySet: { select: { targetLang: true } } } }),
    ]);
    if (!language) return res.status(404).json({ error: 'Language not found.' });
    if (!item) return res.status(404).json({ error: 'Study item not found.' });
    if (item.studySet.targetLang !== languageCode) return res.status(400).json({ error: 'This word is not part of that language set.' });

    const prompt = [
      `Write one short, natural, travel-themed sentence in standard ${language.name} for a beginner. Answer immediately; do not reason or overthink.`,
      `Use only ${language.name}, in its usual writing system. Use simple everyday wording and make the meaning clear from context.`,
      `The sentence must naturally use the target ${language.name} word or phrase.`,
      'Keep the target phrase in the same tense and grammatical person as its original English meaning; do not shift it to another tense.',
      `Return only the first ${language.name} sentence that fits. No translation, explanation, labels, or quotation marks.`,
      `Target phrase: ${item.targetText}`,
      `Meaning: ${item.english}`,
    ].join('\n');
    const baseUrl = (process.env.OLLAMA_BASE_URL || 'http://localhost:11434').replace(/\/$/, '');
    const response = await fetch(`${baseUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.OLLAMA_MODEL || 'qwen3:1.7b',
        prompt,
        stream: false,
        think: false,
        keep_alive: '30m',
        options: { temperature: 0.35, num_predict: 40, num_ctx: 512 },
      }),
      signal: AbortSignal.timeout(30000),
    });
    if (!response.ok) {
      console.error(`Ollama returned HTTP ${response.status} for a level-three sentence request.`);
      return res.status(502).json({ error: 'The local model could not create a sentence. Try again.' });
    }
    const result = await response.json();
    const sentence = typeof result.response === 'string' ? result.response.trim().replace(/^["“]|["”]$/g, '') : '';
    if (!sentence || sentence.length > 280) return res.status(502).json({ error: 'The local model returned an unusable sentence. Try again.' });
    res.json({ sentence });
  } catch (error) {
    console.error('Local sentence generation failed:', error.message);
    res.status(502).json({ error: 'The local model could not create a sentence. Try again.' });
  }
});

app.post('/api/me/progress/:languageCode/:studyItemId/gist', requireAuth, async (req, res, next) => {
  try {
    const languageCode = req.params.languageCode.toLowerCase();
    const studyItemId = Number(req.params.studyItemId);
    if (!Number.isInteger(studyItemId) || studyItemId < 1) return res.status(400).json({ error: 'Invalid study item ID.' });
    const [language, item] = await Promise.all([
      prisma.language.findUnique({ where: { code: languageCode } }),
      prisma.studyItem.findUnique({ where: { id: studyItemId }, select: { english: true, targetText: true, studySet: { select: { targetLang: true } } } }),
    ]);
    if (!language) return res.status(404).json({ error: 'Language not found.' });
    if (!item) return res.status(404).json({ error: 'Study item not found.' });
    if (item.studySet.targetLang !== languageCode) return res.status(400).json({ error: 'This word is not part of that language set.' });

    const scenario = scenarioForItem(item);
    const phraseVariants = item.targetText.split('/').map((phrase) => phrase.trim()).filter(Boolean);
    const targetPhrase = phraseVariants[Math.floor(Math.random() * phraseVariants.length)] || item.targetText;
    const baseUrl = (process.env.OLLAMA_BASE_URL || 'http://localhost:11434').replace(/\/$/, '');
    const model = process.env.OLLAMA_MODEL || 'qwen3:1.7b';
    const sentencePrompt = [
      `Immediately write ONE natural, simple travel sentence entirely in standard ${language.name}, using its usual writing system. Keep it under 10 words.`,
      'Do not reason, explain, translate, or add alternatives. Give the first valid sentence now.',
      'Use the target phrase as a normal part of what is happening in the scene.',
      'Do not talk about the phrase, quote it, or say that someone is saying the word.',
      'The sentence must use the same tense as the keyword in the word bank. Keep the keyword unchanged; do not conjugate it or switch its tense or person.',
      'Preserve the exact spelling and accents of the keyword.',
      'Make the sentence fit the scene and the English meaning. Use one simple clause.',
      'Return only the sentence. No JSON, translation, explanation, or extra text.',
      `Scene: ${scenario.promptContext}`,
      `Target phrase: ${targetPhrase}`,
      `Meaning of the phrase: ${item.english}`,
    ].join('\n');
    const sentenceResponse = await fetch(`${baseUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, prompt: sentencePrompt, stream: false, think: false, keep_alive: '30m', options: { temperature: 0.2, num_predict: 40, num_ctx: 512 } }),
      signal: AbortSignal.timeout(25000),
    });
    if (!sentenceResponse.ok) return res.status(502).json({ error: 'The local model could not create a sentence. Try again.' });
    const sentenceResult = await sentenceResponse.json();
    const cleanSentence = (value) => typeof value === 'string' ? value.trim().replace(/^['“"]|['”"]$/g, '') : '';
    const normalizeForMatch = (value) => value.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:]/g, '').replace(/\s+/g, ' ').trim();
    const isNaturalTargetSentence = (value) => value && value.length <= 140
      && normalizeForMatch(value).includes(normalizeForMatch(targetPhrase))
      && !/\b(digo|dico|decir|dire|palabra|frase|parola|mot|say|word|phrase)\b/i.test(value.replace(/[«»“”]/g, ''));
    let sentence = cleanSentence(sentenceResult.response);
    if (!isNaturalTargetSentence(sentence)) {
      const repairPrompt = [
        'Rewrite this immediately as one natural, simple sentence entirely in standard ' + language.name + ' under 10 words, using its usual writing system.',
        'Use the exact phrase ' + JSON.stringify(targetPhrase) + ' as a normal part of the action. Match the word-bank keyword tense exactly; do not conjugate it or change its person.',
        'Do not quote the phrase, explain it, or say that someone is saying a word.',
        'Scene: ' + scenario.promptContext,
        'English meaning: ' + item.english,
        'Bad draft to replace: ' + sentence,
        'Return only the corrected sentence.',
      ].join('\n');
      try {
        const repairedResponse = await fetch(baseUrl + '/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ model, prompt: repairPrompt, stream: false, think: false, keep_alive: '30m', options: { temperature: 0.1, num_predict: 40, num_ctx: 512 } }),
          signal: AbortSignal.timeout(15000),
        });
        const repaired = repairedResponse.ok ? await repairedResponse.json() : null;
        const repairedSentence = cleanSentence(repaired?.response);
        if (isNaturalTargetSentence(repairedSentence)) sentence = repairedSentence;
      } catch { /* Report a retry if the model cannot make a natural sentence. */ }
    }
    if (!isNaturalTargetSentence(sentence)) {
      return res.status(502).json({ error: 'The local model did not make a natural sentence. Try again.' });
    }

    const gistPrompt = [
      'This is a sentence-comprehension question. The sentence is the source of truth.',
      'First translate the entire sentence into plain English. Base the correct answer only on what that sentence says.',
      'Write one broad English gist describing the main action and what is happening. Do not answer with only the keyword meaning.',
      'The picture is a supporting clue only. Never let the picture add an action or object that the sentence does not say.',
      'Do not use the original word-bank meaning to guess. Read and understand the full sentence first.',
      'Then write three obviously wrong English gists about three different, unrelated subjects. No near-synonyms or same-scene alternatives.',
      'Keep each gist to 3–7 words. Return compact JSON only: {"sentenceMeaning":"...","correctGist":"...","wrongGists":["...","...","..."]}.',
      `Picture context (supporting clue only): ${scenario.promptContext}`,
      `Sentence to understand (${language.name}): ${sentence}`,
    ].join('\n');
    const gistResponse = await fetch(`${baseUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, prompt: gistPrompt, format: 'json', stream: false, think: false, keep_alive: '30m', options: { temperature: 0.2, num_predict: 100, num_ctx: 512 } }),
      signal: AbortSignal.timeout(20000),
    });
    let result = null;
    if (gistResponse.ok) {
      const generated = await gistResponse.json();
      try { result = JSON.parse(generated.response || ''); } catch { result = null; }
    }
    const sentenceMeaning = typeof result?.sentenceMeaning === 'string' ? result.sentenceMeaning.trim() : '';
    const correctGist = typeof result?.correctGist === 'string' ? result.correctGist.trim() : '';
    let gists = [correctGist, ...(Array.isArray(result?.wrongGists) ? result.wrongGists.map((gist) => typeof gist === 'string' ? gist.trim() : '') : [])];
    let correctIndex = 0;
    if (!sentenceMeaning || sentenceMeaning.length > 180) return res.status(502).json({ error: 'The local model could not interpret the sentence. Try again.' });
    if (gists.length !== 4 || gists.some((gist) => !gist || gist.length > 90)) {
      gists = [sentenceMeaning, ...fallbackGists(scenario.id).slice(1)];
    }
    if (containsTargetLanguageMarkers(gists, languageCode) || gistChoicesAreTooSimilar(gists)) {
      const englishOnlyPrompt = [
        'Rewrite these four gist answer choices in plain, natural ENGLISH for an English-speaking beginner.',
        'Keep the correct idea at the same index and keep all four choices in the same order. Use 3–7 words per choice.',
        `The exact English meaning of the sentence is: ${sentenceMeaning}`,
        `The correct choice is index ${correctIndex} and must summarize that sentence meaning. Make the other three obviously wrong and about three different, unrelated subjects. Avoid shared keywords or near-synonyms.`,
        'Return JSON only in this shape: {"gists":["...","...","..."]}. Every choice must be English.',
        `Choices: ${JSON.stringify(gists)}`,
      ].join('\n');
      try {
        const correctionResponse = await fetch(`${baseUrl}/api/generate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: process.env.OLLAMA_MODEL || 'qwen3:1.7b',
            prompt: englishOnlyPrompt,
            format: 'json',
            stream: false,
            think: false,
            keep_alive: '30m',
            options: { temperature: 0.1, num_predict: 65, num_ctx: 512 },
          }),
          signal: AbortSignal.timeout(15000),
        });
        const corrected = correctionResponse.ok ? await correctionResponse.json() : null;
        const correctedGists = corrected ? JSON.parse(corrected.response || '').gists : null;
        if (Array.isArray(correctedGists) && correctedGists.length === 4 && correctedGists.every((gist) => typeof gist === 'string' && gist.trim() && gist.length <= 90) && !containsTargetLanguageMarkers(correctedGists, languageCode) && !gistChoicesAreTooSimilar(correctedGists)) {
          gists = correctedGists.map((gist) => gist.trim());
        } else {
          gists = [sentenceMeaning, ...fallbackGists(scenario.id).slice(1)];
          correctIndex = 0;
        }
      } catch {
        gists = [sentenceMeaning, ...fallbackGists(scenario.id).slice(1)];
        correctIndex = 0;
      }
    }
    const options = shuffled(gists.map((text, index) => ({ text, correct: index === correctIndex })));
    const correctOptionId = options.findIndex((option) => option.correct).toString();
    res.json({
      sentence,
      scenario: { ...scenario, promptContext: undefined },
      options: options.map(({ text }, index) => ({ id: String(index), text })),
      correctOptionId,
    });
  } catch (error) {
    console.error('Level-four gist generation failed:', error.message);
    res.status(502).json({ error: 'The local model could not create this image question. Try again.' });
  }
});

app.get('/api/study-sets', async (_req, res, next) => {
  try {
    const sets = await prisma.studySet.findMany({
      select: { slug: true, title: true, description: true, sourceLang: true, targetLang: true, _count: { select: { items: true } } },
      orderBy: { title: 'asc' },
    });
    res.json(sets.map(({ _count, ...set }) => ({ ...set, itemCount: _count.items })));
  } catch (error) { next(error); }
});

app.get('/api/study-sets/:slug/items', async (req, res, next) => {
  try {
    const set = await prisma.studySet.findUnique({
      where: { slug: req.params.slug },
      include: { items: { orderBy: { id: 'asc' }, select: { id: true, english: true, targetText: true } } },
    });
    if (!set) return res.status(404).json({ error: 'Study set not found.' });
    res.json({ slug: set.slug, title: set.title, description: set.description, sourceLang: set.sourceLang, targetLang: set.targetLang, items: set.items });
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
