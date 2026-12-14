// Renders icons/src/*.svg into the PNG sizes manifest.json uses.
// Run from the repo root after `npm install` in test/: node scripts/render-icons.mjs
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const puppeteer = createRequire(new URL('test/', root))('puppeteer');
const sizes = { 16: 'icon-16.svg', 32: 'icon-small.svg', 48: 'icon.svg', 128: 'icon.svg' };

const browser = await puppeteer.launch({ headless: true });
const page = await browser.newPage();
for (const [size, file] of Object.entries(sizes)) {
  const svg = readFileSync(new URL(`icons/src/${file}`, root), 'utf8');
  await page.setViewport({ width: +size, height: +size, deviceScaleFactor: 1 });
  await page.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block;width:100vw;height:100vh}</style>${svg}`);
  await page.screenshot({ path: new URL(`icons/icon-${size}.png`, root).pathname, omitBackground: true });
  console.log(`icons/icon-${size}.png`);
}
await browser.close();
