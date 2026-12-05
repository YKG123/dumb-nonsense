// ACT 7 — THE UNDERDEEP (levels 61-70): enemies, minibosses, boss, zones. Ids and numbers only; all text in js/text/en_underdeep.js.
(function () {
  const LW = window.LW;
  const E = LW.ENEMIES = LW.ENEMIES || {}, BS = LW.BOSSES = LW.BOSSES || {}, Z = LW.ZONES = LW.ZONES || {};
  const UMBER = ['#c08a60', '#7a4a34', '#3a2018'], ICHOR = ['#b88ae8', '#6a4aa0', '#3a2a5a'], SLIME = ['#7ae0c0', '#3aa890', '#1e6468'],
    SHARD = ['#c8faff', '#d048c0', '#2878a0'], STONE = ['#bc9c7a', '#8a6a58', '#54383a'], BRINE = ['#aacad2', '#4a7a78', '#2a4450'], EMBER = ['#ffe080', '#ff8a40', '#4e363a'];
  const FIREGFX = { c: ['#fff0a0', '#ff8a40', '#a03018'], size: 4, kind: 'bomb' }, VENOMGFX = { c: ['#c8fff0', '#5ad8c0', '#7a4aa8'], size: 3, kind: 'orb' },
    BOLTGFX = { c: ['#fffff0', '#f8ec70', '#48c8e0'], size: 3, kind: 'bolt' };

  // ------------------------------------------------------------------ Kettle Mine: bombers & melee
  E.kobold = { act: 7, spr: 'kobold', ai: 'melee', hp: 1, dmg: 1, sp: 2.3, r: .3, elem: 'phys', res: { light: -20 },
    atk: { range: .65, cd: .85, windup: .22 }, xp: 1, loot: 1, aggro: 8.5, light: ['#ffd860', 18, .35], blood: UMBER };
  E.kbomber = { act: 7, spr: 'kbomber', ai: 'lobber', hp: .8, dmg: 1.1, sp: 1.9, r: .3, elem: 'fire', res: { fire: 30, cold: -25 },
    atk: { range: 7, cd: 3, r: 1.2, mult: .9, pool: 2.5, poolMult: .45, gfx: FIREGFX }, onDeath: { explode: { r: 1.3, mult: .8 } },
    xp: 1.1, loot: 1.1, aggro: 9, light: ['#ff8a40', 18, .4], blood: UMBER };
  E.cavebat = { act: 7, spr: 'cavebat', ai: 'swarm', hp: .4, dmg: .65, sp: 3.5, r: .25, elem: 'phys', res: { light: -25 },
    atk: { range: .6, cd: .7 }, xp: .5, loot: .4, aggro: 10, blood: ICHOR };

  // ------------------------------------------------------------------ Fungal Grotto: poison pools & summoners
  E.cavespider = { act: 7, spr: 'cavespider', ai: 'leaper', hp: 1.1, dmg: 1.2, sp: 2.4, r: .4, elem: 'shadow', res: { shadow: 30, fire: -30 },
    atk: { range: 5, cd: 3, r: 1.1, mult: 1.3, air: .6 }, onDeath: { spawn: { id: 'spiderling', n: 2 } }, xp: 1.3, loot: 1.2, aggro: 9, blood: ICHOR };
  E.spiderling = { act: 7, spr: 'spiderling', ai: 'swarm', hp: .35, dmg: .5, sp: 3.2, r: .2, elem: 'shadow', res: { fire: -30 },
    atk: { range: .55, cd: .65 }, xp: .3, loot: .2, aggro: 9, blood: ICHOR };
  E.myconid = { act: 7, spr: 'myconid', ai: 'summoner', hp: 1.5, dmg: .8, sp: 1.3, r: .4, elem: 'shadow', res: { shadow: 40, cold: 20, fire: -40 },
    atk: { cd: 5, summon: 'sporeling', n: 2, max: 6 }, onDeath: { pool: { r: 1.5, dur: 4, mult: .4 } },
    xp: 1.6, loot: 1.5, aggro: 9.5, light: ['#7fe0d0', 26, .45], blood: SLIME };
  E.sporeling = { act: 7, spr: 'sporeling', ai: 'exploder', hp: .35, dmg: .9, sp: 2.9, r: .22, elem: 'shadow', res: { fire: -40 },
    atk: { fuse: .6, r: 1.6, mult: 1.6 }, onDeath: { pool: { r: 1.1, dur: 3, mult: .35 } }, xp: .3, loot: .2, aggro: 10, light: ['#7fe0d0', 14, .35], blood: SLIME };
  E.ooze = { act: 7, spr: 'ooze', ai: 'melee', hp: 1.3, dmg: .8, sp: 1.5, r: .4, elem: 'shadow', res: { shadow: 30, cold: -40 },
    atk: { range: .7, cd: 1.1, windup: .3 }, onDeath: { spawn: { id: 'oozeling', n: 2 } }, xp: 1.1, loot: 1, aggro: 7.5, blood: SLIME };
  E.oozeling = { act: 7, spr: 'oozeling', ai: 'swarm', hp: .4, dmg: .5, sp: 2.6, r: .22, elem: 'shadow', res: { cold: -40 },
    atk: { range: .55, cd: .8 }, xp: .3, loot: .2, aggro: 8, blood: SLIME };

  // ------------------------------------------------------------------ Crystal Hollows: turrets & lightning
  E.glowworm = { act: 7, spr: 'glowworm', ai: 'ranged', hp: .8, dmg: 1, sp: 1.4, r: .35, elem: 'light', res: { light: 40, cold: -30 },
    atk: { range: 7, keep: 4.5, cd: 2.2, speed: 6, count: 1, spread: 0, mult: 1, gfx: BOLTGFX }, xp: 1, loot: 1, aggro: 9, light: ['#f8ec70', 20, .4], blood: UMBER };
  E.shardling = { act: 7, spr: 'shardling', ai: 'turret', hp: .9, dmg: 1.1, sp: 0, r: .35, elem: 'light', res: { light: 50, cold: 20, fire: -25, shadow: -15 },
    atk: { cd: 2.6, pattern: 'ring', count: 8, speed: 4.5, mult: .75, gfx: BOLTGFX }, onDeath: { explode: { r: 1.2, mult: .7 } },
    xp: 1.2, loot: 1.2, aggro: 9, light: ['#f8ec70', 24, .45], blood: SHARD };
  E.rockgolem = { act: 7, spr: 'rockgolem', ai: 'melee', hp: 2.2, dmg: .7, sp: 1.15, r: .5, elem: 'phys', res: { light: 40, fire: 20, cold: -30 },
    atk: { range: .85, cd: 1.5, windup: .5 }, heavy: true, xp: 1.8, loot: 1.6, aggro: 7.5, blood: STONE };

  // ------------------------------------------------------------------ Drowned Halls: heavies & chargers
  E.revenant = { act: 7, spr: 'revenant', ai: 'melee', hp: 1.9, dmg: .8, sp: 1.3, r: .42, elem: 'cold', res: { cold: 50, shadow: 20, light: -30 },
    atk: { range: .8, cd: 1.3, windup: .4 }, heavy: true, xp: 1.6, loot: 1.6, aggro: 8, light: ['#8fd8f8', 16, .3], blood: BRINE };
  E.lurker = { act: 7, spr: 'lurker', ai: 'charger', hp: 1.1, dmg: 1.2, sp: 2, r: .42, elem: 'cold', res: { cold: 30, light: -30 },
    atk: { range: 6.5, cd: 3.4, windup: .6, speed: 11.5, mult: 1.6 }, xp: 1.3, loot: 1.2, aggro: 9.5, light: ['#8fd8f8', 16, .35], blood: BRINE };

  // ------------------------------------------------------------------ Cinder Maw: fire swarms & lobbers
  E.cinderling = { act: 7, spr: 'cinderling', ai: 'swarm', hp: .45, dmg: .7, sp: 3.3, r: .24, elem: 'fire', res: { fire: 60, cold: -40 },
    atk: { range: .6, cd: .7 }, xp: .5, loot: .4, aggro: 10, light: ['#ff8a40', 20, .45], blood: EMBER };
  E.magmaslug = { act: 7, spr: 'magmaslug', ai: 'lobber', hp: 1.5, dmg: .9, sp: 1, r: .45, elem: 'fire', res: { fire: 75, cold: -50 },
    atk: { range: 7.5, cd: 3.2, r: 1.3, mult: .9, pool: 4, poolMult: .5, gfx: FIREGFX }, onDeath: { pool: { r: 1.4, dur: 4, mult: .45 } },
    xp: 1.5, loot: 1.4, aggro: 9, light: ['#ff8a40', 28, .5], blood: EMBER };

  // ================================================================== MINIBOSSES
  // The Geode Colossus (Crystal Hollows, L25): slow, hits like a rockfall, grows turrets. Punish it between slams.
  BS.colossus = { act: 7, boss: true, idle: 'breathe', mini: true, spr: 'colossus', hp: .32, dmg: 1, sp: 1.5, r: .9, elem: 'light', res: { light: 50, cold: 20, fire: -20 },
    intro: 'colossus_intro', outro: 'colossus_outro', light: ['#c070f0', 44, .45], blood: SHARD,
    phases: [
      { at: 1, sp: 1.5, moves: [
        { use: 'slam', w: 3, cd: 2.4, at: 'self', r: 2.3, delay: .9, mult: 2.2, elem: 'phys', shock: 1 },
        { use: 'fissure', w: 3, cd: 2.4, lines: 3, fan: .5, len: 9, r: .7, mult: 1.6, elem: 'light', h: 14 },   // crystal spikes
        { use: 'volley', w: 2, cd: 2, n: 5, spread: .6, speed: 6, mult: .7, elem: 'light' },
        { use: 'ring', w: 1, cd: 2.6, n: 10, speed: 4, mult: .7, elem: 'light' } ] },
      { at: .5, sp: 1.8, say: 'boss.colossus.p2', moves: [
        { use: 'fissure', w: 3, cd: 2.4, lines: 5, fan: 1.2566, len: 8, r: .7, mult: 1.7, elem: 'light', h: 16 },
        { use: 'slam', w: 2, cd: 2.1, at: 'player', r: 1.8, delay: .8, mult: 2.2, elem: 'phys', shock: 1 },
        { use: 'beam', w: 2, cd: 3.2, beams: 2, len: 9, dur: 3, rotSpeed: .9, windup: .9, mult: 1.2, elem: 'light' },
        { use: 'summon', w: 1, cd: 2, id: 'shardling', n: 2, max: 4 },
        { use: 'rain', w: 1, cd: 3, n: 7, r: 1.1, delay: .9, spreadR: 5, dur: 1.6, mult: 1.5, elem: 'light', track: false } ] } ] };

  // Slagmaw (Cinder Maw, L29): a rehearsal for the Warden — charges with burning trails and floods the floor.
  BS.magmabrute = { act: 7, boss: true, idle: 'heave', mini: true, spr: 'magmabrute', hp: .34, dmg: 1, sp: 2.2, r: .9, elem: 'fire', res: { fire: 75, cold: -35 },
    intro: 'magmabrute_intro', outro: 'magmabrute_outro', light: ['#ff7a30', 48, .5], blood: EMBER,
    phases: [
      { at: 1, sp: 2.2, moves: [
        { use: 'leap', w: 3, cd: 2.4, windup: .55, air: .75, h: 2.6, r: 2, mult: 2.2, elem: 'fire', pool: { r: 1.6, dur: 5, mult: .5 } },   // belly flop
        { use: 'charge', w: 2, cd: 2.6, windup: .8, speed: 12, mult: 2, trail: { elem: 'fire', dur: 3, mult: .5 } },
        { use: 'slam', w: 2, cd: 2.2, at: 'self', r: 2.2, delay: .8, mult: 2.2, elem: 'fire' },
        { use: 'volley', w: 1, cd: 2, n: 3, spread: .4, speed: 6.5, mult: .8, elem: 'fire', bursts: 2, gap: .3 } ] },
      { at: .5, sp: 2.5, say: 'boss.magmabrute.p2', moves: [
        { use: 'leap', w: 3, cd: 2.2, windup: .45, air: .7, h: 2.8, r: 2.2, mult: 2.3, elem: 'fire', pool: { r: 1.8, dur: 6, mult: .5 }, ring: 10, ringMult: .6 },
        { use: 'charge', w: 2, cd: 2.2, windup: .7, speed: 13, mult: 2.2, trail: { elem: 'fire', dur: 4, mult: .5 } },
        { use: 'slam', w: 2, cd: 2, at: 'self', r: 2.4, delay: .8, mult: 2.4, elem: 'fire', shock: 1 },
        { use: 'summon', w: 1, cd: 1.8, id: 'cinderling', n: 4, max: 8 },
        { use: 'nova', w: 1, cd: 2.8, speed: 5, width: .8, mult: 1.5, elem: 'fire' } ] } ] };

  // ================================================================== IGNAROK, THE MOLTEN WARDEN (L30)
  // Slow and inevitable. P1 teaches the slam + shockwave. P2 adds the charge with a burning trail and magma rain.
  // P3: he stops holding back — the lava pools linger so long the platform effectively shrinks.
  BS.ignarok = { act: 7, boss: true, idle: 'breathe', mini: false, spr: 'boss_ignarok', hp: 1, dmg: 1, sp: 1.8, r: 1.15, elem: 'fire', res: { fire: 75, light: 15, cold: -25 },
    intro: 'a7_boss_intro', outro: 'a7_boss_outro', light: ['#ff7a30', 76, .55], blood: EMBER, atkFrame: 2,
    phases: [
      { at: 1, sp: 1.8, moves: [
        { use: 'slam', w: 4, cd: 2.6, at: 'self', r: 2.6, delay: .9, mult: 2.4, elem: 'fire', shock: 1 },
        { use: 'fissure', w: 3, cd: 2.4, lines: 3, fan: .5, len: 10, r: .8, mult: 1.8, elem: 'fire', h: 14 },
        { use: 'slam', w: 2, cd: 2.2, at: 'player', r: 1.8, delay: .85, mult: 2, elem: 'fire' },
        { use: 'volley', w: 2, cd: 2, n: 5, spread: .7, speed: 5.5, mult: .7, elem: 'fire' },
        { use: 'pools', w: 1, cd: 2, n: 2, r: 1.4, dur: 10, mult: .5, elem: 'fire', at: 'random' },
        { use: 'summon', w: 1, cd: 2, id: 'cinderling', n: 3, max: 6 } ] },
      { at: .66, sp: 2.1, say: 'boss.ignarok.p2', moves: [
        { use: 'charge', w: 3, cd: 2.6, windup: .8, speed: 12, mult: 2.2, trail: { elem: 'fire', dur: 5, mult: .5 } },
        { use: 'slam', w: 3, cd: 2.4, at: 'self', r: 2.8, delay: .9, mult: 2.5, elem: 'fire', shock: 2 },
        { use: 'fissure', w: 3, cd: 2.4, lines: 4, fan: 1.5708, len: 10, r: .8, mult: 1.9, elem: 'fire', h: 16 },
        { use: 'meteor', w: 2, cd: 2.6, n: 1, delay: 1.6, r: 3, mult: 3, elem: 'fire', pool: { dur: 10, mult: .5 } },
        { use: 'ring', w: 1, cd: 2.2, n: 14, speed: 4.5, mult: .7, elem: 'fire', rings: 2, gap: .6, twist: .22 },
        { use: 'pools', w: 1, cd: 1.8, n: 3, r: 1.5, dur: 14, mult: .55, elem: 'fire', at: 'player' },
        { use: 'summon', w: 1, cd: 1.8, id: 'cinderling', n: 4, max: 8 } ] },
      { at: .33, sp: 2.4, say: 'boss.ignarok.p3', moves: [
        { use: 'enrage', w: 0, once: true, sp: 1.1, cdMult: .85, dmgMult: 1.1 },
        { use: 'meteor', w: 0, once: true, n: 3, gap: .45, delay: 1.5, r: 2.8, mult: 3, elem: 'fire', pool: { dur: 14, mult: .55 } },
        { use: 'slam', w: 3, cd: 2.4, at: 'self', r: 3, delay: .9, mult: 2.8, elem: 'fire', shock: 3 },
        { use: 'charge', w: 3, cd: 2.2, windup: .7, speed: 13.5, mult: 2.4, trail: { elem: 'fire', dur: 7, mult: .55 } },
        { use: 'meteor', w: 3, cd: 2.6, n: 3, gap: .45, delay: 1.5, r: 2.8, mult: 3, elem: 'fire', pool: { dur: 14, mult: .55 } },
        { use: 'fissure', w: 2, cd: 2.4, lines: 6, fan: 1.0472, len: 10, r: .8, mult: 2, elem: 'fire', h: 18 },
        { use: 'nova', w: 2, cd: 2.8, speed: 5.5, width: .8, mult: 1.6, elem: 'shadow', n: 2, gap: .7 },
        { use: 'wall', w: 1, cd: 3.2, gapW: 3, speed: 4, mult: 2, elem: 'shadow', dir: 'aim' },
        { use: 'pools', w: 2, cd: 1.6, n: 4, r: 1.8, dur: 22, mult: .6, elem: 'fire', at: 'random' },
        { use: 'summon', w: 1, cd: 1.6, id: 'cinderling', n: 5, max: 10, rar: 0 } ] } ] };

  // ================================================================== ZONES
  const NPCS = [{ id: 'bram', role: 'vendor', dlg: 'bram_a7' }, { id: 'odile', role: 'talk', dlg: 'odile_a7' }];
  Z.a7camp = { act: 7, lvl: 61, theme: 'mine', prev: 'a6boss', next: 'a7z1', camp: true,
    layout: { type: 'camp', size: 28, seed: 301 }, packs: null, mini: null, boss: null,
    story: { enter: 'a7camp_enter', clear: null }, music: 'camp_deep', npcs: NPCS };
  Z.a7z1 = { act: 7, lvl: 61, theme: 'mine', prev: 'a7camp', next: 'a7z2',
    layout: { mapdef: 'callander_mine', type: 'rooms', size: 48, seed: 311, width: 3, rooms: 9 },
    packs: { n: 18, size: [3, 6], table: [['kobold', 5], ['kbomber', 3], ['cavebat', 3], ['rockgolem', 1]], magic: .18, rare: .06 },
    mini: null, boss: null, story: { enter: 'a7z1_enter', clear: null }, music: 'mine' };
  Z.a7z2 = { act: 7, lvl: 63, theme: 'fungal', prev: 'a7z1', next: 'a7z3',
    layout: { mapdef: 'fungal_grotto', type: 'cave', size: 52, seed: 322, width: 4, rooms: 8 },
    packs: { n: 16, size: [3, 7], table: [['myconid', 3], ['cavespider', 3], ['ooze', 3], ['spiderling', 2], ['cavebat', 1]], magic: .18, rare: .06 },
    mini: null, boss: null, story: { enter: 'a7z2_enter', clear: null }, music: 'grotto' };
  Z.a7z3 = { act: 7, lvl: 64, theme: 'crystal', prev: 'a7z2', next: 'a7z4',
    layout: { mapdef: 'crystal_hollows', type: 'cave', size: 52, seed: 333, width: 4, rooms: 8 },
    packs: { n: 14, size: [3, 6], table: [['shardling', 4], ['glowworm', 4], ['rockgolem', 2], ['cavebat', 2]], magic: .18, rare: .06 },
    mini: 'colossus', boss: null, story: { enter: 'a7z3_enter', clear: 'a7z3_clear' }, music: 'crystal' };
  Z.a7z4 = { act: 7, lvl: 66, theme: 'drowned', prev: 'a7z3', next: 'seedbed',
    layout: { mapdef: 'drowned_halls', type: 'rooms', size: 54, seed: 344, width: 3, rooms: 10 },
    packs: { n: 16, size: [3, 6], table: [['revenant', 4], ['lurker', 4], ['ooze', 2], ['glowworm', 1], ['kbomber', 1]], magic: .18, rare: .06 },
    mini: null, boss: null, story: { enter: 'a7z4_enter', clear: null }, music: 'drowned' };
  // something is growing down here, below the drowned halls   // 2026-12-05: every A-side act = town + 6 areas + act boss; new areas borrowed from the map-only places (native monsters: js/data/foes_maps*.js)
  Z.seedbed = { act: 7, lvl: 67, theme: 'seedbed', next: 'a7z5', prev: 'a7z4',
    layout: { mapdef: 'the_seedbed', type: 'open', size: 52, seed: 349, chests: 2 },
    packs: { n: 15, size: [3, 6], table: [['sb_blob', 6], ['sb_maw', 4], ['sb_eye', 3], ['sb_spinner', 3]], magic: 0.18, rare: 0.06 },
    mini: null, boss: null, story: { enter: 'seedbed_enter', clear: null }, music: 'grotto' };
  Z.a7z5 = { act: 7, lvl: 68, theme: 'cindermaw', prev: 'seedbed', next: 'a7boss',
    layout: { mapdef: 'lava_cave', type: 'cave', size: 56, seed: 355, width: 4, rooms: 9 },
    packs: { n: 10, size: [4, 7], table: [['cinderling', 5], ['magmaslug', 3], ['kbomber', 2], ['rockgolem', 1]], magic: .18, rare: .06 },
    mini: 'magmabrute', boss: null, story: { enter: 'a7z5_enter', clear: 'a7z5_clear' }, music: 'cinder' };
  Z.a7boss = { act: 7, lvl: 70, theme: 'hellgate', prev: 'a7z5', next: 'a8camp',
    layout: { type: 'arena', size: 36, seed: 366, pits: 4 }, packs: null, mini: null, boss: 'ignarok',
    story: { enter: 'a7boss_enter', clear: null }, music: 'boss_ignarok' };
})();
