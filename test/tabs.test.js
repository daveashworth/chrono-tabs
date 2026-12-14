// Loads Chrono Tabs into Chrome for Testing and checks the tab order it produces.
// Each window starts with an active anchor tab Z at the left; the other tabs are
// opened in the background, so only the activations below trigger the extension.
// Tabs are told apart by id, because the extension (and so this worker) has no
// permission to read tab urls or titles (it does not request "tabs").
import puppeteer from 'puppeteer';
import { fileURLToPath } from 'node:url';

const extensionDir = fileURLToPath(new URL('..', import.meta.url));
const browser = await puppeteer.launch({
  headless: true,
  pipe: true,
  enableExtensions: [extensionDir],
});
const worker = await (await browser.waitForTarget((t) => t.type() === 'service_worker')).worker();
const run = (fn, ...args) => worker.evaluate(fn, ...args);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failures = 0;

async function openWindow(names) {
  return run(async (names) => {
    globalThis.tabNames ??= new Map();
    const w = await chrome.windows.create({ url: 'data:text/plain,Z' });
    tabNames.set(w.tabs[0].id, 'Z');
    await new Promise((r) => setTimeout(r, 500)); // let Z's own activation settle
    for (const n of names) {
      const tab = await chrome.tabs.create({ windowId: w.id, url: `data:text/plain,${n}`, active: false });
      tabNames.set(tab.id, n);
    }
    return w.id;
  }, names);
}

// Groups or pins tabs by their position, counting Z as 0.
async function group(windowId, positions) {
  await run(async (windowId, positions) => {
    const tabs = await chrome.tabs.query({ windowId });
    await chrome.tabs.group({ tabIds: positions.map((i) => tabs[i].id) });
  }, windowId, positions);
}

async function pin(windowId, positions) {
  await run(async (windowId, positions) => {
    const tabs = await chrome.tabs.query({ windowId });
    for (const i of positions) await chrome.tabs.update(tabs[i].id, { pinned: true });
  }, windowId, positions);
}

async function activate(windowId, name) {
  await run(async (windowId, name) => {
    const tab = (await chrome.tabs.query({ windowId })).find((t) => tabNames.get(t.id) === name);
    await chrome.tabs.update(tab.id, { active: true });
  }, windowId, name);
}

// Layout as "name" per tab, "*" for pinned and "[g]" for grouped.
async function check(label, windowId, expected) {
  const actual = await run(async (windowId) => {
    const tabs = await chrome.tabs.query({ windowId });
    return tabs
      .map((t) => (t.pinned ? '*' : '') + tabNames.get(t.id) + (t.groupId !== -1 ? '[g]' : ''))
      .join(' ');
  }, windowId);
  const ok = actual === expected;
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${label}`);
  if (!ok) console.log(`     expected: ${expected}\n     actual:   ${actual}`);
}

let w = await openWindow(['A', 'B', 'C', 'D']);
await activate(w, 'B'); await sleep(600);
await check('activated tab moves to the right end', w, 'Z A C D B');

w = await openWindow(['A', 'G1', 'G2', 'B']);
await group(w, [2, 3]);
await activate(w, 'G1'); await sleep(800);
await check('grouped tab stays in its group, which moves to the end', w, 'Z A B G2[g] G1[g]');

w = await openWindow(['P1', 'P2', 'A', 'B']);
await pin(w, [1, 2]);
await activate(w, 'P1'); await sleep(600);
await check('pinned tabs keep their order', w, '*P1 *P2 Z A B');

w = await openWindow(['A', 'B', 'G1', 'G2']);
await group(w, [3, 4]);
await activate(w, 'A'); await sleep(600);
await check('ungrouped tab moves past a trailing group without joining it', w, 'Z B G1[g] G2[g] A');

w = await openWindow(['A', 'B', 'C', 'D', 'E']);
await activate(w, 'A'); await sleep(40);
await activate(w, 'B'); await sleep(40);
await activate(w, 'C'); await sleep(600);
await check('quick switching only moves the tab you stop on', w, 'Z A B D E C');

w = await openWindow(['A', 'B', 'C']);
await run(() => {
  // Chrome refuses tab edits while the user drags a tab; fail the first two moves.
  const realMove = chrome.tabs.move;
  let refusals = 2;
  chrome.tabs.move = (...args) => refusals-- > 0
    ? Promise.reject(new Error('Tabs cannot be edited right now (user may be dragging a tab).'))
    : realMove.apply(chrome.tabs, args);
});
await activate(w, 'A'); await sleep(1500);
await check('move refused during a drag is retried', w, 'Z B C A');

await browser.close();
console.log(failures ? `\n${failures} failed` : '\nAll passed');
process.exit(failures ? 1 : 0);
