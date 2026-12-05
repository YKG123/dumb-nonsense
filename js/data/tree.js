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
//                    |        m         s1-s2-SE|                    m: a hybrid node joining both arms
//                    +- b1 - b2 - b3 - NB - b4 -+                    NC: wing capstone notable, K1: tip keystone
//                                                                    s1-s2-SE: side spur (notable or 2nd keystone)
//   Neighbouring wings are joined by a bridge node:  <wing i>_b2 - br_<i>_<j> - <wing j>_a2
//   Ring order: fire - light - cold - hearth - shadow - lantern - (fire).
//
// Budget (v2, 2026-11-19: tree doubled, power spread out): every small 'travel' node is worth about half what it used to
// (5% inc of one damage kind / 2-3% life / ~3% utility; SMALL_SCALE below halves the hand-written inner values), so
// notables, keystones and the new mechanic nodes carry the power and ~112 points buy roughly a quarter of the tree.
// NO LIFE ON THE TREE: no incLife / flat life on any node (tools/check_build.js errors). Defence is a real choice between
// armour + regen (hearth), ward (cold), leech (shadow), mana shield... The only life is moreLife on keystones with costs (he_SE, sh_K1).
// keystones: more* <= 35% (except trade keystones listed in check_build BIG_MORE: Short Fuse) and ks_* flags with real drawbacks. Mechanic notables (ks_* flags with no drawback) are
// implemented in js/treefx.js. Verified by tools/check_build.js.
//
// v2 outer domain (u 160-280, beyond each wing's grand notable GM):
//   OA - p1 - p2 - [W wheel w0-w5 round notable WN] - x1 - S wheel           W/E: a wheel per side (WN stat notable, EN
//   GM - g1 - g2 - [S wheel r0-r5 round mechanic notable SN] - k1 - AK       defensive or mechanic notable)
//   OB - q1 - q2 - [E wheel u0-u5 round notable EN] - y1 - S wheel           AK: the wing's apex keystone
//   Between neighbouring wings, a hybrid wheel (5 smalls round a hybrid mechanic notable) joins wing i's E wheel to wing i+1's W wheel.
(function () {
  // slot -> [u (outward px), v (lateral px), kind]
  const SLOT = {
    t1: [16, 0], t2: [30, 0],
    a1: [43, -11], a2: [56, -18], a3: [70, -21], NA: [84, -20, 'notable'], a4: [96, -12],
    b1: [43, 11], b2: [56, 18], b3: [70, 21], NB: [84, 20, 'notable'], b4: [96, 12],
    m: [64, 0], NC: [108, 0, 'notable'], e1: [123, 0], K1: [138, 0, 'keystone'],
    s1: [92, -34], s2: [104, -42], SE: [117, -48, 'notable'],
    // ---- outer ring (added for the level-100 cap): a mirrored c-spur off NB, an outer arc on each side, a grand notable at the rim
    c1: [92, 34], c2: [104, 42], NX: [117, 48, 'notable'],
    o1: [118, -62], o2: [132, -61], OA: [146, -54, 'notable'], o5: [158, -36], o7: [168, -17],
    o3: [118, 62], o4: [132, 61], OB: [146, 54, 'notable'], o6: [158, 36], o8: [168, 17], GM: [176, 0, 'notable'],
  };
  const EDGES = [['t1', 't2'], ['t2', 'a1'], ['a1', 'a2'], ['a2', 'a3'], ['a3', 'NA'], ['NA', 'a4'], ['a4', 'NC'],
    ['t2', 'b1'], ['b1', 'b2'], ['b2', 'b3'], ['b3', 'NB'], ['NB', 'b4'], ['b4', 'NC'], ['a2', 'm'], ['m', 'b2'],
    ['NC', 'e1'], ['e1', 'K1'], ['NA', 's1'], ['s1', 's2'], ['s2', 'SE'],
    ['NB', 'c1'], ['c1', 'c2'], ['c2', 'NX'], ['s2', 'o1'], ['o1', 'o2'], ['o2', 'OA'], ['c2', 'o3'], ['o3', 'o4'], ['o4', 'OB'],
    ['OA', 'o5'], ['o5', 'o7'], ['o7', 'GM'], ['OB', 'o6'], ['o6', 'o8'], ['o8', 'GM']];
  // ---- v2 outer domain: three wheels per wing (ring nodes r0..r5 round a centre notable, ring index 0 faces inward)
  const wheel = (pre, cu, cv, R, sg) => { for (let k = 0; k < 6; k++) { const a = (180 + 60 * k) * Math.PI / 180; SLOT[pre + k] = [cu + R * Math.cos(a), cv + sg * R * Math.sin(a)]; } };   // sg -1 mirrors (E wheel)
  Object.assign(SLOT, { p1: [166, -62], p2: [184, -64], WN: [215, -62, 'notable'], x1: [218, -32],
    q1: [166, 62], q2: [184, 64], EN: [215, 62, 'notable'], y1: [218, 32],
    g1: [190, 0], g2: [204, 0], SN: [234, 0, 'notable'], k1: [264, 0], AK: [279, 0, 'keystone'] });
  wheel('w', 215, -62, 15, 1); wheel('u', 215, 62, 15, -1); wheel('r', 234, 0, 16, 1);   // (s*/e* are taken by the inner spurs)
  const ring = p => [0, 1, 2, 3, 4, 5].map(k => [p + k, p + ((k + 1) % 6)]);
  EDGES.push(['OA', 'p1'], ['p1', 'p2'], ['p2', 'w0'], ...ring('w'), ['w3', 'WN'], ['w2', 'WN'],
    ['OB', 'q1'], ['q1', 'q2'], ['q2', 'u0'], ...ring('u'), ['u3', 'EN'], ['u2', 'EN'],
    ['GM', 'g1'], ['g1', 'g2'], ['g2', 'r0'], ...ring('r'), ['r2', 'SN'], ['r4', 'SN'], ['r3', 'k1'], ['k1', 'AK'],
    ['w4', 'x1'], ['x1', 'r1'], ['u4', 'y1'], ['y1', 'r5']);
  const SX = 1.6, SY = 0.95;   // the plane is wider than tall

  // wing: [prefix, name, angle deg (screen, y down), SE kind, {slot: stats}]
  const WINGS = [
    ['fi', 'fire', 240, 'notable', {
      t1: { incFire: 10 }, t2: { incFire: 10 },
      a1: { incFire: 10 }, a2: { igniteChance: 8 }, a3: { incFire: 10 }, NA: { incFire: 16, incDot: 16, igniteChance: 10 }, a4: { incFire: 10 },
      b1: { incArea: 10 }, b2: { area: 6 }, b3: { incArea: 10 }, NB: { incArea: 20, area: 12 }, b4: { incArea: 10 },
      m: { incFire: 5, incArea: 5 }, NC: { incFire: 26, castSpeed: 4 }, e1: { incFire: 10 }, K1: { ks_pyre: 1, moreFire: 20, resCold: -30 },
      s1: { incSecondary: 10 }, s2: { incFire: 10 }, SE: { incSecondary: 20, incFire: 10, lessCost: 8 } }],
    ['li', 'light', 300, 'keystone', {
      t1: { incLight: 10 }, t2: { castSpeed: 4 },
      a1: { incLight: 10 }, a2: { critChance: 2 }, a3: { incLight: 10 }, NA: { incLight: 16, critChance: 4, critMulti: 15 }, a4: { critMulti: 12 },
      b1: { incProj: 10 }, b2: { projSpeed: 8 }, b3: { incProj: 10 }, NB: { incProj: 18, chain: 1 }, b4: { incProj: 10 },
      m: { incLight: 5, incProj: 5 }, NC: { incLight: 24, castSpeed: 6, shockChance: 10 }, e1: { incLight: 10 }, K1: { ks_stillness: 1, critChance: 3 },
      s1: { incLight: 10 }, s2: { critChance: 2 }, SE: { critMulti: 60, critChance: 5, moreLife: -15 } }],
    ['co', 'cold', 0, 'keystone', {
      t1: { incCold: 10 }, t2: { incCold: 10 },
      a1: { incCold: 10 }, a2: { chillEffect: 8 }, a3: { incCold: 10 }, NA: { incCold: 16, chillEffect: 15, freezeChance: 5 }, a4: { incCold: 10 },
      b1: { ward: 15 }, b2: { incWard: 10 }, b3: { resCold: 10, chillSelf: 10 }, NB: { ward: 30, incWard: 20, resAll: 5 }, b4: { incMana: 8 },
      m: { incCold: 5, incWard: 6 }, NC: { incCold: 26, duration: 10, freezeChance: 4 }, e1: { incCold: 10 }, K1: { ks_shatter: 1, moreCold: 15, resFire: -30 },
      s1: { incMana: 8 }, s2: { incManaRegen: 10 }, SE: { ks_manaShield: 1, moreMana: 25, moreLife: -10 } }],
    ['he', 'hearth', 60, 'keystone', {
      t1: { lifeRegenPct: 0.4 }, t2: { incArmour: 12 },
      a1: { lifeRegenPct: 0.4 }, a2: { incHealing: 8 }, a3: { lifeRegenPct: 0.4 }, NA: { lifeRegenPct: 1.2, incHealing: 12 }, a4: { lifeRegenPct: 0.4 },
      b1: { incArmour: 12 }, b2: { resAll: 4 }, b3: { incArmour: 12 }, NB: { incArmour: 25, resAll: 8, thorns: 20 }, b4: { flaskHeal: 10 },
      m: { incArmour: 12 }, NC: { resAll: 10, resCap: 2, avoidFreeze: 15, lifeRegenPct: 0.4 }, e1: { resAll: 4 }, K1: { ks_lastLight: 1, incHealing: -35 },
      s1: { flaskHeal: 10 }, s2: { incHealing: 8 }, SE: { moreLife: 18, moreArmour: 30, moreDamage: -15 } }],
    ['sh', 'shadow', 120, 'keystone', {
      t1: { incShadow: 10 }, t2: { incShadow: 10 },
      a1: { incDot: 10 }, a2: { incShadow: 10 }, a3: { duration: 8 }, NA: { incDot: 20, incShadow: 10, duration: 10 }, a4: { incDot: 10 },
      b1: { leech: 0.4 }, b2: { incShadow: 10 }, b3: { lifeOnKill: 6 }, NB: { leech: 1, incShadow: 16, incHealing: 10 }, b4: { incShadow: 10 },
      m: { incShadow: 5, leech: .2 }, NC: { incShadow: 26, area: 8 }, e1: { incShadow: 10 }, K1: { ks_bloodMagic: 1, moreLife: 25, moreShadow: 15, leech: 0.5 },
      s1: { incDot: 10 }, s2: { incDamage: 8 }, SE: { ks_noCrit: 1, moreDamage: 25 } }],
    ['la', 'lantern', 180, 'keystone', {
      t1: { incMinion: 10 }, t2: { lessCost: 5 },
      a1: { incMinion: 10 }, a2: { incMinion: 10 }, a3: { incMinion: 10 }, NA: { incMinion: 20, minionCount: 1 }, a4: { incMinion: 10 },
      b1: { lessCost: 5 }, b2: { duration: 8 }, b3: { lessCost: 5 }, NB: { duration: 10, lessCost: 12 }, b4: { lessCost: 5 },
      m: { incMinion: 5, minionLife: 6 }, NC: { incMinion: 26, minionCount: 1 }, e1: { incMinion: 10 }, K1: { moreMinion: 25, minionCount: 1, moreSelf: -35 },
      s1: { lessCost: 6 }, s2: { lessCost: 5 }, SE: { ks_echo: 1, lessCost: -10 } }],
  ];
  const OUTER = {
    fi: { c1: { incArmour: 12 }, c2: { resFire: 12, avoidBurn: 10 }, NX: { incArmour: 20, resFire: 10, lifeRegenPct: .3, avoidBurn: 30 }, o1: { castSpeed: 4 }, o2: { incFire: 10 }, OA: { castSpeed: 6, incFire: 14, igniteChance: 6 }, o5: { incFire: 10 }, o7: { incDamage: 8 }, o3: { incArmour: 12 }, o4: { thorns: 15 }, OB: { incArmour: 24, resFire: 8, thorns: 30 }, o6: { incArmour: 12 }, o8: { resFire: 8 }, GM: { skillLevelFire: 1, incFire: 16 } },
    li: { c1: { incMana: 8 }, c2: { incManaRegen: 12 }, NX: { incMana: 14, incManaRegen: 15, manaOnKill: 3, avoidShock: 30 }, o1: { castSpeed: 4 }, o2: { critChance: 2 }, OA: { castSpeed: 8, critMulti: 15 }, o5: { incLight: 10 }, o7: { shockChance: 6 }, o3: { moveSpeed: 3 }, o4: { moveSpeed: 3 }, OB: { moveSpeed: 6, castSpeed: 4, projSpeed: 12 }, o6: { incProj: 10 }, o8: { incLight: 10 }, GM: { skillLevelLight: 1, incLight: 16 } },
    co: { c1: { ward: 15 }, c2: { incWard: 12 }, NX: { ward: 30, incWard: 20, resCold: 10, avoidFreeze: 35, chillSelf: 20 }, o1: { incMana: 8 }, o2: { incManaRegen: 12 }, OA: { incMana: 12, incManaRegen: 20, mana: 30 }, o5: { incCold: 10 }, o7: { chillEffect: 8 }, o3: { incWard: 12 }, o4: { duration: 8 }, OB: { incWard: 25, ward: 40, resAll: 4 }, o6: { incWard: 10 }, o8: { freezeChance: 3 }, GM: { skillLevelCold: 1, incCold: 16 } },
    he: { c1: { incArmour: 12 }, c2: { resAll: 4, ailDurSelf: 8 }, NX: { incArmour: 20, resAll: 6, resCap: 1, ailDurSelf: 20 }, o1: { flaskHeal: 10 }, o2: { flaskCharges: 1 }, OA: { flaskHeal: 20, flaskCharges: 1, incHealing: 10 }, o5: { resAll: 4 }, o7: { incArmour: 12 }, o3: { lifeRegenPct: .4 }, o4: { incHealing: 8 }, OB: { lifeRegenPct: 1, incHealing: 10 }, o6: { incArmour: 12 }, o8: { resAll: 4 }, GM: { resCap: 2, resAll: 10, incArmour: 20 } },
    sh: { c1: { leech: .3 }, c2: { lifeOnKill: 5 }, NX: { leech: .8, lifeOnKill: 8, manaOnKill: 3 }, o1: { incDot: 10 }, o2: { duration: 8 }, OA: { incDot: 20, duration: 10, incShadow: 10 }, o5: { incShadow: 10 }, o7: { area: 5 }, o3: { resShadow: 10 }, o4: { incShadow: 10 }, OB: { resShadow: 15, leech: .5, incHealing: 10 }, o6: { incDot: 10 }, o8: { lifeOnKill: 5 }, GM: { skillLevelShadow: 1, incShadow: 16 } },
    la: { c1: { minionLife: 12 }, c2: { goldFind: 10 }, NX: { ks_goldenTouch: 1, goldFind: 15, minionLife: 10 }, o1: { incMinion: 10 }, o2: { incMinion: 10 }, OA: { incMinion: 20, minionCount: 1 }, o5: { incSecondary: 10 }, o7: { incPrimary: 10 }, o3: { cdr: 4 }, o4: { lessCost: 4 }, OB: { cdr: 8, lessCost: 6, duration: 8 }, o6: { xpGain: 3 }, o8: { itemFind: 6 }, GM: { skillLevel: 1, incDamage: 10 } },
  };
  // v2 outer domain stats. w/u/r = W/E/S wheel [6 ring smalls] + centre; p/q/g/x/y/k = cheap travel nodes.
  const OUT2 = {
    fi: { p1: { incFire: 4 }, p2: { castSpeed: 2 }, w: [{ incFire: 5 }, { igniteChance: 4 }, { incDot: 5 }, { incFire: 5 }, { incArea: 5 }, { incFire: 5 }], WN: { incFire: 14, castSpeed: 8, incArea: 10 },
      q1: { resFire: 6 }, q2: { incArmour: 5 }, u: [{ resFire: 5 }, { incArmour: 6 }, { avoidBurn: 8 }, { incArmour: 6 }, { thorns: 8 }, { lifeRegenPct: .2 }], EN: { resFire: 12, avoidBurn: 30, incArmour: 15, lifeRegenPct: .6 },
      x1: { incDamage: 3 }, y1: { incArmour: 4 }, g1: { incFire: 4 }, g2: { incFire: 4 },
      r: [{ incFire: 5 }, { igniteChance: 4 }, { incDot: 5 }, { incFire: 5 }, { duration: 4 }, { incDot: 5 }], SN: { ks_wildfire: 1, incDot: 12, igniteChance: 6 },
      k1: { incFire: 5 }, AK: { ks_cinderTrail: 1, moreFire: 10, castSpeed: -10 } },
    li: { p1: { incLight: 4 }, p2: { critChance: 1 }, w: [{ incLight: 5 }, { critMulti: 6 }, { incLight: 5 }, { critChance: 1 }, { castSpeed: 2 }, { incLight: 5 }], WN: { incLight: 18, critMulti: 20, shockChance: 6 },
      q1: { moveSpeed: 2 }, q2: { incMana: 4 }, u: [{ moveSpeed: 2 }, { avoidShock: 8 }, { incManaRegen: 6 }, { resLight: 6 }, { castSpeed: 2 }, { incMana: 4 }], EN: { moveSpeed: 5, avoidShock: 30, incManaRegen: 15, resLight: 10 },
      x1: { incDamage: 3 }, y1: { moveSpeed: 1 }, g1: { incLight: 4 }, g2: { castSpeed: 2 },
      r: [{ critChance: 1 }, { incLight: 5 }, { critMulti: 6 }, { incProj: 5 }, { incLight: 5 }, { critChance: 1 }], SN: { ks_arcLash: 1, critChance: 3, critMulti: 10 },
      k1: { incLight: 5 }, AK: { ks_staticCharge: 1, moreMana: -15 } },
    co: { p1: { incCold: 4 }, p2: { chillEffect: 3 }, w: [{ incCold: 5 }, { chillEffect: 4 }, { incCold: 5 }, { freezeChance: 1 }, { incCold: 5 }, { duration: 4 }], WN: { incCold: 18, freezeChance: 4, chillEffect: 10 },
      q1: { incWard: 4 }, q2: { ward: 6 }, u: [{ ward: 8 }, { incWard: 5 }, { resCold: 6 }, { chillSelf: 6 }, { incWard: 5 }, { ward: 8 }], EN: { ks_frostNova: 1, ward: 20, incWard: 10 },
      x1: { incDamage: 3 }, y1: { incWard: 3 }, g1: { incCold: 4 }, g2: { incCold: 4 },
      r: [{ incCold: 5 }, { chillEffect: 4 }, { critChance: 1 }, { incCold: 5 }, { freezeChance: 1 }, { incCold: 5 }], SN: { ks_brittle: 1, freezeChance: 3 },
      k1: { incCold: 5 }, AK: { ks_absoluteZero: 1, moreDamage: -15 } },
    he: { p1: { lifeRegenPct: .1 }, p2: { lifeRegenPct: .1 }, w: [{ lifeRegenPct: .2 }, { incHealing: 4 }, { lifeRegenPct: .2 }, { lifeRegenPct: .2 }, { flaskHeal: 5 }, { incHealing: 4 }], WN: { lifeRegenPct: 1, incHealing: 15 },
      q1: { incArmour: 5 }, q2: { resAll: 2 }, u: [{ incArmour: 6 }, { resAll: 2 }, { incArmour: 6 }, { incArmour: 6 }, { resAll: 2 }, { thorns: 8 }], EN: { incArmour: 25, resAll: 8 },
      x1: { resAll: 2 }, y1: { incArmour: 4 }, g1: { flaskHeal: 4 }, g2: { flaskHeal: 4 },
      r: [{ flaskHeal: 5 }, { ailDurSelf: 4 }, { flaskHeal: 5 }, { ailDurSelf: 4 }, { incHealing: 4 }, { flaskHeal: 5 }], SN: { ks_hearthGuard: 1, flaskHeal: 12 },
      k1: { flaskHeal: 5 }, AK: { ks_phoenix: 1, moreLife: -12 } },
    sh: { p1: { incShadow: 4 }, p2: { incDot: 4 }, w: [{ incShadow: 5 }, { incDot: 5 }, { incShadow: 5 }, { duration: 4 }, { incShadow: 5 }, { incDot: 5 }], WN: { cloneCount: 1, incShadow: 12, duration: 8 },
      q1: { leech: .15 }, q2: { resShadow: 5 }, u: [{ leech: .2 }, { resShadow: 6 }, { lifeOnKill: 3 }, { leech: .2 }, { resShadow: 6 }, { lifeOnKill: 3 }], EN: { resShadow: 12, leech: .4, lifeOnKill: 6, ks_ghostsight: 1 },
      x1: { incDamage: 3 }, y1: { lifeOnKill: 2 }, g1: { incShadow: 4 }, g2: { incShadow: 4 },
      r: [{ incShadow: 5 }, { area: 3 }, { incDot: 5 }, { incShadow: 5 }, { duration: 4 }, { incShadow: 5 }], SN: { ks_contagion: 1, incShadow: 10 },
      k1: { incShadow: 5 }, AK: { ks_soulHarvest: 1, moreLife: -10 } },
    la: { p1: { incMinion: 4 }, p2: { duration: 3 }, w: [{ incMinion: 5 }, { duration: 4 }, { incMinion: 5 }, { lessCost: 2 }, { incMinion: 5 }, { incMinion: 5 }], WN: { incMinion: 20, duration: 10 },
      q1: { minionLife: 4 }, q2: { minionLife: 4 }, u: [{ minionLife: 6 }, { incMinion: 4 }, { minionLife: 6 }, { duration: 4 }, { minionLife: 6 }, { minionLife: 6 }], EN: { minionLife: 35, incMinion: 10 },
      x1: { incDamage: 3 }, y1: { lessCost: 2 }, g1: { incDamage: 3 }, g2: { critChance: 1 },
      r: [{ critChance: 1 }, { incDamage: 4 }, { critMulti: 6 }, { incDamage: 4 }, { critChance: 1 }, { incDamage: 4 }], SN: { ks_lucky: 1 },
      k1: { minionLife: 5 }, AK: { minionCount: 1, minionLife: 20, moreMinion: 10, moreSelf: -20 } },
  };
  // the old (inner) small nodes were written at the v1 budget: halve them. Whole-number stats are left alone.
  const WHOLE = /^(flaskCharges|minionCount|chain|projCount|pierce|skillLevel)/;
  const scale = (st, f) => { const o = {}; for (const k in st) { const v = st[k]; if (k.startsWith('ks_') || WHOLE.test(k)) { o[k] = v; continue; } const r = v * f; o[k] = Math.abs(r) >= 3 ? Math.round(r) : Math.round(r * 10) / 10; } return o; };
  const SMALL_SCALE = .5;
  WINGS.forEach(w => { Object.assign(w[4], OUTER[w[0]]); const st = w[4];
    for (const slot in st) { const k = SLOT[slot] && SLOT[slot][2]; if (!k && !(slot === 'SE' && w[3] !== 'small')) st[slot] = scale(st[slot], SMALL_SCALE); }
    const o2 = OUT2[w[0]]; for (const slot in o2) { if (Array.isArray(o2[slot])) o2[slot].forEach((v, k) => st[slot + k] = v); else st[slot] = o2[slot]; } });
  // bridges between neighbouring wings (wing i b2 <-> wing i+1 a2)
  const BRIDGE = [{ incDamage: 4 }, { incDamage: 4 }, { incArmour: 3, incWard: 3 }, { lifeRegenPct: .1, leech: .1 }, { incDamage: 4 }, { incDamage: 4 }];

  const nodes = { start: { x: 0, y: 0, kind: 'start', wing: 'hub', stats: {}, links: [] } };
  const link = (a, b) => { nodes[a].links.push(b); nodes[b].links.push(a); };
  const place = (ang, u, v) => { const c = Math.cos(ang), s = Math.sin(ang); return [Math.round((u * c - v * s) * SX), Math.round((u * s + v * c) * SY)]; };
  WINGS.forEach(([pre, wing, deg, seKind, st]) => {
    const ang = deg * Math.PI / 180;
    // SE (the side spur's tip) turns 5 deg clockwise round the centre: at its slot it sat 6-10 px beside the s2 - o1 path, in the way.
    // NX (its mirror on the c-spur) turns 5 deg counterclockwise for the same reason (it crowded the c2 - o3 path)
    const tw = { SE: 5, NX: -5 };
    for (const slot in SLOT) { const [u, v, k] = SLOT[slot], [x, y] = place(ang + (tw[slot] || 0) * Math.PI / 180, u, v);
      nodes[pre + '_' + slot] = { x, y, kind: slot === 'SE' ? seKind : (k || 'small'), wing, stats: st[slot], links: [] }; }
    for (const [a, b] of EDGES) link(pre + '_' + a, pre + '_' + b);
    link('start', pre + '_t1');
  });
  WINGS.forEach(([pre, , deg], i) => {
    const nx = WINGS[(i + 1) % WINGS.length], ang = (deg + 30) * Math.PI / 180, [x, y] = place(ang, 62, 0), id = 'br_' + pre + '_' + nx[0];
    nodes[id] = { x, y, kind: 'small', wing: 'hub', stats: BRIDGE[i], links: [] };
    link(pre + '_b2', id); link(id, nx[0] + '_a2');
  });
  // outer bridges round the rim: wing i OB <-> wing i+1 OA (through one node)
  const OBRIDGE = [{ resAll: 3 }, { incMana: 4, ward: 8 }, { incArmour: 5, incWard: 5 }, { lifeRegenPct: .2, resShadow: 4 }, { incDamage: 4, castSpeed: 2 }, { moveSpeed: 2, incDamage: 3 }];
  WINGS.forEach(([pre, , deg], i) => {
    const nx = WINGS[(i + 1) % WINGS.length], ang = (deg + 30) * Math.PI / 180, [x, y] = place(ang, 160, 0), id = 'ob_' + pre + '_' + nx[0];
    nodes[id] = { x, y, kind: 'small', wing: 'hub', stats: OBRIDGE[i], links: [] };
    link(pre + '_OB', id); link(id, nx[0] + '_OA');
  });
  // v2 hybrid wheels between neighbouring wings: wing i's E wheel (e2) - c - [5 smalls round a hybrid notable] - c - wing i+1's W wheel (w2)
  const HYB = [
    ['fi', 'li', [{ incFire: 4 }, { igniteChance: 3 }, { incDamage: 3 }, { shockChance: 3 }, { incLight: 4 }], { incFire: 3 }, { incLight: 3 }, 'keystone', { ks_overload: 1, moreLight: 10, resCold: -20 }],
    ['li', 'co', [{ incLight: 4 }, { critChance: 1 }, { incDamage: 3 }, { chillEffect: 3 }, { incCold: 4 }], { incLight: 3 }, { incCold: 3 }, 'notable', { ks_prism: 1, incLight: 8, incCold: 8 }],
    ['co', 'he', [{ ward: 8 }, { resCold: 5 }, { incWard: 4 }, { incArmour: 5 }, { incArmour: 5 }], { incWard: 3 }, { incArmour: 3 }, 'notable', { ks_iceArmour: 1, ward: 25 }],
    ['he', 'sh', [{ lifeRegenPct: .2 }, { thorns: 8 }, { incDamage: 3 }, { leech: .2 }, { incShadow: 4 }], { lifeRegenPct: .1 }, { incShadow: 3 }, 'notable', { ks_painBank: 1, lifeRegenPct: .4 }],
    ['sh', 'la', [{ incShadow: 4 }, { duration: 3 }, { incDamage: 3 }, { lessCost: 2 }, { incMinion: 4 }], { incShadow: 3 }, { incMinion: 3 }, 'notable', { curseLimit: 1, curseEffect: 10 }],
    ['la', 'fi', [{ incMinion: 4 }, { lessCost: 2 }, { incDamage: 3 }, { castSpeed: 2 }, { incFire: 4 }], { lessCost: 2 }, { incFire: 3 }, 'notable', { ks_kindling: 1, lessCost: 4 }],
  ];
  HYB.forEach(([a, b, rs, ca, cb, kind, cst], i) => {
    const ang = (WINGS[i][2] + 30) * Math.PI / 180, id = 'hy_' + a + '_' + b, H = 262, R = 15;
    nodes[id] = Object.assign({ kind, wing: 'hub', stats: cst, links: [] }, (([x, y]) => ({ x, y }))(place(ang, H, 0)));
    const rid = k => id + '_' + k;
    for (let k = 0; k < 5; k++) { const t = (180 + 72 * k) * Math.PI / 180, [x, y] = place(ang, H + R * Math.cos(t), R * Math.sin(t)); nodes[rid(k)] = { x, y, kind: 'small', wing: 'hub', stats: rs[k], links: [] }; }
    for (let k = 0; k < 5; k++) link(rid(k), rid((k + 1) % 5));
    link(rid(2), id); link(rid(3), id);
    // connectors: midpoint between the wheel entry (ring 1 faces wing i, ring 4 faces wing i+1) and the wing's wheel node
    const mid = (cid, from, to, st) => { const A = nodes[from], B = nodes[to]; nodes[cid] = { x: Math.round((A.x + B.x) / 2), y: Math.round((A.y + B.y) / 2), kind: 'small', wing: 'hub', stats: st, links: [] }; link(from, cid); link(cid, to); };
    mid(id + '_ca', a + '_u2', rid(1), ca); mid(id + '_cb', b + '_w2', rid(4), cb);
  });
  // Short Fuse (fire only, added 2026-12-03): a second outer keystone branching off the S wheel (r2) - half as long, burns much hotter
  { const ang = 240 * Math.PI / 180, add = (id, u, v, kind, stats) => { const [x, y] = place(ang, u, v); nodes[id] = { x, y, kind, wing: 'fire', stats, links: [] }; };
    add('fi_bk1', 256, -27, 'small', { incDot: 5 }); add('fi_BK', 270, -37, 'keystone', { moreDuration: -50, moreBurn: 80 });
    link('fi_r2', 'fi_bk1'); link('fi_bk1', 'fi_BK'); }
  let bx = 0, by = 0; for (const id in nodes) { bx = Math.max(bx, Math.abs(nodes[id].x)); by = Math.max(by, Math.abs(nodes[id].y)); }
  LW.TREE = { start: 'start', ver: 3, nodes, bounds: { x: bx, y: by } };
})();
