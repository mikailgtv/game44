import { open, shot } from "./lib.mjs";
const { browser, page, errors } = await open("#test");
const ev = (f, a) => page.evaluate(f, a);
const look = (x) => ev((x) => { const g = window.emberwatch; if (g.follow) g.toggleFollow(); g.camera.jumpTo(x); }, x);
await ev(() => { const g = window.emberwatch; const C = 1600;
  for (const [id, kind] of [["wall_w","wall"],["tower_w","archerTower"],["wall_e","wall"],["tower_e","archerTower"],["guard_e","guardPost"]]) { g.buildings.build(id, kind, () => true); const b = g.buildings.atSite(id); b.progress = 1; b.hp = b.maxHp; }
  g.resources.addCoins(400); g.resources.deposit("food", 40); g.resources.deposit("wood", 60); g.resources.deposit("stone", 60);
  for (let i = 0; i < 3; i++) g.recruit("archer"); for (let i = 0; i < 2; i++) g.recruit("guard");
  g.enemies.day = 9; g.enemies.forcedSiege = "twoFront"; g.cycle.hour = 19.6; g.cycle.speed = 0.1; });
console.log("buildings:", await ev(() => window.emberwatch.buildings.operational().map(b => b.kind).join(",")), "pop", await ev(() => window.emberwatch.villagers.count()));
await page.waitForTimeout(9000);
await look(1600 - 760); await ev(() => { window.emberwatch.knight.controller.x = 1600 - 700; });
let breach = false, shots = 0;
await ev(() => { const g = window.emberwatch; const w = g.buildings.atSite("wall_w"); w.hp = Math.round(w.maxHp * 0.12); });
for (let i = 0; i < 70; i++) {
  await ev(() => { const g = window.emberwatch; g.survival.castleHp = g.survival.castleMax;
    // march the western pack to the western wall so the test does not wait on the walk
    g.enemies.list.filter(e => !e.dead && e.state === "march" && e.side === "west").slice(0, 4).forEach((e, k) => { if (e.x < 1600 - 800) e.x = 1600 - 860 - k * 28; }); });
  await page.waitForTimeout(800);
  const r = await ev(() => { const g = window.emberwatch; const w = g.buildings.atSite("wall_w"); return { ruined: w.ruined, hp: Math.round(w.hp), n: g.notice, archers: g.villagers.count("archer") }; });
  if (i % 5 === 0 && shots < 2) { await shot(page, "50-archers-defending-wall-" + shots++); }
  if (r.ruined && !breach) { breach = true; await shot(page, "51-wall-breach"); console.log("wall destroyed, notice:", r.n); break; }
}
console.log("breach happened:", breach);
await page.waitForTimeout(1500); await shot(page, "52-wall-breach-after");
console.log("notices/morale after breach:", await ev(() => { const g = window.emberwatch; return { civ: Math.round(g.survival.civilian), sol: Math.round(g.survival.soldier), breachedTonight: g.enemies.breachedTonight }; }));
// two-front view
await look(1600); await ev(() => { const g = window.emberwatch; g.camera.jumpTo(1600); });
console.log("gates:", await ev(() => window.emberwatch.enemies.rifts.activeGates().map(x => x.id).join(",")));
// Clear everything then dawn recovery
await ev(() => { const g = window.emberwatch; for (const e of g.enemies.list) if (!e.dead) g.enemies.damageEnemy(e, 99999, 1, true, 0); });
await ev(() => { const g = window.emberwatch; g.survival.castleHp = Math.round(g.survival.castleMax * 0.4); g.cycle.hour = 4.85; g.cycle.speed = 1.5; });
await look(1600 - 500);
await page.waitForTimeout(9000); await shot(page, "53-dawn-recovery");
console.log("dawn:", await ev(() => { const g = window.emberwatch; return { hour: g.cycle.hour.toFixed(1), castle: Math.round(g.survival.castleHp) + "/" + g.survival.castleMax, day: g.enemies.day, wallRuined: g.buildings.atSite("wall_w").ruined, wallHp: Math.round(g.buildings.atSite("wall_w").hp) }; }));
console.log("errors", errors); await browser.close();
