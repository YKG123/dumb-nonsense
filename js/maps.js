'use strict';
// ============================================================ LW.Maps — the endgame: maps, each opening one of 146 areas, each area bearing an ancient sigil.
// Data: js/data/maps.js (LW.MAPDATA), sigil per area: js/data/map_sigils.js (tools/sigil_maps.html), sigils: js/sigils.js (LW.Sigils),
// text: js/text/en_maps.js.
//
// LW.Maps.gen({tier, rar, area})   new map item                 LW.Maps.area(item)   its deterministic recipe (theme, layout, ruler, sigil)
// LW.Maps.open(item)                consume it and travel in     LW.Maps.leave()      back to the camp it was opened from
// LW.Maps.unlocked()                Rune Gates awake? (campaign done)       LW.Maps.sigilOf(areaId)   the sigil an area bears
// Hooks called by the engine: onSpawn(e) (combat.spawnEnemy), onLoot(e) (combat.dropLoot), onKill(e) (game.onKill, in a map),
//   onEnter(Z) (game.enterZone), update(dt) (game.updatePlay), complete(e) (game.onKill of the map boss), placeGate(Z) (camps).
// (2026-12-04: no more two-theme remix, fused props, rune shrines or nine runes: every map is one whole area.)
(function () {
  const D = LW.MAPDATA, U = () => LW.UIC, G = () => LW.G, P = () => LW.G.p;
  const clamp = LW.clamp, lerp = LW.lerp, SG = LW.Sigils;
  const SIGCOL = '#f0e4c8', SIGGLOW = '#c8a868';

  // ================================================================ map items
  const M = LW.Maps = { active: null };
  M.isMap = it => !!(it && it.map);
  // a boss ruling a map goes by a generic name (maps.boss.<id>) and is titled as an echo of the campaign zone it came from
  M.bossName = id => LW.has('maps.boss.' + id) ? LW.t('maps.boss.' + id) : LW.t('boss.' + id + '.name');
  M.bossTitle = id => { for (const k in LW.ZONES) { const z = LW.ZONES[k]; if (!z.map && (z.boss === id || z.mini === id)) return LW.t('maps.bossTitle', { zone: LW.t('zone.' + k + '.name') }); } return LW.has('boss.' + id + '.title') ? LW.t('boss.' + id + '.title') : ''; };   // map-only rulers keep their own title
  // areas + sigils
  const areaOk = id => !!(LW.Themes && LW.Themes.all[id]);
  M.areas = () => D.AREA_IDS.filter(areaOk);
  let sigOf = null;
  M.sigilOf = id => { if (!sigOf) { sigOf = {}; for (const s in LW.MAP_SIGILS || {}) for (const a of LW.MAP_SIGILS[s]) sigOf[a] = s; } return sigOf[id] || null; };
  M.mapsOf = sig => (LW.MAP_SIGILS && LW.MAP_SIGILS[sig]) || [];
  // the area a map opens (old map items from the remix days get one from their seed, kept on the item)
  M.areaId = it => { if (!it.area || !D.AREA_IDS.includes(it.area)) { const A = M.areas(); it.area = A[(it.seed >>> 0) % A.length]; delete it.sigil; it.aff = (it.aff || []).filter(a => D.MODS[a.id]); for (const a of it.aff) delete a.rune; }
    if (it.tier < 10 && it.tier !== LW.Atlas.tier(it.area)) { it.tier = LW.Atlas.tier(it.area); it.ilvl = D.level(it.tier); }   // tiers 1-9 are fixed per sigil (js/data/atlas.js); older maps take their area's
    return it.area; };
  M.side = it => LW.Atlas.side(M.areaId(it));   // 'L' light world (tablet) | 'D' dark world (seal): the AREA's world
  M.world = it => it.tier >= 10 ? 'X' : M.side(it);   // the map's: tier 10 maps belong to neither ('X', a fused tablet-seal)
  M.sigil = it => M.sigilOf(M.areaId(it));
  function rollMod(id, tier, rng) { const m = D.MODS[id], u = (tier - 1) / 9; let v = m.lo === m.hi ? m.lo : Math.round(lerp(m.lo, m.hi, u) * (.9 + rng() * .2)); if (v === 0) v = Math.sign(m.hi) || 1;
    const a = { id, v }; if (m.el) a.el = D.ELEMS[(rng() * 4) | 0]; return a; }
  function addMods(it, n, rng) { const ids = Object.keys(D.MODS); for (let i = 0; i < n; i++) { const free = ids.filter(id => !it.aff.some(a => a.id === id)); if (!free.length) return;
      const id = LW.wpick(free.map(k => [k, D.MODS[k].w || 1]), rng); it.aff.push(rollMod(id, it.tier, rng)); } }
  // the tier comes with the area (1-9, fixed per sigil); tier 10 can be any area. {tier} alone: a random area of that tier.
  M.gen = (o = {}) => { const seed = (Math.random() * 1e9) | 0, rar = o.rar === undefined ? LW.wpick([[0, 6], [1, 3], [2, 1]]) : o.rar, A = M.areas(), At = LW.Atlas;
    let area = o.area && A.includes(o.area) ? o.area : null, tier = clamp(Math.round(o.tier || 0), 0, D.TIERS);
    if (!area) { const pool = tier && tier < 10 ? At.ofTier(tier).filter(a => A.includes(a)) : A; area = pool.length ? pool[(Math.random() * pool.length) | 0] : A[(Math.random() * A.length) | 0]; }
    if (tier !== 10) tier = At.tier(area);
    const it = { uid: 'm' + seed.toString(36), map: true, slot: 'map', rar, tier, ilvl: D.level(tier), seed, area, aff: [] };
    if (rar) addMods(it, LW.wpick(D.MODCOUNT[rar]), Math.random); return it; };
  M.atlasBonus = it => G().prog ? LW.Atlas.bonusFor(M.areaId(it), it.tier) : 0;   // completing a world: quantity on its maps (T10: both)
  M.quant = it => Math.round(D.RARQ[it.rar] + it.aff.length * D.QUANT(it.tier) + M.atlasBonus(it));
  M.packSize = it => Math.round(it.aff.reduce((n, a) => n + ((D.MODS[a.id] && D.MODS[a.id].ps) || 0), 0) * D.PS_TIER(it.tier));   // reward: bigger packs
  M.rarity = it => Math.round((D.RARQ[it.rar] + it.aff.length * D.QUANT(it.tier)) * 1.5);
  const campZones = id => Object.keys(LW.ZONES).map(k => LW.ZONES[k]).filter(z => z.theme === id && !z.map && !z.dev);
  const NOTPL = { camp: 1, arena: 1 };
  // the recipe, deterministic from the seed
  M.area = it => { if (it._area && it._area.id === it.area) return it._area; const id = M.areaId(it), rng = LW.RNG(it.seed), pick = a => a[(rng() * a.length) | 0], def = D.AREA_DEFS[id];
    const base = { seed: (it.seed % 9973) + 7, bossR: D.BOSS_ROOM_R || 9, endgame: true };
    let layout = null;
    if (def && def.layout) layout = Object.assign({}, def.layout, base);
    else { // a campaign area: its zone's own template, unless that zone is a camp / an arena / a fixed-size template
      const z = campZones(id).find(z => z.layout && !NOTPL[z.layout.type] && !(z.layout.mapdef && LW.MAPDEFS && LW.MAPDEFS[z.layout.mapdef] && LW.MAPDEFS[z.layout.mapdef].size));
      if (z) layout = Object.assign({}, z.layout, base, z.layout.mapdef ? { sizeMul: D.MAPDEF_SIZE[z.layout.mapdef] || 1 } : {});
      else layout = Object.assign({}, pick(D.LAYOUTS), base); }   // (not another area's drawn template: its landmarks would come along)
    const own = def && def.bosses ? def.bosses.filter(b => LW.BOSSES[b]) : [];
    const home = campZones(id).map(z => z.boss || z.mini).filter(b => b && D.BOSSES.includes(b) && LW.BOSSES[b]);
    const nat = !own.length && D.CAMP_RULERS && LW.BOSSES[D.CAMP_RULERS[id]] ? D.CAMP_RULERS[id] : null;   // a campaign map's native ruler
    const r0 = rng(), boss = own.length ? own[(r0 * own.length) | 0] : nat ? (home.length && r0 < D.CAMP_OWN ? home[0] : nat) : home.length && r0 < D.OWN_BOSS ? home[0] : pick(D.BOSSES.filter(b => LW.BOSSES[b]));
    Object.defineProperty(it, '_area', { value: { id, theme: id, layout, boss, sigil: M.sigilOf(id) }, enumerable: false, configurable: true });
    return it._area; };
  M.name = it => LW.t('maps.area.' + M.areaId(it));
  M.itemName = it => LW.t('maps.itemName', { name: M.name(it) });   // the item: 'Freezer Map' (the area itself stays 'Freezer')
  M.value = it => Math.round(20 * it.tier * [1, 2, 4][it.rar]);
  const modText = a => LW.t('maps.mod.' + a.id, { v: a.v, a: Math.abs(a.v), el: a.el ? LW.t('maps.el.' + a.el) : '' });
  const SIDECOL = { a: '#e0c080', m: '#e08070', p: '#80b8f0' };

  // icon: an inscribed stone tablet, tinted by tier, the sigil glowing in the rarity colour
  const icoCache = {};
  // one tablet colour per tier (dark -> light), cool and dull at T1 heating up to blood red at T10, so tiers read at a glance
  const TIERCOL = M.TIERCOL = [['#1c1814', '#3e362c', '#6e6250', '#b0a088'], ['#141c24', '#34404c', '#66788a', '#b8c8d8'], ['#0c2014', '#1e4a2c', '#3e8a52', '#9ce0a8'],
    ['#082224', '#145056', '#2a9098', '#90e8ec'], ['#0c1636', '#1c3678', '#3a68c8', '#a0c4ff'], ['#1c0c34', '#3e1c70', '#7a44c0', '#d0a8ff'],
    ['#2c0828', '#641a5c', '#b03aa0', '#f8a0e8'], ['#2a2008', '#6a5420', '#b89a48', '#f8e090'], ['#301404', '#7a3810', '#d06a20', '#ffc080'], ['#3a0c14', '#7a1c24', '#d03a3a', '#ff9080']];
  // light world maps are upright tablets, dark world maps round seals (LW.Atlas.paintShape): colour = tier, shape = world
  M.icon = it => { const sg = M.sigil(it), side = M.world(it), k = sg + it.tier + it.rar + side; if (icoCache[k]) return icoCache[k]; const c = LW.mk(16, 16), g = c.getContext('2d');
    const ramp = TIERCOL[clamp(it.tier, 1, TIERCOL.length) - 1];
    const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    LW.Atlas.paintShape(g, side, ramp);
    const col = it.rar ? U().rar[it.rar] : '#8fd8f8'; SG.draw(g, sg, 3, 3, 10, ramp[0]); SG.draw(g, sg, 2, 2, 10, col);   // carved groove + lit glyph
    // tier badge, bottom-right: a dark plate with the tier number in the tablet's own light colour
    const ts = String(it.tier), bw = ts.length * 4 + 1; R(16 - bw - 1, 9, bw + 1, 7, '#05040a'); R(16 - bw, 10, bw - 1, 5, ramp[0]);
    LW.tx(g, ts, 16 - bw + 1, 10, ramp[3]);
    if (SG.ready) icoCache[k] = c; return c; };   // (not cached before the sigil atlas has decoded)

  // tooltip lines
  M.tooltip = (it, adv) => { M.tidy(it); const Uc = U(), L = [], a = M.area(it);
    L.push({ t: M.itemName(it), c: Uc.rar[it.rar] });
    L.push({ t: LW.t('maps.tip.head', { t: it.tier, l: D.level(it.tier) }), c: Uc.dim });
    { const w = M.world(it); L.push({ t: LW.t('maps.atlas.' + (w === 'X' ? 'both' : w === 'D' ? 'dark' : 'light')), c: w === 'X' ? '#ff9080' : w === 'D' ? '#a090d0' : '#e0c080' }); }
    L.push({ t: '', h: 26, w: 26, draw(ctx, x, y) { SG.draw(ctx, a.sigil, x, y, 24, SIGCOL, { glow: SIGGLOW }); } });
    L.push({ t: '-', c: Uc.goldLo, sep: 1 });
    if (!it.aff.length) L.push({ t: LW.t('maps.tip.noMods'), c: Uc.dim });
    for (const m of it.aff) L.push({ t: modText(m), c: Uc.blue });
    L.push({ t: '-', c: Uc.goldLo, sep: 1 });
    L.push({ t: LW.t('maps.tip.quant', { v: M.quant(it) }), c: Uc.goldHi }); L.push({ t: LW.t('maps.tip.rarity', { v: M.rarity(it) }), c: Uc.goldHi });
    if (M.packSize(it)) L.push({ t: LW.t('maps.tip.packSize', { v: M.packSize(it) }), c: Uc.goldHi });
    if (M.atlasBonus(it)) L.push({ t: LW.t('maps.tip.atlasBonus', { v: M.atlasBonus(it) }), c: Uc.dim });
    if (adv) L.push({ t: LW.t('maps.tip.boss', { name: M.bossName(a.boss) }), c: '#7a7090' });
    L.push({ t: LW.t('maps.tip.use'), c: Uc.dim }); return L; };

  // crafting with the normal reagents
  M.craft = (it, cur) => { const T = k => LW.t('maps.craft.' + k), ok = msg => ({ ok: true, msg }), no = msg => ({ ok: false, msg }), rng = Math.random, cnt = r => LW.wpick(D.MODCOUNT[r]);
    switch (cur) {
      case 'transmute': if (it.rar) return no(T('needNormal')); it.rar = 1; addMods(it, cnt(1), rng); return ok(T('done'));
      case 'alchemy': if (it.rar) return no(T('needNormal')); it.rar = 2; addMods(it, cnt(2), rng); return ok(T('done'));
      case 'augment': if (it.rar !== 1 || it.aff.length >= 2) return no(T('full')); addMods(it, 1, rng); return ok(T('done'));
      case 'regal': if (it.rar !== 1) return no(T('needMagic')); it.rar = 2; addMods(it, 1, rng); return ok(T('done'));
      case 'chaos': if (it.rar !== 2) return no(T('needRare')); it.aff = []; addMods(it, cnt(2), rng); return ok(T('done'));
      case 'exalt': if (it.rar !== 2 || it.aff.length >= 6) return no(T('full')); addMods(it, 1, rng); return ok(T('done'));
      case 'annul': if (!it.aff.length) return no(T('needMods')); it.aff.splice((rng() * it.aff.length) | 0, 1); return ok(T('done'));
      case 'scour': if (!it.rar) return no(T('needMods')); it.rar = 0; it.aff = []; return ok(T('done'));
      case 'divine': if (!it.aff.length) return no(T('needMods')); it.aff = it.aff.map(a => Object.assign(rollMod(a.id, it.tier, rng), a.el ? { el: a.el } : {})); return ok(T('done'));
    } return no(T('nothing')); };
  // old map items still carry mods that no longer exist / a rune per mod: drop the dead ones
  M.tidy = it => { if (it && it.map && it.aff.some(a => !D.MODS[a.id] || a.rune)) { it.aff = it.aff.filter(a => D.MODS[a.id]); for (const a of it.aff) delete a.rune; M.areaId(it); } return it; };

  // ================================================================ the area
  const modsOf = it => { const o = {}; for (const a of it.aff) o[a.id] = a; return o; };
  // the map's theme: the area's own theme, whole (fog, live fx, mirrors, beams, weather), registered per map for its portal colour
  function buildTheme(it) { const a = M.area(it), id = 'map_' + it.uid, A = LW.Themes.get(a.theme);
    const th = Object.assign({}, A, { props: A.props.slice(), portal: A.portal || LW.Themes.portalCol(A) || '#ffb060' }); delete th._portal; LW.Themes.reg(id, th); return id; }
  // enemies: the area's own campaign zones (+ the zones of their act when those have none), `like` themes, `extra`
  function packTable(a) { const t = {}, def = D.AREA_DEFS[a.id] || {}, like = def.like || [], add = z => { for (const [id, w] of z.packs.table) if (LW.ENEMIES[id]) t[id] = (t[id] || 0) + w; };
    for (const [id, w] of def.extra || []) if (LW.ENEMIES[id]) t[id] = (t[id] || 0) + w;
    const Z = Object.values(LW.ZONES).filter(z => z.packs && !z.map && !z.dev);
    for (const z of Z) if (z.theme === a.theme || like.includes(z.theme)) add(z);
    if (Object.keys(t).length < 3) { const acts = new Set(campZones(a.theme).map(z => z.act + (z.side || ''))); for (const z of Z) if (acts.has(z.act + (z.side || ''))) add(z); }
    if (Object.keys(t).length < 3) { const rng = LW.RNG(a.layout.seed); for (let i = 0; i < 2; i++) add(Z[(rng() * Z.length) | 0]); }
    return Object.entries(t); }

  M.unlocked = () => { const g = G(); if (!g.prog) return false; const F = g.prog.flags; return !!(F.campaignDone || F.boss_a8boss2); };
  M.atlas = () => { const pr = G().prog, at = pr.atlas || (pr.atlas = { done: {}, best: 0, total: 0 }); at.sig = at.sig || {}; at.areas = at.areas || {}; at.t10 = at.t10 || {}; return at; };
  // open a map: consume it, register its theme + a zone def, travel in
  M.open = it => { const g = G(), p = P(), i = p.bag.indexOf(it); if (i >= 0) p.bag[i] = null; else if (!(LW.Stash && LW.Stash.remove(it))) return false;
    for (const k in LW.ZONES) if (LW.ZONES[k].map) delete LW.ZONES[k];
    M.tidy(it); it.ilvl = D.level(it.tier); const a = M.area(it), mods = modsOf(it), id = 'map_' + it.uid, theme = buildTheme(it), L = it.ilvl;
    const pk = { n: 16, size: [3, 6], table: packTable(a), magic: .16, rare: .05 };
    const psz = M.packSize(it); if (mods.packs) pk.n = Math.round(pk.n * (1 + mods.packs.v / 100)); if (psz) pk.size = pk.size.map(s => Math.round(s * (1 + psz / 100)));
    if (mods.rares) { pk.magic *= 1 + mods.rares.v / 100; pk.rare *= 1 + mods.rares.v / 100; }
    const pstats = {}; for (const m of it.aff) { const d = D.MODS[m.id]; if (d.side === 'p' && d.stat) pstats[d.stat] = (pstats[d.stat] || 0) + m.v; }
    const def = { id, act: 5, lvl: L, theme, map: true, mapItem: it, mods, pstats, quant: M.quant(it), rarity: M.rarity(it), layout: a.layout, packs: pk, mini: a.boss, boss: null,
      prev: g.prog.mapHub = (g.zone && !g.zone.map ? g.zid : g.prog.mapHub || 'a8camp'), next: null, story: null, music: 'eclipse' };
    LW.ZONES[id] = def; LW.addText({ zone: { [id]: { name: M.name(it), sub: LW.t('maps.sub', { t: it.tier }) } } });
    M.active = def; vdefs = {}; LW.Game.travel(id, 'map'); return true; };
  // dev: a fresh map of area `area`, optionally with a forced ruler, opened at once
  M.devSig = (area, tier, boss) => { if (!M.areas().includes(area)) { console.warn('devSig: no area', area); return false; }
    const it = M.gen({ tier, rar: 0, area }), a = M.area(it); if (boss && LW.BOSSES[boss]) a.boss = boss; const b = LW.Game.bagFree(); if (b < 0) return false; P().bag[b] = it; return M.open(it); };
  M.leave = () => LW.Game.travel(G().prog.mapHub || 'a8camp', 'map');
  // online co-op (js/net.js): another player opened this map; rebuild its look here from the map item (deterministic) and register it
  M.adopt = def => { if (!def || !def.map || !def.mapItem) return; for (const k in LW.ZONES) if (LW.ZONES[k].map && k !== def.id) delete LW.ZONES[k];
    def.theme = buildTheme(def.mapItem); LW.ZONES[def.id] = def; LW.addText({ zone: { [def.id]: { name: M.name(def.mapItem), sub: LW.t('maps.sub', { t: def.mapItem.tier }) } } });
    M.active = def; vdefs = {}; };

  // ---- monsters: map modifiers (called from Combat.spawnEnemy before AI init)
  let vdefs = {};
  M.onSpawn = e => { const z = G().zone; if (!z || !z.map) return; if (G().mapDrop) G().mapDrop.late = (G().mapDrop.late || []).concat(e);   /* spawned after entry: weighed in onLoot once its rarity is final */ const a = M.area(z.mapItem), md = z.mods;
    let d = vdefs[e.id]; if (!d) { d = Object.assign({}, e.def, { intro: null, outro: null });
      if (md.proj && d.atk && (d.ai === 'ranged' || d.ai === 'turret')) d.atk = Object.assign({}, d.atk, { count: (d.atk.count || 1) + 1 });
      if (md.explode && !d.onDeath) d.onDeath = { explode: { r: 1.4, mult: md.explode.v / 100 } };
      if (e.boss && e.id === a.boss && d.phases) d.phases = d.phases.map(ph => Object.assign({}, ph, { moves: ph.moves.map(m => m.use === 'enrage' ? Object.assign({}, m, { dmgMult: 1 }) : m) }));
      vdefs[e.id] = d; }
    e.def = d; let life = 1;
    if (md.mLife) life *= 1 + md.mLife.v / 100; if (md.mDmg) e.dmg *= 1 + md.mDmg.v / 100;
    if (md.mSpeed) e.sp *= 1 + md.mSpeed.v / 100; if (md.mRes) for (const el of D.ELEMS) e.res[el] = (e.res[el] || 0) + md.mRes.v;
    if (md.rareLife && e.rar === 2) life *= 1 + md.rareLife.v / 100;
    // map-wide monster affixes (js/data/mods.js), the same effects AI.applyMods gives a magic monster
    if (!e.boss) for (const k in md) { const af = D.MODS[k] && D.MODS[k].aff, F = af && LW.MODS[af]; if (!F || e.mods.includes(af)) continue; e.mods.push(af);
      if (F.hp) life *= F.hp; if (F.dmg) e.dmg *= F.dmg; if (F.sp) e.sp *= F.sp; if (F.size) { e.size = (e.size || 1) * F.size; e.r *= F.size; } if (F.res) for (const el of D.ELEMS) e.res[el] = (e.res[el] || 0) + F.res; }
    if (e.boss && e.id === a.boss) { const B0 = LW.BOSSES[e.id]; e.mapBoss = true; e.name = M.bossName(e.id);
      life *= D.BOSS_HP / (B0.hp || 1) * (md.bossLife ? 1 + md.bossLife.v / 100 : 1); e.dmg /= (B0.dmg || 1); if (md.bossDmg) e.dmg *= 1 + md.bossDmg.v / 100; }
    e.mhp = e.hp = Math.round(e.mhp * life); };
  // ---- extra damage as an element (mElem): every monster hit on the player adds v% of itself as <el> (combat.hitPlayer)
  M.extraAs = () => { const z = G().zone, m = z && z.map && z.mods && z.mods.mElem; return m ? { el: m.el, f: m.v / 100 } : null; };
  // ---- deaths: pools of the map's element, the restless dead
  M.onKill = e => { const z = G().zone; if (!z || !z.map || e.mapBoss) return; const md = z.mods, C = LW.Combat;
    if (md.deathPool && !e.minion) { const el = md.deathPool.el, col = U().elem[el] || '#ff7030'; C.zone({ x: e.x, y: e.y, r: 1.1, dur: 3.5, friendly: false, dmg: LW.Bal.mDmg(z.lvl) * md.deathPool.v / 100, elem: el, col }); }
    if (md.revive && !e.minion && !e.boss && !e.revived && Math.random() * 100 < md.revive.v) { const id = e.id, src = { x: e.x, y: e.y, lvl: e.lvl };
      C.telegraph({ x: e.x, y: e.y, r: .6, t: 1.1, col: '#b8a0e0', fire: () => { const m = LW.AI && LW.AI.spawnNear(id, src); if (m) { m.revived = true; C.part(m.x, m.y, .4, 14, ['#b8a0e0', '#f0e4c8'], 2, .6, -2); } } }); } };

  // ---- loot: map drops (late campaign, maps)
  // inside a map: what it links to on the atlas (LW.Atlas.drop); outside (late campaign): a tier 1 map of that campaign's world
  // (A route zones: Light World, B route zones: Dark World)
  M.dropFor = L => { const z = G().zone; if (z && z.map) { const d = LW.Atlas.drop(M.areaId(z.mapItem), z.mapItem.tier); return M.gen(d); }
    return M.gen({ area: LW.Atlas.entry(LW.Atlas.worldOf(z)) }); };
  // inside a map, map drops come from a per-map budget instead of a flat per-kill chance (dense, juiced maps were raining 15+ maps):
  // the monsters share an expected count that grows with item quantity (D.MAPDROP), weighted by rarity, hard-capped per map.
  const mapW = e => e.minion || e.mapBoss ? 0 : e.rar === 3 ? 40 : e.rar === 2 ? 15 : e.rar === 1 ? 4 : 1;
  M.onLoot = e => { const g = G(), z = g.zone, B = g.mapDrop;
    if (z && z.map && B) { if (B.late) { for (const x of B.late) B.W += mapW(x); B.late = null; } const w = mapW(e); if (!w || B.n >= D.MAPDROP.trashCap) return; if (Math.random() < Math.min(1, B.exp * w / B.W)) { B.n++; LW.Combat.drop('item', e.x, e.y, M.dropFor(e.lvl)); } return; }
    if (!M.unlocked() && !(G().zone && G().zone.map)) return; const L = e.lvl; if (L < D.DROP.campaignMinLvl || e.minion || e.mapBoss) return;
    const ch = (e.rar === 3 ? .5 : e.rar === 2 ? D.DROP.rare : e.rar === 1 ? D.DROP.magic : D.DROP.normal) * (1 + ((G().zone && G().zone.quant) || 0) / 100);
    if (Math.random() < ch) LW.Combat.drop('item', e.x, e.y, M.dropFor(L)); };

  // ---- completion
  M.complete = e => { const g = G(), z = g.zone, it = z.mapItem, at = M.atlas(); if (g.mapDone) return; g.mapDone = true;
    at.done[it.tier] = (at.done[it.tier] || 0) + 1; at.best = Math.max(at.best, it.tier); at.total = (at.total || 0) + 1;
    at.areas[it.area] = (at.areas[it.area] || 0) + 1; if (it.tier >= 10) at.t10[it.area] = (at.t10[it.area] || 0) + 1;
    const n = Math.max(1, Math.min(1 + (z.mods.bossLife ? 1 : 0) + (Math.random() < D.DROP.bossExtra ? 1 : 0), D.MAPDROP.total - ((g.mapDrop && g.mapDrop.n) || 0))); for (let i = 0; i < n; i++) LW.Combat.drop('item', e.x, e.y, M.dropFor(it.ilvl));
    for (let i = 0; i < 2; i++) LW.Combat.drop('item', e.x, e.y, LW.Items.gen({ ilvl: it.ilvl, minRar: 1, mf: z.rarity }));
    LW.Combat.drop('cur', e.x, e.y, LW.Items.rollCurrency(it.ilvl));
    const first = at.areas[it.area] === 1; LW.Game.toast(LW.t('maps.done', { name: M.name(it) }), U().goldHi, 4);
    if (first) LW.Game.toast(LW.t('maps.atlasNew', { w: LW.t('maps.atlas.' + (LW.Atlas.side(it.area) === 'D' ? 'dark' : 'light')), n: LW.Atlas.count(LW.Atlas.side(it.area)), m: LW.Atlas.all().length / 2 }), '#8fd8f8', 4);
    LW.snd('level'); LW.Game.save(); };

  // ---- in-map extras: the sigil seal under the boss, ground hazards
  const ground = (fx) => LW.Combat.addFx(Object.assign({ upd() { return true; } }, fx));
  M.onEnter = Z => { const g = G(), z = g.zone; g.mapDone = false; M.hazT = 4; g.mapDrop = null; if (!z || !z.map) { M.active = null; return; } M.active = z;
    { const MD = D.MAPDROP; let W = 0; for (const e of g.en) W += mapW(e); g.mapDrop = { W: Math.max(1, W), n: 0, exp: clamp(MD.base + (z.quant || 0) * MD.perQuant, MD.base, MD.trashCap) }; }
    const a = M.area(z.mapItem);
    // the seal under the boss: the map's sigil chalked on the ground inside two slowly breathing rings
    const bs = Z.bossSpot || Z.exit; if (bs) ground({ x: bs.x, y: bs.y, ground(f, ctx) { const [sx, sy] = LW.World.w2s(bs.x, bs.y), R = 40, pul = .8 + .2 * Math.sin(f.t * 1.3);
        ctx.globalAlpha = .5 * pul; LW.ering(ctx, sx, sy, R + 10, (R + 10) / 2, '#c8a868', 3); LW.ering(ctx, sx, sy, R - 4, (R - 4) / 2, '#6a5030'); ctx.globalAlpha = 1;
        ctx.save(); ctx.translate(sx, sy); ctx.scale(1, .5); SG.draw(ctx, a.sigil, -30, -30, 60, SIGCOL, { glow: SIGGLOW, alpha: g.mapDone ? .3 : .85 * pul }); ctx.restore(); },
      light() { if (!g.mapDone) LW.Light.add(bs.x, bs.y, .2, 70, '#c8a868', .4); } }); };
  M.update = dt => { const g = G(), z = g.zone, p = P(); if (!z || !z.map) return;
    const hz = z.mods.hazard; if (hz && !g.mapDone) { M.hazT -= dt; if (M.hazT <= 0) { M.hazT = 5 + Math.random() * 3; const x = p.x + LW.rnd(1.2, -1.2), y = p.y + LW.rnd(1.2, -1.2), el = hz.el, col = U().elem[el] || '#ff7030';
      if (!LW.World.cur.blocked(x, y, .2)) LW.Combat.telegraph({ x, y, r: 1.3, t: 1, col, fire: () => LW.Combat.zone({ x, y, r: 1.3, dur: 4, friendly: false, dmg: LW.Bal.mDmg(z.lvl) * hz.v / 100, elem: el, col }) }); } } };

  // ================================================================ the Rune Gate (camps, after the campaign)
  let gateSpr = null;
  function gateSprite() { if (gateSpr) return gateSpr; const arch = LW.SPR.prop_ruinarch, alt = LW.SPR.prop_altar; if (!arch || !alt) return 'prop_portal';
    const A = arch.f[0], B = alt.f[0], W = Math.max(A.width, B.width) + 4, H = A.height + 4, c = LW.mk(W, H), g = c.getContext('2d');
    g.drawImage(A, (W - A.width) >> 1, 0); g.drawImage(B, (W - B.width) >> 1, H - B.height);
    SG.draw(g, 'ancientrune', (W >> 1) - 5, 2, 10, '#8fd8f8');
    LW.Sprites.regCanvas('prop_runegate', [c], { light: ['#8fd8f8', 46, .55] }); if (SG.ready) gateSpr = 'prop_runegate'; return 'prop_runegate'; }
  M.placeGate = Z => { const g = G(); g.gate = null; if (!M.unlocked()) return; const s = LW.Camp.spots(Z).gate, at = { x: s.x, y: s.y };   // fixed spot shared with the stash / loom layout (ui/camp.js)
    const spr = gateSprite(); LW.World.addProp({ spr, x: at.x, y: at.y, r: .7, dyn: true, light: ['#8fd8f8', 46, .55] }); g.gate = at;
    // a few sigils orbiting above the gate (a different handful every visit)
    const orb = []; for (let i = 0; i < 7; i++) orb.push(SG.ids[(Math.random() * SG.ids.length) | 0]);
    ground({ x: at.x, y: at.y, over(f, ctx) { const [sx, sy] = LW.World.w2s(at.x, at.y, 2.6); orb.forEach((r, i) => { const ang = f.t * .5 + i / orb.length * 6.283, x = sx + Math.cos(ang) * 22, y = sy + Math.sin(ang) * 7; SG.draw(ctx, r, Math.round(x) - 5, Math.round(y) - 5, 10, '#8fd8f8', { alpha: .45 + .35 * Math.sin(ang) }); }); } });
    // first wake: starter maps
    const F = g.prog.flags; if (!F.mapStarter) { F.mapStarter = 1; for (let i = 0; i < D.STARTER; i++) { const b = LW.Game.bagFree(); if (b >= 0) P().bag[b] = M.gen({ area: LW.Atlas.entry(LW.Atlas.worldOf(null)), rar: i === 2 ? 1 : 0 }); }   // starters: the world of the route you finished on
      LW.Game.toast(LW.t('maps.wake'), '#8fd8f8', 6); } };

  // the reading circle (112 x 112): a world's disc with the sigil written into it. Tier 10: the Light disc + dark ink laid over the Dark
  // disc + pale chalk through a blurred yin-yang mask, so the two worlds swirl into each other instead of meeting at a hard line.
  const RD = {};
  function worldDisc(g, lit, t) { const c = 56, gr = g.createRadialGradient(c, c, 4, c, c, 56);
    if (lit) { gr.addColorStop(0, '#fbf3dc'); gr.addColorStop(1, '#b8a47c'); g.fillStyle = gr; g.fillRect(0, 0, 112, 112);
      g.strokeStyle = 'rgba(224,184,96,.5)'; g.lineWidth = 1; for (let i = 0; i < 24; i++) { const an = i / 24 * 6.2832 + t * .05; g.beginPath(); g.moveTo(c + Math.cos(an) * 38, c + Math.sin(an) * 38); g.lineTo(c + Math.cos(an) * (i % 2 ? 48 : 54), c + Math.sin(an) * (i % 2 ? 48 : 54)); g.stroke(); } }
    else { gr.addColorStop(0, '#1e1838'); gr.addColorStop(1, '#030208'); g.fillStyle = gr; g.fillRect(0, 0, 112, 112);
      for (let i = 0; i < 46; i++) { g.globalAlpha = .4 + .6 * Math.abs(Math.sin(t * 1.5 + i)); g.fillStyle = i % 5 ? '#6a60a0' : '#e8e0ff'; g.fillRect(Math.round(2 + LW.hash(i, 3) * 108), Math.round(2 + LW.hash(i, 4) * 108), 1, 1); } g.globalAlpha = 1; } }
  function worldLayer(k, lit, sig, t) { const c = RD[k] || (RD[k] = LW.mk(112, 112)), g = c.getContext('2d'); g.clearRect(0, 0, 112, 112); worldDisc(g, lit, t);
    SG.draw(g, sig, 22, 22, 68, lit ? '#2a180a' : '#f0e4ff', { glow: lit ? null : '#9a70ff', time: t - .1 }); return c; }   // fixed pen speed: short sigils finish first
  function reading(w, sig, t) { const out = RD.out || (RD.out = LW.mk(112, 112)), g = out.getContext('2d'); g.clearRect(0, 0, 112, 112);
    if (w !== 'X') g.drawImage(worldLayer('a', w === 'L', sig, t), 0, 0);
    else { g.drawImage(worldLayer('a', false, sig, t), 0, 0);
      if (!RD.mask) { const m = RD.mask = LW.mk(112, 112), mg = m.getContext('2d'), R = 55, c = 56, A = 11;   // light = left half; the divide runs straight up and down
        mg.filter = 'blur(4px)'; mg.fillStyle = '#fff'; mg.beginPath(); mg.arc(c, c, R, -Math.PI / 2, Math.PI / 2, true);   // as a gentle S (one sine swing), dark bulging left above, light right below
        for (let y = c + R; y >= c - R; y -= 2) mg.lineTo(c + A * Math.sin(Math.PI * (y - c) / R), y); mg.closePath(); mg.fill(); }
      const L = worldLayer('b', true, sig, t), lg = L.getContext('2d'); lg.globalCompositeOperation = 'destination-in'; lg.drawImage(RD.mask, 0, 0); lg.globalCompositeOperation = 'source-over';
      g.drawImage(L, 0, 0); }
    g.globalCompositeOperation = 'destination-in'; g.beginPath(); g.arc(56, 56, 55, 0, 6.2832); g.fill(); g.globalCompositeOperation = 'source-over'; return out; }

  // the gate's screen: pick a map from the satchel, watch its sigil write itself, open it; the sigils studied so far on the right
  const RUNEGATE = {
    open() { this.sel = null; this.t = 0; this.msg = ''; this.msgT = 0; },
    update(dt) { this.t += dt; this.msgT -= dt; if (LW.pressed.Escape) LW.UI.close(); },
    draw(ctx) { const UI = LW.UI, Uc = U(), Mo = LW.mouse, p = P(), x0 = 4, y0 = 6, at = M.atlas(); UI.dim(ctx);
      const maps = p.bag.filter(it => M.isMap(it)).concat(LW.Stash ? LW.Stash.maps() : []);   // satchel first, then the stash's map tab
      LW.panel(ctx, x0, y0, 472, 258, LW.t('maps.gate.title'));
      // left: maps in the satchel
      LW.tx(ctx, LW.t('maps.gate.yours'), 14, 16, Uc.dim); let hover = null, tip = null;
      maps.forEach((it, k) => { if (k >= 48) return; const x = 14 + (k % 6) * 19, y = 24 + ((k / 6) | 0) * 19; if (UI.itemCell(ctx, it, x, y, 18, this.sel === it)) { hover = it; if (Mo.click[0]) { this.sel = it; this.t = 0; LW.snd('ui'); } } });
      if (!maps.length) LW.wrap(LW.t('maps.gate.none'), 28).forEach((s, i) => LW.tx(ctx, s, 14, 26 + i * 8, Uc.dim));
      // the atlases: where every map lies and what links to what (out of maps? the Runic Chapel's vendor sells tier 1)
      LW.tx(ctx, LW.t('maps.gate.carveHint'), 14, 196, Uc.dim);
      if (UI.btn(ctx, 14, 204, 112, 15, LW.t('maps.gate.atlasBtn'))) { LW.UI.open('atlas', { sel: this.sel && maps.includes(this.sel) ? this.sel : null }); return; }
      // centre: the chosen map's sigil
      const it = this.sel && maps.includes(this.sel) ? this.sel : null, cx = 240, cy = 92;
      // reagent belt across the top: click one to use it on the selected map right here
      const ID = LW.ITEMDATA, bx0 = cx - (ID.curOrder.length * 16) / 2;
      ID.curOrder.forEach((id, i) => { const x = bx0 + i * 16, y = 15, n = p.cur[id] || 0, hv = UI.hov(x, y, 15, 15), use = it && n > 0;
        LW.R(x, y, 15, 15, hv && use ? '#2c2238' : '#140e1c'); LW.frame(ctx, x, y, 15, 15, hv ? (use ? Uc.goldHi : Uc.gold) : '#3a3048');
        const ic = LW.Items.curIcon(id); if (ic) { if (!n) ctx.globalAlpha = .3; ctx.drawImage(ic, x + 1, y + 1); ctx.globalAlpha = 1; }
        LW.txs(String(n), x + 15, y + 10, n ? Uc.text : '#4a4058', 1, 2);
        if (hv) { UI.tip(ctx, [{ t: LW.t('cur.' + id + '.name') + '  x' + n, c: '#7fe0d0' }, { t: LW.t('cur.' + id + '.desc'), c: Uc.text }, { t: LW.t(it ? 'maps.gate.useCur' : 'maps.gate.pickFirst'), c: Uc.dim }], Mo.x, Mo.y);
          if (Mo.click[0]) { if (!use) LW.snd('deny'); else { const r = LW.Items.craft(it, id, p.lvl); this.msg = r.msg; this.msgOk = r.ok; this.msgT = 2.5;
              if (r.ok) { p.cur[id]--; LW.Run && LW.Run.cur('used', id, 1, { what: 'map', target: it.base || 'map' }); LW.snd('craft'); } else LW.snd('deny'); } } } });
      if (this.msgT > 0) LW.tx(ctx, this.msg, 14, 186, this.msgOk ? Uc.green : Uc.red);
      // the reading circle takes on the map's world as its sigil writes itself: Light = a sunlit parchment disc (dark ink), Dark = a starry
      // void (pale chalk, violet glow), tier 10 = both, swirled together along a soft yin-yang S. Then what it links to circles it as runes.
      const w = it ? M.world(it) : null, wk = it ? Math.min(1, this.t / .6) : 0;
      if (w) { const a = M.area(it); ctx.save(); ctx.globalAlpha = wk; ctx.drawImage(reading(w, a.sigil, this.t), cx - 56, cy - 56); ctx.restore(); }
      LW.ering(ctx, cx, cy, 56, 56, w === 'L' ? '#e0b860' : w === 'D' ? '#7a5cc8' : Uc.goldLo, 2); LW.ering(ctx, cx, cy, 44, 44, w === 'L' ? '#c8a868' : w === 'D' ? '#3a2a6a' : '#3a3048');
      if (it) { const a = M.area(it);
        // the runes of what it links to, circling once it has finished writing (tier 10: its fixed handful)
        const orb = LW.Atlas.orbit(M.areaId(it), it.tier), t0 = SG.dur(a.sigil) + .1, k = Math.min(1, Math.max(0, (this.t - t0) / .5));
        if (k > 0) orb.forEach((o, i) => { const an = this.t * .35 + i / orb.length * 6.2832, ox = cx + Math.cos(an) * 78, oy = cy + Math.sin(an) * 48 * (.75 + .25 * k), x = Math.round(ox) - 8, y = Math.round(oy) - 8;
          ctx.globalAlpha = k; const col = o.area ? (LW.Atlas.done(o.area) ? Uc.goldHi : w === 'D' ? '#c8b8f0' : '#f0d8a0') : '#ff9080';
          LW.disc(ctx, x + 8, y + 8, 9, w === 'L' ? '#4a3418' : '#0c0818'); LW.ering(ctx, x + 8, y + 8, 9, 9, w === 'L' ? '#c8a050' : w === 'D' ? '#5a48a0' : '#a04050');
          SG.draw(ctx, o.sig, x + 2, y + 2, 12, col); ctx.globalAlpha = 1;
          if (o.area && UI.hov(x, y, 16, 16, true)) tip = [{ t: LW.Atlas.reach(o.area) ? LW.t('maps.area.' + o.area) : LW.t('maps.gate.unknown'), c: Uc.goldHi },
            { t: LW.t('maps.atlas.tierWorld', { t: LW.Atlas.tier(o.area), w: LW.t('maps.atlas.' + (LW.Atlas.side(o.area) === 'D' ? 'dark' : 'light')) }), c: Uc.dim },
            { t: LW.t(LW.Atlas.done(o.area) ? 'maps.atlas.doneShort' : 'maps.atlas.linked'), c: LW.Atlas.done(o.area) ? Uc.green : Uc.dim }]; });
        LW.tx(ctx, M.itemName(it), cx, 156, Uc.rar[it.rar], 1, 1); LW.tx(ctx, LW.t('maps.tip.head', { t: it.tier, l: D.level(it.tier) }), cx, 164, Uc.dim, 1, 1);
        it.aff.forEach((m, i) => { const d = D.MODS[m.id]; LW.R(cx - 96, 175 + i * 8, 3, 3, SIDECOL[d ? d.side : 'a']); LW.tx(ctx, modText(m), cx - 89, 174 + i * 8, Uc.blue); });
        LW.tx(ctx, LW.t('maps.tip.quant', { v: M.quant(it) }) + '   ' + LW.t('maps.tip.rarity', { v: M.rarity(it) }), cx, 176 + Math.max(1, it.aff.length) * 8, Uc.goldHi, 1, 1);
        if (M.packSize(it)) LW.tx(ctx, LW.t('maps.tip.packSize', { v: M.packSize(it) }), cx, 184 + Math.max(1, it.aff.length) * 8, Uc.goldHi, 1, 1);
        if (UI.btn(ctx, cx - 60, 238, 120, 18, LW.t('maps.gate.open'))) { LW.UI.close(); LW.snd('portal'); M.open(it); return; } }
      else LW.wrap(LW.t('maps.gate.pick'), 30).forEach((s, i) => LW.tx(ctx, s, cx, cy - 4 + i * 8, Uc.dim, 1, 1));
      // right: every sigil, lit by how many of its two maps are complete; hover for which. Below: the atlas bonuses
      const ax = 356, AT = LW.Atlas; LW.tx(ctx, LW.t('maps.gate.atlas'), ax, 16, Uc.dim); LW.tx(ctx, LW.t('maps.gate.best', { t: at.best || '-', n: at.total || 0 }), ax, 24, Uc.text);
      const selSig = it ? M.sigil(it) : null;
      SG.ids.forEach((sg, i) => { const x = ax + (i % 9) * 12.5, y = 34 + ((i / 9) | 0) * 13, lv = M.mapsOf(sg).filter(a => at.areas[a]).length, hv = UI.hov(x, y, 12, 12), on = sg === selSig;
        LW.R(Math.round(x), y, 12, 12, hv ? '#2c2238' : on ? '#2a2030' : '#140e1c'); if (on) LW.frame(ctx, Math.round(x), y, 12, 12, Uc.goldLo);
        SG.draw(ctx, sg, Math.round(x) + 1, y + 1, 10, lv >= 2 ? Uc.goldHi : lv ? SIGCOL : '#4a4060');
        if (hv) tip = [{ t: '', h: 46, w: 46, draw(c, tx, ty) { SG.draw(c, sg, tx, ty, 44, lv ? SIGCOL : '#8a80a0', { glow: lv ? SIGGLOW : null }); } },
          ...M.mapsOf(sg).map(id => ({ t: LW.t('maps.atlas.' + (AT.side(id) === 'D' ? 'dark' : 'light')) + ': ' + (at.areas[id] ? LW.t('maps.area.' + id) + '  x' + at.areas[id] : LW.t('maps.gate.unknown')), c: at.areas[id] ? Uc.text : Uc.dim }))]; });
      LW.tx(ctx, LW.t('maps.gate.bonus'), ax, 160, Uc.dim);
      [['light', AT.bonus('L')], ['dark', AT.bonus('D')], ['both', AT.bonus('L') + AT.bonus('D')]].forEach(([k, v], i) => LW.tx(ctx, LW.t('maps.gate.bonusLine', { w: LW.t('maps.atlas.' + k), v }), ax, 169 + i * 8, v ? Uc.goldHi : Uc.dim));
      LW.wrap(LW.t('maps.gate.help'), 28).forEach((s, i) => LW.tx(ctx, s, ax, 198 + i * 8, '#6a5e78'));
      if (hover) UI.itemTip(ctx, hover, Mo.x, Mo.y, false); else if (tip) UI.tip(ctx, tip, Mo.x, Mo.y);
      if (UI.btn(ctx, 446, 244, 24, 14, 'X')) LW.UI.close(); } };
  LW.UI.register('runegate', RUNEGATE);
})();
