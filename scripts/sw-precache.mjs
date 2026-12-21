import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ID_LINE = "const BUILD_ID = 'dev';";
const ASSETS_LINE = 'const PRECACHE_ASSETS = [];';

/**
 * Writes the list of built JS and CSS files into dist/sw.js.
 * Fonts are left out so Low-data users never download them. The page saves the
 * ones it actually used (see src/main.jsx).
 */
export function injectPrecache(distDir) {
  const swPath = path.join(distDir, 'sw.js');
  const source = fs.readFileSync(swPath, 'utf8');
  if (!source.includes(ID_LINE) || !source.includes(ASSETS_LINE)) {
    throw new Error('sw.js is missing the BUILD_ID or PRECACHE_ASSETS line');
  }

  const assets = fs
    .readdirSync(path.join(distDir, 'assets'))
    .filter((name) => /\.(js|css)$/.test(name))
    .sort()
    .map((name) => `/assets/${name}`);

  // index.html names the hashed assets, so this changes with every new build.
  const buildId = createHash('sha256')
    .update(source)
    .update(fs.readFileSync(path.join(distDir, 'index.html')))
    .update(assets.join('\n'))
    .digest('hex')
    .slice(0, 12);

  fs.writeFileSync(
    swPath,
    source
      .replace(ID_LINE, `const BUILD_ID = '${buildId}';`)
      .replace(ASSETS_LINE, `const PRECACHE_ASSETS = ${JSON.stringify(assets)};`)
  );

  return { buildId, assets };
}

export function swPrecache() {
  let distDir;
  return {
    name: 'netlab-sw-precache',
    apply: 'build',
    configResolved(config) {
      distDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      injectPrecache(distDir);
    }
  };
}
