'use strict';
// ============================================================ LW.ITEMDATA — item bases, affixes, uniques, crafting currency.
// DATA ONLY. Names/flavour: js/text/en_items.js. Icons: js/art/sprites_items.js. Sanity table: `node tools/check_items.js`.
//
// ---- GENERATION RULES (for whoever writes the item generator; nothing here is implemented yet) ----
// ITEM INSTANCE   { base:'<baseId>', ilvl:n, rar:0..3, imp:{stat:value}, aff:[{id, tier, v}], uid?:'<uniqueId>', mods?:{stat:value}, name?:[ai,bi] }
//                 stat source of an item = imp + sum of aff (stat = affix.stat, value = v)  (+ mods for uniques).
// ILVL            = level of the zone/monster that dropped it (vendor stock: player level).
// SLOT            pick uniformly-ish: weapon 14, lantern 10, hat 12, robe 12, gloves 12, boots 12, amulet 8, ring 10 (ITEMDATA.slotW).
// BASE            candidates = bases of that slot with base.lvl <= ilvl. Group them by `fam`; in every family keep only the
//                 highest-lvl base (weight 3) and the one below it (weight 1). Rings/amulets (fam = own id): all eligible, weight 1.
// IMPLICITS       imp[stat] = round( curve(base.lvl) * mult ), fixed, never re-rolled, where curve = Bal.AFFIX[name], or
//                 Bal.baseArmour / Bal.baseWard for the names 'baseArmour' / 'baseWard'. Uses base.lvl, NOT ilvl (bases plateau at 42).
//                 Round to 1 decimal when the result is < 10 and the curve is in ITEMDATA.decCurves.
// RARITY          Bal.DROP.rarW (normal, magic, rare, unique). A unique roll picks among uniques with lvl <= ilvl whose base slot
//                 matches (weight 1 each); if none exists, downgrade to rare. Unique ilvl = drop ilvl; its base implicit still applies.
// AFFIX COUNT     magic: 1 affix 50% / 2 affixes 50% (max 1 prefix + 1 suffix).  rare: 4 affixes 50%, 5: 35%, 6: 15% (max 3 + 3,
//                 = Bal.MAXAFF). Each affix: choose prefix or suffix 50/50 among the kinds that still have room.
// AFFIX PICK      pool = affixes of that kind where slots includes the item slot, (minIlvl||1) <= ilvl, and `group` not already
//                 on the item (ONE AFFIX PER GROUP PER ITEM). Weighted by `w`. Empty pool -> try the other kind, else stop.
// AFFIX TIER      tmax = Bal.tierFor(ilvl). d = tmax - tier. Candidates d = 0..5 (tier >= 0) with weights [5,4,3,1,1,1]
//                 (ITEMDATA.tierW) => ~80% of rolls land in the top three tiers.
// AFFIX VALUE     v = Bal.AFFIX[curve](Bal.TIERS[tier]) * mult * (sm && sm[slot] || 1) * rnd(0.85, 1.15)        (ITEMDATA.rollSpread = .15)
//                 Integer rounding (min 1); curves in ITEMDATA.decCurves keep 1 decimal while v < 10.
//                 curve 'one' = fixed value `mult`, no tier (store tier 0), no roll.
// UNIQUE MODS     mods[stat] = number (fixed) | [min,max] (uniform roll, integer unless either bound is fractional -> 1 decimal).
//                 ks_* : 1 = flag. Uniques have no affixes and cannot be crafted on (except `divine`, which re-rolls the ranges).
// NAMES           normal: base name.  magic: "<prefix word> <base name> <suffix phrase>" (omit missing parts).
//                 rare: "<rareName.a[i]> <rareName.b[slot][j]>" — store the two indices on the item, show the base name as a 2nd line.
//                 unique: unique.<id>.name (+ flavor line under the mods).
// CRAFTING        (currency is "armed" and applied to an item with one click; it is consumed only when it does something)
//   transmute  normal -> magic, rolls 1-2 affixes as above.
//   augment    magic with a free prefix or suffix slot -> adds 1 affix of the free kind.
//   alchemy    normal -> rare, rolls 4-6 affixes as above.
//   regal      magic -> rare, keeps its affixes, adds 1 new affix; gets a rare name.
//   chaos      magic or rare -> discards all affixes, re-rolls them as a fresh item of the same rarity (new name).
//   exalt      rare with < 6 affixes -> adds 1 affix (random kind among those with room).
//   annul      magic or rare with >= 1 affix -> removes one affix at random (rarity unchanged).
//   scour      magic or rare -> normal (no affixes). Implicits stay.
//   divine     magic, rare or unique -> re-rolls every value inside its existing tier (affix: new rnd(.85,1.15); unique: new range rolls).
//   Price: Bal.curPrice(currency.price, playerLevel). Drop: when a currency drop is rolled (Bal.DROP.cur), pick by `w` among
//   currency with minLvl <= zone level.
(function () {
  const B = LW.Bal, A = B.AFFIX;
  const D = LW.ITEMDATA = {};
  D.slots = ['weapon', 'lantern', 'hat', 'robe', 'gloves', 'boots', 'amulet', 'ring'];
  D.equip = ['weapon', 'lantern', 'hat', 'robe', 'gloves', 'boots', 'amulet', 'ring'];   // paper-doll slots (one ring)
  D.slotW = { weapon: 14, lantern: 10, hat: 12, robe: 12, gloves: 12, boots: 12, amulet: 8, ring: 10 };
  D.tierW = [5, 4, 3, 1, 1, 1];
  D.rollSpread = 0.15;
  D.affixCount = { 1: [[1, 50], [2, 50]], 2: [[4, 50], [5, 35], [6, 15]] };            // rarity -> [[count, weight],...]
  D.decCurves = { leech: 1, manaRegen: 1, lifeRegen: 1, critChance: 1 };
  D.TIERLVL = [1, 8, 16, 24, 32, 42];                                                 // base tiers 1..6 unlock at these item levels

  // ---------------------------------------------------------- bases
  const bases = D.bases = {};
  const T = D.TIERLVL;
  // family(prefix, slot, type, imp) -> prefix_1 .. prefix_6
  const fam = (pre, slot, type, imp) => { for (let i = 0; i < 6; i++) bases[pre + '_' + (i + 1)] = { slot, lvl: T[i], tier: i + 1, fam: pre, type, icon: 'icon_' + pre + '_' + (i + 1), imp }; };
  // weapons: staff = raw damage, wand = speed + a little flat, athame = crit
  fam('staff', 'weapon', 'staff', { incDamage: ['incSpell', 0.55] });
  fam('wand', 'weapon', 'wand', { castSpeed: ['castSpeed', 1.1], flatAll: ['flat', 0.3] });
  fam('athame', 'weapon', 'athame', { critChance: ['critChance', 2], critMulti: ['critMulti', 0.8] });
  // lanterns (off-hand): f = flame (flat damage), m = moth-light (mana), w = wisp cage (minions)
  fam('lantern_f', 'lantern', 'flame', { flatAll: ['flat', 0.35] });
  fam('lantern_m', 'lantern', 'moth', { mana: ['mana', 1.2], manaRegen: ['manaRegen', 1] });
  fam('lantern_w', 'lantern', 'cage', { incMinion: ['incMinion', 0.6] });
  // armour: a = iron-trimmed (armour), w = silk/spirit (ward), h = hybrid (half each)
  const AM = { robe: 1.5, hat: 0.8, gloves: 0.6, boots: 0.6 }, WM = { robe: 1, hat: 0.5, gloves: 0.5, boots: 0.5 };
  for (const s of ['hat', 'robe', 'gloves', 'boots']) {
    const mv = s === 'boots' ? { moveSpeed: ['moveSpeed', 0.5] } : {};
    fam(s + '_a', s, 'armour', Object.assign({ armour: ['baseArmour', AM[s]] }, mv));
    fam(s + '_w', s, 'ward', Object.assign({ ward: ['baseWard', WM[s]] }, mv));
    fam(s + '_h', s, 'hybrid', Object.assign({ armour: ['baseArmour', AM[s] / 2], ward: ['baseWard', WM[s] / 2] }, mv));
  }
  // jewellery: one-off bases with a small thematic implicit (computed at the base's own lvl)
  const jw = (id, slot, lvl, imp) => { bases[id] = { slot, lvl, tier: 1, fam: id, type: slot, icon: 'icon_' + id, imp }; };
  jw('ring_iron', 'ring', 1, { life: ['life', 0.8] });
  jw('ring_ember', 'ring', 5, { resFire: ['res', 1] });
  jw('ring_frost', 'ring', 5, { resCold: ['res', 1] });
  jw('ring_storm', 'ring', 5, { resLight: ['res', 1] });
  jw('ring_dusk', 'ring', 5, { resShadow: ['res', 1] });
  jw('ring_gilt', 'ring', 8, { goldFind: ['goldFind', 1] });
  jw('ring_moth', 'ring', 12, { mana: ['mana', 0.8], manaRegen: ['manaRegen', 0.6] });
  jw('ring_blood', 'ring', 20, { leech: ['leech', 0.6] });
  jw('ring_prism', 'ring', 28, { resAll: ['resAll', 0.9] });
  jw('ring_signet', 'ring', 34, { incDamage: ['incSpell', 0.2] });
  jw('amulet_tooth', 'amulet', 1, { life: ['life', 1] });
  jw('amulet_locket', 'amulet', 4, { manaRegen: ['manaRegen', 1.2] });
  jw('amulet_moth', 'amulet', 10, { itemFind: ['itemFind', 1] });
  jw('amulet_cage', 'amulet', 14, { incMinion: ['incMinion', 0.35] });
  jw('amulet_eye', 'amulet', 18, { critChance: ['critChance', 1] });
  jw('amulet_ember', 'amulet', 22, { incDamage: ['incSpell', 0.25] });
  jw('amulet_thorn', 'amulet', 28, { lifeRegen: ['lifeRegen', 1.2] });
  jw('amulet_star', 'amulet', 34, { resAll: ['resAll', 1] });

  // ---------------------------------------------------------- affixes
  const affixes = D.affixes = {};
  // af(id, kind, stat, curve, mult, slots, w, group?, extra?)   extra: {minIlvl, sm:{slot:factor}}
  const af = (id, kind, stat, curve, mult, slots, w, group, extra) => { affixes[id] = Object.assign({ kind, stat, curve, mult, slots: slots.split(' '), w, group: group || id }, extra || {}); };
  const ALL = 'weapon lantern hat robe gloves boots amulet ring', ARM = 'hat robe gloves boots', JW = 'amulet ring';
  // ---- prefixes
  af('p_life', 'p', 'life', 'life', 1, ALL, 100, 0, { sm: { robe: 1.3, hat: 1, gloves: 0.8, boots: 0.8, lantern: 0.8, amulet: 0.9, ring: 0.7, weapon: 0.6 } });
  af('p_mana', 'p', 'mana', 'mana', 1, 'weapon lantern hat robe amulet ring', 70, 0, { sm: { ring: 0.7, weapon: 0.8 } });
  af('p_armour', 'p', 'armour', 'armour', 1, ARM, 80, 0, { sm: { robe: 1.5, hat: 0.8, gloves: 0.6, boots: 0.6 } });
  af('p_ward', 'p', 'ward', 'ward', 1, ARM + ' lantern amulet', 80, 0, { sm: { robe: 1.4, gloves: 0.7, boots: 0.7, lantern: 0.8, amulet: 0.6 } });
  af('p_incArmour', 'p', 'incArmour', 'incArmour', 1, ARM, 50, 0, { needBase: 'armour', sm: { robe: 1.2, gloves: 0.7, boots: 0.7 } });
  af('p_incWard', 'p', 'incWard', 'incWard', 1, ARM, 50, 0, { needBase: 'ward', sm: { robe: 1.2, gloves: 0.7, boots: 0.7 } });
  af('p_incLife', 'p', 'incLife', 'incLife', 1, 'robe amulet', 35, 0, { minIlvl: 10 });
  af('p_incDamage', 'p', 'incDamage', 'incSpell', 1, 'weapon lantern amulet ring', 90, 0, { sm: { lantern: 0.5, amulet: 0.25, ring: 0.2 } });
  const ES = { lantern: 0.5, amulet: 0.25, ring: 0.2 };
  af('p_incFire', 'p', 'incFire', 'incElem', 1, 'weapon lantern amulet ring', 40, 'incElem', { sm: ES });
  af('p_incCold', 'p', 'incCold', 'incElem', 1, 'weapon lantern amulet ring', 40, 'incElem', { sm: ES });
  af('p_incLight', 'p', 'incLight', 'incElem', 1, 'weapon lantern amulet ring', 40, 'incElem', { sm: ES });
  af('p_incShadow', 'p', 'incShadow', 'incElem', 1, 'weapon lantern amulet ring', 40, 'incElem', { sm: ES });
  const FS = { lantern: 0.6, amulet: 0.3, ring: 0.25, gloves: 0.25 };
  af('p_flatFire', 'p', 'flatFire', 'flat', 1, 'weapon lantern gloves amulet ring', 35, 'flat', { sm: FS });
  af('p_flatCold', 'p', 'flatCold', 'flat', 1, 'weapon lantern gloves amulet ring', 35, 'flat', { sm: FS });
  af('p_flatLight', 'p', 'flatLight', 'flat', 1, 'weapon lantern gloves amulet ring', 35, 'flat', { sm: FS });
  af('p_flatShadow', 'p', 'flatShadow', 'flat', 1, 'weapon lantern gloves amulet ring', 35, 'flat', { sm: FS });
  af('p_flatAll', 'p', 'flatAll', 'flat', 0.7, 'weapon lantern gloves amulet ring', 30, 'flat', { sm: FS });
  af('p_incProj', 'p', 'incProj', 'incTag', 1, 'weapon lantern gloves', 40, 'incTag', { sm: { lantern: 0.6, gloves: 0.5 } });
  af('p_incArea', 'p', 'incArea', 'incTag', 1, 'weapon lantern gloves', 40, 'incTag', { sm: { lantern: 0.6, gloves: 0.5 } });
  af('p_incDot', 'p', 'incDot', 'incDot', 1, 'weapon lantern amulet', 40, 'incTag', { sm: { lantern: 0.6, amulet: 0.4 } });
  af('p_incPrimary', 'p', 'incPrimary', 'incTag', 1, 'weapon gloves ring', 35, 'incUse', { sm: { gloves: 0.5, ring: 0.35 } });
  af('p_incSecondary', 'p', 'incSecondary', 'incTag', 1.2, 'weapon lantern amulet', 35, 'incUse', { sm: { lantern: 0.6, amulet: 0.4 } });
  af('p_incMinion', 'p', 'incMinion', 'incMinion', 1, 'lantern weapon amulet', 45, 0, { sm: { weapon: 0.6, amulet: 0.4 } });
  af('p_minionCount', 'p', 'minionCount', 'one', 1, 'lantern', 12, 0, { minIlvl: 20 });
  af('p_minionLife', 'p', 'minionLife', 'incMinion', 1, 'lantern amulet robe', 35, 0, { sm: { amulet: 0.5, robe: 0.6 } });   // 2026-11-27: minion-life builds (Rimecaps)
  af('p_moveSpeed', 'p', 'moveSpeed', 'moveSpeed', 0.8, 'boots', 110);
  af('p_thorns', 'p', 'thorns', 'thorns', 1, 'hat robe gloves', 30, 0, { sm: { hat: 0.6, gloves: 0.5 } });
  af('p_skillAll', 'p', 'skillLevel', 'one', 1, 'weapon amulet', 6, 'skillLevel', { minIlvl: 26 });
  af('p_skillFire', 'p', 'skillLevelFire', 'one', 1, 'weapon amulet', 9, 'skillLevel', { minIlvl: 14 });
  af('p_skillCold', 'p', 'skillLevelCold', 'one', 1, 'weapon amulet', 9, 'skillLevel', { minIlvl: 14 });
  af('p_skillLight', 'p', 'skillLevelLight', 'one', 1, 'weapon amulet', 9, 'skillLevel', { minIlvl: 14 });
  af('p_skillShadow', 'p', 'skillLevelShadow', 'one', 1, 'weapon amulet', 9, 'skillLevel', { minIlvl: 14 });
  af('p_projCount', 'p', 'projCount', 'one', 1, 'weapon', 5, 0, { minIlvl: 30 });
  // ---- suffixes
  const RS = ARM + ' lantern amulet ring';
  af('s_resFire', 's', 'resFire', 'res', 1, RS, 70);
  af('s_resCold', 's', 'resCold', 'res', 1, RS, 70);
  af('s_castMove', 's', 'castMove', 'castMove', 1, 'boots', 45);   // 2026-11-27: negates part of the move penalty while casting / channelling
  af('s_curseEffect', 's', 'curseEffect', 'incTag', 0.7, 'hat amulet lantern', 25);
  af('s_resLight', 's', 'resLight', 'res', 1, RS, 70);
  af('s_resShadow', 's', 'resShadow', 'res', 1, RS, 70);
  af('s_resAll', 's', 'resAll', 'resAll', 1, RS, 25, 0, { minIlvl: 8 });
  af('s_castSpeed', 's', 'castSpeed', 'castSpeed', 1, 'weapon gloves amulet ring', 70, 0, { sm: { gloves: 0.6, amulet: 0.5, ring: 0.4 } });
  af('s_critChance', 's', 'critChance', 'critChance', 1, 'weapon gloves amulet lantern', 60, 0, { sm: { gloves: 0.6, amulet: 0.7, lantern: 0.6 } });
  af('s_critMulti', 's', 'critMulti', 'critMulti', 1, 'weapon amulet ring lantern', 55, 0, { sm: { amulet: 0.8, ring: 0.5, lantern: 0.6 } });
  af('s_lifeRegen', 's', 'lifeRegen', 'lifeRegen', 1, 'hat robe boots amulet ring', 60, 0, { sm: { robe: 1.4, ring: 0.7 } });
  af('s_manaRegen', 's', 'manaRegen', 'manaRegen', 1, 'weapon lantern hat amulet ring', 55, 'manaRegen', { sm: { ring: 0.7 } });
  af('s_incManaRegen', 's', 'incManaRegen', 'incMana', 2, 'weapon lantern hat amulet ring', 40, 'manaRegen', { sm: { ring: 0.6 } });
  af('s_incMana', 's', 'incMana', 'incMana', 1, 'hat robe amulet', 35);
  af('s_cdr', 's', 'lessCost', 'cdr', 1, 'weapon lantern hat amulet', 50, 's_lessCost', {   // was cooldown recovery; skills are mana-gated now
    sm: { lantern: 0.8, hat: 0.7, amulet: 0.7 } });
  af('s_area', 's', 'area', 'area', 1, 'weapon lantern amulet', 45, 0, { sm: { amulet: 0.6 } });
  af('s_projSpeed', 's', 'projSpeed', 'projSpeed', 1, 'weapon lantern gloves', 40, 0, { sm: { gloves: 0.6 } });
  af('s_duration', 's', 'duration', 'duration', 1, 'lantern hat amulet', 40, 0, { sm: { hat: 0.7, amulet: 0.7 } });
  af('s_leech', 's', 'leech', 'leech', 1, 'ring gloves weapon', 35, 0, { sm: { gloves: 0.8 } });
  af('s_lifeOnKill', 's', 'lifeOnKill', 'lifeOnKill', 1, 'ring gloves weapon', 45, 0, { sm: { ring: 0.7 } });
  af('s_manaOnKill', 's', 'manaOnKill', 'manaOnKill', 1, 'ring gloves weapon lantern', 45, 0, { sm: { ring: 0.7 } });
  af('s_goldFind', 's', 'goldFind', 'goldFind', 1, 'ring amulet boots gloves', 45, 0, { sm: { ring: 0.7 } });
  af('s_itemFind', 's', 'itemFind', 'itemFind', 1, 'ring amulet boots hat', 40, 0, { sm: { ring: 0.7 } });
  af('s_xpGain', 's', 'xpGain', 'xpGain', 1, 'amulet hat', 15);
  af('s_pierce', 's', 'pierce', 'one', 1, 'lantern', 18, 'projBehave', { minIlvl: 12 });
  af('s_chain', 's', 'chain', 'one', 1, 'lantern', 12, 'projBehave', { minIlvl: 20 });
  af('s_ignite', 's', 'igniteChance', 'area', 1, 'weapon lantern ring', 22, 'ailment', { sm: { ring: 0.5 } });
  af('s_chill', 's', 'chillEffect', 'duration', 1, 'weapon lantern ring', 22, 'ailment', { sm: { ring: 0.5 } });
  af('s_freeze', 's', 'freezeChance', 'castSpeed', 0.6, 'weapon lantern', 16, 'ailment');
  af('s_shock', 's', 'shockChance', 'area', 1, 'weapon lantern ring', 22, 'ailment', { sm: { ring: 0.5 } });
  af('s_shockEffect', 's', 'shockEffect', 'duration', 1, 'weapon lantern', 16, 'ailment');
  af('s_incHealing', 's', 'incHealing', 'duration', 1, 'robe boots amulet', 30);
  af('s_lessCost', 's', 'lessCost', 'cdr', 1, 'ring amulet hat', 35, 's_lessCost', { sm: { ring: 0.7 } });
  af('s_flaskCharges', 's', 'flaskCharges', 'one', 1, 'robe boots', 18, 'flask', { minIlvl: 10 });
  af('s_flaskHeal', 's', 'flaskHeal', 'goldFind', 1, 'robe boots gloves', 35, 'flask', { sm: { gloves: 0.7 } });
  // defences against ailments on you (Bal.PAIL)
  af('s_avoidBurn', 's', 'avoidBurn', 'avoid', 1, 'robe gloves boots amulet', 25, 0, { minIlvl: 6 });
  af('s_chillSelf', 's', 'chillSelf', 'avoid', 0.8, 'robe boots amulet ring', 25, 0, { minIlvl: 6, sm: { ring: 0.7 } });
  af('s_avoidFreeze', 's', 'avoidFreeze', 'avoid', 1, 'hat robe boots amulet', 20, 0, { minIlvl: 10 });
  af('s_avoidShock', 's', 'avoidShock', 'avoid', 1, 'hat gloves boots amulet', 25, 0, { minIlvl: 6 });
  af('s_ailDurSelf', 's', 'ailDurSelf', 'duration', 1, 'hat robe amulet ring', 18, 0, { minIlvl: 14, sm: { ring: 0.7 } });

  // ---------------------------------------------------------- uniques
  // Numbers are derived from the Bal curves at the unique's level: R(curve, lvl, mult) -> [min,max] (+-12%), F = fixed.
  const val = (curve, l, mult) => A[curve](l) * mult;
  const rd = (v, dec) => dec ? Math.round(v * 10) / 10 : Math.round(v);
  const R = (curve, l, mult) => { const v = val(curve, l, mult), dec = D.decCurves[curve] && Math.abs(v) < 10; const a = rd(v * 0.88, dec), b = rd(v * 1.12, dec); return a === b ? a : [Math.min(a, b), Math.max(a, b)]; };
  const F = (curve, l, mult) => rd(val(curve, l, mult));
  const U = D.uniques = {};
  // ---- levels 2-20 (unique lvls were rescaled x1.95 for the 100-level, 8-act campaign)
  U.firstspark = { base: 'wand_1', lvl: 6, mods: { flatFire: R('flat', 6, 1.7), castSpeed: R('castSpeed', 6, 1.6), igniteChance: [15, 20], manaOnKill: R('manaOnKill', 6, 1.5), resCold: -10 } };
  U.mothcowl = { base: 'hat_w_1', lvl: 10, mods: { itemFind: R('itemFind', 10, 2.5), life: R('life', 10, 1.2), resShadow: R('res', 10, 2), resFire: -15 } };
  U.gravewax = { base: 'ring_iron', lvl: 12, mods: { lifeOnKill: R('lifeOnKill', 12, 2.5), manaOnKill: R('manaOnKill', 12, 2), life: R('life', 12, 1), flaskHeal: -30 } };
  U.scorchedheels = { base: 'boots_h_2', lvl: 18, mods: { moveSpeed: 35, resAll: -20, igniteChance: 10, life: R('life', 18, 0.8) } };
  // ---- levels 21-40
  U.splitbough = { base: 'staff_2', lvl: 23, mods: { projCount: 2, moreCast: -25, incProj: R('incTag', 23, 2), projSpeed: R('projSpeed', 23, 1.5) } };
  U.candlesgrudge = { base: 'ring_ember', lvl: 27, mods: { moreFire: [22, 28], moreCold: -30, flatFire: R('flat', 27, 1), resFire: R('res', 27, 1.4) } };
  U.rimeglass = { base: 'ring_frost', lvl: 29, mods: { moreCold: [22, 28], moreFire: -30, chillEffect: [20, 30], resCold: R('res', 29, 1.4) } };
  U.redledger = { base: 'robe_h_3', lvl: 31, mods: { ks_bloodMagic: 1, life: R('life', 31, 3.2), lifeRegenPct: [1, 1.5], incDamage: R('incSpell', 31, 0.5) } };
  U.zealotsgrasp = { base: 'gloves_w_3', lvl: 35, mods: { ks_lastLight: 1, castSpeed: R('castSpeed', 35, 1), leech: [0.8, 1.2], life: R('life', 35, 0.8), incHealing: -25 } };
  U.mirrorlake = { base: 'amulet_eye', lvl: 39, mods: { ks_shatter: 1, incCold: R('incElem', 39, 0.5), freezeChance: [8, 12], resCold: R('res', 39, 1.5), resFire: -15 } };
  // ---- levels 41-60
  U.stormdebt = { base: 'ring_storm', lvl: 41, mods: { moreLight: [22, 28], moreShadow: -30, shockChance: [15, 20], resLight: R('res', 41, 1.4) } };
  U.hivelamp = { base: 'lantern_w_3', lvl: 43, mods: { minionCount: 3, moreMinion: [15, 25], moreSelf: -35, ks_noCrit: 1, life: R('life', 43, 1) } };
  U.kettle = { base: 'hat_a_4', lvl: 47, mods: { armour: R('armour', 47, 3), thorns: R('thorns', 47, 1.5), life: R('life', 47, 1.2), moveSpeed: -8 } };
  U.stillwater = { base: 'robe_w_4', lvl: 49, mods: { ks_stillness: 1, ward: R('ward', 49, 2.6), incWard: R('incWard', 49, 1.2), resCold: R('res', 49, 1.2), moveSpeed: -10 } };
  U.pyreheart = { base: 'amulet_ember', lvl: 51, mods: { ks_pyre: 1, incFire: R('incElem', 51, 0.5), igniteChance: [15, 25], life: R('life', 51, 0.9), resCold: -25 } };
  U.stormneedle = { base: 'athame_4', lvl: 53, mods: { skillLevelLight: 2, flatLight: R('flat', 53, 1.2), critChance: R('critChance', 53, 1.5), shockEffect: [20, 30], chain: 1, moreTaken: 6 } };
  U.echobell = { base: 'lantern_m_4', lvl: 57, mods: { ks_echo: 1, lessCost: R('cdr', 57, 1.5), incSecondary: R('incTag', 57, 1.5), incPrimary: -40, mana: R('mana', 57, 1) } };
  U.magmatread = { base: 'boots_a_4', lvl: 58, mods: { resFire: R('res', 58, 2), moveSpeed: [12, 16], thorns: R('thorns', 58, 1), igniteChance: [10, 15], armour: R('armour', 58, 1), resCold: -15 } };
  // ---- levels 61-82
  U.fleshloom = { base: 'robe_a_5', lvl: 62, mods: { moreLife: [12, 16], lifeRegenPct: [1.5, 2.5], life: R('life', 62, 1.3), moreArmour: -50, resAll: R('resAll', 62, 1) } };
  U.ironchoir = { base: 'gloves_a_5', lvl: 66, mods: { ks_noCrit: 1, moreDamage: [18, 24], castSpeed: R('castSpeed', 66, 0.6), armour: R('armour', 66, 1) } };
  U.gazingeye = { base: 'amulet_eye', lvl: 70, mods: { skillLevel: 1, critChance: R('critChance', 70, 1.5), critMulti: R('critMulti', 70, 1.6), moreLife: -12 } };
  U.dreamshard = { base: 'wand_5', lvl: 74, mods: { ks_manaShield: 1, mana: R('mana', 74, 2.5), incMana: R('incMana', 74, 1.5), castSpeed: R('castSpeed', 74, 1), incDamage: R('incSpell', 74, 0.7), life: -F('life', 74, 0.8) } };
  U.eclipse = { base: 'staff_5', lvl: 78, mods: { skillLevelShadow: 3, moreShadow: [15, 20], incShadow: R('incElem', 78, 0.9), leech: [1, 1.5], moreFire: -30, moreCold: -30, moreLight: -30 } };
  U.crimsoncoronet = { base: 'hat_h_5', lvl: 80, mods: { resCap: 4, resAll: R('resAll', 80, 1.5), life: R('life', 80, 1), ward: R('ward', 80, 1), leech: 0.5, incHealing: -30 } };
  U.heartdrinker = { base: 'ring_blood', lvl: 82, mods: { leech: [2, 3], lifeOnKill: R('lifeOnKill', 82, 1.5), incDamage: R('incSpell', 82, 0.4), moreLife: -10 } };
  for (const id in U) U[id].icon = 'icon_u_' + id;

  // ---------------------------------------------------------- currency
  D.currency = {
    transmute: { price: 15, w: 100, minLvl: 1, icon: 'icon_cur_transmute' },
    augment: { price: 25, w: 90, minLvl: 1, icon: 'icon_cur_augment' },
    alchemy: { price: 60, w: 35, minLvl: 3, icon: 'icon_cur_alchemy' },
    regal: { price: 120, w: 18, minLvl: 8, icon: 'icon_cur_regal' },
    chaos: { price: 90, w: 24, minLvl: 6, icon: 'icon_cur_chaos' },
    exalt: { price: 400, w: 8, minLvl: 14, icon: 'icon_cur_exalt' },
    annul: { price: 150, w: 12, minLvl: 10, icon: 'icon_cur_annul' },
    scour: { price: 40, w: 40, minLvl: 3, icon: 'icon_cur_scour' },
    divine: { price: 250, w: 9, minLvl: 16, icon: 'icon_cur_divine' },
  };
  D.curOrder = ['transmute', 'augment', 'alchemy', 'regal', 'chaos', 'exalt', 'annul', 'scour', 'divine'];
})();
