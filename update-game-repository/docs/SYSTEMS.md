# Gameplay systems (Phase 04.3)

## Added / wired in this pass
* **Castle integrity** - scales with castle level (`180 + 70 x level`). Demons must reach the keep (walls/structures first).
  Warnings at 75/50/25 %. Slow repair when no invasion is active, 30 % repair at dawn (more on Story, less on Infernal).
* **Kingdom defeat** - slow-motion collapse (2.6 s), then a summary (nights survived, demons defeated, coins collected,
  buildings built, commanders faced, boss victories, milestones) with *Reload Save*, *Restart* (backs up), *Main Menu*.
* **Morale** - civilian and soldier values (0-100). Events: breach, commander slain, boss arrives / slain, night won, kills
  and castle hits. Soldier morale scales guard damage 0.85x-1.15x and below 25 % makes guards skip 30 % of swings.
  Civilian morale scales dawn income 0.9x-1.1x and castle repair speed; hunger lowers its resting level.
* **Boss reward** - The Abyssal Overlord pays 350 coins + 40 wood + 40 stone + one *Overlord Ember* (+14 max HP, -0.25 s Royal Strike
  cooldown, max 3) once per night; the paid night is saved, so loading or re-killing cannot repeat it.
* **Milestones** - First Night, First Wall Defended (night won with a standing wall and no breach), First Commander,
  First Boss, Seven Nights, Castle Fully Built. Announced once, saved.
* **Difficulty** - Story / Kingdom / Infernal feed the existing budget, damage and recovery dials (chosen in the menu or controls panel).
* **HUD** - castle bar, morale, threat level, siege doctrine name, boss bar with phase thresholds (65 % / 30 %), staged warnings
  ("RIFT AWAKENING - SWARM ASSAULT", "DEMONS APPROACH FROM THE EAST", "DEFENSIVE BREACH", ...), queued so none is lost.
* **Combat feel** - brief hit-stop on the knight's blows, extra shake on Royal Strike, shake can be disabled.
* **Bug fix** - an invasion was declared won as soon as the *first* wave was cleared, skipping the rest of the night's budget.
  Victory now requires the final siege wave (and the boss, on abyssal nights) to have surfaced.

## Already present in the imported Phase 04.2/04.3 source (not rewritten here)
Rift tiers and lifecycle, six demon types plus the Overlord, squads/army director, siege-type selection (weighted), three-stage nights,
three-hit combo, heavy attack, dodge, guard/perfect guard, stamina, Royal Strike, four-tier equipment, walls, archer towers,
guard posts, day/night lighting and procedural audio.
