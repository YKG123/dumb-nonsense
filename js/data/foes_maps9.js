// Lanternwitch — MAP RULERS for the campaign maps, batch 4 (reef .. alphabet in AREA_IDS order). Wired in js/data/maps.js M.CAMP_RULERS.
// Text (names, titles): js/text/en_mapfoes.js.  Sprites: js/art/sprites_mapfoes9.js.  quiet: true = never shouts. hp/dmg normalised (js/maps.js).
// New moves here: harvest (the Combine), sprinkler (HOA President), sundial (Sun Disk), susan (Head Chef): js/boss_moves_maps.js.
(function () {
  const LW = window.LW;
  LW.BOSSES = LW.BOSSES || {};
  const B = LW.BOSSES;
  const boss = (o) => Object.assign({ act: 8, boss: true, quiet: true, hp: 1, dmg: 1 }, o);
  const ENRAGE = { use: 'enrage', w: 0, once: true, sp: 1.15, cdMult: .9 };
  const PEARL = ['#ffffff', '#f0d8f0', '#8a6a90'], RUST = ['#ffc890', '#b86030', '#4a2010'], SOY = ['#ffe0a0', '#c06020', '#401808'], RUNE = ['#e0d0ff', '#8060e0', '#2a1860'],
    HIDE = ['#e0c090', '#9a7040', '#3a2410'], GLASS = ['#ffffff', '#c0d0f0', '#5a6a90'], SKY = ['#ffffff', '#b0d8ff', '#4a78b0'], JUNK = ['#c8b8a0', '#7a6a50', '#2a2418'],
    LAWN = ['#e0ffc0', '#60b040', '#1a4a10'], SNOW = ['#ffffff', '#e0e8f8', '#8a9ab8'], VAMP = ['#ff8a80', '#a01828', '#300408'], OLIVE = ['#d0d0a0', '#6a6a40', '#202010'],
    WINE = ['#e080c0', '#801850', '#300818'], TILE = ['#ffffff', '#c8e0e8', '#5a7a88'], TEAR = ['#e0f0ff', '#80a8d8', '#2a3a68'], IRON = ['#e0e4ec', '#9aa0aa', '#4a4e58'],
    SWEAT = ['#ffe0c0', '#e09060', '#6a3020'], FURK = ['#c08060', '#5a2a1a', '#1a0a06'], SUN = ['#fff8c0', '#ffc030', '#a05010'], INKY = ['#e8e0d0', '#5a5040', '#1a1810'];

  // REEF: THE GIANT CLAM -- a clam as big as a boat, coral growing on its shell, a pearl it fires like a cannonball
  B.nr_giantclam = boss({ idle: 'breathe', spr: 'boss_giantclam', sp: .9, r: 1.1, elem: 'cold', res: { cold: 40, phys: 35, light: -25 }, blood: PEARL,
    phases: [
      { at: 1, sp: .9, moves: [
        { use: 'splitter', w: 3, cd: 2.6, n: 1, speed: 6, mult: 1.3, split: 10, elem: 'cold', col: 'pink' },
        { use: 'bubbles', w: 2, cd: 2.6, n: 5, speed: 1.8, mult: .4, pop: 1.1, r: 1.3, elem: 'cold' },
        { use: 'summon', w: 1, cd: 3, id: 'reefcrab', n: 3, max: 6 } ] },
      { at: .6, sp: 1.1, moves: [
        { use: 'beam', w: 3, cd: 3.2, beams: 1, len: 11, dur: 2.6, rotSpeed: .9, windup: 1, mult: 1.6, elem: 'light' },
        { use: 'pull', w: 2, cd: 4, dur: 1.6, str: 2.2, then: { use: 'slam', at: 'self', r: 2.8, delay: .75, mult: 2.1 } },
        { use: 'splitter', w: 2, cd: 2.4, n: 2, spread: .8, speed: 6, mult: 1.2, split: 10, elem: 'cold', col: 'pink' } ] },
      { at: .3, sp: 1.3, moves: [
        { use: 'beam', w: 3, cd: 2.8, beams: 2, len: 12, dur: 3, rotSpeed: 1, windup: .9, mult: 1.6, elem: 'light' },
        { use: 'bubbles', w: 2, cd: 2.4, n: 8, speed: 2, mult: .45, pop: 1.2, r: 1.4, elem: 'cold' },
        { use: 'summon', w: 1, cd: 3, id: 'jellyfloat', n: 3, max: 6 }, ENRAGE ] } ] });

  // IRRADIATED FIELDS (regret): THE COMBINE -- a rusted combine harvester, glowing with fallout, its header a bar of spinning blades
  B.nr_combine = boss({ idle: 'jitter', spr: 'boss_combine', sp: 1.2, r: 1.1, elem: 'phys', res: { phys: 40, light: 20, cold: -25 }, blood: RUST, light: ['#a0f040', 36, .3],
    phases: [
      { at: 1, sp: 1.2, moves: [
        { use: 'harvest', w: 3, cd: 2.6, windup: .9, len: 12, speed: 5, w: 3, mult: 1.8 },
        { use: 'pools', w: 2, cd: 3, n: 4, at: 'player', r: 1.4, mult: .6, dur: 5, elem: 'light' },
        { use: 'summon', w: 1, cd: 3, id: 'mutant', n: 2, max: 4 } ] },
      { at: .6, sp: 1.4, moves: [
        { use: 'harvest', w: 3, cd: 2.4, windup: .85, len: 13, speed: 5.5, w: 3.4, mult: 1.8 },
        { use: 'toss', w: 2, cd: 2.6, obj: 'barrel', n: 4, r: 1.3, mult: 1.3, elem: 'light' },
        { use: 'charge', w: 2, cd: 3, len: 10, windup: .8, mult: 1.9 } ] },
      { at: .3, sp: 1.6, moves: [
        { use: 'harvest', w: 3, cd: 2.2, windup: .8, len: 14, speed: 6, w: 3.8, mult: 1.8 },
        { use: 'pools', w: 2, cd: 2.8, n: 6, at: 'player', r: 1.4, mult: .6, dur: 5, elem: 'light' },
        { use: 'summon', w: 1, cd: 3, id: 'glowhound', n: 3, max: 6 }, ENRAGE ] } ] });

  // BANQUET HALL (restaurant): THE HEAD CHEF -- a towering chef with a cleaver in each of four arms, a wok on his back, a lazy susan
  B.nr_headchef = boss({ idle: 'jitter', spr: 'boss_headchef', sp: 1.7, r: .9, elem: 'fire', res: { fire: 40, phys: 15, cold: -25 }, blood: SOY,
    phases: [
      { at: 1, sp: 1.7, moves: [
        { use: 'susan', w: 3, cd: 2.8, n: 16, gap: 3, r0: 5, r1: 1.2, dur: 3.6, spin: 1.2, mult: .8 },
        { use: 'flurry', w: 2, cd: 3, n: 3, windup: .5, speed: 14, len: 5.5, mult: 1.4 },
        { use: 'summon', w: 1, cd: 3, id: 'dumpling', n: 4, max: 8 } ] },
      { at: .6, sp: 1.9, moves: [
        { use: 'susan', w: 3, cd: 2.6, n: 18, gap: 3, r0: 5.2, r1: 1.1, dur: 3.4, spin: 1.5, mult: .8 },
        { use: 'spew', w: 2, cd: 3, windup: .85, dur: 1.6, cone: .6, len: 7, mult: 1.1, elem: 'fire' },
        { use: 'boomerang', w: 2, cd: 2.6, n: 2, spread: .5, len: 7, speed: 9, mult: 1.3, col: 'iron' } ] },
      { at: .3, sp: 2.1, moves: [
        { use: 'susan', w: 3, cd: 2.4, n: 20, gap: 3, r0: 5.4, r1: 1, dur: 3.2, spin: 1.8, mult: .8 },
        { use: 'flurry', w: 2, cd: 2.8, n: 4, windup: .45, speed: 15, len: 6, mult: 1.4 },
        { use: 'summon', w: 1, cd: 3, id: 'wokmaster', n: 1, max: 2 }, ENRAGE ] } ] });

  // RUNE PRISON: THE SIGIL ENGRAVER -- a hunched scribe in chains with a chisel, carving your sentence into the floor as you stand on it
  B.nr_engraver = boss({ idle: 'sway', spr: 'boss_engraver', sp: 1.5, r: .85, elem: 'shadow', res: { shadow: 40, light: 15, phys: -15 }, blood: RUNE, light: ['#a080ff', 32, .35],
    phases: [
      { at: 1, sp: 1.5, moves: [
        { use: 'brand', w: 3, cd: 3, n: 1, follow: 2, lock: .6, r: 2, mult: 2, elem: 'shadow' },
        { use: 'checker', w: 2, cd: 3.2, cell: 1.7, size: 3, mult: 1.5, elem: 'shadow', col: 'shadow' },
        { use: 'summon', w: 1, cd: 3, id: 'runeimp', n: 3, max: 6 } ] },
      { at: .6, sp: 1.7, moves: [
        { use: 'cage', w: 3, cd: 3.2, size: 5, windup: .9, dur: 4, mult: .8, elem: 'shadow', col: 'shadow' },
        { use: 'brand', w: 2, cd: 2.8, n: 2, follow: 2, lock: .55, r: 2, mult: 2, elem: 'shadow' },
        { use: 'summon', w: 1, cd: 3, id: 'sigileye', n: 2, max: 4 } ] },
      { at: .3, sp: 1.9, moves: [
        { use: 'brand', w: 3, cd: 2.6, n: 3, follow: 1.8, lock: .5, r: 2, mult: 2, elem: 'shadow' },
        { use: 'checker', w: 2, cd: 2.8, cell: 1.6, size: 4, mult: 1.6, elem: 'shadow', col: 'shadow' },
        { use: 'cage', w: 2, cd: 3, size: 4.4, windup: .85, dur: 4.2, mult: .85, elem: 'shadow', col: 'shadow' }, ENRAGE ] } ] });

  // SCARLAND: THE HYENA MATRIARCH -- a huge spotted hyena queen in bone jewellery; she laughs, and the pack comes
  B.nr_hyenaqueen = boss({ idle: 'jitter', spr: 'boss_hyenaqueen', sp: 2.3, r: .95, elem: 'phys', res: { phys: 25, shadow: 20, cold: -20 }, blood: HIDE,
    phases: [
      { at: 1, sp: 2.3, moves: [
        { use: 'pounce', w: 3, cd: 2.8, n: 3, r: 1.7, mult: 1.6 },
        { use: 'laugh', w: 2, cd: 4, dur: 1, snd: 'cackle' },
        { use: 'summon', w: 2, cd: 3, id: 'hyenaman', n: 3, max: 6 } ] },
      { at: .6, sp: 2.5, moves: [
        { use: 'flurry', w: 3, cd: 3, n: 3, windup: .5, speed: 14, len: 5.5, mult: 1.4 },
        { use: 'pounce', w: 2, cd: 2.6, n: 4, r: 1.7, mult: 1.6 },
        { use: 'summon', w: 1, cd: 3, id: 'packshaman', n: 1, max: 2 } ] },
      { at: .3, sp: 2.7, moves: [
        { use: 'pounce', w: 3, cd: 2.4, n: 5, r: 1.8, mult: 1.6 },
        { use: 'flurry', w: 2, cd: 2.8, n: 4, windup: .45, speed: 15, len: 6, mult: 1.4 },
        { use: 'summon', w: 2, cd: 3, id: 'hyenaman', n: 4, max: 8 }, ENRAGE ] } ] });

  // NIGHTMARE (shattered): THE BROKEN MIRROR -- a standing mirror cracked into seven pieces, a different you in each shard
  B.nr_brokenmirror = boss({ idle: 'float', spr: 'boss_brokenmirror', sp: 1.6, r: .9, elem: 'light', res: { light: 35, shadow: 35, phys: -20 }, blood: GLASS,
    phases: [
      { at: 1, sp: 1.6, moves: [
        { use: 'splitter', w: 3, cd: 2.6, n: 1, speed: 6, mult: 1.2, split: 7, elem: 'light', col: 'cold' },
        { use: 'teleport', w: 2, cd: 2.4, to: 'far', then: { use: 'ring', n: 14, speed: 4.2, mult: .7, rings: 2, gap: .45, twist: .2, elem: 'light' } },
        { use: 'summon', w: 1, cd: 3, id: 'mirrorwitch', n: 1, max: 2 } ] },
      { at: .6, sp: 1.8, moves: [
        { use: 'dreamswap', w: 2, cd: 3, windup: 1.1 },
        { use: 'splitter', w: 3, cd: 2.4, n: 3, spread: .9, speed: 6, mult: 1.2, split: 7, elem: 'light', col: 'cold' },
        { use: 'lasergrid', w: 2, cd: 2.8, n: 4, gap: 1.8, dir: 'h', delay: 1, mult: 1.5, elem: 'light', col: 'cold' } ] },
      { at: .3, sp: 2, moves: [
        { use: 'splitter', w: 3, cd: 2.2, n: 4, spread: 1.2, speed: 6.5, mult: 1.2, split: 7, elem: 'light', col: 'cold' },
        { use: 'dreamswap', w: 2, cd: 2.8, windup: 1 },
        { use: 'lasergrid', w: 2, cd: 2.6, n: 5, gap: 1.7, dir: 'x', waves: 2, delay: .95, mult: 1.5, elem: 'light', col: 'cold' }, ENRAGE ] } ] });

  // AETHER (skydungeon): THE WEATHERVANE -- a giant iron rooster weathervane come loose from its spire, spinning in every wind
  B.nr_weathervane = boss({ idle: 'float', spr: 'boss_weathervane', sp: 1.7, r: .9, elem: 'cold', res: { cold: 30, phys: 30, light: -20 }, blood: SKY,
    phases: [
      { at: 1, sp: 1.7, moves: [
        { use: 'gust', w: 3, cd: 4, dur: 2.2, str: 2.4 },
        { use: 'spiral', w: 2, cd: 3, arms: 4, rate: 7, speed: 4.2, dur: 2.6, mult: .55, elem: 'cold' },
        { use: 'summon', w: 1, cd: 3, id: 'harpy', n: 3, max: 6 } ] },
      { at: .6, sp: 1.9, moves: [
        { use: 'gust', w: 2, cd: 3.6, dur: 2.4, str: 2.6 },
        { use: 'lockon', w: 2, cd: 2.8, n: 1, track: 1.3, hold: .4, len: 14, mult: 2.2, elem: 'light' },
        { use: 'whirl', w: 2, cd: 3.4, dur: 2.4 } ] },
      { at: .3, sp: 2.1, moves: [
        { use: 'gust', w: 2, cd: 3.4, dur: 2.6, str: 2.8 },
        { use: 'spiral', w: 3, cd: 2.8, arms: 6, rate: 8, speed: 4.4, dur: 2.8, mult: .55, elem: 'cold' },
        { use: 'summon', w: 1, cd: 3, id: 'windeye', n: 2, max: 4 }, ENRAGE ] } ] });

  // SLUMS: THE RAG-AND-BONE MAN -- a junk collector buried under what he collects, a cart for legs. ANY OLD IRON.
  B.nr_ragbone = boss({ idle: 'heave', spr: 'boss_ragbone', sp: 1.4, r: 1, elem: 'phys', res: { phys: 30, fire: 15, cold: -20 }, blood: JUNK,
    phases: [
      { at: 1, sp: 1.4, moves: [
        { use: 'toss', w: 3, cd: 2.6, obj: 'barrel', n: 4, r: 1.3, mult: 1.3, elem: 'phys' },
        { use: 'boomerang', w: 2, cd: 2.6, n: 1, len: 7, speed: 9, mult: 1.4, col: 'iron' },
        { use: 'summon', w: 1, cd: 3, id: 'slumrat', n: 5, max: 10 } ] },
      { at: .6, sp: 1.6, moves: [
        { use: 'charge', w: 3, cd: 2.8, len: 10, windup: .75, mult: 2 },
        { use: 'toss', w: 2, cd: 2.4, obj: 'barrel', n: 6, r: 1.3, mult: 1.2, elem: 'phys' },
        { use: 'summon', w: 1, cd: 3, id: 'scavenger', n: 2, max: 4 } ] },
      { at: .3, sp: 1.8, moves: [
        { use: 'charge', w: 3, cd: 2.4, len: 12, windup: .65, mult: 2 },
        { use: 'boomerang', w: 2, cd: 2.4, n: 3, spread: .6, len: 7.5, speed: 9.5, mult: 1.3, col: 'iron' },
        { use: 'summon', w: 1, cd: 3, id: 'trashgolem', n: 1, max: 2 }, ENRAGE ] } ] });

  // SUBURB: THE HOA PRESIDENT -- a beige cardigan, a clipboard of violations, a smile that does not move; the sprinklers obey her
  B.nr_hoa = boss({ idle: 'breathe', spr: 'boss_hoa', sp: 1.6, r: .8, elem: 'cold', res: { cold: 30, shadow: 20, fire: -20 }, blood: LAWN,
    phases: [
      { at: 1, sp: 1.6, moves: [
        { use: 'sprinkler', w: 3, cd: 3, n: 3, windup: .8, dur: 4, rate: 7, spin: 2.4, jets: 2, mult: .45 },
        { use: 'pages', w: 2, cd: 2.4, n: 5, speed: 2.6, life: 6, mult: .9 },
        { use: 'summon', w: 1, cd: 3, id: 'porchmoth', n: 4, max: 8 } ] },
      { at: .6, sp: 1.8, moves: [
        { use: 'sprinkler', w: 3, cd: 2.8, n: 4, windup: .75, dur: 4.2, rate: 7, spin: 2.6, jets: 3, mult: .45 },
        { use: 'lockon', w: 2, cd: 2.8, n: 1, track: 1.3, hold: .4, len: 14, mult: 2.2, elem: 'light' },
        { use: 'summon', w: 1, cd: 3, id: 'nightdog', n: 3, max: 6 } ] },
      { at: .3, sp: 2, moves: [
        { use: 'sprinkler', w: 3, cd: 2.6, n: 5, windup: .7, dur: 4.4, rate: 8, spin: 2.8, jets: 3, mult: .45 },
        { use: 'pages', w: 2, cd: 2.2, n: 7, speed: 2.8, life: 6, mult: .9 },
        { use: 'summon', w: 1, cd: 3, id: 'lurkerneighbour', n: 1, max: 2 }, ENRAGE ] } ] });

  // SUMMIT: THE LAST PILGRIM -- a frozen pilgrim who reached the top and kept climbing; a staff of light, a beard of icicles
  B.nr_lastpilgrim = boss({ idle: 'sway', spr: 'boss_lastpilgrim', sp: 1.5, r: .85, elem: 'light', res: { light: 40, cold: 30, shadow: -25 }, blood: SNOW,
    phases: [
      { at: 1, sp: 1.5, moves: [
        { use: 'beam', w: 3, cd: 3.2, beams: 2, len: 10, dur: 2.6, rotSpeed: .9, windup: 1, mult: 1.4, elem: 'light' },
        { use: 'rain', w: 2, cd: 3, n: 10, r: 1.1, delay: 1, spreadR: 4.5, dur: 1.8, mult: 1.3, elem: 'cold', track: true },
        { use: 'summon', w: 1, cd: 3, id: 'zealot', n: 2, max: 4 } ] },
      { at: .6, sp: 1.7, moves: [
        { use: 'chase', w: 3, cd: 3, n: 7, gap: .32, r: 1.2, mult: 1.5, elem: 'light', col: 'gold' },
        { use: 'wail', w: 2, cd: 4, mult: 1.2 },
        { use: 'beam', w: 2, cd: 3, beams: 3, len: 11, dur: 2.8, rotSpeed: 1, windup: .9, mult: 1.4, elem: 'light' } ] },
      { at: .3, sp: 1.9, moves: [
        { use: 'beam', w: 3, cd: 2.8, beams: 4, len: 11, dur: 3, rotSpeed: 1.1, windup: .8, mult: 1.4, elem: 'light' },
        { use: 'rain', w: 2, cd: 2.8, n: 16, r: 1.1, delay: .9, spreadR: 5, dur: 2, mult: 1.3, elem: 'cold', track: true },
        { use: 'chase', w: 2, cd: 2.8, n: 9, gap: .28, r: 1.2, mult: 1.5, elem: 'light', col: 'gold' }, ENRAGE ] } ] });

  // THRONE ROOM: THE EMPTY CROWN -- a crown floating over an empty cloak where a lord used to be; it still holds court
  B.nr_emptycrown = boss({ idle: 'float', spr: 'boss_emptycrown', sp: 1.7, r: .85, elem: 'shadow', res: { shadow: 45, phys: 20, light: -30 }, blood: VAMP,
    phases: [
      { at: 1, sp: 1.7, moves: [
        { use: 'orbs', w: 3, cd: 2.6, n: 4, speed: 2.6, life: 6, mult: 1.1, elem: 'shadow' },
        { use: 'ring', w: 2, cd: 2.4, n: 16, speed: 4.2, mult: .7, rings: 2, gap: .45, twist: .2, elem: 'shadow' },
        { use: 'summon', w: 1, cd: 3, id: 'spawn', n: 2, max: 4 } ] },
      { at: .6, sp: 1.9, moves: [
        { use: 'batform', w: 2, cd: 4, n: 10, elem: 'shadow' },
        { use: 'teleport', w: 2, cd: 2.4, to: 'far', then: { use: 'ring', n: 20, speed: 4.4, mult: .7, rings: 2, gap: .45, twist: .25, elem: 'shadow' } },
        { use: 'drain', w: 2, cd: 3.2, windup: .6, dur: 2.4, len: 7, mult: 1.1, heal: .003 } ] },
      { at: .3, sp: 2.1, moves: [
        { use: 'orbit', w: 3, cd: 2.4, n: 12, dur: 4.5, r0: 1.1, grow: 1.6, spin: 2.4, mult: .8, elem: 'shadow' },
        { use: 'batform', w: 2, cd: 3.6, n: 12, elem: 'shadow' },
        { use: 'orbs', w: 2, cd: 2.2, n: 6, speed: 2.8, life: 6, mult: 1.05, elem: 'shadow' }, ENRAGE ] } ] });

  // TRENCH: THE LANDSHIP -- a rhomboid tank of the old war, mud to the tracks, a gun in each sponson
  B.nr_landship = boss({ idle: 'heave', spr: 'boss_landship', sp: 1, r: 1.15, elem: 'phys', res: { phys: 45, fire: 20, cold: -25 }, blood: OLIVE,
    phases: [
      { at: 1, sp: 1, moves: [
        { use: 'lockon', w: 3, cd: 2.8, n: 1, track: 1.4, hold: .45, len: 16, mult: 2.4, elem: 'fire' },
        { use: 'volley', w: 2, cd: 2, n: 3, spread: .3, speed: 9, mult: .75, elem: 'phys', bursts: 4, gap: .2 },
        { use: 'summon', w: 1, cd: 3, id: 'rifleghost', n: 2, max: 4 } ] },
      { at: .6, sp: 1.2, moves: [
        { use: 'meteor', w: 3, cd: 2.8, n: 5, gap: .35, r: 2, mult: 2, elem: 'fire' },
        { use: 'charge', w: 2, cd: 3.2, len: 9, windup: .9, mult: 2.1 },
        { use: 'volley', w: 2, cd: 1.8, n: 4, spread: .4, speed: 9, mult: .75, elem: 'phys', bursts: 5, gap: .18 } ] },
      { at: .3, sp: 1.4, moves: [
        { use: 'lockon', w: 3, cd: 2.4, n: 3, gap: .7, track: 1.1, hold: .4, len: 16, mult: 2.3, elem: 'fire' },
        { use: 'meteor', w: 2, cd: 2.6, n: 8, gap: .25, r: 2, mult: 2, elem: 'fire' },
        { use: 'summon', w: 1, cd: 3, id: 'gascloud', n: 2, max: 4 }, ENRAGE ] } ] });

  // VINEYARD: THE WINE PRESS -- an old screw press on legs, purple to the knees, crushing everything into vintage
  B.nr_winepress = boss({ idle: 'heave', spr: 'boss_winepress', sp: 1.2, r: 1.05, elem: 'shadow', res: { shadow: 25, phys: 30, fire: -25 }, blood: WINE,
    phases: [
      { at: 1, sp: 1.2, moves: [
        { use: 'slam', w: 3, cd: 2.6, at: 'player', r: 2.2, delay: .85, mult: 2.1, elem: 'phys', shock: 1 },
        { use: 'spew', w: 2, cd: 3, windup: .85, dur: 1.5, cone: .55, len: 7, mult: 1.1, elem: 'shadow', col: 'pink' },
        { use: 'summon', w: 1, cd: 3, id: 'grapeslime', n: 4, max: 8 } ] },
      { at: .6, sp: 1.4, moves: [
        { use: 'pools', w: 3, cd: 3, n: 5, at: 'player', r: 1.4, mult: .55, dur: 5, elem: 'shadow' },
        { use: 'slam', w: 2, cd: 2.4, at: 'self', r: 3, delay: .85, mult: 2.1, elem: 'phys', shock: 2 },
        { use: 'summon', w: 1, cd: 3, id: 'satyr', n: 2, max: 4 } ] },
      { at: .3, sp: 1.6, moves: [
        { use: 'spew', w: 3, cd: 2.8, windup: .7, dur: 2.4, cone: .9, len: 8, mult: 1.1, elem: 'shadow', col: 'pink', poolEvery: 2 },
        { use: 'slam', w: 2, cd: 2.2, at: 'player', r: 2.4, delay: .8, mult: 2.1, elem: 'phys', shock: 2 },
        { use: 'summon', w: 1, cd: 3, id: 'amphoragolem', n: 1, max: 2 }, ENRAGE ] } ] });

  // LAVATORY (washroom): THE HAND DRYER -- a wall-mounted hand dryer torn off the wall, walking on its plug, blowing a gale
  B.nr_handdryer = boss({ idle: 'jitter', spr: 'boss_handdryer', sp: 1.5, r: .9, elem: 'cold', res: { cold: 30, phys: 25, fire: -20 }, blood: TILE,
    phases: [
      { at: 1, sp: 1.5, moves: [
        { use: 'gust', w: 3, cd: 3.6, dur: 2.4, str: 2.6 },
        { use: 'hose', w: 2, cd: 3, windup: .6, dur: 2, arc: 1.4, len: 6.5, mult: .55, elem: 'cold', col: 'steam' },
        { use: 'summon', w: 1, cd: 3, id: 'sprayer', n: 2, max: 4 } ] },
      { at: .6, sp: 1.7, moves: [
        { use: 'gust', w: 2, cd: 3.4, dur: 2.6, str: 2.8 },
        { use: 'bubbles', w: 2, cd: 2.6, n: 6, speed: 1.9, mult: .45, pop: 1.1, r: 1.3, elem: 'cold' },
        { use: 'hose', w: 2, cd: 2.8, windup: .55, dur: 2.4, arc: 2, len: 7, mult: .55, elem: 'cold', col: 'steam' } ] },
      { at: .3, sp: 1.9, moves: [
        { use: 'gust', w: 2, cd: 3.2, dur: 2.8, str: 3 },
        { use: 'hose', w: 3, cd: 2.6, windup: .5, dur: 2.6, arc: 2.6, len: 7.5, mult: .55, elem: 'cold', col: 'steam' },
        { use: 'summon', w: 1, cd: 3, id: 'headcustodian', n: 1, max: 2 }, ENRAGE ] } ] });

  // WILLOW (weeping): THE MOURNER -- a veiled figure whose tears never stop; where they fall, willows grow
  B.nr_mourner = boss({ idle: 'float', spr: 'boss_mourner', sp: 1.5, r: .85, elem: 'cold', res: { cold: 35, shadow: 35, fire: -25 }, blood: TEAR,
    phases: [
      { at: 1, sp: 1.5, moves: [
        { use: 'rain', w: 3, cd: 3, n: 12, r: 1.1, delay: 1, spreadR: 4.5, dur: 1.8, mult: 1.3, elem: 'cold', track: true },
        { use: 'wail', w: 2, cd: 4, mult: 1.2 },
        { use: 'summon', w: 1, cd: 3, id: 'tearwisp', n: 4, max: 8 } ] },
      { at: .6, sp: 1.7, moves: [
        { use: 'drift', w: 3, cd: 2.6, n: 4, r: 1.5, life: 6.5, speed: 1.2, mult: .35, col: 'cold', elem: 'cold' },
        { use: 'rain', w: 2, cd: 2.8, n: 14, r: 1.1, delay: .95, spreadR: 5, dur: 2, mult: 1.3, elem: 'cold', track: true },
        { use: 'summon', w: 1, cd: 3, id: 'weeper', n: 2, max: 4 } ] },
      { at: .3, sp: 1.9, moves: [
        { use: 'wail', w: 2, cd: 3.4, mult: 1.2 },
        { use: 'rain', w: 3, cd: 2.6, n: 18, r: 1.1, delay: .9, spreadR: 5, dur: 2, mult: 1.3, elem: 'cold', track: true },
        { use: 'drift', w: 2, cd: 2.4, n: 5, r: 1.5, life: 7, speed: 1.3, mult: .35, col: 'cold', elem: 'cold' }, ENRAGE ] } ] });

  // SIEGE (wintersiege): THE IRON GENERAL -- an armoured general frozen into his armour, a standard on his back, shouting the line forward
  B.nr_irongeneral = boss({ idle: 'breathe', spr: 'boss_irongeneral', sp: 1.4, r: .9, elem: 'phys', res: { phys: 40, cold: 30, fire: -20 }, blood: IRON,
    phases: [
      { at: 1, sp: 1.4, moves: [
        { use: 'wall', w: 3, cd: 3.4, gapW: 2.6, speed: 3.6, mult: 1.5, elem: 'phys', dir: 'aim' },
        { use: 'volley', w: 2, cd: 2, n: 7, spread: .7, speed: 8, mult: .7, elem: 'phys', bursts: 2, gap: .35 },
        { use: 'summon', w: 1, cd: 3, id: 'wintersoldier', n: 3, max: 6 } ] },
      { at: .6, sp: 1.6, moves: [
        { use: 'meteor', w: 3, cd: 2.8, n: 4, gap: .35, r: 2, mult: 2, elem: 'fire' },
        { use: 'charge', w: 2, cd: 3, len: 10, windup: .8, mult: 1.9 },
        { use: 'summon', w: 1, cd: 3, id: 'siegebowman', n: 3, max: 6 } ] },
      { at: .3, sp: 1.8, moves: [
        { use: 'wall', w: 3, cd: 3, gapW: 2.4, speed: 3.8, mult: 1.5, elem: 'phys', dir: 'aim' },
        { use: 'meteor', w: 2, cd: 2.6, n: 7, gap: .25, r: 2, mult: 2, elem: 'fire' },
        { use: 'summon', w: 1, cd: 3, id: 'siegeogre', n: 1, max: 2 }, ENRAGE ] } ] });

  // GYM (wolfden): THE PERSONAL TRAINER -- a wolf in a headband and a whistle, a dumbbell in each paw. ONE MORE REP.
  B.nr_trainer = boss({ idle: 'jitter', spr: 'boss_trainer', sp: 2.2, r: .9, elem: 'phys', res: { phys: 30, fire: 15, cold: -20 }, blood: SWEAT,
    phases: [
      { at: 1, sp: 2.2, moves: [
        { use: 'pounce', w: 3, cd: 2.8, n: 4, r: 1.7, mult: 1.6 },
        { use: 'boomerang', w: 2, cd: 2.6, n: 2, spread: .5, len: 7, speed: 9, mult: 1.4, col: 'iron' },
        { use: 'summon', w: 1, cd: 3, id: 'proteinbro', n: 2, max: 4 } ] },
      { at: .6, sp: 2.4, moves: [
        { use: 'pounce', w: 3, cd: 2.6, n: 6, r: 1.7, mult: 1.5 },
        { use: 'slam', w: 2, cd: 2.4, at: 'self', r: 3, delay: .85, mult: 2.1, elem: 'phys', shock: 2 },
        { use: 'charge', w: 2, cd: 3, len: 10, windup: .75, mult: 2 } ] },
      { at: .3, sp: 2.6, moves: [
        { use: 'pounce', w: 3, cd: 2.4, n: 8, r: 1.7, mult: 1.5 },
        { use: 'boomerang', w: 2, cd: 2.4, n: 4, spread: .7, len: 7.5, speed: 10, mult: 1.3, col: 'iron' },
        { use: 'summon', w: 1, cd: 3, id: 'spotter', n: 2, max: 4 }, ENRAGE ] } ] });

  // CHRISTMAS VILLAGE (xmas): KRAMPUS -- the other one: horns, chains, a birch switch, a sack that moves on its own
  B.nr_krampus = boss({ idle: 'jitter', spr: 'boss_krampus', sp: 2, r: .95, elem: 'shadow', res: { shadow: 35, cold: 30, fire: -25 }, blood: FURK,
    phases: [
      { at: 1, sp: 2, moves: [
        { use: 'chase', w: 3, cd: 3, n: 6, gap: .34, r: 1.1, mult: 1.4, elem: 'shadow' },
        { use: 'toss', w: 2, cd: 2.6, obj: 'barrel', n: 4, r: 1.3, mult: 1.3, elem: 'cold', col: 'blood' },
        { use: 'summon', w: 1, cd: 3, id: 'elf', n: 3, max: 6 } ] },
      { at: .6, sp: 2.2, moves: [
        { use: 'anchor', w: 3, cd: 2.6, n: 2, gap: .55, len: 10, mult: 1.8, col: 'iron' },
        { use: 'whirl', w: 2, cd: 3.4, dur: 2.4 },
        { use: 'summon', w: 1, cd: 3, id: 'nutcracker', n: 2, max: 4 } ] },
      { at: .3, sp: 2.4, moves: [
        { use: 'anchor', w: 3, cd: 2.4, n: 3, gap: .5, len: 10, mult: 1.8, col: 'iron' },
        { use: 'chase', w: 2, cd: 2.8, n: 9, gap: .28, r: 1.2, mult: 1.5, elem: 'shadow' },
        { use: 'laugh', w: 1, cd: 4, dur: 1, snd: 'laugh' }, ENRAGE ] } ] });

  // ZIGGURAT: THE SUN DISK -- a golden disc with a stern carved face on a body of stairs; at noon only its shadow is safe
  B.nr_sundisk = boss({ idle: 'float', spr: 'boss_sundisk', sp: 1.3, r: 1, elem: 'fire', res: { fire: 45, light: 30, shadow: -30 }, blood: SUN, light: ['#ffd060', 70, .55],
    phases: [
      { at: 1, sp: 1.3, moves: [
        { use: 'sundial', w: 3, cd: 3.4, windup: 1.2, dur: 5, r: 7, wedge: 1.1, spin: .65, mult: .5 },
        { use: 'meteor', w: 2, cd: 3, n: 3, gap: .4, r: 2, mult: 2, elem: 'fire', col: 'gold' },
        { use: 'summon', w: 1, cd: 3, id: 'sunpriest', n: 2, max: 4 } ] },
      { at: .6, sp: 1.5, moves: [
        { use: 'sundial', w: 3, cd: 3.2, windup: 1.1, dur: 5.5, r: 7.5, wedge: 1, spin: .8, mult: .5 },
        { use: 'beam', w: 2, cd: 3.2, beams: 2, len: 10, dur: 2.6, rotSpeed: .9, windup: 1, mult: 1.4, elem: 'fire' },
        { use: 'summon', w: 1, cd: 3, id: 'stonelion', n: 1, max: 2 } ] },
      { at: .3, sp: 1.7, moves: [
        { use: 'sundial', w: 3, cd: 3, windup: 1, dur: 6, r: 8, wedge: .9, spin: .95, mult: .5 },
        { use: 'ring', w: 2, cd: 2.4, n: 20, speed: 4.4, mult: .7, rings: 3, gap: .35, twist: .2, elem: 'fire' },
        { use: 'meteor', w: 2, cd: 3, n: 5, gap: .3, r: 2, mult: 2, elem: 'fire', col: 'gold' }, ENRAGE ] } ] });

  // ALPHABET RUINS: THE LOST LETTER -- a dead-letter envelope the size of a door, stamped and re-stamped, flapping on wings of postage
  B.nr_lostletter = boss({ idle: 'float', spr: 'boss_lostletter', sp: 1.8, r: .85, elem: 'phys', res: { phys: 20, cold: 20, fire: -35 }, blood: INKY,
    phases: [
      { at: 1, sp: 1.8, moves: [
        { use: 'toss', w: 3, cd: 2.6, obj: 'letter', n: 4, r: 1.3, mult: 1.3, elem: 'phys' },
        { use: 'pages', w: 2, cd: 2.4, n: 5, speed: 2.6, life: 6, mult: .9 },
        { use: 'summon', w: 1, cd: 3, id: 'harpy', n: 3, max: 6 } ] },
      { at: .6, sp: 2, moves: [
        { use: 'typewriter', w: 3, cd: 3.2, rows: 3, cols: 10, mult: 1.5, elem: 'phys', col: 'gold' },
        { use: 'toss', w: 2, cd: 2.4, obj: 'letter', n: 6, r: 1.3, mult: 1.2, elem: 'phys' },
        { use: 'gust', w: 1, cd: 4, dur: 2, str: 2.2 } ] },
      { at: .3, sp: 2.2, moves: [
        { use: 'typewriter', w: 3, cd: 3, rows: 4, cols: 11, mult: 1.5, elem: 'phys', col: 'gold' },
        { use: 'pages', w: 2, cd: 2.2, n: 8, speed: 2.8, life: 6, mult: .9 },
        { use: 'toss', w: 2, cd: 2.4, obj: 'letter', n: 8, r: 1.3, mult: 1.2, elem: 'phys' }, ENRAGE ] } ] });
})();
