// Lanternwitch — MAP FOES batch 3a: native monsters + rulers for Rice Paddy (paddy), Residence (palace), Parking Garage, Pier,
// Quarantine, Fleet (redsteel), Gamer (rgb), Scrapyard (scrapheap); and rulers only for Wooden Fortress + Ice Cream Parlor (their
// monsters live in js/data/bosses_signature.js). Ids + numbers only.
// Text (names, titles): js/text/en_mapfoes.js.  Sprites: js/art/sprites_mapfoes4.js.  Wired in js/data/maps.js AREA_DEFS (`extra`, `bosses`).
// quiet: true = the ruler never shouts lines. Map rulers are normalised (js/maps.js): boss hp/dmg here are 1.
// Moves (boomerang, anchor, lasergrid, ...): js/boss_moves_maps.js + js/boss_moves.js.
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

  // ================================================================ RICE PADDY (paddy): flooded terraces, seedlings, bunds
  const MUD = ['#c8b080', '#8a6a40', '#4a3420'], RICE = ['#f0ffd0', '#a0e060', '#4a8a28'], KOI = ['#fff0e0', '#ff7a30', '#c03010'], WATER = ['#e0f8ff', '#80c8e8', '#3a7aa8'];
  E.pd_frog = leaper({ spr: 'pd_frog', hp: .9, r: .3, elem: 'cold', res: { cold: 25 }, blood: RICE });
  E.pd_koi = swarm({ spr: 'pd_koi', hp: .38, sp: 3.6, elem: 'cold', res: { cold: 30, fire: -15 }, blood: KOI });
  E.pd_scarecrow = melee({ spr: 'pd_scarecrow', hp: 2.3, res: { phys: 15, fire: -30 }, blood: MUD });
  E.pd_kappa = phaser({ spr: 'pd_kappa', elem: 'cold', res: { cold: 30 }, atk: { range: .7, cd: 1.1, fade: 2 }, blood: WATER });
  // his signature: BOOMERANG -- two sickles thrown out on a curve that cut you again on their way home
  B.pd_kami = boss({ idle: 'sway', spr: 'boss_kami', sp: 1.9, r: .85, elem: 'phys', res: { phys: 15, cold: 20, fire: -20 }, blood: RICE,
    phases: [
      { at: 1, sp: 1.9, moves: [
        { use: 'boomerang', w: 4, cd: 2.4, n: 2, spread: .45, len: 8, speed: 9, curve: 1.1, mult: 1.4 },
        { use: 'fissure', w: 2, cd: 2.8, lines: 3, fan: .5, len: 9, mult: 1.5, elem: 'cold', col: 'cold' },
        { use: 'summon', w: 1, cd: 2.6, id: 'pd_koi', n: 4, max: 8 } ] },
      { at: .6, sp: 2.1, moves: [
        { use: 'boomerang', w: 4, cd: 2.2, n: 3, spread: .6, len: 9, speed: 9.5, curve: 1.2, mult: 1.35 },
        { use: 'whirl', w: 2, cd: 2.8, dur: 2.4, speed: 3.4, r: 1.6, mult: .75, spit: .3, spitMult: .5 },
        { use: 'rain', w: 2, cd: 2.6, n: 10, r: 1.1, delay: .9, spreadR: 5, dur: 2.2, mult: 1.5, elem: 'cold', track: true } ] },
      { at: .3, sp: 2.3, moves: [
        { use: 'boomerang', w: 4, cd: 2, n: 5, spread: 1, len: 10, speed: 10, curve: 1.3, mult: 1.3 },
        { use: 'whirl', w: 2, cd: 2.6, dur: 2.6, speed: 3.8, r: 1.7, mult: .8, spit: .25, spitMult: .5 },
        { use: 'fissure', w: 2, cd: 2.6, lines: 5, fan: .7, len: 10, mult: 1.5, elem: 'cold', col: 'cold' }, ENRAGE ] } ] });

  // ================================================================ RESIDENCE (palace): gold-veined marble, arcades, a blue pool
  const MARBLE = ['#ffffff', '#e8e0d4', '#a89a88'], GILT = ['#fff8c0', '#f0c040', '#a07010'], PLUME = ['#80ffe0', '#2a9ad8', '#1a4a90'], MAROON = ['#e08080', '#8a2a3a', '#4a1020'];
  E.pl_peacock = ranged({ spr: 'pl_peacock', elem: 'light', res: { light: 20 }, atk: shot(PLUME, 5, .5, .55, 2, 'shard', 7.5), blood: PLUME });
  E.pl_caryatid = melee({ spr: 'pl_caryatid', hp: 2.6, sp: 1.05, res: { phys: 25, light: 10, cold: -15 }, blood: MARBLE });
  E.pl_courtier = caster({ spr: 'pl_courtier', elem: 'light', res: { light: 30 }, atk: { range: 8.5, cd: 3, delay: 1, r: 1.5, mult: 1.5, count: 2 }, light: ['#fff0a0', 18, .3], blood: MAROON });
  E.pl_halberdier = charger({ spr: 'pl_halberdier', res: { phys: 20 }, blood: GILT });
  B.pl_empress = boss({ idle: 'breathe', spr: 'boss_empress', sp: 1.6, r: .85, elem: 'light', res: { light: 35, phys: 15, shadow: -20 }, blood: MARBLE,
    phases: [
      { at: 1, sp: 1.6, moves: [
        { use: 'checker', w: 3, cd: 2.8, size: 3, cell: 1.7, gap: 1.05, delay: 1, mult: 1.5, elem: 'light', col: 'gold' },
        { use: 'volley', w: 2, cd: 2, n: 7, spread: .8, speed: 7, mult: .7, elem: 'light', bursts: 2, gap: .35 },
        { use: 'summon', w: 1, cd: 3, id: 'pl_caryatid', n: 2, max: 3 } ] },
      { at: .6, sp: 1.8, moves: [
        { use: 'typewriter', w: 3, cd: 2.8, rows: 3, cols: 11, rowGap: 2.3, gap: .075, mult: 1.6, elem: 'light' },
        { use: 'beam', w: 2, cd: 3.2, beams: 2, len: 9, dur: 2.6, rotSpeed: 1.1, windup: .9, mult: 1.5, elem: 'light' },
        { use: 'summon', w: 1, cd: 2.8, id: 'pl_peacock', n: 2, max: 4 } ] },
      { at: .3, sp: 2, moves: [
        { use: 'teleport', w: 3, cd: 2, to: 'center', then: { use: 'beam', beams: 4, len: 13, dur: 4, rotSpeed: .7, windup: 1.1, mult: 2, elem: 'light' } },
        { use: 'checker', w: 2, cd: 2.6, size: 4, cell: 1.6, gap: 1, delay: .9, mult: 1.5, elem: 'light', col: 'gold' },
        { use: 'ring', w: 2, cd: 2.4, n: 22, speed: 4.4, mult: .65, rings: 2, gap: .45, twist: .25, elem: 'light' }, ENRAGE ] } ] });

  // ================================================================ PARKING GARAGE: concrete decks, lane paint, parked cars
  const CONE = ['#ffd0a0', '#ff7a20', '#c04010'], OIL = ['#5a5a66', '#2a2a32', '#0a0a10'], FUME = ['#e0e4e8', '#a0a8b0', '#5a6068'], COIN = ['#fff8d0', '#f0d040', '#a08010'];
  E.pg_cone = swarm({ spr: 'pg_cone', hp: .4, res: { phys: 10 }, blood: CONE });
  E.pg_hubcap = charger({ spr: 'pg_hubcap', hp: 1, r: .34, res: { phys: 20, light: -15 }, blood: FUME });
  E.pg_meter = turret({ spr: 'pg_meter', res: { phys: 25 }, atk: { cd: 2.2, pattern: 'aim', count: 3, speed: 8, mult: .8, gfx: GFX(COIN, 2, 'orb') }, blood: COIN });
  E.pg_fumes = phaser({ spr: 'pg_fumes', elem: 'shadow', fly: 6, res: { shadow: 25, phys: 20 }, blood: FUME });
  // his signature: the tow hook (anchor) -- hurled at you on a cable and hauled back
  B.pg_towtruck = boss({ idle: 'heave', spr: 'boss_towtruck', sp: 2, r: .95, elem: 'phys', res: { phys: 25, fire: 15, light: -20 }, blood: OIL,
    phases: [
      { at: 1, sp: 2, moves: [
        { use: 'anchor', w: 3, cd: 2.6, len: 10, mult: 1.8, n: 1 },
        { use: 'charge', w: 3, cd: 2.6, windup: .8, speed: 14, mult: 2.2, len: 13, trail: { elem: 'fire', dur: 4, mult: .45 } },
        { use: 'summon', w: 1, cd: 2.8, id: 'pg_cone', n: 5, max: 10 } ] },
      { at: .6, sp: 2.2, moves: [
        { use: 'anchor', w: 3, cd: 2.4, len: 11, mult: 1.8, n: 2, gap: .5 },
        { use: 'charge', w: 3, cd: 2.2, windup: .7, speed: 15, mult: 2.2, len: 14, trail: { elem: 'fire', dur: 4.5, mult: .45 } },
        { use: 'toss', w: 2, cd: 2.6, obj: 'barrel', n: 3, r: 1.3, mult: 1.3, elem: 'fire', snd: 'boom', pool: { r: 1.3, dur: 5, mult: .45 } },
        { use: 'lasergrid', w: 2, cd: 3, n: 4, gap: 2.2, dir: 'h', len: 20, mult: 1.5, elem: 'light', col: 'gold' } ] },
      { at: .3, sp: 2.4, moves: [
        { use: 'pull', w: 2, cd: 3, dur: 1.4, str: 2.4, then: { use: 'anchor', len: 9, mult: 1.9, n: 1 } },
        { use: 'charge', w: 3, cd: 2, windup: .6, speed: 16, mult: 2.3, len: 15, trail: { elem: 'fire', dur: 5, mult: .5 } },
        { use: 'lasergrid', w: 2, cd: 2.8, n: 4, gap: 2.2, dir: 'x', waves: 2, wgap: 1, len: 20, mult: 1.5, elem: 'light', col: 'gold' }, ENRAGE ] } ] });

  // ================================================================ PIER: night harbour, containers, timber docks
  const CRAB = ['#ffc0a0', '#e05030', '#801c10'], SEA = ['#a0e0f0', '#2a7a9a', '#0c3448'], INK = ['#6a6a90', '#2a2a44', '#0a0a14'], LAMP = ['#fffcd0', '#ffe070', '#c89a20'];
  E.pr_crab = swarm({ spr: 'pr_crab', hp: .45, r: .28, res: { phys: 20 }, blood: CRAB });
  E.pr_docker = melee({ spr: 'pr_docker', hp: 2.3, res: { phys: 15, cold: 15 }, blood: SEA });
  E.pr_urchin = exploder({ spr: 'pr_urchin', elem: 'cold', res: { cold: 30 }, atk: { fuse: .6, r: 1.8, mult: 2 }, blood: INK });
  E.pr_angler = caster({ spr: 'pr_angler', elem: 'light', res: { light: 25, cold: 20 }, light: ['#ffe070', 22, .45], blood: SEA });
  B.pr_harbourthing = boss({ idle: 'sway', spr: 'boss_harbourthing', sp: 1.5, r: 1, elem: 'cold', res: { cold: 40, shadow: 20, fire: -20 }, blood: INK,
    phases: [
      { at: 1, sp: 1.5, moves: [
        { use: 'fissure', w: 3, cd: 2.6, lines: 3, fan: .5, len: 10, r: .8, mult: 1.7, elem: 'cold', col: 'cold' },
        { use: 'bubbles', w: 2, cd: 2.4, n: 8, speed: 2.2, pop: 1.1, r: 1.3, elem: 'cold', spread: 1.2 },
        { use: 'summon', w: 1, cd: 2.6, id: 'pr_crab', n: 5, max: 10 } ] },
      { at: .6, sp: 1.7, moves: [
        { use: 'spew', w: 2, cd: 3.2, windup: .8, dur: 2.2, cone: .75, len: 7.5, mult: .45, elem: 'shadow', col: 'ink', poolEvery: 2 },
        { use: 'fissure', w: 3, cd: 2.4, lines: 4, fan: .7, len: 11, r: .8, mult: 1.7, elem: 'cold', col: 'cold' },
        { use: 'anchor', w: 2, cd: 2.8, len: 10, mult: 1.7, n: 2, gap: .5 } ] },
      { at: .3, sp: 1.9, moves: [
        { use: 'pull', w: 2, cd: 3, dur: 1.6, str: 2.5, elem: 'cold', then: { use: 'ring', n: 20, speed: 4.4, mult: .65, elem: 'cold', rings: 2, gap: .45, twist: .2 } },
        { use: 'fissure', w: 3, cd: 2.2, lines: 6, fan: 3.14, len: 10, r: .8, mult: 1.6, elem: 'cold', col: 'cold' },
        { use: 'bubbles', w: 2, cd: 2.2, n: 14, speed: 2.4, pop: 1.2, r: 1.4, elem: 'cold', spread: 3.14 }, ENRAGE ] } ] });

  // ================================================================ QUARANTINE: a big house eaten by white mould
  const MOULD = ['#ffffff', '#e0e8d8', '#9aa890'], SPORE = ['#f0ffc0', '#c0d870', '#6a8030'], ROT = ['#b09080', '#6a4a3a', '#3a2418'];
  E.qt_crawler = swarm({ spr: 'qt_crawler', hp: .38, sp: 3.2, res: { phys: 10, fire: -25 }, blood: MOULD });
  E.qt_spore = exploder({ spr: 'qt_spore', elem: 'phys', fly: 6, res: { fire: -30 }, atk: { fuse: .7, r: 1.9, mult: 1.9 }, blood: SPORE });
  E.qt_patient = melee({ spr: 'qt_patient', hp: 2.2, sp: 1.1, res: { shadow: 20, fire: -20 }, blood: ROT });
  E.qt_moth = ranged({ spr: 'qt_moth', fly: 8, elem: 'phys', atk: shot(SPORE, 3, .35, .6, 2, 'orb', 6.5), blood: MOULD });
  B.qt_mouldmother = boss({ idle: 'breathe', spr: 'boss_mouldmother', sp: 1.5, r: .9, elem: 'phys', res: { phys: 15, shadow: 25, fire: -30 }, blood: MOULD,
    phases: [
      { at: 1, sp: 1.5, moves: [
        { use: 'pools', w: 2, cd: 2.4, n: 3, r: 1.3, dur: 5, mult: .55, elem: 'phys', at: 'player' },
        { use: 'brood', w: 3, cd: 2.8, n: 3, max: 6, hatch: 4, id: 'qt_crawler', into: 2 },
        { use: 'volley', w: 2, cd: 2, n: 6, spread: .7, speed: 6, mult: .7, elem: 'phys', bursts: 2, gap: .35 } ] },
      { at: .6, sp: 1.7, moves: [
        { use: 'spew', w: 3, cd: 3.2, windup: .8, dur: 2.2, cone: .75, len: 7.5, mult: .45, elem: 'phys', col: 'green', poolEvery: 2 },
        { use: 'spiral', w: 2, cd: 2.6, arms: 3, rate: 7, speed: 4.2, dur: 3.2, mult: .6, elem: 'phys' },
        { use: 'brood', w: 2, cd: 2.8, n: 4, max: 8, hatch: 4, id: 'qt_spore', into: 1 } ] },
      { at: .3, sp: 1.9, moves: [
        { use: 'bloat', w: 0, once: true, windup: 1.3, r: 2.4, n: 14, speed: 3.5, mult: 1.6, pmult: .55, elem: 'phys', pools: 3 },
        { use: 'spiral', w: 3, cd: 2.4, arms: 4, rate: 8, speed: 4.4, dur: 3.4, mult: .6, elem: 'phys' },
        { use: 'pools', w: 2, cd: 2.2, n: 5, r: 1.4, dur: 5, mult: .55, elem: 'phys', at: 'player' }, ENRAGE ] } ] });

  // ================================================================ FLEET (redsteel): red steel decks hanging from the sky
  const RED = ['#ffb0a0', '#c83020', '#5a1008'], BRASS = ['#fff0b0', '#d8a830', '#7a5010'], NAVYC = ['#a0b8e0', '#3a5a9a', '#1a2a5a'];
  E.rs_deckhand = melee({ spr: 'rs_deckhand', hp: 2.2, res: { phys: 15 }, blood: RED });
  E.rs_gunner = ranged({ spr: 'rs_gunner', elem: 'fire', res: { fire: 20 }, atk: shot(['#ffe0a0', '#ff8030', '#a02010'], 1, 0, 1.3, 3, 'orb', 8), blood: NAVYC });
  E.rs_mine = exploder({ spr: 'rs_mine', fly: 10, sp: 2.4, res: { fire: 20 }, blood: RED });
  E.rs_harpooner = charger({ spr: 'rs_harpooner', res: { phys: 15, cold: 15 }, blood: NAVYC });
  B.rs_admiral = boss({ idle: 'heave', spr: 'boss_admiral', sp: 1.7, r: .9, elem: 'fire', res: { fire: 30, phys: 20, cold: -20 }, blood: RED,
    phases: [
      { at: 1, sp: 1.7, moves: [
        { use: 'volley', w: 3, cd: 2, n: 7, spread: .7, speed: 7.5, mult: .7, elem: 'fire', bursts: 2, gap: .3 },
        { use: 'meteor', w: 2, cd: 3.2, n: 3, gap: .45, delay: 1.4, r: 2.2, mult: 2.4, elem: 'fire' },
        { use: 'summon', w: 1, cd: 2.8, id: 'rs_deckhand', n: 2, max: 4 } ] },
      { at: .6, sp: 1.9, moves: [
        { use: 'typewriter', w: 3, cd: 2.8, rows: 3, cols: 11, rowGap: 2.3, gap: .07, mult: 1.6, elem: 'fire' },
        { use: 'anchor', w: 2, cd: 2.6, len: 10, mult: 1.8, n: 2, gap: .5 },
        { use: 'gust', w: 2, cd: 3.4, dur: 2.2, str: 2.8 },
        { use: 'summon', w: 1, cd: 2.8, id: 'rs_mine', n: 3, max: 6 } ] },
      { at: .3, sp: 2.1, moves: [
        { use: 'meteor', w: 0, once: true, n: 6, gap: .35, delay: 1.4, r: 2.4, mult: 2.6, elem: 'fire', pool: { dur: 8, mult: .5 } },
        { use: 'typewriter', w: 3, cd: 2.4, rows: 4, cols: 12, rowGap: 2.1, gap: .065, mult: 1.6, elem: 'fire' },
        { use: 'volley', w: 2, cd: 1.8, n: 9, spread: .9, speed: 8, mult: .7, elem: 'fire', bursts: 3, gap: .3 }, ENRAGE ] } ] });

  // ================================================================ GAMER (rgb): wireframe trusses, fibre bundles, a giant RGB keyboard
  const RGBC = ['#ff4060', '#40ff80', '#4080ff'], PLAS = ['#e0e0f0', '#5a5a70', '#1a1a24'], FIBRE = ['#ffffff', '#ff60e0', '#6020c0'];
  E.rg_mouse = swarm({ spr: 'rg_mouse', hp: .4, sp: 3.6, elem: 'light', res: { light: 20 }, blood: PLAS });
  E.rg_keycap = leaper({ spr: 'rg_keycap', hp: 1, res: { phys: 20 }, blood: RGBC });
  E.rg_fan = turret({ spr: 'rg_fan', elem: 'light', res: { light: 30 }, atk: { cd: 2.6, pattern: 'ring', count: 8, speed: 6, mult: .7, gfx: GFX(RGBC, 2, 'bolt') }, light: ['#ff60e0', 14, .3], blood: PLAS });
  E.rg_wisp = phaser({ spr: 'rg_wisp', elem: 'light', fly: 8, res: { light: 30 }, light: ['#ff60e0', 12, .3], blood: FIBRE });
  B.rg_rig = boss({ idle: 'pulse', spr: 'boss_rig', sp: 1.6, r: .95, elem: 'light', res: { light: 35, phys: 15, cold: -15 }, blood: RGBC,
    phases: [
      { at: 1, sp: 1.6, moves: [
        { use: 'lasergrid', w: 3, cd: 2.8, n: 4, gap: 2, dir: 'v', len: 20, mult: 1.5, elem: 'light', col: 'rgb' },
        { use: 'orbs', w: 2, cd: 2.6, n: 3, speed: 2.6, life: 6, mult: 1.1, elem: 'light' },
        { use: 'summon', w: 1, cd: 2.6, id: 'rg_mouse', n: 5, max: 10 } ] },
      { at: .6, sp: 1.8, moves: [
        { use: 'checker', w: 3, cd: 2.8, size: 3, cell: 1.7, gap: 1, delay: 1, mult: 1.5, elem: 'light', col: 'rgb' },
        { use: 'spiral', w: 2, cd: 2.6, arms: 3, rate: 7, speed: 4.4, dur: 3.2, mult: .6, elem: 'light' },
        { use: 'lasergrid', w: 2, cd: 2.8, n: 4, gap: 2, dir: 'x', waves: 2, wgap: .9, len: 20, mult: 1.5, elem: 'light', col: 'rgb' } ] },
      { at: .3, sp: 2, moves: [
        { use: 'beam', w: 2, cd: 3, beams: 3, len: 11, dur: 3, rotSpeed: 1.1, windup: .9, mult: 1.6, elem: 'light' },
        { use: 'lasergrid', w: 3, cd: 2.4, n: 5, gap: 1.8, dir: 'x', waves: 3, wgap: .8, len: 20, mult: 1.5, elem: 'light', col: 'rgb' },
        { use: 'spiral', w: 2, cd: 2.4, arms: 4, rate: 8, speed: 4.6, dur: 3.4, mult: .6, elem: 'light' }, ENRAGE ] } ] });

  // ================================================================ SCRAPYARD (scrapheap): heaps of crushed metal, rust, burning drums, oil
  const RUST = ['#f0a070', '#b0502a', '#5a2410'], SCRAP = ['#d0d4dc', '#8a8e98', '#3e424a'], FIRE = ['#ffe0a0', '#ff7a20', '#b02810'];
  E.sh_rat = swarm({ spr: 'sh_rat', hp: .38, sp: 3.6, res: { phys: 10 }, blood: RUST });
  E.sh_drum = exploder({ spr: 'sh_drum', elem: 'fire', sp: 2.6, res: { fire: 40 }, atk: { fuse: .6, r: 2, mult: 2.1 }, light: ['#ff8030', 18, .4], blood: FIRE });
  E.sh_golem = melee({ spr: 'sh_golem', hp: 2.8, sp: 1, res: { phys: 30, light: -25 }, blood: SCRAP });
  E.sh_magnet = ranged({ spr: 'sh_magnet', fly: 8, res: { phys: 15, light: -15 }, atk: shot(SCRAP, 3, .3, .65, 3, 'shard', 7.5), blood: SCRAP });
  B.sh_crusher = boss({ idle: 'heave', spr: 'boss_crusher', sp: 1.6, r: 1, elem: 'phys', res: { phys: 30, fire: 20, light: -20 }, blood: RUST,
    phases: [
      { at: 1, sp: 1.6, moves: [
        { use: 'slam', w: 3, cd: 2.6, at: 'player', r: 2.2, delay: .85, mult: 2.5, elem: 'phys', shock: 1 },
        { use: 'toss', w: 2, cd: 2.6, obj: 'barrel', n: 3, r: 1.3, mult: 1.3, elem: 'fire', snd: 'boom', pool: { r: 1.3, dur: 5, mult: .45 } },
        { use: 'summon', w: 1, cd: 2.6, id: 'sh_rat', n: 5, max: 10 } ] },
      { at: .6, sp: 1.8, moves: [
        { use: 'pull', w: 3, cd: 3, dur: 1.6, str: 2.4, elem: 'phys', then: { use: 'ring', n: 18, speed: 4.6, mult: .7, elem: 'phys', rings: 2, gap: .45, twist: .2 } },
        { use: 'slam', w: 2, cd: 2.4, at: 'player', r: 2.4, delay: .8, mult: 2.5, elem: 'phys', shock: 2 },
        { use: 'pools', w: 2, cd: 2.6, n: 4, r: 1.4, dur: 5, mult: .55, elem: 'fire', at: 'player' } ] },
      { at: .3, sp: 2, moves: [
        { use: 'charge', w: 3, cd: 2.4, windup: .7, speed: 14, mult: 2.4, len: 14, trail: { elem: 'fire', dur: 5, mult: .5 } },
        { use: 'pull', w: 2, cd: 2.8, dur: 1.4, str: 2.6, elem: 'phys', then: { use: 'slam', at: 'self', r: 3, delay: .75, mult: 2.4, elem: 'phys', shock: 2 } },
        { use: 'toss', w: 2, cd: 2.4, obj: 'barrel', n: 5, r: 1.3, mult: 1.3, elem: 'fire', snd: 'boom', pool: { r: 1.3, dur: 5, mult: .45 } }, ENRAGE ] } ] });

  // ================================================================ WOODEN FORTRESS (ruler only; skulls in js/data/bosses_signature.js)
  const BONE = ['#f0f0f4', '#c8c8d0', '#6a6a76'];
  B.fs_baron = boss({ idle: 'breathe', spr: 'boss_skullbaron', sp: 1.7, r: .9, elem: 'shadow', res: { shadow: 35, phys: 15, light: -25 }, blood: BONE,
    phases: [
      { at: 1, sp: 1.7, moves: [
        { use: 'summon', w: 2, cd: 2.6, id: 'fs_skull', n: 5, max: 10 },
        { use: 'charge', w: 3, cd: 2.6, windup: .8, speed: 13, mult: 2.2, len: 12 },
        { use: 'volley', w: 2, cd: 2, n: 7, spread: .8, speed: 7, mult: .7, elem: 'shadow', bursts: 2, gap: .35 } ] },
      { at: .6, sp: 1.9, moves: [
        { use: 'toss', w: 2, cd: 2.6, obj: 'rock', n: 4, r: 1.3, mult: 1.3, elem: 'fire', snd: 'boom', pool: { r: 1.2, dur: 4, mult: .45 } },
        { use: 'slam', w: 3, cd: 2.4, at: 'player', r: 2.2, delay: .8, mult: 2.5, elem: 'shadow', shock: 2 },
        { use: 'summon', w: 1, cd: 3, id: 'fs_skullcaller', n: 1, max: 2 } ] },
      { at: .3, sp: 2.1, moves: [
        { use: 'nova', w: 2, cd: 2.6, n: 3, speed: 4.5, width: .8, mult: 1.4, gaps: 3, elem: 'shadow' },
        { use: 'charge', w: 3, cd: 2.2, windup: .65, speed: 15, mult: 2.3, len: 14, trail: { elem: 'fire', dur: 4, mult: .5 } },
        { use: 'summon', w: 2, cd: 2.4, id: 'fs_skull', n: 7, max: 14 }, ENRAGE ] } ] });

  // ================================================================ ICE CREAM PARLOR (ruler only; ic_* monsters in js/data/bosses_signature.js)
  const CREAM = ['#fffcf0', '#ffc0c4', '#7a4a22'];
  B.ic_duke = boss({ idle: 'sway', spr: 'boss_gelatoduke', sp: 1.7, r: .9, elem: 'cold', res: { cold: 40, phys: 10, fire: -30 }, blood: CREAM,
    phases: [
      { at: 1, sp: 1.7, moves: [
        { use: 'toss', w: 3, cd: 2.4, obj: 'glob', n: 3, r: 1.3, mult: 1.3, elem: 'cold', col: 'pink', pool: { r: 1.3, dur: 5, mult: .4 } },
        { use: 'hose', w: 2, cd: 2.8, windup: .5, dur: 2.2, arc: 2, len: 7.5, mult: .55, elem: 'cold', col: 'cold' },
        { use: 'summon', w: 1, cd: 2.6, id: 'ic_cone', n: 5, max: 10 } ] },
      { at: .6, sp: 1.9, moves: [
        { use: 'rain', w: 3, cd: 2.4, n: 12, r: 1, delay: .85, spreadR: 5.5, dur: 2.4, mult: 1.5, elem: 'cold', col: 'rgb', track: true },
        { use: 'whirl', w: 2, cd: 2.8, dur: 2.4, speed: 3.4, r: 1.5, mult: .75, spit: .3, spitMult: .5 },
        { use: 'toss', w: 2, cd: 2.4, obj: 'glob', n: 4, r: 1.3, mult: 1.3, elem: 'cold', col: 'pink', pool: { r: 1.3, dur: 5, mult: .4 } } ] },
      { at: .3, sp: 2.1, moves: [
        { use: 'slam', w: 3, cd: 2.4, at: 'self', r: 3, delay: .85, mult: 2.2, elem: 'cold', shock: 1 },
        { use: 'rain', w: 2, cd: 2.2, n: 16, r: 1, delay: .8, spreadR: 6, dur: 2.6, mult: 1.5, elem: 'cold', col: 'rgb', track: true },
        { use: 'hose', w: 2, cd: 2.6, windup: .45, dur: 2.6, arc: 2.6, len: 8, mult: .6, elem: 'cold', col: 'cold' }, ENRAGE ] } ] });
})();
