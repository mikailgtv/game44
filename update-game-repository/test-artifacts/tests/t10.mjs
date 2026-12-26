import { chromium } from "playwright-core";
import { EXE, URL_ } from "./lib.mjs";
const browser = await chromium.launch({ executablePath: EXE, args: ["--no-sandbox"] });
for (const [w, h] of [[1280, 720], [1920, 1080]]) {
  const page = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
  await page.goto(URL_ + "#test"); await page.waitForTimeout(800);
  await page.evaluate(() => { const g = window.emberwatch; g.enemies.day = 12; g.enemies.forcedSiege = "abyssal"; g.cycle.hour = 19.6; g.cycle.speed = 0.1; });
  await page.waitForTimeout(25000);
  const r = await page.evaluate(() => { const g = window.emberwatch; g.survival.castleHp = g.survival.castleMax; const n = 300; const t = performance.now(); for (let i = 0; i < n; i++) g.draw(); const d = (performance.now() - t) / n; const t2 = performance.now(); for (let i = 0; i < n; i++) g.enemies.update(1 / 60, g.cycle.hour, 1, g.knight.x, false, g.buildings, g.villagers); const u = (performance.now() - t2) / n; return { drawMsPerFrame: +d.toFixed(2), enemyUpdateMs: +u.toFixed(3), alive: g.enemies.list.filter(e => !e.dead).length }; });
  console.log(w + "x" + h, JSON.stringify(r));
}
await browser.close();
