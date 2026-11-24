// Lanternwitch — ACT 3 "The Tranquility" (levels 21-30): enemies, bosses, zones. Ids + numbers only (text: js/text/en_ship.js).
// Morcant's throne was a trick. The one person who could track him, Sister Odile, was taken aboard the Tranquility -- a cruise
// liner beached in the eternal night. Camp in a parking lot -> Whyi Shopping Center -> Whyi Highway (overpasses over the lower lanes)
// -> Amber Reef (dock bridges over the half-dry reef) -> the Tranquility (outer decks) -> Boiler Rooms -> 1F cabins -> 2F casino /
// banquet halls -> the Sun Deck, where Odile (enthralled) fights you. Beaten, she is freed (spared) and joins the camp.
(function () {
  const LW = window.LW;
  LW.ENEMIES = LW.ENEMIES || {}; LW.BOSSES = LW.BOSSES || {}; LW.ZONES = LW.ZONES || {};
  const E = LW.ENEMIES, B = LW.BOSSES, Z = LW.ZONES;
  const ROT = ['#a8b890', '#5a6a50', '#2a3428'], BLOOD = ['#ee3a4a', '#9c1c32', '#50122a'], PLAST = ['#f0e0d0', '#b8a090', '#605048'],
    OIL = ['#5a5a6a', '#2a2a36', '#101018'], SEA = ['#a8e0d8', '#4a9090', '#1a4048'], STEAM = ['#f0f0f0', '#a8a8b0', '#505060'], GOLD = ['#f8e080', '#c09030', '#604010'];

  // ---------------------------------------------------------------- Whyi Shopping Center
  E.shopper = { act: 3, spr: 'shopper', ai: 'melee', hp: 1, dmg: 1, sp: 1.8, r: .32, elem: 'phys', res: { fire: -15 },
    atk: { range: .65, cd: .95, windup: .3 }, xp: 1, loot: 1, aggro: 8.5, blood: BLOOD };
  E.mannequin = { act: 3, spr: 'mannequin', ai: 'phaser', hp: .85, dmg: 1.2, sp: 2.1, r: .3, elem: 'light', res: { light: 30, fire: -20 },
    atk: { range: .7, cd: 1.1, fade: 2 }, xp: 1.2, loot: 1.1, aggro: 9, blood: PLAST };
  E.cartcharger = { act: 3, spr: 'cartcharger', ai: 'charger', hp: 1, dmg: 1.1, sp: 2.3, r: .38, elem: 'phys',
    atk: { range: 6.5, cd: 3.4, windup: .7, speed: 11, mult: 1.6 }, xp: 1.2, loot: 1.1, aggro: 9.5, blood: BLOOD };
  E.mallcop = { act: 3, spr: 'mallcop', ai: 'ranged', hp: .8, dmg: 1, sp: 1.7, r: .3, elem: 'light', res: { light: 30 },
    atk: { range: 7.5, keep: 4.5, cd: 2.3, speed: 7, count: 1, spread: 0, mult: 1, gfx: { c: ['#ffffe0', '#f8ec70', '#b8a0f0'], size: 2, kind: 'bolt' } },
    xp: 1.1, loot: 1.1, aggro: 9.5, light: ['#fff8c0', 18, .35], blood: BLOOD };
  // ---------------------------------------------------------------- Whyi Highway
  E.roadhound = { act: 3, spr: 'roadhound', ai: 'swarm', hp: .45, dmg: 1.15, sp: 3.4, r: .26, elem: 'phys',
    atk: { range: .6, cd: .75 }, xp: .5, loot: .5, aggro: 10, blood: BLOOD };
  E.flarer = { act: 3, spr: 'flarer', ai: 'lobber', hp: .9, dmg: 1, sp: 1.5, r: .32, elem: 'fire', res: { fire: 40, cold: -20 },
    atk: { range: 7, cd: 3, r: 1.2, mult: .8, pool: 3, poolMult: .5 }, xp: 1.2, loot: 1.1, aggro: 9, light: ['#ff5040', 22, .45], blood: BLOOD };
  E.trucker = { act: 3, spr: 'trucker', ai: 'melee', hp: 2.3, dmg: .7, sp: 1.2, r: .46, elem: 'phys', res: { cold: 20 },
    atk: { range: .9, cd: 1.7, windup: .55 }, xp: 2.1, loot: 1.9, heavy: true, aggro: 8, blood: BLOOD };
  E.wreckling = { act: 3, spr: 'wreckling', ai: 'leaper', hp: 1, dmg: 1.2, sp: 2.2, r: .34, elem: 'fire', res: { fire: 20, cold: -20 },
    atk: { range: 5, cd: 3, r: 1.1, mult: 1.3, air: .6 }, xp: 1.3, loot: 1.2, aggro: 9.5, blood: OIL };
  // ---------------------------------------------------------------- Amber Reef
  E.reefcrab = { act: 3, spr: 'reefcrab', ai: 'melee', hp: 1.6, dmg: .85, sp: 1.6, r: .4, elem: 'phys', res: { cold: 30, light: -25 },
    atk: { range: .75, cd: 1.2, windup: .4 }, xp: 1.5, loot: 1.4, aggro: 8.5, blood: SEA };
  E.reefgull = { act: 3, spr: 'reefgull', ai: 'swarm', hp: .4, dmg: 1.1, sp: 3.5, r: .24, elem: 'phys', fly: 8,
    atk: { range: .6, cd: .8 }, xp: .5, loot: .4, aggro: 10, blood: SEA };
  E.harpooner = { act: 3, spr: 'harpooner', ai: 'ranged', hp: .8, dmg: 1.05, sp: 1.6, r: .3, elem: 'cold', res: { cold: 25 },
    atk: { range: 8, keep: 5, cd: 2.5, speed: 8, count: 1, spread: 0, mult: 1.1, pierce: 1, gfx: { c: ['#f0fcff', '#8fd8f8', '#4a90c8'], size: 2, kind: 'arrow' } },
    xp: 1.1, loot: 1.1, aggro: 9.5, blood: SEA };
  E.jellyfloat = { act: 3, spr: 'jellyfloat', ai: 'caster', hp: .65, dmg: 1.1, sp: 1.4, r: .3, elem: 'light', res: { light: 50, cold: 20 }, fly: 7,
    atk: { range: 7.5, cd: 3.1, delay: 1, r: 1.4, mult: 1.45, count: 1 }, xp: 1.2, loot: 1, aggro: 9, light: ['#f0a0f8', 26, .5], blood: SEA };
  // ---------------------------------------------------------------- the Tranquility (decks, boiler, cabins, casino)
  E.deckhand = { act: 3, spr: 'deckhand', ai: 'melee', hp: 1.05, dmg: 1.05, sp: 1.9, r: .32, elem: 'phys',
    atk: { range: .65, cd: .9, windup: .28 }, xp: 1, loot: 1, aggro: 8.5, blood: BLOOD };
  E.stoker = { act: 3, spr: 'stoker', ai: 'melee', hp: 2.2, dmg: .75, sp: 1.25, r: .44, elem: 'fire', res: { fire: 50, cold: -25 },
    atk: { range: .9, cd: 1.6, windup: .5 }, xp: 2, loot: 1.8, heavy: true, aggro: 8, light: ['#ff8a40', 26, .45], blood: BLOOD };
  E.steamwraith = { act: 3, spr: 'steamwraith', ai: 'caster', hp: .7, dmg: 1.1, sp: 1.6, r: .3, elem: 'fire', res: { fire: 50 }, fly: 6,
    atk: { range: 7.5, cd: 3, delay: 1, r: 1.5, mult: 1.45, count: 1 }, xp: 1.2, loot: 1, aggro: 9, blood: STEAM };
  E.bilgerat = { act: 3, spr: 'bilgerat', ai: 'swarm', hp: .4, dmg: 1.1, sp: 3.3, r: .22, elem: 'phys',
    atk: { range: .55, cd: .75 }, xp: .4, loot: .3, aggro: 10, blood: BLOOD };
  E.steward = { act: 3, spr: 'steward', ai: 'melee', hp: .95, dmg: 1.1, sp: 2.1, r: .3, elem: 'shadow', res: { shadow: 30 },
    atk: { range: .65, cd: .85, windup: .25 }, xp: 1.1, loot: 1.1, aggro: 9, blood: BLOOD };
  E.lostguest = { act: 3, spr: 'lostguest', ai: 'phaser', hp: .8, dmg: 1.2, sp: 2, r: .3, elem: 'cold', res: { cold: 40, fire: -20 },
    atk: { range: .7, cd: 1.2, fade: 2.2 }, xp: 1.2, loot: 1.1, aggro: 9, light: ['#a8e8ff', 18, .35], blood: STEAM };
  E.roomservice = { act: 3, spr: 'roomservice', ai: 'exploder', hp: .55, dmg: 1.2, sp: 2.6, r: .3, elem: 'fire',
    atk: { fuse: .7, r: 1.8, mult: 1.9 }, xp: .8, loot: .7, aggro: 9, light: ['#ffb060', 18, .4], blood: STEAM };
  E.croupier = { act: 3, spr: 'croupier', ai: 'ranged', hp: .8, dmg: 1, sp: 1.7, r: .3, elem: 'shadow', res: { shadow: 30 },
    atk: { range: 7.5, keep: 4.5, cd: 2.4, speed: 6.5, count: 3, spread: .35, mult: .55, gfx: { c: ['#ffffff', '#f0d0d0', '#c02840'], size: 2, kind: 'shard' } },
    xp: 1.2, loot: 1.2, aggro: 9.5, blood: BLOOD };
  E.slotmimic = { act: 3, spr: 'slotmimic', ai: 'turret', hp: 1.6, dmg: .9, sp: 0, r: .4, elem: 'light', res: { light: 40, cold: -20 },
    atk: { cd: 2.6, pattern: 'ring', count: 8, speed: 4.5, mult: .8, gfx: { c: ['#fff8c0', '#f8e060', '#c09030'], size: 2, kind: 'orb' } },
    xp: 1.6, loot: 2, aggro: 8, light: ['#f8e060', 26, .5], blood: GOLD };
  E.banqueter = { act: 3, spr: 'banqueter', ai: 'melee', hp: 2.4, dmg: .7, sp: 1.15, r: .48, elem: 'phys', res: { fire: -20 },
    atk: { range: .95, cd: 1.8, windup: .6 }, xp: 2.2, loot: 2, heavy: true, aggro: 8, blood: BLOOD };

  // ---------------------------------------------------------------- bosses
  // The Mannequeen (lvl 22, mall miniboss): a display-window queen made of spare mannequin parts. Blinks between poses.
  B.mannequeen = { act: 3, boss: true, idle: 'jitter', laugh: { p: .2 }, mini: true, spr: 'mannequeen', hp: .3, dmg: 1, sp: 2.2, r: .6, elem: 'phys', res: { shadow: 30 },
    intro: 'mq_intro', outro: 'mq_outro',
    phases: [
      { at: 1, sp: 2.2, moves: [
        { use: 'display', w: 3, cd: 2.6, r: 4, windup: 1.25, mult: 1.8, id: 'mannequin' },
        { use: 'teleport', w: 2, cd: 2.2, to: 'near', then: { use: 'slam', at: 'self', r: 2.2, delay: .8, mult: 2, elem: 'phys' } },
        { use: 'volley', w: 2, cd: 2, n: 5, spread: .7, speed: 6.5, mult: .7, elem: 'phys' } ] },
      { at: .5, say: 'boss.mannequeen.p2', sp: 2.6, moves: [
        { use: 'laugh', w: 0, once: true },
        { use: 'display', w: 3, cd: 2.2, r: 4.2, windup: 1, mult: 1.9, id: 'mannequin' },
        { use: 'teleport', w: 2, cd: 2, to: 'far', then: { use: 'volley', n: 7, spread: .9, speed: 6.5, mult: .7, elem: 'phys', bursts: 2, gap: .35 } },
        { use: 'ring', w: 2, cd: 2.4, n: 14, speed: 4.5, mult: .7, elem: 'light', rings: 2, gap: .6, twist: .25 } ] } ] };

  // Chief Engineer Haddox (lvl 26, boiler miniboss): steam valves, scalding floor.
  B.chiefeng = { act: 3, boss: true, idle: 'breathe', mini: true, spr: 'chiefeng', hp: .32, dmg: 1, sp: 1.7, r: .6, elem: 'fire', res: { fire: 50, cold: -20 },
    intro: 'eng_intro', outro: 'eng_outro',
    phases: [
      { at: 1, sp: 1.7, moves: [
        { use: 'checker', w: 3, cd: 2.8, size: 3, cell: 1.7, gap: 1.05, delay: 1, mult: 1.5, elem: 'fire' },
        { use: 'beam', w: 2, cd: 3.2, beams: 2, len: 7, dur: 2.2, rotSpeed: 1.1, windup: .9, mult: 1.4, elem: 'fire' },
        { use: 'slam', w: 1, cd: 2.4, at: 'player', r: 1.8, delay: .9, mult: 2, elem: 'fire' },
        { use: 'summon', w: 1, cd: 3, id: 'bilgerat', n: 4, max: 8 } ] },
      { at: .5, say: 'boss.chiefeng.p2', sp: 2, moves: [
        { use: 'checker', w: 3, cd: 2.6, size: 4, cell: 1.7, gap: .9, delay: .95, mult: 1.6, elem: 'fire' },
        { use: 'hose', w: 2, cd: 2.6, arc: 1.6, dur: 2, len: 6.5, mult: .32, elem: 'fire', col: 'phys' },     // live steam
        { use: 'beam', w: 2, cd: 3, beams: 3, len: 8, dur: 2.4, rotSpeed: 1.3, windup: .9, mult: 1.5, elem: 'fire' },
        { use: 'summon', w: 1, cd: 3, id: 'steamwraith', n: 1, max: 2 } ] } ] };

  // Sister Odile, enthralled (lvl 30, act boss, the Sun Deck): blind archivist turned the vampires' oracle. Pages, ink and bats.
  // spare: she is not killed -- the thrall breaks, she kneels where she fell and joins the camp.
  B.odile_thrall = { act: 3, boss: true, idle: 'float', mini: false, spr: 'boss_odile', hp: 1, dmg: 1, sp: 2, r: .6, elem: 'shadow', res: { shadow: 40, cold: 20, fire: -10 },
    intro: 'odile_boss_intro', outro: 'odile_boss_outro', spare: 'npc_odile',
    phases: [
      { at: 1, sp: 2, moves: [
        { use: 'pages', w: 3, cd: 2.4, n: 4, speed: 2.6, life: 6, mult: .9 },
        { use: 'volley', w: 2, cd: 2.1, n: 5, spread: .6, speed: 6, mult: .7, elem: 'shadow' },
        { use: 'rain', w: 1, cd: 2.8, n: 5, r: 1.3, delay: 1, spreadR: 4, dur: 1.5, mult: 1.5, elem: 'cold', track: false },
        { use: 'summon', w: 1, cd: 2.8, id: 'bat', n: 4, max: 8 } ] },
      // P2: the blind oracle puts the lights out — now you are as blind as she is
      { at: .66, say: 'boss.odile_thrall.p2', sp: 2.3, moves: [
        { use: 'lightsout', w: 0, once: true, dur: 6 },
        { use: 'lightsout', w: 1, cd: 2, dur: 5 },
        { use: 'pages', w: 3, cd: 2.2, n: 5, speed: 2.8, life: 6, mult: .9 },
        { use: 'teleport', w: 2, cd: 2.2, to: 'far', then: { use: 'spiral', arms: 3, rate: 6, speed: 4.4, dur: 3, mult: .6, elem: 'cold' } },
        { use: 'beam', w: 1, cd: 3.2, beams: 2, len: 8, dur: 2.5, rotSpeed: 1.2, windup: .9, mult: 1.5, elem: 'shadow' },
        { use: 'pools', w: 1, cd: 2.2, n: 3, r: 1.4, dur: 6, mult: .6, elem: 'shadow', at: 'player' } ] },
      { at: .33, say: 'boss.odile_thrall.p3', sp: 2.6, moves: [
        { use: 'enrage', w: 0, once: true, sp: 1.1, cdMult: .85, dmgMult: 1.1 },
        { use: 'lightsout', w: 0, once: true, dur: 8 },
        { use: 'batform', w: 2, cd: 2.2, to: 'far', n: 10, mult: .5, then: { use: 'ring', n: 16, speed: 4.6, mult: .7, elem: 'shadow', rings: 2, gap: .5, twist: .22 } },
        { use: 'pages', w: 3, cd: 2.2, n: 6, speed: 3, life: 6, mult: .9 },
        { use: 'lightsout', w: 1, cd: 2, dur: 5 },
        { use: 'nova', w: 2, cd: 2.6, speed: 5, width: .8, mult: 2, elem: 'cold', n: 2, gap: .9 },
        { use: 'wall', w: 1, cd: 3, gapW: 3, speed: 4, mult: 2.3, elem: 'cold', dir: 'aim' },
        { use: 'summon', w: 1, cd: 2.6, id: 'lostguest', n: 2, max: 4 } ] } ] };

  // ---------------------------------------------------------------- zones
  const NPCS = tag => [{ id: 'bram', role: 'vendor', dlg: 'bram_' + tag }, { id: 'odile', role: 'talk', dlg: 'odile_' + tag, need: 'boss_sundeck' }];
  Z.lotcamp = { act: 3, lvl: 21, theme: 'parkinglot', next: 'mall', prev: 'a2boss', camp: true,
    layout: { type: 'camp', size: 28, seed: 2101, radius: 6.5 },
    packs: null, mini: null, boss: null, story: { enter: 'lotcamp_enter', clear: null }, music: 'hearth', npcs: NPCS('lot') };
  Z.mall = { act: 3, lvl: 21, theme: 'mall', next: 'highway', prev: 'lotcamp',
    layout: { mapdef: 'mall_concourse', type: 'rooms', size: 52, seed: 2111, shapes: ['halls', 'halls', 'loop'], chests: 3 },
    packs: { n: 16, size: [3, 6], table: [['shopper', 5], ['mannequin', 3], ['cartcharger', 2], ['mallcop', 2]], magic: .14, rare: .04 },
    mini: 'mannequeen', boss: null, story: { enter: 'mall_enter', clear: 'mall_clear' }, music: 'waltz' };
  Z.highway = { act: 3, lvl: 22, theme: 'highway', next: 'reef', prev: 'mall',
    layout: { mapdef: 'highway_interchange', type: 'lanes', size: 70, seed: 2121, chests: 2 },   // same twin-lane layout as the Assembly Line
    packs: { n: 15, size: [3, 6], table: [['roadhound', 4], ['flarer', 2], ['trucker', 2], ['wreckling', 3], ['shopper', 2]], magic: .14, rare: .04 },
    mini: null, boss: null, story: { enter: 'highway_enter', clear: null }, music: 'redmoon' };
  Z.reef = { act: 3, lvl: 24, theme: 'reef', next: 'tranquility', prev: 'highway',
    layout: { mapdef: 'reef_flats', type: 'path', size: 52, seed: 2131, spurs: 2, chests: 3, plan: [
      { k: 'room', shape: 'clearing', r: 4 }, { k: 'path', len: 12, w: 5 }, { k: 'room', shape: 'docks', r: 7 }, { k: 'path', len: 10, w: 5 },
      { k: 'room', shape: 'pond', r: 5 }, { k: 'path', len: 10, w: 5 }, { k: 'room', shape: 'docks', r: 7.5 }, { k: 'path', len: 10, w: 4.5 }, { k: 'room', shape: 'docks', r: 6.5 }, { k: 'path', len: 8, w: 5 }, { k: 'room', shape: 'clearing', r: 5 }] },
    packs: { n: 15, size: [3, 6], table: [['reefcrab', 3], ['reefgull', 3], ['harpooner', 3], ['jellyfloat', 2]], magic: .14, rare: .04 },
    mini: null, boss: null, story: { enter: 'reef_enter', clear: null }, music: 'graves' };
  Z.tranquility = { act: 3, lvl: 25, theme: 'shipdeck', next: 'boiler', prev: 'reef',
    layout: { mapdef: 'ship_deck', type: 'rooms', size: 50, seed: 2141, shapes: ['halls', 'loop'], core: 'wall', chests: 2 },
    packs: { n: 12, size: [3, 6], table: [['deckhand', 5], ['harpooner', 2], ['reefgull', 2], ['lostguest', 2]], magic: .14, rare: .04 },
    mini: null, boss: null, story: { enter: 'tranq_enter', clear: null }, music: 'waltz' };
  Z.boiler = { act: 3, lvl: 26, theme: 'boiler', next: 'ship1f', prev: 'tranquility',
    layout: { mapdef: 'boiler_works', type: 'rooms', size: 50, seed: 2151, shapes: ['halls', 'grid'], pits: 4, lows: 6, chests: 2 },
    packs: { n: 12, size: [3, 6], table: [['stoker', 2], ['steamwraith', 2], ['bilgerat', 4], ['deckhand', 3]], magic: .14, rare: .04 },
    mini: 'chiefeng', boss: null, story: { enter: 'boiler_enter', clear: 'boiler_clear' }, music: 'redmoon' };
  Z.ship1f = { act: 3, lvl: 27, theme: 'cabins', next: 'ship2f', prev: 'boiler',
    layout: { mapdef: 'ship_cabins', type: 'rooms', size: 52, seed: 2161, spurs: 4, chests: 3, plan: [
      { k: 'room', shape: 'hall', r: 3.6 }, { k: 'hall', len: 14, w: 3, n: 2 }, { k: 'room', shape: 'vault', r: 6 }, { k: 'hall', len: 12, w: 3 },
      { k: 'room', shape: 'cover', r: 5 }, { k: 'hall', len: 14, w: 3, n: 2 }, { k: 'room', shape: 'stage', r: 6.5 }, { k: 'hall', len: 10, w: 3 },
      { k: 'room', shape: 'cross', r: 5 }, { k: 'hall', len: 12, w: 3 }, { k: 'room', shape: 'hall', r: 5 }] },
    packs: { n: 12, size: [3, 6], table: [['steward', 4], ['lostguest', 3], ['roomservice', 2], ['deckhand', 2]], magic: .14, rare: .04 },
    mini: null, boss: null, story: { enter: 'ship1f_enter', clear: null }, music: 'waltz' };
  // 2F: big rooms joined by short halls. Debris plugs the side passages, so the way on is always THROUGH the big rooms (spurs: 0).
  Z.ship2f = { act: 3, lvl: 28, theme: 'casino', next: 'sundeck', prev: 'ship1f',
    layout: { mapdef: 'casino_floor', type: 'rooms', size: 56, seed: 2171, spurs: 0, chests: 2, plan: [
      { k: 'room', shape: 'hall', r: 3.6 }, { k: 'hall', len: 7, w: 3 }, { k: 'room', shape: 'casino', r: 8 }, { k: 'hall', len: 6, w: 3 },
      { k: 'room', shape: 'banquet', r: 8 }, { k: 'hall', len: 7, w: 3 }, { k: 'room', shape: 'casino', r: 8.5 }, { k: 'hall', len: 6, w: 3 },
      { k: 'room', shape: 'banquet', r: 7.5 }, { k: 'hall', len: 6, w: 3 }, { k: 'room', shape: 'stage', r: 7 }] },
    packs: { n: 12, size: [3, 6], table: [['croupier', 3], ['slotmimic', 1], ['banqueter', 2], ['steward', 3], ['lostguest', 2]], magic: .14, rare: .04 },
    mini: null, boss: null, story: { enter: 'ship2f_enter', clear: null }, music: 'waltz' };
  Z.sundeck = { act: 3, lvl: 30, theme: 'sundeck', next: 'safehouse', prev: 'ship2f',
    layout: { type: 'arena', size: 36, seed: 2181, radius: 10.5, pillars: 4, approach: 7, width: 4 },
    packs: null, mini: null, boss: 'odile_thrall', story: { enter: 'sundeck_enter', clear: 'sundeck_clear' }, music: 'sovereign' };
})();
