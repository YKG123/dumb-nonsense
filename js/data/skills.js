'use strict';
// ============================================================ LW.SKILLS — Wren's spells (data only; logic lives in js/skills.js)
// One class, many builds. Slot 0 = primary (held / auto-fired, free, `cast` seconds per cast before cast speed),
// slots 1-5 = mana skills (rebindable keys / mouse buttons). Skills unlock at character level `unlock`.
// DESIGN: spells are gated by MANA and CAST TIME, not cooldowns. Damage skills have cd 0 and a `cast` (seconds the cast lock
// lasts, / cast speed; shared with the primary). Only utility (blink, heal, defensive / self buffs) keeps a short `cd`, so mana
// can't buy permanent invulnerability or healing.
//
// Common fields
//   kind     behaviour archetype (closed vocabulary, below)
//   elem     'fire' (burn) | 'cold' (chill/freeze) | 'light' (shock) | 'shadow' (leech)
//   tags     'proj','area','dot','minion','move','buff','heal'  -> which inc* stats apply (see Bal.skillHit)
//   dmg      multiplier of Bal.spellBase PER HIT (for zone/beam: see the kind). 0 = deals no damage.
//   hits     expected hits per cast against ONE target (only for dps maths / tooltips: Bal.skillDps = hit x hits / cd)
//   cast     seconds of cast lock at 0% cast speed (primaries: per shot).  cd: utility cooldown seconds (0 for damage skills).  mana: x Bal.manaCost (Bal.skillCost)
//   crit     bonus crit chance %.  flatEff: effectiveness of added flat damage (default 1; flat is already scaled by dmg)
//   Always build the hit with  hit = LW.Bal.skillHit(skill, st, ctx)  and pass it to Combat.shoot / aoe / zone / hitEnemy.
//   Player stats that modify params (apply in the implementation, NOT baked in here):
//     projCount -> +count (proj, turret, summon shots)      pierce / chain -> + to params.pierce / params.chain
//     projSpeed -> x speed     st.areaMult -> x every radius (r, range of cone)     st.durMult -> x every `dur`
//     (cooldowns are not scaled)  minionCount -> + params.max (summon)                 ks_echo -> repeat a damage skill after .35 s, once per ks_echo source (no cost; skills cost +50% mana; 'move'-tagged skills exempt from both)
//   Optional params shared by all damaging kinds:
//     snd: LW.snd id to play on cast (default by element)
//     ail:{burn:+%chance, shock:+%chance, freeze:seconds (guaranteed freeze; bosses are only chilled), freezeCh:% + freezeDur:s (chance-based freeze)}
//     proj only: falloff:0..1 = damage lost over the flight (mult goes 1 -> 1-falloff; ailment chances scale with it), gfx.kind 'pulse' = billowing frost cloud   leech:+% of damage as life
//     gfx:{kind:'orb'|'shard'|'bolt', size, c?:[3 colours]}  (default colours = Combat.COL[elem])     kb: knockback impulse
//
// KINDS  (speeds tiles/s, radii/ranges tiles, durations s, angles rad)
//   proj    Fire `count` projectiles from the witch toward the aim point, fanned by `spread` rad between neighbours.
//           Combat.shoot({speed->vx,vy, life, r, pierce, chain, kb, gfx}).  `homing` = max turn rate rad/s toward the nearest
//           enemy within `seek` tiles (use shoot.upd).  `wobble` = random heading jitter amplitude (rad, re-rolled ~12x/s, erratic path).
//           `side` = lateral spawn offset (tiles) alternating left/right per projectile (twin shots).
//   cone    Instant short-range fan from the witch toward the aim: every enemy within `range` tiles and within `half` rad of the
//           aim direction is hit once (Combat.hitEnemy). Draw a flame fan fx; no projectile.
//   nova    Ring burst centred on the witch: Combat.aoe(p.x,p.y,r,hit,{kb}). `pulses` (default 1) repeats it every `gap` s, the
//           centre following the witch. `clearProj`: delete enemy projectiles inside r on each pulse. `shake`/`flash`: camera juice 0..1.
//           `rays`: number of light rays in the legacy ray-burst effect per pulse (`rayDur` s, default .6).
//   blink   Teleport `dist` tiles along the movement direction (aim direction if standing still), stopping at walls
//           (step 0.2 tiles with Combat.moveEnt like the legacy game). `inv` s of invulnerability. If dmg > 0: Combat.aoe of radius
//           `r` at BOTH the departure and arrival points.
//   orbit   For `dur` s, `count` orbs circle the witch at radius `r`, angular speed `spin` rad/s. An orb touching an enemy
//           (distance < `orbR` + e.r) hits it; each enemy can be hit at most once per `tick` s (shared by all orbs). Recast refreshes.
//   target  Telegraphed strike at the aim point (auto-aim: nearest enemy; none: 3 tiles ahead): Combat.telegraph({r, t:delay})
//           then Combat.aoe(x,y,r,hit,{kb}). `count` > 1 drops extra strikes scattered within `scatter` tiles, `gap` s apart.
//   heal    Instantly restore `pct` x max life (x st.healMult); then `regen` x max life more spread over `dur` s. `cleanse`: remove ailments.
//   arc     Instant lightning: hit the enemy nearest the aim point within `range` of the witch, then jump to the nearest
//           un-hit enemy within `jump` tiles, `chain` times (stat chain adds). Each jump deals x`falloff` of the previous. Draw a jagged bolt fx.
//   storm   For `dur` s, every `rate` s a strike lands on a random enemy within `range` of the witch (random point if none):
//           Combat.aoe(x,y,r,hit). `follow`: the storm stays centred on the witch. hits = dur / rate.
//   zone    Lingering ground circle at the aim point (max `range` from the witch): Combat.zone({r, dur, tick, friendly:true, hit}).
//           NOTE: Combat.zone multiplies the hit by `tick`, so `dmg` is damage PER SECOND and hits = dur. `slow`: 0..1 slow on enemies inside.
//   summon  Summon one lantern wisp (permanent, untargetable follower; they persist across zones). Maximum alive = `max` + st.raw.minionCount;
//           casting at the cap re-summons the oldest (and re-rolls its stats). Each wisp hovers near the witch (`leash` tiles) and every
//           `rate` s shoots a `proj`-style bolt (`speed`, `life`, `r`) at the nearest enemy within `range`. `dmg` = one wisp bolt.
//           Wisps use the witch's crit and inc/more stats (tag 'minion') but NOT her cast speed. Wisp dps = n x dmg / rate.
//   beam    Tether to the enemy nearest the aim point within `range`; for `dur` s deal one hit every `tick` s (Combat.hitEnemy,
//           quiet numbers). Retargets to the nearest enemy if the target dies or leaves `range` x 1.3. The witch may move and
//           fire her primary meanwhile (not a channel). hits = dur / tick.
//   buff    Timed self-buff: for `dur` s add `stats` (a normal stat source: re-derive the sheet on start and end).
//           `barrier`: absorb shield = barrier x max life that soaks damage first and expires with the buff. `refillWard`: restore ward to full.
//           `lifeCost`: fraction of CURRENT life paid on cast (cannot kill; this is the price, shown in the tooltip).
//           `onHitChill`: enemies that strike the witch during the buff are chilled.
//   vortex  Each cast adds one stack (up to `max`) of `per` icicles swirling around the witch, each stack lasting its own `dur` s.
//           Every `tick` s, every enemy within `r` (+ e.r) of her takes one hit x the number of live stacks. `spin` rad/s. hits = dur / tick (per stack).
//   proj extras: `focus:[near, far]` = spread between neighbours set by cursor distance (cursor within `focusD[0]` tiles -> near,
//           beyond `focusD[1]` -> far). `burst:{range, half, mult}` = on hitting an enemy the projectile bursts into a forward cone of
//           ice from the impact point (range x areaMult); the cone also hits the struck enemy; cone hit = `mult` x the projectile hit.
//   turret  Place a lantern on the ground at the aim point (max `range` away). It lasts `dur` s and every `rate` s fires a
//           `proj`-style shot (`speed`, `life`, `r`, `pierce`) at the nearest enemy within `seek` tiles. Maximum `max` alive (oldest expires).
//           Untargetable. Light source. hits = dur / rate.
//
// BUDGET (verified by tools/check_build.js): primary = dmg x hits / cast vs 1.0 per 0.34 s. Mana skills keep the damage per cast of
// the old cooldown budget (~0.75 x (2.5 + 0.9 x old cd) std hits) and are priced at ~2.8 std hits per Bal.manaCost unit, so a
// regen-limited rotation (base regen ~0.43 units/s) adds roughly +40-60% to primary dps; spending the pool is the burst.
// cast ~ perCast / 7.4 s (spam dps ~2.5x primary while mana lasts), clamped 0.5..1.2.
(function () {
  const S = LW.SKILLS = {
    // ------------------------------------------------------------------ primaries (slot 0)
    ember: { kind: 'proj', elem: 'fire', tags: ['proj'], primary: true, unlock: 1, dmg: 1.0, cast: 0.34, cd: 0, mana: 0, icon: 'icon_skill_ember',
      params: { speed: 12, life: 1.1, r: 0.3, count: 1, spread: 0.14, pierce: 0, chain: 0, kb: 0.25, gfx: { kind: 'orb', size: 3 } } },
    frost_shard: { kind: 'proj', elem: 'cold', tags: ['proj'], primary: true, unlock: 2, dmg: 0.8, cast: 0.34, cd: 0, mana: 0, icon: 'icon_skill_frost_shard',
      params: { speed: 14, life: 1.0, r: 0.28, count: 1, spread: 0.12, pierce: 2, chain: 0, kb: 0.1, gfx: { kind: 'shard', size: 3 } } },
    spark: { kind: 'proj', elem: 'light', tags: ['proj'], primary: true, unlock: 3, dmg: 0.7, cast: 0.30, cd: 0, mana: 0, crit: 3, icon: 'icon_skill_spark',
      params: { speed: 11, life: 0.9, r: 0.3, count: 1, spread: 0.2, pierce: 0, chain: 2, bounceChain: true, wobble: 0.5, kb: 0.1, gfx: { kind: 'bolt', size: 2 } } },
    // big slow billow of frost: passes through every enemy, its damage (and freeze chance) fades from 100% to 25% over its flight
    freezing_pulse: { kind: 'proj', elem: 'cold', tags: ['proj'], primary: true, unlock: 8, dmg: 1.3, cast: 0.4, cd: 0, mana: 0, icon: 'icon_skill_freezing_pulse',
      params: { speed: 7, life: 1.15, r: 0.6, count: 1, spread: 0.18, pierce: 999, chain: 0, kb: 0.15, falloff: 0.75, ail: { freezeCh: 30, freezeDur: 0.9 }, snd: 'frostpulse', gfx: { kind: 'pulse', size: 6, trail: false } } },
    hex_lance: { kind: 'proj', elem: 'shadow', tags: ['proj'], primary: true, unlock: 4, dmg: 1.5, cast: 0.55, cd: 0, mana: 0, icon: 'icon_skill_hex_lance',
      params: { speed: 10, life: 1.3, r: 0.42, count: 1, spread: 0.12, pierce: 1, chain: 0, kb: 0.5, leech: 2, gfx: { kind: 'shard', size: 4 } } },
    candlebreath: { kind: 'cone', elem: 'fire', tags: ['area'], primary: true, unlock: 14, dmg: 0.85, cast: 0.34, cd: 0, mana: 0, icon: 'icon_skill_candlebreath',
      params: { range: 3.2, half: 0.6, kb: 0.15, ail: { burn: 15 } } },
    moths: { kind: 'proj', elem: 'shadow', tags: ['proj', 'minion'], primary: true, unlock: 20, dmg: 0.37, hits: 2, cast: 0.34, cd: 0, mana: 0, icon: 'icon_skill_moths',
      params: { speed: 8, life: 1.6, r: 0.3, count: 2, spread: 0.5, side: 0.35, homing: 6, seek: 7, pierce: 0, chain: 0, kb: 0.05, gfx: { kind: 'orb', size: 2 } } },

    // ------------------------------------------------------------------ mana skills (slots 1-5)
    radiant_burst: { kind: 'nova', elem: 'fire', tags: ['area'], unlock: 1, dmg: 4.0, cd: 0, cast: 0.75, mana: 2.4, icon: 'icon_skill_radiant_burst',
      params: { r: 3.4, kb: 4.5, clearProj: true, shake: 0.4, flash: 1, rays: 40 } },
    blink: { kind: 'blink', elem: 'cold', tags: ['move'], unlock: 1, dmg: 0, cd: 1.5, mana: 0.4, icon: 'icon_skill_blink',
      params: { dist: 3.4, inv: 0.45 } },
    mend: { kind: 'heal', elem: 'fire', tags: ['heal'], unlock: 2, dmg: 0, cd: 8, mana: 1.5, icon: 'icon_skill_mend',
      params: { pct: 0.26, regen: 0.06, dur: 3, cleanse: true } },
    ember_orbit: { kind: 'orbit', elem: 'fire', tags: ['area'], unlock: 6, dmg: 1.0, hits: 10, cd: 0, cast: 0.5, mana: 3.0, icon: 'icon_skill_ember_orbit',
      params: { dur: 7, count: 3, r: 1.3, spin: 3.2, orbR: 0.6, tick: 0.3, kb: 0.8 } },
    comet: { kind: 'target', elem: 'fire', tags: ['area'], unlock: 7, dmg: 7.5, cd: 0, cast: 1, mana: 2.4, icon: 'icon_skill_comet',
      params: { r: 2.3, delay: 0.7, count: 1, scatter: 0, gap: 0, kb: 6, shake: 0.3, ail: { burn: 30 } } },
    wisps: { kind: 'summon', elem: 'fire', tags: ['minion'], unlock: 8, dmg: 0.36, cd: 0, cast: 0.6, mana: 2.0, icon: 'icon_skill_wisps',
      params: { max: 2, rate: 1.0, range: 7, leash: 1.6, speed: 10, life: 1.0, r: 0.25, gfx: { kind: 'orb', size: 2 } } },
    frost_nova: { kind: 'nova', elem: 'cold', tags: ['area'], unlock: 3, dmg: 5.0, cd: 0, cast: 0.8, mana: 2.7, icon: 'icon_skill_frost_nova',
      params: { r: 3.2, kb: 2, ail: { freeze: 1.2 }, shake: 0.2, flash: 0.4, rays: 32 } },
    hexfire: { kind: 'zone', elem: 'shadow', tags: ['area', 'dot'], unlock: 5, dmg: 1.5, hits: 6, cd: 0, cast: 0.6, mana: 3.0, icon: 'icon_skill_hexfire',
      params: { r: 2.4, dur: 6, tick: 0.5, range: 8, slow: 0.2, leech: 1 } },
    chain_lightning: { kind: 'arc', elem: 'light', tags: [], unlock: 4, dmg: 4.2, cd: 0, cast: 0.55, mana: 1.5, crit: 5, icon: 'icon_skill_chain_lightning',
      params: { range: 9, jump: 4.5, chain: 5, falloff: 0.85, ail: { shock: 20 } } },
    glass_ward: { kind: 'buff', elem: 'cold', tags: ['buff'], unlock: 16, dmg: 0, cd: 12, mana: 2.0, icon: 'icon_skill_glass_ward',
      params: { dur: 6, barrier: 0.25, refillWard: true, onHitChill: true, stats: { moreTaken: -20, resAll: 15 } } },
    winter_lantern: { kind: 'turret', elem: 'cold', tags: ['proj', 'minion'], unlock: 10, dmg: 0.55, hits: 16, cd: 0, cast: 0.6, mana: 3.0, icon: 'icon_skill_winter_lantern',
      params: { dur: 8, rate: 0.5, range: 6, seek: 7, max: 2, speed: 13, life: 0.9, r: 0.28, pierce: 1, gfx: { kind: 'shard', size: 3 } } },
    // three shards that burst forward into cones of ice; cursor near the witch = wide fan, far = tight volley on one target
    ice_shot: { kind: 'proj', elem: 'cold', tags: ['proj', 'area'], unlock: 6, dmg: 0.9, hits: 5.5, cd: 0, cast: 0.6, mana: 1.8, icon: 'icon_skill_ice_shot',
      params: { speed: 15, life: 0.8, r: 0.3, count: 3, focus: [0.42, 0.035], focusD: [1.5, 7], pierce: 0, chain: 0, kb: 0.2,
        burst: { range: 2.6, half: 0.5, mult: 0.85 }, ail: { freezeCh: 12, freezeDur: 0.6 }, gfx: { kind: 'shard', size: 4 } } },
    // icicles swirl around the witch; every cast adds a stack (own duration), damage ticks scale with stacks
    shard_vortex: { kind: 'vortex', elem: 'cold', tags: ['area'], unlock: 11, dmg: 0.25, hits: 12, cd: 0, cast: 0.4, mana: 1.1, icon: 'icon_skill_shard_vortex',
      params: { max: 8, per: 3, dur: 6, tick: 0.5, r: 2.0, spin: 4.2, kb: 0.3 } },
    soul_siphon: { kind: 'beam', elem: 'shadow', tags: ['dot'], unlock: 9, dmg: 0.65, hits: 12, cd: 0, cast: 0.5, mana: 2.2, icon: 'icon_skill_soul_siphon',
      params: { range: 7, dur: 3, tick: 0.25, leech: 4 } },
    storm_call: { kind: 'storm', elem: 'light', tags: ['area'], unlock: 12, dmg: 0.75, hits: 15, cd: 0, cast: 0.7, mana: 3.9, crit: 4, icon: 'icon_skill_storm_call',
      params: { dur: 6, rate: 0.4, range: 6, r: 1.0, follow: true, ail: { shock: 15 } } },
    wick_burn: { kind: 'buff', elem: 'shadow', tags: ['buff'], unlock: 24, dmg: 0, cd: 14, mana: 0, icon: 'icon_skill_wick_burn',
      params: { dur: 8, lifeCost: 0.15, stats: { moreDamage: 30, castSpeed: 20 } } },
    daybreak: { kind: 'nova', elem: 'light', tags: ['area'], unlock: 30, dmg: 3.5, hits: 8, cd: 0, cast: 1.2, mana: 7.5, crit: 5, icon: 'icon_skill_daybreak',
      params: { r: 5.5, pulses: 8, gap: 0.5, kb: 3, clearProj: true, shake: 0.5, flash: 1, ail: { shock: 30 }, rays: 20, rayDur: 0.45 } },
  };
  LW.SKILL_ORDER = Object.keys(S).sort((a, b) => S[a].unlock - S[b].unlock || (S[b].primary ? 1 : 0) - (S[a].primary ? 1 : 0));
  // Early game: every element has a primary and a mana skill by level 5 (mid act 1): cold L2-3, lightning L3-4, shadow L4-5.
  // slot 0 primary, 1 Space, 2 Shift, 3 E, 4 R, 5 Q. Later unlocks fill the first empty slot of their type.
  LW.START_BAR = ['ember', 'blink', 'radiant_burst', null, null, null];
})();
