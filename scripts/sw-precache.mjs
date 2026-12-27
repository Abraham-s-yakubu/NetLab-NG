import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ID_LINE = "const BUILD_ID = 'dev';";
const ASSETS_LINE = 'const PRECACHE_ASSETS = [];';
const FONTS_LINE = 'const FONT_ASSETS = [];';

/**
 * Writes the list of built JS and CSS files into dist/sw.js.
 * Fonts are not precached, so Low-data users never download them. The page saves
 * the ones it actually used (see src/main.jsx), and their names are listed so an
 * update can keep them.
 */
export function injectPrecache(distDir) {
  const swPath = path.join(distDir, 'sw.js');
  const source = fs.readFileSync(swPath, 'utf8');
  if (![ID_LINE, ASSETS_LINE, FONTS_LINE].every((line) => source.includes(line))) {
    throw new Error('sw.js is missing the BUILD_ID, PRECACHE_ASSETS or FONT_ASSETS line');
  }

  const names = fs.readdirSync(path.join(distDir, 'assets')).sort();
  const listed = (pattern) => names.filter((name) => pattern.test(name)).map((name) => `/assets/${name}`);
  const assets = listed(/\.(js|css)$/);
  const fonts = listed(/\.woff2$/);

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
      .replace(FONTS_LINE, `const FONT_ASSETS = ${JSON.stringify(fonts)};`)
  );

  return { buildId, assets, fonts };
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
