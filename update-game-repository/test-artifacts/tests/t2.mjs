import { open, shot } from "./lib.mjs";
const { browser, page, errors } = await open("#test");
const ev = (f, a) => page.evaluate(f, a);
const status = () => ev(() => { const g = window.emberwatch; const s = g.enemies.status; return { phase: s.phase, stage: s.stage, siege: s.siegeType, rem: s.remaining, tot: s.total, def: s.defeated, castle: Math.round(g.survival.castleHp)+"/"+g.survival.castleMax, kinds: g.enemies.list.filter(e=>!e.dead).map(e=>e.kind+":"+e.state).join(","), hour: g.cycle.hour.toFixed(1) }; });
await ev(() => { const g = window.emberwatch; g.enemies.day = 8; g.enemies.forcedSiege = "commander"; g.cycle.hour = 17.2; });
await page.waitForTimeout(1500); await shot(page, "02-sunset-rift-awakening");
console.log("sunset", await status());
await ev(() => { window.emberwatch.cycle.hour = 18.9; }); await page.waitForTimeout(1500); await shot(page, "03-ground-splitting");
console.log("opening", await status());
await ev(() => { window.emberwatch.cycle.hour = 19.6; });
for (let i = 0; i < 8; i++) {
  await page.waitForTimeout(3000);
  console.log(i, await status());
  if (i === 1 || i === 4 || i === 7) await shot(page, "04-night-" + i);
}
console.log("errors", errors);
await browser.close();
