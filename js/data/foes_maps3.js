// Lanternwitch — MAP FOES batch 2b: native monsters + rulers for Headquarters (geosphere), Glacier, Greenhouse, Grotto, Hoard, Infestation,
// Karst (jade), Locked City (lockcity), Reflection (mirrors), Terrace (mosaic). Ids + numbers only.
// Text (names, titles): js/text/en_mapfoes.js.  Sprites: js/art/sprites_mapfoes3.js.  Wired in js/data/maps.js AREA_DEFS (`extra`, `bosses`).
// quiet: true = the ruler never shouts lines. Map rulers are normalised (js/maps.js): boss hp/dmg here are 1.
// New moves (lasergrid, splitter, anchor, bubbles): js/boss_moves_maps.js.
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

  // ================================================================ HEADQUARTERS (geosphere)
  const PANEL = ['#d8f0d8', '#98c0a0', '#5a8068'], GOO = ['#ffd090', '#ff9a30', '#c85a10'], NAVY = ['#4a6ab0', '#2a4a90', '#1a2a5a'];
  E.gs_guard = ranged({ spr: 'gs_guard', elem: 'light', atk: shot(['#ffffe0', '#fff070', '#c8a020'], 2, .15, .75, 2, 'bolt', 10), blood: NAVY });
  E.gs_bot = swarm({ spr: 'gs_bot', hp: .5, res: { light: -25, fire: 15 }, blood: PANEL });
  E.gs_hazmat = lobber({ spr: 'gs_hazmat', elem: 'fire', res: { fire: 35, shadow: 20 }, atk: { range: 7.5, cd: 3, r: 1.4, mult: .8, pool: 3.5, poolMult: .55 }, blood: GOO });
  E.gs_camera = phaser({ spr: 'gs_camera', elem: 'light', hp: .8, res: { light: 30 }, blood: PANEL });
  B.gs_director = boss({ idle: 'heave', spr: 'boss_director', sp: 1.6, r: .95, elem: 'light', res: { light: 35, fire: 20, cold: -20 }, blood: GOO,
    phases: [
      { at: 1, sp: 1.6, moves: [
        { use: 'lasergrid', w: 3, cd: 3, n: 4, gap: 2, dir: 'h', mult: 1.5, elem: 'light', col: 'gold' },
        { use: 'lockon', w: 2, cd: 2.8, n: 1, track: 1.3, hold: .4, len: 14, mult: 2.2, elem: 'light' },
        { use: 'summon', w: 2, cd: 2.6, id: 'gs_guard', n: 2, max: 4 } ] },
      { at: .6, sp: 1.8, moves: [
        { use: 'pools', w: 2, cd: 3, n: 4, at: 'player', r: 1.4, mult: .6, dur: 5, elem: 'fire' },
        { use: 'checker', w: 3, cd: 3, cell: 1.7, size: 3, mult: 1.5, elem: 'light', col: 'gold' },
        { use: 'lockon', w: 2, cd: 2.6, n: 2, track: 1.2, hold: .4, len: 14, mult: 2.1, elem: 'light' },
        { use: 'summon', w: 1, cd: 2.6, id: 'gs_bot', n: 5, max: 10 } ] },
      { at: .3, sp: 2, moves: [
        { use: 'lasergrid', w: 3, cd: 2.6, n: 5, gap: 1.8, dir: 'x', waves: 3, wgap: .8, mult: 1.5, elem: 'light', col: 'gold' },
        { use: 'lockon', w: 2, cd: 2.4, n: 3, track: 1.1, hold: .35, len: 14, mult: 2, elem: 'light' },
        { use: 'ring', w: 2, cd: 2.4, n: 20, speed: 4.4, mult: .65, rings: 2, gap: .45, elem: 'fire' }, ENRAGE ] } ] });

  // ================================================================ GLACIER
  const ICE = ['#ffffff', '#b0e4f8', '#3c90cc'], DEEP = ['#70bce6', '#14447e', '#0a2450'], STEEL = ['#c8d0e0', '#8a96b0', '#4e5a78'];
  E.gl_mite = swarm({ spr: 'gl_mite', elem: 'cold', hp: .4, res: { cold: 40 }, blood: ICE });
  E.gl_shard = exploder({ spr: 'gl_shard', elem: 'cold', res: { cold: 50, fire: -25 }, blood: ICE });
  E.gl_drake = ranged({ spr: 'gl_drake', elem: 'cold', fly: 8, res: { cold: 40, fire: -20 }, atk: shot(ICE, 3, .3, .65, 2, 'shard', 7.5), light: ['#a0e8ff', 12, .3], blood: DEEP });
  E.gl_knight = melee({ spr: 'gl_knight', hp: 2.6, elem: 'cold', res: { cold: 40, phys: 10, fire: -20 }, blood: STEEL });
  B.gl_glacierheart = boss({ idle: 'pulse', spr: 'boss_glacierheart', sp: 1.6, r: .95, elem: 'cold', res: { cold: 50, phys: 15, fire: -25 }, blood: ICE,
    phases: [
      { at: 1, sp: 1.6, moves: [
        { use: 'splitter', w: 3, cd: 2.6, n: 1, speed: 6, mult: 1.3, split: 10, sspeed: 4.6, smult: .6, elem: 'cold' },
        { use: 'fissure', w: 2, cd: 3, lines: 3, fan: .45, len: 9, mult: 1.6, elem: 'cold', col: 'cold' },
        { use: 'slam', w: 2, cd: 2.6, at: 'self', r: 2.8, delay: .9, mult: 2.1, elem: 'cold', shock: 1 } ] },
      { at: .6, sp: 1.8, moves: [
        { use: 'splitter', w: 3, cd: 2.6, n: 3, spread: .9, speed: 6, mult: 1.2, split: 8, sspeed: 4.6, smult: .55, elem: 'cold' },
        { use: 'wall', w: 2, cd: 3.2, gapW: 2.4, speed: 3.8, mult: 1.5, elem: 'cold', dir: 'aim' },
        { use: 'summon', w: 1, cd: 2.6, id: 'gl_shard', n: 3, max: 6 },
        { use: 'nova', w: 2, cd: 2.8, n: 2, speed: 4.2, width: .8, mult: 1.4, gaps: 3, elem: 'cold' } ] },
      { at: .3, sp: 2, moves: [
        { use: 'beam', w: 3, cd: 3.2, beams: 4, len: 10, dur: 3, rotSpeed: .8, windup: 1, mult: 1.5, elem: 'cold' },
        { use: 'splitter', w: 3, cd: 2.2, n: 5, spread: 1.6, speed: 6.5, mult: 1.2, split: 8, sspeed: 4.8, smult: .55, elem: 'cold' },
        { use: 'fissure', w: 2, cd: 2.6, lines: 5, fan: .4, len: 10, mult: 1.6, elem: 'cold', col: 'cold' }, ENRAGE ] } ] });

  // ================================================================ GREENHOUSE
  const LEAF = ['#a8f080', '#50a840', '#246a24'], SNOW = ['#ffffff', '#e0f0f8', '#a0d0f0'], STRAW = ['#fff070', '#c89a60', '#8a6034'];
  E.gh_flytrap = turret({ spr: 'gh_flytrap', elem: 'cold', res: { cold: 30, fire: -25 }, atk: { cd: 2.3, pattern: 'aim', count: 3, speed: 7.5, mult: .8, gfx: GFX(SNOW, 2, 'shard') }, blood: LEAF });
  E.gh_beetle = swarm({ spr: 'gh_beetle', hp: .45, blood: LEAF });
  E.gh_gardener = melee({ spr: 'gh_gardener', hp: 1.6, dmg: 1.15, sp: 1.8, r: .36, heavy: false, elem: 'cold', res: { cold: 30 }, blood: SNOW });
  E.gh_pod = exploder({ spr: 'gh_pod', elem: 'cold', res: { cold: 30, fire: -30 }, atk: { fuse: .6, r: 2, mult: 1.9 }, blood: ['#ffd0f0', '#ffb0e0', '#a01a2a'] });
  B.gh_headgardener = boss({ idle: 'sway', spr: 'boss_headgardener', sp: 1.9, r: .9, elem: 'cold', res: { cold: 35, fire: -25, shadow: 15 }, blood: STRAW,
    phases: [
      { at: 1, sp: 1.9, moves: [
        { use: 'hose', w: 3, cd: 3, windup: .6, dur: 2, arc: 1.5, len: 6.5, mult: .55, elem: 'cold', col: 'cold' },
        { use: 'summon', w: 2, cd: 2.8, id: 'gh_flytrap', n: 2, max: 4 },
        { use: 'charge', w: 2, cd: 3, len: 9, windup: .8, mult: 1.9 } ] },
      { at: .6, sp: 2.1, moves: [
        { use: 'whirl', w: 3, cd: 3.2, dur: 2.4 },
        { use: 'rain', w: 2, cd: 3, n: 12, r: 1.1, delay: 1, spreadR: 4.5, dur: 1.8, mult: 1.3, elem: 'cold', track: true },
        { use: 'summon', w: 1, cd: 2.6, id: 'gh_pod', n: 3, max: 6 },
        { use: 'web', w: 2, cd: 3.2, n: 3, r: 1.6, dur: 5 } ] },
      { at: .3, sp: 2.3, moves: [
        { use: 'whirl', w: 2, cd: 3, dur: 2.6 },
        { use: 'hose', w: 3, cd: 2.6, windup: .5, dur: 2.4, arc: 2, len: 7.5, mult: .55, elem: 'cold', col: 'cold' },
        { use: 'spiral', w: 2, cd: 3, arms: 4, rate: 7, speed: 4, dur: 2.6, mult: .55, elem: 'cold' }, ENRAGE ] } ] });

  // ================================================================ GROTTO
  const VIOLET = ['#b098e0', '#7058b0', '#43327a'], RUNE = ['#e0fffc', '#80fff0', '#30c8c0'];
  E.gt_moth = phaser({ spr: 'gt_moth', elem: 'light', fly: 7, res: { light: 30 }, light: ['#80fff0', 12, .3], blood: RUNE });
  E.gt_toad = lobber({ spr: 'gt_toad', elem: 'light', res: { light: 25 }, blood: VIOLET });
  E.gt_wisp = caster({ spr: 'gt_wisp', elem: 'light', fly: 7, hp: .6, res: { light: 50, shadow: -20 }, light: ['#80fff0', 20, .45], blood: RUNE });
  E.gt_golem = melee({ spr: 'gt_golem', hp: 2.8, sp: 1, r: .55, res: { phys: 20, light: 20, shadow: -20 }, blood: VIOLET });
  B.gt_starstag = boss({ idle: 'breathe', spr: 'boss_starstag', sp: 2.6, r: .85, elem: 'light', res: { light: 40, shadow: -15, cold: 20 }, blood: RUNE,
    phases: [
      { at: 1, sp: 2.6, moves: [
        { use: 'charge', w: 3, cd: 2.6, len: 11, windup: .8, mult: 2 },
        { use: 'chase', w: 2, cd: 3, n: 5, gap: .38, r: 1.1, mult: 1.4, elem: 'light', col: 'teal' },
        { use: 'volley', w: 2, cd: 2, n: 5, spread: .5, speed: 7.5, mult: .75, elem: 'light', bursts: 2 } ] },
      { at: .6, sp: 2.8, moves: [
        { use: 'beam', w: 3, cd: 3.2, beams: 3, len: 9, dur: 2.8, rotSpeed: .9, windup: 1, mult: 1.5, elem: 'light' },
        { use: 'leap', w: 2, cd: 3, r: 2.2, mult: 2, air: .8 },
        { use: 'summon', w: 1, cd: 2.8, id: 'gt_wisp', n: 2, max: 4 },
        { use: 'charge', w: 2, cd: 2.4, len: 12, windup: .7, mult: 2 } ] },
      { at: .3, sp: 3, moves: [
        { use: 'chase', w: 3, cd: 2.4, n: 7, gap: .32, r: 1.2, mult: 1.5, elem: 'light', col: 'teal' },
        { use: 'ring', w: 2, cd: 2.2, n: 22, speed: 4.4, mult: .65, rings: 3, gap: .45, twist: .25, elem: 'light' },
        { use: 'charge', w: 2, cd: 2, len: 13, windup: .6, mult: 2.1 }, ENRAGE ] } ] });

  // ================================================================ HOARD
  const COIN = ['#fff2a0', '#f0c040', '#b07a18'], LAVA = ['#ffd060', '#ffb030', '#e05010'], SCALE = ['#ff5a40', '#a01810', '#5a0a08'];
  E.ho_kobold = swarm({ spr: 'ho_kobold', hp: .45, blood: ['#80e080', '#50c060', '#2a7a30'] });
  E.ho_mimic = melee({ spr: 'ho_mimic', hp: 2.7, dmg: 1.2, sp: 1.3, r: .55, res: { phys: 15, fire: 20 }, blood: COIN, loot: 2.5 });
  E.ho_drake = ranged({ spr: 'ho_drake', elem: 'fire', fly: 8, res: { fire: 40, cold: -20 }, atk: shot(LAVA, 3, .3, .65, 3, 'orb', 7), light: ['#ffb030', 12, .3], blood: SCALE });
  E.ho_cultist = caster({ spr: 'ho_cultist', elem: 'fire', res: { fire: 40 }, blood: SCALE });
  B.ho_goldmaw = boss({ idle: 'breathe', spr: 'boss_goldmaw', sp: 2, r: .95, elem: 'fire', res: { fire: 50, phys: 15, cold: -20 }, blood: COIN,
    phases: [
      { at: 1, sp: 2, moves: [
        { use: 'spew', w: 3, cd: 3, windup: .85, dur: 1.6, cone: .55, len: 7.5, mult: 1.3, elem: 'fire', col: 'fire' },
        { use: 'charge', w: 2, cd: 3, len: 10, windup: .8, mult: 2 },
        { use: 'rain', w: 2, cd: 3, n: 12, r: 1.1, delay: 1, spreadR: 4.5, dur: 1.8, mult: 1.3, elem: 'phys', track: true } ] },
      { at: .6, sp: 2.2, moves: [
        { use: 'meteor', w: 3, cd: 3, n: 3, gap: .5, r: 2.2, mult: 2.3, elem: 'fire' },
        { use: 'summon', w: 1, cd: 2.6, id: 'ho_kobold', n: 6, max: 10 },
        { use: 'spew', w: 2, cd: 2.8, windup: .7, dur: 1.8, cone: .6, len: 8, mult: 1.3, elem: 'fire', col: 'fire' },
        { use: 'ring', w: 2, cd: 2.4, n: 18, speed: 4, mult: .7, rings: 2, gap: .5, elem: 'fire' } ] },
      { at: .3, sp: 2.4, moves: [
        { use: 'meteor', w: 3, cd: 2.6, n: 5, gap: .35, r: 2.2, mult: 2.3, elem: 'fire' },
        { use: 'spew', w: 2, cd: 2.6, windup: .6, dur: 2, cone: .7, len: 8.5, mult: 1.3, elem: 'fire', col: 'fire' },
        { use: 'rain', w: 2, cd: 2.6, n: 16, r: 1.1, delay: .9, spreadR: 5, dur: 2, mult: 1.3, elem: 'phys', track: true }, ENRAGE ] } ] });

  // ================================================================ INFESTATION
  const OLIVE = ['#c8c070', '#8a8a3a', '#4e4e1c'], OIL = ['#4a4a50', '#2a2a2e', '#121216'], ACID = ['#d0ff80', '#a0e040', '#5a9a20'];
  E.in_locust = swarm({ spr: 'in_locust', fly: 6, hp: .35, sp: 3.8, r: .22, blood: OLIVE });
  E.in_beetle = melee({ spr: 'in_beetle', hp: 2.6, res: { phys: 15, shadow: 20, fire: -20 }, blood: OIL });
  E.in_spitter = ranged({ spr: 'in_spitter', elem: 'shadow', res: { shadow: 30 }, atk: shot(ACID, 2, .25, .8, 3, 'orb', 6.5), blood: ACID });
  E.in_larva = exploder({ spr: 'in_larva', elem: 'shadow', res: { shadow: 30 }, blood: ACID });
  B.in_locustqueen = boss({ idle: 'pulse', spr: 'boss_locustqueen', sp: 1.6, r: .95, elem: 'shadow', res: { shadow: 40, phys: 10, fire: -25 }, blood: ACID,
    phases: [
      { at: 1, sp: 1.6, moves: [
        { use: 'brood', w: 3, cd: 3.2, n: 3, max: 6, id: 'in_locust', into: 3, hatch: 4 },
        { use: 'spew', w: 2, cd: 3, windup: .85, dur: 1.6, cone: .55, len: 7, mult: 1.2, elem: 'shadow', col: 'green' },
        { use: 'volley', w: 2, cd: 2, n: 6, spread: .6, speed: 6.5, mult: .7, elem: 'shadow' } ] },
      { at: .6, sp: 1.8, moves: [
        { use: 'pools', w: 3, cd: 3, n: 5, at: 'player', r: 1.4, mult: .6, dur: 5, elem: 'shadow' },
        { use: 'summon', w: 2, cd: 2.6, id: 'in_larva', n: 3, max: 6 },
        { use: 'spiral', w: 2, cd: 3, arms: 4, rate: 7, speed: 4, dur: 2.6, mult: .55, elem: 'shadow' },
        { use: 'brood', w: 2, cd: 3.2, n: 3, max: 6, id: 'in_locust', into: 3, hatch: 4 } ] },
      { at: .3, sp: 2, moves: [
        { use: 'spew', w: 3, cd: 2.6, windup: .6, dur: 2, cone: .7, len: 8, mult: 1.2, elem: 'shadow', col: 'green' },
        { use: 'bloat', w: 2, cd: 3.4, windup: 1.2, r: 3.2, mult: 2, elem: 'shadow' },
        { use: 'ring', w: 2, cd: 2.2, n: 24, speed: 4, mult: .65, rings: 3, gap: .45, twist: .2, elem: 'shadow' }, ENRAGE ] } ] });

  // ================================================================ KARST (jade)
  const BLOSSOM = ['#ffd0e0', '#f098b8', '#b05a80'], JADE = ['#a0f0c0', '#40b080', '#186048'], FURB = ['#d89050', '#a06a40', '#6a4a40'];
  E.jd_monkey = leaper({ spr: 'jd_monkey', hp: .95, r: .3, blood: FURB });
  E.jd_crane = ranged({ spr: 'jd_crane', fly: 8, atk: shot(BLOSSOM, 3, .3, .65, 2, 'shard', 8), blood: ['#ffffff', '#f8e8f0', '#e83a3a'] });
  E.jd_guardian = melee({ spr: 'jd_guardian', hp: 2.7, sp: 1.1, r: .55, res: { phys: 20, light: 20, shadow: -20 }, blood: JADE });
  E.jd_petal = swarm({ spr: 'jd_petal', hp: .35, sp: 3.7, r: .22, elem: 'cold', blood: BLOSSOM });
  B.jd_stonesage = boss({ idle: 'float', spr: 'boss_stonesage', sp: 2, r: .85, elem: 'cold', res: { cold: 30, phys: 20, light: 20, fire: -15 }, blood: BLOSSOM,
    phases: [
      { at: 1, sp: 2, moves: [
        { use: 'flurry', w: 3, cd: 3, n: 3, speed: 14, len: 5.5, mult: 1.4 },
        { use: 'ring', w: 2, cd: 2.4, n: 18, speed: 4, mult: .7, rings: 2, gap: .5, twist: .3, elem: 'cold' },
        { use: 'fissure', w: 2, cd: 3, lines: 3, fan: .45, len: 9, mult: 1.6, elem: 'phys', col: 'green' } ] },
      { at: .6, sp: 2.2, moves: [
        { use: 'teleport', w: 2, cd: 2.2, to: 'near', then: { use: 'nova', n: 2, speed: 4.4, width: .8, mult: 1.4, gaps: 3, elem: 'cold' } },
        { use: 'beam', w: 3, cd: 3.2, beams: 3, len: 9, dur: 2.8, rotSpeed: .9, windup: 1, mult: 1.5, elem: 'cold' },
        { use: 'summon', w: 1, cd: 2.6, id: 'jd_petal', n: 6, max: 10 } ] },
      { at: .3, sp: 2.4, moves: [
        { use: 'flurry', w: 3, cd: 2.4, n: 5, speed: 16, len: 6, mult: 1.4 },
        { use: 'spiral', w: 2, cd: 3, arms: 5, rate: 6, speed: 4.2, dur: 2.8, mult: .55, elem: 'cold' },
        { use: 'fissure', w: 2, cd: 2.6, lines: 5, fan: .4, len: 10, mult: 1.6, elem: 'phys', col: 'green' }, ENRAGE ] } ] });

  // ================================================================ LOCKED CITY
  const BRASS = ['#ffe890', '#e0b030', '#9a6a10'], IRON = ['#d0d4dc', '#8a8e98', '#4a4e58'], REDC = ['#ff8a8a', '#ff4a4a', '#b01c2c'];
  E.lk_key = swarm({ spr: 'lk_key', hp: .4, res: { light: -20 }, blood: BRASS });
  E.lk_padlock = melee({ spr: 'lk_padlock', hp: 2.9, sp: 1, r: .55, res: { phys: 25, cold: 15, light: -25 }, blood: IRON });
  E.lk_smith = ranged({ spr: 'lk_smith', atk: shot(IRON, 3, .25, .65, 2, 'shard', 8.5), blood: ['#c89060', '#b07848', '#6a4020'] });
  E.lk_door = charger({ spr: 'lk_door', hp: 1.4, r: .44, heavy: true, blood: ['#d0a070', '#b07848', '#6a4020'] });
  B.lk_keyholder = boss({ idle: 'heave', spr: 'boss_keyholder', sp: 2, r: .85, elem: 'phys', res: { phys: 25, cold: 15, light: -20 }, blood: BRASS,
    phases: [
      { at: 1, sp: 2, moves: [
        { use: 'slam', w: 3, cd: 2.4, at: 'player', r: 2.2, delay: .9, mult: 2.1, elem: 'phys', shock: 1 },
        { use: 'wall', w: 2, cd: 3.2, gapW: 2.4, speed: 4, mult: 1.5, elem: 'phys', dir: 'aim' },
        { use: 'summon', w: 1, cd: 2.6, id: 'lk_key', n: 6, max: 10 } ] },
      { at: .6, sp: 2.2, moves: [
        { use: 'checker', w: 3, cd: 3, cell: 1.7, size: 3, mult: 1.5, elem: 'phys', col: 'gold' },
        { use: 'chase', w: 2, cd: 3, n: 5, gap: .38, r: 1.1, mult: 1.4, elem: 'phys', col: 'gold' },
        { use: 'summon', w: 2, cd: 2.8, id: 'lk_door', n: 2, max: 4 } ] },
      { at: .3, sp: 2.4, moves: [
        { use: 'typewriter', w: 3, cd: 3.2, rows: 4, cols: 10, mult: 1.5, elem: 'phys', col: 'gold' },
        { use: 'charge', w: 2, cd: 2.6, len: 11, windup: .7, mult: 2 },
        { use: 'slam', w: 2, cd: 2.2, at: 'player', r: 2.6, delay: .8, mult: 2.2, elem: 'phys', shock: 2 }, ENRAGE ] } ] });

  // ================================================================ REFLECTION (mirrors)
  const GLASS = ['#ffffff', '#c8e8ff', '#90b8e8'], SILVER = ['#d8dce8', '#9aa0b4', '#5a6078'];
  E.mr_shard = swarm({ spr: 'mr_shard', hp: .35, elem: 'light', res: { light: 30 }, blood: GLASS });
  E.mr_reflection = phaser({ spr: 'mr_reflection', elem: 'light', res: { light: 40 }, light: ['#c8e8ff', 12, .3], blood: GLASS });
  E.mr_framed = turret({ spr: 'mr_framed', elem: 'light', res: { light: 40 }, atk: { cd: 2.4, pattern: 'ring', count: 8, speed: 6, mult: .7, gfx: GFX(GLASS, 2, 'bolt') }, blood: GLASS });
  E.mr_knight = melee({ spr: 'mr_knight', hp: 2.6, res: { light: 30, phys: 10, shadow: -20 }, blood: SILVER });
  B.mr_glassqueen = boss({ idle: 'float', spr: 'boss_glassqueen', sp: 1.9, r: .85, elem: 'light', res: { light: 45, cold: 20, phys: -15 }, blood: GLASS,
    phases: [
      { at: 1, sp: 1.9, moves: [
        { use: 'splitter', w: 3, cd: 2.6, n: 2, spread: .6, speed: 6.5, mult: 1.2, split: 8, sspeed: 4.6, smult: .55, elem: 'light', col: 'light' },
        { use: 'beam', w: 2, cd: 3.2, beams: 2, len: 9, dur: 2.8, rotSpeed: 1, windup: 1, mult: 1.5, elem: 'light' },
        { use: 'teleport', w: 2, cd: 2.4, to: 'far', then: { use: 'volley', n: 7, spread: .7, speed: 7, mult: .7, elem: 'light', bursts: 2, gap: .3 } } ] },
      { at: .6, sp: 2.1, moves: [
        { use: 'summon', w: 2, cd: 2.6, id: 'mr_reflection', n: 3, max: 6 },
        { use: 'splitter', w: 3, cd: 2.4, n: 3, spread: 1, speed: 6.5, mult: 1.2, split: 8, sspeed: 4.6, smult: .55, elem: 'light', col: 'light' },
        { use: 'ring', w: 2, cd: 2.4, n: 20, speed: 4.4, mult: .65, rings: 2, gap: .45, twist: .2, elem: 'light' } ] },
      { at: .3, sp: 2.3, moves: [
        { use: 'beam', w: 3, cd: 3, beams: 6, len: 10, dur: 3, rotSpeed: .7, windup: 1.1, mult: 1.4, elem: 'light' },
        { use: 'splitter', w: 2, cd: 2.2, n: 5, spread: 1.6, speed: 7, mult: 1.2, split: 8, sspeed: 4.8, smult: .55, elem: 'light', col: 'light' },
        { use: 'teleport', w: 2, cd: 2, to: 'near', then: { use: 'nova', n: 2, speed: 4.4, width: .8, mult: 1.4, gaps: 3, elem: 'light' } }, ENRAGE ] } ] });

  // ================================================================ TERRACE (mosaic)
  const SANDS = ['#f4dcb0', '#d0a870', '#9a7040'], TILE = ['#80d8ff', '#4ab0e8', '#1a6aa8'], CLAY = ['#f0b060', '#e0902a', '#9a5a10'];
  E.mo_scarab = swarm({ spr: 'mo_scarab', hp: .45, res: { phys: 10 }, blood: TILE });
  E.mo_potter = lobber({ spr: 'mo_potter', atk: { range: 7.5, cd: 2.8, r: 1.3, mult: 1, pool: 0 }, blood: CLAY });
  E.mo_guardian = melee({ spr: 'mo_guardian', hp: 2.7, res: { phys: 20, fire: 20, cold: -20 }, blood: SANDS });
  E.mo_ibis = ranged({ spr: 'mo_ibis', fly: 8, elem: 'cold', atk: shot(TILE, 3, .3, .65, 2, 'shard', 8), blood: ['#ffffff', '#f0e0f0', '#9a7040'] });
  B.mo_sphinx = boss({ idle: 'breathe', spr: 'boss_sphinx', sp: 2.2, r: .95, elem: 'phys', res: { phys: 25, fire: 20, cold: -15 }, blood: SANDS,
    phases: [
      { at: 1, sp: 2.2, moves: [
        { use: 'fissure', w: 3, cd: 3, lines: 3, fan: .45, len: 9, mult: 1.6, elem: 'phys', col: 'gold' },
        { use: 'charge', w: 2, cd: 3, len: 10, windup: .8, mult: 2 },
        { use: 'volley', w: 2, cd: 2, n: 6, spread: .6, speed: 7, mult: .7, elem: 'cold', bursts: 2 } ] },
      { at: .6, sp: 2.4, moves: [
        { use: 'checker', w: 3, cd: 3, cell: 1.7, size: 3, mult: 1.5, elem: 'cold', col: 'teal' },
        { use: 'rain', w: 2, cd: 3, n: 12, r: 1.1, delay: 1, spreadR: 4.5, dur: 1.8, mult: 1.3, elem: 'phys', track: true },
        { use: 'summon', w: 1, cd: 2.6, id: 'mo_scarab', n: 6, max: 10 },
        { use: 'pounce', w: 2, cd: 2.8, n: 3, r: 1.7, mult: 1.6 } ] },
      { at: .3, sp: 2.6, moves: [
        { use: 'beam', w: 3, cd: 3.2, beams: 4, len: 10, dur: 3, rotSpeed: .8, windup: 1, mult: 1.5, elem: 'cold' },
        { use: 'pounce', w: 2, cd: 2.4, n: 4, r: 1.7, mult: 1.6 },
        { use: 'fissure', w: 2, cd: 2.6, lines: 5, fan: .4, len: 10, mult: 1.6, elem: 'phys', col: 'gold' }, ENRAGE ] } ] });
})();
