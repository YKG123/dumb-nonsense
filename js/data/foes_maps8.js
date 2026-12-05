// Lanternwitch — MAP RULERS for the campaign maps, batch 3 (jongai .. reactor in AREA_IDS order). Wired in js/data/maps.js M.CAMP_RULERS.
// Text (names, titles): js/text/en_mapfoes.js.  Sprites: js/art/sprites_mapfoes8.js.  quiet: true = never shouts. hp/dmg normalised (js/maps.js).
// New moves here: orbit (Spin Cycle), skate (the Skater), cage (Middle Manager, Head Count), bearhug (the Mascot): js/boss_moves_maps.js.
(function () {
  const LW = window.LW;
  LW.BOSSES = LW.BOSSES || {};
  const B = LW.BOSSES;
  const boss = (o) => Object.assign({ act: 8, boss: true, quiet: true, hp: 1, dmg: 1 }, o);
  const ENRAGE = { use: 'enrage', w: 0, once: true, sp: 1.15, cdMult: .9 };
  const CHITIN = ['#c0b8a0', '#5a5040', '#1a1810'], SUDS = ['#ffffff', '#c0e0ff', '#6090c0'], INK = ['#6a6a90', '#2a2a44', '#0a0a14'], FUR = ['#e0c8a0', '#8a6a40', '#3a2810'],
    REDCOAT = ['#ff8080', '#c02030', '#500810'], FOAM = ['#ffe8a0', '#e08a30', '#6a3a10'], LACE = ['#ffffff', '#d8c8e0', '#6a5a7a'], ROCK = ['#c8b8a0', '#7a6850', '#2a2018'],
    ICE = ['#f0fcff', '#a0d8f0', '#3a6890'], EMBER = ['#ffd890', '#ff6020', '#401008'], STONE = ['#e0dcd0', '#9a968a', '#3a3830'], PAPER = ['#fff8e8', '#d8c8a8', '#6a5a40'],
    VEIL = ['#ffffff', '#e8d8e8', '#8a6a8a'], BONE = ['#fffaf0', '#d8ccb0', '#6a5e48'], ABYSS = ['#c0f0ff', '#3080a0', '#081820'], MOSAIC = ['#ffffff', '#5a90e0', '#1a3a80'],
    STEEL = ['#e8eef4', '#8a98a8', '#2a3038'], POPPY = ['#ffc0b0', '#e03020', '#501008'], TIMBER = ['#e0b880', '#8a5a30', '#3a2010'], RAD = ['#f0ffc0', '#a0f040', '#306010'];

  // CAMPGROUNDS (jongai): THE CAMP COUNSELLOR -- a huge spider in a counsellor's cap and whistle, a clipboard of who is missing
  B.nr_counsellor = boss({ idle: 'jitter', spr: 'boss_counsellor', sp: 2, r: 1, elem: 'phys', res: { phys: 25, shadow: 20, fire: -30 }, blood: CHITIN,
    phases: [
      { at: 1, sp: 2, moves: [
        { use: 'web', w: 3, cd: 3.2, n: 3, r: 1.6, dur: 5 },
        { use: 'pounce', w: 2, cd: 2.8, n: 3, r: 1.7, mult: 1.6 },
        { use: 'brood', w: 2, cd: 2.8, n: 3, max: 6, hatch: 4, id: 'campspider', into: 2 } ] },
      { at: .6, sp: 2.2, moves: [
        { use: 'cage', w: 2, cd: 3.4, size: 5, windup: .9, dur: 3.5, mult: .8, col: 'phys' },
        { use: 'pounce', w: 3, cd: 2.6, n: 4, r: 1.7, mult: 1.6 },
        { use: 'toss', w: 2, cd: 2.6, obj: 'web', web: true, n: 4, mult: .9 } ] },
      { at: .3, sp: 2.4, moves: [
        { use: 'pounce', w: 3, cd: 2.4, n: 5, r: 1.8, mult: 1.6 },
        { use: 'web', w: 2, cd: 3, n: 5, r: 1.6, dur: 5 },
        { use: 'summon', w: 1, cd: 3, id: 'broodmother', n: 1, max: 2 }, ENRAGE ] } ] });

  // LAUNDROMAT: THE SPIN CYCLE -- a washing machine on stubby legs, a porthole eye full of churning socks
  B.nr_spincycle = boss({ idle: 'jitter', spr: 'boss_spincycle', sp: 1.4, r: 1, elem: 'cold', res: { cold: 35, phys: 25, fire: -20 }, blood: SUDS,
    phases: [
      { at: 1, sp: 1.4, moves: [
        { use: 'orbit', w: 3, cd: 2.6, n: 8, dur: 4, r0: 1.2, grow: 1.5, spin: 2.2, mult: .8, elem: 'cold' },
        { use: 'bubbles', w: 2, cd: 2.6, n: 5, speed: 1.8, mult: .4, pop: 1.1, r: 1.3, elem: 'cold' },
        { use: 'summon', w: 1, cd: 3, id: 'sock', n: 4, max: 8 } ] },
      { at: .6, sp: 1.6, moves: [
        { use: 'orbit', w: 3, cd: 2.4, n: 10, dur: 4.5, r0: 1.1, grow: 1.7, spin: 2.6, mult: .8, elem: 'cold' },
        { use: 'hose', w: 2, cd: 3, windup: .6, dur: 2, arc: 1.4, len: 6.5, mult: .55, elem: 'cold', col: 'steam' },
        { use: 'charge', w: 2, cd: 3, len: 9, windup: .8, mult: 1.9 } ] },
      { at: .3, sp: 1.8, moves: [
        { use: 'orbit', w: 3, cd: 2.2, n: 14, dur: 5, r0: 1, grow: 1.8, spin: 3, mult: .8, elem: 'cold' },
        { use: 'bubbles', w: 2, cd: 2.4, n: 8, speed: 2, mult: .45, pop: 1.2, r: 1.4, elem: 'cold' },
        { use: 'summon', w: 1, cd: 3, id: 'flatiron', n: 2, max: 4 }, ENRAGE ] } ] });

  // LIBRARY: THE LATE FEE -- a stooped librarian made of overdue slips, a date stamp for a hand, a cart of books that shelve themselves
  B.nr_latefee = boss({ idle: 'breathe', spr: 'boss_latefee', sp: 1.5, r: .85, elem: 'shadow', res: { shadow: 35, phys: 15, fire: -25 }, blood: INK,
    phases: [
      { at: 1, sp: 1.5, moves: [
        { use: 'pages', w: 3, cd: 2.4, n: 5, speed: 2.6, life: 6, mult: .9 },
        { use: 'wall', w: 2, cd: 3.4, gapW: 2.6, speed: 3.6, mult: 1.5, elem: 'shadow', dir: 'aim' },
        { use: 'summon', w: 1, cd: 3, id: 'flyingbook', n: 4, max: 8 } ] },
      { at: .6, sp: 1.7, moves: [
        { use: 'typewriter', w: 3, cd: 3.2, rows: 3, cols: 10, mult: 1.5, elem: 'shadow', col: 'ink' },
        { use: 'pages', w: 2, cd: 2.2, n: 7, speed: 2.8, life: 6, mult: .9 },
        { use: 'slam', w: 2, cd: 2.6, at: 'player', r: 2, delay: .85, mult: 2, elem: 'shadow' } ] },
      { at: .3, sp: 1.9, moves: [
        { use: 'wall', w: 3, cd: 3, gapW: 2.4, speed: 3.8, mult: 1.5, elem: 'shadow', dir: 'aim' },
        { use: 'typewriter', w: 2, cd: 3, rows: 4, cols: 11, mult: 1.5, elem: 'shadow', col: 'ink' },
        { use: 'summon', w: 1, cd: 3, id: 'tomeguardian', n: 1, max: 2 }, ENRAGE ] } ] });

  // LODGE: THE TAXIDERMIST -- a hunter in a fur coat stitched from his trophies, a hooked line and needle, glass eyes in his pockets
  B.nr_taxidermist = boss({ idle: 'breathe', spr: 'boss_taxidermist', sp: 1.6, r: .85, elem: 'phys', res: { phys: 25, cold: 25, fire: -20 }, blood: FUR,
    phases: [
      { at: 1, sp: 1.6, moves: [
        { use: 'anchor', w: 3, cd: 2.8, n: 1, len: 9, mult: 1.8, col: 'iron' },
        { use: 'volley', w: 2, cd: 2, n: 5, spread: .5, speed: 7.5, mult: .75, elem: 'phys', bursts: 2 },
        { use: 'summon', w: 1, cd: 3, id: 'campspider', n: 4, max: 8 } ] },
      { at: .6, sp: 1.8, moves: [
        { use: 'anchor', w: 3, cd: 2.6, n: 2, gap: .55, len: 10, mult: 1.8, col: 'iron' },
        { use: 'lockon', w: 2, cd: 2.8, n: 1, track: 1.3, hold: .4, len: 14, mult: 2.2, elem: 'fire' },
        { use: 'web', w: 2, cd: 3.2, n: 3, r: 1.6, dur: 5 } ] },
      { at: .3, sp: 2, moves: [
        { use: 'anchor', w: 3, cd: 2.4, n: 3, gap: .5, len: 10, mult: 1.8, col: 'iron' },
        { use: 'lockon', w: 2, cd: 2.6, n: 2, gap: .8, track: 1.2, hold: .35, len: 14, mult: 2.1, elem: 'fire' },
        { use: 'summon', w: 1, cd: 3, id: 'broodmother', n: 1, max: 2 }, ENRAGE ] } ] });

  // HIGH STREET (london): THE GUARDSWOLF -- a wolf of the royal guard, bearskin hat, red coat, a musket he never fires... until now
  B.nr_guardswolf = boss({ idle: 'breathe', spr: 'boss_guardswolf', sp: 1.6, r: .85, elem: 'phys', res: { phys: 30, cold: 20, fire: -20 }, blood: REDCOAT,
    phases: [
      { at: 1, sp: 1.6, moves: [
        { use: 'lockon', w: 3, cd: 2.8, n: 1, track: 1.4, hold: .4, len: 15, mult: 2.2, elem: 'phys' },
        { use: 'charge', w: 2, cd: 3, len: 10, windup: .8, mult: 1.9 },
        { use: 'summon', w: 1, cd: 3, id: 'bobbywolf', n: 2, max: 4 } ] },
      { at: .6, sp: 1.8, moves: [
        { use: 'wall', w: 3, cd: 3.4, gapW: 2.6, speed: 3.6, mult: 1.5, elem: 'phys', dir: 'aim' },
        { use: 'volley', w: 2, cd: 2, n: 7, spread: .7, speed: 8, mult: .7, elem: 'phys', bursts: 2, gap: .35 },
        { use: 'charge', w: 2, cd: 2.8, len: 11, windup: .7, mult: 2 } ] },
      { at: .3, sp: 2, moves: [
        { use: 'lockon', w: 3, cd: 2.6, n: 3, gap: .7, track: 1.1, hold: .35, len: 15, mult: 2.1, elem: 'phys' },
        { use: 'wall', w: 2, cd: 3, gapW: 2.4, speed: 3.8, mult: 1.5, elem: 'phys', dir: 'aim' },
        { use: 'summon', w: 1, cd: 3, id: 'stonewolf', n: 1, max: 2 }, ENRAGE ] } ] });

  // MALL: THE MASCOT -- the food court's giant hot-dog mascot, a fixed grin, oven-mitt hands. FREE HUGS.
  B.nr_mascot = boss({ idle: 'jitter', spr: 'boss_mascot', sp: 1.9, r: .95, elem: 'fire', res: { fire: 30, phys: 20, cold: -20 }, blood: FOAM,
    phases: [
      { at: 1, sp: 1.9, moves: [
        { use: 'bearhug', w: 3, cd: 2.8, windup: .7, speed: 12, len: 8, hold: 1.2, mult: 1.2, tick: .3, fling: 4 },
        { use: 'toss', w: 2, cd: 2.6, obj: 'glob', n: 4, r: 1.3, mult: 1.2, elem: 'fire', col: 'gold', snd: 'slurp', pool: { r: 1.2, dur: 4, mult: .4 } },
        { use: 'summon', w: 1, cd: 3, id: 'shopper', n: 3, max: 6 } ] },
      { at: .6, sp: 2.1, moves: [
        { use: 'bearhug', w: 3, cd: 2.6, windup: .6, speed: 13, len: 9, hold: 1.3, mult: 1.2, tick: .3, fling: 4.5 },
        { use: 'leap', w: 2, cd: 3, r: 2.2, mult: 2, air: .8 },
        { use: 'spew', w: 2, cd: 3, windup: .85, dur: 1.5, cone: .55, len: 7, mult: 1.1, elem: 'fire', col: 'gold' } ] },
      { at: .3, sp: 2.3, moves: [
        { use: 'bearhug', w: 3, cd: 2.4, windup: .55, speed: 14, len: 10, hold: 1.4, mult: 1.2, tick: .32, fling: 5 },
        { use: 'leap', w: 2, cd: 2.8, r: 2.4, mult: 2, air: .7 },
        { use: 'summon', w: 1, cd: 3, id: 'cartcharger', n: 2, max: 4 }, ENRAGE ] } ] });

  // QUARTER (manor): THE LADY OF THE HOUSE -- a cat-eared dowager on a chaise that walks, a silver service bell, a teacup that never empties
  B.nr_ladyhouse = boss({ idle: 'sway', spr: 'boss_ladyhouse', sp: 1.5, r: .9, elem: 'shadow', res: { shadow: 35, light: 15, fire: -20 }, blood: LACE,
    phases: [
      { at: 1, sp: 1.5, moves: [
        { use: 'toll', w: 3, cd: 3, n: 1, mult: 1.6, elem: 'shadow' },
        { use: 'toss', w: 2, cd: 2.6, obj: 'bottle', n: 4, r: 1.3, mult: 1.2, elem: 'fire', col: 'gold' },
        { use: 'summon', w: 1, cd: 3, id: 'catmaid', n: 2, max: 4 } ] },
      { at: .6, sp: 1.7, moves: [
        { use: 'toll', w: 3, cd: 2.8, n: 2, mult: 1.6, elem: 'shadow' },
        { use: 'volley', w: 2, cd: 2, n: 6, spread: .7, speed: 7, mult: .7, elem: 'shadow', bursts: 2, gap: .35 },
        { use: 'summon', w: 1, cd: 3, id: 'platethrower', n: 2, max: 4 } ] },
      { at: .3, sp: 1.9, moves: [
        { use: 'toll', w: 3, cd: 2.6, n: 3, mult: 1.6, elem: 'shadow' },
        { use: 'toss', w: 2, cd: 2.4, obj: 'bottle', n: 6, r: 1.3, mult: 1.2, elem: 'fire', col: 'gold' },
        { use: 'summon', w: 1, cd: 3, id: 'dustbunny', n: 4, max: 8 }, ENRAGE ] } ] });

  // MINESHAFT: THE BIG DRILL -- a kobold foreman riding a steam drill as big as a cart, goggles, a headlamp
  B.nr_bigdrill = boss({ idle: 'jitter', spr: 'boss_bigdrill', sp: 1.6, r: 1, elem: 'phys', res: { phys: 35, fire: 15, cold: -25 }, blood: ROCK, light: ['#fff0b0', 36, .4],
    phases: [
      { at: 1, sp: 1.6, moves: [
        { use: 'burrow', w: 3, cd: 3.6, mult: 1.8, r: 2 },
        { use: 'charge', w: 2, cd: 3, len: 10, windup: .8, mult: 1.9 },
        { use: 'summon', w: 1, cd: 3, id: 'kobold', n: 3, max: 6 } ] },
      { at: .6, sp: 1.8, moves: [
        { use: 'fissure', w: 3, cd: 3, lines: 3, fan: .45, len: 9, mult: 1.6, elem: 'phys' },
        { use: 'meteor', w: 2, cd: 3, n: 4, gap: .35, r: 1.8, mult: 2, elem: 'phys', col: 'sand' },
        { use: 'burrow', w: 2, cd: 3.4, mult: 1.8, r: 2.1 } ] },
      { at: .3, sp: 2, moves: [
        { use: 'charge', w: 3, cd: 2.4, len: 12, windup: .65, mult: 2 },
        { use: 'meteor', w: 2, cd: 2.8, n: 7, gap: .25, r: 1.8, mult: 2, elem: 'phys', col: 'sand' },
        { use: 'summon', w: 1, cd: 3, id: 'kbomber', n: 3, max: 6 }, ENRAGE ] } ] });

  // ICE SHEET (mirrorlake): THE SKATER -- a pale figure skater in a frozen tutu; her blades leave ice that erupts behind her
  B.nr_skater = boss({ idle: 'sway', spr: 'boss_skater', sp: 2.2, r: .8, elem: 'cold', res: { cold: 50, light: 15, fire: -30 }, blood: ICE,
    phases: [
      { at: 1, sp: 2.2, moves: [
        { use: 'skate', w: 3, cd: 2.6, dur: 3.2, r: 3.4, speed: 1.7, every: .2, delay: 1.1, rr: .9, mult: 1.2 },
        { use: 'splitter', w: 2, cd: 2.6, n: 1, speed: 6, mult: 1.2, split: 8, elem: 'cold' },
        { use: 'summon', w: 1, cd: 3, id: 'frostsprite', n: 4, max: 8 } ] },
      { at: .6, sp: 2.4, moves: [
        { use: 'skate', w: 3, cd: 2.4, dur: 3.6, r: 3.8, speed: 1.9, every: .17, delay: 1.05, rr: .95, mult: 1.2 },
        { use: 'spiral', w: 2, cd: 3, arms: 3, rate: 7, speed: 4.2, dur: 2.4, mult: .55, elem: 'cold' },
        { use: 'charge', w: 2, cd: 3, len: 10, windup: .75, mult: 1.9 } ] },
      { at: .3, sp: 2.6, moves: [
        { use: 'skate', w: 3, cd: 2.2, dur: 4, r: 4, speed: 2.1, every: .15, delay: 1, rr: 1, mult: 1.2 },
        { use: 'splitter', w: 2, cd: 2.4, n: 3, spread: 1, speed: 6.5, mult: 1.2, split: 10, elem: 'cold' },
        { use: 'summon', w: 1, cd: 3, id: 'snowowl', n: 2, max: 4 }, ENRAGE ] } ] });

  // MONASTERY: THE BELL ABBOT -- an old abbot carrying the monastery's great bell on his back, a censer of embers swinging
  B.nr_bellabbot = boss({ idle: 'heave', spr: 'boss_bellabbot', sp: 1.3, r: .95, elem: 'fire', res: { fire: 35, light: 25, shadow: -25 }, blood: EMBER,
    phases: [
      { at: 1, sp: 1.3, moves: [
        { use: 'toll', w: 3, cd: 3, n: 1, mult: 1.6, elem: 'fire' },
        { use: 'brand', w: 2, cd: 3.2, n: 1, follow: 2, lock: .6, r: 2, mult: 2, elem: 'fire' },
        { use: 'summon', w: 1, cd: 3, id: 'acolyte', n: 3, max: 6 } ] },
      { at: .6, sp: 1.5, moves: [
        { use: 'toll', w: 3, cd: 2.8, n: 2, mult: 1.6, elem: 'fire' },
        { use: 'ring', w: 2, cd: 2.4, n: 18, speed: 4.2, mult: .7, rings: 2, gap: .45, twist: .2, elem: 'fire' },
        { use: 'summon', w: 1, cd: 3, id: 'zealot', n: 2, max: 4 } ] },
      { at: .3, sp: 1.7, moves: [
        { use: 'toll', w: 3, cd: 2.6, n: 3, mult: 1.6, elem: 'fire' },
        { use: 'brand', w: 2, cd: 3, n: 2, follow: 2, lock: .55, r: 2, mult: 2, elem: 'fire' },
        { use: 'ring', w: 2, cd: 2.2, n: 22, speed: 4.4, mult: .7, rings: 3, gap: .35, twist: .2, elem: 'fire' }, ENRAGE ] } ] });

  // MONUMENT: THE PLINTH -- a statue of nobody anyone remembers, stepped down off its plinth, still holding the plaque
  B.nr_plinth = boss({ idle: 'breathe', spr: 'boss_plinth', sp: 1.2, r: 1, elem: 'phys', res: { phys: 45, shadow: 15, light: -20 }, blood: STONE,
    phases: [
      { at: 1, sp: 1.2, moves: [
        { use: 'slam', w: 3, cd: 2.6, at: 'player', r: 2.2, delay: .85, mult: 2.1, elem: 'phys', shock: 1 },
        { use: 'meteor', w: 2, cd: 3, n: 3, gap: .4, r: 2, mult: 2, elem: 'phys', col: 'phys' },
        { use: 'summon', w: 1, cd: 3, id: 'statueguard', n: 1, max: 2 } ] },
      { at: .6, sp: 1.4, moves: [
        { use: 'beam', w: 3, cd: 3.2, beams: 2, len: 9, dur: 2.6, rotSpeed: .9, windup: 1, mult: 1.4, elem: 'light' },
        { use: 'slam', w: 2, cd: 2.4, at: 'self', r: 3, delay: .85, mult: 2.1, elem: 'phys', shock: 2 },
        { use: 'summon', w: 1, cd: 3, id: 'batswarm', n: 2, max: 4 } ] },
      { at: .3, sp: 1.6, moves: [
        { use: 'meteor', w: 3, cd: 2.8, n: 6, gap: .3, r: 2, mult: 2, elem: 'phys', col: 'phys' },
        { use: 'beam', w: 2, cd: 3, beams: 3, len: 10, dur: 2.8, rotSpeed: 1, windup: .9, mult: 1.4, elem: 'light' },
        { use: 'slam', w: 2, cd: 2.2, at: 'player', r: 2.4, delay: .8, mult: 2.1, elem: 'phys', shock: 2 }, ENRAGE ] } ] });

  // OFFICE (netsu): THE MIDDLE MANAGER -- a man in a short-sleeved shirt and lanyard, a mug that says WORLD'S OKAYEST BOSS. Calendar invites.
  B.nr_middlemanager = boss({ idle: 'jitter', spr: 'boss_middlemanager', sp: 1.7, r: .8, elem: 'fire', res: { fire: 30, phys: 15, cold: -20 }, blood: PAPER,
    phases: [
      { at: 1, sp: 1.7, moves: [
        { use: 'cage', w: 3, cd: 3.2, size: 5, windup: .9, dur: 4, mult: .8, elem: 'fire', col: 'gold' },
        { use: 'pages', w: 2, cd: 2.4, n: 5, speed: 2.6, life: 6, mult: .9 },
        { use: 'summon', w: 1, cd: 3, id: 'emberintern', n: 3, max: 6 } ] },
      { at: .6, sp: 1.9, moves: [
        { use: 'cage', w: 3, cd: 3, size: 4.6, windup: .85, dur: 4.2, mult: .8, elem: 'fire', col: 'gold' },
        { use: 'typewriter', w: 2, cd: 3.2, rows: 3, cols: 10, mult: 1.5, elem: 'fire', col: 'gold' },
        { use: 'volley', w: 2, cd: 2, n: 5, spread: .5, speed: 7.5, mult: .75, elem: 'fire', bursts: 2 } ] },
      { at: .3, sp: 2.1, moves: [
        { use: 'cage', w: 3, cd: 2.8, size: 4.2, windup: .8, dur: 4.5, mult: .85, elem: 'fire', col: 'gold' },
        { use: 'typewriter', w: 2, cd: 3, rows: 4, cols: 11, mult: 1.5, elem: 'fire', col: 'gold' },
        { use: 'summon', w: 1, cd: 3, id: 'firewall', n: 1, max: 2 }, ENRAGE ] } ] });

  // ORATORY: THE JILTED BRIDE -- a vampire bride still at the altar, her veil torn, a bouquet of black roses she will throw at you
  B.nr_jiltedbride = boss({ idle: 'float', spr: 'boss_jiltedbride', sp: 1.8, r: .8, elem: 'shadow', res: { shadow: 40, phys: 10, light: -30 }, blood: VEIL,
    phases: [
      { at: 1, sp: 1.8, moves: [
        { use: 'toss', w: 3, cd: 2.6, obj: 'glob', n: 4, r: 1.3, mult: 1.2, elem: 'shadow', col: 'blood', snd: 'swing' },
        { use: 'drain', w: 2, cd: 3.2, windup: .6, dur: 2.4, len: 7, mult: 1.1, heal: .003 },
        { use: 'summon', w: 1, cd: 3, id: 'bridesmaid', n: 2, max: 4 } ] },
      { at: .6, sp: 2, moves: [
        { use: 'wail', w: 3, cd: 3.6, mult: 1.2 },
        { use: 'batform', w: 2, cd: 4, n: 10, elem: 'shadow' },
        { use: 'toss', w: 2, cd: 2.4, obj: 'glob', n: 6, r: 1.3, mult: 1.2, elem: 'shadow', col: 'blood', snd: 'swing' } ] },
      { at: .3, sp: 2.2, moves: [
        { use: 'wail', w: 2, cd: 3.2, mult: 1.2 },
        { use: 'drain', w: 2, cd: 2.8, windup: .55, dur: 2.6, len: 7.5, mult: 1.2, heal: .004 },
        { use: 'summon', w: 2, cd: 3, id: 'cupid', n: 3, max: 6 }, ENRAGE ] } ] });

  // OSSUARY: THE OSSUARY SAINT -- a saint built from the bones of the faithful, a halo of skulls, a chandelier of ribs
  B.nr_ossuarysaint = boss({ idle: 'float', spr: 'boss_ossuarysaint', sp: 1.4, r: 1, elem: 'shadow', res: { shadow: 35, phys: 25, light: -30 }, blood: BONE,
    phases: [
      { at: 1, sp: 1.4, moves: [
        { use: 'chase', w: 3, cd: 3, n: 6, gap: .34, r: 1.1, mult: 1.4, elem: 'shadow', col: 'phys' },
        { use: 'ring', w: 2, cd: 2.4, n: 16, speed: 4.2, mult: .7, rings: 2, gap: .45, twist: .2, elem: 'shadow' },
        { use: 'summon', w: 1, cd: 3, id: 'skullswarm', n: 4, max: 8 } ] },
      { at: .6, sp: 1.6, moves: [
        { use: 'orbit', w: 3, cd: 2.6, n: 10, dur: 4.5, r0: 1.2, grow: 1.4, spin: 2.2, mult: .8, elem: 'shadow', col: 'phys' },
        { use: 'fissure', w: 2, cd: 3, lines: 3, fan: .45, len: 9, mult: 1.6, elem: 'shadow', col: 'phys' },
        { use: 'summon', w: 1, cd: 3, id: 'ribcrawler', n: 2, max: 4 } ] },
      { at: .3, sp: 1.8, moves: [
        { use: 'orbit', w: 3, cd: 2.4, n: 14, dur: 5, r0: 1, grow: 1.6, spin: 2.6, mult: .8, elem: 'shadow', col: 'phys' },
        { use: 'chase', w: 2, cd: 2.8, n: 9, gap: .28, r: 1.1, mult: 1.4, elem: 'shadow', col: 'phys' },
        { use: 'summon', w: 1, cd: 3, id: 'bonegolem', n: 1, max: 2 }, ENRAGE ] } ] });

  // ABYSS (outerdark): THE LURE -- an abyssal angler, all mouth, its glowing lure the only light down here
  B.nr_lure = boss({ idle: 'float', spr: 'boss_lure', sp: 1.6, r: 1, elem: 'shadow', res: { shadow: 45, cold: 20, light: -30 }, blood: ABYSS, light: ['#80f0ff', 44, .5],
    phases: [
      { at: 1, sp: 1.6, moves: [
        { use: 'pull', w: 3, cd: 4, dur: 1.8, str: 2.2, then: { use: 'slam', at: 'self', r: 2.6, delay: .75, mult: 2.1 } },
        { use: 'lockon', w: 2, cd: 2.8, n: 1, track: 1.3, hold: .4, len: 14, mult: 2.2, elem: 'light' },
        { use: 'summon', w: 1, cd: 3, id: 'clawling', n: 3, max: 6 } ] },
      { at: .6, sp: 1.8, moves: [
        { use: 'lightsout', w: 2, cd: 9, dur: 5 },
        { use: 'pull', w: 3, cd: 3.6, dur: 2, str: 2.5, then: { use: 'nova', n: 2, speed: 4.5, width: .8, mult: 1.4, gaps: 3, elem: 'shadow' } },
        { use: 'orbs', w: 2, cd: 2.6, n: 4, speed: 2.6, life: 6, mult: 1.1, elem: 'shadow' } ] },
      { at: .3, sp: 2, moves: [
        { use: 'lockon', w: 3, cd: 2.6, n: 3, gap: .7, track: 1.1, hold: .35, len: 15, mult: 2.1, elem: 'light' },
        { use: 'lightsout', w: 1, cd: 8, dur: 5 },
        { use: 'summon', w: 2, cd: 3, id: 'watcher', n: 2, max: 4 }, ENRAGE ] } ] });

  // PAVILION: THE WEDDING PLANNER -- a perfectly pressed planner with a headset and a clipboard: everything must be on schedule
  B.nr_planner = boss({ idle: 'jitter', spr: 'boss_planner', sp: 1.9, r: .8, elem: 'light', res: { light: 35, cold: 15, shadow: -25 }, blood: MOSAIC,
    phases: [
      { at: 1, sp: 1.9, moves: [
        { use: 'checker', w: 3, cd: 3.2, cell: 1.7, size: 3, mult: 1.5, elem: 'light', col: 'cold' },
        { use: 'volley', w: 2, cd: 2, n: 5, spread: .5, speed: 7.5, mult: .75, elem: 'light', bursts: 2 },
        { use: 'summon', w: 1, cd: 3, id: 'cupid', n: 3, max: 6 } ] },
      { at: .6, sp: 2.1, moves: [
        { use: 'lasergrid', w: 3, cd: 2.6, n: 5, gap: 1.7, dir: 'x', waves: 2, delay: .95, mult: 1.5, elem: 'light', col: 'cold' },
        { use: 'cage', w: 2, cd: 3.4, size: 5, windup: .9, dur: 3.5, mult: .8, elem: 'light', col: 'cold' },
        { use: 'checker', w: 2, cd: 3, cell: 1.6, size: 4, mult: 1.5, elem: 'light', col: 'cold' } ] },
      { at: .3, sp: 2.3, moves: [
        { use: 'lasergrid', w: 3, cd: 2.4, n: 6, gap: 1.6, dir: 'x', waves: 3, delay: .9, mult: 1.5, elem: 'light', col: 'cold' },
        { use: 'checker', w: 2, cd: 2.8, cell: 1.6, size: 4, mult: 1.6, elem: 'light', col: 'cold' },
        { use: 'summon', w: 1, cd: 3, id: 'batswarm', n: 2, max: 4 }, ENRAGE ] } ] });

  // PENITENTIARY: THE HEAD COUNT -- a guard tower on legs, a searchlight for a head, a ring of keys around its waist
  B.nr_headcount = boss({ idle: 'sway', spr: 'boss_headcount', sp: 1.3, r: 1, elem: 'light', res: { light: 35, phys: 25, shadow: -25 }, blood: STEEL, light: ['#fff8d0', 48, .45],
    phases: [
      { at: 1, sp: 1.3, moves: [
        { use: 'lockon', w: 3, cd: 2.8, n: 1, track: 1.4, hold: .4, len: 15, mult: 2.2, elem: 'light' },
        { use: 'cage', w: 3, cd: 3.2, size: 5, windup: .9, dur: 4, mult: .8, elem: 'light', col: 'iron' },
        { use: 'summon', w: 1, cd: 3, id: 'runeimp', n: 3, max: 6 } ] },
      { at: .6, sp: 1.5, moves: [
        { use: 'lightsout', w: 2, cd: 9, dur: 5 },
        { use: 'lockon', w: 3, cd: 2.6, n: 2, gap: .8, track: 1.2, hold: .35, len: 15, mult: 2.1, elem: 'light' },
        { use: 'cage', w: 2, cd: 3, size: 4.6, windup: .85, dur: 4.2, mult: .8, elem: 'light', col: 'iron' } ] },
      { at: .3, sp: 1.7, moves: [
        { use: 'lockon', w: 3, cd: 2.4, n: 3, gap: .7, track: 1.1, hold: .35, len: 16, mult: 2.1, elem: 'light' },
        { use: 'cage', w: 2, cd: 2.8, size: 4.2, windup: .8, dur: 4.5, mult: .85, elem: 'light', col: 'iron' },
        { use: 'summon', w: 1, cd: 3, id: 'shackled', n: 2, max: 4 }, ENRAGE ] } ] });

  // POPPY FIELD: THE POPPY QUEEN -- a drowsy queen whose gown is a poppy's petals, a sleeping-mask crown, pollen sleep-clouds
  B.nr_poppyqueen = boss({ idle: 'float', spr: 'boss_poppyqueen', sp: 1.5, r: .85, elem: 'shadow', res: { shadow: 35, cold: 15, fire: -25 }, blood: POPPY,
    phases: [
      { at: 1, sp: 1.5, moves: [
        { use: 'drift', w: 3, cd: 2.8, n: 3, r: 1.4, life: 6, speed: 1.1, mult: .35, col: 'pink' },
        { use: 'orbs', w: 2, cd: 2.6, n: 4, speed: 2.6, life: 6, mult: 1.1, elem: 'shadow' },
        { use: 'summon', w: 1, cd: 3, id: 'poppysprite', n: 4, max: 8 } ] },
      { at: .6, sp: 1.7, moves: [
        { use: 'dreamswap', w: 2, cd: 3, windup: 1.1 },
        { use: 'drift', w: 3, cd: 2.6, n: 4, r: 1.5, life: 6.5, speed: 1.2, mult: .35, col: 'pink' },
        { use: 'summon', w: 1, cd: 3, id: 'dreammoth', n: 3, max: 6 } ] },
      { at: .3, sp: 1.9, moves: [
        { use: 'drift', w: 3, cd: 2.4, n: 5, r: 1.5, life: 7, speed: 1.3, mult: .35, col: 'pink' },
        { use: 'dreamswap', w: 2, cd: 2.8, windup: 1 },
        { use: 'spiral', w: 2, cd: 2.8, arms: 4, rate: 8, speed: 4.2, dur: 2.6, mult: .55, elem: 'shadow' }, ENRAGE ] } ] });

  // RAMPARTS: THE TREBUCHET -- a siege engine that walks on its own wheels, a skull on the counterweight, a sling full of masonry
  B.nr_trebuchet = boss({ idle: 'heave', spr: 'boss_trebuchet', sp: 1.1, r: 1.05, elem: 'phys', res: { phys: 40, cold: 15, fire: -35 }, blood: TIMBER,
    phases: [
      { at: 1, sp: 1.1, moves: [
        { use: 'meteor', w: 3, cd: 2.8, n: 3, gap: .45, r: 2.2, mult: 2.1, elem: 'phys', col: 'phys' },
        { use: 'toss', w: 2, cd: 2.6, obj: 'barrel', n: 3, r: 1.3, mult: 1.4, elem: 'fire' },
        { use: 'summon', w: 1, cd: 3, id: 'skelarcher', n: 2, max: 4 } ] },
      { at: .6, sp: 1.3, moves: [
        { use: 'meteor', w: 3, cd: 2.6, n: 5, gap: .35, r: 2.2, mult: 2.1, elem: 'phys', col: 'phys' },
        { use: 'rain', w: 2, cd: 3, n: 12, r: 1.1, delay: 1, spreadR: 4.5, dur: 1.8, mult: 1.3, elem: 'phys', track: true },
        { use: 'summon', w: 1, cd: 3, id: 'gargoyle', n: 1, max: 2 } ] },
      { at: .3, sp: 1.5, moves: [
        { use: 'meteor', w: 3, cd: 2.4, n: 8, gap: .25, r: 2.2, mult: 2.1, elem: 'phys', col: 'phys' },
        { use: 'toss', w: 2, cd: 2.4, obj: 'barrel', n: 5, r: 1.3, mult: 1.3, elem: 'fire' },
        { use: 'rain', w: 2, cd: 2.8, n: 16, r: 1.1, delay: .9, spreadR: 5, dur: 2, mult: 1.3, elem: 'phys', track: true }, ENRAGE ] } ] });

  // REACTOR: THE MELTDOWN -- the core itself, crawled out of the pile: a glowing green sphere in a cage of bent control rods
  B.nr_meltdown = boss({ idle: 'pulse', spr: 'boss_meltdown', sp: 1.2, r: 1, elem: 'light', res: { light: 40, fire: 25, cold: -25 }, blood: RAD, light: ['#a0f040', 64, .55],
    phases: [
      { at: 1, sp: 1.2, moves: [
        { use: 'nova', w: 3, cd: 2.8, n: 2, speed: 4.5, width: .8, mult: 1.4, gaps: 3, elem: 'light' },
        { use: 'pools', w: 2, cd: 3, n: 4, at: 'player', r: 1.4, mult: .6, dur: 5, elem: 'light' },
        { use: 'summon', w: 1, cd: 3, id: 'coreling', n: 3, max: 6 } ] },
      { at: .6, sp: 1.4, moves: [
        { use: 'beam', w: 3, cd: 3, beams: 3, len: 10, dur: 2.8, rotSpeed: 1, windup: .9, mult: 1.4, elem: 'light' },
        { use: 'orbit', w: 2, cd: 2.6, n: 10, dur: 4.5, r0: 1.2, grow: 1.5, spin: 2.2, mult: .8, elem: 'light', col: 'green' },
        { use: 'pools', w: 2, cd: 3, n: 5, at: 'player', r: 1.4, mult: .6, dur: 5, elem: 'light' } ] },
      { at: .3, sp: 1.6, moves: [
        { use: 'bloat', w: 3, cd: 3, windup: 1, r: 3.6, mult: 2.2, elem: 'light' },
        { use: 'beam', w: 2, cd: 2.8, beams: 4, len: 11, dur: 3.2, rotSpeed: 1.1, windup: .8, mult: 1.4, elem: 'light' },
        { use: 'summon', w: 1, cd: 3, id: 'irradiant', n: 2, max: 4 }, ENRAGE ] } ] });
})();
