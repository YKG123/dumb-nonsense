'use strict';
// ============================================================ LW.MODS — monster affixes for magic (1 mod) and rare (2-3 mods) enemies.
// Applied by LW.AI.applyMods(e) at spawn. Stat fields are multipliers on the enemy instance; `fx` names a behaviour the AI implements.
// Rarity already multiplies life (magic x2.4, rare x6) so mods stay modest: threat should come from behaviour, not raw numbers.
//   hp / dmg / sp      multipliers on e.mhp(+hp) / e.dmg / e.sp
//   res                added to every resistance (%)
//   size               drawn (and hit-radius) scale
//   elem               overrides the enemy's damage element
//   fx                 'deathBlast'  telegraphed explosion on death   {r, mult, delay}
//                      'deathSpawn'  spawns n normal copies (no loot/xp chain: minion=true)   {n}
//                      'pulse'       every cd s a ring of n slow projectiles   {cd, n, speed, mult}
//                      'trail'       leaves damaging pools while moving   {every, r, dur, mult}
//                      'aura'        allies within r get sp/dmg multiplier   {r, sp, dmg}
//                      'regen'       regenerates pct of max life per second (stops for 3 s after being hit)   {pct}
//                      'lifesteal'   heals pct of max life when it hits the player   {pct}
//                      'blink'       teleports next to the player every cd s   {cd}
//   col                tint used for the ground ring / name
//   minLvl             first zone level it can appear at; w = weight
LW.MODS = {
  swift:     { w: 10, sp: 1.35, col: '#f8ec70' },
  hulking:   { w: 10, hp: 1.5, sp: 0.9, size: 1.25, col: '#d8d0c0' },
  savage:    { w: 8,  dmg: 1.3, col: '#ff6050' },
  warded:    { w: 6,  res: 35, col: '#7fb8f0', minLvl: 6 },
  volatile:  { w: 8,  fx: 'deathBlast', r: 1.8, mult: 1.6, delay: .9, elem: 'fire', col: '#ff8a40', minLvl: 3 },
  brood:     { w: 6,  fx: 'deathSpawn', n: 2, col: '#b8e078', minLvl: 5 },
  stormcall: { w: 6,  fx: 'pulse', cd: 4, n: 8, speed: 3.5, mult: .6, elem: 'light', col: '#f8ec70', minLvl: 8 },
  frostbound:{ w: 6,  fx: 'pulse', cd: 5, n: 6, speed: 3, mult: .7, elem: 'cold', col: '#8fd8f8', minLvl: 11 },
  blighted:  { w: 6,  fx: 'trail', every: .8, r: .9, dur: 3, mult: .4, elem: 'shadow', col: '#b88ae8', minLvl: 13 },
  cinder:    { w: 6,  fx: 'trail', every: .8, r: .9, dur: 3, mult: .4, elem: 'fire', col: '#ff8a40', minLvl: 21 },
  warchief:  { w: 5,  fx: 'aura', r: 5, sp: 1.2, dmg: 1.15, col: '#f08a38', minLvl: 10 },
  undying:   { w: 5,  fx: 'regen', pct: 3, col: '#80f060', minLvl: 16 },
  leeching:  { w: 5,  fx: 'lifesteal', pct: 8, col: '#c82838', minLvl: 8 },
  stalker:   { w: 4,  fx: 'blink', cd: 5, col: '#9a6ad8', minLvl: 24 },
};
