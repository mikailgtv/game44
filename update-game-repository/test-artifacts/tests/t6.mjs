import { open, shot } from "./lib.mjs";
const { browser, page, errors } = await open("#test");
const ev = (f, a) => page.evaluate(f, a);
const saved = () => ev(() => { const r = localStorage.getItem("emberwatch:profile"); if (!r) return null; const j = JSON.parse(r); return { v: j.version, frac: j.survival?.castleFrac, day: j.world?.day, diff: j.survival?.difficulty, keys: Object.keys(localStorage) }; });
await ev(() => { const g = window.emberwatch; g.setDifficulty("infernal"); g.enemies.day = 8; g.enemies.forcedSiege = "heavy"; g.cycle.hour = 19.6; g.cycle.speed = 0.1; });
await page.waitForTimeout(1500);
await ev(() => window.emberwatch.persist());
console.log("save before defeat:", JSON.stringify(await saved()));
await ev(() => { window.emberwatch.survival.castleHp = 6; });
let defeated = false;
for (let i = 0; i < 60 && !defeated; i++) {
  // drag demons to the keep so the test does not wait on their march
  await ev(() => { const g = window.emberwatch; g.enemies.list.filter(e=>!e.dead&&e.state==="march").forEach(e => { e.x = 1600 + (e.x<1600?-30:30); }); });
  await page.waitForTimeout(1000);
  defeated = await ev(() => window.emberwatch.survival.defeated);
}
console.log("defeated:", defeated);
await page.waitForTimeout(1200); await shot(page, "20-castle-collapsing");
await page.waitForTimeout(2500); await shot(page, "21-kingdom-defeat-summary");
console.log("summary overlay buttons:", await page.locator(".defeat-overlay button").allTextContents());
console.log("cycle frozen? hour", await ev(() => window.emberwatch.cycle.hour.toFixed(2)));
await page.waitForTimeout(2000);
console.log("hour 2s later", await ev(() => window.emberwatch.cycle.hour.toFixed(2)));
await ev(() => window.emberwatch.persist()); // must be ignored
await ev(() => window.emberwatch.saveNow());
console.log("save after defeat (must be unchanged):", JSON.stringify(await saved()));
// Reload latest save
await Promise.all([page.waitForNavigation(), page.getByRole("button", { name: "Reload latest save" }).click()]);
await page.waitForTimeout(1500);
console.log("after reload: menu?", await page.locator(".menu-overlay").count(), "state:", JSON.stringify(await ev(() => { const g = window.emberwatch ?? null; return g ? { hp: g.survival.castleHp, def: g.survival.defeated, diff: g.survival.difficulty, day: g.enemies.day } : "no hook (hash cleared?)"; })));
console.log("errors", errors);
await browser.close();
