import express from 'express';
import { accessSync, constants } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../../client/dist/', import.meta.url));
const index = fileURLToPath(new URL('../../client/dist/index.html', import.meta.url));

export function serveFrontend(app) {
  // Fail the deployment health check if the frontend was omitted from the image.
  accessSync(index, constants.R_OK);
  app.use('/api', (_req, res) => res.status(404).json({ error: 'API route not found.' }));
  app.use((_req, res, next) => {
    res.set({
      'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    });
    next();
  });
  // Vite fingerprints bundled assets. Public images and HTML can change at the same URL.
  app.use('/assets', express.static(dist + 'assets', { immutable: true, maxAge: '1y' }));
  app.use(express.static(dist, { index: false, redirect: false }));
  app.get(['/', '/learn', '/sets', '/sets/add', '/sets/:slug/setup'], (_req, res) => {
    res.set('Cache-Control', 'no-cache').sendFile(index);
  });
}
