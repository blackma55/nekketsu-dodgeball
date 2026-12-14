import fs from 'node:fs';
import path from 'node:path';

const projectDir = path.resolve(import.meta.dirname, '..');
const distDir = path.join(projectDir, 'dist');
const assetsDir = path.join(distDir, 'assets');
const publicDir = path.join(projectDir, 'public');

const localTargets = [
  path.join(projectDir, 'nekketsu-dodgeball-mobile.html'),
  path.join(distDir, 'nekketsu-dodgeball-mobile.html'),
  path.join(distDir, 'nekketsu-dodgeball.html'),
  path.join(distDir, 'standalone.html'),
  path.join(publicDir, 'standalone.html'),
];

const optionalAgentTargets = [
  '/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/d1b86482-3f04-43fa-9511-13e506a0e517/nekketsu_dodgeball.html',
  '/home/antigravity/nekketsu-dodgeball-mobile.html',
  '/home/antigravity/nekketsu-dodgeball.html',
];

const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
const manifestRaw = fs.readFileSync(path.join(publicDir, 'manifest.webmanifest'), 'utf8');
const assetFiles = fs.readdirSync(assetsDir);

const cssFiles = assetFiles.filter((f) => f.endsWith('.css'));
const jsFiles = assetFiles.filter((f) => f.endsWith('.js'));

if (cssFiles.length === 0 || jsFiles.length === 0) {
  throw new Error('Missing built CSS or JS assets in dist/assets');
}

const cssBundle = cssFiles
  .map((f) => fs.readFileSync(path.join(assetsDir, f), 'utf8'))
  .join('\n');
const jsBundle = jsFiles
  .map((f) => fs.readFileSync(path.join(assetsDir, f), 'utf8'))
  .join('\n')
  .replace(/<\/script/gi, '<\\/script');

let html = indexHtml;

// 1. Remove external Google Fonts links so standalone HTML runs 100% offline & under strict CSP
html = html.replace(/<link[^>]+fonts\.(googleapis|gstatic)\.com[^>]*>\s*/gi, '');

// 2. Inline PWA manifest as data URI and tag standalone mode so SW isn't fetched over file://
const manifestDataUri = `data:application/manifest+json;charset=utf-8,${encodeURIComponent(manifestRaw)}`;
html = html.replace(
  /<link[^>]+rel="manifest"[^>]*>/gi,
  () => `<meta name="nekketsu-standalone" content="1" />\n    <link rel="manifest" href="${manifestDataUri}" />`
);

// 3. Replace external stylesheet links with inline <style> inside <head>
let cssInjected = false;
html = html.replace(/<link[^>]+rel="stylesheet"[^>]*>\s*/gi, () => {
  if (!cssInjected) {
    cssInjected = true;
    return `<style>\n${cssBundle}\n</style>\n`;
  }
  return '';
});
if (!cssInjected) {
  html = html.replace('</head>', () => `<style>\n${cssBundle}\n</style>\n</head>`);
}

// 4. Remove external module script tags and place classic IIFE <script> right before </body>
html = html.replace(/<script[^>]*type="module"[^>]*src="[^"]+"[^>]*><\/script>\s*/gi, '');

const classicScript = `<script>\n(function(){\n${jsBundle}\n})();\n</script>\n`;
if (html.includes('</body>')) {
  html = html.replace('</body>', () => `${classicScript}</body>`);
} else {
  html += classicScript;
}

fs.mkdirSync(publicDir, { recursive: true });
for (const outFile of localTargets) {
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, html, 'utf8');
}
for (const optFile of optionalAgentTargets) {
  if (fs.existsSync(path.dirname(optFile))) {
    fs.writeFileSync(optFile, html, 'utf8');
  }
}

console.log(`Built mobile/PWA standalone HTML (${Buffer.byteLength(html, 'utf8')} bytes).`);
