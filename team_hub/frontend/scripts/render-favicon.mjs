#!/usr/bin/env node
// Renders public/favicon.svg to public/favicon.png (512x512) using a headless
// Chrome/Edge screenshot — no hand-drawn pixels, single source of truth is the SVG.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SIZE = 512;
const __dirname = dirname(fileURLToPath(import.meta.url));
const publicDir = join(__dirname, '..', 'public');
const svgPath = join(publicDir, 'favicon.svg');
const outPath = join(publicDir, 'favicon.png');

const browserCandidates = [
  process.env.EDGE_PATH,
  process.env.CHROME_PATH,
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/microsoft-edge',
  '/usr/bin/microsoft-edge-stable',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);

const browser = browserCandidates.find((p) => existsSync(p));
if (!browser) {
  console.error('render-favicon: no Chrome/Edge binary found (set CHROME_PATH or EDGE_PATH).');
  process.exit(1);
}

const svg = readFileSync(svgPath, 'utf8');
const workDir = mkdtempSync(join(tmpdir(), 'favicon-render-'));
const htmlPath = join(workDir, 'render.html');
const pngPath = join(workDir, 'favicon.png');

writeFileSync(
  htmlPath,
  `<!doctype html><html><head><meta charset="utf-8">` +
    `<style>html,body{margin:0;padding:0;background:transparent;overflow:hidden}` +
    `svg{display:block;width:${SIZE}px;height:${SIZE}px}</style></head><body>${svg}</body></html>`
);

const attempt = (headlessFlag) =>
  spawnSync(
    browser,
    [
      headlessFlag,
      '--disable-gpu',
      '--hide-scrollbars',
      '--no-first-run',
      '--no-default-browser-check',
      '--default-background-color=00000000',
      `--user-data-dir=${join(workDir, `profile-${headlessFlag.replace(/\W/g, '')}`)}`,
      `--window-size=${SIZE},${SIZE}`,
      `--screenshot=${pngPath}`,
      pathToFileURL(htmlPath).href,
    ],
    { stdio: 'inherit', timeout: 60000, windowsHide: true }
  );

let rendered = false;
for (const flag of ['--headless=new', '--headless']) {
  const res = attempt(flag);
  if (res.status === 0 && existsSync(pngPath)) {
    rendered = true;
    break;
  }
}

if (!rendered) {
  console.error('render-favicon: headless screenshot failed.');
  rmSync(workDir, { recursive: true, force: true });
  process.exit(1);
}

copyFileSync(pngPath, outPath);
rmSync(workDir, { recursive: true, force: true });
console.log(`render-favicon: wrote ${outPath} (${SIZE}x${SIZE}) using ${browser}`);
