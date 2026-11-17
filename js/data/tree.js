'use strict';
// ============================================================ LW.TREE — the passive constellation.
// LW.TREE = { start:'start', nodes:{ id:{ x, y, kind:'start'|'small'|'notable'|'keystone', wing, stats:{...}, links:[ids] } } }
// Coordinates are screen px relative to the tree centre (fits 480x270 at 1x: x -225..225, y -118..118, >= 9 px apart).
// Draw small r=3, notable r=5, keystone r=7. Links are symmetric. `wing` (fire|light|cold|hearth|shadow|lantern|hub) is for colouring.
//
// Six wings radiate from the start; every wing has the same skeleton (slot names are the id suffix, e.g. fi_NA):
//
//   start - t1 - t2 -+- a1 - a2 - a3 - NA - a4 -+- NC - e1 - K1      a-arm: the element's damage line (NA notable)
//                    |        |         |       |                    b-arm: the wing's second theme (NB notable)
//                    |        m         s1-s2-SE|                    m: a life node joining both arms
//                    +- b1 - b2 - b3 - NB - b4 -+                    NC: wing capstone notable, K1: tip keystone
//                                                                    s1-s2-SE: side spur (notable or 2nd keystone)
//   Neighbouring wings are joined by a bridge node:  <wing i>_b2 - br_<i>_<j> - <wing j>_a2
//   Ring order: fire - light - cold - hearth - shadow - lantern - (fire).
//
// Budget: small = 10% inc of one damage kind (8% generic) / 4-5% life / ~6% utility; notable ~2.5 smalls + twist;
// keystones: more* <= 35% and ks_* flags with real drawbacks. Verified by tools/check_build.js.
(function () {
  // slot -> [u (outward px), v (lateral px), kind]
  const SLOT = {
    t1: [16, 0], t2: [30, 0],
    a1: [43, -11], a2: [56, -18], a3: [70, -21], NA: [84, -20, 'notable'], a4: [96, -12],
    b1: [43, 11], b2: [56, 18], b3: [70, 21], NB: [84, 20, 'notable'], b4: [96, 12],
    m: [64, 0], NC: [108, 0, 'notable'], e1: [123, 0], K1: [138, 0, 'keystone'],
    s1: [92, -34], s2: [104, -42], SE: [117, -48, 'notable'],
  };
  const EDGES = [['t1', 't2'], ['t2', 'a1'], ['a1', 'a2'], ['a2', 'a3'], ['a3', 'NA'], ['NA', 'a4'], ['a4', 'NC'],
    ['t2', 'b1'], ['b1', 'b2'], ['b2', 'b3'], ['b3', 'NB'], ['NB', 'b4'], ['b4', 'NC'], ['a2', 'm'], ['m', 'b2'],
    ['NC', 'e1'], ['e1', 'K1'], ['NA', 's1'], ['s1', 's2'], ['s2', 'SE']];
  const SX = 1.6, SY = 0.95;   // the plane is wider than tall

  // wing: [prefix, name, angle deg (screen, y down), SE kind, {slot: stats}]
  const WINGS = [
    ['fi', 'fire', 240, 'notable', {
      t1: { incFire: 10 }, t2: { incFire: 10 },
      a1: { incFire: 10 }, a2: { igniteChance: 8 }, a3: { incFire: 10 }, NA: { incFire: 16, incDot: 16, igniteChance: 10 }, a4: { incFire: 10 },
      b1: { incArea: 10 }, b2: { area: 6 }, b3: { incArea: 10 }, NB: { incArea: 20, area: 12 }, b4: { incArea: 10 },
      m: { incLife: 4 }, NC: { incFire: 26, castSpeed: 4 }, e1: { incFire: 10 }, K1: { ks_pyre: 1, moreFire: 20, resCold: -30 },
      s1: { incSecondary: 10 }, s2: { incFire: 10 }, SE: { incSecondary: 20, incFire: 10, lessCost: 8 } }],
    ['li', 'light', 300, 'keystone', {
      t1: { incLight: 10 }, t2: { castSpeed: 4 },
      a1: { incLight: 10 }, a2: { critChance: 2 }, a3: { incLight: 10 }, NA: { incLight: 16, critChance: 4, critMulti: 15 }, a4: { critMulti: 12 },
      b1: { incProj: 10 }, b2: { projSpeed: 8 }, b3: { incProj: 10 }, NB: { incProj: 18, chain: 1 }, b4: { incProj: 10 },
      m: { incLife: 4 }, NC: { incLight: 24, castSpeed: 6, shockChance: 10 }, e1: { incLight: 10 }, K1: { ks_stillness: 1, critChance: 3 },
      s1: { incLight: 10 }, s2: { critChance: 2 }, SE: { critMulti: 60, critChance: 5, moreLife: -15 } }],
    ['co', 'cold', 0, 'keystone', {
      t1: { incCold: 10 }, t2: { incCold: 10 },
      a1: { incCold: 10 }, a2: { chillEffect: 8 }, a3: { incCold: 10 }, NA: { incCold: 16, chillEffect: 15, freezeChance: 5 }, a4: { incCold: 10 },
      b1: { ward: 15 }, b2: { incWard: 10 }, b3: { resCold: 10 }, NB: { ward: 30, incWard: 20, resAll: 5 }, b4: { incMana: 8 },
      m: { incLife: 4 }, NC: { incCold: 26, duration: 10, freezeChance: 4 }, e1: { incCold: 10 }, K1: { ks_shatter: 1, moreCold: 15, resFire: -30 },
      s1: { incMana: 8 }, s2: { incManaRegen: 10 }, SE: { ks_manaShield: 1, moreMana: 25, moreLife: -10 } }],
    ['he', 'hearth', 60, 'keystone', {
      t1: { incLife: 5 }, t2: { incLife: 5 },
      a1: { incLife: 5 }, a2: { lifeRegenPct: 0.4 }, a3: { incLife: 5 }, NA: { incLife: 12, lifeRegenPct: 0.6 }, a4: { incLife: 5 },
      b1: { incArmour: 12 }, b2: { resAll: 4 }, b3: { incArmour: 12 }, NB: { incArmour: 25, resAll: 8, thorns: 20 }, b4: { flaskHeal: 10 },
      m: { incLife: 5 }, NC: { incLife: 12, resAll: 6, resCap: 2 }, e1: { incLife: 5 }, K1: { ks_lastLight: 1, incHealing: -35 },
      s1: { flaskHeal: 10 }, s2: { incHealing: 8 }, SE: { moreLife: 18, moreArmour: 30, moreDamage: -15 } }],
    ['sh', 'shadow', 120, 'keystone', {
      t1: { incShadow: 10 }, t2: { incShadow: 10 },
      a1: { incDot: 10 }, a2: { incShadow: 10 }, a3: { duration: 8 }, NA: { incDot: 20, incShadow: 10, duration: 10 }, a4: { incDot: 10 },
      b1: { leech: 0.4 }, b2: { incShadow: 10 }, b3: { lifeOnKill: 6 }, NB: { leech: 1, incShadow: 16, incHealing: 10 }, b4: { incShadow: 10 },
      m: { incLife: 4 }, NC: { incShadow: 26, area: 8 }, e1: { incShadow: 10 }, K1: { ks_bloodMagic: 1, moreShadow: 20, leech: 0.5 },
      s1: { incDot: 10 }, s2: { incDamage: 8 }, SE: { ks_noCrit: 1, moreDamage: 25 } }],
    ['la', 'lantern', 180, 'keystone', {
      t1: { incMinion: 10 }, t2: { lessCost: 5 },
      a1: { incMinion: 10 }, a2: { incMinion: 10 }, a3: { incMinion: 10 }, NA: { incMinion: 20, minionCount: 1 }, a4: { incMinion: 10 },
      b1: { duration: 8 }, b2: { lessCost: 5 }, b3: { incSecondary: 10 }, NB: { duration: 15, lessCost: 8, incSecondary: 12 }, b4: { incSecondary: 10 },
      m: { incLife: 4 }, NC: { incMinion: 26, minionCount: 1 }, e1: { incMinion: 10 }, K1: { moreMinion: 25, minionCount: 1, moreSelf: -35 },
      s1: { lessCost: 6 }, s2: { lessCost: 5 }, SE: { ks_echo: 1, lessCost: -10 } }],
  ];
  // bridges between neighbouring wings (wing i b2 <-> wing i+1 a2)
  const BRIDGE = [{ incDamage: 8 }, { incDamage: 8 }, { incLife: 4 }, { incLife: 4 }, { incDamage: 8 }, { incDamage: 8 }];

  const nodes = { start: { x: 0, y: 0, kind: 'start', wing: 'hub', stats: {}, links: [] } };
  const link = (a, b) => { nodes[a].links.push(b); nodes[b].links.push(a); };
  const place = (ang, u, v) => { const c = Math.cos(ang), s = Math.sin(ang); return [Math.round((u * c - v * s) * SX), Math.round((u * s + v * c) * SY)]; };
  WINGS.forEach(([pre, wing, deg, seKind, st]) => {
    const ang = deg * Math.PI / 180;
    for (const slot in SLOT) { const [u, v, k] = SLOT[slot], [x, y] = place(ang, u, v);
      nodes[pre + '_' + slot] = { x, y, kind: slot === 'SE' ? seKind : (k || 'small'), wing, stats: st[slot], links: [] }; }
    for (const [a, b] of EDGES) link(pre + '_' + a, pre + '_' + b);
    link('start', pre + '_t1');
  });
  WINGS.forEach(([pre, , deg], i) => {
    const nx = WINGS[(i + 1) % WINGS.length], ang = (deg + 30) * Math.PI / 180, [x, y] = place(ang, 62, 0), id = 'br_' + pre + '_' + nx[0];
    nodes[id] = { x, y, kind: 'small', wing: 'hub', stats: BRIDGE[i], links: [] };
    link(pre + '_b2', id); link(id, nx[0] + '_a2');
  });
  LW.TREE = { start: 'start', nodes };
})();
