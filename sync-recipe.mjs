// How the hub's two-device sync test (CoworkSyncHub/sync-check.mjs, house standard 30) drives this app.
// Each device marks its own work with a note carrying its tag, so both edits must survive the merge.
const pick = (tag) => (tag === 'phone' ? 0 : 1);
export async function signIn(page) {
  await page.evaluate(async () => { localStorage.setItem('lg-drive-on', '1'); await driveSync({}); });
}
export async function edit(page, tag) {
  await page.evaluate(async ([i, tg]) => { setRec(chrono[i].id, { s: 1, n: 'sync-check ' + tg }); await doSync(); }, [pick(tag), tag]);
}
export async function has(page, tag) {
  return page.evaluate(([i, tg]) => rec(chrono[i].id).n === 'sync-check ' + tg, [pick(tag), tag]);
}
