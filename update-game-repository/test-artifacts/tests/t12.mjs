import { open } from "./lib.mjs";
const { browser, page, errors } = await open("#test");
const ev = (f, a) => page.evaluate(f, a);
await ev(() => { const g = window.emberwatch; g.enemies.day = 1; g.cycle.hour = 19.6; g.cycle.speed = 0.1; });
const notes = []; let kills = 0, phase = "";
for (let i = 0; i < 150 && phase !== "victory"; i++) {
  await page.waitForTimeout(700);
  const r = await ev(() => { const g = window.emberwatch; for (const e of g.enemies.list) if (!e.dead && e.state !== "emerge") g.enemies.damageEnemy(e, 9999, 1, true, 0); return { phase: g.enemies.status.phase, n: g.notice, d: g.survival.stats.demons, st: g.enemies.status.stage }; });
  phase = r.phase; kills = r.d; if (r.n && notes[notes.length - 1] !== r.n) notes.push(r.n);
}
console.log("phase", phase, "demons defeated before victory:", kills, "(budget 3 on night 1)");
await ev(() => { const g = window.emberwatch; g.cycle.hour = 4.8; g.cycle.speed = 2; });
for (let i = 0; i < 12; i++) { await page.waitForTimeout(700); const n = await ev(() => window.emberwatch.notice); if (n && notes[notes.length - 1] !== n) notes.push(n); }
console.log("notices:", notes);
console.log(JSON.stringify(await ev(() => { const g = window.emberwatch; return { day: g.enemies.day, nights: g.enemies.raidsSurvived, ms: [...g.survival.milestones], castle: Math.round(g.survival.castleHp), coins: g.kingdom.coins }; })));
console.log("errors", errors); await browser.close();
