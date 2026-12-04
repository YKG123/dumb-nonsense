// Lanternwitch — MAP FOES batch 2a: native monsters + rulers for Waterfall (cascades), Sky Temple (celestial), Silicon (circuit), Concourse,
// Confectionery, Dichromatic (downpour), Esports, Feral Tower, Spire (fogspire), Gallery. Ids + numbers only.
// Text (names, titles): js/text/en_mapfoes.js.  Sprites: js/art/sprites_mapfoes2.js.  Wired in js/data/maps.js AREA_DEFS (`extra`, `bosses`).
// quiet: true = the ruler never shouts lines (user: they'd repeat every run). Map rulers are normalised (js/maps.js): boss hp/dmg here are 1.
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

  // ================================================================ WATERFALL (cascades)
  const SPRAY = ['#ffffff', '#c8ecff', '#7cc8f0'], STONE = ['#e8e4d8', '#aaa69a', '#6a6860'], MOSS = ['#b8f060', '#58b030', '#2a6a20'];
  E.wf_trout = leaper({ spr: 'wf_trout', hp: .9, r: .3, res: { cold: 25 }, blood: SPRAY });
  E.wf_heron = melee({ spr: 'wf_heron', hp: 1.5, dmg: 1.15, sp: 1.8, r: .36, heavy: false, atk: { range: 1.3, cd: 1.2, windup: .35 }, blood: STONE });
  E.wf_otter = swarm({ spr: 'wf_otter', sp: 3.6, blood: ['#d88a50', '#a05a28', '#5a3418'] });
  E.wf_mist = caster({ spr: 'wf_mist', elem: 'cold', fly: 7, hp: .65, res: { cold: 50, fire: -20 }, light: ['#c8ecff', 16, .3], blood: SPRAY });
  B.wf_mossback = boss({ idle: 'breathe', spr: 'boss_mossback', sp: 1.8, r: .95, elem: 'cold', res: { cold: 35, phys: 10, fire: -15 }, blood: MOSS,
    phases: [
      { at: 1, sp: 1.8, moves: [
        { use: 'hose', w: 3, cd: 3, windup: .6, dur: 2, arc: 1.4, len: 6.5, mult: .55, elem: 'cold', col: 'cold' },
        { use: 'charge', w: 2, cd: 3, len: 9, windup: .8, mult: 1.9 },
        { use: 'wall', w: 2, cd: 3.4, gapW: 2.6, speed: 3.6, mult: 1.5, elem: 'cold', dir: 'aim' } ] },
      { at: .6, sp: 2, moves: [
        { use: 'fissure', w: 3, cd: 3, lines: 3, fan: .45, len: 9, mult: 1.6, elem: 'cold', col: 'cold' },
        { use: 'rain', w: 2, cd: 3, n: 10, r: 1.2, delay: 1, spreadR: 4, dur: 1.6, mult: 1.4, elem: 'cold', track: true },
        { use: 'summon', w: 1, cd: 2.6, id: 'wf_otter', n: 4, max: 8 },
        { use: 'hose', w: 2, cd: 2.8, windup: .5, dur: 2.2, arc: 1.8, len: 7, mult: .55, elem: 'cold', col: 'cold' } ] },
      { at: .3, sp: 2.2, moves: [
        { use: 'wall', w: 3, cd: 2.8, gapW: 2.4, speed: 4.2, mult: 1.5, elem: 'cold', dir: 'aim' },
        { use: 'spiral', w: 2, cd: 3, arms: 4, rate: 7, speed: 4.2, dur: 2.6, mult: .55, elem: 'cold' },
        { use: 'charge', w: 2, cd: 2.4, len: 11, windup: .6, mult: 2 }, ENRAGE ] } ] });

  // ================================================================ SKY TEMPLE (celestial)
  const GILT = ['#fff8c0', '#f8d050', '#c08a20'], LUNA = ['#e0c8ff', '#9a70e0', '#5a3aa0'], VSTONE = ['#c8c0d8', '#8a82a0', '#4e4864'];
  E.ce_cherub = ranged({ spr: 'ce_cherub', elem: 'light', fly: 8, res: { light: 35 }, atk: shot(GILT, 3, .3, .65, 2, 'bolt', 8), light: ['#fff0a0', 14, .3], blood: GILT });
  E.ce_gargoyle = melee({ spr: 'ce_gargoyle', hp: 2.6, res: { shadow: 30, phys: 15, light: -20 }, blood: VSTONE });
  E.ce_acolyte = caster({ spr: 'ce_acolyte', elem: 'light', res: { light: 40 }, light: ['#fff0a0', 18, .35], blood: LUNA });
  E.ce_starling = swarm({ spr: 'ce_starling', elem: 'light', hp: .35, sp: 3.7, light: ['#fff0a0', 10, .3], blood: GILT });
  B.ce_twinseraph = boss({ idle: 'float', spr: 'boss_twinseraph', sp: 2, r: .85, elem: 'light', res: { light: 40, shadow: 25, fire: -10, cold: -10 }, blood: GILT,
    phases: [
      { at: 1, sp: 2, moves: [
        { use: 'beam', w: 3, cd: 3.2, beams: 2, len: 9, dur: 2.8, rotSpeed: .9, windup: 1, mult: 1.5, elem: 'light' },
        { use: 'volley', w: 2, cd: 2, n: 7, spread: .7, speed: 7, mult: .7, elem: 'light', bursts: 2 },
        { use: 'orbs', w: 2, cd: 2.6, n: 3, speed: 2.6, life: 6, mult: 1.1, elem: 'shadow' } ] },
      { at: .6, sp: 2.2, moves: [
        { use: 'meteor', w: 3, cd: 3, n: 4, gap: .4, r: 2, mult: 2.1, elem: 'light', col: 'gold' },
        { use: 'teleport', w: 2, cd: 2.4, to: 'far', then: { use: 'ring', n: 20, speed: 4.2, mult: .7, rings: 2, gap: .45, twist: .2, elem: 'shadow' } },
        { use: 'summon', w: 1, cd: 2.6, id: 'ce_starling', n: 5, max: 10 },
        { use: 'spiral', w: 2, cd: 3, arms: 2, rate: 8, speed: 4.4, dur: 2.6, mult: .55, elem: 'light' } ] },
      { at: .3, sp: 2.4, moves: [
        { use: 'beam', w: 3, cd: 3, beams: 4, len: 10, dur: 3, rotSpeed: .8, windup: 1, mult: 1.5, elem: 'light' },
        { use: 'nova', w: 2, cd: 2.8, n: 2, speed: 4.5, width: .8, mult: 1.4, gaps: 3, elem: 'shadow' },
        { use: 'meteor', w: 2, cd: 2.6, n: 5, gap: .35, r: 2, mult: 2.1, elem: 'light', col: 'gold' }, ENRAGE ] } ] });

  // ================================================================ SILICON (circuit)
  const CURRENT = ['#e0fffc', '#a0fff8', '#30c8e0'], CHIP = ['#5a5a66', '#3a3a44', '#1a1a22'], BOARD = ['#70e070', '#2a9a40', '#0e5024'];
  E.ci_bug = swarm({ spr: 'ci_bug', hp: .45, elem: 'light', res: { light: 25 }, blood: CHIP });
  E.ci_cap = exploder({ spr: 'ci_cap', elem: 'light', res: { light: 40 }, light: ['#fff080', 12, .3], blood: CURRENT });
  E.ci_drone = ranged({ spr: 'ci_drone', elem: 'light', fly: 8, res: { light: 30, cold: -20 }, atk: shot(['#ffe0e0', '#ff4040', '#a01818'], 1, 0, 1.1, 2, 'bolt', 11), light: ['#ff4040', 10, .3], blood: CHIP });
  E.ci_spark = phaser({ spr: 'ci_spark', elem: 'light', res: { light: 50 }, light: ['#80f0ff', 16, .4], blood: CURRENT });
  B.ci_overclock = boss({ idle: 'jitter', spr: 'boss_overclock', sp: 1.7, r: .95, elem: 'light', res: { light: 45, cold: -20, fire: 15 }, blood: CURRENT,
    phases: [
      { at: 1, sp: 1.7, moves: [
        { use: 'lasergrid', w: 3, cd: 3, n: 5, gap: 1.8, dir: 'h', mult: 1.5, elem: 'light', col: 'teal' },
        { use: 'volley', w: 2, cd: 2, n: 5, spread: .5, speed: 9, mult: .7, elem: 'light', bursts: 3, gap: .2 },
        { use: 'summon', w: 1, cd: 2.6, id: 'ci_bug', n: 4, max: 8 } ] },
      { at: .6, sp: 1.9, moves: [
        { use: 'lasergrid', w: 3, cd: 3, n: 5, gap: 1.8, dir: 'x', waves: 2, wgap: .9, mult: 1.5, elem: 'light', col: 'teal' },
        { use: 'checker', w: 2, cd: 3.2, cell: 1.7, size: 3, mult: 1.5, elem: 'light', col: 'teal' },
        { use: 'lockon', w: 2, cd: 2.8, n: 1, track: 1.3, hold: .4, len: 14, mult: 2.2, elem: 'light' } ] },
      { at: .3, sp: 2.1, moves: [
        { use: 'lasergrid', w: 3, cd: 2.6, n: 6, gap: 1.7, dir: 'x', waves: 3, wgap: .8, mult: 1.5, elem: 'light', col: 'teal' },
        { use: 'ring', w: 2, cd: 2.4, n: 24, speed: 4.6, mult: .65, rings: 3, gap: .4, twist: .15, elem: 'light' },
        { use: 'summon', w: 1, cd: 2.6, id: 'ci_cap', n: 3, max: 6 }, ENRAGE ] } ] });

  // ================================================================ CONCOURSE
  const COAT = ['#c8ccd4', '#8a8e98', '#545862'], FUR = ['#a0a4ac', '#545862', '#2c2e36'], BLUE = ['#5a88e0', '#3a68c8', '#203a80'];
  E.cc_commuter = melee({ spr: 'cc_commuter', hp: 1.6, sp: 1.9, r: .34, heavy: false, blood: COAT });
  E.cc_rat = swarm({ spr: 'cc_rat', hp: .35, sp: 3.8, r: .22, elem: 'shadow', blood: FUR });
  E.cc_inspector = ranged({ spr: 'cc_inspector', atk: shot(['#ffffff', '#f0f0f0', '#a0a0a0'], 3, .2, .65, 2, 'shard', 8), blood: BLUE });
  E.cc_busker = caster({ spr: 'cc_busker', elem: 'phys', atk: { range: 8.5, cd: 3, delay: .9, r: 1.6, mult: 1.4, count: 2 }, blood: ['#ffe060', '#ff9a30', '#a05a10'] });
  // his signature: RAILWAY -- he slams down a temporary track through you and moves straight on; the train arrives during his next move
  B.cc_conductor = boss({ idle: 'heave', spr: 'boss_conductor', sp: 2.1, r: .85, elem: 'phys', res: { phys: 20, light: 20, cold: -15 }, blood: BLUE,
    phases: [
      { at: 1, sp: 2.1, moves: [
        { use: 'railway', w: 4, cd: 2.6, n: 1, len: 30, warn: 3, speed: 24, cars: 10, dmg: .55 },
        { use: 'charge', w: 2, cd: 2.6, len: 13, windup: .9, mult: 2.1, speed: 15 },
        { use: 'volley', w: 2, cd: 2, n: 6, spread: .6, speed: 8, mult: .7, elem: 'phys', bursts: 2 },
        { use: 'summon', w: 1, cd: 2.6, id: 'cc_commuter', n: 3, max: 6 } ] },
      { at: .6, sp: 2.3, moves: [
        { use: 'railway', w: 4, cd: 2.4, n: 2, len: 32, warn: 2.8, speed: 26, cars: 12, dmg: .55 },
        { use: 'charge', w: 2, cd: 2.2, len: 14, windup: .75, mult: 2.1, speed: 16 },
        { use: 'wall', w: 2, cd: 3.2, gapW: 2.4, speed: 4.6, mult: 1.6, elem: 'phys', dir: 'aim' },
        { use: 'wail', w: 1, cd: 4, mult: 1.1, elem: 'phys' },
        { use: 'summon', w: 1, cd: 2.6, id: 'cc_rat', n: 6, max: 10 } ] },
      { at: .3, sp: 2.5, moves: [
        { use: 'railway', w: 4, cd: 2, n: 2, len: 36, warn: 2.4, speed: 28, cars: 14, dmg: .6 },
        { use: 'lasergrid', w: 2, cd: 2.8, n: 4, gap: 2.2, dir: 'x', waves: 2, wgap: 1, len: 20, mult: 1.7, elem: 'phys', col: 'gold' },
        { use: 'charge', w: 2, cd: 2, len: 15, windup: .65, mult: 2.2, speed: 17 }, ENRAGE ] } ] });

  // ================================================================ CONFECTIONERY
  const FROST = ['#fff8f0', '#ffd0e4', '#ff88b8'], CHOC = ['#a06040', '#6a3820', '#3a1a0c'], GUM = ['#ff8090', '#ff4050', '#b01830'];
  E.cf_gummy = swarm({ spr: 'cf_gummy', hp: .45, blood: GUM });
  E.cf_cupcake = lobber({ spr: 'cf_cupcake', elem: 'cold', res: { cold: 25, fire: -20 }, blood: FROST });
  E.cf_cane = charger({ spr: 'cf_cane', hp: 1, r: .34, blood: ['#ffffff', '#ff4050', '#b01830'] });
  E.cf_ginger = melee({ spr: 'cf_ginger', hp: 2.5, res: { fire: -20, cold: 20 }, blood: ['#e8b070', '#b07838', '#6a3820'] });
  B.cf_fondant = boss({ idle: 'sway', spr: 'boss_fondant', sp: 1.6, r: .95, elem: 'cold', res: { cold: 30, fire: -20, light: 15 }, blood: FROST,
    phases: [
      { at: 1, sp: 1.6, moves: [
        { use: 'toss', w: 3, cd: 2.6, obj: 'glob', n: 4, r: 1.3, mult: 1.3, elem: 'cold', snd: 'slurp', pool: { r: 1.2, dur: 4, mult: .4 } },
        { use: 'spiral', w: 2, cd: 3, arms: 4, rate: 7, speed: 4, dur: 2.6, mult: .55, elem: 'cold' },
        { use: 'summon', w: 2, cd: 2.6, id: 'cf_gummy', n: 5, max: 10 } ] },
      { at: .6, sp: 1.8, moves: [
        { use: 'pools', w: 2, cd: 3, n: 4, at: 'player', r: 1.4, mult: .6, dur: 5, elem: 'fire' },
        { use: 'rain', w: 3, cd: 3, n: 14, r: 1, delay: .9, spreadR: 5, dur: 1.8, mult: 1.2, elem: 'cold', track: true },
        { use: 'bloat', w: 2, cd: 3.4, windup: 1.2, r: 3, mult: 2, elem: 'cold' },
        { use: 'summon', w: 1, cd: 2.6, id: 'cf_cane', n: 2, max: 4 } ] },
      { at: .3, sp: 2, moves: [
        { use: 'whirl', w: 3, cd: 3.2, dur: 2.4 },
        { use: 'toss', w: 2, cd: 2.4, obj: 'glob', n: 6, r: 1.3, mult: 1.3, elem: 'cold', snd: 'slurp', pool: { r: 1.2, dur: 4, mult: .4 } },
        { use: 'ring', w: 2, cd: 2.2, n: 22, speed: 4, mult: .65, rings: 3, gap: .45, twist: .25, elem: 'cold' }, ENRAGE ] } ] });

  // ================================================================ DICHROMATIC (downpour)
  const BLOOD = ['#ff6070', '#c81c34', '#6a0a1c'], RAINB = ['#d0e8ff', '#80b8ff', '#2c5ac8'], HABIT = ['#5a4a60', '#3a3040', '#1e1826'];
  E.dp_penitent = melee({ spr: 'dp_penitent', hp: 1.7, sp: 1.6, r: .36, heavy: false, elem: 'phys', res: { shadow: 25 }, blood: BLOOD });
  E.dp_drop = swarm({ spr: 'dp_drop', elem: 'cold', hp: .35, sp: 3.6, blood: RAINB });
  E.dp_censer = lobber({ spr: 'dp_censer', elem: 'fire', res: { fire: 30 }, blood: BLOOD });
  E.dp_saint = caster({ spr: 'dp_saint', elem: 'cold', res: { cold: 40, light: 20 }, light: ['#80b8ff', 16, .3], blood: RAINB });
  B.dp_abbess = boss({ idle: 'float', spr: 'boss_abbess', sp: 1.9, r: .85, elem: 'cold', res: { cold: 35, fire: 35, light: -15 }, blood: BLOOD,
    phases: [
      { at: 1, sp: 1.9, moves: [
        { use: 'rain', w: 3, cd: 2.8, n: 12, r: 1.1, delay: 1, spreadR: 4.5, dur: 1.8, mult: 1.3, elem: 'fire', track: true },
        { use: 'rain', w: 3, cd: 2.8, n: 12, r: 1.1, delay: 1, spreadR: 4.5, dur: 1.8, mult: 1.3, elem: 'cold', track: true },
        { use: 'chase', w: 2, cd: 3, n: 5, gap: .38, r: 1.1, mult: 1.4, elem: 'fire', col: 'blood' } ] },
      { at: .6, sp: 2.1, moves: [
        { use: 'pools', w: 2, cd: 3, n: 4, at: 'player', r: 1.4, mult: .6, dur: 5, elem: 'fire' },
        { use: 'beam', w: 3, cd: 3.2, beams: 2, len: 9, dur: 2.8, rotSpeed: 1, windup: 1, mult: 1.5, elem: 'cold' },
        { use: 'summon', w: 1, cd: 2.6, id: 'dp_drop', n: 6, max: 10 },
        { use: 'wall', w: 2, cd: 3.2, gapW: 2.6, speed: 4, mult: 1.5, elem: 'cold', dir: 'aim' } ] },
      { at: .3, sp: 2.3, moves: [
        { use: 'nova', w: 2, cd: 2.8, n: 2, speed: 4.4, width: .8, mult: 1.4, gaps: 3, elem: 'fire' },
        { use: 'rain', w: 3, cd: 2.4, n: 18, r: 1.1, delay: .9, spreadR: 5, dur: 2, mult: 1.3, elem: 'cold', track: true },
        { use: 'chase', w: 2, cd: 2.6, n: 7, gap: .32, r: 1.2, mult: 1.5, elem: 'fire', col: 'blood' }, ENRAGE ] } ] });

  // ================================================================ ESPORTS
  const NEON = ['#e0fcff', '#60f8ff', '#18a8c8'], PINK = ['#ffe0f8', '#ff60e0', '#a01890'], DARK = ['#5a5a6a', '#3a3a4a', '#1c1c26'];
  E.es_noob = swarm({ spr: 'es_noob', hp: .4, blood: NEON });
  E.es_sniper = ranged({ spr: 'es_sniper', elem: 'light', atk: Object.assign(shot(['#ffe0e0', '#ff4040', '#a01818'], 1, 0, 1.4, 2, 'bolt', 13), { range: 9, keep: 6, cd: 2.6 }), light: ['#60f8ff', 10, .25], blood: DARK });
  E.es_tank = melee({ spr: 'es_tank', hp: 2.7, sp: 1.1, r: .55, res: { phys: 15 }, blood: PINK });
  E.es_lag = phaser({ spr: 'es_lag', elem: 'light', res: { light: 30 }, light: ['#ff60e0', 14, .35], blood: PINK });
  B.es_champion = boss({ idle: 'heave', spr: 'boss_champion', sp: 2.1, r: .9, elem: 'light', res: { light: 35, phys: 15, shadow: -15 }, blood: NEON,
    phases: [
      { at: 1, sp: 2.1, moves: [
        { use: 'lasergrid', w: 3, cd: 3, n: 4, gap: 2, dir: 'v', mult: 1.5, elem: 'light', col: 'teal' },
        { use: 'volley', w: 2, cd: 2, n: 3, spread: .2, speed: 11, mult: .9, elem: 'light', bursts: 3, gap: .2 },
        { use: 'summon', w: 1, cd: 2.6, id: 'es_noob', n: 5, max: 10 } ] },
      { at: .6, sp: 2.3, moves: [
        { use: 'teleport', w: 2, cd: 2.2, to: 'near', then: { use: 'slam', at: 'self', r: 2.6, delay: .8, mult: 2.1, elem: 'phys', shock: 1 } },
        { use: 'checker', w: 3, cd: 3, cell: 1.7, size: 3, mult: 1.5, elem: 'light', col: 'teal' },
        { use: 'lockon', w: 2, cd: 2.8, n: 2, track: 1.2, hold: .4, len: 14, mult: 2.1, elem: 'light' } ] },
      { at: .3, sp: 2.5, moves: [
        { use: 'lasergrid', w: 3, cd: 2.6, n: 5, gap: 1.8, dir: 'x', waves: 3, wgap: .8, mult: 1.5, elem: 'light', col: 'teal' },
        { use: 'ring', w: 2, cd: 2.2, n: 20, speed: 4.6, mult: .65, rings: 3, gap: .4, twist: .2, elem: 'light' },
        { use: 'charge', w: 2, cd: 2.6, len: 12, windup: .7, mult: 2 }, ENRAGE ] } ] });

  // ================================================================ FERAL TOWER
  const SAND = ['#f0d8a0', '#c8a868', '#9a7a48'], RUST = ['#d08a5a', '#9a5a32', '#5a3018'], PURP = ['#8a5a9a', '#5a3466', '#321a3a'];
  E.fe_jackal = swarm({ spr: 'fe_jackal', sp: 3.6, blood: SAND });
  E.fe_grotesque = melee({ spr: 'fe_grotesque', hp: 2.8, sp: .95, r: .55, res: { phys: 20, fire: 20, cold: -20 }, blood: RUST });
  E.fe_sandwitch = caster({ spr: 'fe_sandwitch', elem: 'phys', atk: { range: 8.5, cd: 3, delay: 1, r: 1.7, mult: 1.4, count: 3 }, blood: PURP });
  E.fe_roarer = turret({ spr: 'fe_roarer', res: { phys: 20 }, atk: { cd: 2.4, pattern: 'aim', count: 3, speed: 7, mult: .85, gfx: GFX(RUST, 3, 'orb') }, blood: RUST });
  B.fe_greatface = boss({ idle: 'breathe', spr: 'boss_grotesque', sp: 1.8, r: .95, elem: 'phys', res: { phys: 25, fire: 25, cold: -15, light: -10 }, blood: RUST,
    phases: [
      { at: 1, sp: 1.8, moves: [
        { use: 'wail', w: 2, cd: 4, mult: 1.2, elem: 'phys' },
        { use: 'slam', w: 3, cd: 2.4, at: 'player', r: 2.2, delay: .9, mult: 2.1, elem: 'phys', shock: 1 },
        { use: 'gust', w: 1, cd: 4, dur: 1.8, str: 2.2 } ] },
      { at: .6, sp: 2, moves: [
        { use: 'meteor', w: 3, cd: 3, n: 3, gap: .5, r: 2.2, mult: 2.3, elem: 'phys', col: 'gold' },
        { use: 'charge', w: 2, cd: 3, len: 10, windup: .8, mult: 2 },
        { use: 'summon', w: 1, cd: 2.6, id: 'fe_jackal', n: 5, max: 10 },
        { use: 'volley', w: 2, cd: 2, n: 7, spread: .7, speed: 7, mult: .75, elem: 'phys' } ] },
      { at: .3, sp: 2.2, moves: [
        { use: 'wail', w: 2, cd: 3.4, mult: 1.3, elem: 'phys' },
        { use: 'fissure', w: 3, cd: 2.6, lines: 5, fan: .4, len: 10, mult: 1.6, elem: 'phys', col: 'gold' },
        { use: 'slam', w: 2, cd: 2.2, at: 'player', r: 2.6, delay: .8, mult: 2.2, elem: 'phys', shock: 2 }, ENRAGE ] } ] });

  // ================================================================ SPIRE (fogspire)
  const FOG = ['#ffd8ec', '#f0a0c8', '#b0608a'], WHITE = ['#ffffff', '#e0e4f0', '#909090'];
  E.fg_gull = swarm({ spr: 'fg_gull', fly: 6, hp: .35, sp: 3.8, blood: WHITE });
  E.fg_ray = ranged({ spr: 'fg_ray', elem: 'cold', fly: 8, res: { cold: 30 }, atk: shot(['#ffffff', '#ffd8ec', '#f0a0c8'], 3, .35, .65, 2, 'shard', 7.5), blood: FOG });
  E.fg_steeplejack = melee({ spr: 'fg_steeplejack', hp: 1.6, sp: 1.8, r: .34, heavy: false, blood: ['#d07090', '#b0608a', '#6a3050'] });
  E.fg_wraith = phaser({ spr: 'fg_wraith', elem: 'cold', res: { cold: 40 }, blood: FOG });
  B.fg_spirewyrm = boss({ idle: 'float', spr: 'boss_spirewyrm', sp: 2.1, r: .9, elem: 'cold', res: { cold: 35, light: 20, fire: -15 }, blood: FOG,
    phases: [
      { at: 1, sp: 2.1, moves: [
        { use: 'gust', w: 2, cd: 4, dur: 2, str: 2.4 },
        { use: 'volley', w: 3, cd: 2, n: 7, spread: .7, speed: 7, mult: .7, elem: 'cold', bursts: 2 },
        { use: 'beam', w: 2, cd: 3.2, beams: 2, len: 9, dur: 2.6, rotSpeed: 1, windup: 1, mult: 1.5, elem: 'cold' } ] },
      { at: .6, sp: 2.3, moves: [
        { use: 'pull', w: 2, cd: 4, dur: 1.6, str: 2 },
        { use: 'rain', w: 3, cd: 3, n: 10, r: 1.2, delay: 1, spreadR: 4.5, dur: 1.6, mult: 1.4, elem: 'light', track: true },
        { use: 'spiral', w: 2, cd: 3, arms: 3, rate: 7, speed: 4.2, dur: 2.6, mult: .55, elem: 'cold' },
        { use: 'summon', w: 1, cd: 2.6, id: 'fg_gull', n: 6, max: 10 } ] },
      { at: .3, sp: 2.5, moves: [
        { use: 'gust', w: 2, cd: 3.4, dur: 2.2, str: 2.8 },
        { use: 'beam', w: 3, cd: 3, beams: 4, len: 10, dur: 3, rotSpeed: .9, windup: 1, mult: 1.5, elem: 'cold' },
        { use: 'rain', w: 2, cd: 2.6, n: 14, r: 1.2, delay: .9, spreadR: 5, dur: 1.8, mult: 1.4, elem: 'light', track: true }, ENRAGE ] } ] });

  // ================================================================ GALLERY
  const PAINT = ['#ffb0a0', '#ff4a3a', '#2a6aff'], MARBLE = ['#ffffff', '#e8e4dc', '#9a968e'], GOLD = ['#ffe890', '#d8a840', '#8a6018'];
  E.ga_frame = melee({ spr: 'ga_frame', hp: 2.3, res: { fire: -20 }, blood: GOLD });
  E.ga_paintpot = lobber({ spr: 'ga_paintpot', elem: 'shadow', res: { shadow: 25 }, blood: PAINT });
  E.ga_bust = turret({ spr: 'ga_bust', elem: 'light', res: { light: 30, phys: 15 }, atk: { cd: 2.3, pattern: 'aim', count: 3, speed: 8, mult: .8, gfx: GFX(['#fffbe0', '#ffe890', '#d8a840'], 2, 'bolt') }, blood: MARBLE });
  E.ga_brush = swarm({ spr: 'ga_brush', hp: .35, sp: 3.7, r: .22, blood: PAINT, trail: { rand: true, life: 1, step: .14, size: 2 }, tint: [[1, 17, 8, 3], [2, 20, 6, 1], [4, 21, 2, 1], [2, 16, 1, 1], [7, 16, 1, 1]] });   // trail: js/boss_moves_maps.js
  B.ga_masterpiece = boss({ idle: 'sway', spr: 'boss_masterpiece', sp: 1.8, r: .9, elem: 'shadow', res: { shadow: 30, light: 20, fire: -20 }, blood: PAINT,
    phases: [
      { at: 1, sp: 1.8, moves: [
        { use: 'typewriter', w: 3, cd: 3.4, rows: 3, cols: 9, mult: 1.4, elem: 'shadow', col: 'blood' },
        { use: 'pools', w: 2, cd: 3, n: 4, at: 'player', r: 1.4, mult: .55, dur: 5, elem: 'shadow' },
        { use: 'volley', w: 2, cd: 2, n: 6, spread: .6, speed: 7, mult: .7, elem: 'shadow', bursts: 2 } ] },
      { at: .6, sp: 2, moves: [
        { use: 'checker', w: 3, cd: 3, cell: 1.7, size: 3, mult: 1.5, elem: 'shadow', col: 'gold' },
        { use: 'summon', w: 2, cd: 2.6, id: 'ga_frame', n: 2, max: 4 },
        { use: 'toss', w: 2, cd: 2.4, obj: 'glob', n: 4, r: 1.3, mult: 1.3, elem: 'shadow', snd: 'slurp', pool: { r: 1.2, dur: 4, mult: .4 } } ] },
      { at: .3, sp: 2.2, moves: [
        { use: 'typewriter', w: 3, cd: 3, rows: 4, cols: 10, mult: 1.4, elem: 'shadow', col: 'gold' },
        { use: 'spiral', w: 2, cd: 3, arms: 5, rate: 6, speed: 4, dur: 2.8, mult: .55, elem: 'shadow' },
        { use: 'summon', w: 1, cd: 2.6, id: 'ga_brush', n: 6, max: 10 }, ENRAGE ] } ] });
})();
