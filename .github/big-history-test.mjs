// Five years of history (house standard 38): the start screen, the lists, History and Progress stay quick,
// and long lists draw a page at a time. All of it is made up: a status, a rating and now and then a note for
// nine works in ten, spread over five years.
// Run from the repo root: npm i --no-save playwright-core && node .github/big-history-test.mjs
import { chromium } from 'playwright-core';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const server = http.createServer(async (req, res) => {
  const file = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  try { if (!file.startsWith(root)) throw 0; const body = await readFile(file); res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }).end(body); }
  catch { res.writeHead(404).end(); }
}).listen(0);
const base = `http://localhost:${server.address().port}/`;

const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
const page = await ctx.newPage(), errs = [];
page.on('pageerror', (e) => errs.push(e.message));
let failed = 0;
const ok = (cond, what) => { console.log((cond ? 'ok   ' : 'FAIL ') + what); if (!cond) failed++; };

await page.goto(base + '#/about', { waitUntil: 'load', timeout: 120000 });
const n = await page.evaluate(function bigHistory() {
  const span = 5 * 365 * 864e5, t0 = Date.now() - span, works = {};
  chrono.forEach((w, i) => { if (i % 10 === 9) return;
    works[w.id] = { s: 1 + i % 3, r: i % 6, n: i % 5 ? '' : `Made-up note ${i}. ` + 'The light falls from the left, and the hands say more than the face. '.repeat(3), u: t0 + Math.floor(i / chrono.length * span) }; });
  localStorage.setItem('lg-state', JSON.stringify({ v: 2, updated: Date.now(), works }));
  localStorage.setItem('lg-recent', JSON.stringify(chrono.filter((w, i) => i % 97 === 0).slice(0, 100).map((w) => w.id)));
  return Object.keys(works).length;
});
console.log(`${n} works marked over five years`);

// a phone is about four times slower than a desktop, and twice as slow as a CI machine
const cdp = await ctx.newCDPSession(page), slow = process.env.CI ? 2 : 4;
await cdp.send('Emulation.setCPUThrottlingRate', { rate: slow });
const best = async (times, fn) => { let b = Infinity; for (let i = 0; i < times; i++) b = Math.min(b, await fn()); return Math.round(b); };

// opening the app: from the start of the page load until the start screen's tiles are painted
await page.addInitScript(() => { new MutationObserver((m, o) => { if (!document.querySelector('main .tile')) return; o.disconnect();
  requestAnimationFrame(() => setTimeout(() => { window.drawn = performance.now(); })); }).observe(document, { childList: true, subtree: true }); });
const first = await best(3, async () => { await page.goto('about:blank'); await page.goto(base, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => window.drawn); return page.evaluate(() => window.drawn); });
ok(first < 3000, `the app opens in ${first} ms, catalogue and all`);

const open = (hash) => page.evaluate((hash) => new Promise((done) => {
  location.hash = '#/about';
  setTimeout(() => { const t = performance.now(); location.hash = hash;
    addEventListener('hashchange', () => requestAnimationFrame(() => setTimeout(() => done(performance.now() - t))), { once: true }); }, 200);
}), hash);
const items = () => page.evaluate(() => document.querySelectorAll('main a.card, main a.acard, main a.mcard, main tbody tr').length);
for (const [name, hash, list] of [['Start', '#/'], ['Works', '#/works', 1], ['History', '#/history', 1], ['Progress', '#/progress'],
  ['Table', '#/table', 1], ['Artists', '#/artists', 1], ['Movements', '#/movements', 1], ['Autoplay', '#/play']]) {
  const t = await best(3, () => open(hash)), k = list ? await items() : 0;
  ok(t < 1000 && (!list || (k > 0 && k <= 200)), `${name} opens in ${t} ms` + (list ? `, ${k} at first` : ''));
}
await open('#/works');
const mark = await best(3, () => page.evaluate(() => { const t = performance.now(); setRec(chrono[9].id, { s: 1 }); return performance.now() - t; }));
ok(mark < 200, `marking a work takes ${mark} ms`);
ok(!errs.length, 'no page errors ' + errs.join(' | '));

await browser.close();
server.close();
if (failed) process.exit(1);
