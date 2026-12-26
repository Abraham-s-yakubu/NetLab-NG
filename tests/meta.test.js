import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

function content(attribute, name) {
  const match = html.match(new RegExp(`<meta ${attribute}="${name}" content="([^"]*)"`));
  return match?.[1];
}

test('a shared link has a title, a description and a picture', () => {
  const title = html.match(/<title>(.*)<\/title>/)[1];
  assert.equal(content('property', 'og:title'), title);
  assert.equal(content('name', 'twitter:title'), title);

  const description = content('name', 'description');
  assert.equal(content('property', 'og:description'), description);
  assert.equal(content('name', 'twitter:description'), description);
  assert.equal(content('name', 'twitter:card'), 'summary_large_image');
});

test('the preview picture is a full address to a 1200 by 630 image', () => {
  const image = new URL(content('property', 'og:image'));
  assert.equal(image.protocol, 'https:');
  assert.equal(content('name', 'twitter:image'), image.href);
  assert.equal(new URL(content('property', 'og:url')).origin, image.origin);

  // A PNG keeps its width and height in bytes 16 to 23.
  const png = fs.readFileSync(path.join(root, 'public', image.pathname));
  assert.equal(png.toString('ascii', 1, 4), 'PNG');
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
});
