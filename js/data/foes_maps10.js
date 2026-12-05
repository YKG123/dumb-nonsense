// Lanternwitch — MAP RULERS for the campaign maps, batch 5 (armada .. sunken in AREA_IDS order). Wired in js/data/maps.js M.CAMP_RULERS.
// Text (names, titles): js/text/en_mapfoes.js.  Sprites: js/art/sprites_mapfoes10.js.  quiet: true = never shouts. hp/dmg normalised (js/maps.js).
// New moves here: snake (the Red Squiggle, the Drain King), censer (the Thurifer), dottodot (the Astronomer Royal): js/boss_moves_maps.js.
// Cathedral borrows Pandemonium's monsters, the Parking Lot the ship's (those maps have no natives of their own).
(function () {
  const LW = window.LW;
  LW.BOSSES = LW.BOSSES || {};
  const B = LW.BOSSES;
  const boss = (o) => Object.assign({ act: 8, boss: true, quiet: true, hp: 1, dmg: 1 }, o);
  const ENRAGE = { use: 'enrage', w: 0, once: true, sp: 1.15, cdMult: .9 };
  const NAVY = ['#c0c8e0', '#2a3a70', '#0a1028'], INK = ['#e8e0d0', '#3a3a40', '#101014'], VAMP = ['#ff8a80', '#a01828', '#300408'], INCENSE = ['#fff0c0', '#c03020', '#401008'],
    SLUDGE = ['#d0e0a0', '#6a8a3a', '#1a2a10'], LEAF = ['#c0f0a0', '#3a8a30', '#103010'], STORM = ['#e0f0ff', '#6080b0', '#1a2440'], SQUIG = ['#ff8080', '#e01020', '#500008'],
    SHELL = ['#ffc0a0', '#e04020', '#601008'], OIL = ['#e0d080', '#3a3a3a', '#101010'], STAR = ['#ffffff', '#a0b0ff', '#2a2a70'], GOLD = ['#fff0a0', '#e0a020', '#604008'],
    SALT = ['#ffffff', '#e8e4dc', '#8a8478'], MIAS = ['#d0f0b0', '#5a7a40', '#1a2410'], RUSTY = ['#ffb070', '#c05020', '#401808'], RAIN = ['#e0f0ff', '#4a6a98', '#101828'];

  // ARMADA: THE SKY ADMIRAL -- a pirate admiral in a bicorne the size of a rowing boat, a spyglass, a sword, a cannon under each arm
  B.nr_skyadmiral = boss({ idle: 'breathe', spr: 'boss_skyadmiral', sp: 1.6, r: .9, elem: 'fire', res: { fire: 30, phys: 25, cold: -20 }, blood: NAVY,
    phases: [
      { at: 1, sp: 1.6, moves: [
        { use: 'lockon', w: 3, cd: 2.8, n: 1, track: 1.3, hold: .4, len: 14, mult: 2.2, elem: 'fire' },
        { use: 'volley', w: 2, cd: 2, n: 5, spread: .5, speed: 9, mult: .7, elem: 'fire', bursts: 2, gap: .3 },
        { use: 'summon', w: 1, cd: 3, id: 'skypirate', n: 3, max: 6 } ] },
      { at: .6, sp: 1.8, moves: [
        { use: 'meteor', w: 3, cd: 2.8, n: 6, gap: .3, r: 2, mult: 2, elem: 'fire' },
        { use: 'anchor', w: 2, cd: 2.6, n: 2, gap: .55, len: 10, mult: 1.8, col: 'iron' },
        { use: 'summon', w: 1, cd: 3, id: 'harpoonist', n: 2, max: 4 } ] },
      { at: .3, sp: 2, moves: [
        { use: 'meteor', w: 3, cd: 2.6, n: 9, gap: .22, r: 2, mult: 2, elem: 'fire' },
        { use: 'lockon', w: 2, cd: 2.4, n: 3, gap: .7, track: 1.1, hold: .4, len: 14, mult: 2.1, elem: 'fire' },
        { use: 'summon', w: 1, cd: 3, id: 'deckgunner', n: 2, max: 4 }, ENRAGE ] } ] });

  // ASSEMBLY: THE LINOTYPE -- a hot-metal typesetting machine on legs, a keyboard for a mouth, slugs of lead type for teeth
  B.nr_linotype = boss({ idle: 'jitter', spr: 'boss_linotype', sp: 1.2, r: 1.05, elem: 'fire', res: { fire: 35, phys: 30, cold: -25 }, blood: INK,
    phases: [
      { at: 1, sp: 1.2, moves: [
        { use: 'typewriter', w: 3, cd: 3.2, rows: 3, cols: 10, mult: 1.5, elem: 'phys', col: 'gold' },
        { use: 'toss', w: 2, cd: 2.4, obj: 'letter', n: 5, r: 1.3, mult: 1.3, elem: 'fire' },
        { use: 'summon', w: 1, cd: 3, id: 'letterling', n: 4, max: 8 } ] },
      { at: .6, sp: 1.4, moves: [
        { use: 'conveyor', w: 3, cd: 2.6, n: 3, gap: 2.6, len: 18, dur: 4.5, str: 2.6, every: .55, mult: 1 },
        { use: 'slam', w: 2, cd: 2.4, at: 'player', r: 2.2, delay: .85, mult: 2.1, elem: 'phys', shock: 1 },
        { use: 'summon', w: 1, cd: 3, id: 'pressbot', n: 2, max: 4 } ] },
      { at: .3, sp: 1.6, moves: [
        { use: 'typewriter', w: 3, cd: 2.8, rows: 4, cols: 11, mult: 1.5, elem: 'phys', col: 'gold' },
        { use: 'conveyor', w: 2, cd: 2.6, n: 4, gap: 2.4, len: 18, dur: 4.5, str: 2.8, every: .5, mult: 1 },
        { use: 'summon', w: 1, cd: 3, id: 'forkbot', n: 2, max: 4 }, ENRAGE ] } ] });

  // BALCONY: THE COUNTESS -- a vampire countess in a ball gown leaning on the balustrade, a wine glass, a fan of bat wings
  B.nr_countess = boss({ idle: 'sway', spr: 'boss_countess', sp: 2, r: .85, elem: 'shadow', res: { shadow: 40, cold: 20, light: -30 }, blood: VAMP,
    phases: [
      { at: 1, sp: 2, moves: [
        { use: 'waltz', w: 3, cd: 2.6, dur: 3.2, r: 3.6, spin: 1.6, every: .45, mult: .7, elem: 'shadow' },
        { use: 'drain', w: 2, cd: 3.4, windup: .6, dur: 2.6, len: 7, mult: 1.1, heal: .003, elem: 'shadow' },
        { use: 'summon', w: 1, cd: 3, id: 'waiterbat', n: 3, max: 6 } ] },
      { at: .6, sp: 2.2, moves: [
        { use: 'batform', w: 2, cd: 3.8, n: 10, elem: 'shadow' },
        { use: 'waltz', w: 3, cd: 2.4, dur: 3.6, r: 3.4, spin: 1.9, every: .4, mult: .7, elem: 'shadow' },
        { use: 'summon', w: 1, cd: 3, id: 'vampiress', n: 2, max: 4 } ] },
      { at: .3, sp: 2.4, moves: [
        { use: 'waltz', w: 3, cd: 2.2, dur: 4, r: 3.2, spin: 2.2, every: .35, fan: 3, mult: .65, elem: 'shadow' },
        { use: 'batform', w: 2, cd: 3.4, n: 14, elem: 'shadow' },
        { use: 'drain', w: 2, cd: 3, windup: .55, dur: 3, len: 8, mult: 1.1, heal: .003, elem: 'shadow' }, ENRAGE ] } ] });

  // CATHEDRAL: THE THURIFER -- a gaunt giant in red cassock and lace, swinging a censer the size of a church bell on a chain
  B.nr_thurifer = boss({ idle: 'sway', spr: 'boss_thurifer', sp: 1.4, r: .9, elem: 'fire', res: { fire: 35, light: 30, shadow: -25 }, blood: INCENSE, light: ['#ffa040', 40, .35],
    phases: [
      { at: 1, sp: 1.4, moves: [
        { use: 'censer', w: 3, cd: 3, windup: 1, r: 6, arc: 1.3, swings: 3, period: 1.6, mult: 1.6 },
        { use: 'chase', w: 2, cd: 3, n: 6, gap: .34, r: 1.2, mult: 1.5, elem: 'light', col: 'gold' },
        { use: 'summon', w: 1, cd: 3, id: 'impdrone', n: 3, max: 6 } ] },
      { at: .6, sp: 1.6, moves: [
        { use: 'censer', w: 3, cd: 2.8, windup: .95, r: 6.5, arc: 1.5, swings: 4, period: 1.4, mult: 1.6 },
        { use: 'drift', w: 2, cd: 2.8, n: 3, r: 1.5, life: 6, speed: 1.1, mult: .35, col: 'steam', elem: 'fire' },
        { use: 'summon', w: 1, cd: 3, id: 'dreamshade', n: 2, max: 4 } ] },
      { at: .3, sp: 1.8, moves: [
        { use: 'censer', w: 3, cd: 2.6, windup: .9, r: 7, arc: 1.7, swings: 5, period: 1.25, mult: 1.6 },
        { use: 'rain', w: 2, cd: 2.8, n: 14, r: 1.1, delay: .95, spreadR: 5, dur: 2, mult: 1.3, elem: 'light', track: true },
        { use: 'drift', w: 2, cd: 2.6, n: 4, r: 1.5, life: 6.5, speed: 1.2, mult: .35, col: 'steam', elem: 'fire' }, ENRAGE ] } ] });

  // DRAIN: THE DRAIN KING -- a pale crowned alligator wearing a crown of hair-clog, trailing a long matted rope of it behind
  B.nr_drainking = boss({ idle: 'heave', spr: 'boss_drainking', sp: 1.7, r: 1, elem: 'phys', res: { phys: 30, cold: 25, fire: -25 }, blood: SLUDGE,
    phases: [
      { at: 1, sp: 1.7, moves: [
        { use: 'snake', w: 3, cd: 3, n: 10, gap: 4, speed: 4, turn: 1.8, life: 5, mult: 1.1, col: 'green' },
        { use: 'pools', w: 2, cd: 3, n: 4, at: 'player', r: 1.4, mult: .55, dur: 5, elem: 'phys' },
        { use: 'summon', w: 1, cd: 3, id: 'drainslime', n: 4, max: 8 } ] },
      { at: .6, sp: 1.9, moves: [
        { use: 'charge', w: 3, cd: 2.8, len: 10, windup: .75, mult: 2 },
        { use: 'snake', w: 2, cd: 2.8, n: 13, gap: 4, speed: 4.3, turn: 2, life: 5.5, mult: 1.1, col: 'green' },
        { use: 'summon', w: 1, cd: 3, id: 'sewergator', n: 2, max: 4 } ] },
      { at: .3, sp: 2.1, moves: [
        { use: 'snake', w: 3, cd: 2.6, n: 16, gap: 4, speed: 4.6, turn: 2.2, life: 6, mult: 1.1, col: 'green' },
        { use: 'pools', w: 2, cd: 2.6, n: 6, at: 'player', r: 1.4, mult: .55, dur: 5, elem: 'phys' },
        { use: 'summon', w: 1, cd: 3, id: 'pipewolf', n: 2, max: 4 }, ENRAGE ] } ] });

  // HIGH GARDENS: THE HEAD GARDENER -- a topiary giant clipped into the shape of a gardener, shears for hands, roses for eyes
  B.nr_headgardener = boss({ idle: 'sway', spr: 'boss_headgardener', sp: 1.6, r: .95, elem: 'phys', res: { phys: 25, cold: 25, fire: -35 }, blood: LEAF,
    phases: [
      { at: 1, sp: 1.6, moves: [
        { use: 'flurry', w: 3, cd: 3, n: 3, windup: .5, speed: 14, len: 5.5, mult: 1.4 },
        { use: 'drift', w: 2, cd: 2.8, n: 3, r: 1.4, life: 6, speed: 1.1, mult: .35, col: 'gold', elem: 'phys' },
        { use: 'summon', w: 1, cd: 3, id: 'beeswarm', n: 3, max: 6 } ] },
      { at: .6, sp: 1.8, moves: [
        { use: 'boomerang', w: 3, cd: 2.6, n: 2, spread: .5, len: 7, speed: 9, mult: 1.3, col: 'iron' },
        { use: 'pools', w: 2, cd: 3, n: 5, at: 'player', r: 1.4, mult: .55, dur: 5, elem: 'phys' },
        { use: 'summon', w: 1, cd: 3, id: 'topiarybeast', n: 2, max: 4 } ] },
      { at: .3, sp: 2, moves: [
        { use: 'flurry', w: 3, cd: 2.6, n: 5, windup: .45, speed: 15, len: 6, mult: 1.4 },
        { use: 'drift', w: 2, cd: 2.6, n: 5, r: 1.5, life: 6.5, speed: 1.2, mult: .35, col: 'gold', elem: 'phys' },
        { use: 'summon', w: 1, cd: 3, id: 'bloomkeeper', n: 1, max: 2 }, ENRAGE ] } ] });

  // HURRICANE: THE EYE OF THE STORM -- a vast calm eye in a spiral of black cloud, lightning for lashes
  B.nr_stormeye = boss({ idle: 'float', spr: 'boss_stormeye', sp: 1.5, r: 1, elem: 'light', res: { light: 40, cold: 30, fire: -20 }, blood: STORM, light: ['#a0c8ff', 50, .4],
    phases: [
      { at: 1, sp: 1.5, moves: [
        { use: 'gust', w: 3, cd: 3.6, dur: 2.4, str: 2.6 },
        { use: 'orbit', w: 2, cd: 2.8, n: 10, dur: 4.5, r0: 1.2, grow: 1.5, spin: 2.2, mult: .8, elem: 'cold', col: 'cold' },
        { use: 'summon', w: 1, cd: 3, id: 'stormling', n: 3, max: 6 } ] },
      { at: .6, sp: 1.7, moves: [
        { use: 'lockon', w: 3, cd: 2.6, n: 2, gap: .7, track: 1.2, hold: .4, len: 14, mult: 2.1, elem: 'light' },
        { use: 'spiral', w: 2, cd: 3, arms: 5, rate: 8, speed: 4.4, dur: 2.8, mult: .55, elem: 'cold' },
        { use: 'summon', w: 1, cd: 3, id: 'hailsprite', n: 3, max: 6 } ] },
      { at: .3, sp: 1.9, moves: [
        { use: 'gust', w: 2, cd: 3.2, dur: 2.8, str: 3 },
        { use: 'orbit', w: 3, cd: 2.4, n: 14, dur: 5, r0: 1.2, grow: 1.6, spin: 2.6, mult: .8, elem: 'cold', col: 'cold' },
        { use: 'lockon', w: 2, cd: 2.4, n: 3, gap: .6, track: 1.1, hold: .4, len: 14, mult: 2.1, elem: 'light' }, ENRAGE ] } ] });

  // DOCUMENT (msword): THE RED SQUIGGLE -- a wavy red underline that came loose from a misspelt word, eyes and a long serif of a tongue
  B.nr_squiggle = boss({ idle: 'sway', spr: 'boss_squiggle', sp: 2, r: .85, elem: 'phys', res: { phys: 20, shadow: 25, fire: -25 }, blood: SQUIG,
    phases: [
      { at: 1, sp: 2, moves: [
        { use: 'snake', w: 3, cd: 2.8, n: 10, gap: 3, speed: 4.6, turn: 2.2, wiggle: 3, life: 5, mult: 1.1, col: 'blood', size: 4 },
        { use: 'pages', w: 2, cd: 2.4, n: 5, speed: 2.6, life: 6, mult: .9 },
        { use: 'summon', w: 1, cd: 3, id: 'autocorrect', n: 2, max: 4 } ] },
      { at: .6, sp: 2.2, moves: [
        { use: 'typewriter', w: 3, cd: 3, rows: 3, cols: 10, mult: 1.5, elem: 'phys', col: 'blood' },
        { use: 'snake', w: 2, cd: 2.6, n: 13, gap: 3, speed: 4.8, turn: 2.4, wiggle: 3, life: 5.5, mult: 1.1, col: 'blood', size: 4 },
        { use: 'summon', w: 1, cd: 3, id: 'clipart', n: 3, max: 6 } ] },
      { at: .3, sp: 2.4, moves: [
        { use: 'snake', w: 3, cd: 2.4, n: 16, gap: 3, speed: 5, turn: 2.6, wiggle: 3.4, life: 6, mult: 1.1, col: 'blood', size: 4 },
        { use: 'typewriter', w: 2, cd: 2.8, rows: 4, cols: 11, mult: 1.5, elem: 'phys', col: 'blood' },
        { use: 'summon', w: 1, cd: 3, id: 'fontgolem', n: 1, max: 2 }, ENRAGE ] } ] });

  // PARADISE: THE LOBSTER TOURIST -- a sunburnt lobster the size of a cabana in a floral shirt and sunglasses, a cocktail in each claw
  B.nr_lobster = boss({ idle: 'jitter', spr: 'boss_lobster', sp: 1.8, r: 1, elem: 'phys', res: { phys: 35, cold: 25, fire: -30 }, blood: SHELL,
    phases: [
      { at: 1, sp: 1.8, moves: [
        { use: 'flurry', w: 3, cd: 3, n: 2, windup: .55, speed: 13, len: 5.5, mult: 1.6 },
        { use: 'toss', w: 2, cd: 2.6, obj: 'bottle', n: 4, r: 1.3, mult: 1.2, elem: 'cold', col: 'pink' },
        { use: 'summon', w: 1, cd: 3, id: 'crab', n: 4, max: 8 } ] },
      { at: .6, sp: 2, moves: [
        { use: 'bubbles', w: 3, cd: 2.6, n: 6, speed: 1.9, mult: .45, pop: 1.1, r: 1.3, elem: 'cold' },
        { use: 'charge', w: 2, cd: 3, len: 10, windup: .75, mult: 2 },
        { use: 'summon', w: 1, cd: 3, id: 'seagull', n: 4, max: 8 } ] },
      { at: .3, sp: 2.2, moves: [
        { use: 'flurry', w: 3, cd: 2.6, n: 4, windup: .45, speed: 14, len: 6, mult: 1.5 },
        { use: 'toss', w: 2, cd: 2.4, obj: 'bottle', n: 7, r: 1.3, mult: 1.2, elem: 'cold', col: 'pink' },
        { use: 'summon', w: 1, cd: 3, id: 'lifeguard', n: 1, max: 2 }, ENRAGE ] } ] });

  // PARKING LOT: THE TOW TRUCK -- a tow truck with a hook for a hand and amber lights for eyes, a ticket under its own wiper
  B.nr_towtruck = boss({ idle: 'heave', spr: 'boss_towtruck', sp: 1.6, r: 1.05, elem: 'phys', res: { phys: 40, fire: 15, light: -25 }, blood: OIL, light: ['#ffa020', 34, .35],
    phases: [
      { at: 1, sp: 1.6, moves: [
        { use: 'anchor', w: 3, cd: 2.6, n: 1, len: 10, mult: 1.8, col: 'iron' },
        { use: 'charge', w: 2, cd: 3, len: 11, windup: .75, mult: 2 },
        { use: 'summon', w: 1, cd: 3, id: 'lostguest', n: 2, max: 4 } ] },
      { at: .6, sp: 1.8, moves: [
        { use: 'tongue', w: 3, cd: 2.8, windup: .6, len: 9, mult: 1, col: 'iron', then: { use: 'charge', len: 8, windup: .7, mult: 2 } },
        { use: 'ricochet', w: 2, cd: 2.4, n: 1, windup: .75, speed: 12, bounces: 4, mult: 1.3 },
        { use: 'summon', w: 1, cd: 3, id: 'bilgerat', n: 4, max: 8 } ] },
      { at: .3, sp: 2, moves: [
        { use: 'charge', w: 3, cd: 2.4, len: 13, windup: .65, mult: 2 },
        { use: 'anchor', w: 2, cd: 2.4, n: 3, gap: .5, len: 10, mult: 1.8, col: 'iron' },
        { use: 'tongue', w: 2, cd: 2.6, windup: .55, len: 9, mult: 1, col: 'iron', then: { use: 'slam', at: 'self', r: 2.6, delay: .75, mult: 2 } }, ENRAGE ] } ] });

  // PLANETARIUM: THE ASTRONOMER ROYAL -- an old astronomer in a cloak of star charts, a brass telescope for a staff, an orrery for a head
  B.nr_astronomer = boss({ idle: 'float', spr: 'boss_astronomer', sp: 1.5, r: .85, elem: 'light', res: { light: 40, shadow: 25, phys: -20 }, blood: STAR, light: ['#a0b0ff', 40, .35],
    phases: [
      { at: 1, sp: 1.5, moves: [
        { use: 'dottodot', w: 3, cd: 2.8, n: 6, r: 3.5, windup: 1.2, step: .32, mult: 1.3 },
        { use: 'orbit', w: 2, cd: 2.8, n: 8, dur: 4.5, r0: 1.2, grow: 1.4, spin: 2, mult: .8, elem: 'light', col: 'gold' },
        { use: 'summon', w: 1, cd: 3, id: 'starsprite', n: 3, max: 6 } ] },
      { at: .6, sp: 1.7, moves: [
        { use: 'dottodot', w: 3, cd: 2.6, n: 8, r: 4, windup: 1.1, step: .28, mult: 1.3 },
        { use: 'meteor', w: 2, cd: 2.8, n: 5, gap: .32, r: 2, mult: 2, elem: 'fire' },
        { use: 'summon', w: 1, cd: 3, id: 'orbitdrone', n: 2, max: 4 } ] },
      { at: .3, sp: 1.9, moves: [
        { use: 'dottodot', w: 3, cd: 2.4, n: 10, r: 4.4, windup: 1, step: .24, mult: 1.3 },
        { use: 'orbit', w: 2, cd: 2.4, n: 12, dur: 5, r0: 1.2, grow: 1.6, spin: 2.4, mult: .8, elem: 'light', col: 'gold' },
        { use: 'summon', w: 1, cd: 3, id: 'constellation', n: 1, max: 2 }, ENRAGE ] } ] });

  // RAINBOW: THE POT OF GOLD -- the cauldron at the end of the rainbow, brimming with coins, with eyes in the gold and the rainbow still pouring in
  B.nr_potofgold = boss({ idle: 'heave', spr: 'boss_potofgold', sp: 1.1, r: 1, elem: 'light', res: { light: 35, phys: 30, shadow: -25 }, blood: GOLD, light: ['#ffd060', 44, .4],
    phases: [
      { at: 1, sp: 1.1, moves: [
        { use: 'fireworks', w: 3, cd: 2.6, n: 4, gap: .2, t: 1.1, r: 1.6, mult: 1.4 },
        { use: 'dice', w: 2, cd: 2.8, n: 2, t: 1, per: 2, mult: 1.2, smult: .6, col: 'gold' },
        { use: 'summon', w: 1, cd: 3, id: 'rainbowslime', n: 4, max: 8 } ] },
      { at: .6, sp: 1.3, moves: [
        { use: 'lasergrid', w: 3, cd: 2.8, n: 4, gap: 1.8, dir: 'v', delay: 1, mult: 1.5, elem: 'light', col: 'gold' },
        { use: 'fireworks', w: 2, cd: 2.4, n: 6, gap: .18, t: 1.1, r: 1.6, mult: 1.4, sparks: 6 },
        { use: 'summon', w: 1, cd: 3, id: 'unicorn', n: 1, max: 2 } ] },
      { at: .3, sp: 1.5, moves: [
        { use: 'lasergrid', w: 3, cd: 2.6, n: 5, gap: 1.7, dir: 'x', waves: 2, delay: .95, mult: 1.5, elem: 'light', col: 'gold' },
        { use: 'dice', w: 2, cd: 2.6, n: 3, t: 1, per: 2, mult: 1.2, smult: .6, col: 'gold' },
        { use: 'fireworks', w: 2, cd: 2.4, n: 8, gap: .15, t: 1.1, r: 1.6, mult: 1.4, sparks: 6 }, ENRAGE ] } ] });

  // SALT FLAT: THE RECORD BREAKER -- a jet-engined land speed car with a driver's face in the canopy, parachutes trailing, salt spraying
  B.nr_recordbreaker = boss({ idle: 'jitter', spr: 'boss_recordbreaker', sp: 2.4, r: 1, elem: 'fire', res: { fire: 35, phys: 30, cold: -25 }, blood: SALT,
    phases: [
      { at: 1, sp: 2.4, moves: [
        { use: 'charge', w: 3, cd: 2.6, len: 14, windup: .75, mult: 2 },
        { use: 'wake', w: 2, cd: 2.6, windup: .65, len: 10, speed: 10, every: .16, bmult: .5, mult: 1.6 },
        { use: 'summon', w: 1, cd: 3, id: 'saltstrider', n: 2, max: 4 } ] },
      { at: .6, sp: 2.6, moves: [
        { use: 'wall', w: 3, cd: 3, gapW: 2.6, speed: 4, mult: 1.5, elem: 'fire', dir: 'aim' },
        { use: 'charge', w: 2, cd: 2.4, len: 15, windup: .7, mult: 2 },
        { use: 'summon', w: 1, cd: 3, id: 'saltelemental', n: 2, max: 4 } ] },
      { at: .3, sp: 2.8, moves: [
        { use: 'wake', w: 3, cd: 2.4, windup: .6, len: 12, speed: 11, every: .14, bmult: .5, mult: 1.6 },
        { use: 'wall', w: 2, cd: 2.8, gapW: 2.4, speed: 4.2, mult: 1.5, elem: 'fire', dir: 'aim' },
        { use: 'summon', w: 1, cd: 3, id: 'mirage', n: 2, max: 4 }, ENRAGE ] } ] });

  // MIASMA (shadowrealm): THE PLAGUE DOCTOR -- a beaked mask stuffed with herbs, a wide hat, a cane that points; the bad air follows him
  B.nr_plaguedoctor = boss({ idle: 'sway', spr: 'boss_plaguedoctor', sp: 1.6, r: .85, elem: 'shadow', res: { shadow: 40, cold: 20, fire: -30 }, blood: MIAS,
    phases: [
      { at: 1, sp: 1.6, moves: [
        { use: 'drift', w: 3, cd: 2.6, n: 4, r: 1.5, life: 6, speed: 1.2, mult: .35, col: 'green', elem: 'shadow' },
        { use: 'teleport', w: 2, cd: 2.6, to: 'far', then: { use: 'ring', n: 14, speed: 4, mult: .7, rings: 2, gap: .45, twist: .2, elem: 'shadow' } },
        { use: 'summon', w: 1, cd: 3, id: 'gloomhound', n: 3, max: 6 } ] },
      { at: .6, sp: 1.8, moves: [
        { use: 'pools', w: 3, cd: 2.8, n: 5, at: 'player', r: 1.4, mult: .55, dur: 5, elem: 'shadow' },
        { use: 'drift', w: 2, cd: 2.6, n: 5, r: 1.5, life: 6.5, speed: 1.25, mult: .35, col: 'green', elem: 'shadow' },
        { use: 'summon', w: 1, cd: 3, id: 'shadowcaster', n: 2, max: 4 } ] },
      { at: .3, sp: 2, moves: [
        { use: 'drift', w: 3, cd: 2.4, n: 6, r: 1.6, life: 7, speed: 1.3, mult: .35, col: 'green', elem: 'shadow' },
        { use: 'brand', w: 2, cd: 2.8, n: 2, follow: 2, lock: .55, r: 2, mult: 2, elem: 'shadow' },
        { use: 'summon', w: 1, cd: 3, id: 'voidblink', n: 2, max: 4 }, ENRAGE ] } ] });

  // CARGO (shipdeck): THE GANTRY CRANE -- a container crane walking on its own legs, a spreader for a head, containers for fists
  B.nr_gantry = boss({ idle: 'heave', spr: 'boss_gantry', sp: 1.1, r: 1.15, elem: 'phys', res: { phys: 45, cold: 20, light: -25 }, blood: RUSTY, light: ['#ffa020', 30, .3],
    phases: [
      { at: 1, sp: 1.1, moves: [
        { use: 'slam', w: 3, cd: 2.6, at: 'player', r: 2.4, delay: .85, mult: 2.1, elem: 'phys', shock: 1 },
        { use: 'conveyor', w: 2, cd: 2.8, n: 3, gap: 2.6, len: 18, dur: 4.5, str: 2.6, every: .55, mult: 1 },
        { use: 'summon', w: 1, cd: 3, id: 'deckhand', n: 3, max: 6 } ] },
      { at: .6, sp: 1.3, moves: [
        { use: 'meteor', w: 3, cd: 2.8, n: 5, gap: .35, r: 2.2, mult: 2, elem: 'phys', col: 'iron' },
        { use: 'anchor', w: 2, cd: 2.6, n: 2, gap: .55, len: 10, mult: 1.8, col: 'iron' },
        { use: 'summon', w: 1, cd: 3, id: 'harpooner', n: 2, max: 4 } ] },
      { at: .3, sp: 1.5, moves: [
        { use: 'meteor', w: 3, cd: 2.6, n: 8, gap: .25, r: 2.2, mult: 2, elem: 'phys', col: 'iron' },
        { use: 'conveyor', w: 2, cd: 2.6, n: 4, gap: 2.4, len: 18, dur: 4.5, str: 2.8, every: .5, mult: 1 },
        { use: 'slam', w: 2, cd: 2.4, at: 'self', r: 3.2, delay: .85, mult: 2.1, elem: 'phys', shock: 2 }, ENRAGE ] } ] });

  // DOWNPOUR (sunken): THE LAST UMBRELLA -- a great black umbrella walking on its own, nobody under it, rain pouring off every spoke
  B.nr_umbrella = boss({ idle: 'float', spr: 'boss_umbrella', sp: 1.7, r: .95, elem: 'cold', res: { cold: 40, light: 20, fire: -20 }, blood: RAIN,
    phases: [
      { at: 1, sp: 1.7, moves: [
        { use: 'rain', w: 3, cd: 3, n: 12, r: 1.1, delay: 1, spreadR: 4.5, dur: 1.8, mult: 1.3, elem: 'cold', track: true },
        { use: 'spiral', w: 2, cd: 3, arms: 8, rate: 6, speed: 4, dur: 2.4, mult: .5, elem: 'cold' },
        { use: 'summon', w: 1, cd: 3, id: 'merfolk', n: 3, max: 6 } ] },
      { at: .6, sp: 1.9, moves: [
        { use: 'whirl', w: 2, cd: 3.4, dur: 2.4 },
        { use: 'rain', w: 3, cd: 2.8, n: 16, r: 1.1, delay: .95, spreadR: 5, dur: 2, mult: 1.3, elem: 'cold', track: true },
        { use: 'summon', w: 1, cd: 3, id: 'siren', n: 2, max: 4 } ] },
      { at: .3, sp: 2.1, moves: [
        { use: 'spiral', w: 3, cd: 2.6, arms: 8, rate: 8, speed: 4.4, dur: 2.8, mult: .5, elem: 'cold' },
        { use: 'rain', w: 2, cd: 2.6, n: 20, r: 1.1, delay: .9, spreadR: 5.5, dur: 2.2, mult: 1.3, elem: 'cold', track: true },
        { use: 'summon', w: 1, cd: 3, id: 'stormeel', n: 2, max: 4 }, ENRAGE ] } ] });
})();
