import { chromium } from "playwright-core";
import { EXE, URL_, OUT } from "./lib.mjs";
const browser = await chromium.launch({ executablePath: EXE, args: ["--no-sandbox"] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, hasTouch: true });
const page = await ctx.newPage(); const errors = [];
page.on("pageerror", e => errors.push(e.message)); page.on("console", m => m.type() === "error" && errors.push(m.text()));
await page.goto(URL_ + "#test"); await page.waitForTimeout(800);
const ev = (f, a) => page.evaluate(f, a);
// mouse + touch walking
const x0 = await ev(() => window.emberwatch.knight.x);
await page.mouse.click(900, 520); await page.waitForTimeout(1500);
const x1 = await ev(() => window.emberwatch.knight.x);
await page.touchscreen.tap(250, 520); await page.waitForTimeout(2500);
const x2 = await ev(() => window.emberwatch.knight.x);
console.log("mouse click moved knight:", Math.round(x0), "->", Math.round(x1), "| touch tap moved:", Math.round(x1), "->", Math.round(x2));
// keyboard: pause / mute / help / upgrade
await page.keyboard.press("p"); const paused = await ev(() => window.emberwatch.cycle.paused); await page.keyboard.press("p");
await page.keyboard.press("m"); const muted = await ev(() => window.emberwatch.audio.muted); await page.keyboard.press("m");
await page.keyboard.press("h"); await page.waitForTimeout(300);
console.log("keys: P pauses", paused, "| M mutes", muted, "| H opens help", await page.locator(".guide-menu").count());
await page.screenshot({ path: OUT + "40-help-settings-panel.png" });
await page.getByRole("button", { name: "Infernal difficulty" }).click();
await page.getByRole("button", { name: "Toggle screen shake" }).click();
await page.getByRole("button", { name: "Save game now" }).click();
console.log("settings:", JSON.stringify(await ev(() => ({ diff: window.emberwatch.survival.difficulty, engine: window.emberwatch.enemies.difficultySetting, shake: window.emberwatch.survival.shake, saved: JSON.parse(localStorage.getItem("emberwatch:profile")).survival.difficulty }))));
await page.keyboard.press("Escape");
// First night survived (natural flow): day 1, kill everything, then dawn
await ev(() => { const g = window.emberwatch; g.enemies.day = 1; g.enemies.forcedSiege = null; g.cycle.hour = 19.6; g.cycle.speed = 0.1; });
const notes = new Set();
for (let i = 0; i < 90; i++) {
  await page.waitForTimeout(700);
  const r = await ev(() => { const g = window.emberwatch; for (const e of g.enemies.list) if (!e.dead && e.state !== "emerge") g.enemies.damageEnemy(e, 9999, 1, true, 0); return { phase: g.enemies.status.phase, n: g.notice }; });
  if (r.n) notes.add(r.n);
  if (r.phase === "victory") break;
}
await ev(() => { window.emberwatch.cycle.hour = 4.7; }); await page.waitForTimeout(4500);
const end = await ev(() => { const g = window.emberwatch; return { day: g.enemies.day, nights: g.enemies.raidsSurvived, ms: [...g.survival.milestones], demons: g.survival.stats.demons, coins: g.kingdom.coins, n: g.notice }; });
if (end.n) notes.add(end.n);
console.log("notices:", [...notes]); console.log("after dawn:", JSON.stringify(end));
console.log("errors", errors);
await browser.close();
