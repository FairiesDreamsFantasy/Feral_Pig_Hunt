import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import { build } from 'esbuild';
import { execSync } from 'child_process';

const ROOT = process.cwd();

interface BuildMetadata {
  version: string;
  buildDate: string;
}

function readBuildMetadata(): BuildMetadata {
  const registryPath = path.join(ROOT, 'src/System/Registry/General/index.tsx');
  const content = fs.readFileSync(registryPath, 'utf8');
  const versionMatch = content.match(/BUILD_VERSION\s*=\s*['"]([^'"]+)['"]/);
  const dateMatch = content.match(/BUILD_DATE\s*=\s*['"]([^'"]+)['"]/);

  if (!versionMatch || !dateMatch) {
    throw new Error('Unable to extract BUILD_VERSION and BUILD_DATE from src/System/Registry/General/index.tsx');
  }

  return {
    version: versionMatch[1],
    buildDate: dateMatch[1],
  };
}

function sha256File(filePath: string): { bytes: number; sha256: string } {
  const buf = fs.readFileSync(filePath);
  return {
    bytes: buf.length,
    sha256: crypto.createHash('sha256').update(buf).digest('hex'),
  };
}

async function createZip(sourceDir: string, outPath: string, excludeArgs: string[] = ['--exclude=dist']) {
  return new Promise((resolve, reject) => {
    try {
      const outDir = path.dirname(outPath);
      if (!fs.existsSync(outDir)) {
        fs.mkdirSync(outDir, { recursive: true });
      }

      const excludes = excludeArgs.join(' ');
      const cmd = `tar -czf "${outPath}" -C "${path.dirname(sourceDir)}" ${excludes} "${path.basename(sourceDir)}"`;
      execSync(cmd);
      resolve(null);
    } catch (err) {
      reject(err);
    }
  });
}

