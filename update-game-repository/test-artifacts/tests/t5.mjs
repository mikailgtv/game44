import { open, shot } from "./lib.mjs";
const { browser, page, errors } = await open("#test");
const ev = (f, a) => page.evaluate(f, a);
await ev(() => { const g = window.emberwatch; g.enemies.day = 3; g.enemies.forcedSiege = "swarm"; g.cycle.hour = 19.6; g.cycle.speed = 0.1; });
// wait for a demon, then bring it to the knight
let target = null;
for (let i = 0; i < 40 && !target; i++) { await page.waitForTimeout(1000);
  target = await ev(() => { const e = window.emberwatch.enemies.list.find(e => !e.dead && e.state === "march"); return e ? e.id : null; }); }
console.log("target id", target);
const place = () => ev((id) => { const g = window.emberwatch; const e = g.enemies.list.find(x => x.id === id); if (!e || e.dead) return null; g.knight.controller.x = e.x - 28; g.knight.controller.facing = 1; g.knight.controller.target = null; e.aggroTimer = 5; return { hp: e.hp, dx: Math.round(e.x - g.knight.x) }; }, target);
const combat = () => ev(() => { const c = window.emberwatch.knight.combat; return { action: c.action, combo: c.comboStep, stamina: Math.round(c.stamina) }; });
console.log("before", await place());
const res = [];
for (let i = 0; i < 3; i++) { await place(); await page.keyboard.press("e"); await page.waitForTimeout(120); res.push(await combat()); await page.waitForTimeout(350); }
console.log("light combo steps:", JSON.stringify(res));
await shot(page, "10-knight-sword-combo");
console.log("enemy after combo", await place());
await page.waitForTimeout(600);
const st0 = await combat();
await place(); await page.keyboard.press("x"); await page.waitForTimeout(150); const heavy = await combat();
console.log("heavy:", JSON.stringify({ before: st0, during: heavy }));
await page.waitForTimeout(900);
const s1 = await combat(); await page.keyboard.press("c"); await page.waitForTimeout(100);
const dodge = await ev(() => ({ inv: window.emberwatch.knight.stats.invuln, x: window.emberwatch.knight.x, act: window.emberwatch.knight.combat.action }));
console.log("dodge:", JSON.stringify({ stamBefore: s1, dodge }));
await page.waitForTimeout(800);
await page.keyboard.down("q"); await page.waitForTimeout(300);
console.log("guarding:", await ev(() => window.emberwatch.knight.guarding)); await page.keyboard.up("q");
await page.waitForTimeout(500);
await place(); await page.keyboard.press("r"); await page.waitForTimeout(250); await shot(page, "11-royal-strike");
const roy = await ev(() => { const g = window.emberwatch; return { cd: g.knight.combat.cooldown, act: g.knight.combat.action, shake: g.enemies.rifts.shake }; });
console.log("royal:", JSON.stringify(roy));
await page.waitForTimeout(2500);
console.log("final", JSON.stringify(await ev(() => { const g = window.emberwatch; return { demons: g.survival.stats.demons, soldier: Math.round(g.survival.soldier), coins: g.kingdom.coins }; })));
console.log("errors", errors);
await browser.close();
