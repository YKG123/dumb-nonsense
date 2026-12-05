// Lanternwitch — ACT 5 "The Sky Realm" (levels 41-50): enemies, bosses, zones. Ids + numbers only (text: js/text/en_sky.js).
// Town: the Alphabet Ruins, a floating island of huge weathered stone letters. Sky Realm (islands, harpies, flyers) -> the Weeping
// Forest (willows, crying ghosts, pale demons) -> Ghast Hive (pale honeycomb bleeding red; boss: the Ghast Mother) -> the Great
// Dungeon in the Sky (windows onto the sky, bridges between islands) -> Castle Flutia (poisoners; Baron Flutia is spared and gives
// up where the vampire lord went: north, to Frostfang -> act 6).
// Poison is dealt as 'shadow' damage (green-tinted projectiles and lingering pools).
(function () {
  const LW = window.LW;
  LW.ENEMIES = LW.ENEMIES || {}; LW.BOSSES = LW.BOSSES || {}; LW.ZONES = LW.ZONES || {};
  const E = LW.ENEMIES, B = LW.BOSSES, Z = LW.ZONES;
  const FEATH = ['#f8f0e0', '#c8b090', '#685838'], CLOUD = ['#ffffff', '#c8d8f0', '#7890b8'], PALE = ['#f0e8f0', '#b0a0b8', '#605068'],
    HIVE = ['#ff6070', '#c01830', '#600818'], VENOM = ['#c0f070', '#60a030', '#204010'], STONE = ['#c8c8d8', '#7878a0', '#383858'];
  const POISON = { c: ['#e8ffb0', '#90e040', '#407018'], size: 3, kind: 'orb' };

  // ---------------------------------------------------------------- Sky Realm
  E.harpy = { act: 5, spr: 'harpy', ai: 'swarm', hp: .5, dmg: 1.15, sp: 3.4, r: .28, elem: 'phys', fly: 10,
    atk: { range: .6, cd: .75 }, xp: .6, loot: .5, aggro: 10.5, blood: FEATH };
  E.skyray = { act: 5, spr: 'skyray', ai: 'charger', hp: 1.05, dmg: 1.1, sp: 2.5, r: .4, elem: 'light', res: { light: 40, cold: -15 }, fly: 8,
    atk: { range: 7, cd: 3.2, windup: .65, speed: 12, mult: 1.6 }, xp: 1.3, loot: 1.2, aggro: 10, blood: CLOUD };
  E.cloudling = { act: 5, spr: 'cloudling', ai: 'caster', hp: .7, dmg: 1.1, sp: 1.5, r: .32, elem: 'light', res: { light: 50, cold: 20 }, fly: 7,
    atk: { range: 8, cd: 3, delay: 1, r: 1.4, mult: 1.45, count: 2 }, xp: 1.2, loot: 1.1, aggro: 9.5, light: ['#f8ec70', 22, .4], blood: CLOUD };
  E.galecaller = { act: 5, spr: 'galecaller', ai: 'ranged', hp: .85, dmg: 1, sp: 1.7, r: .3, elem: 'cold', res: { cold: 40 },
    atk: { range: 8, keep: 5, cd: 2.3, speed: 7, count: 3, spread: .3, mult: .55, gfx: { c: ['#f0fcff', '#8fd8f8', '#4a90c8'], size: 2, kind: 'shard' } },
    xp: 1.2, loot: 1.1, aggro: 9.5, blood: FEATH };
  // ---------------------------------------------------------------- Weeping Forest
  E.weeper = { act: 5, spr: 'weeper', ai: 'phaser', hp: .85, dmg: 1.2, sp: 2, r: .3, elem: 'cold', res: { cold: 40, fire: -20 }, fly: 5,
    atk: { range: .7, cd: 1.1, fade: 2 }, xp: 1.2, loot: 1.1, aggro: 9.5, light: ['#c8e8ff', 18, .35], blood: PALE };
  E.paledemon = { act: 5, spr: 'paledemon', ai: 'melee', hp: 1.1, dmg: 1.1, sp: 2.1, r: .34, elem: 'shadow', res: { shadow: 35, light: -20 },
    atk: { range: .7, cd: .85, windup: .25 }, xp: 1.2, loot: 1.1, aggro: 9, blood: PALE };
  E.tearwisp = { act: 5, spr: 'tearwisp', ai: 'ranged', hp: .7, dmg: 1.05, sp: 1.8, r: .28, elem: 'cold', res: { cold: 50 }, fly: 8,
    atk: { range: 7.5, keep: 4.5, cd: 2.2, speed: 6, count: 1, spread: 0, mult: 1, gfx: { c: ['#f0fcff', '#a8d8f8', '#5080b0'], size: 3, kind: 'orb' } },
    xp: 1, loot: 1, aggro: 9.5, light: ['#a8d8f8', 20, .4], blood: PALE };
  E.willowhusk = { act: 5, spr: 'willowhusk', ai: 'summoner', hp: 1.3, dmg: .8, sp: 1.3, r: .4, elem: 'shadow', res: { shadow: 30, fire: -30 },
    atk: { cd: 5.5, summon: 'tearwisp', n: 2, max: 5 }, xp: 1.7, loot: 1.6, aggro: 9, blood: ['#90a878', '#506040', '#202818'] };
  // ---------------------------------------------------------------- Ghast Hive
  E.ghastdrone = { act: 5, spr: 'ghastdrone', ai: 'swarm', hp: .45, dmg: 1.15, sp: 3.3, r: .25, elem: 'phys', fly: 8,
    atk: { range: .6, cd: .75 }, xp: .5, loot: .4, aggro: 10.5, blood: HIVE };
  E.ghast = { act: 5, spr: 'ghast', ai: 'melee', hp: 2.3, dmg: .74, sp: 1.25, r: .48, elem: 'shadow', res: { shadow: 30, fire: -20 },
    atk: { range: 1, cd: 1.7, windup: .55 }, xp: 2.1, loot: 1.9, heavy: true, aggro: 8, blood: HIVE };
  E.hivenurse = { act: 5, spr: 'hivenurse', ai: 'healer', hp: 1, dmg: .8, sp: 1.6, r: .3, elem: 'shadow', res: { shadow: 30 },
    atk: { cd: 4, heal: .15, r: 4 }, xp: 1.4, loot: 1.3, aggro: 9, blood: HIVE };
  E.bloodspitter = { act: 5, spr: 'bloodspitter', ai: 'lobber', hp: .95, dmg: 1, sp: 1.4, r: .34, elem: 'fire', res: { fire: 30, cold: -15 },
    atk: { range: 7, cd: 3, r: 1.25, mult: .8, pool: 3, poolMult: .5 }, xp: 1.2, loot: 1.1, aggro: 9, blood: HIVE };
  // ---------------------------------------------------------------- Great Dungeon in the Sky
  E.skyjailer = { act: 5, spr: 'skyjailer', ai: 'melee', hp: 1.15, dmg: 1.05, sp: 1.9, r: .34, elem: 'phys', res: { cold: 20 },
    atk: { range: .75, cd: .95, windup: .3 }, xp: 1.2, loot: 1.1, aggro: 8.5, blood: STONE };
  E.chainghost = { act: 5, spr: 'chainghost', ai: 'charger', hp: 1, dmg: 1.15, sp: 2.3, r: .34, elem: 'cold', res: { cold: 40 }, fly: 5,
    atk: { range: 7, cd: 3.2, windup: .65, speed: 12, mult: 1.6 }, xp: 1.3, loot: 1.2, aggro: 10, light: ['#a8d8f8', 16, .3], blood: PALE };
  E.windeye = { act: 5, spr: 'windeye', ai: 'turret', hp: 1.5, dmg: .9, sp: 0, r: .4, elem: 'light', res: { light: 50 }, fly: 6,
    atk: { cd: 2.6, pattern: 'aim', count: 3, speed: 6, mult: .8, gfx: { c: ['#ffffe0', '#f8ec70', '#b8a0f0'], size: 2, kind: 'bolt' } },
    xp: 1.5, loot: 1.6, aggro: 9, light: ['#f8ec70', 24, .45], blood: STONE };
  E.gargolet = { act: 5, spr: 'gargolet', ai: 'leaper', hp: 1.05, dmg: 1.2, sp: 2.2, r: .34, elem: 'phys', res: { cold: 25, light: -20 },
    atk: { range: 5.5, cd: 3, r: 1.2, mult: 1.35, air: .6 }, xp: 1.3, loot: 1.2, aggro: 9.5, blood: STONE };
  // ---------------------------------------------------------------- Castle Flutia (poison = shadow, green)
  E.flutist = { act: 5, spr: 'flutist', ai: 'ranged', hp: .8, dmg: 1, sp: 1.7, r: .3, elem: 'light', res: { light: 30, shadow: 15 },
    atk: { range: 8, keep: 5, cd: 2.2, speed: 7.5, count: 1, spread: 0, mult: 1, gfx: { c: ['#ffffe0', '#f8ec70', '#b8a0f0'], size: 2, kind: 'shard' } },
    xp: 1.1, loot: 1.1, aggro: 9.5, blood: VENOM };
  E.toadguard = { act: 5, spr: 'toadguard', ai: 'melee', hp: 1.6, dmg: .9, sp: 1.6, r: .4, elem: 'shadow', res: { shadow: 30, cold: -20 },
    atk: { range: .8, cd: 1.2, windup: .4 }, xp: 1.5, loot: 1.4, aggro: 8.5, onDeath: { pool: { r: 1.2, dur: 3, mult: .4 } }, blood: VENOM };
  E.plagueknight = { act: 5, spr: 'plagueknight', ai: 'melee', hp: 2.4, dmg: .72, sp: 1.15, r: .46, elem: 'shadow', res: { shadow: 40, fire: -20 },
    atk: { range: .95, cd: 1.8, windup: .6 }, xp: 2.2, loot: 2, heavy: true, aggro: 8, blood: VENOM };
  E.venomspitter = { act: 5, spr: 'venomspitter', ai: 'lobber', hp: .9, dmg: 1, sp: 1.4, r: .32, elem: 'shadow', res: { shadow: 40 },
    atk: { range: 7.5, cd: 3, r: 1.3, mult: .8, pool: 3.5, poolMult: .5 }, xp: 1.2, loot: 1.1, aggro: 9, blood: VENOM };
  E.mosquito = { act: 5, spr: 'mosquito', ai: 'swarm', hp: .4, dmg: 1.15, sp: 3.6, r: .22, elem: 'shadow', fly: 9,
    atk: { range: .55, cd: .7 }, xp: .5, loot: .4, aggro: 10.5, blood: VENOM };

  // ---------------------------------------------------------------- bosses
  // The Ghast Mother (lvl 45, boss, Ghast Hive): the pale demon all the weeping comes from. Tears fall as rain; the hive bleeds.
  B.ghastmother = { act: 5, boss: true, idle: 'float', mini: false, spr: 'boss_ghastmother', hp: 1, dmg: 1, sp: 1.9, r: .75, elem: 'shadow', res: { shadow: 40, light: -15 },
    intro: 'ghast_intro', outro: 'ghast_outro',
    phases: [
      { at: 1, sp: 1.9, moves: [
        { use: 'brood', w: 3, cd: 2.8, n: 2, max: 5, hatch: 5, id: 'ghastdrone', into: 2 },
        { use: 'rain', w: 2, cd: 2.8, n: 6, r: 1.3, delay: 1, spreadR: 5, dur: 2, mult: 1.5, elem: 'cold', track: false },
        { use: 'volley', w: 2, cd: 2.1, n: 5, spread: .6, speed: 6, mult: .7, elem: 'shadow' },
        { use: 'wail', w: 1, cd: 3, n: 1, mult: 1.4, slow: .3, slowDur: 1.5 } ] },
      { at: .66, say: 'boss.ghastmother.p2', sp: 2.2, moves: [
        { use: 'wail', w: 0, once: true, n: 2, mult: 1.5, slow: .35, slowDur: 2 },
        { use: 'brood', w: 3, cd: 2.6, n: 3, max: 6, hatch: 4.5, id: 'ghastdrone', into: 2 },
        { use: 'wail', w: 2, cd: 3, n: 2, mult: 1.5, slow: .35, slowDur: 2 },
        { use: 'ring', w: 1, cd: 2.4, n: 16, speed: 4.4, mult: .7, elem: 'cold', rings: 2, gap: .6, twist: .22 },
        { use: 'charge', w: 1, cd: 2.4, windup: .8, speed: 11, mult: 2, trail: { elem: 'phys', dur: 3, mult: .5 } },
        { use: 'summon', w: 1, cd: 2.6, id: 'ghast', n: 1, max: 2 } ] },
      { at: .33, say: 'boss.ghastmother.p3', sp: 2.5, moves: [
        { use: 'enrage', w: 0, once: true, sp: 1.1, cdMult: .85, dmgMult: 1.1 },
        { use: 'wail', w: 2, cd: 2.8, n: 3, mult: 1.6, slow: .4, slowDur: 2 },
        { use: 'brood', w: 2, cd: 2.4, n: 3, max: 7, hatch: 4, id: 'ghast', into: 1 },
        { use: 'beam', w: 2, cd: 3.2, beams: 4, len: 9, dur: 2.8, rotSpeed: 1.1, windup: 1, mult: 1.6, elem: 'cold' },
        { use: 'rain', w: 2, cd: 2.6, n: 9, r: 1.3, delay: 1, spreadR: 5.5, dur: 2.2, mult: 1.6, elem: 'cold', track: true },
        { use: 'summon', w: 1, cd: 2.4, id: 'hivenurse', n: 1, max: 2 } ] } ] };

  // The Windwarden (lvl 47, sky dungeon miniboss): jailer of the floating cells. Gusts sweep the bridges.
  B.windwarden = { act: 5, boss: true, idle: 'float', mini: true, spr: 'windwarden', hp: .34, dmg: 1, sp: 2, r: .6, elem: 'light', res: { light: 40, cold: -15 },
    intro: 'ww_intro', outro: 'ww_outro',
    phases: [
      { at: 1, sp: 2, moves: [
        { use: 'gust', w: 2, cd: 2.8, dur: 2, str: 2.2 },
        { use: 'wall', w: 2, cd: 3, gapW: 3, speed: 4, mult: 2, elem: 'light', dir: 'aim' },
        { use: 'volley', w: 3, cd: 2, n: 5, spread: .7, speed: 7, mult: .7, elem: 'light' },
        { use: 'summon', w: 1, cd: 3, id: 'chainghost', n: 2, max: 3 } ] },
      { at: .5, say: 'boss.windwarden.p2', sp: 2.3, moves: [
        { use: 'gust', w: 3, cd: 2.6, dur: 2.4, str: 2.6 },
        { use: 'spiral', w: 2, cd: 3, arms: 3, rate: 6, speed: 4.5, dur: 3, mult: .6, elem: 'light' },
        { use: 'teleport', w: 2, cd: 2.2, to: 'near', then: { use: 'slam', at: 'self', r: 2.4, delay: .8, mult: 2.2, elem: 'light' } },
        { use: 'wall', w: 2, cd: 2.8, gapW: 3, speed: 4.4, mult: 2.2, elem: 'light', dir: 'aim' } ] } ] };

  // Baron Flutia (lvl 50, boss, Castle Flutia): a perfumed coward who sold the night by the bottle. Poison everywhere.
  // spare: at 0 life he grovels instead of dying, and gives up the vampire lord's hiding place (Frostfang -> act 6).
  B.baron_flutia = { act: 5, boss: true, idle: 'sway', laugh: { snd: 'cackle', col: '#d8a0f0', p: .22 }, mini: false, spr: 'boss_flutia', hp: 1, dmg: 1, sp: 2.2, r: .6, elem: 'shadow', res: { shadow: 40, light: 25, fire: -15 },
    intro: 'flutia_intro', outro: 'flutia_outro', spare: 'npc_flutia',
    phases: [
      { at: 1, sp: 2.2, moves: [
        { use: 'volley', w: 3, cd: 2, n: 5, spread: .6, speed: 7, mult: .7, elem: 'light' },
        { use: 'toss', w: 2, cd: 2.4, obj: 'bottle', col: 'green', n: 3, r: 1.1, mult: 1.2, elem: 'shadow', snd: 'shatter', pool: { r: 1.2, dur: 5, mult: .45 } },
        { use: 'flee', w: 1, cd: 2.4, dur: 1.6, speed: 4, every: .45 },
        { use: 'summon', w: 1, cd: 2.8, id: 'mosquito', n: 5, max: 10 } ] },
      { at: .66, say: 'boss.baron_flutia.p2', sp: 2.5, moves: [
        { use: 'flee', w: 3, cd: 2.2, dur: 2, speed: 4.4, every: .35 },
        { use: 'teleport', w: 2, cd: 2.2, to: 'far', then: { use: 'volley', n: 7, spread: .9, speed: 7, mult: .7, elem: 'light', bursts: 2, gap: .35 } },
        { use: 'toss', w: 2, cd: 2.2, obj: 'bottle', col: 'green', n: 4, r: 1.1, mult: 1.2, elem: 'shadow', snd: 'shatter', pool: { r: 1.3, dur: 6, mult: .5 } },
        { use: 'orbs', w: 1, cd: 2.6, n: 3, speed: 2.5, life: 6, mult: 1, elem: 'light' },
        { use: 'summon', w: 1, cd: 2.6, id: 'toadguard', n: 2, max: 3 } ] },
      { at: .33, say: 'boss.baron_flutia.p3', sp: 2.8, moves: [
        { use: 'enrage', w: 0, once: true, sp: 1.1, cdMult: .85, dmgMult: 1.1 },
        { use: 'flee', w: 2, cd: 2, dur: 2.2, speed: 4.8, every: .3 },
        { use: 'teleport', w: 2, cd: 2, to: 'center', then: { use: 'spiral', arms: 3, rate: 7, speed: 4.6, dur: 3.5, mult: .6, elem: 'light' } },
        { use: 'toss', w: 2, cd: 2, obj: 'bottle', col: 'green', n: 5, r: 1.1, mult: 1.2, elem: 'shadow', snd: 'shatter', pool: { r: 1.3, dur: 6, mult: .5 } },
        { use: 'wall', w: 1, cd: 3, gapW: 3, speed: 4.2, mult: 2.3, elem: 'shadow', dir: 'aim' },
        { use: 'nova', w: 1, cd: 2.6, speed: 5, width: .8, mult: 2, elem: 'light', n: 2, gap: .9 },
        { use: 'shield', w: 1, cd: 3, dur: 4, summon: { id: 'plagueknight', n: 1 } } ] } ] };

  // the Ghast Mother's eggs (her 'brood' move): hatch into ghasts if left alone (brain in js/boss_moves.js)
  E.ghast_egg = { act: 5, spr: 'ghast_egg', brain: 'egg', ai: 'melee', hp: .6, dmg: 0, sp: 0, r: .35, elem: 'phys', heavy: true, xp: 0, loot: 0 };

  // ---------------------------------------------------------------- zones
  const NPCS = tag => [{ id: 'bram', role: 'vendor', dlg: 'bram_' + tag }, { id: 'odile', role: 'talk', dlg: 'odile_' + tag }];
  Z.alphabet = { act: 5, lvl: 41, theme: 'alphabet', next: 'skyrealm', prev: 'netsu', camp: true,
    layout: { type: 'camp', size: 28, seed: 4101, radius: 6.5 },
    packs: null, mini: null, boss: null, story: { enter: 'alphabet_enter', clear: null }, music: 'hearth', npcs: NPCS('alpha') };
  Z.skyrealm = { act: 5, lvl: 41, theme: 'skyisles', next: 'fogspire', prev: 'alphabet',
    layout: { mapdef: 'sky_isles', type: 'path', size: 54, seed: 4111, spurs: 2, chests: 3, plan: [
      { k: 'room', shape: 'clearing', r: 4 }, { k: 'skybridge', len: 10, w: 3.6 }, { k: 'room', shape: 'isle', r: 7 }, { k: 'skybridge', len: 9, w: 3.6 },
      { k: 'room', shape: 'isle', r: 6 }, { k: 'skybridge', len: 10, w: 3.6 }, { k: 'room', shape: 'isle', r: 8 }, { k: 'skybridge', len: 9, w: 3.6 },
      { k: 'room', shape: 'isle', r: 6.5 }, { k: 'skybridge', len: 10, w: 3.6 }, { k: 'room', shape: 'isle', r: 6 }] },
    packs: { n: 12, size: [3, 6], table: [['harpy', 4], ['skyray', 2], ['cloudling', 2], ['galecaller', 3]], magic: .14, rare: .04 },
    mini: null, boss: null, story: { enter: 'skyrealm_enter', clear: null }, music: 'dusk' };
  // stone spires standing out of the cloud sea, past the sky isles   // 2026-12-05: every A-side act = town + 6 areas + act boss; new areas borrowed from the map-only places (native monsters: js/data/foes_maps*.js)
  Z.fogspire = { act: 5, lvl: 42, theme: 'fogspire', next: 'weeping', prev: 'skyrealm',
    layout: { mapdef: 'fog_spires', type: 'open', size: 50, seed: 4115, chests: 3 },
    packs: { n: 12, size: [3, 6], table: [['fg_gull', 6], ['fg_ray', 4], ['fg_steeplejack', 3], ['fg_wraith', 3]], magic: 0.14, rare: 0.04 },
    mini: null, boss: null, story: { enter: 'fogspire_enter', clear: null }, music: 'dusk' };
  Z.weeping = { act: 5, lvl: 44, theme: 'weeping', next: 'infestation', prev: 'fogspire',
    layout: { mapdef: 'weeping_willows', type: 'path', size: 52, seed: 4121, shapes: ['winding', 'winding', 'loop'], chests: 3 },
    packs: { n: 12, size: [3, 6], table: [['weeper', 4], ['paledemon', 4], ['tearwisp', 2], ['willowhusk', 1]], magic: .14, rare: .04 },
    mini: null, boss: null, story: { enter: 'weeping_enter', clear: null }, music: 'graves' };
  // the bug spire grown up the side of the Ghast Hive
  Z.infestation = { act: 5, lvl: 45, theme: 'infestation', next: 'ghasthive', prev: 'weeping',
    layout: { mapdef: 'swarm_spire', type: 'open', size: 50, seed: 4125, chests: 2 },
    packs: { n: 12, size: [3, 6], table: [['in_locust', 6], ['in_spitter', 4], ['in_beetle', 3], ['in_larva', 3]], magic: 0.14, rare: 0.04 },
    mini: null, boss: null, story: { enter: 'swarmspire_enter', clear: null }, music: 'graves' };
  Z.ghasthive = { act: 5, lvl: 46, theme: 'hive', next: 'skydungeon', prev: 'infestation',
    layout: { mapdef: 'ghast_hive', type: 'cave', size: 52, seed: 4131, shapes: ['cave', 'cave', 'loop'], bossR: 9.5, chests: 2 },
    packs: { n: 12, size: [3, 6], table: [['ghastdrone', 4], ['ghast', 2], ['hivenurse', 1], ['bloodspitter', 2], ['paledemon', 2]], magic: .14, rare: .04 },
    mini: null, boss: 'ghastmother', story: { enter: 'hive_enter', clear: 'hive_clear' }, music: 'sovereign' };
  // the dungeon: stone halls with windows onto the sky, and open-air bridges hopping between floating islands
  Z.skydungeon = { act: 5, lvl: 47, theme: 'skydungeon', next: 'flutia', prev: 'ghasthive',
    layout: { mapdef: 'sky_dungeon', type: 'rooms', size: 56, seed: 4141, spurs: 2, chests: 3, plan: [
      { k: 'room', shape: 'hall', r: 3.8 }, { k: 'hall', len: 12, w: 3 }, { k: 'room', shape: 'vault', r: 5.5 }, { k: 'skybridge', len: 12, w: 3.2 },
      { k: 'room', shape: 'court', r: 5 }, { k: 'hall', len: 10, w: 3, n: 2 }, { k: 'room', shape: 'cross', r: 5 }, { k: 'skybridge', len: 12, w: 3.2 },
      { k: 'room', shape: 'cover', r: 5 }, { k: 'hall', len: 10, w: 3 }, { k: 'room', shape: 'vault', r: 5.5 }, { k: 'skybridge', len: 10, w: 3.2 }, { k: 'room', shape: 'hall', r: 6 }] },
    packs: { n: 12, size: [3, 6], table: [['skyjailer', 4], ['chainghost', 3], ['windeye', 1], ['gargolet', 3], ['harpy', 2]], magic: .14, rare: .04 },
    mini: 'windwarden', boss: null, story: { enter: 'skydungeon_enter', clear: 'skydungeon_clear' }, music: 'waltz' };
  Z.flutia = { act: 5, lvl: 49, theme: 'castle', next: 'a6camp', prev: 'skydungeon',
    layout: { mapdef: 'castle_flutia', type: 'rooms', size: 56, seed: 4151, shapes: ['halls', 'halls', 'loop'], bossR: 9, chests: 3 },
    packs: { n: 15, size: [3, 6], table: [['flutist', 3], ['toadguard', 3], ['plagueknight', 1], ['venomspitter', 2], ['mosquito', 3]], magic: .14, rare: .04 },
    mini: null, boss: 'baron_flutia', story: { enter: 'flutia_enter', clear: 'flutia_clear' }, music: 'sovereign' };
})();
