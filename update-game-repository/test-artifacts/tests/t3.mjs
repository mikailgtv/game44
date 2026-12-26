import { open, shot } from "./lib.mjs";
const { browser, page, errors } = await open("#test");
const ev = (f, a) => page.evaluate(f, a);
const look = (x) => ev((x) => { const g = window.emberwatch; g.camera.release(); g.camera.x = x; }, x);
// Rift visuals across lifecycle at the west cluster (x~300-565) and the Ancient rift (x=170)
await ev(() => { const g = window.emberwatch; g.enemies.day = 8; g.enemies.forcedSiege = "commander"; g.cycle.hour = 12; g.cycle.paused = true; });
await look(400); await page.waitForTimeout(600); await shot(page, "05-daytime-dormant-rifts");
await ev(() => { window.emberwatch.cycle.hour = 17.8; }); await page.waitForTimeout(800); await shot(page, "06-sunset-crack-propagation");
await ev(() => { window.emberwatch.cycle.hour = 18.9; }); await page.waitForTimeout(800); await shot(page, "07-ground-splitting-open");
await ev(() => { const g = window.emberwatch; g.cycle.hour = 19.6; g.cycle.paused = false; g.cycle.speed = 0.2; });
// follow demons emerging at the west rifts
const kinds = new Set();
for (let i = 0; i < 24; i++) {
  await page.waitForTimeout(1500);
  const r = await ev(() => { const g = window.emberwatch; const gates = g.enemies.rifts.activeGates().map(x=>x.id);
    const e = g.enemies.list.filter(e=>!e.dead && e.state==="emerge"); e.forEach(x=>{});
    return { gates, emerging: e.map(x=>x.kind+"@"+Math.round(x.x)), all: g.enemies.list.filter(e=>!e.dead).map(x=>x.kind) }; });
  r.all.forEach(k => kinds.add(k));
  if (r.emerging.length) {
    const x = Number(r.emerging[0].split("@")[1]);
    await look(x + 60); await page.waitForTimeout(250);
    await shot(page, "08-emerge-" + r.emerging[0].split("@")[0] + "-" + i);
  }
  if (i % 6 === 0) console.log(i, JSON.stringify(r));
}
console.log("kinds seen", [...kinds]);
console.log("errors", errors);
await browser.close();
