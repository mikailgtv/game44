import { open, shot } from "./lib.mjs";
const { browser, page, errors } = await open("#test");
const ev = (f, a) => page.evaluate(f, a);
const look = (x) => ev((x) => { const g = window.emberwatch; if (g.follow) g.toggleFollow(); g.camera.jumpTo(x); }, x);
await ev(() => { const g = window.emberwatch; g.enemies.day = 8; g.enemies.forcedSiege = "commander"; g.cycle.hour = 12; g.cycle.speed = 0.15; });
await look(420); await page.waitForTimeout(1200); await shot(page, "05-daytime-dormant-rifts");
await ev(() => { window.emberwatch.cycle.hour = 17.7; }); await page.waitForTimeout(2500); await shot(page, "06-sunset-crack-propagation");
await ev(() => { window.emberwatch.cycle.hour = 18.9; }); await page.waitForTimeout(2500); await shot(page, "07-ground-splitting-open");
await ev(() => { window.emberwatch.cycle.hour = 19.6; }); await page.waitForTimeout(3000); await shot(page, "07b-active-rift");
const shots = {};
for (let i = 0; i < 40; i++) {
  await page.waitForTimeout(1000);
  const r = await ev(() => { const g = window.emberwatch; const e = g.enemies.list.find(e=>!e.dead && (e.state==="emerge"||e.state==="landing"||e.state==="roar")); return e ? { k: e.kind, x: e.x } : null; });
  if (r && !shots[r.k]) { shots[r.k] = 1; await look(r.x + 25); await page.waitForTimeout(350); await shot(page, "08-emerge-" + r.k); console.log("shot", r.k); }
}
console.log("errors", errors);
await browser.close();