async function updateProductionBundle() {
  const { version, buildDate } = readBuildMetadata();
  console.log(`[Production Bundle Builder] Initiating predictable production build v${version} (${buildDate}) for Public/Feral_Pig_Hunt/...`);

  // 1. Ensure canonical target directories exist (no shadow public/ or root Assets/ mirrors)
  const TARGET_DIRS = [
    'Public/Feral_Pig_Hunt',
    'Public/Feral_Pig_Hunt/Assets',
    'Public/Feral_Pig_Hunt/Assets/CSS',
    'Public/Feral_Pig_Hunt/Assets/JS',
    'Public/Assets/CSS',
    'Public/Assets/JS',
    'dist/zips'
  ];

  for (const dir of TARGET_DIRS) {
    const fullPath = path.join(ROOT, dir);
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
    }
  }

  // 2. Compile standalone JavaScript bundle with esbuild
  console.log('[Production Bundle Builder] Compiling main application bundle via esbuild...');
  const jsOutPathPublic = path.join(ROOT, 'Public/Feral_Pig_Hunt/Assets/JS/index.js');
  await build({
    entryPoints: [path.join(ROOT, 'src/main.tsx')],
    bundle: true,
    minify: true,
    sourcemap: true,
    target: 'es2020',
    define: {
      'process.env.NODE_ENV': '"production"'
    },
    loader: {
      '.css': 'empty'
    },
    outfile: jsOutPathPublic
  });
  console.log(`[Production Bundle Builder] Compiled Public/Feral_Pig_Hunt/Assets/JS/index.js for v${version}`);

  // Synchronize JS & sourcemap to Public/Assets/JS
  fs.copyFileSync(jsOutPathPublic, path.join(ROOT, 'Public/Assets/JS/index.js'));
  if (fs.existsSync(jsOutPathPublic + '.map')) {
    fs.copyFileSync(jsOutPathPublic + '.map', path.join(ROOT, 'Public/Assets/JS/index.js.map'));
  }

  // 3. Extract and synchronize compiled Tailwind & custom CSS stylesheet
  console.log('[Production Bundle Builder] Processing compiled styles from Vite dist...');
  const distAssetsDir = path.join(ROOT, 'dist/assets');
  let compiledCSSContent = '';

  if (fs.existsSync(distAssetsDir)) {
    const assetFiles = fs.readdirSync(distAssetsDir);
    const cssFile = assetFiles.find((f) => f.endsWith('.css'));
    if (cssFile) {
      compiledCSSContent = fs.readFileSync(path.join(distAssetsDir, cssFile), 'utf8');
      console.log(`[Production Bundle Builder] Extracted compiled CSS (${compiledCSSContent.length} bytes from ${cssFile})`);
    }
  }

  if (!compiledCSSContent) {
    throw new Error('[Production Bundle Builder] Missing compiled CSS in dist/assets/. Run "vite build" before update_production_bundle.ts.');
  }

  const CSS_TARGETS = [
    'Public/Feral_Pig_Hunt/Assets/CSS/style.css',
    'Public/Assets/CSS/style.css'
  ];

  for (const cssTarget of CSS_TARGETS) {
    fs.writeFileSync(path.join(ROOT, cssTarget), compiledCSSContent, 'utf8');
  }
  console.log('[Production Bundle Builder] Synchronized CSS across canonical Public/ paths.');

  // 4. Runtime.js setup
  const RUNTIME_JS_CONTENT = `/**
 * Feral Pig Hunt - Client-side runtime initializers & Service Worker Registration
 * Version: ${version} (${buildDate})
 */
(function () {
  console.log('[Feral Pig Hunt] Initializing client-side arcade engine runtime v${version}.');
  if ('serviceWorker' in navigator && (window.isSecureContext || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker
        .register('./SW.js')
        .catch(function () {
          return navigator.serviceWorker.register('./Sw.js');
        })
        .then(function (registration) {
          if (registration) {
            console.log('[ServiceWorker] Registration successful with scope:', registration.scope);
          }
        })
        .catch(function () {
          // Gracefully handle preview sandboxes or insecure contexts
        });
    });
  }
  window.addEventListener(
    'keydown',
    function (e) {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        if (document.activeElement && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
          e.preventDefault();
        }
      }
    },
    { passive: false }
  );
})();
`;

  const RUNTIME_TARGETS = [
    'Public/Feral_Pig_Hunt/Assets/JS/runtime.js',
    'Public/Assets/JS/runtime.js'
  ];

  for (const rtTarget of RUNTIME_TARGETS) {
    fs.writeFileSync(path.join(ROOT, rtTarget), RUNTIME_JS_CONTENT, 'utf8');
  }

  // 5. Service Worker SW.js setup (dynamically keyed by version to bust stale caches)
  const cacheName = `feral-pig-hunt-v${version}`;
  const SW_JS_CONTENT = `/**
 * Feral Pig Hunt - Standalone Service Worker (SW.js)
 * Caches essential shell assets for offline gameplay and instant re-loads.
 */
const CACHE_NAME = '${cacheName}';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './Assets/CSS/style.css',
  './Assets/CSS/index.html',
  './Assets/JS/index.js',
  './Assets/JS/runtime.js',
  './Assets/JS/index.html',
  './Assets/index.html'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE).catch((err) => {
        console.warn('Caching partial list:', err);
      });
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      return cachedResponse || fetch(event.request);
    })
  );
});
`;

  fs.writeFileSync(path.join(ROOT, 'Public/Feral_Pig_Hunt/SW.js'), SW_JS_CONTENT, 'utf8');

  // 6. Index HTML entry points
  const INDEX_HTML_STANDALONE = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="keywords" content="Feral Pig, Hunt, Arcade, Shooter, Galaga, Galaxian" />
    <title>Feral Pig Hunt</title>
    <meta name="description" content="Feral Pig Hunt - Fixed-shooter arcade game defending the ecosystem from invasive feral hogs." />
    <meta property="og:title" content="Feral Pig Hunt" />
    <meta property="og:description" content="Fixed-shooter arcade game defending the ecosystem from invasive feral hogs." />
    <link rel="stylesheet" href="./Assets/CSS/style.css" />
  </head>
  <body class="bg-black text-white m-0 p-0 overflow-x-hidden font-sans">
    <div id="root"></div>
    <script src="./Assets/JS/runtime.js"></script>
    <script src="./Assets/JS/index.js"></script>
  </body>
