'use strict';
// ============================================================ LW.Items — item generation, naming, tooltips, crafting, vendor stock.
// Implements the GENERATION RULES in the header of js/data/items.js. Pure logic (icons need LW.SPR), node-loadable.
// Item = { uid, base, slot, rar (0..3), ilvl, imp:{stat:v}, aff:[{id,kind,tier,stat,v}], uq?, mods?, name?:[ai,bi] }
(function () {
  const D = LW.ITEMDATA, B = LW.Bal, A = B.AFFIX;
  const I = LW.Items = {};
  let UID = (Date.now() % 1e6) * 100;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const wpick = list => { let tot = 0; for (const e of list) tot += e[1]; if (tot <= 0) return null; let v = Math.random() * tot; for (const e of list) { v -= e[1]; if (v <= 0) return e[0]; } return list[list.length - 1][0]; };
  const r1 = v => Math.round(v * 10) / 10;
  const roundCurve = (curve, v) => D.decCurves[curve] && Math.abs(v) < 10 ? r1(v) : Math.round(v);
  const curveFn = c => c === 'baseArmour' ? B.baseArmour : c === 'baseWard' ? B.baseWard : A[c];

  // ---------------------------------------------------------- picking
  I.pickSlot = () => wpick(Object.entries(D.slotW));
  I.pickBase = (slot, ilvl) => {
    const c = Object.keys(D.bases).filter(id => D.bases[id].slot === slot && D.bases[id].lvl <= ilvl); if (!c.length) return Object.keys(D.bases).find(id => D.bases[id].slot === slot);
    if (slot === 'ring' || slot === 'amulet') return wpick(c.map(id => [id, 1]));
    const fams = {}; for (const id of c) (fams[D.bases[id].fam] = fams[D.bases[id].fam] || []).push(id);
    const list = []; for (const f in fams) { const a = fams[f].sort((x, y) => D.bases[y].lvl - D.bases[x].lvl); list.push([a[0], 3]); if (a[1]) list.push([a[1], 1]); }
    return wpick(list);
  };
  I.implicits = baseId => { const b = D.bases[baseId], imp = {}; for (const k in b.imp) { const [c, m] = b.imp[k]; imp[k] = roundCurve(c, curveFn(c)(b.lvl) * m); } return imp; };
  const affVal = (af, tier, slot) => { if (af.curve === 'one') return af.mult; const v = A[af.curve](B.TIERS[tier]) * af.mult * (af.sm && af.sm[slot] || 1) * rnd(1 - D.rollSpread, 1 + D.rollSpread); const r = roundCurve(af.curve, v); return Math.abs(r) < 1 && !D.decCurves[af.curve] ? 1 : r; };
  // roll range of an affix tier on a slot: [min, max] with the same rounding as affVal (for the Alt tooltip)
  I.affRange = (af, tier, slot) => { if (af.curve === 'one') return [af.mult, af.mult]; const v = A[af.curve](B.TIERS[tier]) * af.mult * (af.sm && af.sm[slot] || 1);
    const f = x => { const r = roundCurve(af.curve, x); return Math.abs(r) < 1 && !D.decCurves[af.curve] ? Math.sign(r || x) : r; }; return [f(v * (1 - D.rollSpread)), f(v * (1 + D.rollSpread))]; };
  // PoE-style tier label: T1 = the best tier in the game, T11 = the worst
  I.tierLabel = tier => 'T' + (B.TIERS.length - tier);
  const room = it => { const mx = B.MAXAFF[it.rar] || [0, 0], np = it.aff.filter(a => a.kind === 'p').length, ns = it.aff.length - np; return { p: mx[0] - np, s: mx[1] - ns }; };
  // local-only affixes (needBase) can't roll on a base that lacks that defence: % armour on a ward-only robe would do nothing
  I.affixFits = (a, base) => { if (!a.needBase) return true; const b = D.bases[base]; return !!(b && b.imp && b.imp[a.needBase]); };
  // add one affix of `kind` (or a random kind with room) -> bool
  I.addAffix = (it, kind) => {
    const rm = room(it); let kinds = kind ? [kind] : ['p', 's'].filter(k => rm[k] > 0); if (!kind && Math.random() < .5) kinds.reverse();
    for (const k of kinds) { if (rm[k] <= 0) continue;
      const groups = new Set(it.aff.map(a => D.affixes[a.id].group));
      const pool = Object.keys(D.affixes).filter(id => { const a = D.affixes[id]; return a.kind === k && a.slots.includes(it.slot) && I.affixFits(a, it.base) && (a.minIlvl || 1) <= it.ilvl && !groups.has(a.group); });
      if (!pool.length) continue;
      const id = wpick(pool.map(i => [i, D.affixes[i].w])), af = D.affixes[id];
      const tmax = B.tierFor(it.ilvl), tl = []; for (let d = 0; d < D.tierW.length && tmax - d >= 0; d++) tl.push([tmax - d, D.tierW[d]]);
      const tier = af.curve === 'one' ? 0 : wpick(tl);
      it.aff.push({ id, kind: k, tier, stat: af.stat, v: affVal(af, tier, it.slot) }); return true; }
    return false;
  };
  const rollAffixes = it => { const n = it.rar === 1 ? wpick(D.affixCount[1]) : it.rar === 2 ? wpick(D.affixCount[2]) : 0; for (let i = 0; i < n; i++) if (!I.addAffix(it)) break; };
  const rareName = it => { const T = LW.TEXT.rareName; it.name = [(Math.random() * T.a.length) | 0, (Math.random() * T.b[it.slot].length) | 0]; };
  const rollMods = u => { const m = {}; for (const k in u.mods) { const v = u.mods[k]; if (Array.isArray(v)) { const dec = v[0] % 1 || v[1] % 1; m[k] = dec ? r1(rnd(v[0], v[1])) : Math.round(rnd(v[0], v[1])); } else m[k] = v; } return m; };

  // ---------------------------------------------------------- generation
  // req(item) -> character level needed to equip: the highest of the base's level, the unique's level and, per affix, ~85% of the
  // item level its tier unlocks at (B.TIERS) / its minIlvl. Stops high-tier stash gear from trivialising the early campaign.
  I.req = it => { if (!it || it.map) return 1; let r = (D.bases[it.base] || {}).lvl || 1; if (it.uq && D.uniques[it.uq]) r = Math.max(r, D.uniques[it.uq].lvl);
    for (const a of it.aff || []) { const d = D.affixes[a.id] || {}; r = Math.max(r, Math.ceil((B.TIERS[a.tier] || 1) * .85), Math.ceil((d.minIlvl || 1) * .85)); }
    return Math.max(1, Math.min(B.MAXLVL, r)); };
  I.canWear = (it, lvl) => I.req(it) <= lvl || !!(LW.G && LW.G.prog && LW.G.prog.flags.debug);   // the debug witch ignores level requirements
  // gen({ilvl, mf, minRar, slot?, rar?, base?, uq?}) -> item
  I.gen = (o = {}) => {
    const ilvl = Math.max(1, Math.min(B.MAXLVL, Math.round(o.ilvl || 1))), mf = 1 + (o.mf || 0) / 100;
    let slot = o.slot || (o.base && D.bases[o.base].slot) || I.pickSlot(), rar = o.rar;
    if (rar === undefined) { const w = D.rarW || B.DROP.rarW; const ws = [w[0], w[1] * mf, w[2] * mf, w[3] * mf].map((v, i) => [i, i < (o.minRar || 0) ? 0 : v]); rar = wpick(ws); }
    if (rar === 3 || o.uq) {
      const uq = o.uq || wpick(Object.keys(D.uniques).filter(id => D.uniques[id].lvl <= ilvl && (o.slot ? D.bases[D.uniques[id].base].slot === slot : true)).map(id => [id, ilvl - D.uniques[id].lvl <= 18 ? 6 : ilvl - D.uniques[id].lvl <= 36 ? 2 : 1]));   // mostly uniques of the local level band
      if (uq) { const u = D.uniques[uq]; return { uid: ++UID, base: u.base, slot: D.bases[u.base].slot, rar: 3, ilvl, imp: I.implicits(u.base), aff: [], uq, mods: rollMods(u) }; }
      rar = 2;
    }
    const base = o.base || I.pickBase(slot, ilvl); slot = D.bases[base].slot;
    const it = { uid: ++UID, base, slot, rar, ilvl, imp: I.implicits(base), aff: [] };
    rollAffixes(it); if (rar === 2) rareName(it);
    return it;
  };
  // ---------------------------------------------------------- grafting (late game item breeding, the Grafting Loom in camp)
  // Two magic / rare items of the same slot are consumed to grow one rare child: base from either parent, item level = the higher,
  // each affix group present on a parent is inherited with GRAFT.inherit (GRAFT.both if BOTH parents carry that group, and then a
  // coin flip picks WHICH parent's roll comes over, worse one included - the risk of the Loom), up to the rare affix limits; at least GRAFT.min affixes survive. Then a chance to MUTATE (one affix +1 tier, up to
  // what the item level allows) and a chance for a WILD affix (a fresh random one if there is room).
  // Cost: GRAFT.cur (one Star Cinder) + gold = GRAFT.goldX x that currency's vendor price, so it is a sink, not a bin for spare loot.
  I.GRAFT = { inherit: .55, both: .9, min: 2, mutate: .15, wild: .1, cur: 'exalt', goldX: 2 };
  I.graftWhy = (a, b) => { if (!a || !b) return 'pick'; if (a === b) return 'same'; if (a.map || b.map) return 'map'; if (a.uq || b.uq || a.rar === 3 || b.rar === 3) return 'unique';
    if (!a.rar || !b.rar) return 'normal'; if (a.slot !== b.slot) return 'slot'; return null; };
  I.graftCost = (lvl) => ({ cur: I.GRAFT.cur, n: 1, gold: I.curPrice(I.GRAFT.cur, lvl) * I.GRAFT.goldX });
  // the affix pool the child draws from: [{a (affix), both, from:'a'|'b'|'ab', src:{a, b}}] - one entry per affix group, .a the better
  // roll; src holds each parent's own roll of that group (null if it lacks it). I.graft flips a coin between src.a / src.b for shared groups
  I.graftPool = (a, b) => { const m = new Map();
    for (const [it, tag] of [[a, 'a'], [b, 'b']]) for (const af of it.aff) { const g = D.affixes[af.id].group, o = m.get(g);
      if (!o) m.set(g, { a: af, both: false, from: tag, src: { a: null, b: null, [tag]: af } }); else { o.both = true; o.from = 'ab'; o.src[tag] = af; if (af.tier > o.a.tier || (af.tier === o.a.tier && Math.abs(af.v) > Math.abs(o.a.v))) o.a = af; } }
    return [...m.values()]; };
  // result: { child, mutated, wild, pool, base:'a'|'b', parents:[a, b] }; each pool entry gets took (1 if inherited), why (if not:
  // 'roll' = lost the dice, 'base' = cannot roll on the child's base, 'full' = no prefix/suffix room left), min (1 if only taken to
  // reach GRAFT.min) and kid (the child's copy, so a mutation shows on the right line)
  I.graft = (a, b, rng = Math.random) => {
    const fromA = rng() < .5, base = fromA ? a.base : b.base, ilvl = Math.max(a.ilvl, b.ilvl), child = { uid: ++UID, base, slot: a.slot, rar: 2, ilvl, imp: I.implicits(base), aff: [], graft: 1 };
    const pool = I.graftPool(a, b).map(e => Object.assign({ r: rng() }, e, e.both ? { a: rng() < .5 ? e.src.a : e.src.b } : null)).sort((x, y) => x.r - y.r), mx = B.MAXAFF[2], cnt = { p: 0, s: 0 }, take = e => { const af = e.a; if (!I.affixFits(D.affixes[af.id], base)) { e.why = 'base'; return false; } if (cnt[af.kind] >= (af.kind === 'p' ? mx[0] : mx[1])) { e.why = 'full'; return false; } cnt[af.kind]++; e.kid = Object.assign({}, af); child.aff.push(e.kid); e.took = 1; e.why = null; return true; };
    for (const e of pool) if (rng() < (e.both ? I.GRAFT.both : I.GRAFT.inherit)) take(e); else e.why = 'roll';
    for (const e of pool) { if (child.aff.length >= I.GRAFT.min) break; if (!e.took && take(e)) e.min = 1; }
    const res = { child, mutated: null, wild: null, pool, base: fromA ? 'a' : 'b', parents: [a, b] };
    if (child.aff.length && rng() < I.GRAFT.mutate) { const af = child.aff[(rng() * child.aff.length) | 0], d = D.affixes[af.id];
      if (d.curve !== 'one' && af.tier < B.tierFor(ilvl)) { af.tier++; af.v = affVal(d, af.tier, child.slot); res.mutated = af; } }
    if (rng() < I.GRAFT.wild && I.addAffix(child)) res.wild = child.aff[child.aff.length - 1];
    rareName(child); return res; };

  // maps (LW.Maps) are bag items too: every item function hands them over
  // LOCAL defences: on an item whose base already has Armour / Ward, '+x to Armour' and 'x% increased Armour' (affix or unique mod)
  // modify that base line instead of the character total: shown as one bigger number on the implicit, never as separate stats.
  const LOCAL = { armour: 'incArmour', ward: 'incWard' };
  I.localStats = it => { const out = {}; if (it.map || !it.imp) return out;
    for (const d in LOCAL) { if (!it.imp[d]) continue; const inc = LOCAL[d]; let flat = it.imp[d], pct = 0, mod = false;
      const add = (k, v) => { if (k === d) { flat += v; mod = true; } else if (k === inc) { pct += v; mod = true; } };
      for (const a of it.aff) add(a.stat, a.v); if (it.mods) for (const k in it.mods) add(k, it.mods[k]);
      out[d] = { v: Math.round(flat * (1 + pct / 100)), mod }; }
    return out; };
  I.isLocal = (it, stat) => { if (!it.imp) return false; for (const d in LOCAL) if ((stat === d || stat === LOCAL[d]) && it.imp[d]) return true; return false; };
  I.stats = it => { if (it.map) return {}; const s = Object.assign({}, it.imp); for (const a of it.aff) s[a.stat] = (s[a.stat] || 0) + a.v; if (it.mods) for (const k in it.mods) { if (k.startsWith('ks_')) s[k] = it.mods[k]; else s[k] = (s[k] || 0) + it.mods[k]; }
    const loc = I.localStats(it); for (const d in loc) { s[d] = loc[d].v; delete s[LOCAL[d]]; } return s; };
  I.baseName = it => LW.t('base.' + it.base);
  I.name = it => {
    if (it.map) return LW.Maps.itemName(it);
    if (it.rar === 3 && it.uq) return LW.t('unique.' + it.uq + '.name');
    if (it.rar === 2 && it.name) { const T = LW.TEXT.rareName; return T.a[it.name[0] % T.a.length] + ' ' + T.b[it.slot][it.name[1] % T.b[it.slot].length]; }
    if (it.rar === 1) { const p = it.aff.find(a => a.kind === 'p'), s = it.aff.find(a => a.kind === 's'); return [p && LW.t('affix.' + p.id), I.baseName(it), s && LW.t('affix.' + s.id)].filter(Boolean).join(' '); }
    return I.baseName(it);
  };
  I.value = it => it.map ? LW.Maps.value(it) : B.itemValue(it);
  I.buyPrice = it => (it.map ? LW.Maps.value(it) : B.itemValue(it)) * 5;
  // tooltip lines [{t, c}]
  // adv (Alt held): each affix gets a line with prefix/suffix, its name, tier and the roll range of that tier; uniques show mod ranges
  const LOCALC = '#4f86d8';   // darker blue: a base line raised by local mods
  I.tooltip = (it, adv) => {
    if (it.map) return LW.Maps.tooltip(it, adv);
    const U = LW.UIC, L = [], rc = U.rar[it.rar], fmt = r => r[0] === r[1] ? String(r[0]) : r[0] + ' to ' + r[1];
    L.push({ t: I.name(it), c: rc }); if (it.rar >= 2) L.push({ t: I.baseName(it), c: rc });
    L.push({ t: LW.t('slot.' + it.slot) + '  ' + LW.t('itemUi.ilvl', { n: it.ilvl }), c: U.dim });
    { const rq = I.req(it), pl = LW.G && LW.G.p ? LW.G.p.lvl : 999; if (rq > 1) L.push({ t: LW.t('itemUi.req', { n: rq }), c: rq > pl ? U.red : U.dim }); }
    const imp = Object.keys(it.imp), loc = I.localStats(it); if (imp.length) { for (const k of imp) { const lc = loc[k]; L.push({ t: LW.statLine(k, lc ? lc.v : it.imp[k]), c: lc && lc.mod ? LOCALC : '#c8c0e0' }); } L.push({ t: '-', c: U.goldLo, sep: 1 }); }
    if (adv && it.aff.length) L.push({ t: LW.t('itemUi.advHead', { best: I.tierLabel(B.tierFor(it.ilvl)) }), c: U.dim });
    const affs = adv ? it.aff.slice().sort((a, b) => (a.kind === 'p' ? 0 : 1) - (b.kind === 'p' ? 0 : 1)) : it.aff;
    for (const a of affs) { const lo = I.isLocal(it, a.stat); if (lo && !adv) continue;   // local defences are already folded into the base line (Alt still lists them)
      L.push({ t: LW.statLine(a.stat, a.v), c: lo ? '#5a6a98' : U.blue }); const af = D.affixes[a.id]; if (adv && LW.statNote(a.stat)) L.push({ t: '  ' + LW.statNote(a.stat), c: '#7a7090' });
      if (adv && af) L.push({ t: '  ' + LW.t(a.kind === 'p' ? 'itemUi.prefix' : 'itemUi.suffix') + ' "' + LW.t('affix.' + a.id) + '"  ' + (af.curve === 'one' ? '' : I.tierLabel(a.tier) + '  ') + '(' + fmt(I.affRange(af, a.tier, it.slot)) + ')', c: '#7a7090' }); }
    if (it.mods) { const um = (D.uniques[it.uq] || {}).mods || {}; for (const k in it.mods) { if (I.isLocal(it, k) && !adv) continue; L.push({ t: k.startsWith('ks_') ? LW.t('stat.' + k) : LW.statLine(k, it.mods[k]), c: k.startsWith('ks_') ? U.goldHi : '#f0a060' }); if (adv && LW.statNote(k)) L.push({ t: '  ' + LW.statNote(k), c: '#7a7090' });
        if (adv && Array.isArray(um[k])) L.push({ t: '  (' + fmt(um[k]) + ')', c: '#7a7090' }); } L.push({ t: LW.t('unique.' + it.uq + '.flavor'), c: U.dim }); }
    return L;
  };
  const icCache = {};
  I.icon = it => { if (it.map) return LW.Maps.icon(it); const id = it.uq ? D.uniques[it.uq].icon : D.bases[it.base].icon, S = LW.SPR[id] || LW.SPR[D.bases[it.base].icon]; if (S) return S.f[0];
    return icCache[it.slot] || (icCache[it.slot] = (() => { const c = LW.mk(16, 16), g = c.getContext('2d'); LW.rect(g, 3, 3, 10, 10, '#6a5a80'); LW.frame(g, 3, 3, 10, 10, '#1a1020'); return c; })()); };
  I.curIcon = id => { const c = D.currency[id], S = c && LW.SPR[c.icon]; return S ? S.f[0] : null; };
  I.rollCurrency = lvl => wpick(D.curOrder.filter(id => D.currency[id].minLvl <= lvl).map(id => [id, D.currency[id].w])) || 'transmute';
  I.curPrice = (id, lvl) => B.curPrice(D.currency[id].price, lvl);

  // ---------------------------------------------------------- crafting: craft(item, curId, playerLevel) -> {ok, msg}
  const ok = msg => ({ ok: true, msg }), no = msg => ({ ok: false, msg });
  I.craft = (it, cur, plvl) => {
    if (it.map) return LW.Maps.craft(it, cur);
    const T = k => LW.t('craft.' + k), u = it.rar === 3;
    if (u && cur !== 'divine') return no(T('unique'));
    switch (cur) {
      case 'transmute': if (it.rar !== 0) return no(T('needNormal')); it.rar = 1; it.aff = []; rollAffixes(it); return ok(T('done'));
      case 'alchemy': if (it.rar !== 0) return no(T('needNormal')); it.rar = 2; it.aff = []; rollAffixes(it); rareName(it); return ok(T('done'));
      case 'augment': { if (it.rar !== 1) return no(T('needMagic')); const r = room(it); if (r.p <= 0 && r.s <= 0) return no(T('full')); return I.addAffix(it) ? ok(T('done')) : no(T('full')); }
      case 'regal': if (it.rar !== 1) return no(T('needMagic')); it.rar = 2; rareName(it); I.addAffix(it); return ok(T('done'));
      case 'chaos': if (it.rar !== 1 && it.rar !== 2) return no(T('needMagicRare')); it.aff = []; rollAffixes(it); if (it.rar === 2) rareName(it); return ok(T('done'));
      case 'exalt': { if (it.rar !== 2) return no(T('needRare')); if (it.aff.length >= 6) return no(T('full')); return I.addAffix(it) ? ok(T('done')) : no(T('full')); }
      case 'annul': if ((it.rar !== 1 && it.rar !== 2) || !it.aff.length) return no(T('needAffix')); it.aff.splice((Math.random() * it.aff.length) | 0, 1); return ok(T('done'));
      case 'scour': if (it.rar !== 1 && it.rar !== 2) return no(T('needMagicRare')); it.rar = 0; it.aff = []; delete it.name; return ok(T('done'));
      case 'divine': if (u) { it.mods = rollMods(D.uniques[it.uq]); return ok(T('done')); } if (!it.aff.length) return no(T('needAffix'));
        for (const a of it.aff) { const af = D.affixes[a.id]; a.v = affVal(af, a.tier, it.slot); } return ok(T('done'));
    }
    return no('?');
  };
  I.vendorStock = lvl => { const out = []; for (let i = 0; i < 14; i++) { const r = Math.random(); out.push(I.gen({ ilvl: lvl, rar: r < .5 ? 0 : r < .88 ? 1 : 2 })); } return out; };
})();
