'use strict';
// ============================================================ LW.Runes + LW.Maps — the endgame: rune-inscribed maps opening remixed areas.
// Data: js/data/maps.js (LW.MAPDATA), glyphs: js/data/runes_glyphs.js (traced from "ancient runes/"), text: js/text/en_maps.js.
//
// LW.Runes.draw(g, id, x, y, size, col, {prog, thick, glow, alpha})   draw a rune glyph into the box (x,y,size,size)
// LW.Runes.icon(id, size, col)                                         cached canvas of a glowing rune
// LW.Maps.gen({tier, rar})          new map item                 LW.Maps.area(item)   its deterministic remix recipe
// LW.Maps.open(item)                consume it and travel in     LW.Maps.leave()      back to the camp it was opened from
// LW.Maps.unlocked()                Rune Gates awake? (campaign done)
// Hooks called by the engine: onSpawn(e) (combat.spawnEnemy), onLoot(e) (combat.dropLoot), onEnter(Z) (game.enterZone),
//   update(dt) (game.updatePlay), complete(e) (game.onKill of the map boss), placeGate(Z) (camps).
// Remix: a map's theme is registered at runtime as 'map_<uid>': terrain theme A shades void/floor/wall/low, dressing theme B shades
//   path/pit/rock; their ramps are merged (prefixed a_/b_) and every colour (ramps, lights, weather, props, monsters) goes through the
//   map's VEIL shader. Sprites are recoloured into variants '<id>@<veil>'; fused props are new sprites 'fuse_<seed>_<n>'.
(function () {
  const D = LW.MAPDATA, U = () => LW.UIC, G = () => LW.G, P = () => LW.G.p;
  const clamp = LW.clamp, lerp = LW.lerp;

  // ================================================================ runes
  const RN = LW.Runes = {};
  const GL = () => LW.RUNE_GLYPHS || {};
  const lenCache = {};
  function strokesLen(id) { if (lenCache[id]) return lenCache[id]; let L = 0; for (const s of (GL()[id] || {}).strokes || []) for (let i = 2; i < s.length; i += 2) L += Math.hypot(s[i] - s[i - 2], s[i + 1] - s[i - 1]); return (lenCache[id] = L || 1); }
  // draw strokes; prog (0..1) reveals the glyph stroke by stroke like an inscription
  RN.draw = (g, id, x, y, size, col, o = {}) => { const gl = GL()[id]; if (!gl) return; const th = o.thick || 1, total = strokesLen(id) * (o.prog === undefined ? 1 : clamp(o.prog, 0, 1));
    const pass = (c, t, a) => { let left = total; g.globalAlpha = a; g.fillStyle = c;
      for (const s of gl.strokes) { for (let i = 2; i < s.length && left > 0; i += 2) { const x0 = x + s[i - 2] * size, y0 = y + s[i - 1] * size; let x1 = x + s[i] * size, y1 = y + s[i + 1] * size; const L = Math.hypot(s[i] - s[i - 2], s[i + 1] - s[i - 1]);
          if (L > left) { const f = left / L; x1 = x0 + (x1 - x0) * f; y1 = y0 + (y1 - y0) * f; } left -= L;
          for (let dy = 0; dy < t; dy++) for (let dx = 0; dx < t; dx++) LW.pline(g, x0 + dx - (t >> 1), y0 + dy - (t >> 1), x1 + dx - (t >> 1), y1 + dy - (t >> 1)); } } };
    const a0 = g.globalAlpha, A = o.alpha === undefined ? 1 : o.alpha;
    if (o.glow) pass(o.glow, th + 2, .35 * A); pass(col, th, A); g.globalAlpha = a0; };
  const iconCache = {};
  RN.icon = (id, size, col, glow) => { const k = id + size + col + (glow || ''); if (iconCache[k]) return iconCache[k]; const c = LW.mk(size + 2, size + 2), g = c.getContext('2d');
    RN.draw(g, id, 1, 1, size - 1, col, { glow: size < 16 ? null : glow === undefined ? col : glow, thick: size >= 20 ? 2 : 1 }); return (iconCache[k] = c); };   // small glyphs: no glow (it smears them)
  RN.name = id => LW.t('rune.' + id + '.name');

  // ================================================================ veils (colour shaders)
  const VF = {};
  const toHex = c => '#' + c.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  function rgb2hsl(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; if (mx === mn) return [0, 0, l]; const d = mx - mn, s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
    const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l]; }
  function hsl2rgb(h, s, l) { h = ((h % 360) + 360) % 360 / 360; if (!s) return [l * 255, l * 255, l * 255]; const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255]; }
  const veilFn = id => { if (VF[id]) return VF[id]; const v = D.VEILS[id] || D.VEILS.none; let f;
    if (!v.duo && !v.hue && !v.inv && !v.gamma) f = c => c;
    else { const d0 = v.duo && LW.hex(v.duo[0]), d1 = v.duo && LW.hex(v.duo[1]), keep = v.duo ? v.duo[2] : 0, gm = v.gamma || 1;
      f = c => { let [r, g, b] = c; const lu = (.299 * r + .587 * g + .114 * b) / 255, t = Math.pow(lu, gm);
        if (v.inv) return [255 - r, 255 - g, 255 - b];
        if (v.hue) { const [h, s, l] = rgb2hsl(r, g, b); [r, g, b] = hsl2rgb(h + v.hue + (v.spin || 0) * lu, Math.min(1, s * (v.sat || 1) + .08), l); }
        if (d0) return [0, 1, 2].map(i => lerp(d0[i] + (d1[i] - d0[i]) * t, c[i] * (lu > 0 ? t / lu : 1), keep));
        if (gm !== 1 && lu > 0) return [r, g, b].map(x => x * t / lu);
        return [r, g, b]; }; }
    return (VF[id] = f); };
  const veilHex = (id, h) => !h || id === 'none' ? h : toHex(veilFn(id)(LW.hex(h)));
  // recoloured sprite variant '<id>@<veil>' (frames + the sprite's own light colour)
  const SKIP = { f: 1, ff: 1, wh: 1, whf: 1, w: 1, h: 1, id: 1, _id: 1 };
  function veilSpr(id, veil) { if (!id || veil === 'none' || !LW.SPR[id]) return id; const vid = id + '@' + veil; if (LW.SPR[vid]) return vid; const S = LW.SPR[id], f = veilFn(veil);
    const frames = S.f.map(c => { const o = LW.mk(c.width, c.height), g = o.getContext('2d'); g.drawImage(c, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), a = d.data;
      for (let i = 0; i < a.length; i += 4) if (a[i + 3]) { const r = f([a[i], a[i + 1], a[i + 2]]); a[i] = r[0]; a[i + 1] = r[1]; a[i + 2] = r[2]; } g.putImageData(d, 0, 0); return o; });
    const ex = {}; for (const k in S) if (!SKIP[k]) ex[k] = S[k]; if (Array.isArray(ex.light)) ex.light = [veilHex(veil, ex.light[0])].concat(ex.light.slice(1));
    LW.Sprites.regCanvas(vid, frames, ex); return vid; }

  // ================================================================ fused props (two existing sprites combined)
  function fuse(baseId, accId, seed, n) { const id = 'fuse_' + seed + '_' + n; if (LW.SPR[id]) return id; const B = LW.SPR[baseId], A = LW.SPR[accId]; if (!B || !A) return null;
    const rng = LW.RNG(seed * 31 + n), base = B.f[0];
    let acc = A.f[0]; if (acc.height > base.height * .55) { const k = Math.max(.34, base.height * .5 / acc.height), c = LW.mk(Math.max(1, Math.round(acc.width * k)), Math.max(1, Math.round(acc.height * k))), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(acc, 0, 0, c.width, c.height); acc = c; }
    const bd = base.getContext('2d').getImageData(0, 0, base.width, base.height).data, top = [];
    for (let x = 0; x < base.width; x++) { let t = -1; for (let y = 0; y < base.height; y++) if (bd[(y * base.width + x) * 4 + 3]) { t = y; break; } top.push(t); }
    const cols = top.map((t, x) => t >= 0 ? x : -1).filter(x => x >= 0), feet = rng() < .4, k = acc.width <= 8 ? 2 + (rng() < .5 ? 1 : 0) : 1, place = [];
    for (let i = 0; i < k; i++) { if (feet) { const side = i % 2 ? 1 : -1; place.push({ x: Math.round(base.width / 2 + side * (base.width / 2 - 1) + (rng() - .5) * 4), y: base.height }); }
      else { const cx = cols[Math.floor((i + .5) / k * cols.length + (rng() - .5) * cols.length / k * .6)] || cols[0]; place.push({ x: cx, y: top[cx] + 2 }); } }
    let minX = 0, maxX = base.width, minY = 0; for (const q of place) { minX = Math.min(minX, q.x - (acc.width >> 1)); maxX = Math.max(maxX, q.x - (acc.width >> 1) + acc.width); minY = Math.min(minY, q.y - acc.height); }
    const pad = Math.max(-minX, maxX - base.width, 0), W = base.width + 2 * pad, H = base.height - minY, c = LW.mk(W, H), g = c.getContext('2d'), ox = pad, oy = -minY;   // symmetric: the base stays on the anchor
    g.drawImage(base, ox, oy); for (const q of place) g.drawImage(acc, ox + q.x - (acc.width >> 1), oy + q.y - acc.height);
    LW.Sprites.regCanvas(id, [c], { light: A.light || B.light, glow: A.glow || B.glow, flame: null }); return id; }

  // ================================================================ map items
  const M = LW.Maps = { active: null };
  const RU = D.RUNES;
  M.isMap = it => !!(it && it.map);
  // a boss ruling a map goes by a generic name (maps.boss.<id>) and is titled as an echo of the campaign zone it came from
  M.bossName = id => LW.has('maps.boss.' + id) ? LW.t('maps.boss.' + id) : LW.t('boss.' + id + '.name');
  M.bossTitle = id => { for (const k in LW.ZONES) { const z = LW.ZONES[k]; if (!z.map && (z.boss === id || z.mini === id)) return LW.t('maps.bossTitle', { zone: LW.t('zone.' + k + '.name') }); } return ''; };
  function rollMod(id, tier, rng) { const m = D.MODS[id], u = (tier - 1) / 9; let v = m.lo === m.hi ? m.lo : Math.round(lerp(m.lo, m.hi, u) * (.9 + rng() * .2)); if (v === 0) v = Math.sign(m.hi) || 1;
    const a = { id, rune: m.rune, v }; if (m.el) a.el = D.ELEMS[(rng() * 4) | 0]; return a; }
  function addMods(it, n, rng) { const ids = Object.keys(D.MODS); for (let i = 0; i < n; i++) { const free = ids.filter(id => !it.aff.some(a => a.id === id)); if (!free.length) return; it.aff.push(rollMod(free[(rng() * free.length) | 0], it.tier, rng)); } }
  M.gen = (o = {}) => { const tier = clamp(Math.round(o.tier || 1), 1, D.TIERS), seed = (Math.random() * 1e9) | 0, rar = o.rar === undefined ? LW.wpick([[0, 6], [1, 3], [2, 1]]) : o.rar;
    const it = { uid: 'm' + seed.toString(36), map: true, slot: 'map', rar, tier, ilvl: D.level(tier), seed, sigil: RU[seed % RU.length], aff: [] };
    if (rar) addMods(it, LW.wpick(D.MODCOUNT[rar]), Math.random); return it; };
  M.runesOf = it => [it.sigil].concat(it.aff.map(a => a.rune));
  M.attune = r => Math.min(D.ATTUNE_CAP, ((G().prog && G().prog.atlas && G().prog.atlas.att) || {})[r] || 0);
  M.quant = it => { let q = D.RARQ[it.rar] + it.aff.length * D.QUANT(it.tier); for (const r of new Set(M.runesOf(it))) q += M.attune(r); return Math.round(q); };
  M.rarity = it => Math.round((D.RARQ[it.rar] + it.aff.length * D.QUANT(it.tier)) * 1.5);
  // most maps borrow a drawn template (the campaign's, js/data/mapdefs*.js) for their shape; the rest keep the old plan layouts
  // (the only place the O-shaped loop still appears). Own rng so older map items keep their theme / boss / fuse rolls.
  M.mapdefFor = it => { const r = LW.RNG((it.seed ^ 0x5bd1e995) >>> 0), ids = Object.keys(LW.MAPDEFS || {}).filter(k => !LW.MAPDEFS[k].size);   // fixed-size templates come out too small at map level
    if (!ids.length || r() >= D.MAPDEF_SHARE) return {}; const id = ids[(r() * ids.length) | 0]; return { mapdef: id, sizeMul: D.MAPDEF_SIZE[id] || 1 }; };
  // the remix recipe, deterministic from the seed
  M.area = it => { if (it._area) return it._area; const rng = LW.RNG(it.seed), pick = a => a[(rng() * a.length) | 0], T = D.THEMES.filter(t => LW.Themes.all[t]);
    // a signature map (D.SIGNATURES: map-only areas like the Parking Garage) keeps its own theme + layout and gets no veil
    const sigs = (D.SIGNATURES || []).filter(q => LW.Themes.all[q.theme]), sig = sigs.length && rng() < (D.SIGNATURE_SHARE || 0) ? LW.wpick(sigs.map(q => [q, q.w || 1]), rng) : null;
    let terrain = pick(T), dress = pick(T); while (dress === terrain && T.length > 1) dress = pick(T); if (sig) terrain = dress = sig.theme;
    const veil = sig ? 'none' : LW.wpick(Object.keys(D.VEILS).map(k => [k, D.VEILS[k].w]), rng), layout = Object.assign({}, sig ? sig.layout : pick(D.LAYOUTS), { seed: (it.seed % 9973) + 7, bossR: D.BOSS_ROOM_R || 9, endgame: true }, sig ? {} : M.mapdefFor(it));
    const boss = pick(D.BOSSES.filter(b => LW.BOSSES[b]));
    const fuses = []; for (let i = 0; i < 3; i++) { const b = pick(D.FUSE_BASE.filter(s => LW.SPR[s])), a = pick(D.FUSE_ACC.filter(s => LW.SPR[s])); if (b && a) fuses.push([b, a]); }
    const shrines = [RU[(rng() * RU.length) | 0], RU[(rng() * RU.length) | 0]];
    Object.defineProperty(it, '_area', { value: { terrain, dress, veil, layout, boss, fuses, shrines }, enumerable: false });
    return it._area; };
  M.name = it => { const a = M.area(it); if (a.terrain === a.dress) return LW.t('maps.signature.' + a.terrain); return [a.veil === 'none' ? '' : LW.t('maps.veil.' + a.veil), LW.t('maps.terrain.' + a.terrain), LW.t('maps.dress.' + a.dress)].filter(Boolean).join(' '); };
  M.value = it => Math.round(20 * it.tier * [1, 2, 4][it.rar]);
  const modText = a => { const m = D.MODS[a.id]; return LW.t('maps.mod.' + a.id, { v: a.v, a: Math.abs(a.v), el: a.el ? LW.t('maps.el.' + a.el) : '' }); };

  // icon: an inscribed stone tablet, tinted by tier, the sigil glowing in the rarity colour
  const icoCache = {};
  // one tablet colour per tier (dark -> light), cool and dull at T1 heating up to blood red at T10, so tiers read at a glance
  const TIERCOL = [['#1c1814', '#3e362c', '#6e6250', '#b0a088'], ['#141c24', '#34404c', '#66788a', '#b8c8d8'], ['#0c2014', '#1e4a2c', '#3e8a52', '#9ce0a8'],
    ['#082224', '#145056', '#2a9098', '#90e8ec'], ['#0c1636', '#1c3678', '#3a68c8', '#a0c4ff'], ['#1c0c34', '#3e1c70', '#7a44c0', '#d0a8ff'],
    ['#2c0828', '#641a5c', '#b03aa0', '#f8a0e8'], ['#2a2008', '#6a5420', '#b89a48', '#f8e090'], ['#301404', '#7a3810', '#d06a20', '#ffc080'], ['#3a0c14', '#7a1c24', '#d03a3a', '#ff9080']];
  M.icon = it => { const k = it.sigil + it.tier + it.rar; if (icoCache[k]) return icoCache[k]; const c = LW.mk(16, 16), g = c.getContext('2d');
    const ramp = TIERCOL[clamp(it.tier, 1, TIERCOL.length) - 1];
    const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    R(3, 1, 10, 14, ramp[0]); R(2, 2, 12, 12, ramp[0]); R(3, 2, 10, 12, ramp[1]); R(3, 2, 9, 1, ramp[3]); R(3, 2, 1, 11, ramp[2]); R(4, 13, 9, 1, ramp[0]); R(12, 3, 1, 10, ramp[0]);
    const col = it.rar ? U().rar[it.rar] : '#8fd8f8'; RN.draw(g, it.sigil, 4, 4, 9, ramp[0]); RN.draw(g, it.sigil, 3, 3, 9, col);   // carved groove + lit glyph
    // tier badge, bottom-right: a dark plate with the tier number in the tablet's own light colour
    const ts = String(it.tier), bw = ts.length * 4 + 1; R(16 - bw - 1, 9, bw + 1, 7, '#05040a'); R(16 - bw, 10, bw - 1, 5, ramp[0]);
    LW.tx(g, ts, 16 - bw + 1, 10, ramp[3]);
    return (icoCache[k] = c); };

  // tooltip lines (with the runes drawn as glyphs)
  M.tooltip = (it, adv) => { const Uc = U(), L = [], a = M.area(it), runes = M.runesOf(it);
    L.push({ t: M.name(it), c: Uc.rar[it.rar] });
    L.push({ t: LW.t('maps.tip.head', { t: it.tier, l: D.level(it.tier) }), c: Uc.dim });
    L.push({ t: '', h: 17, w: runes.length * 17, draw(ctx, x, y) { runes.forEach((r, i) => { ctx.drawImage(RN.icon(r, 14, i ? D.RUNECOL[r] : '#f0e4c8'), x + i * 17, y); }); } });
    L.push({ t: '-', c: Uc.goldLo, sep: 1 });
    if (!it.aff.length) L.push({ t: LW.t('maps.tip.noMods'), c: Uc.dim });
    for (const m of it.aff) { L.push({ t: modText(m), c: Uc.blue, h: 10, icon: RN.icon(m.rune, 8, D.RUNECOL[m.rune]) }); if (adv) L.push({ t: '   ' + LW.t('maps.tip.modRune', { rune: RN.name(m.rune), lo: D.MODS[m.id].lo, hi: D.MODS[m.id].hi }), c: '#7a7090' }); }
    L.push({ t: '-', c: Uc.goldLo, sep: 1 });
    L.push({ t: LW.t('maps.tip.quant', { v: M.quant(it) }), c: Uc.goldHi }); L.push({ t: LW.t('maps.tip.rarity', { v: M.rarity(it) }), c: Uc.goldHi });
    if (adv) { L.push({ t: LW.t('maps.tip.recipe', { a: LW.t('maps.terrain.' + a.terrain), b: LW.t('maps.terrain.' + a.dress), v: LW.t('maps.veilName.' + a.veil) }), c: '#7a7090' });
      L.push({ t: LW.t('maps.tip.boss', { name: M.bossName(a.boss) }), c: '#7a7090' }); }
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
      // (Kindling Shard removed: it also tiered maps up)
      case '__none': if (it.tier >= D.TIERS) return no(T('maxTier')); it.tier++; it.ilvl = D.level(it.tier); it.aff = it.aff.map(a => Object.assign(rollMod(a.id, it.tier, rng), a.el ? { el: a.el } : {})); return ok(T('kindled'));
    } return no(T('nothing')); };

  // ================================================================ the remixed area
  const modsOf = it => { const o = {}; for (const a of it.aff) o[a.id] = a; return o; };
  function buildTheme(it) { const a = M.area(it), id = 'map_' + it.uid, A = LW.Themes.get(a.terrain), B = LW.Themes.get(a.dress), v = a.veil, vh = h => veilHex(v, h);
    const route = { void: A, floor: A, wall: A, low: A, path: B, pit: B, rock: B }, tag = T => T === A ? 'a_' : 'b_';
    const ramps = {}; for (const n in A.ramps) ramps['a_' + n] = A.ramps[n].map(vh); for (const n in B.ramps) ramps['b_' + n] = B.ramps[n].map(vh);
    const hgt = {}; for (const k in route) if (route[k].hgt && route[k].hgt[k]) hgt[k] = route[k].hgt[k];
    const sm = Object.assign({ rock: true }, A.smooth || {}); if (B.smooth && 'rock' in B.smooth) sm.rock = B.smooth.rock;
    const vprop = p => { const q = Object.assign({}, p); q.spr = Array.isArray(p.spr) ? p.spr.map(s => veilSpr(s, v)) : veilSpr(p.spr, v); if (Array.isArray(p.light)) q.light = [vh(p.light[0])].concat(p.light.slice(1)); q.density = (p.density === undefined ? .05 : p.density) * .65; return q; };
    const props = A.props.map(vprop).concat(B.props.map(vprop));
    a.fuses.forEach((f, i) => { const fid = fuse(f[0], f[1], it.seed % 100000, i); if (fid) props.push({ spr: veilSpr(fid, v), on: 'floor', density: .012, r: .3, near: i === 0 ? 'wall' : undefined }); });
    const lights = {}; for (const T of [A, B]) if (T.lights) for (const k in T.lights) if (route[k] === T) lights[k] = [vh(T.lights[k][0])].concat(T.lights[k].slice(1));
    const wt = (LW.RNG(it.seed + 5)() < .6 ? B : A).weather;
    const th = { ramps, emissive: (A.emissive || []).map(n => 'a_' + n).concat((B.emissive || []).map(n => 'b_' + n)),
      ambient: (D.VEILS[v] && D.VEILS[v].amb) || vh(A.ambient), portal: vh(LW.Themes.portalCol(A) || '#ffb060'), bg: vh(A.bg || '#05040a'), fogCol: vh(B.fogCol || A.fogCol), blend: B.blend, frontScale: A.frontScale, smooth: sm, hgt,
      top(kind, x, y, c, o) { const T = route[kind] || A; T.top(kind, x, y, c, o); if (o.m) o.m = tag(T) + o.m; },
      side(kind, u, z, c, o) { const T = route[kind] || A; if (!T.side) return; T.side(kind, u, z, c, o); if (o.m) o.m = tag(T) + o.m; },
      props, lights, sparkle: B.sparkle ? Object.assign({}, B.sparkle, { ramp: 'b_' + B.sparkle.ramp, col: vh(B.sparkle.col) }) : undefined,
      weather: wt ? Object.assign({}, wt, { cols: (wt.cols || []).map(vh) }) : undefined };
    LW.Themes.reg(id, th); return id; }
  function packTable(a) { const t = {}; for (const zid in LW.ZONES) { const z = LW.ZONES[zid]; if (!z.packs || z.map || (z.theme !== a.terrain && z.theme !== a.dress)) continue; for (const [id, w] of z.packs.table) if (LW.ENEMIES[id]) t[id] = (t[id] || 0) + w; }
    if (Object.keys(t).length < 3) { const zs = Object.values(LW.ZONES).filter(z => z.packs && !z.map), rng = LW.RNG(a.layout.seed); for (let i = 0; i < 2; i++) for (const [id, w] of zs[(rng() * zs.length) | 0].packs.table) if (LW.ENEMIES[id]) t[id] = (t[id] || 0) + w; }
    return Object.entries(t); }

  M.unlocked = () => { const g = G(); if (!g.prog) return false; const F = g.prog.flags; return !!(F.campaignDone || F.boss_a8boss2); };
  M.atlas = () => { const pr = G().prog; return pr.atlas || (pr.atlas = { done: {}, best: 0, att: {}, total: 0 }); };
  // open a map: consume it, register the remixed theme + a zone def, travel in
  M.open = it => { const g = G(), p = P(), i = p.bag.indexOf(it); if (i >= 0) p.bag[i] = null; else if (!(LW.Stash && LW.Stash.remove(it))) return false;
    for (const k in LW.ZONES) if (LW.ZONES[k].map) delete LW.ZONES[k];
    it.ilvl = D.level(it.tier); const a = M.area(it), mods = modsOf(it), id = 'map_' + it.uid, theme = buildTheme(it), L = it.ilvl;
    const pk = { n: 16, size: [3, 6], table: packTable(a), magic: .16, rare: .05 };
    if (mods.packs) pk.n = Math.round(pk.n * (1 + mods.packs.v / 100)); if (mods.packSize) pk.size = pk.size.map(s => Math.round(s * (1 + mods.packSize.v / 100)));
    if (mods.rares) { pk.magic *= 1 + mods.rares.v / 100; pk.rare *= 1 + mods.rares.v / 100; }
    const pstats = {}; for (const m of it.aff) { const d = D.MODS[m.id]; if (d.side === 'p' && d.stat) pstats[d.stat] = (pstats[d.stat] || 0) + m.v; }
    const def = { id, act: 5, lvl: L, theme, map: true, mapItem: it, mods, pstats, quant: M.quant(it), rarity: M.rarity(it), layout: a.layout, packs: pk, mini: a.boss, boss: null,
      prev: g.prog.mapHub = (g.zone && !g.zone.map ? g.zid : g.prog.mapHub || 'a8camp'), next: null, story: null, music: 'eclipse' };
    LW.ZONES[id] = def; LW.addText({ zone: { [id]: { name: M.name(it), sub: LW.t('maps.sub', { t: it.tier, runes: M.runesOf(it).map(RN.name).join(' ') }) } } });
    M.active = def; vdefs = {}; LW.Game.travel(id, 'map'); return true; };
  M.leave = () => LW.Game.travel(G().prog.mapHub || 'a8camp', 'map');

  // ---- monsters: veiled sprite + map modifiers (called from Combat.spawnEnemy before AI init)
  let vdefs = {};
  M.onSpawn = e => { const z = G().zone; if (!z || !z.map) return; if (G().mapDrop) G().mapDrop.late = (G().mapDrop.late || []).concat(e);   /* spawned after entry: weighed in onLoot once its rarity is final */ const a = M.area(z.mapItem), md = z.mods;
    let d = vdefs[e.id]; if (!d) { d = Object.assign({}, e.def, { spr: veilSpr(e.def.spr, a.veil), intro: null, outro: null });
      if (md.proj && d.atk && (d.ai === 'ranged' || d.ai === 'turret')) d.atk = Object.assign({}, d.atk, { count: (d.atk.count || 1) + 1 });
      if (md.explode && !d.onDeath) d.onDeath = { explode: { r: 1.4, mult: md.explode.v / 100 } };
      if (md.mElem) d.elem = md.mElem.el;
      if (e.boss && e.id === a.boss && d.phases) d.phases = d.phases.map(ph => Object.assign({}, ph, { moves: ph.moves.map(m => m.use === 'enrage' ? Object.assign({}, m, { dmgMult: 1 }) : m) }));
      vdefs[e.id] = d; }
    e.def = d; let life = 1;
    if (md.mLife) life *= 1 + md.mLife.v / 100; if (md.mDmg) e.dmg *= 1 + md.mDmg.v / 100; if (md.mElem) e.dmg *= 1 + md.mElem.v / 100;
    if (md.mSpeed) e.sp *= 1 + md.mSpeed.v / 100; if (md.mRes) for (const el of D.ELEMS) e.res[el] = (e.res[el] || 0) + md.mRes.v;
    if (e.boss && e.id === a.boss) { const B0 = LW.BOSSES[e.id]; e.mapBoss = true; e.name = M.bossName(e.id);
      life *= D.BOSS_HP / (B0.hp || 1) * (md.bossLife ? 1 + md.bossLife.v / 100 : 1); e.dmg /= (B0.dmg || 1); }
    e.mhp = e.hp = Math.round(e.mhp * life); };

  // ---- loot: map drops (late campaign, maps)
  M.dropFor = L => { const z = G().zone; if (z && z.map) { const t = z.mapItem.tier, r = Math.random(); return M.gen({ tier: clamp(t + (r < .2 ? 1 : r < .35 ? -1 : 0), 1, D.TIERS) }); }
    return M.gen({ tier: clamp(Math.round((L - 81) / 2), 1, D.TIERS) }); };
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
    const gained = []; for (const r of new Set(M.runesOf(it))) { const before = at.att[r] || 0; at.att[r] = before + 1; if (before < D.ATTUNE_CAP) gained.push(RN.name(r)); }
    const n = Math.max(1, Math.min(1 + (z.mods.bossLife ? 1 : 0) + (Math.random() < D.DROP.bossExtra ? 1 : 0), D.MAPDROP.total - ((g.mapDrop && g.mapDrop.n) || 0))); for (let i = 0; i < n; i++) LW.Combat.drop('item', e.x, e.y, M.dropFor(it.ilvl));
    for (let i = 0; i < 2; i++) LW.Combat.drop('item', e.x, e.y, LW.Items.gen({ ilvl: it.ilvl, minRar: 1, mf: z.rarity }));
    LW.Combat.drop('cur', e.x, e.y, LW.Items.rollCurrency(it.ilvl));
    LW.Game.toast(LW.t('maps.done', { name: M.name(it) }), U().goldHi, 4); if (gained.length) LW.Game.toast(LW.t('maps.attuned', { runes: gained.join(', ') }), '#8fd8f8', 4);
    LW.snd('level'); LW.Game.save(); };

  // ---- in-map extras: rune shrines, the boss seal, ground hazards
  const ground = (fx) => LW.Combat.addFx(Object.assign({ upd() { return true; } }, fx));
  M.onEnter = Z => { const g = G(), z = g.zone; g.mapDone = false; g.shrines = []; M.hazT = 4; g.mapDrop = null; if (!z || !z.map) { M.active = null; return; } M.active = z;
    { const MD = D.MAPDROP; let W = 0; for (const e of g.en) W += mapW(e); g.mapDrop = { W: Math.max(1, W), n: 0, exp: clamp(MD.base + (z.quant || 0) * MD.perQuant, MD.base, MD.trashCap) }; }
    const a = M.area(z.mapItem), runes = M.runesOf(z.mapItem), rng = LW.RNG(z.mapItem.seed + 99), e0 = Z.entry;
    // rune shrines: far from the entry
    a.shrines.forEach((r, i) => { let best = null, bd = 0; for (let k = 0; k < 30; k++) { const s = Z.randomFloor(rng); const d = Math.hypot(s.x - e0.x, s.y - e0.y); if (d > bd && !Z.blocked(s.x, s.y, .6)) { bd = d; best = s; } if (bd > 14 && k > 8) break; }
      if (!best) return; const sh = { x: best.x, y: best.y, rune: r, used: false }; g.shrines.push(sh);
      ground({ x: sh.x, y: sh.y, ground(f, ctx) { const [sx, sy] = LW.World.w2s(sh.x, sh.y), col = sh.used ? '#3a3448' : D.RUNECOL[r], pul = sh.used ? .5 : .75 + .25 * Math.sin(f.t * 3);
          ctx.globalAlpha = .25 * pul; LW.ell(ctx, sx, sy, 22, 11, col); ctx.globalAlpha = pul; LW.ering(ctx, sx, sy, 20, 10, col, 4);
          // the glyph lies on the ground: squash it into the iso plane
          ctx.save(); ctx.translate(sx, sy); ctx.scale(1, .5); RN.draw(ctx, r, -14, -14, 28, col, { glow: sh.used ? null : col, alpha: pul }); ctx.restore(); },
        light(f) { if (!sh.used) LW.Light.add(sh.x, sh.y, .3, 46, D.RUNECOL[r], .55 + .15 * Math.sin(f.t * 3)); } }); });
    // the seal under the boss: all of the map's runes in a slowly turning ring
    const bs = Z.bossSpot || Z.exit; if (bs) ground({ x: bs.x, y: bs.y, ground(f, ctx) { const [sx, sy] = LW.World.w2s(bs.x, bs.y), n = runes.length, R = 40, a0 = f.t * .15;
        ctx.globalAlpha = .5; LW.ering(ctx, sx, sy, R + 10, (R + 10) / 2, '#c8a868', 3); LW.ering(ctx, sx, sy, R - 12, (R - 12) / 2, '#6a5030'); ctx.globalAlpha = 1;
        runes.forEach((r, i) => { const ang = a0 + i / n * 6.283, x = sx + Math.cos(ang) * R, y = sy + Math.sin(ang) * R / 2; ctx.save(); ctx.translate(x, y); ctx.scale(1, .55); RN.draw(ctx, r, -8, -8, 16, i ? D.RUNECOL[r] : '#f0e4c8', { glow: '#c8a868', alpha: g.mapDone ? .35 : .9 }); ctx.restore(); }); },
      light() { if (!g.mapDone) LW.Light.add(bs.x, bs.y, .2, 70, '#c8a868', .4); } }); };
  M.update = dt => { const g = G(), z = g.zone, p = P(); if (!z || !z.map) return;
    for (const sh of g.shrines || []) if (!sh.used && Math.hypot(p.x - sh.x, p.y - sh.y) < .8) { sh.used = true; const dur = 30;
      p.buffs = p.buffs.filter(b => b.id !== 'rune_' + sh.rune); p.buffs.push({ id: 'rune_' + sh.rune, rune: sh.rune, t: dur, max: dur, stats: D.SHRINE[sh.rune] }); LW.Game.recalc();
      LW.Combat.part(sh.x, sh.y, .3, 30, [D.RUNECOL[sh.rune], '#ffffff', U().goldHi], 3, .8, -3); LW.snd('craft');
      LW.Game.toast(LW.t('maps.shrine', { rune: RN.name(sh.rune), what: LW.t('rune.' + sh.rune + '.boon') }), D.RUNECOL[sh.rune], 3.5); }
    const hz = z.mods.hazard; if (hz && !g.mapDone) { M.hazT -= dt; if (M.hazT <= 0) { M.hazT = 5 + Math.random() * 3; const x = p.x + LW.rnd(1.2, -1.2), y = p.y + LW.rnd(1.2, -1.2), el = hz.el, col = U().elem[el] || '#ff7030';
      if (!LW.World.cur.blocked(x, y, .2)) LW.Combat.telegraph({ x, y, r: 1.3, t: 1, col, fire: () => LW.Combat.zone({ x, y, r: 1.3, dur: 4, friendly: false, dmg: LW.Bal.mDmg(z.lvl) * hz.v / 100, elem: el, col }) }); } } };

  // ================================================================ the Rune Gate (camps, after the campaign)
  let gateSpr = null;
  function gateSprite() { if (gateSpr) return gateSpr; const arch = LW.SPR.prop_ruinarch, alt = LW.SPR.prop_altar; if (!arch || !alt) return (gateSpr = 'prop_portal');
    const A = arch.f[0], B = alt.f[0], W = Math.max(A.width, B.width) + 4, H = A.height + 4, c = LW.mk(W, H), g = c.getContext('2d');
    g.drawImage(A, (W - A.width) >> 1, 0); g.drawImage(B, (W - B.width) >> 1, H - B.height);
    RN.draw(g, 'ixi', (W >> 1) - 4, 3, 8, '#8fd8f8', { glow: '#8fd8f8' });
    LW.Sprites.regCanvas('prop_runegate', [c], { light: ['#8fd8f8', 46, .55] }); return (gateSpr = 'prop_runegate'); }
  M.placeGate = Z => { const g = G(); g.gate = null; if (!M.unlocked()) return; const s = LW.Camp.spots(Z).gate, at = { x: s.x, y: s.y };   // fixed spot shared with the stash / loom layout (ui/camp.js)
    const spr = gateSprite(); LW.World.addProp({ spr, x: at.x, y: at.y, r: .7, dyn: true, light: ['#8fd8f8', 46, .55] }); g.gate = at;
    // runes orbiting above the gate
    ground({ x: at.x, y: at.y, over(f, ctx) { const [sx, sy] = LW.World.w2s(at.x, at.y, 2.6); RU.forEach((r, i) => { const ang = f.t * .5 + i / RU.length * 6.283, x = sx + Math.cos(ang) * 22, y = sy + Math.sin(ang) * 7; RN.draw(ctx, r, Math.round(x) - 4, Math.round(y) - 4, 8, D.RUNECOL[r], { alpha: .55 + .45 * Math.sin(ang) * .5 + .2 }); }); } });
    // first wake: starter maps
    const F = g.prog.flags; if (!F.mapStarter) { F.mapStarter = 1; for (let i = 0; i < D.STARTER; i++) { const b = LW.Game.bagFree(); if (b >= 0) P().bag[b] = M.gen({ tier: 1, rar: i === 2 ? 1 : 0 }); }
      LW.Game.toast(LW.t('maps.wake'), '#8fd8f8', 6); } };

  // the gate's screen: pick a map from the satchel, see its runes, open it; the atlas of runes on the right
  const RUNEGATE = {
    open() { this.sel = null; this.t = 0; this.msg = ''; this.msgT = 0; },
    update(dt) { this.t += dt; this.msgT -= dt; if (LW.pressed.Escape) LW.UI.close(); },
    draw(ctx) { const UI = LW.UI, Uc = U(), Mo = LW.mouse, p = P(), W = LW.W, x0 = 4, y0 = 6, at = M.atlas(); UI.dim(ctx); LW.panel(ctx, x0, y0, 472, 258, LW.t('maps.gate.title'));
      // left: maps in the satchel
      LW.tx(ctx, LW.t('maps.gate.yours'), 14, 16, Uc.dim); const maps = p.bag.filter(it => M.isMap(it)).concat(LW.Stash ? LW.Stash.maps() : []); let hover = null;   // satchel first, then the stash's map tab
      maps.forEach((it, k) => { if (k >= 48) return; const x = 14 + (k % 6) * 19, y = 24 + ((k / 6) | 0) * 19; if (UI.itemCell(ctx, it, x, y, 18, this.sel === it)) { hover = it; if (Mo.click[0]) { this.sel = it; this.t = 0; LW.snd('ui'); } } });
      if (!maps.length) LW.wrap(LW.t('maps.gate.none'), 28).forEach((s, i) => LW.tx(ctx, s, 14, 26 + i * 8, Uc.dim));
      // carve a fresh map for gold: only the highest tier this character has completed (tier 1 before any, so nobody is ever stuck
      // without a map); higher tiers come from drops
      const ct = Math.max(1, Math.min(D.TIERS, at.best)), cost = D.CARVE_COST(ct); LW.tx(ctx, LW.t('maps.gate.carveHint'), 14, 196, Uc.dim);
      if (UI.btn(ctx, 14, 204, 112, 15, LW.t('maps.gate.carve', { t: ct, c: cost }), p.gold < cost || LW.Game.bagFree() < 0)) { p.gold -= cost; p.bag[LW.Game.bagFree()] = M.gen({ tier: ct, rar: 0 }); LW.snd('gold'); }
      // centre: the chosen map's runes
      const it = this.sel && maps.includes(this.sel) ? this.sel : null, cx = 240, cy = 92;
      // reagent belt across the top: click one to use it on the selected map right here
      const ID = LW.ITEMDATA, bx0 = cx - (ID.curOrder.length * 16) / 2;
      ID.curOrder.forEach((id, i) => { const x = bx0 + i * 16, y = 15, n = p.cur[id] || 0, hv = UI.hov(x, y, 15, 15), use = it && n > 0;
        LW.R(x, y, 15, 15, hv && use ? '#2c2238' : '#140e1c'); LW.frame(ctx, x, y, 15, 15, hv ? (use ? Uc.goldHi : Uc.gold) : '#3a3048');
        const ic = LW.Items.curIcon(id); if (ic) { if (!n) ctx.globalAlpha = .3; ctx.drawImage(ic, x + 1, y + 1); ctx.globalAlpha = 1; }
        LW.txs(String(n), x + 15, y + 10, n ? Uc.text : '#4a4058', 1, 2);
        if (hv) { UI.tip(ctx, [{ t: LW.t('cur.' + id + '.name') + '  x' + n, c: '#7fe0d0' }, { t: LW.t('cur.' + id + '.desc'), c: Uc.text }, { t: LW.t(it ? 'maps.gate.useCur' : 'maps.gate.pickFirst'), c: Uc.dim }], Mo.x, Mo.y);
          if (Mo.click[0]) { if (!use) LW.snd('deny'); else { const r = LW.Items.craft(it, id, p.lvl); this.msg = r.msg; this.msgOk = r.ok; this.msgT = 2.5;
              if (r.ok) { p.cur[id]--; LW.Run && LW.Run.cur('used', id, 1, { what: 'map', target: it.base || 'map' }); this.t = 0; LW.snd('craft'); } else LW.snd('deny'); } } } });
      if (this.msgT > 0) LW.tx(ctx, this.msg, 14, 186, this.msgOk ? Uc.green : Uc.red);
      LW.ering(ctx, cx, cy, 56, 56, Uc.goldLo, 2); LW.ering(ctx, cx, cy, 44, 44, '#3a3048');
      if (it) { const runes = M.runesOf(it), n = runes.length;
        RN.draw(ctx, runes[0], cx - 18, cy - 18, 36, '#f0e4c8', { glow: '#c8a868', thick: 2, prog: this.t * 1.2 });
        for (let i = 1; i < n; i++) { const ang = -1.5708 + (i - 1) / Math.max(1, n - 1) * 6.283 + this.t * .2, x = cx + Math.cos(ang) * 50, y = cy + Math.sin(ang) * 50; RN.draw(ctx, runes[i], Math.round(x) - 7, Math.round(y) - 7, 14, D.RUNECOL[runes[i]], { glow: D.RUNECOL[runes[i]], prog: this.t * 1.5 - i * .2 }); }
        LW.tx(ctx, M.name(it), cx, 156, Uc.rar[it.rar], 1, 1); LW.tx(ctx, LW.t('maps.tip.head', { t: it.tier, l: D.level(it.tier) }), cx, 164, Uc.dim, 1, 1);
        it.aff.forEach((m, i) => { ctx.drawImage(RN.icon(m.rune, 8, D.RUNECOL[m.rune]), cx - 97, 172 + i * 8); LW.tx(ctx, modText(m), cx - 86, 174 + i * 8, Uc.blue); });
        LW.tx(ctx, LW.t('maps.tip.quant', { v: M.quant(it) }) + '   ' + LW.t('maps.tip.rarity', { v: M.rarity(it) }), cx, 176 + Math.max(1, it.aff.length) * 8, Uc.goldHi, 1, 1);
        if (UI.btn(ctx, cx - 60, 238, 120, 18, LW.t('maps.gate.open'))) { LW.UI.close(); LW.snd('portal'); M.open(it); return; } }
      else LW.wrap(LW.t('maps.gate.pick'), 30).forEach((s, i) => LW.tx(ctx, s, cx, cy - 4 + i * 8, Uc.dim, 1, 1));
      // right: the atlas of runes
      const ax = 356; LW.tx(ctx, LW.t('maps.gate.atlas'), ax, 16, Uc.dim); LW.tx(ctx, LW.t('maps.gate.best', { t: at.best || '-', n: at.total || 0 }), ax, 24, Uc.text);
      RU.forEach((r, i) => { const x = ax + (i % 3) * 38, y = 36 + ((i / 3) | 0) * 40, lv = M.attune(r), hv = UI.hov(x, y, 34, 36);
        LW.R(x, y, 34, 36, hv ? '#2c2238' : '#140e1c'); LW.frame(ctx, x, y, 34, 36, lv ? D.RUNECOL[r] : '#3a3048');
        RN.draw(ctx, r, x + 7, y + 3, 20, lv ? D.RUNECOL[r] : '#5a5070', { glow: lv ? D.RUNECOL[r] : null });
        LW.tx(ctx, RN.name(r), x + 17, y + 24, lv ? Uc.text : Uc.dim, 1, 1); LW.tx(ctx, lv + '/' + D.ATTUNE_CAP, x + 17, y + 30, lv >= D.ATTUNE_CAP ? Uc.goldHi : Uc.dim, 1, 1);
        if (hv) UI.tip(ctx, [{ t: RN.name(r) + ' - ' + LW.t('rune.' + r + '.title'), c: D.RUNECOL[r] }, { t: LW.t('maps.gate.attHelp', { n: lv, cap: D.ATTUNE_CAP }), c: Uc.text }, { t: LW.t('maps.gate.shrineHelp', { what: LW.t('rune.' + r + '.boon') }), c: Uc.dim }], Mo.x, Mo.y); });
      LW.wrap(LW.t('maps.gate.help'), 28).forEach((s, i) => LW.tx(ctx, s, ax, 160 + i * 8, '#6a5e78'));
      if (hover) UI.itemTip(ctx, hover, Mo.x, Mo.y, false);
      if (UI.btn(ctx, 446, 244, 24, 14, 'X')) LW.UI.close(); } };
  LW.UI.register('runegate', RUNEGATE);
})();
