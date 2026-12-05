// Lanternwitch — ACT 2 "The Dark Kingdom" (levels 11-20): enemies, bosses, zones. Ids + numbers only (text: js/text/en_kingdom.js).
// Tutorial act. Archetypes are introduced one zone at a time:
//   Gloamwood: melee + swarm, then the CHARGER (wolf)      Graveyard: RANGED (archer) + CASTER (wisp), miniboss teaches slams
//   Ramparts:  EXPLODER (tick) + first heavy (gargoyle)    Halls: LEAPER (spawn) + SUMMONER (bone-caller) + brute (armour)
(function () {
  const LW = window.LW;
  LW.ENEMIES = LW.ENEMIES || {}; LW.BOSSES = LW.BOSSES || {}; LW.ZONES = LW.ZONES || {};
  const E = LW.ENEMIES, B = LW.BOSSES, Z = LW.ZONES;
  const PLUM = ['#b89ae0', '#6a4aa0', '#3a2a5a'], BLOOD = ['#ee3a4a', '#9c1c32', '#50122a'], BONE = ['#efe6cc', '#b8aa90', '#75687a'],
    STONE = ['#9896ac', '#646280', '#3c3c58'], ICE = ['#e4faff', '#8fd8f8', '#3fa8c0'], STEEL = ['#b4bad0', '#6c7294', '#3a3c5a'];

  // ---------------------------------------------------------------- enemies
  E.husk = { act: 2, spr: 'husk', ai: 'melee', hp: 1, dmg: 1, sp: 1.7, r: .32, elem: 'phys', res: { shadow: 20, fire: -20 },
    atk: { range: .65, cd: 1.0, windup: .3 }, xp: 1, loot: 1, aggro: 8.5, blood: PLUM };
  E.bat = { act: 2, spr: 'bat', ai: 'swarm', hp: .45, dmg: 1.15, sp: 3.3, r: .24, elem: 'phys',
    atk: { range: .6, cd: .8 }, xp: .5, loot: .5, aggro: 9.5, blood: PLUM };
  E.wolf = { act: 2, spr: 'wolf', ai: 'charger', hp: .9, dmg: 1.1, sp: 2.5, r: .36, elem: 'phys', res: { cold: 20 },
    atk: { range: 6, cd: 3.6, windup: .7, speed: 10.5, mult: 1.5 }, xp: 1.1, loot: 1, aggro: 9.5, blood: BLOOD };
  E.skelarcher = { act: 2, spr: 'skelarcher', ai: 'ranged', hp: .7, dmg: 1, sp: 1.5, r: .3, elem: 'fire', res: { fire: 25, cold: -15 },
    atk: { range: 7, keep: 4.5, cd: 2.4, speed: 5.5, count: 1, spread: 0, mult: 1, gfx: { c: ['#ffd0a0', '#ff7030', '#c82820'], size: 2, kind: 'arrow' } },
    xp: 1, loot: 1, aggro: 9.5, blood: BONE };
  E.wisp = { act: 2, spr: 'wisp', ai: 'caster', hp: .6, dmg: 1.1, sp: 1.6, r: .28, elem: 'cold', res: { cold: 50, fire: -25 },
    atk: { range: 7.5, cd: 3.2, delay: 1.0, r: 1.3, mult: 1.4, count: 1 }, xp: 1.1, loot: 1, aggro: 9, light: ['#8fd8f8', 24, .5], blood: ICE };
  E.skull = { act: 2, spr: 'skull', ai: 'swarm', hp: .4, dmg: 1.25, sp: 2.9, r: .24, elem: 'fire', res: { fire: 40, cold: -20 },
    atk: { range: .6, cd: .9 }, xp: .3, loot: .2, aggro: 10, light: ['#ff9a40', 18, .45], blood: BONE };
  E.necro = { act: 2, spr: 'necro', ai: 'summoner', hp: 1.1, dmg: .8, sp: 1.5, r: .32, elem: 'shadow', res: { shadow: 40 },
    atk: { cd: 5.5, summon: 'skull', n: 2, max: 5 }, xp: 1.6, loot: 1.5, aggro: 9.5, light: ['#b88ae8', 22, .45], blood: PLUM };
  E.thrall = { act: 2, spr: 'thrall', ai: 'melee', hp: .8, dmg: 1.1, sp: 2.3, r: .3, elem: 'phys',
    atk: { range: .65, cd: .8, windup: .2 }, xp: 1, loot: 1, aggro: 8.5, blood: BLOOD };
  E.spawn = { act: 2, spr: 'spawn', ai: 'leaper', hp: 1, dmg: 1.2, sp: 2.2, r: .34, elem: 'shadow', res: { shadow: 25, fire: -25 },
    atk: { range: 5, cd: 3.2, r: 1.1, mult: 1.3, air: .65 }, xp: 1.3, loot: 1.2, aggro: 9.5, blood: BLOOD };
  E.leech = { act: 2, spr: 'leech', ai: 'exploder', hp: .5, dmg: 1.2, sp: 2.7, r: .28, elem: 'phys',
    atk: { fuse: .7, r: 1.7, mult: 1.9 }, xp: .8, loot: .6, aggro: 9, blood: BLOOD };
  E.gargoyle = { act: 2, spr: 'gargoyle', ai: 'melee', hp: 2.2, dmg: .7, sp: 1.25, r: .46, elem: 'phys', res: { cold: 25, light: -20 },
    atk: { range: .85, cd: 1.6, windup: .55 }, xp: 2, loot: 1.8, heavy: true, aggro: 7.5, blood: STONE };
  E.armour = { act: 2, spr: 'armour', ai: 'melee', hp: 2.4, dmg: .65, sp: 1.1, r: .44, elem: 'shadow', res: { shadow: 30, light: -25 },
    atk: { range: .95, cd: 1.8, windup: .6 }, xp: 2.2, loot: 2, heavy: true, aggro: 8, light: ['#b88ae8', 20, .35], blood: STEEL };

  // ---------------------------------------------------------------- minibosses
  // The Gravewarden (lvl 3): slow, all telegraphed circles + a lumbering charge. Teaches "step out of the ring".
  B.gravewarden = { act: 2, boss: true, idle: 'sway', mini: true, spr: 'gravewarden', hp: .3, dmg: 1, sp: 1.5, r: .7, elem: 'cold', res: { cold: 40, fire: -20 },
    intro: 'a2_warden_intro', outro: 'a2_warden_outro',
    phases: [
      { at: 1, sp: 1.5, moves: [
        { use: 'slam', w: 3, cd: 2.6, at: 'self', r: 2.4, delay: .9, mult: 2, elem: 'phys' },
        { use: 'fissure', w: 2, cd: 2.4, lines: 1, len: 9, r: .75, mult: 1.6, elem: 'cold', col: 'phys' },     // bony hands clawing up in a line
        { use: 'toll', w: 1, cd: 3.2, n: 1, mult: 1.5, elem: 'cold', id: 'husk', raise: 2, max: 5 },
        { use: 'volley', w: 2, cd: 2.2, n: 3, spread: .5, speed: 5, mult: .7, elem: 'cold' } ] },
      { at: .5, say: 'boss.gravewarden.p2', sp: 1.8, moves: [
        { use: 'toll', w: 0, once: true, n: 2, mult: 1.6, elem: 'cold', id: 'husk', raise: 3, max: 6 },
        { use: 'slam', w: 3, cd: 2.3, at: 'self', r: 2.6, delay: .85, mult: 2.2, elem: 'phys', shock: 1 },
        { use: 'fissure', w: 2, cd: 2.4, lines: 3, fan: .45, len: 9, r: .75, mult: 1.7, elem: 'cold', col: 'phys' },
        { use: 'toll', w: 2, cd: 3, n: 2, mult: 1.6, elem: 'cold', id: 'husk', raise: 3, max: 6 },
        { use: 'charge', w: 1, cd: 2.6, windup: .8, speed: 9, mult: 1.8 },
        { use: 'rain', w: 1, cd: 3, n: 5, r: 1.2, delay: 1, spreadR: 4, dur: 1.5, mult: 1.4, elem: 'cold', track: false } ] } ] };

  // The Seneschal (lvl 8): fast duellist. Charges, blade fans, a bleeding floor.
  B.seneschal = { act: 2, boss: true, idle: 'sway', laugh: { p: .2 }, mini: true, spr: 'seneschal', hp: .32, dmg: 1, sp: 2.3, r: .6, elem: 'phys', res: { shadow: 25 },
    intro: 'a2_sen_intro', outro: 'a2_sen_outro',
    phases: [
      { at: 1, sp: 2.3, moves: [
        { use: 'flurry', w: 3, cd: 2.4, n: 2, windup: .65, speed: 14, len: 5.5, mult: 1.8 },
        { use: 'volley', w: 3, cd: 2, n: 5, spread: .7, speed: 6.5, mult: .7, elem: 'phys' },
        { use: 'slam', w: 1, cd: 2.4, at: 'self', r: 2.2, delay: .75, mult: 2.2, elem: 'phys' } ] },
      // P2: FOUR OF A KIND. Three doubles, every one real enough to cut you; damage to them carries over to him
      { at: .5, say: 'boss.seneschal.p2', sp: 2.6, moves: [
        { use: 'quartet', w: 0, once: true, id: 'vael_double', n: 3, hp: .1, link: .5, dmg: .75, every: 9, r: 4.5 },
        { use: 'flurry', w: 3, cd: 2.2, n: 3, windup: .6, speed: 14, len: 5, mult: 1.9, trail: { elem: 'shadow', dur: 2.5, mult: .4 } },
        { use: 'volley', w: 2, cd: 2, n: 5, spread: .7, speed: 7, mult: .7, elem: 'phys', bursts: 2, gap: .35 },
        { use: 'batform', w: 1, cd: 2.4, to: 'behind', n: 8, mult: .45, then: { use: 'slam', at: 'self', r: 2.2, delay: .7, mult: 2.2, elem: 'phys' } },
        { use: 'pools', w: 1, cd: 2.2, n: 3, r: 1.3, dur: 5, mult: .6, elem: 'shadow', at: 'player' } ] } ] };

  // ---------------------------------------------------------------- act boss
  // Lord Morcant's blood-shade (lvl 10). P1 courtly: bats + fans. P2 blinks and bleeds the floor. P3 the hall itself turns on you.
  B.morcant_shade = { act: 2, boss: true, idle: 'float', laugh: { p: .22, cd: 7 }, mini: false, spr: 'boss_morcant', hp: .9, dmg: 1, sp: 2.1, r: .6, elem: 'shadow', res: { shadow: 40, fire: -10 },
    intro: 'a2_boss_intro', outro: 'a2_boss_outro',
    phases: [
      { at: 1, sp: 2.1, moves: [
        { use: 'laugh', w: 0, once: true },
        { use: 'volley', w: 3, cd: 2.2, n: 5, spread: .6, speed: 6, mult: .7, elem: 'shadow' },
        { use: 'batform', w: 2, cd: 2.4, to: 'near', n: 10, mult: .5, then: { use: 'volley', n: 5, spread: .6, speed: 6.5, mult: .7, elem: 'shadow' } },
        { use: 'drain', w: 2, cd: 3, windup: .6, dur: 2.6, len: 7, mult: 1.2, heal: .003 },
        { use: 'summon', w: 1, cd: 2.5, id: 'bat', n: 4, max: 8 },
        { use: 'slam', w: 1, cd: 2.6, at: 'player', r: 1.8, delay: .9, mult: 2.2, elem: 'shadow' } ] },
      { at: .66, say: 'boss.morcant_shade.p2', sp: 2.4, moves: [
        { use: 'batform', w: 3, cd: 2.2, to: 'far', n: 12, mult: .5, then: { use: 'volley', n: 7, spread: .9, speed: 6.5, mult: .7, elem: 'shadow', bursts: 2, gap: .4 } },
        { use: 'batform', w: 2, cd: 2.2, to: 'behind', n: 10, mult: .5, then: { use: 'slam', at: 'self', r: 2.4, delay: .75, mult: 2.4, elem: 'shadow' } },
        { use: 'drain', w: 2, cd: 3, windup: .55, dur: 3, len: 7, mult: 1.3, heal: .0035 },
        { use: 'ring', w: 2, cd: 2.4, n: 14, speed: 4.5, mult: .7, elem: 'shadow', rings: 2, gap: .6, twist: .22 },
        { use: 'rain', w: 1, cd: 3, n: 7, r: 1.3, delay: 1, spreadR: 5, dur: 2, mult: 1.6, elem: 'shadow', track: true },
        { use: 'summon', w: 1, cd: 2.4, id: 'thrall', n: 3, max: 6 } ] },
      { at: .33, say: 'boss.morcant_shade.p3', sp: 2.7, moves: [
        { use: 'enrage', w: 0, once: true, sp: 1.1, cdMult: .85, dmgMult: 1.1 },
        { use: 'laugh', w: 0, once: true },
        { use: 'batform', w: 3, cd: 2, to: 'far', n: 14, mult: .55, then: { use: 'spiral', arms: 3, rate: 7, speed: 4.5, dur: 3, mult: .6, elem: 'shadow' } },
        { use: 'batform', w: 2, cd: 2, to: 'behind', n: 12, mult: .55, then: { use: 'slam', at: 'self', r: 2.8, delay: .75, mult: 2.8, elem: 'shadow', shock: 1 } },
        { use: 'drain', w: 2, cd: 2.8, windup: .5, dur: 3.5, len: 7.5, mult: 1.4, heal: .004 },
        { use: 'nova', w: 2, cd: 2.6, speed: 5, width: .8, mult: 2, elem: 'shadow', n: 2, gap: .9 },
        { use: 'wall', w: 1, cd: 3, gapW: 3, speed: 4, mult: 2.4, elem: 'shadow', dir: 'aim' },
        { use: 'summon', w: 2, cd: 2.2, id: 'bat', n: 6, max: 10 },
        { use: 'summon', w: 1, cd: 2.4, id: 'spawn', n: 2, max: 3 } ] } ] };

  // Ser Vael's doubles (FOUR OF A KIND, his 'quartet' move): same blade, same face. Run their own little boss script.
  E.vael_double = { act: 2, spr: 'seneschal', double: true, idle: 'sway', hp: .5, dmg: .8, sp: 2.4, r: .6, elem: 'phys', res: { shadow: 25 }, xp: 0, loot: 0,
    phases: [ { at: 1, sp: 2.4, moves: [
      { use: 'flurry', w: 3, cd: 3, n: 2, windup: .7, speed: 13, len: 5, mult: 1.6, noLaugh: true },
      { use: 'volley', w: 2, cd: 2.6, n: 3, spread: .5, speed: 6.5, mult: .65, elem: 'phys' },
      { use: 'charge', w: 1, cd: 3, windup: .8, speed: 12, mult: 1.7 } ] } ] };

  // ---------------------------------------------------------------- zones
  Z.a2camp = { act: 2, lvl: 11, theme: 'gloamwood', next: 'a2z1', prev: 'outerdark', camp: true,
    layout: { type: 'camp', size: 28, seed: 101, radius: 6.5 },
    packs: null, mini: null, boss: null, story: { enter: 'a2camp_enter', clear: null }, music: 'hearth',
    npcs: [{ id: 'bram', role: 'vendor', dlg: 'bram_a2' }] };   // Odile is aboard the Tranquility until act 3
  Z.a2z1 = { act: 2, lvl: 11, theme: 'gloamwood', next: 'shadowvillage', prev: 'a2camp',
    layout: { mapdef: 'dark_forest', type: 'path', size: 44, seed: 111, width: 4, rooms: 7, spurs: 2, rocks: .03 },
    packs: { n: 16, size: [3, 5], table: [['husk', 6], ['bat', 3], ['wolf', 2]], magic: .14, rare: .04 },
    mini: null, boss: null, story: { enter: 'a2z1_enter', clear: 'a2z1_clear' }, music: 'dusk' };
  // the village under the castle: shuttered houses, crows, a lamplighter who never finishes his round   // 2026-12-05: every A-side act = town + 6 areas + act boss; new areas borrowed from the map-only places (native monsters: js/data/foes_maps*.js)
  Z.shadowvillage = { act: 2, lvl: 12, theme: 'shadowvillage', next: 'a2z2', prev: 'a2z1',
    layout: { mapdef: 'shadow_village', type: 'rooms', size: 46, seed: 117, chests: 2 },
    packs: { n: 14, size: [3, 6], table: [['sv_crow', 6], ['sv_cat', 4], ['sv_watcher', 3], ['sv_lamplighter', 3]], magic: 0.14, rare: 0.04 },
    mini: null, boss: null, story: { enter: 'shadowvillage_enter', clear: null }, music: 'dusk' };
  Z.a2z2 = { act: 2, lvl: 14, theme: 'graveyard', next: 'a2z3', prev: 'shadowvillage',
    layout: { mapdef: 'graveyard_plots', type: 'open', size: 46, seed: 123, rocks: .05, lows: 10, clumps: 9, pits: 2, chests: 2 },
    packs: { n: 10, size: [3, 6], table: [['husk', 5], ['skelarcher', 3], ['wisp', 2], ['bat', 2], ['wolf', 1]], magic: .14, rare: .04 },
    mini: 'gravewarden', boss: null, story: { enter: 'a2z2_enter', clear: 'a2z2_clear' }, music: 'graves' };
  Z.a2z3 = { act: 2, lvl: 15, theme: 'ramparts', next: 'belltower', prev: 'a2z2',
    layout: { mapdef: 'ramparts_switchback', type: 'rooms', size: 48, seed: 135, rooms: 8, width: 3, pits: 5, lows: 6, rocks: .015, chests: 2 },
    packs: { n: 22, size: [3, 6], table: [['skelarcher', 4], ['thrall', 4], ['leech', 3], ['gargoyle', 2], ['bat', 2]], magic: .14, rare: .04 },
    mini: null, boss: null, story: { enter: 'a2z3_enter', clear: 'a2z3_clear' }, music: 'redmoon' };
  // up the castle's bell tower from the ramparts, into the keep
  Z.belltower = { act: 2, lvl: 17, theme: 'belltower', next: 'a2z4', prev: 'a2z3',
    layout: { mapdef: 'belltower_keep', type: 'rooms', size: 48, seed: 141, chests: 2 },
    packs: { n: 14, size: [3, 6], table: [['bt_clapper', 6], ['bt_handbells', 4], ['bt_vineknot', 3], ['bt_ringer', 3]], magic: 0.14, rare: 0.04 },
    mini: null, boss: null, story: { enter: 'belltower_enter', clear: null }, music: 'redmoon' };
  Z.a2z4 = { act: 2, lvl: 18, theme: 'halls', next: 'a2boss', prev: 'belltower',
    layout: { mapdef: 'sanguine_halls', type: 'rooms', size: 52, seed: 147, rooms: 9, width: 3, pillars: true, lows: 5, chests: 3 },
    packs: { n: 10, size: [3, 6], table: [['thrall', 5], ['spawn', 3], ['armour', 2], ['necro', 2], ['leech', 2]], magic: .14, rare: .04 },
    mini: 'seneschal', boss: null, story: { enter: 'a2z4_enter', clear: 'a2z4_clear' }, music: 'waltz' };
  Z.a2boss = { act: 2, lvl: 20, theme: 'throne', next: 'lotcamp', nextB: 'b3camp', branch: true, prev: 'a2z4',   // branch: the outro's choice picks route A (lotcamp) or B (b3camp)
    layout: { type: 'arena', size: 34, seed: 159, radius: 10, pillars: 6, approach: 7, width: 4 },
    packs: null, mini: null, boss: 'morcant_shade', story: { enter: 'a2boss_enter', clear: 'a2_boss_outro' }, music: 'sovereign' };
})();
