// Two-device sync test (house standard 30): two copies of the app against one pretend cloud.
// Edit on A, sync; edit something else on stale B, sync; both edits survive; a work cleared on A stays
// cleared after B syncs; an old-format cloud file (no per-work stamps) is merged in, not lost.
// Run from the repo root: npm i --no-save playwright-core && node .github/sync-test.mjs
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
const url = `http://localhost:${server.address().port}/#/about`;

// the pretend cloud: one file, with a version that moves on every write
const cloud = { text: null, version: 0 };
const browser = await chromium.launch({ channel: 'chrome' });
async function device() {
  const ctx = await browser.newContext(), page = await ctx.newPage(), errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await page.exposeFunction('cloudGet', () => cloud);
  await page.exposeFunction('cloudPut', (t) => { cloud.text = t; cloud.version++; });
  await page.goto(url, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => window.appFont && appFont.cloud && appFont.cloud.syncDoc);
  await page.evaluate(() => {
    const c = appFont.cloud;
    c.signIn = async () => 'token';
    c.stat = async () => { const s = await cloudGet(); return s.text == null ? null : { version: s.version }; };
    c.read = async () => (await cloudGet()).text;
    c.write = async (n, t) => cloudPut(t);
  });
  return { page, errs, run: (fn, arg) => page.evaluate(fn, arg) };
}

let failed = 0;
const ok = (cond, what) => { console.log((cond ? 'ok   ' : 'FAIL ') + what); if (!cond) failed++; };
const A = await device(), B = await device();
const [w1, w2, w3] = await A.run(() => chrono.slice(0, 3).map((w) => w.id));
// a file written by the app before stamps existed
cloud.text = JSON.stringify({ v: 1, updated: 1, works: { [w3]: { s: 3, r: 4, n: 'old note' } } }); cloud.version = 1;

await A.run(async (id) => { setRec(id, { s: 2 }); await driveSync({ silent: true }); }, w1);
await B.run(async (id) => { setRec(id, { s: 1, n: 'from B' }); await driveSync({ silent: true }); }, w2);
const cloudAfterB = JSON.parse(cloud.text).works;
ok(cloudAfterB[w1] && cloudAfterB[w1].s === 2, 'A\'s edit survives B\'s sync');
ok(cloudAfterB[w2] && cloudAfterB[w2].n === 'from B', 'B\'s edit reaches the cloud');
ok(cloudAfterB[w3] && cloudAfterB[w3].n === 'old note', 'an old-format record is kept');
ok(await B.run((id) => rec(id).s === 2, w1), 'B picks up A\'s edit');

await A.run(async (id) => { await driveSync({ silent: true }); setRec(id, { s: 0 }); await driveSync({ silent: true }); }, w1);
ok(await A.run((id) => rec(id).s === 0, w1), 'A cleared a work');
await B.run(async () => { await driveSync({ silent: true }); });
ok(await B.run((id) => rec(id).s === 0, w1), 'the cleared work stays cleared on stale B');
ok(JSON.parse(cloud.text).works[w1].deleted === true, 'the cloud keeps it as a tombstone');
ok(await A.run((id) => rec(id).n === 'from B', w2), 'A has B\'s note');

const errs = A.errs.concat(B.errs);
ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join('; ') : ''));
await browser.close(); server.close();
process.exit(failed ? 1 : 0);
