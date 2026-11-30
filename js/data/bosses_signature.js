// Lanternwitch — MAP-ONLY signature areas: their own monsters and rulers. Ids + numbers only (text: js/text/en_maps.js).
// The Mahjong Parlour (js/data/maps.js SIGNATURES 'mahjong') is ruled by one of the YAKUMAN, the limit hands, each a boss of its own:
//   Daisangen (Big Three Dragons) - three phases, one per dragon tile: red Chun (fire), green Hatsu (cold), white Haku (light)
//   Suushii (Big Four Winds)      - the four winds: four rotating beams, gusts, four-armed spirals, walls of wind from the compass
//   Kokushi Musou (Thirteen Orphans) - a lone warrior: dashing cuts, rings and swarms of THIRTEEN, summons the orphan tiles
// Map rulers are normalised (js/maps.js onSpawn): hp/dmg here are 1, the map sets the real numbers. More yakuman: add a boss here,
// its sprite in js/art/sprites_signature.js, its name in en_maps.js, and its id to the signature's `bosses`.
(function () {
  const LW = window.LW;
  LW.ENEMIES = LW.ENEMIES || {}; LW.BOSSES = LW.BOSSES || {};
  const E = LW.ENEMIES, B = LW.BOSSES;
  const IVORY = ['#fffcf0', '#c8bc9c', '#1e7040'], RED = ['#ffd0c0', '#ff3a30', '#5a0808'];
  const GFX = (c, size, kind) => ({ c, size: size || 3, kind: kind || 'orb' });

  // ---------------------------------------------------------------- the Mahjong Parlour's monsters
  E.mj_tile = { act: 8, spr: 'mj_tile', ai: 'swarm', hp: .45, dmg: 1.05, sp: 3.3, r: .26, elem: 'phys', atk: { range: .55, cd: .7 }, xp: .5, loot: .4, aggro: 10, blood: IVORY };
  E.mj_dice = { act: 8, spr: 'mj_dice', ai: 'exploder', hp: .6, dmg: 1, sp: 3, r: .26, elem: 'fire', atk: { fuse: .6, r: 1.8, mult: 2 }, xp: .6, loot: .5, aggro: 10, blood: RED };
  E.mj_stick = { act: 8, spr: 'mj_stick', ai: 'ranged', hp: .8, dmg: .95, sp: 2.1, r: .28, elem: 'light', fly: 7, atk: { range: 7, keep: 4.5, cd: 2.2, speed: 7, count: 1, spread: 0, mult: .9, gfx: GFX(RED, 2, 'bolt') }, xp: .9, loot: .8, aggro: 9.5, light: ['#ff4040', 20, .35], blood: IVORY };

  // ---------------------------------------------------------------- YAKUMAN
  B.yk_daisangen = { act: 8, boss: true, idle: 'float', spr: 'boss_daisangen', hp: 1, dmg: 1, sp: 2, r: .7, elem: 'fire', res: { fire: 20, cold: 20, light: 20 },
    phases: [
      { at: 1, sp: 2, moves: [   // CHUN, the red dragon: fire
        { use: 'volley', w: 3, cd: 2.2, n: 5, spread: .5, speed: 6.5, mult: .8, elem: 'fire' },
        { use: 'slam', w: 2, cd: 2.6, at: 'player', r: 2, delay: .9, mult: 2, elem: 'fire', shock: 1 },
        { use: 'spiral', w: 2, cd: 3, arms: 3, rate: 6, speed: 4.5, dur: 2.4, mult: .6, elem: 'fire' } ] },
      { at: .66, say: 'boss.yk_daisangen.p2', sp: 2.2, moves: [   // HATSU, the green dragon: cold jade
        { use: 'rain', w: 3, cd: 2.6, n: 8, r: 1.3, delay: 1, spreadR: 4, dur: 1.6, mult: 1.5, elem: 'cold' },
        { use: 'wall', w: 2, cd: 3, gapW: 2.5, speed: 4, mult: 1.6, elem: 'cold', dir: 'aim' },
        { use: 'volley', w: 2, cd: 2, n: 7, spread: .7, speed: 6.5, mult: .8, elem: 'cold', bursts: 2 },
        { use: 'summon', w: 1, cd: 2.5, id: 'mj_dice', n: 3, max: 6 } ] },
      { at: .33, say: 'boss.yk_daisangen.p3', sp: 2.4, moves: [   // HAKU, the white dragon: light, then all three together
        { use: 'beam', w: 3, cd: 3.2, beams: 3, len: 9, dur: 3, rotSpeed: .9, windup: 1, mult: 1.6, elem: 'light' },
        { use: 'nova', w: 2, cd: 2.8, n: 3, speed: 4, width: .7, mult: 1.4, gaps: 3, elem: 'light' },
        { use: 'ring', w: 2, cd: 2.4, n: 24, speed: 4, mult: .7, rings: 3, gap: .5, twist: .2, elem: 'fire' },
        { use: 'enrage', w: 0, once: true, sp: 1.15, cdMult: .9 } ] } ] };

  B.yk_suushii = { act: 8, boss: true, idle: 'sway', spr: 'boss_suushii', hp: 1, dmg: 1, sp: 2.3, r: .7, elem: 'cold', res: { cold: 35, light: 15 },
    phases: [
      { at: 1, sp: 2.3, moves: [   // the four winds blow
        { use: 'beam', w: 3, cd: 3.2, beams: 4, len: 8, dur: 2.6, rotSpeed: .8, windup: 1.1, mult: 1.5, elem: 'cold' },
        { use: 'gust', w: 2, cd: 2.6, dur: 2, str: 2.2 },
        { use: 'volley', w: 2, cd: 2, n: 4, spread: .4, speed: 6, mult: .75, elem: 'cold', bursts: 2 } ] },
      { at: .6, say: 'boss.yk_suushii.p2', sp: 2.6, moves: [   // the compass turns: walls of wind from every side
        { use: 'spiral', w: 3, cd: 3, arms: 4, rate: 8, speed: 4.2, dur: 3, mult: .55, elem: 'cold' },
        { use: 'wall', w: 2, cd: 2.8, gapW: 2.4, speed: 4.2, mult: 1.6, elem: 'cold', dir: 'x' },
        { use: 'wall', w: 2, cd: 2.8, gapW: 2.4, speed: 4.2, mult: 1.6, elem: 'cold', dir: 'y' },
        { use: 'nova', w: 2, cd: 2.6, n: 2, speed: 4, width: .7, mult: 1.3, gaps: 4, elem: 'light' },
        { use: 'pull', w: 1, cd: 2.4, dur: 1.6, str: 2 } ] },
      { at: .3, say: 'boss.yk_suushii.p3', sp: 2.8, moves: [   // the eye of the storm
        { use: 'teleport', w: 3, cd: 1.6, to: 'center', then: { use: 'ring', n: 16, speed: 4.2, mult: .7, rings: 4, gap: .45, twist: .39, elem: 'cold' } },
        { use: 'beam', w: 2, cd: 3, beams: 4, len: 9, dur: 3, rotSpeed: 1.1, windup: .9, mult: 1.6, elem: 'light' },
        { use: 'gust', w: 1, cd: 2.2, dur: 2.2, str: 2.6 },
        { use: 'enrage', w: 0, once: true, sp: 1.15, cdMult: .88 } ] } ] };

  B.yk_kokushi = { act: 8, boss: true, idle: 'breathe', spr: 'boss_kokushi', hp: 1, dmg: 1, sp: 2.6, r: .6, elem: 'shadow', res: { shadow: 30, phys: 15 },
    phases: [
      { at: 1, sp: 2.6, moves: [   // the lone warrior: cuts, and the thirteen
        { use: 'flurry', w: 3, cd: 2.6, n: 3, windup: .55, speed: 14, len: 5.5, mult: 1.4 },
        { use: 'ring', w: 2, cd: 2.2, n: 13, speed: 4.5, mult: .8, rings: 2, gap: .5, elem: 'shadow' },
        { use: 'checker', w: 2, cd: 2.8, size: 3, cell: 1.7, gap: 1.05, delay: 1, mult: 1.5, elem: 'shadow' } ] },
      { at: .6, say: 'boss.yk_kokushi.p2', sp: 2.8, moves: [   // the orphans gather
        { use: 'orbs', w: 2, cd: 3, n: 13, speed: 2.2, life: 6, mult: .8, elem: 'shadow' },
        { use: 'summon', w: 1, cd: 2.5, id: 'mj_tile', n: 4, max: 8 },
        { use: 'teleport', w: 2, cd: 2.2, to: 'near', then: { use: 'slam', at: 'self', r: 2.2, delay: .75, mult: 2, elem: 'phys' } },
        { use: 'flurry', w: 2, cd: 2.4, n: 4, windup: .5, speed: 15, len: 5.5, mult: 1.4 } ] },
      { at: .3, say: 'boss.yk_kokushi.p3', sp: 3, moves: [   // thirteen-sided wait
        { use: 'ring', w: 3, cd: 2.2, n: 13, speed: 4.4, mult: .75, rings: 4, gap: .4, twist: .24, elem: 'shadow' },
        { use: 'rain', w: 2, cd: 2.6, n: 13, r: 1.2, delay: 1, spreadR: 5, dur: 2, mult: 1.4, elem: 'shadow' },
        { use: 'flurry', w: 2, cd: 2.2, n: 4, windup: .45, speed: 16, len: 6, mult: 1.4 },
        { use: 'enrage', w: 0, once: true, sp: 1.15, cdMult: .88 } ] } ] };
})();
