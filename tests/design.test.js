import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const src = path.resolve(import.meta.dirname, '..', 'src');
const screens = fs
  .readdirSync(src, { recursive: true })
  .filter((name) => /\.(jsx|js)$/.test(name))
  .map((name) => [name, fs.readFileSync(path.join(src, name), 'utf8')]);

test('screens use the colours named in the Tailwind config', () => {
  // Amber and rose are kept for warnings and mistakes.
  const stray = /\b(?:bg|text|border|ring|divide|fill)-(?:slate|gray|teal|sky|blue|purple|pink)-\d+/;
  for (const [name, code] of screens) {
    assert.equal(code.match(stray)?.[0], undefined, name);
  }
});

test('no text is smaller than 12px', () => {
  for (const [name, code] of screens) {
    assert.equal(code.match(/text-\[(?:[0-9]|1[01])px\]/)?.[0], undefined, name);
  }
});
