// Lanternwitch — ACT 8B "The Wedding" (B-side, levels 71-82): enemies, bosses, zones. Ids + numbers only (text: js/text/en_wedding.js).
// Back from the prison dimension: the vampire lord is marrying Amarelle, goddess of love (night + the old gods = his "master plan").
// The witch crashes the wedding with Neve. Town: the Pavilion (blue-and-white mosaic, the guests' pavilion). The Monument (a plaza
// round a giant statue of HIM) -> the Winter Siege (storm the fortress up its hill, palisade by palisade) -> the Armada (his airship
// fleet) -> the Balcony (balconies high on his tower, the city far below) -> the Library -> the Ballroom (the reception; mini: the
// Best Man) -> the Oratory (the ceremony; FINAL: the vampire lord and his bride, together). Then Dawnmere, like the A route.
(function () {
  const LW = window.LW;
  LW.ENEMIES = LW.ENEMIES || {}; LW.BOSSES = LW.BOSSES || {}; LW.ZONES = LW.ZONES || {};
  const E = LW.ENEMIES, B = LW.BOSSES, Z = LW.ZONES;
  const BLOOD = ['#ff8a80', '#c82838', '#6a1020'], STONE = ['#e0e0e8', '#9090a0', '#484858'], SNOW = ['#ffffff', '#c8d8f0', '#7890b8'], WOOD = ['#d0a070', '#8a5a30', '#40280c'],
    PAGE = ['#fff8e0', '#d0c098', '#6a5a38'], ROSE = ['#ffd0e0', '#e04878', '#6a1030'], GOLD = ['#fff0a0', '#e0b030', '#6a4a10'];
  const GFX = (c, size, kind) => ({ c, size: size || 3, kind: kind || 'orb' });

  // ---------------------------------------------------------------- the Monument (his statue, his guard)
  E.statueguard = { act: 8, spr: 'statueguard', ai: 'melee', hp: 1.5, dmg: 1.05, sp: 1.8, r: .38, elem: 'phys', res: { phys: 0, cold: 25, light: -15 }, atk: { range: .9, cd: 1, windup: .3 }, xp: 1.4, loot: 1.3, aggro: 9, blood: STONE };
  E.batswarm = { act: 8, spr: 'batswarm', ai: 'swarm', hp: .4, dmg: 1.15, sp: 3.8, r: .24, elem: 'shadow', fly: 9, atk: { range: .55, cd: .65 }, xp: .45, loot: .35, aggro: 11, blood: BLOOD };
  E.bloodknight = { act: 8, spr: 'bloodknight', ai: 'charger', hp: 1.5, dmg: 1.1, sp: 2, r: .42, elem: 'shadow', res: { shadow: 30 }, heavy: true, atk: { range: 7.5, cd: 3.2, windup: .6, speed: 12, mult: 1.7 }, xp: 1.6, loot: 1.5, aggro: 9.5, blood: BLOOD };
  E.thrallzealot = { act: 8, spr: 'thrallzealot', ai: 'ranged', hp: .85, dmg: 1, sp: 2, r: .3, elem: 'shadow', atk: { range: 8, keep: 5, cd: 2.1, speed: 7.5, count: 1, spread: 0, mult: 1.05, gfx: GFX(BLOOD, 3, 'orb') }, xp: 1.1, loot: 1.1, aggro: 10, blood: BLOOD };
  E.wedgargoyle = { act: 8, spr: 'wedgargoyle', ai: 'leaper', hp: 1.3, dmg: 1.2, sp: 2.2, r: .4, elem: 'phys', res: { cold: 25, light: -20 }, atk: { range: 6, cd: 3, r: 1.3, mult: 1.4, air: .6 }, xp: 1.4, loot: 1.3, aggro: 9.5, blood: STONE };
  // ---------------------------------------------------------------- the Winter Siege
  E.wintersoldier = { act: 8, spr: 'wintersoldier', ai: 'melee', hp: 1.3, dmg: 1.05, sp: 1.9, r: .36, elem: 'cold', res: { cold: 30 }, atk: { range: .85, cd: .95, windup: .28 }, xp: 1.3, loot: 1.2, aggro: 9, blood: BLOOD };
  E.siegebowman = { act: 8, spr: 'siegebowman', ai: 'ranged', hp: .85, dmg: 1, sp: 1.8, r: .3, elem: 'phys', atk: { range: 9.5, keep: 6, cd: 2.3, speed: 10, count: 1, spread: 0, mult: 1.15, gfx: GFX(['#ffffff', '#b8b0a0', '#6a6258'], 2, 'shard') }, xp: 1.2, loot: 1.2, aggro: 10.5, blood: BLOOD };
  E.oilpot = { act: 8, spr: 'oilpot', ai: 'lobber', hp: .95, dmg: 1, sp: 1.5, r: .32, elem: 'fire', atk: { range: 8, cd: 3, r: 1.4, mult: .85, pool: 3.5, poolMult: .55 }, xp: 1.3, loot: 1.2, aggro: 9.5, blood: BLOOD };
  E.warhound = { act: 8, spr: 'warhound', ai: 'swarm', hp: .5, dmg: 1.15, sp: 3.6, r: .28, elem: 'phys', atk: { range: .55, cd: .65 }, xp: .55, loot: .45, aggro: 10.5, blood: BLOOD };
  E.siegeogre = { act: 8, spr: 'siegeogre', ai: 'melee', hp: 2.6, dmg: .76, sp: 1.15, r: .54, elem: 'phys', res: { cold: 25 }, heavy: true, atk: { range: 1.15, cd: 1.8, windup: .6 }, xp: 2.4, loot: 2.2, aggro: 8, blood: SNOW };
  // ---------------------------------------------------------------- the Armada (airships)
  E.skypirate = { act: 8, spr: 'skypirate', ai: 'melee', hp: 1.15, dmg: 1.1, sp: 2.2, r: .34, elem: 'phys', atk: { range: .8, cd: .9, windup: .25 }, xp: 1.2, loot: 1.2, aggro: 9.5, blood: BLOOD };
  E.deckgunner = { act: 8, spr: 'deckgunner', ai: 'turret', hp: 1.5, dmg: .9, sp: 0, r: .42, elem: 'fire', res: { fire: 30 }, atk: { cd: 2.4, pattern: 'aim', count: 3, speed: 7.5, mult: .8, gfx: GFX(['#fff0b0', '#ff9040', '#c03010'], 3, 'orb') }, xp: 1.5, loot: 1.6, aggro: 10, blood: WOOD };
  E.harpoonist = { act: 8, spr: 'harpoonist', ai: 'ranged', hp: .9, dmg: 1, sp: 1.9, r: .32, elem: 'phys', atk: { range: 9, keep: 5.5, cd: 2.4, speed: 9.5, count: 1, spread: 0, mult: 1.2, gfx: GFX(['#ffffff', '#b8b0a0', '#6a6258'], 3, 'shard') }, xp: 1.2, loot: 1.2, aggro: 10, blood: BLOOD };
  E.cloudray = { act: 8, spr: 'cloudray', ai: 'charger', hp: 1.1, dmg: 1.15, sp: 2.5, r: .4, elem: 'light', res: { light: 35 }, fly: 9, atk: { range: 7.5, cd: 3.2, windup: .6, speed: 12.5, mult: 1.6 }, xp: 1.3, loot: 1.2, aggro: 10, blood: SNOW };
  E.boatswain = { act: 8, spr: 'boatswain', ai: 'summoner', hp: 1.3, dmg: .85, sp: 1.4, r: .36, elem: 'phys', atk: { cd: 5.5, summon: 'batswarm', n: 3, max: 7 }, xp: 1.7, loot: 1.6, aggro: 9, blood: BLOOD };
  // ---------------------------------------------------------------- the Balcony
  E.butler = { act: 8, spr: 'butler', ai: 'melee', hp: 1.2, dmg: 1.1, sp: 2.1, r: .34, elem: 'phys', atk: { range: .8, cd: .9, windup: .25 }, xp: 1.2, loot: 1.2, aggro: 9.5, blood: BLOOD };
  E.vampiress = { act: 8, spr: 'vampiress', ai: 'phaser', hp: .95, dmg: 1.2, sp: 2.3, r: .32, elem: 'shadow', res: { shadow: 40, light: -20 }, atk: { range: .75, cd: 1, fade: 1.8 }, xp: 1.3, loot: 1.2, aggro: 10, blood: BLOOD };
  E.windwraith = { act: 8, spr: 'windwraith', ai: 'caster', hp: .85, dmg: 1.1, sp: 1.8, r: .32, elem: 'cold', res: { cold: 40 }, fly: 8, atk: { range: 9, cd: 2.8, delay: .95, r: 1.5, mult: 1.5, count: 2 }, xp: 1.2, loot: 1.2, aggro: 10, blood: SNOW };
  E.waiterbat = { act: 8, spr: 'waiterbat', ai: 'lobber', hp: .9, dmg: 1, sp: 1.7, r: .32, elem: 'shadow', atk: { range: 8, cd: 2.8, r: 1.3, mult: .8, pool: 3, poolMult: .5 }, xp: 1.2, loot: 1.2, aggro: 9.5, blood: BLOOD };
  // ---------------------------------------------------------------- the Library
  E.bookwyrm = { act: 8, spr: 'bookwyrm', ai: 'charger', hp: 1.2, dmg: 1.1, sp: 2.3, r: .4, elem: 'phys', atk: { range: 7, cd: 3.2, windup: .6, speed: 12, mult: 1.6 }, xp: 1.4, loot: 1.3, aggro: 9.5, blood: PAGE };
  E.flyingbook = { act: 8, spr: 'flyingbook', ai: 'swarm', hp: .42, dmg: 1.1, sp: 3.6, r: .24, elem: 'phys', fly: 7, atk: { range: .55, cd: .65 }, xp: .5, loot: .4, aggro: 10.5, blood: PAGE };
  E.librarian = { act: 8, spr: 'librarian', ai: 'caster', hp: .9, dmg: 1.1, sp: 1.6, r: .32, elem: 'shadow', res: { shadow: 30 }, atk: { range: 9, cd: 2.8, delay: 1, r: 1.5, mult: 1.5, count: 2 }, xp: 1.3, loot: 1.3, aggro: 9.5, blood: BLOOD };
  E.inkling = { act: 8, spr: 'inkling', ai: 'lobber', hp: .9, dmg: 1, sp: 1.5, r: .3, elem: 'shadow', res: { shadow: 35 }, atk: { range: 7.5, cd: 3, r: 1.3, mult: .8, pool: 3.5, poolMult: .5 }, xp: 1.2, loot: 1.1, aggro: 9, blood: ['#8080a0', '#202040', '#000010'] };
  E.tomeguardian = { act: 8, spr: 'tomeguardian', ai: 'melee', hp: 2.6, dmg: .74, sp: 1.15, r: .52, elem: 'phys', res: { fire: -20 }, heavy: true, atk: { range: 1.1, cd: 1.8, windup: .6 }, xp: 2.3, loot: 2.2, aggro: 8, blood: PAGE };
  // ---------------------------------------------------------------- the Ballroom + the Oratory (wedding guests)
  E.dancer = { act: 8, spr: 'dancer', ai: 'swarm', hp: .55, dmg: 1.15, sp: 3.4, r: .28, elem: 'shadow', atk: { range: .6, cd: .7 }, xp: .6, loot: .5, aggro: 10.5, blood: BLOOD };
  E.noblevamp = { act: 8, spr: 'noblevamp', ai: 'melee', hp: 1.4, dmg: 1.1, sp: 2.2, r: .36, elem: 'shadow', res: { shadow: 35, light: -20 }, atk: { range: .85, cd: .9, windup: .25 }, xp: 1.4, loot: 1.3, aggro: 9.5, blood: BLOOD };
  E.cupid = { act: 8, spr: 'cupid', ai: 'ranged', hp: .75, dmg: 1.05, sp: 2.2, r: .28, elem: 'light', fly: 8, atk: { range: 9, keep: 5.5, cd: 2, speed: 9, count: 1, spread: 0, mult: 1.1, gfx: GFX(ROSE, 2, 'shard') }, xp: 1.1, loot: 1, aggro: 10.5, blood: ROSE };
  E.bridesmaid = { act: 8, spr: 'bridesmaid', ai: 'healer', hp: 1.1, dmg: .8, sp: 1.7, r: .32, elem: 'light', atk: { cd: 4, heal: .15, r: 4 }, xp: 1.4, loot: 1.3, aggro: 9.5, blood: ROSE };
  E.organist = { act: 8, spr: 'organist', ai: 'turret', hp: 1.6, dmg: .9, sp: 0, r: .44, elem: 'shadow', res: { shadow: 30 }, atk: { cd: 2.6, pattern: 'ring', count: 12, speed: 4.4, mult: .7, gfx: GFX(['#e0c8ff', '#9a6ad8', '#4a2a7a'], 2, 'orb') }, xp: 1.5, loot: 1.6, aggro: 10, blood: BLOOD };
  // the bride fights beside the groom (her damage taken feeds his bar; js/bside.js 'party'); she runs her own little script
  E.bride = { act: 8, spr: 'boss_bride', ai: 'caster', hp: 1, dmg: 1, sp: 1.9, r: .5, elem: 'light', res: { light: 40, shadow: -20 }, atk: { range: 10, cd: 2.6, delay: .9, r: 1.6, mult: 1.6, count: 3 }, xp: 0, loot: 0, aggro: 30, light: ['#ff90c0', 40, .45], blood: ROSE,
    phases: [ { at: 1, sp: 1.9, moves: [
      { use: 'orbs', w: 3, cd: 2.4, n: 4, speed: 2.4, life: 7, mult: .9, elem: 'light' },
      { use: 'pull', w: 1, cd: 3.2, dur: 1.6, str: 2.2, elem: 'light', then: { use: 'nova', n: 1, speed: 5, mult: 1.6, elem: 'light', gap: .7 } },
      { use: 'volley', w: 2, cd: 2, n: 7, spread: 1, speed: 6.5, mult: .6, elem: 'light' },
      { use: 'summon', w: 1, cd: 3.2, id: 'cupid', n: 2, max: 4 } ] } ] };

  // ---------------------------------------------------------------- bosses
  // The Best Man (lvl 78, ballroom miniboss): the groom's oldest friend, an elegant vampire duellist with a rapier and a best-man speech.
  B.bestman = { act: 8, boss: true, idle: 'sway', mini: true, spr: 'boss_bestman', hp: .36, dmg: 1, sp: 2.5, r: .55, elem: 'shadow', res: { shadow: 40, light: -20 },
    laugh: { snd: 'laugh', col: '#ff6070', p: .22 }, intro: 'bestman_intro', outro: 'bestman_outro',
    phases: [
      { at: 1, sp: 2.5, moves: [
        { use: 'flurry', w: 3, cd: 2.2, n: 3, windup: .5, speed: 15, len: 5.5, mult: 1.6 },
        { use: 'batform', w: 2, cd: 2.4, to: 'behind', n: 8, mult: .45, then: { use: 'slam', at: 'self', r: 2.2, delay: .7, mult: 2.1, elem: 'shadow' } },
        { use: 'volley', w: 2, cd: 2, n: 5, spread: .5, speed: 8, mult: .7, elem: 'shadow' } ] },
      { at: .5, say: 'boss.bestman.p2', sp: 2.8, moves: [
        { use: 'quartet', w: 0, once: true, id: 'dancer', n: 4, hp: .05, link: .3, dmg: .7, every: 8, r: 4.5 },
        { use: 'flurry', w: 3, cd: 2, n: 4, windup: .45, speed: 16, len: 5.5, mult: 1.6 },
        { use: 'drain', w: 2, cd: 2.8, windup: .55, dur: 2.4, len: 7, mult: 1.2, heal: .003 } ] } ] };
  // THE GROOM: the vampire lord at his own wedding (lvl 82, FINAL). His bride fights with him (party). Every power he gathered.
  B.groom = { act: 8, boss: true, idle: 'breathe', mini: false, spr: 'boss_groom', hp: 1.3, dmg: 1, sp: 2.4, r: .65, elem: 'shadow', res: { shadow: 50, fire: -10, light: -15 },
    laugh: { snd: 'laugh', col: '#ff6070', p: .25 }, intro: 'wed_intro', outro: 'wed_outro',
    phases: [
      { at: 1, sp: 2.4, moves: [
        { use: 'party', w: 0, once: true, ids: ['bride'], hp: .35, link: .6, dmg: .9 },
        { use: 'batform', w: 2, cd: 2.4, to: 'behind', n: 10, mult: .45, then: { use: 'slam', at: 'self', r: 2.4, delay: .7, mult: 2.2, elem: 'shadow' } },
        { use: 'drain', w: 2, cd: 3, windup: .6, dur: 2.6, len: 7.5, mult: 1.2, heal: .003 },
        { use: 'volley', w: 3, cd: 2, n: 7, spread: .7, speed: 7.5, mult: .7, elem: 'shadow', bursts: 2, gap: .3 } ] },
      { at: .66, say: 'boss.groom.p2', sp: 2.7, moves: [
        { use: 'lightsout', w: 0, once: true, dur: 5 },
        { use: 'lockon', w: 2, cd: 2.4, n: 2, track: 1.2, hold: .4, len: 16, mult: 2.3, elem: 'light' },
        { use: 'gust', w: 1, cd: 2.8, dur: 2, str: 2.4 },
        { use: 'chase', w: 2, cd: 2.4, n: 6, gap: .35, r: 1.1, delay: .6, mult: 1.5, elem: 'shadow' },
        { use: 'summon', w: 1, cd: 2.8, id: 'noblevamp', n: 2, max: 4 } ] },
      { at: .33, say: 'boss.groom.p3', sp: 3, moves: [
        { use: 'enrage', w: 0, once: true, sp: 1.15, cdMult: .8, dmgMult: 1.15 },
        { use: 'meteor', w: 2, cd: 2.4, n: 4, gap: .35, delay: 1.3, r: 2.4, mult: 2.4, elem: 'fire', pool: { dur: 6, mult: .55 } },
        { use: 'spiral', w: 2, cd: 3, arms: 5, rate: 7, speed: 4.6, dur: 3.5, mult: .6, elem: 'shadow' },
        { use: 'beam', w: 2, cd: 3.2, beams: 4, len: 10, dur: 2.8, rotSpeed: 1.1, windup: 1, mult: 1.6, elem: 'cold' },
        { use: 'laugh', w: 1, cd: 2.4 },
        { use: 'party', w: 1, cd: 6, ids: ['noblevamp', 'noblevamp'], hp: .04, link: .3, dmg: .8 } ] } ] };

  // ---------------------------------------------------------------- zones (route B)
  // camp: Neve (crashing the wedding with you), Gil, and the enthralled Bram + Odile (now in on it)
  const NPCS = tag => [{ id: 'gil', role: 'vendor', dlg: 'gil_' + tag }, { id: 'neve', role: 'talk', dlg: 'neve_' + tag }, { id: 'bram', role: 'vendor', dlg: 'bram_' + tag }, { id: 'odile', role: 'talk', dlg: 'odile_' + tag }];
  const P = (n, table) => ({ n, size: [3, 6], table, magic: .14, rare: .04 });
  Z.b8camp = { act: 8, side: 'b', lvl: 71, theme: 'pavilion', next: 'b8z1', prev: 'b7boss', camp: true,
    layout: { type: 'camp', size: 30, seed: 8201, radius: 7.5 }, packs: null, mini: null, boss: null, story: { enter: 'b8camp_enter', clear: null }, music: 'hearth', npcs: NPCS('b8') };
  Z.b8z1 = { act: 8, side: 'b', lvl: 71, theme: 'monument', next: 'b8z2', prev: 'b8camp',
    layout: { mapdef: 'b8_monument', type: 'open', size: 58, seed: 8211, chests: 3 },
    packs: P(13, [['statueguard', 3], ['batswarm', 4], ['bloodknight', 2], ['thrallzealot', 3], ['wedgargoyle', 2]]), mini: null, boss: null, story: { enter: 'b8z1_enter', clear: 'b8z1_clear' }, music: 'waltz' };
  Z.b8z2 = { act: 8, side: 'b', lvl: 73, theme: 'wintersiege', next: 'b8z3', prev: 'b8z1',
    layout: { mapdef: 'b8_wintersiege', type: 'open', size: 58, seed: 8221, chests: 3 },
    packs: P(13, [['wintersoldier', 4], ['siegebowman', 3], ['oilpot', 2], ['warhound', 3], ['siegeogre', 1]]), mini: null, boss: null, story: { enter: 'b8z2_enter', clear: 'b8z2_clear' }, music: 'redmoon' };
  Z.b8z3 = { act: 8, side: 'b', lvl: 74, theme: 'armada', next: 'b8z4', prev: 'b8z2',
    layout: { mapdef: 'b8_armada', type: 'path', size: 58, seed: 8231, chests: 3 },
    packs: P(12, [['skypirate', 4], ['deckgunner', 2], ['harpoonist', 3], ['cloudray', 2], ['boatswain', 1]]), mini: null, boss: null, story: { enter: 'b8z3_enter', clear: 'b8z3_clear' }, music: 'dusk' };
  Z.b8z4 = { act: 8, side: 'b', lvl: 76, theme: 'balcony', next: 'b8z5', prev: 'b8z3',
    layout: { mapdef: 'b8_balcony', type: 'path', size: 58, seed: 8241, chests: 3 },
    packs: P(12, [['butler', 3], ['vampiress', 3], ['windwraith', 2], ['waiterbat', 2], ['batswarm', 3]]), mini: null, boss: null, story: { enter: 'b8z4_enter', clear: 'b8z4_clear' }, music: 'waltz' };
  Z.b8z5 = { act: 8, side: 'b', lvl: 77, theme: 'library', next: 'b8z6', prev: 'b8z4',
    layout: { mapdef: 'b8_library', type: 'rooms', size: 58, seed: 8251, chests: 3 },
    packs: P(13, [['bookwyrm', 2], ['flyingbook', 4], ['librarian', 2], ['inkling', 2], ['tomeguardian', 1]]), mini: null, boss: null, story: { enter: 'b8z5_enter', clear: 'b8z5_clear' }, music: 'graves' };
  Z.b8z6 = { act: 8, side: 'b', lvl: 79, theme: 'ballroom', next: 'b8boss', prev: 'b8z5',
    layout: { mapdef: 'b8_ballroom', type: 'rooms', size: 56, seed: 8261, chests: 3 },
    packs: P(13, [['dancer', 4], ['noblevamp', 3], ['cupid', 2], ['bridesmaid', 1], ['butler', 2]]), mini: 'bestman', boss: null, story: { enter: 'b8z6_enter', clear: 'b8z6_clear' }, music: 'waltz' };
  Z.b8boss = { act: 8, side: 'b', lvl: 82, theme: 'oratory', next: null, prev: 'b8z6', final: true,
    layout: { mapdef: 'b8_oratory', type: 'rooms', size: 52, seed: 8271, bossR: 11, chests: 2 },
    packs: P(10, [['noblevamp', 3], ['cupid', 2], ['bridesmaid', 1], ['organist', 1], ['dancer', 3]]), mini: null, boss: 'groom', story: { enter: 'b8boss_enter', clear: 'b8boss_clear' }, music: 'sovereign' };
})();
