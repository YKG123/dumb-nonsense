// Lanternwitch — ACT 1 "The Basin" (levels 1-10): enemies, bosses, zones. Ids + numbers only (text: js/text/en_basin.js).
// Wren washes up on the shore of a great lake under a starry, endless night. Tutorial act:
//   Basin: slow drowned + mirelings, then a big fire-empowered brute that only walks at you and swings (teaches "keep moving").
//   Twilight Encampment (town) -> Jong Ai Campgrounds (spiders, wide converging paths) -> Head Lodge (blighted cabin, boss)
//   -> Fields of Regret (irradiated, mutants) -> Mau Sung Reactor (melted-down plant, miniboss) -> Outer Darkness (act boss: The Grasp).
// Radiation is dealt as 'light' damage (sickly yellow-green); the dark under the reactor uses glowing-eye sprites (glow chars).
(function () {
  const LW = window.LW;
  LW.ENEMIES = LW.ENEMIES || {}; LW.BOSSES = LW.BOSSES || {}; LW.ZONES = LW.ZONES || {};
  const E = LW.ENEMIES, B = LW.BOSSES, Z = LW.ZONES;
  const MUD = ['#9aa890', '#5a6a58', '#2e3a34'], SLIME = ['#c8e070', '#7a9a3a', '#3a4a1e'], BLOOD = ['#ee3a4a', '#9c1c32', '#50122a'],
    BUG = ['#c8b8d8', '#6a5a7a', '#2a2234'], RAD = ['#e8f070', '#a8b040', '#4a5020'], INK = ['#8a8aa8', '#3a3a58', '#121220'];

  // ---------------------------------------------------------------- the Basin (tutorial: slow and soft)
  E.drowned = { act: 1, spr: 'drowned', ai: 'melee', hp: .7, dmg: .75, sp: 1.05, r: .32, elem: 'phys', res: { fire: -25 },
    atk: { range: .65, cd: 1.3, windup: .45 }, xp: 1, loot: 1, aggro: 7.5, blood: MUD };
  E.mireling = { act: 1, spr: 'mireling', ai: 'swarm', hp: .35, dmg: .7, sp: 1.6, r: .24, elem: 'phys',
    atk: { range: .55, cd: 1.1 }, xp: .5, loot: .5, aggro: 7, blood: MUD };
  // ---------------------------------------------------------------- Jong Ai Campgrounds
  E.campspider = { act: 1, spr: 'campspider', ai: 'swarm', hp: .45, dmg: 1.1, sp: 3.1, r: .26, elem: 'phys',
    atk: { range: .6, cd: .85 }, xp: .5, loot: .5, aggro: 9, blood: BUG };
  E.camper = { act: 1, spr: 'camper', ai: 'melee', hp: 1, dmg: 1, sp: 1.6, r: .32, elem: 'phys', res: { fire: -20 },
    atk: { range: .65, cd: 1.0, windup: .3 }, xp: 1, loot: 1, aggro: 8.5, blood: BLOOD };
  E.webspitter = { act: 1, spr: 'webspitter', ai: 'ranged', hp: .7, dmg: 1, sp: 1.8, r: .3, elem: 'cold', res: { cold: 25 },
    atk: { range: 7, keep: 4.5, cd: 2.4, speed: 5, count: 1, spread: 0, mult: 1, gfx: { c: ['#f0f4ff', '#c8d0e8', '#7a80a0'], size: 3, kind: 'orb' } },
    xp: 1, loot: 1, aggro: 9, blood: BUG };
  E.hatchling = { act: 1, spr: 'hatchling', ai: 'swarm', hp: .3, dmg: .9, sp: 3, r: .2, elem: 'phys',
    atk: { range: .5, cd: .8 }, xp: .2, loot: .1, aggro: 10, blood: BUG };
  E.broodmother = { act: 1, spr: 'broodmother', ai: 'summoner', hp: 1.3, dmg: .8, sp: 1.3, r: .4, elem: 'phys',
    atk: { cd: 5, summon: 'hatchling', n: 3, max: 6 }, xp: 1.6, loot: 1.5, aggro: 9, blood: BUG };
  // ---------------------------------------------------------------- Fields of Regret (radiation = 'light')
  E.mutant = { act: 1, spr: 'mutant', ai: 'melee', hp: 2.1, dmg: .75, sp: 1.25, r: .44, elem: 'phys', res: { light: 30 },
    atk: { range: .85, cd: 1.6, windup: .55 }, xp: 2, loot: 1.8, heavy: true, aggro: 8, blood: RAD };
  E.glowhound = { act: 1, spr: 'glowhound', ai: 'charger', hp: .9, dmg: 1.1, sp: 2.6, r: .36, elem: 'light', res: { light: 40 },
    atk: { range: 6, cd: 3.4, windup: .7, speed: 10.5, mult: 1.5 }, xp: 1.1, loot: 1, aggro: 9.5, light: ['#d8f070', 20, .35], blood: RAD };
  E.sludger = { act: 1, spr: 'sludger', ai: 'lobber', hp: .9, dmg: 1, sp: 1.3, r: .34, elem: 'light', res: { light: 50, fire: -20 },
    atk: { range: 7, cd: 3.2, r: 1.2, mult: .8, pool: 3, poolMult: .45 }, xp: 1.2, loot: 1.1, aggro: 9, light: ['#c8e070', 22, .4], blood: SLIME };
  E.fencecrawler = { act: 1, spr: 'fencecrawler', ai: 'leaper', hp: .9, dmg: 1.15, sp: 2.2, r: .32, elem: 'phys',
    atk: { range: 5, cd: 3.2, r: 1.1, mult: 1.3, air: .6 }, xp: 1.2, loot: 1.1, aggro: 9, blood: RAD };
  // ---------------------------------------------------------------- Mau Sung Reactor
  E.hazmat = { act: 1, spr: 'hazmat', ai: 'melee', hp: 1.2, dmg: 1, sp: 1.7, r: .32, elem: 'phys', res: { light: 40, fire: 20 },
    atk: { range: .65, cd: .95, windup: .3 }, xp: 1.1, loot: 1, aggro: 8.5, blood: RAD };
  E.rodworker = { act: 1, spr: 'rodworker', ai: 'ranged', hp: .8, dmg: 1, sp: 1.6, r: .3, elem: 'light', res: { light: 40 },
    atk: { range: 7, keep: 4.5, cd: 2.3, speed: 6, count: 1, spread: 0, mult: 1, gfx: { c: ['#f8ffd0', '#d8f070', '#7a9030'], size: 2, kind: 'bolt' } },
    xp: 1, loot: 1, aggro: 9, light: ['#d8f070', 16, .3], blood: RAD };
  E.coreling = { act: 1, spr: 'coreling', ai: 'exploder', hp: .5, dmg: 1.2, sp: 2.7, r: .28, elem: 'light',
    atk: { fuse: .7, r: 1.8, mult: 1.9 }, xp: .8, loot: .6, aggro: 9, light: ['#e8f870', 26, .55], blood: RAD };
  E.irradiant = { act: 1, spr: 'irradiant', ai: 'caster', hp: .65, dmg: 1.1, sp: 1.5, r: .28, elem: 'light', res: { light: 60 },
    atk: { range: 7.5, cd: 3.1, delay: 1, r: 1.4, mult: 1.4, count: 1 }, xp: 1.1, loot: 1, aggro: 9, light: ['#e0f870', 26, .5], blood: RAD };
  // ---------------------------------------------------------------- Outer Darkness (eyes glow at zero light)
  E.clawling = { act: 1, spr: 'clawling', ai: 'melee', hp: .9, dmg: 1.15, sp: 2.4, r: .3, elem: 'shadow', res: { shadow: 40, light: -25 },
    atk: { range: .7, cd: .8, windup: .2 }, xp: 1, loot: 1, aggro: 9, blood: INK };
  E.stilter = { act: 1, spr: 'stilter', ai: 'charger', hp: 1, dmg: 1.1, sp: 2.4, r: .38, elem: 'phys', res: { shadow: 30 },
    atk: { range: 6.5, cd: 3.2, windup: .65, speed: 11, mult: 1.5 }, xp: 1.2, loot: 1.1, aggro: 10, blood: INK };
  E.watcher = { act: 1, spr: 'watcher', ai: 'caster', hp: .7, dmg: 1.1, sp: 1.5, r: .3, elem: 'shadow', res: { shadow: 50, light: -30 }, fly: 6,
    atk: { range: 8, cd: 3, delay: 1, r: 1.4, mult: 1.45, count: 1 }, xp: 1.2, loot: 1, aggro: 10, blood: INK };
  E.creeper = { act: 1, spr: 'creeper', ai: 'phaser', hp: .8, dmg: 1.2, sp: 2, r: .3, elem: 'shadow', res: { shadow: 40 },
    atk: { range: .7, cd: 1.2, fade: 2 }, xp: 1.2, loot: 1.1, aggro: 9, blood: INK };

  // ---------------------------------------------------------------- bosses
  // Old Burnwater (lvl 1, the Basin): a huge drowned thing with a fire in its chest. It ONLY walks at you and swings; it never runs.
  // Everything is a slow, telegraphed melee slam. P2 its footsteps start to burn.
  B.burnwater = { act: 1, boss: true, idle: 'heave', mini: false, spr: 'boss_burnwater', hp: .18, dmg: .9, sp: 1.15, r: .7, keep: .8, elem: 'fire', res: { fire: 50, cold: -25 },
    intro: 'basin_boss_intro', outro: 'basin_boss_outro',
    phases: [
      { at: 1, sp: 1.15, moves: [
        { use: 'slam', w: 4, cd: 1.6, at: 'self', r: 1.9, delay: 1.0, mult: 1.6, elem: 'fire' },
        { use: 'slam', w: 1, cd: 2.2, at: 'player', r: 1.4, delay: 1.2, mult: 1.4, elem: 'fire' },
        { use: 'bloat', w: 1, cd: 2.6, windup: 1.5, r: 2, n: 8, speed: 3.2, mult: 1.5, pmult: .5, elem: 'fire' } ] },
      { at: .5, say: 'boss.burnwater.p2', sp: 1.3, moves: [
        { use: 'bloat', w: 0, once: true, windup: 1.3, r: 2.2, n: 12, speed: 3.5, mult: 1.6, pmult: .55, elem: 'fire', pools: 2 },
        { use: 'slam', w: 3, cd: 1.5, at: 'self', r: 2.1, delay: .95, mult: 1.7, elem: 'fire' },
        { use: 'bloat', w: 2, cd: 2.4, windup: 1.3, r: 2.2, n: 12, speed: 3.5, mult: 1.6, pmult: .55, elem: 'fire', pools: 2 },
        { use: 'burrow', w: 1, cd: 2.6, dur: 1.4, speed: 3.6, r: 1.8, delay: .95, mult: 1.6, elem: 'fire' },
        { use: 'pools', w: 1, cd: 2, n: 2, r: 1.1, dur: 4, mult: .4, elem: 'fire', at: 'player' } ] } ] };

  // The Lodgemother (lvl 5, Head Lodge): the blight that nested in the camp's head lodge. Spiders, webbing, sickly fans.
  B.lodgemother = { act: 1, boss: true, idle: 'breathe', mini: false, spr: 'boss_lodgemother', hp: .45, dmg: 1, sp: 1.8, r: .7, elem: 'phys', res: { cold: 30, fire: -20 },
    intro: 'lodge_boss_intro', outro: 'lodge_boss_outro',
    phases: [
      { at: 1, sp: 1.8, moves: [
        { use: 'web', w: 2, cd: 2.4, n: 2, r: 1.5, dur: 5 },
        { use: 'volley', w: 2, cd: 2.2, n: 5, spread: .6, speed: 5.5, mult: .7, elem: 'cold' },
        { use: 'summon', w: 2, cd: 2.8, id: 'hatchling', n: 4, max: 8 },
        { use: 'slam', w: 2, cd: 2.4, at: 'self', r: 2.2, delay: .9, mult: 1.9, elem: 'phys' } ] },
      { at: .55, say: 'boss.lodgemother.p2', sp: 2.1, moves: [
        { use: 'drop', w: 0, once: true, track: 1.6, fall: .6, r: 2, mult: 2.1, elem: 'phys', ring: 10, ringMult: .55 },
        { use: 'drop', w: 3, cd: 2.6, track: 1.5, fall: .55, r: 2, mult: 2.1, elem: 'phys', ring: 10, ringMult: .55 },
        { use: 'web', w: 2, cd: 2.2, n: 3, r: 1.6, dur: 6 },
        { use: 'ring', w: 1, cd: 2.4, n: 12, speed: 4.2, mult: .7, elem: 'cold', rings: 2, gap: .6, twist: .2 },
        { use: 'summon', w: 2, cd: 2.6, id: 'campspider', n: 3, max: 6 },
        { use: 'volley', w: 1, cd: 2, n: 5, spread: .7, speed: 6, mult: .7, elem: 'cold', bursts: 2, gap: .35 } ] } ] };

  // The Liquidator (lvl 8, reactor miniboss): a cleanup man fused to his suit. Rains hot slurry.
  B.liquidator = { act: 1, boss: true, idle: 'breathe', mini: true, spr: 'liquidator', hp: .32, dmg: 1, sp: 1.7, r: .6, elem: 'light', res: { light: 50 },
    intro: 'liq_intro', outro: 'liq_outro',
    phases: [
      { at: 1, sp: 1.7, moves: [
        { use: 'hose', w: 3, cd: 2.4, arc: 1.3, dur: 1.6, len: 6, mult: .3, elem: 'light', col: 'green' },
        { use: 'toss', w: 2, cd: 2.6, obj: 'barrel', n: 2, r: 1.3, mult: 1.4, elem: 'light', col: 'green', air: .9, snd: 'boom', pool: { r: 1.2, dur: 5, mult: .4 } },
        { use: 'volley', w: 1, cd: 2, n: 3, spread: .4, speed: 6, mult: .75, elem: 'light' },
        { use: 'summon', w: 1, cd: 3, id: 'coreling', n: 2, max: 4 } ] },
      { at: .5, say: 'boss.liquidator.p2', sp: 2, moves: [
        { use: 'hose', w: 3, cd: 2.2, arc: 1.9, dur: 2.2, len: 7, mult: .32, elem: 'light', col: 'green' },
        { use: 'toss', w: 2, cd: 2.4, obj: 'barrel', n: 3, r: 1.3, mult: 1.4, elem: 'light', col: 'green', air: .9, snd: 'boom', pool: { r: 1.3, dur: 6, mult: .45 } },
        { use: 'charge', w: 2, cd: 2.5, windup: .8, speed: 9, mult: 1.8, trail: { elem: 'light', dur: 3, mult: .45 } },
        { use: 'rain', w: 1, cd: 2.8, n: 7, r: 1.2, delay: 1, spreadR: 5, dur: 2, mult: 1.4, elem: 'light', track: true },
        { use: 'summon', w: 1, cd: 3, id: 'coreling', n: 3, max: 5 } ] } ] };

  // The Grasp (lvl 10, act boss, Outer Darkness): a pale crouching thing that is mostly HANDS. It punches (dash),
  // squashes (big slow slams on you), and sweeps the floor flat (walls). Only its eyes and knuckles catch the light.
  B.thegrasp = { act: 1, boss: true, idle: 'breathe', mini: false, spr: 'boss_grasp', hp: 1, dmg: 1, sp: 1.9, r: .75, elem: 'shadow', res: { shadow: 40, light: -15 },
    intro: 'grasp_intro', outro: 'grasp_outro',
    phases: [
      { at: 1, sp: 1.9, moves: [
        { use: 'slam', w: 3, cd: 2.2, at: 'player', r: 1.9, delay: 1, mult: 2.2, elem: 'phys' },                 // SQUASH
        { use: 'charge', w: 3, cd: 2.3, windup: .75, speed: 12, mult: 1.9 },                                      // PUNCH
        { use: 'volley', w: 1, cd: 2, n: 5, spread: .6, speed: 6, mult: .7, elem: 'shadow' } ] },
      // P2: the hands tear off and hunt you on their own (squash / swipe / clap); kill one = a chunk off the boss, it regrows
      { at: .66, say: 'boss.thegrasp.p2', sp: 1.4, moves: [
        { use: 'detach', w: 0, once: true, n: 2, hp: .07, link: .35, chunk: .05, regrow: 12 },
        { use: 'clap', w: 3, cd: 2.6, r: 3.2, windup: 1.05, mult: 2.2 },
        { use: 'volley', w: 2, cd: 2, n: 5, spread: .6, speed: 6, mult: .7, elem: 'shadow' },
        { use: 'nova', w: 1, cd: 2.6, speed: 4.6, width: .8, mult: 1.8, elem: 'shadow' },
        { use: 'summon', w: 1, cd: 2.6, id: 'clawling', n: 3, max: 6 } ] },
      // P3: it grows more hands
      { at: .33, say: 'boss.thegrasp.p3', sp: 1.6, moves: [
        { use: 'enrage', w: 0, once: true, sp: 1.1, cdMult: .85, dmgMult: 1.1 },
        { use: 'detach', w: 0, once: true, n: 4, hp: .06, link: .35, chunk: .04, regrow: 9 },
        { use: 'clap', w: 3, cd: 2.4, r: 3.4, windup: .95, mult: 2.4 },
        { use: 'rain', w: 2, cd: 2.8, n: 6, r: 1.6, delay: 1.05, spreadR: 5, dur: 2, mult: 2, elem: 'phys', track: true },   // hands everywhere
        { use: 'nova', w: 2, cd: 2.6, speed: 5, width: .8, mult: 2, elem: 'shadow', n: 2, gap: .9 },
        { use: 'volley', w: 1, cd: 2, n: 7, spread: .8, speed: 6.5, mult: .7, elem: 'shadow', bursts: 2, gap: .35 },
        { use: 'summon', w: 1, cd: 2.4, id: 'creeper', n: 2, max: 4 } ] } ] };

  // a severed hand of the Grasp (spawned by its 'detach' move; brain in js/boss_moves.js). HP/damage are set from the boss.
  E.grasp_hand = { act: 1, spr: 'grasp_hand', brain: 'hand', ai: 'melee', hp: 1, dmg: 1, sp: 3, r: .45, elem: 'phys', heavy: true, res: { shadow: 40, light: -15 }, xp: 0, loot: 0, blood: INK };

  // ---------------------------------------------------------------- zones
  Z.basin = { act: 1, lvl: 1, theme: 'basin', next: 'twilight', prev: null,
    layout: { mapdef: 'basin_shore', type: 'path', size: 44, seed: 11, spurs: 1, plan: [
      { k: 'room', shape: 'shore', r: 7 }, { k: 'path', len: 16, w: 6.5 }, { k: 'room', shape: 'grove', r: 5 }, { k: 'path', len: 14, w: 6 },
      { k: 'room', shape: 'pond', r: 5 }, { k: 'path', len: 16, w: 6.5 }, { k: 'room', shape: 'grove', r: 4.6 }, { k: 'path', len: 10, w: 6 }, { k: 'room', shape: 'clearing', r: 8.5 }] },
    packs: { n: 14, size: [2, 4], table: [['drowned', 6], ['mireling', 3]], magic: .08, rare: 0 },
    mini: null, boss: 'burnwater', story: { enter: 'basin_enter', clear: 'basin_clear' }, music: 'dusk' };
  Z.twilight = { act: 1, lvl: 2, theme: 'twilight', next: 'jongai', prev: 'basin', camp: true,
    layout: { type: 'camp', size: 28, seed: 202, radius: 6.5 },
    packs: null, mini: null, boss: null, story: { enter: 'twilight_enter', clear: null }, music: 'hearth',
    npcs: [{ id: 'bram', role: 'vendor', dlg: 'bram_twilight' }, { id: 'marlo', role: 'talk', dlg: 'marlo_twilight' }] };
  Z.jongai = { act: 1, lvl: 2, theme: 'jongai', next: 'headlodge', prev: 'twilight',
    layout: { type: 'open', size: 50, seed: 303, mapdef: 'jongai_ruins', chests: 3 },   // drawn template (js/data/mapdefs.js): walk-in ruined cabins
    // was: shapes: ['loop', 'loop', 'open'], core: 'wall', rocks: .03
    packs: { n: 15, size: [3, 5], table: [['campspider', 5], ['camper', 4], ['webspitter', 2], ['broodmother', 1]], magic: .12, rare: .03 },
    mini: null, boss: null, story: { enter: 'jongai_enter', clear: null }, music: 'dusk' };
  Z.headlodge = { act: 1, lvl: 3, theme: 'lodge', next: 'regret', prev: 'jongai',
    layout: { mapdef: 'head_lodge', type: 'rooms', size: 40, seed: 404, spurs: 1, plan: [
      { k: 'room', shape: 'hall', r: 3.6 }, { k: 'hall', len: 9, w: 3 }, { k: 'room', shape: 'vault', r: 4.6 }, { k: 'hall', len: 8, w: 3, n: 2 },
      { k: 'room', shape: 'cover', r: 4.6 }, { k: 'hall', len: 8, w: 3 }, { k: 'room', shape: 'hall', r: 7.5 }] },
    packs: { n: 8, size: [3, 5], table: [['campspider', 4], ['camper', 3], ['broodmother', 1], ['webspitter', 2]], magic: .14, rare: .04 },
    mini: null, boss: 'lodgemother', story: { enter: 'lodge_enter', clear: 'lodge_clear' }, music: 'graves' };
  Z.regret = { act: 1, lvl: 4, theme: 'regret', next: 'quarantine', prev: 'headlodge',
    layout: { mapdef: 'regret_fields', type: 'open', size: 52, seed: 505, shapes: ['open', 'open', 'lakeside'], lows: 12, clumps: 6, rocks: .03, chests: 3 },
    packs: { n: 15, size: [3, 6], table: [['mutant', 2], ['glowhound', 3], ['sludger', 2], ['fencecrawler', 3], ['drowned', 2]], magic: .14, rare: .04 },
    mini: null, boss: null, story: { enter: 'regret_enter', clear: null }, music: 'redmoon' };
  // the evacuated houses inside the reactor's quarantine line, eaten by white mould   // 2026-12-05: every A-side act = town + 6 areas + act boss; new areas borrowed from the map-only places (native monsters: js/data/foes_maps*.js)
  Z.quarantine = { act: 1, lvl: 5, theme: 'quarantine', next: 'reactor', prev: 'regret',
    layout: { mapdef: 'quarantine_house', type: 'rooms', size: 44, seed: 551, chests: 2 },
    packs: { n: 14, size: [3, 5], table: [['qt_crawler', 6], ['qt_patient', 4], ['qt_moth', 3], ['qt_spore', 3]], magic: 0.12, rare: 0.03 },
    mini: null, boss: null, story: { enter: 'quarantine_enter', clear: null }, music: 'graves' };
  Z.reactor = { act: 1, lvl: 7, theme: 'reactor', next: 'outerdark', prev: 'quarantine',
    layout: { mapdef: 'reactor_plant', type: 'rooms', size: 50, seed: 606, shapes: ['halls', 'halls', 'loop'], pits: 3, lows: 6, chests: 2 },
    packs: { n: 16, size: [3, 6], table: [['hazmat', 4], ['rodworker', 3], ['coreling', 2], ['irradiant', 2], ['mutant', 1]], magic: .14, rare: .04 },
    mini: 'liquidator', boss: null, story: { enter: 'reactor_enter', clear: 'reactor_clear' }, music: 'waltz' };
  Z.outerdark = { act: 1, lvl: 9, theme: 'outerdark', next: 'a2camp', prev: 'reactor',
    layout: { mapdef: 'outer_dark', type: 'cave', size: 50, seed: 707, shapes: ['cave'], bossR: 9, chests: 2 },
    packs: { n: 14, size: [3, 6], table: [['clawling', 5], ['stilter', 2], ['watcher', 2], ['creeper', 2]], magic: .14, rare: .04 },
    mini: null, boss: 'thegrasp', story: { enter: 'outerdark_enter', clear: 'outerdark_clear' }, music: 'sovereign' };
})();
