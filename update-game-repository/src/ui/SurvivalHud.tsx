import type { Difficulty } from "../game/enemies/EnemyConfig";
import { DIFFICULTY, SIEGE_LABEL } from "../game/enemies/EnemyConfig";
import { MILESTONES } from "../game/survival/Survival";
import type { HudProps } from "./Hud";
import { GOLD, Icon, PixelButton, Type } from "./pixels";

const pct = (v: number, max: number) => Math.max(0, Math.min(100, (v / Math.max(1, max)) * 100));

/** Threat level read from remaining demons, siege type and the castle's condition. */
function threat(state: HudProps["state"]): { label: string; colour: string } {
  const r = state.raid;
  if (r.boss) return { label: "Extreme", colour: "#ff5a3a" };
  const hot = r.remaining + (r.siegeType === "heavy" || r.siegeType === "commander" || r.siegeType === "abyssal" ? 6 : 0);
  if (hot >= 14) return { label: "Severe", colour: "#ff7659" };
  if (hot >= 7) return { label: "High", colour: "#ffb04a" };
  return { label: "Low", colour: "#a6e06a" };
}

/** Castle integrity and morale. Shows during danger, or whenever the keep is damaged. */
export function KingdomStatus({ state }: HudProps) {
  const s = state.survival;
  const danger = state.raid.phase !== "calm";
  if (!danger && s.castleHp >= s.castleMax) return null;
  const frac = pct(s.castleHp, s.castleMax);
  const t = threat(state);
  return (
    <div className="plaque kingdom-status" role="status" aria-label={`Castle integrity ${s.castleHp} of ${s.castleMax}`}>
      <Icon name="castle" scale={2} />
      <span className="hp-track wide">
        <span className={`hp-fill castle ${frac < 30 ? "low" : ""}`} style={{ width: `${frac}%` }} />
      </span>
      <Type colour={frac < 30 ? "#ff8b78" : GOLD}>{`${s.castleHp}/${s.castleMax}`}</Type>
      <span className="status-sep" />
      <Icon name="pop" scale={1} /><Type scale={1}>{`${s.civilian}%`}</Type>
      <Icon name="guard" scale={1} /><Type scale={1}>{`${s.soldier}%`}</Type>
      {danger && <>
        <span className="status-sep" />
        <Type scale={1} colour={t.colour}>{`Threat ${t.label}`}</Type>
      </>}
    </div>
  );
}

/** Abyssal Overlord health bar with its combat phase. */
export function BossBar({ state }: HudProps) {
  const boss = state.raid.boss;
  if (!boss) return null;
  const PHASE = ["", "I The Destroyer", "II The Burning Core", "III The Last Inferno"];
  const frac = pct(boss.hp, boss.maxHp);
  return (
    <div className="plaque boss-bar" role="status" aria-label={`${boss.name} ${boss.hp} of ${boss.maxHp}`}>
      <Type colour="#ff9884">{boss.name}</Type>
      <span className="boss-track">
        <span className="boss-fill" style={{ width: `${frac}%` }} />
        <i style={{ left: "65%" }} /><i style={{ left: "30%" }} />
      </span>
      <Type scale={1} colour={GOLD}>{`Phase ${PHASE[boss.phase] ?? boss.phase}`}</Type>
    </div>
  );
}

/** Siege doctrine label shown in the invasion banner. */
export function siegeLabel(state: HudProps["state"]) {
  const t = state.raid.siegeType;
  return t ? SIEGE_LABEL[t] : "";
}

const LEVELS: Difficulty[] = ["story", "kingdom", "infernal"];
const DIFF_NOTE: Record<Difficulty, string> = {
  story: "Gentler sieges, faster recovery",
  kingdom: "Balanced survival",
  infernal: "Bigger sieges, slower recovery",
};

export function DifficultyPicker({ game, state }: HudProps) {
  return (
    <div className="difficulty" role="group" aria-label="Difficulty">
      {LEVELS.map(d => (
        <PixelButton key={d} label={`${DIFFICULTY[d].label} difficulty`} className="inset-control diff-pick"
          pressed={state.survival.difficulty === d} onClick={() => game()?.setDifficulty(d)}>
          <Type colour={state.survival.difficulty === d ? GOLD : undefined}>{DIFFICULTY[d].label}</Type>
        </PixelButton>
      ))}
      <Type scale={1}>{DIFF_NOTE[state.survival.difficulty]}</Type>
    </div>
  );
}

