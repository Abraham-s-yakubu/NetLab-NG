import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { injectPrecache } from '../scripts/sw-precache.mjs';

const root = path.resolve(import.meta.dirname, '..');
const swSource = fs.readFileSync(path.join(root, 'public/sw.js'), 'utf8');

function fakeDist(t, assetNames, sw = swSource) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'netlab-dist-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.mkdirSync(path.join(dir, 'assets'));
  for (const name of assetNames) fs.writeFileSync(path.join(dir, 'assets', name), '');
  fs.writeFileSync(path.join(dir, 'index.html'), assetNames.join(' '));
  fs.writeFileSync(path.join(dir, 'sw.js'), sw);
  return dir;
}

test('the build precaches every JS and CSS file but no fonts', (t) => {
  const dir = fakeDist(t, ['index-a.js', 'PracticeTrainer-b.js', 'index-c.css', 'font-d.woff2']);
  const { assets } = injectPrecache(dir);
  const expected = ['/assets/PracticeTrainer-b.js', '/assets/index-a.js', '/assets/index-c.css'];

  assert.deepEqual(assets, expected);
  const built = fs.readFileSync(path.join(dir, 'sw.js'), 'utf8');
  assert.ok(built.includes(`const PRECACHE_ASSETS = ${JSON.stringify(expected)};`));
  assert.equal(built.includes("const BUILD_ID = 'dev';"), false);
});

test('a changed build gets a new cache name', (t) => {
  const first = injectPrecache(fakeDist(t, ['index-a.js']));
  const same = injectPrecache(fakeDist(t, ['index-a.js']));
  const changed = injectPrecache(fakeDist(t, ['index-b.js']));

  assert.equal(first.buildId, same.buildId);
  assert.notEqual(first.buildId, changed.buildId);
});

test('the build fails if sw.js loses its placeholder lines', (t) => {
  const dir = fakeDist(t, ['index-a.js'], 'self.addEventListener("fetch", () => {});');
  assert.throws(() => injectPrecache(dir), /missing/);
});

test('the build lists the fonts an update should keep', (t) => {
  const { fonts } = injectPrecache(fakeDist(t, ['index-a.js', 'font-d.woff2', 'font-d.woff']));
  assert.deepEqual(fonts, ['/assets/font-d.woff2']);
});

test('an update downloads only the files the last version did not have', async (t) => {
  const dir = fakeDist(t, ['old-a.js', 'new-b.js', 'kept-c.woff2', 'unused-d.woff2']);
  injectPrecache(dir);

  const saved = new Map([['/assets/old-a.js', 'a'], ['/assets/kept-c.woff2', 'c']]);
  const copied = [];
  let fetched;
  const listeners = {};
  vm.runInNewContext(fs.readFileSync(path.join(dir, 'sw.js'), 'utf8'), {
    self: { addEventListener: (name, listener) => (listeners[name] = listener) },
    Request: class {
      constructor(url) {
        this.url = url;
      }
    },
    caches: {
      match: async (url) => saved.get(url),
      open: async () => ({
        put: async (url) => copied.push(url),
        addAll: async (requests) => (fetched = requests.map((item) => item.url ?? item))
      })
    }
  });

  let done;
  listeners.install({ waitUntil: (promise) => (done = promise) });
  await done;

  assert.deepEqual(copied.sort(), ['/assets/kept-c.woff2', '/assets/old-a.js']);
  assert.deepEqual(
    Array.from(fetched).filter((url) => url.startsWith('/assets/')),
    ['/assets/new-b.js']
  );
});

test('wrangler serves the Vite build folder', () => {
  const config = JSON.parse(fs.readFileSync(path.join(root, 'wrangler.jsonc'), 'utf8'));
  assert.equal(config.assets.directory, './dist');
  // `wrangler preview`, which builds pull request branches, needs this block.
  assert.ok(config.previews);
});
