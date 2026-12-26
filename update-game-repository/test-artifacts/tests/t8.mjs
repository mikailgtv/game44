import { chromium } from "playwright-core";
import { EXE, URL_ } from "./lib.mjs";
const browser = await chromium.launch({ executablePath: EXE, args: ["--no-sandbox"] });
async function withSave(raw, hash = "#test") {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await ctx.newPage(); const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  if (raw !== null) await page.addInitScript((r) => { if (!localStorage.getItem("emberwatch:profile")) localStorage.setItem("emberwatch:profile", r); }, raw);
  await page.goto(URL_ + hash); await page.waitForTimeout(1000);
  return { ctx, page, errors, ev: (f, a) => page.evaluate(f, a) };
}
const probe = () => { const g = window.emberwatch; return { level: g.kingdom.level, coins: g.kingdom.coins, wood: g.resources.wood, day: g.enemies.day, hp: g.knight.stats.hp, sword: g.knight.stats.sword, castle: Math.round(g.survival.castleHp) + "/" + g.survival.castleMax, diff: g.survival.difficulty, ms: g.survival.milestones.size }; };
// v1
let t = await withSave(JSON.stringify({ version: 1, settings: { zoom: 0 }, kingdom: { level: 2, coins: 33, collected: [] } }));
console.log("v1 save ->", JSON.stringify(await t.ev(probe)), "errors", t.errors); await t.ctx.close();
// v2 (Phase 04.2 shape, no survival block, mid-game)
const v2 = { version: 2, settings: { zoom: 0, volume: 0.4, muted: false, follow: true }, kingdom: { level: 2, coins: 77, collected: [] },
  resources: { wood: 31, stone: 22, food: 15 }, buildings: [], villagers: [], player: { hp: 80, sword: 2, shield: 1, armor: 1, mastery: 1 },
  world: { day: 6, hour: 10, raidsSurvived: 5, lastRaidDay: 5, commanders: 0 } };
t = await withSave(JSON.stringify(v2));
console.log("v2 save ->", JSON.stringify(await t.ev(probe)), "errors", t.errors);
const wrote = await t.ev(() => { window.emberwatch.saveNow(); return JSON.parse(localStorage.getItem("emberwatch:profile")).version; });
console.log("re-saved as version", wrote); await t.ctx.close();
// v2 saved mid-invasion with a demon list (Phase 04.2 style) 
const v2inv = { ...v2, world: { ...v2.world, day: 6, hour: 21, lastRaidDay: 6, invasion: { riftIds: ["rift_w1"], spawned: 2, defeated: 0, total: 8 }, demons: [{ k: "imp", x: 700, hp: 20, f: 1, s: "west" }, { k: "raider", x: 800, hp: 60, f: 1, s: "west" }] } };
t = await withSave(JSON.stringify(v2inv));
console.log("v2 mid-invasion ->", JSON.stringify(await t.ev(() => { const g = window.emberwatch; return { day: g.enemies.day, demons: g.enemies.list.length, phase: g.enemies.status.phase, castle: Math.round(g.survival.castleHp) }; })), "errors", t.errors); await t.ctx.close();
// corrupt
t = await withSave("{this is not json");
console.log("corrupt save -> menu offers Continue?", await t.page.getByRole("button", { name: "Continue kingdom" }).count(), "defaults:", JSON.stringify(await t.ev(() => { const g = window.emberwatch; return { level: g.kingdom.level, day: g.enemies.day }; })), "errors", t.errors);
await t.ctx.close();
// Impossible values
t = await withSave(JSON.stringify({ ...v2, version: 3, survival: { castleFrac: -4, civilian: 9999, soldier: "x", difficulty: "nightmare", stats: { demons: -5 }, milestones: ["nope", "firstNight"], bossRewards: [3, 3, -1, "z"] } }));
console.log("hostile v3 ->", JSON.stringify(await t.ev(() => { const s = window.emberwatch.survival; return { castle: Math.round(s.castleHp) + "/" + s.castleMax, civ: s.civilian, sol: s.soldier, diff: s.difficulty, ms: [...s.milestones], rewards: s.bossRewards, stats: s.stats }; }))); await t.ctx.close();
// Restart kingdom: backup is created, old save is not deleted
t = await withSave(JSON.stringify(v2), "");
await t.page.getByRole("button", { name: /New kingdom/ }).click(); await t.page.waitForTimeout(1500);
console.log("after New Kingdom keys:", await t.ev(() => Object.keys(localStorage)), "fresh state:", JSON.stringify(await t.page.evaluate(() => JSON.parse(localStorage.getItem("emberwatch:profile")).kingdom ?? "no kingdom block (fresh)")));
const backupOk = await t.ev(() => { const k = Object.keys(localStorage).find(k => k.includes("backup")); return k ? JSON.parse(localStorage.getItem(k)).kingdom.coins : null; });
console.log("backup holds old coins:", backupOk, "errors", t.errors); await t.ctx.close();
await browser.close();
