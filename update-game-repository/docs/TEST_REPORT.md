# Test report - Phase 04.3 integration pass

Environment: headless Chromium (chrome-headless-shell 1260, software rendering, no GPU, audio muted), Linux sandbox,
standalone `dist/index.html` opened via `file://`. Scripts: `test-artifacts/tests/*.mjs`. Screenshots: `test-artifacts/screens/`.
**Test hooks used** (so scenarios do not need real-time waiting): the page opened with `#test` exposes `window.emberwatch`;
tests set the in-game hour/day, `enemies.forcedSiege`, boss HP, castle HP, and teleport demons/knight. These shortcuts are noted per test.

## PASSED (executed, result observed)
| Area | What was run | Result |
|---|---|---|
| Build | `npm run build` | OK, single-file `dist/index.html` (~490 kB) |
| Offline standalone | load via `file://`, recorded network requests | only the HTML file itself was requested |
| Console errors | all scripts below | 0 page errors / console errors in every run |
| Title menu | load without `#test`, click Begin | menu shows, closes, game runs |
| Daytime / sunset / night visuals | hour forced to 12 / 17.7 / 18.9 / 19.6 | dormant rifts, cracking, glowing lava fissures, red water reflections seen |
| Demon roster | night 8 commander siege | imp, raider, brute, stalker, warlock, commander all observed emerging |
| Siege selection announcements | forced scout / swarm / heavy / twoFront / commander / abyssal | siege name + direction banners shown; two-front opened west and east gates |
| Knight combat | keyboard E,E,E / X / C / hold Q / R | combo steps 1->2 advance, heavy costs 21 stamina, dodge gives invulnerability (0.12 s window sampled), guard active, Royal Strike starts 6 s cooldown, kill awards bounty |
| Boss | forced abyssal night 12 | Overlord emerged from the ancient rift; boss bar shows; phase 2 at 60 % HP and phase 3 at 25 % (HP set by test); defeat pays reward |
| Boss reward persistence | defeat -> save -> page reload -> replay defeat event | 570 coins / 1 ember / night 12 recorded; replay after reload paid nothing |
| Castle integrity + defeat | castle HP lowered, demons moved to keep | defeat triggers, 2.6 s collapse, summary with 3 buttons, simulation frozen |
| Save safety on defeat | `persist()` + Save now while defeated | stored profile unchanged (`castleFrac` 1, day 8) |
| Reload latest save | click Reload Save | game resumes (castle 250, not defeated, difficulty retained) |
| New Kingdom | click New Kingdom with an existing save | `profile-backup-<time>` holds the old save (77 coins), fresh profile written |
| Save migration | v1, v2, v2 mid-invasion, corrupt JSON, hostile v3 values | all load; levels/coins/resources/knight kept; corrupt -> defaults; hostile values clamped |
| Save during / load during invasion | v2 save containing 2 demons | 2 demons restored, phase `defend`, no duplicates |
| Walls / breach / archers | built walls + archer towers + guard post, 3 archers + 2 guards; wall HP lowered, demons moved to it | wall destroyed, "DEFENSIVE BREACH" banner, morale dropped (civ 70->60, soldier 70->62) |
| Dawn recovery | cleared night, hour set to 4.85 | day advanced, castle repaired 40 % -> 75 %, notice + dawn income |
| Milestone / night survival | natural night 1 (3 imps killed by test) | "THE KINGDOM HAS SURVIVED", "FIRST NIGHT SURVIVED", day 2 |
| Settings panel | difficulty, shake, save-now clicks | difficulty reaches the invasion director and is saved |
| Keyboard | P, M, H | pause, mute, help panel work |
| Mouse / touch | click and `touchscreen.tap` on ground | knight walks toward both |
| Bug found and fixed | early wave cleared fast | previously the night ended as "won" after wave 1 (1 of 3 demons); now requires the siege wave |

## Performance (software rendering, so conservative)
* Page frame rate in the invasion at 1280x720 and 1920x1080: 60.0 fps (vsync-bound), p95 16.8 ms, worst 16.8 ms (15 s each).
* Render cost measured directly: **4.9 ms / frame at 720p, 5.4 ms at 1080p** (night 12, boss, 12 demons); enemy update 0.07 ms.
* 170 s soak at 6x time speed through night 9 -> 10: 10 195 frames, avg 16.67 ms, worst 33 ms, JS heap flat (15.4 MB), peak 15 demons, 34 sparks, 6 smoke, 7 popups (all capped), 0 errors.
* Real GPU laptops were **not** available; numbers are from a software renderer.

## FAILED / found problems
* Royal Strike damage did not register within 260 ms of pressing R in the screenshot script (wind-up animation); not investigated further.
* The "Upgrade" pin and toast banners can overlap on small viewports (cosmetic).

## NOT TESTED
Audio output (no audio device; cues are triggered but never heard), perfect-guard stagger result, boss attack telegraphs and recovery windows
in real combat (phases forced by setting HP), ground-smash shockwaves, unique per-demon animation sets, hit-stop feel, extended 1h+ play,
real touch gestures on a phone (only a synthetic tap), Electron app launch (files are included, the app was not started), mobile layouts,
three-front/low-RAM devices, civilian evacuation visuals in detail, repair-after-combat worker behaviour.
