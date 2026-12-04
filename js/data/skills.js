'use strict';
// ============================================================ LW.SKILLS — Wren's spells (data only; logic lives in js/skills.js)
// One class, many builds. Primaries (`primary: true`: free, `cast` seconds per shot before cast speed) and mana skills go in ANY of the
// six bar slots (slot 0 = LMB + auto-fire; slots 1-5 rebindable keys / mouse buttons). Skills unlock at character level `unlock`.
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
//     projCount -> +count (proj, boomerang, minion shots)      pierce / chain -> + to params.pierce / params.chain
//     projSpeed -> x speed     st.areaMult -> x every radius (r, range of cone)     st.durMult -> x every `dur`
//     (cooldowns are not scaled)  minionCount -> + params.max (minion)                 ks_echo -> repeat a damage skill after .35 s, once per ks_echo source (no cost; skills cost +50% mana; 'move'-tagged skills exempt from both)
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
//   target  Telegraphed strike at the aim point (auto-aim: nearest enemy; none: 3 tiles ahead): Combat.telegraph({r, t:delay})
//           then Combat.aoe(x,y,r,hit,{kb}). `count` > 1 drops extra strikes scattered within `scatter` tiles, `gap` s apart.
//   heal    Instantly restore `pct` x max life (x st.healMult); then `regen` x max life more spread over `dur` s. `cleanse`: remove ailments.
//   arc     Instant lightning: hit the enemy nearest the aim point within `range` of the witch, then jump to the nearest
//           un-hit enemy within `jump` tiles, `chain` times (stat chain adds). Each jump deals x`falloff` of the previous. Draw a jagged bolt fx.
//   zone    Lingering ground circle at the aim point (max `range` from the witch): Combat.zone({r, dur, tick, friendly:true, hit}).
//           NOTE: Combat.zone multiplies the hit by `tick`, so `dmg` is damage PER SECOND and hits = dur. `slow`: 0..1 slow on enemies inside.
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
//   boomerang  Thrown blade: flies `range` tiles toward the aim (decelerating), then returns to the witch; pierces all, each enemy can be
//           hit once going out and once coming back. projCount adds throws fanned `spread` rad apart.
//   proj extra: `fuse:{t, tip, r, kb}` = Explosive Shot (see its entry): grazes for tip x, sticks where the shot really stops, explodes t s later.
//   grenade    Lobbed bomb that rolls, bursts on contact and scatters bomblets (Cluster Bomb; js/skills_fire.js).
//   arrowrain  A volley up, raining down as separate arrows over an area, each its own hitbox (Storm Rain; js/skills_storm.js).
//   channel / clone / minion / curse / rift / plague: see the comments on flameblast, shadow_clone, infernal_seals, doom_mark,
//           prism_rift and black_contagion below. Their logic lives in js/skills_more.js (minions: js/minions.js).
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

    // ------------------------------------------------------------------ mana skills (slots 1-5)
    radiant_burst: { kind: 'nova', elem: 'fire', tags: ['area'], unlock: 1, dmg: 4.0, cd: 0, cast: 0.75, mana: 2.4, icon: 'icon_skill_radiant_burst',
      params: { r: 3.4, kb: 4.5, clearProj: true, shake: 0.4, flash: 1, rays: 40 } },
    blink: { kind: 'blink', elem: 'cold', tags: ['move'], unlock: 1, dmg: 0, cd: 1.5, mana: 0.4, icon: 'icon_skill_blink',
      params: { dist: 3.4, inv: 0.45 } },
    mend: { kind: 'heal', elem: 'fire', tags: ['heal'], unlock: 2, dmg: 0, cd: 8, mana: 1.5, icon: 'icon_skill_mend',
      params: { pct: 0.26, regen: 0.06, dur: 3, cleanse: true } },
    comet: { kind: 'target', elem: 'fire', tags: ['area'], unlock: 6, dmg: 7.5, cd: 0, cast: 1, mana: 2.4, icon: 'icon_skill_comet',
      params: { r: 2.3, delay: 0.7, count: 1, scatter: 0, gap: 0, kb: 6, shake: 0.3, ail: { burn: 30 } } },
    hexfire: { kind: 'zone', elem: 'shadow', tags: ['area', 'dot'], unlock: 3, dmg: 0.75, hits: 6, cd: 0, cast: 0.6, mana: 3.0, icon: 'icon_skill_hexfire',
      params: { r: 2.4, dur: 6, tick: 0.5, slow: 0.2, leech: 1 } },
    chain_lightning: { kind: 'arc', elem: 'light', tags: [], unlock: 3, dmg: 4.2, cd: 0, cast: 0.55, mana: 1.5, crit: 5, icon: 'icon_skill_chain_lightning',
      params: { range: 9, jump: 4.5, chain: 5, falloff: 0.85, ail: { shock: 20 } } },
    glass_ward: { kind: 'buff', elem: 'cold', tags: ['buff'], unlock: 10, dmg: 0, cd: 12, mana: 2.0, icon: 'icon_skill_glass_ward',
      params: { dur: 6, barrier: 0.25, refillWard: true, onHitChill: true, stats: { moreTaken: -20, resAll: 15 } } },
    // three shards that burst forward into cones of ice; cursor near the witch = wide fan, far = tight volley on one target
    ice_shot: { kind: 'proj', elem: 'cold', tags: ['proj', 'area'], unlock: 5, dmg: 0.9, hits: 5.5, cd: 0, cast: 0.6, mana: 1.8, icon: 'icon_skill_ice_shot',
      params: { speed: 15, life: 0.8, r: 0.3, count: 3, focus: [0.42, 0.035], focusD: [1.5, 7], pierce: 0, chain: 0, kb: 0.2,
        burst: { range: 2.6, half: 0.5, mult: 0.85 }, ail: { freezeCh: 12, freezeDur: 0.6 }, gfx: { kind: 'shard', size: 4 } } },
    // ---- fire ordnance (2026-12-01, logic: js/skills_fire.js)
    // EXPLOSIVE SHOT: three fused arrows (fanned by cursor distance like Ice Shot). The arrow itself only grazes (fuse.tip x the hit); where
    // the shot finally STOPS - the last enemy (after any chain / pierce / fork ...), a wall, a prop, or the ground at the end of its flight - it
    // sticks and explodes after fuse.t s (x duration: duration lengthens the fuse) for the full hit in fuse.r tiles. hits = 3 x (1 + tip).
    explosive_shot: { kind: 'proj', elem: 'fire', tags: ['proj', 'area'], unlock: 5, dmg: 1.5, hits: 3.3, cd: 0, cast: 0.6, mana: 1.8, icon: 'icon_skill_explosive_shot',
      params: { speed: 13, life: 0.75, r: 0.28, count: 3, focus: [0.3, 0.03], focusD: [1.5, 7], pierce: 0, chain: 0, kb: 0.05,
        fuse: { t: 1, tip: 0.1, r: 1.3, kb: 2.5 }, ail: { burn: 20 }, snd: 'whoosh', gfx: { kind: 'xarrow', size: 3, trail: false, light: '#ff7030' } } },
    // CLUSTER BOMB (kind 'grenade'): a CLEAR skill. Lobbed to the aim (min..reach tiles), harmless in the air; once it touches down it rolls
    // and blows up on the first enemy it touches (or where it stops): main blast r, then n bomblets lobbed evenly round it (d0..d1 tiles,
    // +-jit rad of noise) that bounce off walls and burst where they land (mr, mmult x the hit). Deliberately under the single-target
    // budget (hits/mana ~2.4 vs ~2.8): one target eats the main blast and ~1-2 bomblets; a pack eats all seven.
    cluster_bomb: { kind: 'grenade', elem: 'fire', tags: ['area'], unlock: 4, dmg: 2.4, hits: 1.6, cd: 0, cast: 0.6, mana: 1.6, icon: 'icon_skill_cluster_bomb',
      params: { min: 1.5, reach: 5.5, air: 0.5, keep: 0.5, rollSp: 4.5, fric: 3.2, roll: 1.4, r: 1.7, kb: 2.5, n: 6, d0: 1.1, d1: 2.3, jit: 0.2, mr: 0.95, mmult: 0.45, shake: 0.25, ail: { burn: 15 } } },
    // STORM RAIN (kind 'arrowrain', js/skills_storm.js): a volley loosed straight up comes down as `count` lightning arrows spread evenly
    // over r tiles round the aim (max `range` away), landing at random moments over `spread` s after `up` s. Each arrow is its own small
    // hitbox (hitR + the enemy's radius) and throws a little arc where it lands. Single target eats ~2 of the 12 (hits 2); a pack eats them all.
    storm_rain: { kind: 'arrowrain', elem: 'light', tags: ['proj', 'area'], unlock: 6, dmg: 1.4, hits: 2, cd: 0, cast: 0.6, mana: 1.1, crit: 3, icon: 'icon_skill_storm_rain',
      params: { range: 8, r: 2.2, count: 12, up: 0.4, spread: 0.45, fall: 0.22, hitR: 0.45, kb: 0.4, ail: { shock: 12 } } },
    // icicles swirl around the witch; every cast adds a stack (own duration), damage ticks scale with stacks
    shard_vortex: { kind: 'vortex', elem: 'cold', tags: ['area'], unlock: 8, dmg: 0.25, hits: 12, cd: 0, cast: 0.4, mana: 1.1, icon: 'icon_skill_shard_vortex',
      params: { max: 8, per: 3, dur: 6, tick: 0.5, r: 2.0, spin: 4.2, kb: 0.3 } },
    wick_burn: { kind: 'buff', elem: 'shadow', tags: ['buff'], unlock: 16, dmg: 0, cd: 14, mana: 0, icon: 'icon_skill_wick_burn',
      params: { dur: 8, lifeCost: 0.15, stats: { moreDamage: 30, castSpeed: 20 } } },

    // ------------------------------------------------------------------ added 2026-11-27: more elements early, minions, curses, rifts, channels
    // lightning boomerang: flies out, slows, comes home; pierces everything and can hit each enemy on the way out AND back
    spectral_throw: { kind: 'boomerang', elem: 'light', tags: ['proj'], primary: true, unlock: 1, dmg: 0.72, hits: 1.6, cast: 0.4, cd: 0, mana: 0, crit: 3, icon: 'icon_skill_spectral_throw',
      params: { speed: 13, range: 5.2, r: 0.45, spread: 0.28, kb: 0.12, ail: { shock: 6 }, snd: 'whoosh' } },
    // a short fan of shadow kunai (Ethereal Knives): best point-blank, every knife that lands counts
    night_kunai: { kind: 'proj', elem: 'shadow', tags: ['proj'], primary: true, unlock: 2, dmg: 0.35, hits: 3,   // budget: 3 of 5 hit (measured 5 at 1.5 tiles, 3.9 at 2.5, 2.7 at 3.5)
      cast: 0.36, cd: 0, mana: 0, icon: 'icon_skill_night_kunai',
      params: { speed: 15, life: 0.26, r: 0.24, count: 5, spread: 0.11, scatter: 0.9, speedVar: 0.18, pierce: 0, chain: 0, kb: 0.1, snd: 'kunai', gfx: { kind: 'kunai', size: 3, trail: false } } },
    // a long bone-white lance of shadow that pierces every enemy in a line
    grave_spear: { kind: 'proj', elem: 'shadow', tags: ['proj'], unlock: 2, dmg: 3.2, hits: 1.3, cd: 0, cast: 0.55, mana: 1.5, crit: 6, icon: 'icon_skill_grave_spear',
      params: { speed: 20, life: 0.7, r: 0.34, count: 1, spread: 0.1, pierce: 999, chain: 0, kb: 0.6, snd: 'spear', gfx: { kind: 'spear', size: 4, trail: false } } },
    // CHANNEL: hold the key. Mana `mana` up front, then `drain` mana units per second; the witch walks at Bal.CHAN_MOVE x speed. The circle grows
    // for `maxT` s (/ cast speed: channelling speed is cast speed); release (or run dry / full charge on auto-cast) = one explosion at x(1 + (maxMul-1) x charge).
    // hits = maxMul (a full charge). Full charge costs mana + drain x maxT = 3.6 units for 10 std hits (2.8 / unit, the mana-skill budget).
    flameblast: { kind: 'channel', elem: 'fire', tags: ['area'], unlock: 4, dmg: 2.0, hits: 5, cd: 0, cast: 0.3, mana: 0.6, icon: 'icon_skill_flameblast',
      params: { mode: 'blast', drain: 1.2, maxT: 2.5, maxMul: 5, r0: 1.1, r1: 3.4, growEase: 3, kb: 3, shake: 0.5, ail: { burn: 25 } } },
    // the spirit camera: a viewfinder (rectangle with a +) slides away from the witch and shrinks while you hold; release = SNAP:
    // everything inside the frame is hit and enemy shots in it are developed out of existence. Half speed while aiming.
    // Low base (1.0), high cap (x26 full): damage x(1 + 25 x charge^2), so a snap at half charge is only ~7x (below Chain Lightning's
    // single-target dps), a full one ~1.5x it - the boss killer for holding still and aiming. The framed bit of
    // the screen freezes as a photo until the effect ends.
    snapshot: { kind: 'channel', elem: 'light', tags: ['area'], unlock: 6, dmg: 1.0, hits: 26, cd: 0, cast: 0.3, mana: 0.5, crit: 10, icon: 'icon_skill_snapshot',
      params: { mode: 'photo', drain: 1.4, maxT: 2.0, maxMul: 26, curve: 2,   // full charge ~1.5x Chain Lightning's single-target dps (was 9 / 1.6: half of it); early releases stay below it
      d0: 1.4, d1: 8, distEase: 3, w0: 96, h0: 64, w1: 36, h1: 26, clearProj: true, ail: { shock: 20 } } },
    // DART GATLING (channel, mode 'gun'): hold to hose shadow darts at the cursor. Fire rate starts at `rate0` darts/s and spins up over
    // `maxT` s to x`maxMul` (both the rate and the spin-up scale with cast speed: channelling speed IS cast speed), so the top speed is
    // rate0 x maxMul x cast speed. `mana` is paid once to start (it buys the first dart); every dart after that costs `shot` mana units
    // (unrounded, x costMult). Runs dry -> stops. Priced per dart: dmg .38 / shot .13 = 2.9 std hits per mana unit (the mana-skill budget);
    // at 0% cast speed the top rate burns ~1.8 units/s against ~.43 base regen, so it wants regen AND cast speed. hits = one dart.
    // Twice Told / Echo Bell: each dart fires again .35 s later per source. jitter = random heading spread (rad) per dart.
    dart_gatling: { kind: 'channel', elem: 'shadow', tags: ['proj'], unlock: 8, dmg: 0.38, hits: 1, cd: 0, cast: 0.15, mana: 0.3, icon: 'icon_skill_dart_gatling',
      params: { mode: 'gun', drain: 0, shot: 0.13, rate0: 3.5, maxMul: 4, maxT: 2.4, speed: 19, life: 0.5, r: 0.2, count: 1, spread: 0.12, jitter: 0.07, pierce: 0, chain: 0, kb: 0.05, gfx: { kind: 'dart', size: 2, trail: false } } },
    // FLAMETHROWER (channel, mode 'flame', js/skills_more.js): hold to spray licks of piercing fire at the cursor, rate0 a second x cast speed.
    // The licks together draw a leaf: thin at the hand, fattest past the middle (w tiles each side), a rounded tip at len tiles where it fades.
    // Each lick hits everything it sweeps over once, for dmg x (stem .4 -> 1 in the sweet spot u .4-.7 -> .3 at the tip). They move WITH the
    // witch, so walking doesn't stretch or squash the flame. len x projectile speed (and x sqrt area); w x area. `mana` starts it (first lick),
    // every lick after costs `shot` units. Budget: sweet-spot dps 14 x .36 = 5 std hits/s (~4.3 over the leaf; gatling top 5.3, but this pierces a whole pack);
    // .36 / .14 = 2.6 std hits per mana unit at the sweet spot (~2.2 averaged over the leaf), under the 2.8 single-target budget for the area.
    flamethrower: { kind: 'channel', elem: 'fire', tags: ['proj', 'area'], unlock: 7, dmg: 0.36, hits: 1, cd: 0, cast: 0.15, mana: 0.3, icon: 'icon_skill_flamethrower',
      params: { mode: 'flame', drain: 0, shot: 0.14, rate0: 14, maxMul: 1, maxT: 1, len: 4.2, w: 0.85, life: 0.42, jitter: 0.05, kb: 0.04 } },
    // SNOWGLOBE (channel, mode 'globe', js/skills_more.js): hold to shake up a snowglobe over your head, crawling at `move` x speed (other
    // channels: Bal.CHAN_MOVE .65). Stage 1 at once, then one more every maxT / (stages - 1) s (x cast speed) up to `stages`. Let go: it
    // floats over you for perStage s a stage (x duration) and lobs a snowball at the nearest enemy within `range` every 1 / rate s;
    // each one grazes what it strikes (x graze) and bursts in snow (burstR tiles, x area) for x blast. Charge it, then run.
    // Budget: start .8 units + drain 2/s (1 unit a stage). A full globe: 5.8 units, 12 s, 26 snowballs x (.2 + 1.2) x .42 = 15.5 std hits on one
    // target = 2.7 per mana unit (an early release a bit more), under the 2.8 single-target budget; the burst usually catches 2-3.
    // Kept up, it eats ~.4 units/s (about all the base regen), like two shadow clones.
    // hits = snowball equivalents in a full globe (26.4 x 1.4), so check_build prices a full charge.
    snowglobe: { kind: 'channel', elem: 'cold', tags: ['proj', 'area'], unlock: 6, dmg: 0.42, hits: 37, cd: 0, cast: 0.3, mana: 0.8, icon: 'icon_skill_snowglobe',
      params: { mode: 'globe', move: 0.25, drain: 2.0, maxT: 2.5, maxMul: 1, stages: 6, perStage: 2, rate: 2.2, range: 8, speed: 10, life: 0.9, r: 0.25, count: 1, spread: 0.22,
        pierce: 0, chain: 0, kb: 0.15, graze: 0.2, blast: 1.2, burstR: 1.2, gfx: { kind: 'snowball', size: 3, trail: false } } },
    // SHADOW CLONE: a shade of the witch stands beside her for `dur` s and re-casts every SHADOW damage skill she casts (primary too),
    // from its own spot at the same aim, at `echo` x damage, for free. Not a minion (no minion damage, doesn't count to the limit).
    // Worth it: over 12 s a shadow primary alone (~2.9 std hits/s) gives 0.4 x 2.9 x 12 ~ 14 std hits per clone = ~5.8 std per mana unit,
    // twice what spending the same mana on a spell buys - and the clones also repeat your shadow mana skills. Two clones (with +1 cloneCount) eat
    // ~0.4 mana units/s, about all of the base regen. Base cap 1 (user, 2026-11-28); cloneCount (tree) raises it.
    shadow_clone: { kind: 'clone', elem: 'shadow', tags: ['buff'], unlock: 6, dmg: 0, cd: 0, cast: 0.5, mana: 5.0, icon: 'icon_skill_shadow_clone',   // mana: priced on the FREE primary echo: dur 12 x (1 / 0.34 s) x .4 = 14 std hits per clone, ~2.8 per mana unit
      params: { dur: 12, max: 1, echo: 0.4, side: 1.1 } },
    // ---- MINIONS: walking / flying allies with a body. `max` + minionCount alive (noLimit: ignores it, `cap` instead). life = std enemy
    // hits they survive (x Bal.mDmg at your level, x (1 + minionLife%)); enemies near them attack them instead of you. Permanent ones
    // (no `dur`) follow you between zones. dmg = one attack; ai: 'ranged' (keep near, shoot), 'slam' (walk up, telegraphed area slam),
    // 'skull' (flies at the nearest enemy and bites, lives `dur` s), 'decoy' (planted at the aim point, taunts, bursts when struck).
    infernal_seals: { kind: 'minion', elem: 'fire', tags: ['minion', 'proj'], unlock: 4, dmg: 0.55, cd: 0, cast: 0.6, mana: 1.8, icon: 'icon_skill_infernal_seals',
      params: { ai: 'ranged', max: 3, life: 6, rate: 1.4, range: 7, leash: 2.4, sp: 3.8, r: 0.34, speed: 8, splash: 0.9, spr: 'minion_seal' } },
    rime_brutes: { kind: 'minion', elem: 'cold', tags: ['minion', 'area'], unlock: 5, dmg: 1.4, cd: 0, cast: 0.7, mana: 2.2, icon: 'icon_skill_rime_brutes',
      params: { ai: 'slam', max: 2, life: 14, rate: 1.8, windup: 0.45, slam: 1.5, aggro: 7, leash: 2.6, sp: 4.6, r: 0.45, kb: 3, spr: 'minion_brute' } },
    storm_skulls: { kind: 'minion', elem: 'light', tags: ['minion'], unlock: 1, dmg: 0.3, hits: 10, cd: 0, cast: 0.35, mana: 1.1, icon: 'icon_skill_storm_skulls',
      params: { ai: 'skull', noLimit: true, cap: 20, dur: 4, rate: 0.45, sp: 7.5, r: 0.22, range: 9, spr: 'minion_skull' } },
    rimecaps: { kind: 'minion', elem: 'cold', tags: ['minion', 'area'], unlock: 3, dmg: 1.0, hits: 3, cd: 0, cast: 0.5, mana: 1.6, icon: 'icon_skill_rimecaps',
      params: { ai: 'decoy', max: 3, life: 25, dur: 20, taunt: 6, burst: 1.7, every: 0.35, r: 0.45, spr: 'minion_cap' } },
    // ---- CURSES: a hex circle at the aim point; enemies inside carry the curse for `dur` s. One curse per enemy (+curseLimit; the
    // newest replaces the oldest). curseEffect scales the numbers. taken: % more damage taken; weak: % less damage dealt; slow: % slower;
    // minionTaken: % more damage taken from minions.
    // curse mana = the damage it adds over dur (priced in tools/check_build.js): ~70% of your damage lands on cursed foes; you deal ~4 std
    // hits/s, minions ~3; Wither Hex is defensive: its 'weak' counts 60%, its slow 30% of an equal damage boost
    doom_mark: { kind: 'curse', elem: 'shadow', tags: ['curse'], unlock: 4, dmg: 0, cd: 0, cast: 0.4, mana: 1.6, icon: 'icon_skill_doom_mark',
      params: { r: 2.6, dur: 8, eff: { taken: 20 } } },
    wither_hex: { kind: 'curse', elem: 'cold', tags: ['curse'], unlock: 7, dmg: 0, cd: 0, cast: 0.4, mana: 1.7, icon: 'icon_skill_wither_hex',
      params: { r: 2.8, dur: 8, eff: { weak: 25, slow: 20 } } },
    hound_mark: { kind: 'curse', elem: 'fire', tags: ['curse', 'minion'], unlock: 8, dmg: 0, cd: 0, cast: 0.4, mana: 2.4, icon: 'icon_skill_hound_mark',
      params: { r: 2.6, dur: 8, eff: { minionTaken: 40 } } },
    // ---- RIFTS: a long rectangular tear at the aim point for `dur` s (`max` of each kind), standing ACROSS the line from the witch to
    // the aim (so your shots cross it): `len` tiles long (x area), `w` tiles thick. YOUR projectiles that pass through change, once per rift:
    // split: +n copies fanned `ang` rad (copies can't split again) | explode: blasts on hit / at the end for `mult` x the shot, as fire |
    // amp: x`mult` damage, x`speed`, +`pierce`, bigger.
    // rift mana = what it adds to your FREE primary over its life (priced in tools/check_build.js): dur x (1 / 0.34 s) x 60% of shots
    // through it x the bonus per shot (split: n copies, half land; explode: mult x ~1.33 targets; amp: mult - 1 + 0.15 per pierce)
    prism_rift: { kind: 'rift', elem: 'light', tags: ['proj'], unlock: 5, dmg: 0, cd: 0, cast: 0.35, mana: 5.0, icon: 'icon_skill_prism_rift',
      params: { mode: 'split', n: 2, ang: 0.32, len: 5, w: 0.9, dur: 8, max: 2 } },
    ember_rift: { kind: 'rift', elem: 'fire', tags: ['proj'], unlock: 6, dmg: 0, cd: 0, cast: 0.35, mana: 4.0, icon: 'icon_skill_ember_rift',
      params: { mode: 'explode', mult: 0.6, er: 1.4, len: 5, w: 0.9, dur: 8, max: 2 } },
    lens_rift: { kind: 'rift', elem: 'cold', tags: ['proj'], unlock: 7, dmg: 0, cd: 0, cast: 0.35, mana: 2.5, icon: 'icon_skill_lens_rift',
      params: { mode: 'amp', mult: 1.35, speed: 1.25, pierce: 1, len: 5, w: 0.9, dur: 8, max: 2 } },
    // PLAGUE (Contagion / Spirit Plague): enemies in the circle at the aim point rot for `dur` s, `dmg` shadow damage per second.
    // A plagued enemy that dies passes it to everyone within `spread` tiles (fresh duration); when it simply runs out it jumps to
    // `jump` nearby healthy enemies. hits = dur (one target).
    black_contagion: { kind: 'plague', elem: 'shadow', tags: ['area', 'dot'], unlock: 5, dmg: 1.4, hits: 5, cd: 0, cast: 0.5, mana: 2.4, icon: 'icon_skill_black_contagion',
      params: { r: 1.8, dur: 5, tick: 0.25, spread: 3.5, jump: 1 } },
  };
  LW.SKILL_ORDER = Object.keys(S).sort((a, b) => S[a].unlock - S[b].unlock || (S[b].primary ? 1 : 0) - (S[a].primary ? 1 : 0));
  // Early game (2026-11-27): by level 4 every element has a primary and 2+ mana skills, plus one minion skill and one curse to try.
  // slot 0 primary, 1 Space, 2 Shift, 3 E, 4 R, 5 Q. Later unlocks fill the first empty slot of their type.
  LW.START_BAR = ['ember', 'blink', 'radiant_burst', null, null, null];
})();
