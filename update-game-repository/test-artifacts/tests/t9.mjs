import { chromium } from "playwright-core";
import { EXE, URL_ } from "./lib.mjs";
const browser = await chromium.launch({ executablePath: EXE, args: ["--no-sandbox"] });
async function run(w, h, seconds, speed, label) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage(); const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto(URL_ + "#test"); await page.waitForTimeout(800);
  await page.evaluate(([speed]) => { const g = window.emberwatch; g.enemies.day = 9; g.enemies.forcedSiege = "twoFront"; g.cycle.hour = 19.6; g.cycle.speed = speed; window.__f = []; let last = performance.now(); const tick = (n) => { window.__f.push(n - last); last = n; requestAnimationFrame(tick); }; requestAnimationFrame(tick); window.__max = { enemies: 0, sparks: 0, smoke: 0, popups: 0 }; setInterval(() => { const e = window.emberwatch.enemies; const m = window.__max; m.enemies = Math.max(m.enemies, e.list.length); m.sparks = Math.max(m.sparks, e.sparks.length); m.smoke = Math.max(m.smoke, e.smoke.length); m.popups = Math.max(m.popups, e.popups.length); const g = window.emberwatch; g.survival.castleHp = g.survival.castleMax; g.knight.stats.hp = g.knight.stats.maxHp; }, 500); }, [speed]);
  const heap0 = await page.evaluate(() => performance.memory?.usedJSHeapSize ?? 0);
  await page.waitForTimeout(seconds * 1000);
  const r = await page.evaluate(() => { const f = window.__f.slice(10); f.sort((a, b) => a - b); const avg = f.reduce((a, b) => a + b, 0) / f.length; const g = window.emberwatch; return { frames: f.length, avgMs: +avg.toFixed(2), fps: +(1000 / avg).toFixed(1), p95: +f[Math.floor(f.length * 0.95)].toFixed(1), worst: +f[f.length - 1].toFixed(1), max: window.__max, heapMB: +((performance.memory?.usedJSHeapSize ?? 0) / 1048576).toFixed(1), day: g.enemies.day, hour: +g.cycle.hour.toFixed(1), alive: g.enemies.list.filter(e => !e.dead).length, listLen: g.enemies.list.length }; });
  console.log(label, w + "x" + h, JSON.stringify(r), "heap0MB", +(heap0 / 1048576).toFixed(1), "errors", errors);
  await ctx.close();
}
await run(1280, 720, 15, 0.1, "perf-invasion");
await run(1920, 1080, 15, 0.1, "perf-invasion");
await run(1280, 720, 170, 6, "soak(6x time, several nights)");
await browser.close();
