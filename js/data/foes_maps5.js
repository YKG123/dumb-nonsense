// Lanternwitch — MAP FOES batch 3b: native monsters + rulers for Seedbed, Shadow Village, Crystal Dust (shardfield), Gap (subspace),
// Quarry (sunquarry), Astral Plane (timerift), Inferno (torment), Undergrowth, Abstract (vaporwave). Ids + numbers only.
// Text (names, titles): js/text/en_mapfoes.js.  Sprites: js/art/sprites_mapfoes5.js.  Wired in js/data/maps.js AREA_DEFS (`extra`, `bosses`).
// quiet: true = the ruler never shouts lines. Map rulers are normalised (js/maps.js): boss hp/dmg here are 1.
// Moves (rewind, bounce, railway, ...): js/boss_moves_maps.js + js/boss_moves.js.
(function () {
  const LW = window.LW;
  LW.ENEMIES = LW.ENEMIES || {}; LW.BOSSES = LW.BOSSES || {};
  const E = LW.ENEMIES, B = LW.BOSSES;
  const GFX = (c, size, kind) => ({ c, size: size || 3, kind: kind || 'orb' });
  const swarm = (o) => Object.assign({ act: 8, ai: 'swarm', hp: .4, dmg: 1.05, sp: 3.3, r: .26, elem: 'phys', atk: { range: .55, cd: .7 }, xp: .45, loot: .4, aggro: 10 }, o);
  const melee = (o) => Object.assign({ act: 8, ai: 'melee', hp: 2.2, dmg: 1.1, sp: 1.2, r: .5, heavy: true, elem: 'phys', atk: { range: .9, cd: 1.3, windup: .4 }, xp: 1.7, loot: 1.5, aggro: 8.5 }, o);
  const ranged = (o) => Object.assign({ act: 8, ai: 'ranged', hp: .8, dmg: 1, sp: 2.1, r: .28, elem: 'phys', xp: .9, loot: .8, aggro: 9.5 }, o);
  const caster = (o) => Object.assign({ act: 8, ai: 'caster', hp: .8, dmg: 1.1, sp: 1.6, r: .3, elem: 'cold', atk: { range: 8.5, cd: 3, delay: 1, r: 1.5, mult: 1.5, count: 2 }, xp: 1.2, loot: 1.2, aggro: 9.5 }, o);
  const lobber = (o) => Object.assign({ act: 8, ai: 'lobber', hp: .95, dmg: 1, sp: 1.5, r: .32, elem: 'phys', atk: { range: 7.5, cd: 3, r: 1.3, mult: .8, pool: 3, poolMult: .5 }, xp: 1.2, loot: 1.2, aggro: 9 }, o);
  const charger = (o) => Object.assign({ act: 8, ai: 'charger', hp: 1.1, dmg: 1.1, sp: 2.4, r: .4, elem: 'phys', atk: { range: 7.5, cd: 3.2, windup: .6, speed: 12, mult: 1.6 }, xp: 1.4, loot: 1.3, aggro: 9.5 }, o);
  const leaper = (o) => Object.assign({ act: 8, ai: 'leaper', hp: 1.05, dmg: 1.2, sp: 2.3, r: .34, elem: 'phys', atk: { range: 5.5, cd: 2.8, r: 1.2, mult: 1.35, air: .55 }, xp: 1.3, loot: 1.2, aggro: 9.5 }, o);
  const phaser = (o) => Object.assign({ act: 8, ai: 'phaser', hp: .9, dmg: 1.15, sp: 2.1, r: .32, elem: 'shadow', atk: { range: .7, cd: 1.1, fade: 2 }, xp: 1.2, loot: 1.1, aggro: 9.5 }, o);
  const turret = (o) => Object.assign({ act: 8, ai: 'turret', hp: 1.4, dmg: .9, sp: 0, r: .38, elem: 'phys', xp: 1.4, loot: 1.5, aggro: 9.5 }, o);
  const exploder = (o) => Object.assign({ act: 8, ai: 'exploder', hp: .6, dmg: 1, sp: 3, r: .26, elem: 'fire', atk: { fuse: .6, r: 1.8, mult: 2 }, xp: .6, loot: .5, aggro: 10 }, o);
  const shot = (c, n, spread, mult, size, kind, speed) => ({ range: 7, keep: 4.5, cd: 2.2, speed: speed || 7, count: n, spread, mult, gfx: GFX(c, size || 2, kind || 'bolt') });
  const boss = (o) => Object.assign({ act: 8, boss: true, quiet: true, hp: 1, dmg: 1 }, o);
  const ENRAGE = { use: 'enrage', w: 0, once: true, sp: 1.15, cdMult: .9 };

  // ================================================================ SEEDBED: teal goo islands full of eyes and toothed mouths, webs over a maroon abyss
  const GOO = ['#8ae0c4', '#2e9076', '#0c3a30'], EYE = ['#ffffff', '#a0ff80', '#1a7a1a'], MAW = ['#ff8090', '#a01826', '#3a0408'], WEBC = ['#f4fff8', '#98aaa0', '#3a4440'];
  E.sb_blob = swarm({ spr: 'sb_blob', hp: .4, sp: 3.1, elem: 'shadow', res: { shadow: 20, fire: -20 }, blood: GOO });
  E.sb_eye = turret({ spr: 'sb_eye', elem: 'shadow', res: { shadow: 30 }, atk: { cd: 2.3, pattern: 'aim', count: 3, speed: 7.5, mult: .8, gfx: GFX(EYE, 2, 'orb') }, light: ['#a0ff80', 12, .3], blood: GOO });
  E.sb_maw = melee({ spr: 'sb_maw', hp: 2.3, res: { phys: 15, shadow: 20 }, blood: MAW });
  E.sb_spinner = lobber({ spr: 'sb_spinner', elem: 'shadow', res: { shadow: 25 }, atk: { range: 7.5, cd: 3, r: 1.3, mult: .8, pool: 3, poolMult: .5 }, blood: WEBC });
  B.sb_seedmother = boss({ idle: 'breathe', spr: 'boss_seedmother', sp: 1.4, r: 1, elem: 'shadow', res: { shadow: 40, phys: 15, fire: -25 }, blood: GOO,
    phases: [
      { at: 1, sp: 1.4, moves: [
        { use: 'orbs', w: 3, cd: 2.6, n: 3, speed: 2.6, life: 6, mult: 1.1, elem: 'shadow' },
        { use: 'brood', w: 2, cd: 2.8, n: 3, max: 6, hatch: 4, id: 'sb_blob', into: 2 },
        { use: 'web', w: 2, cd: 3.2, n: 3, r: 1.6, dur: 5 } ] },
      { at: .6, sp: 1.6, moves: [
        { use: 'chase', w: 3, cd: 2.6, n: 7, gap: .32, r: 1.2, mult: 1.5, elem: 'shadow', col: 'green' },
        { use: 'orbs', w: 2, cd: 2.4, n: 5, speed: 2.8, life: 6, mult: 1.05, elem: 'shadow' },
        { use: 'brood', w: 2, cd: 2.8, n: 3, max: 6, hatch: 4, id: 'sb_eye', into: 1 } ] },
      { at: .3, sp: 1.8, moves: [
        { use: 'spew', w: 0, once: true, windup: .8, dur: 2.6, cone: .9, len: 8, mult: .45, elem: 'shadow', col: 'green', poolEvery: 2 },
        { use: 'chase', w: 3, cd: 2.4, n: 9, gap: .28, r: 1.2, mult: 1.5, elem: 'shadow', col: 'green' },
        { use: 'orbs', w: 2, cd: 2.2, n: 6, speed: 3, life: 6, mult: 1, elem: 'shadow' },
        { use: 'web', w: 1, cd: 3, n: 4, r: 1.6, dur: 5 }, ENRAGE ] } ] });

  // ================================================================ SHADOW VILLAGE: midnight-blue streets, lit windows, streetlamps
  const NIGHT = ['#8090ff', '#2a3490', '#0a1040'], LAMPL = ['#fffcd0', '#ffd860', '#c08a20'], FEATHER = ['#5a5a7a', '#24243a', '#0a0a14'];
  E.sv_crow = swarm({ spr: 'sv_crow', hp: .36, sp: 3.8, fly: 9, elem: 'shadow', res: { shadow: 20 }, blood: FEATHER });
  E.sv_cat = leaper({ spr: 'sv_cat', hp: .95, r: .3, elem: 'shadow', res: { shadow: 30, light: -20 }, blood: NIGHT });
  E.sv_watcher = phaser({ spr: 'sv_watcher', elem: 'shadow', res: { shadow: 35, light: -25 }, light: ['#ffd860', 12, .3], blood: NIGHT });
  E.sv_lamplighter = caster({ spr: 'sv_lamplighter', elem: 'fire', res: { fire: 30, shadow: 10 }, atk: { range: 8.5, cd: 3, delay: 1, r: 1.5, mult: 1.5, count: 2 }, light: ['#ffd860', 24, .45], blood: LAMPL });
  // his signature: the CURFEW (lights out) -- then streetlamp spotlights hunt you through the dark
  B.sv_mayor = boss({ idle: 'sway', spr: 'boss_nightmayor', sp: 1.8, r: .85, elem: 'shadow', res: { shadow: 40, phys: 10, light: -25 }, blood: NIGHT,
    phases: [
      { at: 1, sp: 1.8, moves: [
        { use: 'lockon', w: 3, cd: 2.6, n: 1, track: 1.3, hold: .4, len: 14, mult: 2.2, elem: 'light' },
        { use: 'volley', w: 2, cd: 2, n: 6, spread: .7, speed: 7, mult: .7, elem: 'shadow', bursts: 2, gap: .35 },
        { use: 'summon', w: 1, cd: 2.6, id: 'sv_crow', n: 5, max: 10 } ] },
      { at: .6, sp: 2, moves: [
        { use: 'lightsout', w: 0, once: true, dur: 7 },
        { use: 'lockon', w: 3, cd: 2.4, n: 2, gap: .7, track: 1.2, hold: .4, len: 15, mult: 2.1, elem: 'light' },
        { use: 'chase', w: 2, cd: 2.6, n: 7, gap: .32, r: 1.2, mult: 1.5, elem: 'shadow' },
        { use: 'summon', w: 1, cd: 2.8, id: 'sv_cat', n: 2, max: 4 } ] },
      { at: .3, sp: 2.2, moves: [
        { use: 'lightsout', w: 0, once: true, dur: 8 },
        { use: 'lockon', w: 3, cd: 2.2, n: 3, gap: .7, track: 1.1, hold: .35, len: 16, mult: 2, elem: 'light' },
        { use: 'nova', w: 2, cd: 2.6, n: 2, speed: 4.5, width: .8, mult: 1.4, gaps: 3, elem: 'shadow' }, ENRAGE ] } ] });

  // ================================================================ CRYSTAL DUST (shardfield): crystal-dust walls, lattices, glittering water
  const CRYS = ['#ffffff', '#c0a0ff', '#6040b0'], DUST = ['#fff0ff', '#d0b0e0', '#806090'], GEODE = ['#e0c0ff', '#7a5aa0', '#3a2a50'];
  E.sf_mote = swarm({ spr: 'sf_mote', hp: .34, sp: 3.8, fly: 8, elem: 'light', res: { light: 30 }, light: ['#e0c0ff', 10, .3], blood: CRYS });
  E.sf_crab = melee({ spr: 'sf_crab', hp: 2.5, res: { phys: 30, light: 15, fire: -20 }, blood: GEODE });
  E.sf_prism = turret({ spr: 'sf_prism', elem: 'light', res: { light: 40 }, atk: { cd: 2.4, pattern: 'burst', count: 5, speed: 7, mult: .7, gfx: GFX(CRYS, 2, 'shard') }, light: ['#e0c0ff', 16, .35], blood: CRYS });
  E.sf_lancer = charger({ spr: 'sf_lancer', elem: 'light', res: { light: 25, phys: 15 }, blood: DUST });
  B.sf_refractor = boss({ idle: 'float', spr: 'boss_refractor', sp: 1.7, r: .9, elem: 'light', res: { light: 45, phys: 15, shadow: -25 }, blood: CRYS,
    phases: [
      { at: 1, sp: 1.7, moves: [
        { use: 'splitter', w: 3, cd: 2.6, n: 1, speed: 6, mult: 1.2, split: 8, sspeed: 4.6, smult: .55, elem: 'light', col: 'shadow' },
        { use: 'beam', w: 2, cd: 3.2, beams: 3, len: 9, dur: 2.6, rotSpeed: 1, windup: .9, mult: 1.5, elem: 'light' },
        { use: 'summon', w: 1, cd: 2.6, id: 'sf_mote', n: 5, max: 10 } ] },
      { at: .6, sp: 1.9, moves: [
        { use: 'lockon', w: 3, cd: 2.4, n: 3, gap: .5, track: 1.1, hold: .35, len: 15, mult: 2, elem: 'light' },
        { use: 'splitter', w: 2, cd: 2.6, n: 3, spread: .8, speed: 6, mult: 1.15, split: 7, sspeed: 4.6, smult: .5, elem: 'light', col: 'shadow' },
        { use: 'ring', w: 2, cd: 2.4, n: 22, speed: 4.4, mult: .65, rings: 2, gap: .45, twist: .25, elem: 'light' } ] },
      { at: .3, sp: 2.1, moves: [
        { use: 'teleport', w: 3, cd: 2, to: 'center', then: { use: 'beam', beams: 6, len: 13, dur: 4, rotSpeed: .6, windup: 1.1, mult: 1.9, elem: 'light' } },
        { use: 'splitter', w: 2, cd: 2.4, n: 5, spread: 1.1, speed: 6.5, mult: 1.1, split: 7, sspeed: 4.8, smult: .5, elem: 'light', col: 'shadow' },
        { use: 'lockon', w: 2, cd: 2.4, n: 4, gap: .45, track: 1, hold: .35, len: 16, mult: 2, elem: 'light' }, ENRAGE ] } ] });

  // ================================================================ GAP (subspace): black nothing, teal-rimmed walkways, red eyes, a ghost train
  const VOIDC = ['#9ad8d0', '#2a4a50', '#06080c'], REDEYE = ['#ffd0d0', '#ff3040', '#600010'];
  const GHOST_TRAIN = { body: '#16141c', hi: '#2a2834', lo: '#0c0a10', dark: '#060508', stripe: '#a01020', stripe2: '#ff3040', win: '#ff3a30', winLo: '#300810', roof: '#100e14', face: '#1e1c26', lamp: '#ffd0c0', tail: '#ff2020' };
  E.ss_tick = swarm({ spr: 'ss_tick', hp: .36, sp: 3.7, elem: 'shadow', res: { shadow: 30 }, blood: VOIDC });
  E.ss_eye = phaser({ spr: 'ss_eye', elem: 'shadow', fly: 7, res: { shadow: 40, light: -25 }, light: ['#ff3040', 12, .35], blood: REDEYE });
  E.ss_signal = ranged({ spr: 'ss_signal', elem: 'fire', res: { shadow: 30 }, atk: shot(REDEYE, 2, .2, .8, 2, 'bolt', 9), light: ['#ff3040', 18, .4], blood: VOIDC });
  E.ss_passenger = melee({ spr: 'ss_passenger', hp: 2.2, elem: 'shadow', res: { shadow: 30, phys: 10 }, blood: VOIDC });
  // its signature: ghost trains (railway) out of the dark, while it charges you with its own lamps lit
  B.ss_lastcarriage = boss({ idle: 'heave', spr: 'boss_lastcarriage', sp: 2, r: .95, elem: 'shadow', res: { shadow: 40, phys: 20, light: -25 }, blood: REDEYE,
    phases: [
      { at: 1, sp: 2, moves: [
        { use: 'railway', w: 4, cd: 2.6, n: 1, len: 30, warn: 3, speed: 26, cars: 10, dmg: .5, cols: GHOST_TRAIN },
        { use: 'charge', w: 3, cd: 2.6, windup: .8, speed: 15, mult: 2.2, len: 14 },
        { use: 'summon', w: 1, cd: 2.8, id: 'ss_passenger', n: 2, max: 4 } ] },
      { at: .6, sp: 2.2, moves: [
        { use: 'railway', w: 4, cd: 2.4, n: 2, len: 32, warn: 2.8, speed: 28, cars: 12, dmg: .5, cols: GHOST_TRAIN },
        { use: 'lockon', w: 2, cd: 2.6, n: 2, gap: .6, track: 1.2, hold: .4, len: 15, mult: 2.1, elem: 'fire' },
        { use: 'nova', w: 2, cd: 2.8, n: 2, speed: 4.5, width: .8, mult: 1.4, gaps: 3, elem: 'shadow' } ] },
      { at: .3, sp: 2.4, moves: [
        { use: 'railway', w: 4, cd: 2, n: 3, len: 36, warn: 2.4, speed: 30, cars: 14, dmg: .55, cols: GHOST_TRAIN },
        { use: 'charge', w: 3, cd: 2, windup: .6, speed: 17, mult: 2.3, len: 15, trail: { elem: 'shadow', dur: 4, mult: .45 } },
        { use: 'summon', w: 1, cd: 2.6, id: 'ss_tick', n: 6, max: 10 }, ENRAGE ] } ] });

  // ================================================================ QUARRY (sunquarry): golden sandstone, columns, timber, torches
  const SANDST = ['#fff0c0', '#e0b060', '#906020'], STONE = ['#e8dcc0', '#a89870', '#5a4a30'], SCORP = ['#ffd890', '#c88a30', '#6a4010'];
  E.sq_scorpion = leaper({ spr: 'sq_scorpion', hp: 1, r: .32, res: { phys: 20, fire: 15 }, blood: SCORP });
  E.sq_cutter = melee({ spr: 'sq_cutter', hp: 2.3, res: { phys: 15 }, blood: STONE });
  E.sq_devil = phaser({ spr: 'sq_devil', elem: 'phys', fly: 4, res: { phys: 25, cold: -15 }, blood: SANDST });
  E.sq_slinger = lobber({ spr: 'sq_slinger', elem: 'phys', res: { phys: 15 }, atk: { range: 7.5, cd: 3, r: 1.3, mult: 1, pool: 0, poolMult: 0 }, blood: STONE });
  B.sq_colossus = boss({ idle: 'heave', spr: 'boss_colossus', sp: 1.4, r: 1.05, elem: 'fire', res: { phys: 30, fire: 30, cold: -20 }, blood: SANDST,
    phases: [
      { at: 1, sp: 1.4, moves: [
        { use: 'slam', w: 3, cd: 2.6, at: 'player', r: 2.4, delay: .9, mult: 2.6, elem: 'phys', shock: 1 },
        { use: 'fissure', w: 2, cd: 2.6, lines: 3, fan: .5, len: 10, r: .8, mult: 1.7, elem: 'phys', col: 'sand' },
        { use: 'toss', w: 2, cd: 2.6, obj: 'rock', n: 3, r: 1.3, mult: 1.4, elem: 'phys', col: 'sand', snd: 'boom' } ] },
      { at: .6, sp: 1.6, moves: [
        { use: 'beam', w: 3, cd: 3.2, beams: 2, len: 10, dur: 2.6, rotSpeed: 1.1, windup: 1, mult: 1.6, elem: 'fire' },
        { use: 'meteor', w: 2, cd: 3.4, n: 4, gap: .4, delay: 1.4, r: 2.2, mult: 2.4, elem: 'phys' },
        { use: 'slam', w: 2, cd: 2.4, at: 'self', r: 3, delay: .9, mult: 2.4, elem: 'phys', shock: 2 } ] },
      { at: .3, sp: 1.8, moves: [
        { use: 'teleport', w: 2, cd: 2.4, to: 'center', then: { use: 'beam', beams: 4, len: 13, dur: 4, rotSpeed: .7, windup: 1.1, mult: 2, elem: 'fire' } },
        { use: 'fissure', w: 3, cd: 2.4, lines: 6, fan: 3.14, len: 11, r: .8, mult: 1.6, elem: 'phys', col: 'sand' },
        { use: 'meteor', w: 2, cd: 3, n: 6, gap: .35, delay: 1.3, r: 2.2, mult: 2.4, elem: 'phys' }, ENRAGE ] } ] });

  // ================================================================ ASTRAL PLANE (timerift): framed tiles floating in black, stars that scroll
  const AMBER = ['#fff0c0', '#ffb040', '#a05010'], VIOLET = ['#f0d0ff', '#a060f0', '#401880'], STARC = ['#ffffff', '#c0d8ff', '#4060a0'];
  E.tr_hand = swarm({ spr: 'tr_hand', hp: .36, sp: 3.8, fly: 7, elem: 'light', res: { light: 20 }, blood: AMBER });
  E.tr_hourglass = turret({ spr: 'tr_hourglass', elem: 'light', res: { light: 30, phys: 15 }, atk: { cd: 2.6, pattern: 'ring', count: 8, speed: 5.5, mult: .7, gfx: GFX(AMBER, 2, 'orb') }, light: ['#ffb040', 14, .35], blood: AMBER });
  E.tr_echo = phaser({ spr: 'tr_echo', elem: 'shadow', res: { shadow: 30 }, blood: VIOLET });
  E.tr_jelly = caster({ spr: 'tr_jelly', elem: 'cold', fly: 8, res: { cold: 30 }, light: ['#c0d8ff', 16, .35], blood: STARC });
  // his signature: REWIND -- he jumps back to where he stood 3 s ago and takes back some of the damage you did since
  B.tr_hourthief = boss({ idle: 'float', spr: 'boss_hourthief', sp: 1.8, r: .85, elem: 'shadow', res: { shadow: 35, light: 15, phys: -15 }, blood: VIOLET,
    phases: [
      { at: 1, sp: 1.8, moves: [
        { use: 'rewind', w: 2, cd: 4, back: 3, windup: .8, ring: 12, heal: .02, elem: 'shadow' },
        { use: 'checker', w: 3, cd: 2.8, size: 3, cell: 1.7, gap: 1.05, delay: 1, mult: 1.5, elem: 'light', col: 'gold' },
        { use: 'orbs', w: 2, cd: 2.6, n: 3, speed: 2.6, life: 6, mult: 1.1, elem: 'shadow' } ] },
      { at: .6, sp: 2, moves: [
        { use: 'rewind', w: 3, cd: 3.4, back: 3, windup: .7, ring: 16, heal: .03, elem: 'shadow', then: { use: 'spiral', arms: 3, rate: 7, speed: 4.4, dur: 2.4, mult: .6, elem: 'shadow' } },
        { use: 'checker', w: 2, cd: 2.6, size: 4, cell: 1.6, gap: 1, delay: .9, mult: 1.5, elem: 'light', col: 'gold' },
        { use: 'summon', w: 1, cd: 2.8, id: 'tr_echo', n: 2, max: 4 } ] },
      { at: .3, sp: 2.2, moves: [
        { use: 'rewind', w: 3, cd: 3, back: 3, windup: .6, ring: 20, heal: .04, elem: 'shadow', then: { use: 'ring', n: 20, speed: 4.4, mult: .6, rings: 2, gap: .45, elem: 'light' } },
        { use: 'teleport', w: 2, cd: 2.2, to: 'far', then: { use: 'volley', n: 9, spread: .9, speed: 7.5, mult: .7, elem: 'shadow', bursts: 2, gap: .3 } },
        { use: 'spiral', w: 2, cd: 2.4, arms: 4, rate: 8, speed: 4.6, dur: 3.2, mult: .6, elem: 'shadow' }, ENRAGE ] } ] });

  // ================================================================ INFERNO (torment): raw red rock, lava rivers, bloody steel, spikes
  const LAVA = ['#ffe0a0', '#ff6a20', '#a01808'], STEELR = ['#d0a0a0', '#7a3a3a', '#3a1010'], IMP = ['#ff9070', '#d02a1a', '#5a0a08'];
  E.tm_imp = swarm({ spr: 'tm_imp', hp: .38, sp: 3.7, elem: 'fire', res: { fire: 40, cold: -20 }, light: ['#ff6a20', 10, .3], blood: IMP });
  E.tm_sinner = melee({ spr: 'tm_sinner', hp: 2.4, res: { fire: 30, phys: 10 }, blood: IMP });
  E.tm_hound = charger({ spr: 'tm_hound', elem: 'fire', res: { fire: 35, phys: 15 }, blood: STEELR });
  E.tm_spitter = lobber({ spr: 'tm_spitter', elem: 'fire', res: { fire: 45, cold: -25 }, atk: { range: 7.5, cd: 3, r: 1.3, mult: .8, pool: 3.5, poolMult: .55 }, light: ['#ff6a20', 18, .4], blood: LAVA });
  B.tm_warden = boss({ idle: 'heave', spr: 'boss_pitwarden', sp: 1.6, r: 1, elem: 'fire', res: { fire: 40, phys: 25, cold: -25 }, blood: STEELR,
    phases: [
      { at: 1, sp: 1.6, moves: [
        { use: 'anchor', w: 3, cd: 2.6, len: 10, mult: 1.8, n: 1, elem: 'fire' },
        { use: 'brand', w: 2, cd: 2.8, n: 2, gap: 1, follow: 2, lock: .55, r: 2, mult: 2.2, elem: 'fire', pool: { dur: 4, mult: .45 } },
        { use: 'summon', w: 1, cd: 2.6, id: 'tm_imp', n: 5, max: 10 } ] },
      { at: .6, sp: 1.8, moves: [
        { use: 'fissure', w: 3, cd: 2.6, lines: 4, fan: .6, len: 10, r: .8, mult: 1.7, elem: 'fire', col: 'fire' },
        { use: 'anchor', w: 2, cd: 2.4, len: 11, mult: 1.8, n: 2, gap: .5, elem: 'fire' },
        { use: 'charge', w: 2, cd: 2.6, windup: .75, speed: 14, mult: 2.3, len: 13, trail: { elem: 'fire', dur: 6, mult: .5 } } ] },
      { at: .3, sp: 2, moves: [
        { use: 'meteor', w: 0, once: true, n: 5, gap: .4, delay: 1.4, r: 2.6, mult: 2.8, elem: 'fire', pool: { dur: 10, mult: .55 } },
        { use: 'brand', w: 3, cd: 2.4, n: 3, gap: .9, follow: 2, lock: .5, r: 2, mult: 2.2, elem: 'fire', pool: { dur: 4, mult: .45 } },
        { use: 'fissure', w: 2, cd: 2.4, lines: 6, fan: 3.14, len: 11, r: .8, mult: 1.6, elem: 'fire', col: 'fire' }, ENRAGE ] } ] });

  // ================================================================ UNDERGROWTH: black-green moss, trees bleeding red sap, gargoyles, blood pools
  const MOSS = ['#80a060', '#2a4a24', '#0a1808'], SAPC = ['#ff9080', '#d02020', '#600808'], GARG = ['#a0a8a0', '#5a625a', '#24282a'];
  E.ug_crawler = swarm({ spr: 'ug_crawler', hp: .4, sp: 3.2, res: { phys: 10, fire: -25 }, blood: MOSS });
  E.ug_leech = leaper({ spr: 'ug_leech', hp: .9, r: .28, elem: 'shadow', res: { shadow: 25 }, blood: SAPC });
  E.ug_gargoyle = melee({ spr: 'ug_gargoyle', hp: 2.6, sp: 1.05, res: { phys: 30, shadow: 15, fire: -10 }, blood: GARG });
  E.ug_thorn = turret({ spr: 'ug_thorn', res: { phys: 20, fire: -30 }, atk: { cd: 2.3, pattern: 'aim', count: 3, speed: 7.5, mult: .8, gfx: GFX(SAPC, 2, 'shard') }, blood: SAPC });
  B.ug_oak = boss({ idle: 'sway', spr: 'boss_bleedingoak', sp: 1.4, r: 1.05, elem: 'shadow', res: { shadow: 30, phys: 25, fire: -35 }, blood: SAPC,
    phases: [
      { at: 1, sp: 1.4, moves: [
        { use: 'fissure', w: 3, cd: 2.6, lines: 3, fan: .5, len: 10, r: .8, mult: 1.7, elem: 'shadow', col: 'sap' },
        { use: 'pools', w: 2, cd: 2.4, n: 3, r: 1.3, dur: 6, mult: .55, elem: 'shadow', col: 'sap', at: 'player' },
        { use: 'summon', w: 1, cd: 2.6, id: 'ug_crawler', n: 5, max: 10 } ] },
      { at: .6, sp: 1.6, moves: [
        { use: 'drain', w: 2, cd: 3, windup: .55, dur: 2.6, len: 7.5, mult: 1.2, heal: .004 },
        { use: 'chase', w: 3, cd: 2.6, n: 7, gap: .32, r: 1.2, mult: 1.5, elem: 'shadow', col: 'sap' },
        { use: 'fissure', w: 2, cd: 2.4, lines: 4, fan: .7, len: 11, r: .8, mult: 1.7, elem: 'shadow', col: 'sap' } ] },
      { at: .3, sp: 1.8, moves: [
        { use: 'slam', w: 2, cd: 2.4, at: 'self', r: 3.2, delay: .9, mult: 2.4, elem: 'phys', shock: 2 },
        { use: 'fissure', w: 3, cd: 2.2, lines: 6, fan: 3.14, len: 11, r: .8, mult: 1.6, elem: 'shadow', col: 'sap' },
        { use: 'chase', w: 2, cd: 2.4, n: 9, gap: .28, r: 1.2, mult: 1.5, elem: 'shadow', col: 'sap' },
        { use: 'summon', w: 1, cd: 2.8, id: 'ug_gargoyle', n: 1, max: 2 }, ENRAGE ] } ] });

  // ================================================================ ABSTRACT (vaporwave): neon grid, columns, Win95, busts, a synth sun
  const NEON = ['#ffe0f8', '#ff70d0', '#a030a0'], WIN = ['#ffffff', '#c0c0c0', '#808080'], TEAL = ['#d0fff4', '#40e0d0', '#108080'];
  E.vw_cursor = swarm({ spr: 'vw_cursor', hp: .34, sp: 3.9, elem: 'light', res: { light: 20 }, blood: WIN });
  E.vw_dolphin = leaper({ spr: 'vw_dolphin', hp: 1, elem: 'cold', res: { cold: 25 }, blood: TEAL });
  E.vw_popup = turret({ spr: 'vw_popup', elem: 'light', res: { light: 25, phys: 15 }, atk: { cd: 2.2, pattern: 'aim', count: 3, speed: 7.5, mult: .8, gfx: GFX(NEON, 2, 'bolt') }, blood: WIN });
  E.vw_bust = phaser({ spr: 'vw_bust', elem: 'light', res: { light: 25, phys: 20 }, blood: NEON });
  // his signature: BOUNCE -- he bounces round the arena like an old screensaver, a new colour every bounce (def.tint repaints his logo)
  B.vw_screensaver = boss({ idle: 'float', spr: 'boss_screensaver', sp: 1.7, r: .9, elem: 'light', res: { light: 35, cold: 15, phys: -10 }, blood: NEON,
    tint: [[17, 26, 20, 1], [14, 27, 26, 2], [17, 29, 20, 1]],   // the logo disc on his screen (js/art/sprites_mapfoes5.js)
    phases: [
      { at: 1, sp: 1.7, moves: [
        { use: 'bounce', w: 3, cd: 3, dur: 3.5, speed: 7, mult: 1.6, corner: 14, elem: 'light', col: 'pink' },
        { use: 'orbs', w: 2, cd: 2.6, n: 3, speed: 2.6, life: 6, mult: 1.1, elem: 'light' },
        { use: 'summon', w: 1, cd: 2.6, id: 'vw_cursor', n: 5, max: 10 } ] },
      { at: .6, sp: 1.9, moves: [
        { use: 'bounce', w: 3, cd: 2.8, dur: 4.5, speed: 8, mult: 1.6, corner: 18, elem: 'light', col: 'pink' },
        { use: 'lasergrid', w: 2, cd: 2.8, n: 4, gap: 2, dir: 'x', waves: 2, wgap: .9, len: 20, mult: 1.5, elem: 'light', col: 'pink' },
        { use: 'checker', w: 2, cd: 2.8, size: 3, cell: 1.7, gap: 1, delay: 1, mult: 1.5, elem: 'light', col: 'pink' } ] },
      { at: .3, sp: 2.1, moves: [
        { use: 'bounce', w: 4, cd: 2.4, dur: 5, speed: 9.5, mult: 1.7, corner: 22, elem: 'light', col: 'pink' },
        { use: 'lasergrid', w: 2, cd: 2.6, n: 5, gap: 1.8, dir: 'x', waves: 3, wgap: .8, len: 20, mult: 1.5, elem: 'light', col: 'pink' },
        { use: 'orbs', w: 2, cd: 2.4, n: 5, speed: 2.8, life: 6, mult: 1, elem: 'light' }, ENRAGE ] } ] });
})();
