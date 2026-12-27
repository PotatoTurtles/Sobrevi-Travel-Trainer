function parseUrl(value, name, protocols) {
  let url;
  try {
    url = new URL(value);
  } catch {
    // URL errors can otherwise include credentials in deployment logs.
    throw new Error(`${name} must be a valid URL.`);
  }
  if (!protocols.includes(url.protocol) || !url.hostname) {
    throw new Error(`${name} must use ${protocols.join(' or ')} and include a hostname.`);
  }
  return url;
}

export function readConfig(env = process.env) {
  const mode = env.NODE_ENV || 'development';
  if (!['development', 'test', 'production'].includes(mode)) {
    throw new Error('NODE_ENV must be development, test, or production.');
  }
  const production = mode === 'production';
  const port = Number(env.PORT ?? 3001);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535.');
  }
  parseUrl(env.DATABASE_URL, 'DATABASE_URL', ['postgres:', 'postgresql:']);
  const jwtSecret = env.JWT_SECRET;
  if (!jwtSecret?.trim() || (production && (jwtSecret.trim().length < 32 ||
      jwtSecret.trim() === 'replace-with-a-long-random-secret'))) {
    throw new Error('Set JWT_SECRET to a private random value of at least 32 characters.');
  }

  const origin = env.WEB_ORIGIN || (env.RAILWAY_PUBLIC_DOMAIN
    ? `https://${env.RAILWAY_PUBLIC_DOMAIN}`
    : production ? undefined : 'http://localhost:5173');
  let webOrigin;
  if (origin) {
    const url = parseUrl(origin, 'WEB_ORIGIN', production ? ['https:'] : ['http:', 'https:']);
    if (url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
      throw new Error('WEB_ORIGIN must contain only the protocol, host and optional port.');
    }
    webOrigin = url.origin;
  }
  return { production, port, webOrigin, jwtSecret };
}
