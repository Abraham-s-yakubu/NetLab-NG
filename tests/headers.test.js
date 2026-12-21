import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');

function parseCloudflareHeaders(text) {
  const blocks = {};
  let currentPath = null;
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trimEnd();
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (!line.startsWith(' ') && !line.startsWith('\t')) {
      currentPath = line.trim();
      blocks[currentPath] = {};
    } else if (currentPath) {
      const idx = line.indexOf(':');
      assert.ok(idx > 0, `Invalid header line: ${line}`);
      const key = line.slice(0, idx).trim();
      const val = line.slice(idx + 1).trim();
      blocks[currentPath][key] = val;
    }
  }
  return blocks;
}

function parseVercelHeaders(json) {
  const map = {};
  for (const rule of json.headers) {
    map[rule.source] = {};
    for (const h of rule.headers) {
      map[rule.source][h.key] = h.value;
    }
  }
  return map;
}

test('vercel.json and public/_headers have identical security headers', () => {
  const vercelJson = JSON.parse(
    fs.readFileSync(path.join(root, 'vercel.json'), 'utf8')
  );
  const cfText = fs.readFileSync(path.join(root, 'public/_headers'), 'utf8');

  const vercel = parseVercelHeaders(vercelJson);
  const cf = parseCloudflareHeaders(cfText);

  const requiredSecurityHeaders = [
    'Content-Security-Policy',
    'X-Content-Type-Options',
    'X-Frame-Options',
    'Referrer-Policy',
    'Strict-Transport-Security',
    'Permissions-Policy'
  ];

  const vercelGlobal = vercel['/(.*)'];
  const cfGlobal = cf['/*'];

  assert.ok(vercelGlobal, 'vercel.json must define /(.*) headers');
  assert.ok(cfGlobal, 'public/_headers must define /* headers');

  for (const key of requiredSecurityHeaders) {
    assert.ok(vercelGlobal[key], `vercel.json missing ${key}`);
    assert.ok(cfGlobal[key], `public/_headers missing ${key}`);
    assert.equal(
      vercelGlobal[key],
      cfGlobal[key],
      `Header mismatch for ${key} between vercel.json and public/_headers`
    );
  }

  const csp = vercelGlobal['Content-Security-Policy'];
  assert.equal(csp.includes('unsafe-inline'), false, 'CSP must not allow unsafe-inline');
  assert.equal(csp.includes('unsafe-eval'), false, 'CSP must not allow unsafe-eval');
  assert.ok(csp.includes("frame-ancestors 'none'"), 'CSP must set frame-ancestors none');
  assert.equal(vercelGlobal['X-Content-Type-Options'], 'nosniff');
  assert.ok(vercelGlobal['Strict-Transport-Security'].includes('max-age='));

  assert.equal(vercel['/sw.js']?.['Cache-Control'], cf['/sw.js']?.['Cache-Control']);
  assert.equal(
    vercel['/assets/(.*)']?.['Cache-Control'],
    cf['/assets/*']?.['Cache-Control']
  );
});
