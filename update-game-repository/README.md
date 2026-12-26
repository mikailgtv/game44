# Emberwatch - Phase 04.3: The Age of Darkness

Pixel-art kingdom defence game (React + Canvas + TypeScript, Vite, Tailwind). Source imported from
`github.com/mikailgtv/kingdome-ba-resocde-` (Emberwatch phase 043 source) and extended.

```
npm install
npm run dev      # development
npm run build    # single-file offline build -> dist/index.html
```
`release/emberwatch-standalone.html` is the built game: open it directly, no server and no network needed.
Electron shell sources are in `desktop/` (`main.cjs`, `preload.cjs`, file-backed saves). It was **not launched** in this pass.

* Controls: `docs/CONTROLS.md`
* Systems: `docs/SYSTEMS.md`
* Saves: `docs/SAVE_MIGRATION.md`
* Test + performance report: `docs/TEST_REPORT.md`; scripts in `test-artifacts/tests`, screenshots in `test-artifacts/screens`.

## What this pass added
Castle integrity and a kingdom-defeat screen, civilian/soldier morale, once-only Overlord reward (+ Ember Core), milestones,
difficulty selection, title menu, save v3 with migration and backups, autosave, boss/castle/threat HUD, siege and direction
announcements, hit-stop, screen-shake toggle, a victory-condition bug fix, plus an honest test report.

## Known limitations (not implemented in this pass)
* New buildings (Barracks, Archery Range, Blacksmith, Infirmary, Watchtower, Royal Workshop) - not added; existing Workshop, Archer Tower, Guard Post, Wall remain.
* Three wall types and six visible wall damage states, defender group assignments and defensive orders - not added.
* Equipment keeps the existing four tiers per slot (names differ from the brief); no new swords/shields/armour art.
* Rift, demon and boss art, rift lifecycle, army director and siege selection are the imported source's; they were observed in play but not redesigned.
* No new audio was authored; no installer / deployment was produced.
* Test hooks (`#test`, `forcedSiege`) exist for automation.
