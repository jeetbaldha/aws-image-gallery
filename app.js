'use strict';
const express = require('express');
const path = require('node:path');

const artwork = [
  { title: 'Alpine dusk', category: 'Landscape', file: 'alpine-dusk.svg', alt: 'Layered alpine peaks beside a still mountain lake at dusk' },
  { title: 'Desert horizon', category: 'Landscape', file: 'desert-horizon.svg', alt: 'Golden desert dunes under a warm sun' },
  { title: 'Coastal blue', category: 'Seascape', file: 'coastal-blue.svg', alt: 'Abstract blue ocean waves and a pale coastal shoreline' }
];

function galleryConfig(env = process.env) {
  const raw = env.GALLERY_IMAGE_URLS?.trim();
  if (!raw) return { mode: 'local', images: artwork.map(image => ({ ...image, url: '/images/' + image.file })) };
  const urls = raw.split(',').map(s => s.trim());
  if (urls.length !== artwork.length) throw new Error('GALLERY_IMAGE_URLS must contain exactly three S3 HTTPS URLs.');
  for (const value of urls) {
    let u;
    try { u = new URL(value); } catch { throw new Error('Invalid gallery URL.'); }
    const s3 = /^(?:[a-z0-9.-]+\.)?s3(?:[.-][a-z0-9-]+)*\.amazonaws\.com(?:\.cn)?$/i;
    if (u.protocol !== 'https:' || !s3.test(u.hostname) || u.username || u.password || u.port || u.search || u.hash || !u.pathname.slice(1)) {
      throw new Error('Gallery URLs must be public HTTPS S3 object URLs without credentials or query strings.');
    }
  }
  return { mode: 's3', images: artwork.map((image, i) => ({ ...image, url: urls[i] })) };
}

function createApp(env = process.env) {
  const app = express();
  const config = galleryConfig(env);
  app.disable('x-powered-by');
  app.use((req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Referrer-Policy', 'no-referrer');
    res.set('Content-Security-Policy', "default-src 'self'; img-src 'self' https://*.amazonaws.com https://*.amazonaws.com.cn; style-src 'self'; script-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'");
    next();
  });
  app.get('/health', (_req, res) => res.json({ status: 'ok', mode: config.mode }));
  app.get('/api/gallery', (_req, res) => res.json(config));
  app.get('/', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'completion.html')));
  app.use(express.static(path.join(__dirname, 'public')));
  app.use((_req, res) => res.status(404).json({ error: 'Not found' }));
  return app;
}
if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be between 1 and 65535.');
  createApp().listen(port, '0.0.0.0', () => console.log('Gallery listening on port ' + port));
}
module.exports = { createApp, galleryConfig };