</html>
`;

  fs.writeFileSync(path.join(ROOT, 'Public/Feral_Pig_Hunt/index.html'), INDEX_HTML_STANDALONE, 'utf8');

  const SUBDIR_INDEX_HTML = (depth: string) => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="keywords" content="Feral Pig, Hunt, Arcade, Shooter, Galaga, Galaxian" />
    <title>Feral Pig Hunt</title>
    <meta name="description" content="Feral Pig Hunt - Fixed-shooter arcade game defending the ecosystem from invasive feral hogs." />
    <link rel="stylesheet" href="${depth}Assets/CSS/style.css" />
  </head>
  <body class="bg-black text-white m-0 p-0 overflow-x-hidden font-sans">
    <div id="root"></div>
    <script src="${depth}Assets/JS/runtime.js"></script>
    <script src="${depth}Assets/JS/index.js"></script>
  </body>
</html>
`;

  fs.writeFileSync(path.join(ROOT, 'Public/Feral_Pig_Hunt/Assets/index.html'), SUBDIR_INDEX_HTML('../'), 'utf8');
  fs.writeFileSync(path.join(ROOT, 'Public/Feral_Pig_Hunt/Assets/CSS/index.html'), SUBDIR_INDEX_HTML('../../'), 'utf8');
  fs.writeFileSync(path.join(ROOT, 'Public/Feral_Pig_Hunt/Assets/JS/index.html'), SUBDIR_INDEX_HTML('../../'), 'utf8');

  // 7. Deterministic SHA-256 build manifest & self-verification
  const trackedRelFiles = [
    'index.html',
    'SW.js',
    'Assets/index.html',
    'Assets/CSS/index.html',
    'Assets/CSS/style.css',
    'Assets/JS/index.html',
    'Assets/JS/index.js',
    'Assets/JS/runtime.js',
  ];

  const fileDigests: Record<string, { bytes: number; sha256: string }> = {};
  for (const rel of trackedRelFiles) {
    fileDigests[rel] = sha256File(path.join(ROOT, 'Public/Feral_Pig_Hunt', rel));
  }

  const manifest = {
    name: 'Feral Pig Hunt',
    version,
    buildDate,
    cacheName,
    files: fileDigests,
  };
  fs.writeFileSync(
    path.join(ROOT, 'Public/Feral_Pig_Hunt/build-manifest.json'),
    JSON.stringify(manifest, null, 2) + '\n',
    'utf8'
  );

  // Verify bundle contains current version & buildDate (eliminating silent stale builds)
  const compiledJs = fs.readFileSync(jsOutPathPublic, 'utf8');
  if (!compiledJs.includes(version) || !compiledJs.includes(buildDate)) {
    throw new Error(`[Production Bundle Builder] Verification failed: compiled JS missing v${version} / ${buildDate}`);
  }
  const writtenSw = fs.readFileSync(path.join(ROOT, 'Public/Feral_Pig_Hunt/SW.js'), 'utf8');
  if (!writtenSw.includes(cacheName)) {
    throw new Error(`[Production Bundle Builder] Verification failed: SW.js missing ${cacheName}`);
  }

  console.log('[Production Bundle Builder] Generating ZIP archives...');
  await createZip(ROOT, path.join(ROOT, `dist/zips/Feral_Pig_Hunt_Source_V${version}.zip`), [
    '--exclude=dist',
    '--exclude=node_modules',
    '--exclude=.git',
    '--exclude=.backup'
  ]);
  await createZip(path.join(ROOT, 'Public/Feral_Pig_Hunt/'), path.join(ROOT, `dist/zips/Feral_Pig_Hunt_V${version}.zip`));
  console.log(`[Production Bundle Builder] Production bundle v${version} (${buildDate}) verified & completed!`);
}

updateProductionBundle().catch((err) => {
  console.error('[Production Bundle Builder] Fatal error during bundle update:', err);
  process.exit(1);
});
