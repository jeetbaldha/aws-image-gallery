'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { createApp, galleryConfig } = require('../app');
const urls = ['alpine-dusk.svg', 'desert-horizon.svg', 'coastal-blue.svg'].map(key => 'https://example-gallery.s3.ap-south-1.amazonaws.com/gallery/' + key);
test('local mode exposes three sample images', () => {
  const config = galleryConfig({});
  assert.equal(config.mode, 'local');
  assert.equal(config.images.length, 3);
  assert.ok(config.images.every(i => i.url.startsWith('/images/')));
});
test('S3 mode maps exactly three public HTTPS URLs', () => {
  const config = galleryConfig({ GALLERY_IMAGE_URLS: urls.join(',') });
  assert.equal(config.mode, 's3');
  assert.deepEqual(config.images.map(i => i.url), urls);
});
test('rejects malformed or non-S3 URLs, credential strings and signed URLs', () => {
  for (const invalid of ['not-a-url', 'http://example-gallery.s3.amazonaws.com/a', 'https://example.com/a', 'https://user:pass@example-gallery.s3.amazonaws.com/a', 'https://example-gallery.s3.amazonaws.com/a?secret=abc']) {
    assert.throws(() => galleryConfig({ GALLERY_IMAGE_URLS: [invalid, ...urls.slice(1)].join(',') }));
  }
  assert.throws(() => galleryConfig({ GALLERY_IMAGE_URLS: urls[0] }));
});
test('HTTP entry point, health and gallery endpoints, assets and 404', async t => {
  const server = createApp({}).listen(0, '127.0.0.1');
  t.after(() => new Promise(resolve => server.close(resolve)));
  await once(server, 'listening');
  const root = 'http://127.0.0.1:' + server.address().port;
  const home = await fetch(root);
  assert.equal(home.status, 200);
  assert.ok((await home.text()).includes('Congratulations, Jeet Baldha!'));
  assert.match(home.headers.get('content-security-policy'), /frame-ancestors 'none'/);
  const data = await (await fetch(root + '/api/gallery')).json();
  for (const image of data.images) {
    const response = await fetch(root + image.url);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /image\/svg/);
  }
  assert.deepEqual(await (await fetch(root + '/health')).json(), { status: 'ok', mode: 'local' });
  assert.equal((await fetch(root + '/.env')).status, 404);
  assert.equal((await fetch(root + '/missing')).status, 404);
});
test('S3 configuration served by API without making AWS requests', async t => {
  const server = createApp({ GALLERY_IMAGE_URLS: urls.join(',') }).listen(0, '127.0.0.1');
  t.after(() => new Promise(resolve => server.close(resolve)));
  await once(server, 'listening');
  const root = 'http://127.0.0.1:' + server.address().port;
  const data = await (await fetch(root + '/api/gallery')).json();
  assert.equal(data.mode, 's3');
  assert.deepEqual(data.images.map(i => i.url), urls);
});
