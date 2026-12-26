# Save format and migration

* Slot `emberwatch:profile` (browser `localStorage`) or `<userData>/saves/profile.json` (Electron).
* **Version 3** (this phase) adds a `survival` block: castle integrity fraction, civilian / soldier morale,
  difficulty, screen-shake, lifetime statistics, milestones, and `bossRewards` (the nights whose boss reward was paid).
  The knight save gains an optional `cores` (Overlord's Embers, capped at 3).
* **Version 1** (Phases 01-03) and **Version 2** (Phases 04-04.2) load unchanged; missing blocks take safe defaults
  and the next save is written as version 3. Nothing from v1/v2 is dropped.
* Every loaded number is validated and clamped (negative / NaN / unknown difficulty / duplicate or invalid
  boss-reward days / unknown milestones are ignored). A destroyed castle never loads at less than 25 % integrity.
* Corrupt JSON is ignored (the game starts a new kingdom; the broken file is not rewritten until the first real change).
* Saving only starts after the stored profile has been read (so early actions cannot overwrite it), and never
  happens while the kingdom is defeated. Autosave runs every 20 s of unpaused play and on every important change;
  **Save now** is in the controls panel.
* **New Kingdom / Restart** first copies the profile to `profile-backup-<timestamp>`, then writes a fresh profile.
  Saves are never deleted automatically.
