import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, files);
    } else {
      files.push(full);
    }
  }
  return files;
}

const errors = [];

// 1. Ensure index.html has no inline scripts or styles
const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
if (/<script(?![^>]*\bsrc=)[^>]*>/i.test(indexHtml)) {
  errors.push('index.html contains an inline <script> tag (violates strict CSP).');
}
if (/<style\b/i.test(indexHtml)) {
  errors.push('index.html contains an inline <style> tag (violates strict CSP).');
}

// 2. Ensure src/ components have no inline style={} props or external URLs
for (const file of walk(path.join(root, 'src'))) {
  if (!/\.(js|jsx|css)$/.test(file)) continue;
  const content = fs.readFileSync(file, 'utf8');
  const rel = path.relative(root, file);
  if (/\bstyle=\{\{/.test(content)) {
    errors.push(`${rel} uses inline style={{...}} which violates strict style-src 'self' CSP.`);
  }
  // resources.js holds links the learner taps; the app never requests them itself.
  const isLinkList = rel === path.join('src', 'lib', 'resources.js');
  if (isLinkList ? /http:\/\//i.test(content) : /https?:\/\//i.test(content)) {
    errors.push(`${rel} contains an external http(s):// URL (no third-party runtime requests allowed).`);
  }
}

// 3. Ensure public/manifest.webmanifest is valid JSON
try {
  JSON.parse(fs.readFileSync(path.join(root, 'public/manifest.webmanifest'), 'utf8'));
} catch (err) {
  errors.push(`public/manifest.webmanifest is invalid JSON: ${err.message}`);
}

if (errors.length > 0) {
  console.error('Validation failed:\n' + errors.map((e) => ` - ${e}`).join('\n'));
  process.exit(1);
}

console.log('Validation passed: strict CSP hygiene, no third-party requests, valid manifest.');