/** Extra rows for the controls / settings popover. */
export function SettingsExtras({ game, state }: HudProps) {
  return (
    <div className="guide-note settings-extra">
      <Type colour={GOLD}>Difficulty</Type>
      <DifficultyPicker game={game} state={state} />
      <div className="flex gap-2">
        <PixelButton label="Toggle screen shake" className="inset-control grow" pressed={state.survival.shake}
          onClick={() => game()?.setShake(!state.survival.shake)}>
          <Type>{state.survival.shake ? "Shake on" : "Shake off"}</Type>
        </PixelButton>
        <PixelButton label="Save game now" className="inset-control grow" onClick={() => game()?.saveNow()}>
          <Type>Save now</Type>
        </PixelButton>
      </div>
      <Type scale={1}>{`Milestones ${state.survival.milestones.length}/${MILESTONES.length}`}</Type>
    </div>
  );
}

/** Title screen: continue, begin a new kingdom, choose a difficulty. */
export function MenuOverlay({ game, state }: HudProps) {
  if (!state.menu) return null;
  return (
    <div className="overlay menu-overlay" role="dialog" aria-label="Emberwatch main menu">
      <div className="plaque overlay-card">
        <Type scale={4} colour="#ff9884">Emberwatch</Type>
        <Type colour={GOLD}>The Age of Darkness</Type>
        <Type scale={1}>Hold the kingdom. Close the rifts. Survive until dawn.</Type>
        <DifficultyPicker game={game} state={state} />
        <div className="overlay-actions">
          <PixelButton label={state.hasSave ? "Continue kingdom" : "Begin kingdom"} className="plaque overlay-button ready" onClick={() => game()?.startGame()}>
            <Icon name="play" colour={GOLD} /><Type colour={GOLD}>{state.hasSave ? "Continue" : "Begin"}</Type>
          </PixelButton>
          {state.hasSave && (
            <PixelButton label="New kingdom (old save is backed up)" className="plaque overlay-button" onClick={() => void game()?.newKingdom()}>
              <Icon name="hammer" /><Type>New Kingdom</Type>
            </PixelButton>
          )}
        </div>
        <Type scale={1}>Tap to walk / E sword / X heavy / C dodge / Q guard / R royal strike</Type>
      </div>
    </div>
  );
}

/** Cinematic defeat: the keep burns, then the survival summary appears. */
export function DefeatOverlay({ game, state }: HudProps) {
  const s = state.survival;
  if (!s.defeated) return null;
  const rows: [string, string][] = [
    ["Nights survived", String(s.stats.nights)],
    ["Demons defeated", String(s.stats.demons)],
    ["Coins collected", String(s.stats.coins)],
    ["Buildings constructed", String(s.stats.buildings)],
    ["Commanders faced", String(s.stats.commanders)],
    ["Boss victories", String(s.stats.bosses)],
    ["Milestones", `${s.milestones.length}/${MILESTONES.length}`],
  ];
  return (
    <div className={`overlay defeat-overlay ${s.summaryReady ? "shown" : ""}`} role="dialog" aria-label="The kingdom has fallen">
      {s.summaryReady && (
        <div className="plaque overlay-card">
          <Type scale={3} colour="#ff7659">The Kingdom Has Fallen</Type>
          <Type scale={1}>The castle walls are ash. Your saved kingdom was not touched.</Type>
          <div className="summary">
            {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-6 py-1"><Type>{k}</Type><Type colour={GOLD}>{v}</Type></div>)}
          </div>
          <div className="overlay-actions">
            <PixelButton label="Reload latest save" className="plaque overlay-button ready" onClick={() => game()?.reloadLatest()}>
              <Icon name="follow" colour={GOLD} /><Type colour={GOLD}>Reload Save</Type>
            </PixelButton>
            <PixelButton label="Restart kingdom (old save is backed up)" className="plaque overlay-button" onClick={() => void game()?.newKingdom()}>
              <Icon name="hammer" /><Type>Restart</Type>
            </PixelButton>
            <PixelButton label="Return to main menu" className="plaque overlay-button" onClick={() => game()?.toMenu()}>
              <Icon name="castle" /><Type>Main Menu</Type>
            </PixelButton>
          </div>
        </div>
      )}
    </div>
  );
}
