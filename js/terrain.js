'use strict';
// ============================================================================================================
// LW.Terrain — MAPDEF interpreter: hand-drawn map TEMPLATES (tools/terrain_editor.html) turned into zone layouts.
// ============================================================================================================
// A zone opts in with  layout:{ type:'open', mapdef:'jongai_ruins' }  (an id in LW.MAPDEFS, or an inline mapdef object).
// The template is TOPOLOGY, not pixels: every visit picks a variant, rolls the ranges, then rotates / mirrors / squashes the
// whole drawing (keeping its structure, its corridor widths and its size) and carves it into the zone grid.
//
// MAPDEF = {
//   id, name, theme (suggested theme; the zone's own theme wins in game), type: 'path'|'rooms'|'cave'|'open' (scatter + room defaults)
//   size: 64 | [58,70]       zone side in tiles (omit = the zone's own per-visit size roll)
//   beads: { every, r, shape }   default beads for every corridor (not planks / lanes)
//   sizeScale: 1, thick: 1   tuning: side x sizeScale; room radii x thick, corridor widths x sqrt(thick) (tools/layout_lab.js --tune)
//   margin: 5                tiles kept between the drawing and the map edge
//   frontScale: .3..1        walls in front of the playfield keep this fraction of their height (theme default if omitted).
//                            1 = full height; whatever then hides the player fades see-through (World.depth).
//   transform: { rot:'none'|'180'|'90'|'free', mirror:bool (swap x/y = flip the screen left<->right; keeps north/south),
//                squash:[.85,1.2] (stretch one axis, shrink the other: area kept), jitter: tiles (nodes wander) }
//   scatter: { rocks, pits, lows, clumps }   counts per 48x48 tiles (scaled with the area), rocks = density
//   variants: [{ id, name, w }]   one is picked per visit (layout.variant forces one)
//   nodes:  [{ id, x, y (0..1), r: tiles | [lo,hi], shape: ROOM id | [ids...] | 'none', role:'entry'|'boss'|'exit'|'chest'|'', paint:'path' (floor -> PATH),
//            skin: theme id (shade this room's ground with another theme), post: true (a 1-cell rock at the centre: a flagstick),
//            axis: 'x'|'y' (the way a furnished room runs, in drawing coords; default = toward its first edge),
//            gap / aisle / bw / bd / rows / ends / mid / runway / runFrom / runTo: options of the furnished shapes tables / booths / bleachers / aisles }]
//   furnished shapes: racks pews cells pool crater tombs garden machines stalls ruin spires island shrine pens (2026-11-19),
//            tables booths bleachers aisles (2026-11-28: card / cafe tables, private rooms, arena seating, display walls)
//   edges:  [{ a, b (node ids; a===b + pts = a loop), pts:[[x,y]..] control points, kind: 'path'|'road'|'tunnel'|'hall'|'corridor'|
//              'field'|'skybridge'|'lane', w: width tiles | [lo,hi], n: parallel copies, sep: wall between copies, bend,
//              cross: crossovers between 2 copies, debris: rubble chokes one copy between crossovers (the assembly line),
//              beads:{ every: tiles, shape, r } rooms strung along the edge }]
//   features: [
//     { t:'area', pts:[[x,y]..] | c:[x,y], rx, ry,  fill:'floor'|'wall'|'pit'|'low'|'rocks'|'path', noise }
//          blocker fills only: on:'wall' (only cells still solid: carved rooms / corridors survive), rim: n (keep an n-tile wall rim
//          next to walkable ground: the arena's boards between the seats and the ice)
//     { t:'lake', pts | c,rx,ry, island: 0..1 (fraction of the lake that is an island), shore: tiles of floor around it }
//     { t:'river', pts, w, bridges: n (extra bridges where both banks are walkable), bw: bridge width }
//          rivers cut everything; every corridor that crosses one gets a bridge automatically
//     { t:'border', side:'n'|'s'|'e'|'w'|'ne'|'se'|'sw'|'nw' (SCREEN directions), kind:'lake'|'mountain'|'chasm'|'wall', depth: 0..1, noise }
//     { t:'wall', pts, w, gaps: n }   a drawn wall line (a gap is dug automatically if it would cut the map in two)
//     { t:'structure', id: LW.STRUCTS id, x, y, rot: 0..3 | 'any', ruin: 0..1, skin: theme id, count, spread (0..1), tall, on: 'open'|'solid'|'any' }
//     { t:'height', pts | c,rx,ry, level, noise }   a terrace (raised ground); see "elevation" below for node.level / edge.ramp
//     { t:'ramp', pts:[[x,y],[x,y]], w, style:'stairs'|'ramp', from, to }   a drawn flight of stairs / ramp between levels
//     { t:'modules', pts | x0,y0,x1,y1, set: LW.TILESETS id, braid: 0..1 (loops), choke: 0..1 (narrow doorways), skin, tall (exempt the maze walls from front scaling + cutaway; default off) }
//   ]
//   Every node / edge / feature may carry  v:['variantA',...] (only in those variants), opt: .5 (chance to exist),
//   vary:{ variantId:{...overrides} }.
//   structs / tilesets: { id: def } inline libraries (the editor embeds custom ones here), looked up before LW.STRUCTS / LW.TILESETS
// }
//
// STRUCTURE  { w, h, rows:['#####', '#...#', ...], skin, tall:true, ruin }   (big set pieces: ruined cabins, chapels, wells)
// TILESET    { C: cell size, tiles:[{ id, rows (C strings), w (weight), rot:true, mirror:true }] }   (module regions: crypts)
//   Tiles are matched by their EDGE SOCKETS: the open/closed pattern along each border, read automatically from the art.
//   A tile fits next to another when the touching borders are identical, so any hand-drawn set pieces itself together.
// Cell legend (structures + tiles):
//   '#' wall   '%' broken wall (stub: blocks walking, shots fly over)   '+' wall that never decays
//   '.' floor   'd' door (always open)   'D' auto door (shut until a player is near: themes with fx kind 'doors')   '_' path / rug   ',' floor drawn by
//   the zone theme (yards)   '=' low (rubble / tomb / bench)   'o' post / pillar   '~' water / pit   ' ' leave as is
// ============================================================================================================
(function () {
  const LW = window.LW, clamp = LW.clamp, vn = LW.vn, hash = LW.hash;
  const VOID = 0, FLOOR = 1, PATH = 2, WALL = 3, LOW = 4, PIT = 5, ROCK = 6;
  const walk = k => k === FLOOR || k === PATH;
  LW.MAPDEFS = LW.MAPDEFS || {}; LW.STRUCTS = LW.STRUCTS || {}; LW.TILESETS = LW.TILESETS || {};
  const T = LW.Terrain = {};
  const X = () => LW.Layouts_extra;

  // ---------------------------------------------------------------------------------------------- small helpers
  const roll = (v, rng) => Array.isArray(v) ? (v.length === 2 && typeof v[0] === 'number' ? v[0] + (v[1] - v[0]) * rng() : v[(rng() * v.length) | 0]) : v;
  const dget = (o, path) => path.split('.').reduce((a, k) => a && a[k], o);
  const dset = (o, path, v) => { const ks = path.split('.'); let a = o; for (let i = 0; i < ks.length - 1; i++) a = a[ks[i]] = a[ks[i]] || {}; a[ks[ks.length - 1]] = v; };
  const clone = o => JSON.parse(JSON.stringify(o));
  T.roll = roll; T.MAXN = 128;
  T.resolve = m => typeof m === 'string' ? (LW.MAPDEFS[m] || null) : m;
  const ptIn = (px, py, P) => { let ins = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) ins = !ins; } return ins; };
  const segDist = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy, t = L2 ? clamp(((px - ax) * dx + (py - ay) * dy) / L2, 0, 1) : 0; return Math.hypot(px - ax - dx * t, py - ay - dy * t); };
  // signed "distance" (normalised units, >0 inside) of a point to a shape feature: polygon or ellipse
  const shapeIn = (F, u, v) => { if (F.pts && F.pts.length > 2) { let d = 1e9; for (let i = 0, j = F.pts.length - 1; i < F.pts.length; j = i++) d = Math.min(d, segDist(u, v, F.pts[j][0], F.pts[j][1], F.pts[i][0], F.pts[i][1])); return ptIn(u, v, F.pts) ? d : -d; }
    if (F.c) { const rx = F.rx || F.r || .1, ry = F.ry || F.r || rx, q = Math.hypot((u - F.c[0]) / rx, (v - F.c[1]) / ry); return (1 - q) * Math.min(rx, ry); } return -1; };

  // ---------------------------------------------------------------------------------------------- prepare (variant, size)
  // -> { md: effective template (variant applied, presence rolled), variant, N, rng }
  T.prepare = (L, N0) => {
    const base = T.resolve(L.mapdef); if (!base) { console.warn('LW.Terrain: unknown mapdef', L.mapdef); return null; }
    const rng = LW.RNG(((L.seed | 0) * 131 + 17) >>> 0), V = base.variants || [];
    const vr = L.variant ? V.find(v => v.id === L.variant) : V.length ? LW.wpick(V.map(v => [v, v.w === undefined ? 1 : v.w]), rng) : null, vid = vr ? vr.id : null;
    const md = clone(base); if (vr && vr.set) for (const k in vr.set) dset(md, k, vr.set[k]);
    const keep = e => (!e.v || !e.v.length || (vid && e.v.includes(vid))) && (e.opt === undefined || e.opt >= 1 || rng() < e.opt);
    const apply = e => { if (vid && e.vary && e.vary[vid]) Object.assign(e, e.vary[vid]); return e; };
    md.nodes = (md.nodes || []).filter(keep).map(apply); const ids = new Set(md.nodes.map(n => n.id));
    md.edges = (md.edges || []).filter(e => keep(e) && ids.has(e.a) && ids.has(e.b)).map(apply);
    md.features = (md.features || []).filter(keep).map(apply);
    let N = md.size ? clamp(Math.round(roll(md.size, rng) * (md.sizeScale || 1)), 24, T.MAXN) : clamp(Math.round((N0 | 0) * (md.sizeScale || 1) * (L.sizeMul || 1)), 24, T.MAXN);
    // a set piece (js/setpiece.js) stands behind the exit: widen the margin by L.spPad and grow the map by the same, so the drawing keeps its size
    if (L.spPad) { const p = L.spPad | 0; md.margin = (md.margin !== undefined ? md.margin : 5) + p; N = clamp(N + 2 * p, 24, T.MAXN); }
    return { md, variant: vid, N };
  };

  // ---------------------------------------------------------------------------------------------- transform
  // normalised drawing (0..1)^2  ->  tile coords. Linear part A (2x2) + offset; inverse for per-cell sampling.
  function mkXf(md, N, rng, L) {
    const tf = md.transform || {}, id = !!L.noXform, m = md.margin !== undefined ? md.margin : 5, span = N - 2 * m;
    let th = 0, mir = false; if (!id) { if (tf.rot === '90') th = ((rng() * 4) | 0) * Math.PI / 2; else if (tf.rot === '180') th = rng() < .5 ? 0 : Math.PI; else if (tf.rot === 'free') th = rng() * Math.PI * 2; }
    mir = !id && tf.mirror && rng() < .5; const sq = !id && tf.squash ? tf.squash[0] + (tf.squash[1] - tf.squash[0]) * rng() : 1;
    // set piece zones (L.spFace): the exit should end up toward the TOP of the screen (small x + y), so the piece behind it faces the
    // camera. Among the rotations / mirrors the template allows, pick one at random from those that do that (else the best one).
    if (L.spFace && !id) { const ns = md.nodes || [], en = ns.find(n => n.role === 'exit') || ns.find(n => n.role === 'boss') || ns[ns.length - 1];
      if (en) { const ths = tf.rot === '90' ? [0, 1, 2, 3].map(k => k * Math.PI / 2) : tf.rot === '180' ? [0, Math.PI] : tf.rot === 'free' ? [0, 1, 2, 3, 4, 5, 6, 7].map(k => k * Math.PI / 4) : [0], ms = tf.mirror ? [false, true] : [false], opts = [];
        for (const t of ths) for (const m of ms) { const c = Math.cos(t), s = Math.sin(t), X = (m ? en.y : en.x) - .5, Y = (m ? en.x : en.y) - .5, p = c * X - s * Y, q = s * X + c * Y; opts.push({ t, m, k: p + q }); }
        const good = opts.filter(o => o.k < .2), pick = good.length ? good[(rng() * good.length) | 0] : opts.reduce((a, b) => b.k < a.k ? b : a);
        th = pick.t; mir = pick.m; } }
    // M = R(th) * S(sq, 1/sq) * (mirror ? swap : I)
    const c = Math.cos(th), s = Math.sin(th); let a = c * sq, b = -s / sq, cc = s * sq, d = c / sq; if (mir) { [a, b] = [b, a]; [cc, d] = [d, cc]; }
    const lin = (u, v) => [a * (u - .5) + b * (v - .5), cc * (u - .5) + d * (v - .5)];
    // fit: bounding box of the geometry after the linear part, then shrink only if it no longer fits, shift back inside
    const P = []; for (const n of md.nodes) { const r = (Math.max(...[].concat(n.r || 4)) + 2) / span; P.push([n.x - r, n.y - r], [n.x + r, n.y + r], [n.x - r, n.y + r], [n.x + r, n.y - r]); }
    for (const e of md.edges) for (const p of e.pts || []) P.push(p);
    for (const f of md.features) { if (f.t === 'border' || f.t === 'modules') continue; for (const p of f.pts || []) P.push(p); if (f.c) { const rx = f.rx || f.r || .1, ry = f.ry || f.r || rx; P.push([f.c[0] - rx, f.c[1] - ry], [f.c[0] + rx, f.c[1] + ry]); } if (f.x !== undefined) P.push([f.x, f.y]); }
    if (!P.length) P.push([0, 0], [1, 1]);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [u, v] of P) { const [p, q] = lin(u, v); x0 = Math.min(x0, p); x1 = Math.max(x1, p); y0 = Math.min(y0, q); y1 = Math.max(y1, q); }
    const k = Math.min(1, 1 / Math.max(1e-6, x1 - x0), 1 / Math.max(1e-6, y1 - y0));
    const sx = .5 + x0 * k < 0 ? -(.5 + x0 * k) : .5 + x1 * k > 1 ? 1 - (.5 + x1 * k) : 0, sy = .5 + y0 * k < 0 ? -(.5 + y0 * k) : .5 + y1 * k > 1 ? 1 - (.5 + y1 * k) : 0;
    const A = [a * k * span, b * k * span, cc * k * span, d * k * span], ox = m + (.5 + sx) * span, oy = m + (.5 + sy) * span, det = A[0] * A[3] - A[1] * A[2];
    const fw = (u, v) => [ox + A[0] * (u - .5) + A[1] * (v - .5), oy + A[2] * (u - .5) + A[3] * (v - .5)];
    const inv = (x, y) => { const p = x - ox, q = y - oy; return [.5 + (A[3] * p - A[1] * q) / det, .5 + (-A[2] * p + A[0] * q) / det]; };
    return { fw, inv, scale: k * span, rot: th, mir, sq };
  }

  // ---------------------------------------------------------------------------------------------- polylines
  // densify a polyline (tile coords) into samples ~step apart with tangent + arc length; smooth = centripetal-ish Catmull-Rom
  function samples(P, smooth, closed, step = .4) {
    let Q = P;
    if (smooth && P.length >= 3) { Q = []; const n = P.length, at = i => closed ? P[(i + n) % n] : P[clamp(i, 0, n - 1)];
      for (let i = 0; i < (closed ? n : n - 1); i++) { const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2), seg = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 1.2));
        for (let t = 0; t < seg; t++) { const u = t / seg, u2 = u * u, u3 = u2 * u; Q.push([0, 1].map(k => .5 * (2 * p1[k] + (-p0[k] + p2[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u3))); } }
      Q.push(closed ? P[0] : P[n - 1]); }
    else if (closed) Q = P.concat([P[0]]);
    const out = []; let s = 0;
    for (let i = 0; i < Q.length - 1; i++) { const [ax, ay] = Q[i], [bx, by] = Q[i + 1], d = Math.hypot(bx - ax, by - ay); if (d < 1e-6) continue; const n = Math.max(1, Math.ceil(d / step)), tx = (bx - ax) / d, ty = (by - ay) / d;
      for (let k = 0; k < n; k++) out.push({ x: ax + (bx - ax) * k / n, y: ay + (by - ay) * k / n, tx, ty, s: s + d * k / n }); s += d; }
    const l = Q[Q.length - 1], pv = out[out.length - 1] || { tx: 1, ty: 0 }; out.push({ x: l[0], y: l[1], tx: pv.tx, ty: pv.ty, s });
    return out;
  }

  // ---------------------------------------------------------------------------------------------- corridor kinds
  // w width, noise edge wobble, road = path strip radius down the middle, square = crisp square brush (built halls), man = manhattan
  // routing (axis-aligned legs: clean walls on screen), wob = tunnel wobble, sky = open sky (pit) on both sides, bend = default curve
  const KIND = T.KIND = {
    path: { w: 4, noise: 1, road: .85, bend: .18 }, road: { w: 5, noise: .5, road: 1.5, bend: .12 }, tunnel: { w: 3.6, noise: .8, wob: 1, bend: .25 },
    hall: { w: 3, noise: 0, road: .5, square: 1, man: 1 }, corridor: { w: 3, noise: 0, road: .5, square: 1 }, field: { w: 14, noise: 2.6, bend: .1 },
    skybridge: { w: 3.2, noise: 0, road: .5, sky: 1 }, lane: { w: 4.6, noise: 0, road: .7, bend: 0 },
    plank: { w: 3, noise: 0, plank: 1, bend: .06 },   // a wooden bridge: PATH laid over whatever is there (sky, water, chasm), floor left alone
  };
  const ROOM_DEF = { path: ['clearing', 'grove', 'pond', 'blobs'], cave: ['cavern', 'blobs', 'pond'], rooms: ['hall', 'court', 'cross', 'octo', 'cover', 'vault'], open: ['clearing', 'grove', 'pond'] };
  T.roomShapes = () => [...new Set(['none', 'rect', 'circle'].concat(Object.keys(XROOM), Object.keys(X().ROOM)))];
  // extra room shapes on top of world.js ROOM
  const XROOM = {
    none: { f(G, x, y, r) { G.disc(x, y, Math.max(1.6, r), FLOOR, 0); } },
    circle: { f(G, x, y, r) { G.disc(x, y, r, FLOOR, .3); } },
    // a SHIP's deck: long along the axis the node's first edge leaves by, flat-ish stern, sides bowing out amidships, tapering to a
    // pointed bow (bow toward +axis unless node.bow = -1). For airships / boats (base: 'pit' maps).
    ship: { f(G, x, y, r, rng, ob, dir, n) { const al = Math.abs(dir.x) >= Math.abs(dir.y), L = r * 1.5, B = r * .55, bs = (n && n.bow) || 1;
      for (let a = -Math.ceil(L) - 1; a <= L + 1; a++) for (let b = -Math.ceil(B) - 1; b <= B + 1; b++) { const t = (a + .5) * bs / L, w = t > 0 ? B * Math.max(0, 1 - Math.pow(t, 1.6)) : t < -.75 ? B * (.7 + .3 * Math.sqrt(Math.max(0, 1 - Math.pow((-.75 - t) / .25, 2)))) : B;
        if (t < -1 || t > 1 || Math.abs(b + .5) > w) continue; const X = Math.floor(x + (al ? a : b)), Y = Math.floor(y + (al ? b : a)); if (G.inb(X, Y)) G.set(X, Y, FLOOR); }
      // engine spots for the theme's propellers (theme.propellers, js/world.js): twin screws off the stern, and on bigger decks a pair of
      // engine pods hung off the sides aft of amidships. {x, y, al: ship along x?, bs: bow sign}
      const sp = G.ships || (G.ships = []), at = (a, b) => ({ x: x + (al ? a : b), y: y + (al ? b : a), al, bs });
      for (const sd of [-1, 1]) sp.push(at(-bs * (L + 1.1), sd * B * .55));
      if (r >= 5) for (const sd of [-1, 1]) sp.push(at(-bs * L * .3, sd * (B + 1.5))); } },
    rect: { f(G, x, y, r, rng, ob, dir) { const al = Math.abs(dir.x) >= Math.abs(dir.y), hw = Math.round(r * (al ? 1.2 : .85)), hh = Math.round(r * (al ? .85 : 1.2)); G.rect(Math.floor(x - hw), Math.floor(y - hh), Math.floor(x + hw), Math.floor(y + hh), FLOOR); } },
    // ---- furnished rooms (2026-11-19 campaign overhaul). Furniture goes in as obstacles: tryPlace keeps every room connected.
    // racks: shelving / server rows parallel to the way through, cross-aisles every ~7 tiles, a clear aisle down the middle
    racks: { f(G, x, y, r, rng, ob, dir) { const B = box(G, x, y, r, dir, 1.3, 1), L = B.al ? B.hw : B.hh, D = B.al ? B.hh : B.hw, kind = r > 6 && rng() < .3 ? ROCK : LOW;
      for (let v = -D + 2; v <= D - 2; v += 3) { if (Math.abs(v) < 2) continue; let seg = []; for (let u = -L + 2; u <= L - 2; u++) { if ((u + L) % 7 === 0 || Math.abs(u) < 1) { if (seg.length) ob.push({ cells: seg, kind }); seg = []; continue; } seg.push(B.at(u, v)); } if (seg.length) ob.push({ cells: seg, kind }); } } },
    // pews: rows of benches across the room with an aisle up the middle, an altar at the far end
    pews: { f(G, x, y, r, rng, ob, dir) { const B = box(G, x, y, r, dir, 1.25, .95), L = B.al ? B.hw : B.hh, D = B.al ? B.hh : B.hw, sg = rng() < .5 ? 1 : -1;
      for (let u = -L + 3; u <= L - 4; u += 2) for (const sd of [-1, 1]) { const c = []; for (let v = 2; v <= D - 2; v++) c.push(B.at(sg * u, sd * v)); ob.push({ cells: c, kind: LOW }); }
      ob.push({ cells: [-1, 0, 1].map(v => B.at(sg * (L - 2), v)), kind: LOW }); } },
    // cells: a cell block - partition walls stick out from both long walls, a wide walk down the middle
    cells: { f(G, x, y, r, rng, ob, dir) { const B = box(G, x, y, r, dir, 1.35, .95), L = B.al ? B.hw : B.hh, D = B.al ? B.hh : B.hw, dep = Math.max(2, Math.min(3, D - 2));
      if (D < 4) return; for (let u = -L + 3; u <= L - 3; u += 4) for (const sd of [-1, 1]) for (let v = D - dep + 1; v <= D; v++) G.K[B.at(u, sd * v)] = WALL;
      for (let u = -L + 5; u <= L - 3; u += 4) for (const sd of [-1, 1]) if (rng() < .35) ob.push({ cells: [B.at(u - 1, sd * (D - 1))], kind: LOW }); } },
    // pool: a sunk basin in the middle, walkway all round
    pool: { f(G, x, y, r, rng, ob, dir) { const B = box(G, x, y, r, dir, 1.15, .9), c = []; for (let v = -B.D + 3; v <= B.D - 3; v++) for (let u = -B.L + 3; u <= B.L - 3; u++) c.push(B.at(u, v)); if (c.length) ob.push({ cells: c, kind: PIT }); } },
    // crater: a round pit (cooling pond, lava well, sinkhole) ringed by a walkway and boulders
    crater: { f(G, x, y, r, rng, ob) { G.disc(x, y, r, FLOOR, .8); ob.push({ cells: X().cellsDisc(G, x, y, r * .48, .7), kind: PIT }); for (let i = 0; i < 5; i++) { const a = rng() * 6.283, d = r * (.78 + .1 * rng()); ob.push({ cells: [cellAt(G, x + Math.cos(a) * d, y + Math.sin(a) * d)], kind: ROCK }); } } },
    // tombs: a churchyard / ossuary - staggered rows of low grave slabs
    tombs: { f(G, x, y, r, rng, ob, dir) { const B = box(G, x, y, r, dir, 1.15, 1.05); for (let v = -B.D + 2, row = 0; v <= B.D - 2; v += 2, row++) for (let u = -B.L + 2 + (row & 1); u <= B.L - 2; u += 3) { if (Math.abs(u) < 2 && Math.abs(v) < 2) continue; if (rng() < .8) ob.push({ cells: [B.at(u, v)], kind: LOW }); } } },
    // garden: a round hedge ring with four gates around a statue / fountain
    garden: { f(G, x, y, r, rng, ob) { G.disc(x, y, r, FLOOR, .5); const rr = r * .6, ph = rng() * 1.57, arcs = [[], [], [], []];
      for (let a = 0; a < 6.283; a += .5 / rr) { const q = ((a + ph) % 6.283) / 1.5708, k = q | 0; if (q - k < .2 || q - k > .8) continue; const i = cellAt(G, x + Math.cos(a + ph) * rr, y + Math.sin(a + ph) * rr); if (!arcs[k].includes(i)) arcs[k].push(i); }
      for (const c of arcs) if (c.length) ob.push({ cells: c, kind: LOW }); ob.push({ cells: [cellAt(G, x, y)], kind: ROCK }); } },
    // machines: big 2x2 boilers / presses in a grid, an aisle down the middle
    machines: { f(G, x, y, r, rng, ob, dir) { const B = box(G, x, y, r, dir, 1.25, 1); for (let v = -B.D + 2; v <= B.D - 3; v += 5) for (let u = -B.L + 2; u <= B.L - 3; u += 5) { if (Math.abs(v + .5) < 2.5) continue; ob.push({ cells: [B.at(u, v), B.at(u + 1, v), B.at(u, v + 1), B.at(u + 1, v + 1)], kind: rng() < .5 ? WALL : ROCK }); } } },
    // stalls: a food court / market - scattered two-seat tables and the odd kiosk
    stalls: { f(G, x, y, r, rng, ob, dir) { const B = box(G, x, y, r, dir, 1.2, 1.05), n = Math.round(B.L * B.D / 7); for (let k = 0; k < n; k++) { const u = Math.round((rng() * 2 - 1) * (B.L - 2)), v = Math.round((rng() * 2 - 1) * (B.D - 2)); if (Math.abs(u) < 2 && Math.abs(v) < 2) continue; ob.push(rng() < .2 ? { cells: [B.at(u, v), B.at(u + 1, v), B.at(u, v + 1), B.at(u + 1, v + 1)], kind: ROCK } : { cells: rng() < .5 ? [B.at(u, v), B.at(u + 1, v)] : [B.at(u, v), B.at(u, v + 1)], kind: LOW }); } } },
    // ruin: a clearing with stubs of broken wall (shots fly over them)
    ruin: { f(G, x, y, r, rng, ob, dir, n, rd) { G.disc(x, y, r, FLOOR, 1); const segs = [];
      for (let k = 0; k < 4 + ((rng() * 3) | 0); k++) { const a = rng() * 6.283, d = r * (.35 + .45 * rng()), cx = x + Math.cos(a) * d, cy = y + Math.sin(a) * d, hz = rng() < .5, len = 2 + ((rng() * 3) | 0), c = [];
        for (let i = 0; i < len; i++) c.push(cellAt(G, cx + (hz ? i : 0), cy + (hz ? 0 : i))); ob.push({ cells: c, kind: WALL }); segs.push(c); }
      rd.push(() => { for (const c of segs) for (const i of c) if (G.K[i] === WALL) { G.lowCol[i] = 1; G.HS[i] = .3 + .3 * hash(i % G.N, i / G.N | 0); } }); } },
    // spires: a cavern bristling with crystal / mushroom / stalagmite clusters
    spires: { f(G, x, y, r, rng, ob) { G.disc(x, y, r * .8, FLOOR, 1.3); for (let i = 0; i < 3; i++) { const a = rng() * 6.283, d = r * (.3 + .3 * rng()); G.disc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * (.4 + .2 * rng()), FLOOR, 1.2); }
      for (let k = 0; k < Math.round(r * 1.3); k++) { const a = rng() * 6.283, d = r * (.25 + .6 * rng()), i = cellAt(G, x + Math.cos(a) * d, y + Math.sin(a) * d); ob.push({ cells: rng() < .4 ? [i, i + 1] : [i], kind: ROCK }); } } },
    // island: a big lumpy floating island / sandbar, a few trees and boulders
    island: { f(G, x, y, r, rng, ob) { G.disc(x, y, r * .82, FLOOR, 1.4); const n = 3 + ((rng() * 3) | 0); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rng(), d = r * (.35 + .2 * rng()); G.disc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * (.4 + .18 * rng()), FLOOR, 1.5); }
      for (let k = 0; k < Math.round(r * .6); k++) { const a = rng() * 6.283, d = r * (.3 + .45 * rng()); ob.push({ cells: [cellAt(G, x + Math.cos(a) * d, y + Math.sin(a) * d)], kind: ROCK }); } } },
    // shrine: a round dais - an altar block in the middle and four pillars
    shrine: { f(G, x, y, r, rng, ob) { G.disc(x, y, r, FLOOR, .4); for (let i = 0; i < 4; i++) { const a = i * 1.5708 + .785; ob.push({ cells: [cellAt(G, x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55)], kind: ROCK }); }
      ob.push({ cells: [cellAt(G, x - .5, y - .5), cellAt(G, x + .5, y - .5), cellAt(G, x - .5, y + .5), cellAt(G, x + .5, y + .5)], kind: LOW }); } },
    // pens: a farmyard - fenced pens (low) with gaps, in two rows
    pens: { f(G, x, y, r, rng, ob, dir) { const B = box(G, x, y, r, dir, 1.3, 1); for (let u0 = -B.L + 2; u0 + 4 <= B.L - 1; u0 += 6) for (const sd of [-1, 1]) { const v0 = sd < 0 ? -B.D + 2 : 2, c = [];
      for (let u = u0; u <= u0 + 4; u++) for (const v of [v0, v0 + 3]) if (u !== u0 + 2) c.push(B.at(u, v)); for (let v = v0; v <= v0 + 3; v++) c.push(B.at(u0, v), B.at(u0 + 4, v)); if (v0 + 3 <= B.D - 1) ob.push({ cells: [...new Set(c)], kind: LOW }); } } },
    // ---- interiors for the map-only signature templates (2026-11-28); reusable anywhere. Node options read from the mapdef node.
    // tables: a grid of single-cell tables (ROCK: the theme draws a table) every node.gap tiles (default 3), cross aisles kept clear
    // through the middle. A card room, a cafe, a mahjong parlour, a canteen.
    tables: { f(G, x, y, r, rng, ob, dir, n) { const B = box(G, x, y, r, dir, 1.2, .95), s = (n && n.gap) || 3, aisle = (n && n.aisle) !== undefined ? n.aisle : 1;
      for (let v = -B.D + 2; v <= B.D - 2; v += s) for (let u = -B.L + 2; u <= B.L - 2; u += s) { if (aisle && (Math.abs(u) < 1.5 || Math.abs(v) < 1.5)) continue; ob.push({ cells: [B.at(u, v)], kind: ROCK }); } } },
    // booths: small private rooms built along both long walls (partition walls, a front wall with one door each, a table in each),
    // a corridor down the middle. node.bw = booth width inside (default 3), node.bd = depth (default 3). Karaoke rooms, VIP rooms.
    booths: { f(G, x, y, r, rng, ob, dir, n) { const B = box(G, x, y, r, dir, 1.35, 1.1), L = B.L, D = B.D, bw = (n && n.bw) || 3, bd = Math.min((n && n.bd) || 3, D - 3);
      if (bd < 2) return; const step = bw + 1, used = Math.floor((2 * L - 1) / step) * step, u0 = -Math.floor(used / 2);
      for (const sd of [-1, 1]) { const front = sd * (D - bd);
        for (let u = u0; u <= u0 + used; u++) G.K[B.at(u, front)] = WALL;                                                   // the front wall
        for (let u = u0; u <= u0 + used; u += step) for (let v = D - bd; v <= D; v++) G.K[B.at(u, sd * v)] = WALL;          // partitions
        for (let u = u0; u + step <= u0 + used; u += step) { const mid = u + Math.ceil(bw / 2); G.K[B.at(mid, front)] = FLOOR;   // the door
          ob.push({ cells: [B.at(mid, sd * (D - bd + Math.ceil(bd / 2) + (bd > 2 ? 0 : 0)))], kind: ROCK }); } } } },
    // bleachers: an arena floor with banks of seating rows (LOW) along both long sides, stair aisles cut through every ~7 seats;
    // the middle stays one big open floor. node.rows = rows per bank (default 3), node.ends: true = banks on the short sides too.
    bleachers: { f(G, x, y, r, rng, ob, dir, n, rd) { const B = box(G, x, y, r, dir, 1.3, 1), L = B.L, D = B.D, rows = Math.min((n && n.rows) || 3, Math.floor((D - 4) / 2));
      for (const sd of [-1, 1]) for (let k = 0; k < rows; k++) { const v = sd * (D - 1 - k * 2); let seg = [];
        for (let u = -L + 2; u <= L - 2; u++) { if ((u + L) % 8 === 0) { if (seg.length) ob.push({ cells: seg, kind: LOW }); seg = []; continue; } seg.push(B.at(u, v)); } if (seg.length) ob.push({ cells: seg, kind: LOW }); }
      // node.runway = width: a PATH strip down the middle of the long axis from the node.runFrom end (-1 = start of u, default) to
      // node.runTo (fraction of the half-length past the centre, default .25): a catwalk / stage runway / processional carpet
      if (n && n.runway) { const rw = n.runway, sg = n.runFrom || -1, to = Math.round(L * (n.runTo !== undefined ? n.runTo : .25)), cells = [];   // painted after the corridors (rd): a hall crossing the floor cannot cut it
        for (let u = -L; u <= to; u++) for (let v = -Math.floor(rw / 2); v < Math.ceil(rw / 2); v++) cells.push(B.at(sg < 0 ? u : -u, v)); rd.push(() => { for (const i of cells) if (walk(G.K[i])) G.K[i] = PATH; }); }
      if (n && n.ends) for (const sd of [-1, 1]) for (let k = 0; k < rows; k++) { const u = sd * (L - 1 - k * 2), c = []; for (let v = -D + 2 + rows * 2; v <= D - 2 - rows * 2; v++) if (Math.abs(v) > 1) c.push(B.at(u, v)); if (c.length) ob.push({ cells: c, kind: LOW }); } } },
    // aisles: a showroom of free-standing display walls (WALL, one cell thick: hanging carpets, shelving, partition screens) in parallel
    // rows across the way through, each broken by a gap that alternates sides so the aisles weave; node.gap = rows apart (default 3)
    aisles: { f(G, x, y, r, rng, ob, dir, n) { const B = box(G, x, y, r, dir, 1.2, 1.05), L = B.L, D = B.D, s = (n && n.gap) || 3; let k = 0;
      for (let u = -L + 2; u <= L - 2; u += s, k++) { const gapAt = (k & 1 ? 1 : -1) * Math.max(0, D - 3), c = []; for (let v = -D + 2; v <= D - 2; v++) if (Math.abs(v - gapAt) > 1 && Math.abs(v) > (n && n.mid ? 1 : -1)) c.push(B.at(u, v)); if (c.length) ob.push({ cells: c, kind: WALL }); } } },
  };
  const cellAt = (G, x, y) => Math.floor(y) * G.N + Math.floor(x);
  // an axis-aligned room, long side along the way through (dir); at(u, v) = cell u across x, v across y from the centre
  const box = (G, x, y, r, dir, a, b) => { const al = Math.abs(dir.x) >= Math.abs(dir.y), hw = Math.max(2, Math.round(r * (al ? a : b))), hh = Math.max(2, Math.round(r * (al ? b : a))), X0 = Math.floor(x), Y0 = Math.floor(y);
    G.rect(X0 - hw, Y0 - hh, X0 + hw, Y0 + hh, FLOOR); return { al, hw, hh, L: al ? hw : hh, D: al ? hh : hw, at: (u, v) => B_at(G, X0, Y0, al, u, v) }; };
  // u runs along the long side, v across it
  const B_at = (G, X0, Y0, al, u, v) => al ? (Y0 + v) * G.N + X0 + u : (Y0 + u) * G.N + X0 + v;

  // ---------------------------------------------------------------------------------------------- libraries
  const structOf = (md, id) => (md.structs && md.structs[id]) || LW.STRUCTS[id] || null;
  const tilesetOf = (md, id) => { const t = (md.tilesets && md.tilesets[id]) || LW.TILESETS[id]; if (!t) return null; return t.tiles && t.tiles.length ? t : (t.auto ? Object.assign({}, t, T.autoTiles(t.auto)) : t); };
  // orient a char grid: rot quarter turns clockwise, mirror = flip left-right first
  const orient = (rows, rot, mir) => { let g = rows.map(r => r.split('')); if (mir) g = g.map(r => r.slice().reverse());
    for (let k = 0; k < ((rot % 4) + 4) % 4; k++) { const h = g.length, w = g[0].length, n = []; for (let x = 0; x < w; x++) { const row = []; for (let y = h - 1; y >= 0; y--) row.push(g[y][x]); n.push(row); } g = n; }
    return g.map(r => r.join('')); };
  T.orient = orient;
  const OPEN = c => c === '.' || c === 'd' || c === 'D' || c === '_' || c === ',';
  // edge socket strings, read in increasing x (N,S) / increasing y (E,W): a tile fits east of another when A.E === B.W
  const sockets = rows => { const C = rows.length, W = rows[0].length, col = x => rows.map(r => OPEN(r[x]) ? 1 : 0).join(''), row = y => rows[y].split('').map(c => OPEN(c) ? 1 : 0).join('');
    return { N: row(0), E: col(W - 1), S: row(C - 1), W: col(0) }; };
  T.sockets = sockets;
  // every orientation of every tile, de-duplicated
  function expandSet(TS) { if (TS._exp) return TS._exp; const out = [], seen = new Set();
    for (const t of TS.tiles) for (const mir of t.mirror === false ? [false] : [false, true]) for (let r = 0; r < (t.rot === false ? 1 : 4); r++) { const rows = orient(t.rows, r, mir), key = rows.join('|'); if (seen.has(key)) continue; seen.add(key);
      const s = sockets(rows), cl = v => /^0+$/.test(v); out.push({ id: t.id, rows, w: t.w === undefined ? 1 : t.w, s, mask: (cl(s.N) ? 0 : 1) | (cl(s.E) ? 0 : 2) | (cl(s.S) ? 0 : 4) | (cl(s.W) ? 0 : 8) }); }
    return (TS._exp = out); }
  T.expandSet = expandSet;

  // AUTOMAKE: a complete module set for cell size C: every combination of closed / wide / choke sides, in several interior styles.
  //   wide doorways are 3 tiles, choke doorways are one tile wide.
  T.autoTiles = (o = {}) => { const C = Math.max(5, (o.C || 7) | 1), c = C >> 1, wide = Math.max(3, o.wide || 3) | 1, hw = wide >> 1, styles = o.styles || ['hall', 'chamber', 'crypt', 'pillars'], tiles = [];
    const W = Object.assign({ hall: 3, chamber: 1.4, crypt: 1, pillars: 1, racks: 1.2, bunks: 1, pool: .5, machine: 1, cave: 1.6, cells: 1, rubble: 1 }, o.w || {});
    for (let m = 1; m < 81; m++) { const sd = [m % 3, ((m / 3) | 0) % 3, ((m / 9) | 0) % 3, ((m / 27) | 0) % 3];   // N E S W: 0 closed, 1 wide, 2 choke
      for (const st of styles) { const g = []; for (let y = 0; y < C; y++) g.push(new Array(C).fill('#'));
        const open = (x, y, ch = '.') => { if (x >= 0 && y >= 0 && x < C && y < C) g[y][x] = ch; };
        const nOpen = sd.filter(v => v).length;
        if (st === 'hall') { for (let y = c - 1; y <= c + 1; y++) for (let x = c - 1; x <= c + 1; x++) open(x, y);
          sd.forEach((v, d) => { if (!v) return; for (let k = 1; k < c; k++) for (let q = -1; q <= 1; q++) { const [x, y] = d === 0 ? [c + q, k] : d === 2 ? [c + q, C - 1 - k] : d === 1 ? [C - 1 - k, c + q] : [k, c + q]; open(x, y); } });
          if (nOpen === 1) for (let y = c - 2; y <= c + 2; y++) for (let x = c - 2; x <= c + 2; x++) if (Math.abs(x - c) + Math.abs(y - c) <= 3) open(x, y);   // dead ends end in a little chamber
        } else { for (let y = 1; y < C - 1; y++) for (let x = 1; x < C - 1; x++) open(x, y);
          if (st === 'chamber' || st === 'pillars') for (const [x, y] of [[2, 2], [C - 3, 2], [2, C - 3], [C - 3, C - 3]]) if (C >= 7) g[y][x] = st === 'pillars' ? '+' : 'o';
          if (st === 'crypt') sd.forEach((v, d) => { if (v) return; for (let k = 2; k < C - 2; k += 2) { const [x, y] = d === 0 ? [k, 1] : d === 2 ? [k, C - 2] : d === 1 ? [C - 2, k] : [1, k]; g[y][x] = '='; } });
          if (st === 'crypt' && nOpen === 1) g[c][c] = '=';
          // furnished styles (campaign overhaul): every one keeps the middle row + column clear, so any doorway reaches any other
          const hs = (a, b) => LW.hash(m * 7 + a, b * 13 + C), mid = (x, y) => Math.abs(x - c) <= 1 || Math.abs(y - c) <= 1;
          if (st === 'racks') { const hz = hs(1, 1) < .5; for (const k of [2, C - 3]) for (let q = 2; q <= C - 3; q++) { const [x, y] = hz ? [q, k] : [k, q]; if (Math.abs((hz ? x : y) - c) > 0 && !(Math.abs(k - c) <= 1)) g[y][x] = '='; } }
          if (st === 'bunks') sd.forEach((v, d) => { if (v) return; for (let k = 2; k < C - 2; k++) { if (Math.abs(k - c) === 0) continue; const [x, y] = d === 0 ? [k, 1] : d === 2 ? [k, C - 2] : d === 1 ? [C - 2, k] : [1, k]; g[y][x] = '='; } });
          if (st === 'pool' && C >= 9) for (let y = c - 1; y <= c + 1; y++) for (let x = c - 1; x <= c + 1; x++) g[y][x] = '~';
          if (st === 'machine') { if (C >= 9) for (const [x0, y0] of [[2, 2], [C - 4, 2], [2, C - 4], [C - 4, C - 4]]) { if (hs(x0, y0) < .25) continue; for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) g[y0 + dy][x0 + dx] = '+'; } else g[2][2] = 'o'; }
          if (st === 'cave') { for (let y = 1; y < C - 1; y++) for (let x = 1; x < C - 1; x++) { const e = Math.min(x, y, C - 1 - x, C - 1 - y); if (mid(x, y)) continue; if (e === 1 && hs(x, y) < .55) g[y][x] = '#'; else if (e === 2 && hs(x, y) < .12) g[y][x] = 'o'; } }
          if (st === 'cells' && C >= 9) sd.forEach((v, d) => { if (v) return; for (let k = 2; k < C - 1; k += 4) { if (Math.abs(k - c) <= 1) continue; for (let e = 1; e <= 2; e++) { const [x, y] = d === 0 ? [k, e] : d === 2 ? [k, C - 1 - e] : d === 1 ? [C - 1 - e, k] : [e, k]; g[y][x] = '#'; } } });
          if (st === 'rubble') for (let y = 1; y < C - 1; y++) for (let x = 1; x < C - 1; x++) if (!mid(x, y) && hs(x, y) < .14) g[y][x] = hs(y, x) < .5 ? '=' : '%'; }
        // doorways through the border
        sd.forEach((v, d) => { if (!v) return; const h = v === 1 ? hw : 0; for (let q = -h; q <= h; q++) { const [x, y] = d === 0 ? [c + q, 0] : d === 2 ? [c + q, C - 1] : d === 1 ? [C - 1, c + q] : [0, c + q]; g[y][x] = '.'; }
          if (v === 2) { const [x, y] = d === 0 ? [c, 1] : d === 2 ? [c, C - 2] : d === 1 ? [C - 2, c] : [1, c]; g[y][x] = '.'; } });
        tiles.push({ id: st + '_' + sd.join(''), rows: g.map(r => r.join('')), w: W[st] || 1, rot: false, mirror: false }); } }
    return { C, tiles }; };

  // ---------------------------------------------------------------------------------------------- the build
  // G from world.js mkGrid. P = T.prepare() result.
  T.build = (G, L, PR) => {
    const N = G.N, K = G.K, rng = G.rng, md = PR.md, XL = X(), ROOM = Object.assign({}, XL.ROOM, XROOM), PP = (x, y, r) => ({ x, y, r });
    const xf = mkXf(md, N, rng, L), type = md.type || L.type || 'path';
    G.mapdef = md.id || 'inline'; G.variant = PR.variant; G.xf = xf;
    // per-cell extras read by the renderer (world.js prep/finish)
    const HS = G.HS = new Float32Array(N * N).fill(1), NF = G.noFront = new Uint8Array(N * N), KP = G.keep = new Uint8Array(N * N), LC = G.lowCol = new Uint8Array(N * N), NP = G.noProp = new Uint8Array(N * N), SKN = G.skin = new Uint8Array(N * N);
    G.skins = []; const skinIdx = id => { if (!id || !LW.Themes || !LW.Themes.all[id]) return 0; let i = G.skins.indexOf(id); if (i < 0) { G.skins.push(id); i = G.skins.length - 1; } return i + 1; };
    if (md.frontScale !== undefined) G.frontScale = md.frontScale;
    const targets = [], ob = [], rd = [], late = [], postB = [];
    // base: what the drawing is carved out of. 'pit' = open sky / water everywhere (floating islands joined by plank bridges)
    if (md.base === 'pit') K.fill(PIT); else if (md.base === 'floor') { for (let y = 3; y < N - 3; y++) for (let x = 3; x < N - 3; x++) K[y * N + x] = FLOOR; }
    const MM = G.modMask = new Uint8Array(N * N);
    const tw = p => xf.fw(p[0], p[1]);   // normalised point -> tiles
    const at = (x, y) => Math.floor(y) * N + Math.floor(x);
    const inb = (x, y) => x >= 3 && y >= 3 && x < N - 3 && y < N - 3;

    // ---- nodes -> tile positions (jittered)
    const jit = (md.transform && md.transform.jitter) || 0, NODE = {}, TH = md.thick || 1;   // thick: rooms + corridors scaled together (size tuning)
    for (const n of md.nodes) { const [x, y] = tw([n.x, n.y]), a = rng() * 6.283, d = jit * rng(); NODE[n.id] = Object.assign({}, n, { X: x + Math.cos(a) * d, Y: y + Math.sin(a) * d, R: roll(n.r === undefined ? 4 : n.r, rng) * (n.shape === 'none' ? 1 : TH), inc: [] }); }

    // ---- pass A: floor areas + module regions
    const cellsOf = (F, fn) => { for (let y = 3; y < N - 3; y++) for (let x = 3; x < N - 3; x++) { const [u, v] = xf.inv(x + .5, y + .5); const d = shapeIn(F, u, v) * xf.scale + (F.noise === undefined ? 1.2 : F.noise) * (vn(x * .21 + 3, y * .21 + 7) - .5) * 2; if (d > 0) fn(y * N + x, d, x, y); } };
    const regions = [];
    for (const F of md.features) {
      if (F.t === 'area' && (F.fill || 'floor') === 'floor') cellsOf(F, i => { K[i] = FLOOR; });
      if (F.t === 'area' && F.fill === 'path') cellsOf(F, i => { K[i] = PATH; });
      if (F.t === 'modules') regions.push(F);
    }
    for (const F of regions) modules(G, md, F, xf, rng, { targets, MM, NF, NP, SKN, skinIdx });

    // ---- edges: route, carve
    const crossings = [], edgeS = [];
    for (const e of md.edges) {
      const A = NODE[e.a], B = NODE[e.b], k = KIND[e.kind] || KIND.path, w = roll(e.w === undefined ? k.w : e.w, rng) * Math.sqrt(TH), n = e.n || 1, sep = e.sep === undefined ? 2.5 : e.sep;
      A.inc.push(e); if (B !== A) B.inc.push(e); A.maxW = Math.max(A.maxW || 0, w * n + (n - 1) * sep); B.maxW = Math.max(B.maxW || 0, w * n + (n - 1) * sep);
      let P = [[A.X, A.Y]].concat((e.pts || []).map(tw)); const loop = e.a === e.b && P.length > 2; if (!loop) P.push([B.X, B.Y]);
      if (!e.pts || !e.pts.length) { const bend = e.bend !== undefined ? roll(e.bend, rng) : (rng() * 2 - 1) * (k.bend || 0); if (Math.abs(bend) > .01) { const dx = B.X - A.X, dy = B.Y - A.Y; P = [P[0], [(A.X + B.X) / 2 - dy * bend, (A.Y + B.Y) / 2 + dx * bend], P[P.length - 1]]; } }
      if (k.man) { const M = [P[0]]; for (let i = 1; i < P.length; i++) { const p = M[M.length - 1], q = P[i]; if (Math.abs(p[0] - q[0]) > .5 && Math.abs(p[1] - q[1]) > .5) M.push(rng() < .5 ? [q[0], p[1]] : [p[0], q[1]]); M.push(q); } P = M; }
      let S = samples(P, !k.man && P.length > 2, loop);
      if (k.wob) { const amp = (e.wob === undefined ? 1 : e.wob) * 1.1, ph = rng() * 6.283, len = S[S.length - 1].s || 1; S = S.map(q => { const o = Math.sin(q.s / len * Math.PI) * Math.sin(q.s * .35 + ph) * amp; return Object.assign({}, q, { x: q.x - q.ty * o, y: q.y + q.tx * o }); }); }
      edgeS.push({ e, S, w, k });
      // a corridor that runs into a module region stops at its border (the modules carry the way on; repair() opens a door)
      const inA = MM[at(A.X, A.Y)], inB = MM[at(B.X, B.Y)], clip = q => !!((inA || inB) && MM[at(q.x, q.y)]);
      const len = S[S.length - 1].s || 1, brush = (x, y, r) => { if (k.plank) { for (const o of [PIT, WALL, VOID]) G.disc(x, y, r, PATH, 0, o); return; } if (k.square) { const r2 = r - .01; G.rect(Math.round(x - r2), Math.round(y - r2), Math.round(x + r2) - 1, Math.round(y + r2) - 1, FLOOR); } else { if (k.noise) G.disc(x, y, r, FLOOR, k.noise); G.disc(x, y, Math.max(1.3, r - (k.noise || 0)), FLOOR, 0); } };
      if (k.plank) { postB.push(() => { for (const q of S) if (!clip(q)) brush(q.x, q.y, w / 2); }); continue; }   // bridges go in after the water / chasms they cross
      for (const q of S) { if (clip(q)) continue;
        if (n > 1) { const env = Math.max(0, Math.min(1, q.s / 3, (len - q.s) / 3 + .001)); for (let c = 0; c < n; c++) { const o = (c - (n - 1) / 2) * (w + sep) * env; brush(q.x - q.ty * o, q.y + q.tx * o, w / 2); } }
        else brush(q.x, q.y, w / 2); }
      // roads / conveyors / carpets down the middle (after obstacles, on floor only)
      const road = e.road !== undefined ? e.road : k.road; if (road) rd.push(() => { for (let i = 0; i < S.length; i += 2) { const q = S[i]; if (clip(q)) continue;
        if (n > 1) { const env = Math.max(0, Math.min(1, q.s / 3, (len - q.s) / 3)); for (let c = 0; c < n; c++) { const o = (c - (n - 1) / 2) * (w + sep) * env; G.disc(q.x - q.ty * o, q.y + q.tx * o, Math.min(road, .7), PATH, 0, FLOOR); } }
        else G.disc(q.x, q.y, road, PATH, 0, FLOOR); } });
      if (k.sky) rd.push(() => { for (let i = 0; i < S.length; i += 2) G.disc(S[i].x, S[i].y, w / 2 + 3.5, PIT, 0, WALL); });
      // lanes: X crossovers between two copies, rubble choking alternate copies between them
      if (n === 2 && (e.cross || e.debris)) { const off = w / 2 + sep / 2, atS = s => S[clamp(Math.round(s / (len / (S.length - 1))), 0, S.length - 1)], lane = (q, sd) => ({ x: q.x - q.ty * off * sd, y: q.y + q.tx * off * sd });
        const nc = e.cross === true || e.cross === undefined ? clamp(Math.round(len / 22), 2, 8) : e.cross | 0, step = len / (nc + 1), cr = [];
        for (let i = 1; i <= nc; i++) { const s0 = step * i + (rng() - .5) * step * .3, q0 = atS(s0 - 2.4), q1 = atS(s0 + 2.4); cr.push(s0); const A0 = lane(q0, -1), B0 = lane(q0, 1), A1 = lane(q1, -1), B1 = lane(q1, 1); G.line(A0.x, A0.y, B1.x, B1.y, 2.6, FLOOR); G.line(B0.x, B0.y, A1.x, A1.y, 2.6, FLOOR); }
        if (e.debris) { const marks = [5].concat(cr, [len - 5]); let side = rng() < .5 ? 1 : -1;
          for (let i = 0; i < marks.length - 1; i++) { const q = atS((marks[i] + marks[i + 1]) / 2), c = lane(q, side), cells = [];
            for (let y = Math.floor(c.y - w); y <= c.y + w; y++) for (let x = Math.floor(c.x - w); x <= c.x + w; x++) { if (!inb(x, y)) continue; const dx = x + .5 - c.x, dy = y + .5 - c.y, al = dx * q.tx + dy * q.ty, ac = -dx * q.ty + dy * q.tx; if (Math.abs(al) < 1.1 && Math.abs(ac) < w / 2 + .6) cells.push(y * N + x); }
            late.push(() => { for (const ci of cells) if (walk(K[ci])) K[ci] = LOW; }); side = -side; } } }
      // beads: rooms strung along the edge
      const BD = e.beads || (md.beads && !k.plank && !k.sky && e.kind !== 'lane' && e.a !== e.b ? md.beads : null);   // md.beads: a default for every corridor
      if (BD && BD.every > 2 && len > BD.every * 1.2) { const ev = BD.every; for (let s = ev; s < len - ev * .6; s += ev * (.85 + .3 * rng())) { const q = S[clamp(Math.round(s / (len / (S.length - 1))), 0, S.length - 1)];
        const id = '_b' + Object.keys(NODE).length; NODE[id] = { id, X: q.x, Y: q.y, R: roll(BD.r || [3.5, 5.5], rng) * TH, shape: BD.shape || null, role: BD.role || '', inc: [e], dir: { x: q.tx, y: q.ty }, bead: true }; } }
    }

    // ---- rooms (on top of the corridors)
    const bossN = Object.values(NODE).find(n => n.role === 'boss');
    for (const id in NODE) { const n = NODE[id]; let shape = roll(n.shape || ROOM_DEF[type] || ROOM_DEF.path, rng); if (!ROOM[shape]) shape = 'clearing';
      if (n === bossN && L.bossR) { n.R = Math.max(n.R, L.bossR); if (shape === 'none') shape = 'clearing'; }
      if (shape === 'none') n.R = Math.max(1.6, (n.maxW || 3) / 2 + .6);
      // node.axis 'x' | 'y': the way a furnished room runs, in DRAWING coordinates (follows the template's rotation / mirror)
      if (n.axis && !n.bead && !n.dir) { const p0 = xf.fw(n.x, n.y), p1 = xf.fw(n.x + (n.axis === 'x' ? .01 : 0), n.y + (n.axis === 'y' ? .01 : 0)), dx = p1[0] - p0[0], dy = p1[1] - p0[1], d = Math.hypot(dx, dy) || 1; n.dir = { x: dx / d, y: dy / d }; }
      let dir = n.dir; if (!dir) { const e = n.inc[0]; if (e) { const o = NODE[e.a] === n ? NODE[e.b] : NODE[e.a], dx = o.X - n.X, dy = o.Y - n.Y, d = Math.hypot(dx, dy) || 1; dir = { x: dx / d, y: dy / d }; } else dir = { x: 1, y: 0 }; }
      n.dir = dir; n.shapeUsed = shape;
      // painted rooms own every floor cell of their shape, even where a corridor already carved it: blank the walkable ground
      // around the node first, carve, read the shape, then give the corridors back
      let held = null; if (n.paint) { held = []; const E = n.R * 1.8; for (let y = Math.floor(n.Y - E); y <= n.Y + E; y++) for (let x = Math.floor(n.X - E); x <= n.X + E; x++) { if (!inb(x, y)) continue; const i = y * N + x; if (walk(K[i])) { held.push([i, K[i]]); K[i] = WALL; } } }
      const pre = n.level !== undefined || n.paint || n.skin || n.backdrop ? K.slice() : null; ROOM[shape].f(G, n.X, n.Y, n.R, rng, ob, dir, n, rd);
      if (held) { const own = []; for (let i = 0; i < K.length; i++) if (K[i] !== pre[i]) own.push(i); for (const [i, k] of held) if (K[i] === WALL) K[i] = k; n.cells = own; }
      if (pre && !held) { n.cells = []; for (let i = 0; i < K.length; i++) if (K[i] !== pre[i]) n.cells.push(i); }   // a room on a level: exactly what it carved
      if (n.paint === 'path') { const cs = n.cells; rd.push(() => { for (const i of cs) if (K[i] === FLOOR) K[i] = PATH; }); }   // node.paint:'path': the room's floor is the theme's PATH surface (building interiors, kitchens)
      // node.skin: the room's ground (and any post in it) is shaded by another theme (golf greens / bunkers / tees); node.post: a 1-cell
      // ROCK at the centre (the flagstick on a green), drawn by that skin's rock shader
      if (n.post && !n.skin) { const X0 = Math.floor(n.X), Y0 = Math.floor(n.Y); rd.push(() => { const c = Y0 * N + X0; if (walk(K[c])) K[c] = ROCK; }); }   // a bare post (an airship's mast)
      if (n.skin) { const si = skinIdx(n.skin), X0 = Math.floor(n.X), Y0 = Math.floor(n.Y), RR = n.R + .4; rd.push(() => { for (let y = Math.floor(n.Y - RR); y <= n.Y + RR; y++) for (let x = Math.floor(n.X - RR); x <= n.X + RR; x++) { if (!inb(x, y) || Math.hypot(x + .5 - n.X, y + .5 - n.Y) > RR) continue; const i = y * N + x; if (walk(K[i])) { SKN[i] = si; NP[i] = 1; } } if (n.post) { const c = Y0 * N + X0; K[c] = ROCK; SKN[c] = si; } }); }
      // node.backdrop: k (tiles): the room's back sides (toward the top of the screen: -x / -y) are built up into solid WALL k deep,
      // so a balcony hangs off the face of a tower block instead of floating in the air. Walkable ground is never covered.
      if (n.backdrop && n.cells) { const cs = n.cells, D = n.backdrop; rd.push(() => { const room = new Set(cs.filter(i => walk(K[i])));
        for (const i of room) { const x = i % N, y = (i / N) | 0; for (let a = 0; a <= D; a++) for (let b = 0; b <= D; b++) { if (!a && !b) continue; const X = x - a, Y = y - b; if (!inb(X, Y)) continue; const j = Y * N + X; if (!walk(K[j]) && !room.has(j)) { K[j] = WALL; KP[j] = 1; } } } }); }
      targets.push(at(n.X, n.Y)); }

    // ---- pass B: water, borders, walls, blocker areas
    const before = K.slice();
    for (const F of md.features) {
      if (F.t === 'area' && F.fill && F.fill !== 'floor' && F.fill !== 'path') { const kk = { wall: WALL, pit: PIT, low: LOW, void: WALL }[F.fill];
        if (F.fill === 'rocks') cellsOf(F, (i, d, x, y) => { if (K[i] === FLOOR && hash(x * 3 + 1, y * 7 + 2) < (F.density || .12)) K[i] = ROCK; });
        else if (kk !== undefined) { const keep = F.rim ? K.slice() : null, nearWalk = i => { const x = i % N, y = (i / N) | 0; for (let dy = -F.rim; dy <= F.rim; dy++) for (let dx = -F.rim; dx <= F.rim; dx++) { const j = (y + dy) * N + x + dx; if (j >= 0 && j < N * N && walk(keep[j])) return true; } return false; };
          cellsOf(F, i => { if (F.on === 'wall' && K[i] !== WALL) return; if (keep && nearWalk(i)) return; K[i] = kk; if (F.on) KP[i] = 1; }); } }   // on:'wall' fills are scenery (seats): never faded to void
      if (F.t === 'lake') { const isl = F.island || 0, sh = F.shore || 0;
        cellsOf(Object.assign({}, F, { noise: F.noise === undefined ? 1.6 : F.noise }), (i, d) => { const depth = d / Math.max(1, (F.rx || F.r || .1) * xf.scale); K[i] = isl && depth > 1 - isl ? FLOOR : PIT; if (K[i] === PIT) KP[i] = 1; });   // keep: the middle of a big lake doesn't fade to black
        if (sh > 0) { const big = Object.assign({}, F, { noise: 1 }); if (F.c) { big.rx = (F.rx || F.r || .1) + sh / xf.scale; big.ry = (F.ry || F.r || F.rx || .1) + sh / xf.scale; } cellsOf(big, i => { if (K[i] === WALL) K[i] = FLOOR; }); } }
      if (F.t === 'river') { const P = (F.pts || []).map(tw); if (P.length < 2) continue; const S = samples(P, P.length > 2, false), w = roll(F.w || 3, rng), ph = rng() * 9;
        for (const q of S) G.disc(q.x, q.y, w / 2 + (vn(q.s * .3 + ph, 1.7) - .5) * .9, PIT, 0);
        F._S = S; F._w = w;
        // corridors that cross it get a bridge where they cross
        for (const { S: E, w: ew } of edgeS) for (let i = 0; i < E.length - 1; i += 1) for (let j = 0; j < S.length - 1; j += 1) { const a = E[i], b = E[i + 1], c = S[j], d = S[j + 1];
          const den = (b.x - a.x) * (d.y - c.y) - (b.y - a.y) * (d.x - c.x); if (Math.abs(den) < 1e-9) continue; const t = ((c.x - a.x) * (d.y - c.y) - (c.y - a.y) * (d.x - c.x)) / den, u = ((c.x - a.x) * (b.y - a.y) - (c.y - a.y) * (b.x - a.x)) / den;
          if (t >= 0 && t <= 1 && u >= 0 && u <= 1) { const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t; if (!crossings.some(q => Math.hypot(q.x - x, q.y - y) < 4)) crossings.push({ x, y, tx: a.tx, ty: a.ty, rw: w, bw: clamp(ew * .8, 3, 5) }); } }
        // extra bridges spread along the river where both banks are walkable
        const nb = F.bridges || 0; if (nb > 0) { const len = S[S.length - 1].s; for (let b = 0; b < nb; b++) { const lo = len * b / nb, hi = len * (b + 1) / nb; let best = null, bd = 1e9;
          for (const q of S) { if (q.s < lo || q.s > hi) continue; const o = w / 2 + 2, l = at(q.x - q.ty * o, q.y + q.tx * o), r = at(q.x + q.ty * o, q.y - q.tx * o); if (!walk(before[l]) || !walk(before[r])) continue; const d = Math.abs(q.s - (lo + hi) / 2); if (d < bd) { bd = d; best = q; } }
          if (best && !crossings.some(q => Math.hypot(q.x - best.x, q.y - best.y) < 6)) crossings.push({ x: best.x, y: best.y, tx: -best.ty, ty: best.tx, rw: w, bw: F.bw || 3 }); } } }
      if (F.t === 'rail') rail(G, F, tw);
      if (F.t === 'border') border(G, F, xf, { HS, KP });
      if (F.t === 'wall') { const P = (F.pts || []).map(tw); if (P.length < 2) continue; const S = samples(P, false, false), w = F.w || 1.5, len = S[S.length - 1].s, gaps = F.gaps || 0;
        for (const q of S) { let gap = false; for (let g = 0; g < gaps; g++) if (Math.abs(q.s - len * (g + .5) / gaps) < 1.8) gap = true; if (!gap) G.disc(q.x, q.y, w / 2, WALL, 0); } }
    }
    for (const f of postB) f();
    // ---- structures
    const placed = [];
    const wetUnder = (g, x0, y0) => { for (let y = 0; y < g.length; y++) for (let x = 0; x < g[y].length; x++) if (g[y][x] !== ' ' && K[(y0 + y) * N + x0 + x] === PIT) return true; return false; };
    for (const F of md.features) if (F.t === 'structure') { const S = structOf(md, F.id); if (!S) continue; const cnt = F.count || 1, [cx, cy] = tw([F.x, F.y]), sp = (F.spread || 0) * xf.scale;
      for (let c = 0; c < cnt; c++) { let ok = false;
        for (let t = 0; t < 40 && !ok; t++) { const a = rng() * 6.283, d = c === 0 && cnt === 1 ? 0 : sp * Math.sqrt(rng()), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
          const on = F.on || (cnt > 1 ? 'open' : 'any');   // open: copies prefer open ground; solid: only into rock / wall (rows of rooms beside a corridor)
          if (t < 30 && ((on === 'open' && !walk(K[at(x, y)])) || (on === 'solid' && walk(K[at(x, y)])))) continue;
          const fixed = !(F.rot === undefined || F.rot === 'any'), rot = fixed ? F.rot | 0 : (rng() * 4) | 0, mir = F.mirror === false ? false : rng() < .5;
          // a fixed facing follows the whole drawing: its own turn, then the drawing's x/y swap (mirror), then the drawing's rotation
          let g = orient(S.rows, rot, mir); if (fixed) { if (xf.mir) g = g[0].split('').map((_, x) => g.map(r => r[x]).join('')); g = orient(g, Math.round(xf.rot / (Math.PI / 2)), false); }
          const h = g.length, w = g[0].length, x0 = Math.round(x - w / 2), y0 = Math.round(y - h / 2);
          if (x0 < 4 || y0 < 4 || x0 + w > N - 4 || y0 + h > N - 4) continue;
          if (on !== 'any' && wetUnder(g, x0, y0)) continue;   // copies never stand in a lake / river / pond (2026-11-27: shacks in the Slums' mud pond)
          if (placed.some(p => x0 < p[2] + 2 && x0 + w + 2 > p[0] && y0 < p[3] + 2 && y0 + h + 2 > p[1])) continue;
          placed.push([x0, y0, x0 + w, y0 + h]); ok = true;
          stamp(G, g, x0, y0, { ruin: roll(F.ruin !== undefined ? F.ruin : (S.ruin || 0), rng), skin: skinIdx(F.skin || S.skin), tall: F.tall !== undefined ? F.tall : S.tall !== false, rng,  targets, NF, NP, SKN, HS, LC, struct: true });
          G.prot.push(PP(x0 + w / 2, y0 + h / 2, Math.max(w, h) / 2 + 1)); } } }

    // ---- bridges
    for (const c of crossings) { const L0 = c.rw / 2 + 1.6, hb = c.bw / 2;
      for (let y = Math.floor(c.y - L0 - hb - 1); y <= c.y + L0 + hb + 1; y++) for (let x = Math.floor(c.x - L0 - hb - 1); x <= c.x + L0 + hb + 1; x++) { if (!inb(x, y)) continue; const dx = x + .5 - c.x, dy = y + .5 - c.y, al = dx * c.tx + dy * c.ty, ac = -dx * c.ty + dy * c.tx;
        if (Math.abs(al) <= L0 && Math.abs(ac) <= hb) { const i = y * N + x; if (K[i] === PIT) K[i] = PATH; else if (K[i] === WALL && Math.abs(al) <= L0 - .5) K[i] = FLOOR; } } }
    G.bridges = crossings;

    // ---- entry / boss / exit
    const all = Object.values(NODE).filter(n => !n.bead), entryN = all.find(n => n.role === 'entry') || all[0], bossNode = bossN || all[all.length - 1], exitN = all.find(n => n.role === 'exit');
    G.entry = G.entryAt || { x: entryN.X, y: entryN.Y }; G.boss = { x: bossNode.X, y: bossNode.Y };
    if (exitN) G.exit = { x: exitN.X, y: exitN.Y }; else { const d = bossNode.dir || { x: 1, y: 0 }, o = Math.min(3.2, bossNode.R * .55); G.exit = { x: bossNode.X - d.x * o, y: bossNode.Y - d.y * o }; }
    if (entryN === bossNode) G.boss = null;
    for (const n of Object.values(NODE)) if (n.role === 'chest') G.chest.push({ x: n.X, y: n.Y });
    G.disc(G.entry.x, G.entry.y, 2.2, FLOOR); G.disc(G.exit.x, G.exit.y, 1.8, FLOOR);
    targets.unshift(at(G.exit.x, G.exit.y)); if (G.boss) targets.unshift(at(G.boss.x, G.boss.y));
    G.prot.push(PP(G.entry.x, G.entry.y, 3), PP(G.exit.x, G.exit.y, 3)); if (G.boss) G.prot.push(PP(G.boss.x, G.boss.y, 2.5)); G.chest.forEach(c => G.prot.push(PP(c.x, c.y, 2)));

    // ---- elevation (js/elev.js): terraces, node levels, stairs on corridors, drawn ramps. Only templates that use it.
    if (usesElev(md)) elevation(G, md, NODE, edgeS, cellsOf, tw);
    // ---- everything that matters must be reachable: dig the cheapest way in (through rock first, bridging water if needed)
    for (const f of late) f();
    repair(G, targets);
    // ---- obstacles (only where the map stays connected), roads, scatter
    for (const o of ob) if (o.cells.length) XL.tryPlace(G, o.cells, o.kind, o.onPath);
    for (const f of rd) f();
    const sc = Object.assign({}, { path: { rocks: .03, pits: 1, lows: 2 }, cave: { rocks: .03, pits: 2, lows: 0 }, rooms: { rocks: 0, pits: 0, lows: 1 }, open: { clumps: 3, rocks: .03, pits: 2, lows: 3 } }[type] || { rocks: .02 }, md.scatter || {});
    const k = (N / 48) * (N / 48), s2 = {}, Ls = Object.assign({}, L); for (const key of ['clumps', 'pits', 'lows']) { s2[key] = Math.round((sc[key] || 0) * k); delete Ls[key]; } s2.rocks = sc.rocks || 0; delete Ls.rocks;
    XL.scatter(G, Ls, s2);
    if (G.RL) for (let i = 0; i < N * N; i++) if (G.RL[i] === 1 && K[i] !== PATH && K[i] !== FLOOR) K[i] = PATH;   // scatter / structures never block a track
    G.nodes = Object.values(NODE).map(n => ({ id: n.id, x: n.X, y: n.Y, piece: n.shapeUsed, R: n.R, role: n.role }));
    G.shape = 'mapdef:' + G.mapdef + (PR.variant ? '/' + PR.variant : '');
  };

  // ---------------------------------------------------------------------------------------------- elevation
  // Paints G.EL (level per cell) + G.RAMP; LW.Elev.solve (called by LW.Layouts.build) shapes the ramps and keeps every level reachable.
  //   md.level (base level, default 0), md.lh (world units per level, default 1 = 16 px)
  //   { t:'height', pts | c,rx,ry, level, noise }   a terrace: every cell inside sits on `level` (later features win)
  //   node.level                                     the room sits on that level (a disc of its radius + 1.5)
  //   edge.ramp:'stairs'|'ramp', rampAt: 0..1, rampLen: tiles per level (2)   a corridor between rooms on different levels gets a
  //       straight flight (axis-aligned, as wide as the corridor, landings carved) at rampAt; its ends keep their rooms' levels
  //   { t:'ramp', pts:[[x,y],[x,y]], w, style:'stairs'|'ramp', from, to }   a flight drawn by hand from the first point up/down to the
  //       last (axis-aligned along its longer axis); from / to set the landing levels, else they keep what the terraces painted
  const usesElev = md => !!(md.levels || md.nodes.some(n => n.level) || md.features.some(F => F.t === 'height' || F.t === 'ramp'));
  T.usesElev = usesElev;
  function elevation(G, md, NODE, edgeS, cellsOf, tw) {
    const N = G.N, K = G.K, LE = LW.Elev; if (!LE) return; LE.ensure(G); const EL = G.EL, R = G.RAMP; G.LH = md.lh || 1;
    const at = (x, y) => Math.floor(y) * N + Math.floor(x), inb = (x, y) => x >= 3 && y >= 3 && x < N - 3 && y < N - 3;
    const PN = new Uint8Array(N * N), EL0 = EL;   // PN: painted by a terrace / corridor / room / flight (vs the base level)
    const discF = (cx, cy, r, fn) => { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if (inb(x, y) && Math.hypot(x + .5 - cx, y + .5 - cy) < r) { EL[y * N + x] = fn(x, y); PN[y * N + x] = 1; } };
    const disc = (cx, cy, r, lv) => { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if (inb(x, y) && Math.hypot(x + .5 - cx, y + .5 - cy) < r) { EL[y * N + x] = lv; PN[y * N + x] = 1; } };
    const styleOf = s => s === 'ramp' ? 1 : 2, open = i => { if (K[i] === WALL || K[i] === VOID || K[i] === ROCK || K[i] === LOW) K[i] = FLOOR; };
    // a straight flight: m cells from (cx,cy) along axis ax (0 x, 1 y) in direction sg, 2*hw+1 wide, landing rows at both ends
    const flight = (cx, cy, ax, sg, m, hw, style, l0, l1) => { for (let k = -1; k <= m; k++) for (let o = -hw; o <= hw; o++) { const x = ax ? cx + o : cx + k * sg, y = ax ? cy + k * sg : cy + o; if (!inb(x, y)) continue; const i = y * N + x; if (K[i] === PIT) continue; open(i);
        PN[i] = 1; if (k < 0 || k === m) { if (k < 0 ? l0 !== undefined : l1 !== undefined) EL[i] = k < 0 ? l0 : l1; R[i] = 0; } else R[i] = styleOf(style) | (ax ? 8 : 4); }
      G.prot.push({ x: cx + .5 + (ax ? 0 : sg * m / 2), y: cy + .5 + (ax ? sg * m / 2 : 0), r: m / 2 + Math.max(2, hw + 1) }); };
    EL.fill(md.level || 0);
    const terr = md.features.some(F => F.t === 'height');
    for (const F of md.features) if (F.t === 'height') cellsOf(Object.assign({}, F, { noise: F.noise === undefined ? .8 : F.noise }), i => { EL[i] = F.level || 0; PN[i] = 1; });
    const lvOf = n => n.level !== undefined ? n.level : EL[at(n.X, n.Y)];
    const nodeLv = {}; for (const id in NODE) nodeLv[id] = lvOf(NODE[id]);   // read before corridors paint over the centres
    const flights = [];
    for (const { e, S, w } of edgeS) { const A = NODE[e.a], B = NODE[e.b]; if (!A || !B || A === B || (KIND[e.kind] || {}).plank) continue; const la = nodeLv[e.a], lb = nodeLv[e.b];
      const len = S[S.length - 1].s || 1, n = e.n || 1, half = (w * n + (n - 1) * (e.sep === undefined ? 2.5 : e.sep)) / 2 + 1.2;
      if (Math.abs(lb - la) < .01) { for (const q of S) disc(q.x, q.y, half, la); continue; }
      const m = Math.max(1, Math.round(Math.abs(lb - la) * (e.rampLen || 2))), s0 = clamp(e.rampAt === undefined ? .5 : e.rampAt, .15, .85) * len;
      const P = S[clamp(Math.round(s0 / (len / Math.max(1, S.length - 1))), 0, S.length - 1)], ax = Math.abs(P.tx) >= Math.abs(P.ty) ? 0 : 1, sg = (ax ? P.ty : P.tx) >= 0 ? 1 : -1;
      // near the flight the two levels meet on a straight line across the corridor, at the flight's LOW end, so the stairs are cut
      // into the higher ground (no 1-tile strips beside them); further off, the corridor splits by arc length
      const fx = Math.floor(P.x) + (ax ? 0 : -sg * Math.floor(m / 2)), fy = Math.floor(P.y) + (ax ? -sg * Math.floor(m / 2) : 0), split = la >= lb ? m : 0;
      for (const q of S) { if (Math.abs(q.s - s0) >= m + half + 2) { disc(q.x, q.y, half, q.s < s0 ? la : lb); continue; }
        discF(q.x, q.y, half, (x, y) => ((ax ? y - fy : x - fx) * sg < split ? la : lb)); }
      flights.push([fx, fy, ax, sg, m, Math.max(1, Math.ceil(half - 1)), e.ramp, la, lb]); }
    for (const id in NODE) { const n = NODE[id]; if (n.level === undefined) continue; disc(n.X, n.Y, n.R + 1.5, n.level); for (const i of n.cells || []) { EL[i] = n.level; PN[i] = 1; }
      for (const i of n.cells || []) { const x = i % N, y = (i / N) | 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (inb(x + dx, y + dy)) { const j = (y + dy) * N + x + dx; if (K[j] !== FLOOR && K[j] !== PATH) EL[j] = n.level; } } }   // + its walls
    if (G.RL) for (const R of G.rails || []) if (R.carve) for (let i = 0; i < N * N; i++) if (G.RL[i]) { const x = i % N, y = (i / N) | 0, o = R.ax ? x + .5 : y + .5; if (Math.abs(o - R.c) <= R.w / 2 + .01) { EL[i] = R.level; PN[i] = 1; } }   // tracks lie in their trench (after corridors + rooms painted over them, before stairs)
    for (const f of flights) flight(...f);
    for (const F of md.features) if (F.t === 'ramp') { const P = (F.pts || []).map(tw); if (P.length < 2) continue; const p0 = P[0], p1 = P[P.length - 1], dx = p1[0] - p0[0], dy = p1[1] - p0[1], ax = Math.abs(dx) >= Math.abs(dy) ? 0 : 1;
      flight(Math.floor(p0[0]), Math.floor(p0[1]), ax, (ax ? dy : dx) >= 0 ? 1 : -1, Math.max(1, Math.round(Math.abs(ax ? dy : dx))), Math.max(0, Math.round(((F.w || 3) - 1) / 2)), F.style, F.from, F.to); }
    // templates leveled by their rooms only (no terraces): ground nobody painted (structures, scatter, side nooks) takes the level of
    // the nearest painted ground instead of the base level, so huts and cairns sit on the slope they stand on
    if (!terr) { const q = []; for (let i = 0; i < N * N; i++) if (PN[i]) q.push(i); for (let h = 0; h < q.length; h++) { const i = q[h], x = i % N, y = (i / N) | 0;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (!inb(x + dx, y + dy)) continue; const j = (y + dy) * N + x + dx; if (PN[j]) continue; PN[j] = 1; EL[j] = EL[i]; q.push(j); } } }
  }

  // ---------------------------------------------------------------------------------------------- rails
  // { t:'rail', pts:[[x,y],[x,y]], w: 2.4, level: 0, carve: true, id }   a straight TRACK (trains: js/zonefx2.js kind 'trains'). It snaps to
  // the nearer axis after the drawing is turned (rot '90' + mirror keep it axis-aligned), carves PATH w tiles wide from end to end (through
  // walls: the ends are tunnel mouths) and is kept clear of scatter. carve:false only records the line (a train flying over the void
  // between two portals). Recorded in G.rails = [{ ax (0 runs along x, 1 along y), c (centre line), a0, a1 (along range), w, level, carve, id }].
  function rail(G, F, tw) { const N = G.N, K = G.K, P = (F.pts || []).map(tw); if (P.length < 2) return; const p0 = P[0], p1 = P[P.length - 1];
    const ax = Math.abs(p1[0] - p0[0]) >= Math.abs(p1[1] - p0[1]) ? 0 : 1, c = Math.floor((ax ? p0[0] + p1[0] : p0[1] + p1[1]) / 2) + .5, w = F.w || 2.4;
    const a0 = clamp(Math.min(ax ? p0[1] : p0[0], ax ? p1[1] : p1[0]), 3, N - 3), a1 = clamp(Math.max(ax ? p0[1] : p0[0], ax ? p1[1] : p1[0]), 3, N - 3);
    const R = { ax, c, a0, a1, w, level: F.level || 0, carve: F.carve !== false, id: F.id || null }; (G.rails = G.rails || []).push(R);
    if (!R.carve) return; G.RL = G.RL || new Uint8Array(N * N);
    for (let a = Math.floor(a0); a < a1; a++) for (let o = Math.floor(c - w / 2); o < c + w / 2; o++) { const x = ax ? o : a, y = ax ? a : o; if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2) continue; const i = y * N + x; K[i] = PATH; G.RL[i] = 1; } }

  // ---------------------------------------------------------------------------------------------- borders
  // a band along one SCREEN side of the map. Sides: n s e w are the diamond's corners (n = top of the screen), ne se sw nw its edges.
  const SIDE = { se: (u, v) => 1 - u, sw: (u, v) => 1 - v, nw: (u, v) => u, ne: (u, v) => v, s: (u, v) => (2 - u - v) / 2, n: (u, v) => (u + v) / 2, e: (u, v) => (1 - u + v) / 2, w: (u, v) => (1 + u - v) / 2 };
  T.SIDES = Object.keys(SIDE);
  function border(G, F, xf, o) { const N = G.N, K = G.K, KP = o.KP, f = SIDE[F.side] || SIDE.s, dep = F.depth || .2, nz = F.noise === undefined ? .05 : F.noise, kind = F.kind || 'lake';
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const [u, v] = xf.inv(x + .5, y + .5), t = f(clamp(u, -1, 2), clamp(v, -1, 2)) - (vn(x * .13 + 11, y * .13 + 5) - .5) * 2 * nz - (vn(x * .4, y * .4) - .5) * nz * .6;
      const i = y * N + x;
      if (t >= dep) { if (kind === 'mountain' && t < dep * 1.8 && K[i] === WALL) { KP[i] = 1; o.HS[i] = Math.max(o.HS[i], 1 + .25 * (1 - (t - dep) / (dep * .8))); } continue; }   // foothills: walls between the range and the playfield stay solid
      const deep = clamp((dep - t) / dep, 0, 1);
      if (kind === 'lake' || kind === 'chasm') { K[i] = PIT; if (G.inb(x, y)) o.KP[i] = 1; }
      else if (kind === 'mountain') { K[i] = WALL; o.KP[i] = 1; o.HS[i] = 1.25 + 2.2 * Math.pow(deep, .8) * (.75 + .5 * vn(x * .3 + 2, y * .3 + 9)); }
      else K[i] = WALL; } }

  // ---------------------------------------------------------------------------------------------- stamping (structures + tiles)
  function stamp(G, g, x0, y0, o) { const N = G.N, K = G.K, rng = o.rng; let firstOpen = -1, cOpen = -1; const h = g.length, w = g[0].length;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let ch = g[y][x]; const gx = x0 + x, gy = y0 + y; if (ch === ' ' || !G.inb(gx, gy)) continue; const i = gy * N + gx;
      if (ch === '#' && o.ruin > 0) { const r = rng(); ch = r < o.ruin * .3 ? '.' : r < o.ruin * .5 ? '=' : r < o.ruin ? '%' : '#'; }
      o.NP[i] = 1; if (ch !== ',') o.SKN[i] = o.skin;
      switch (ch) {
        case '#': case '+': case 'A': K[i] = WALL; if (o.tall) o.NF[i] = 1; if (o.struct && o.ruin > 0) o.HS[i] = .8 + .2 * hash(gx * 5 + 1, gy * 3 + 7); break;
        case '%': K[i] = WALL; o.LC[i] = 1; if (o.HS) o.HS[i] = .22 + .3 * hash(gx * 7 + 3, gy * 11 + 1); break;
        case '=': K[i] = LOW; break; case 'o': K[i] = ROCK; break; case '~': K[i] = PIT; break; case '_': K[i] = PATH; break;
        case 'D': K[i] = FLOOR; (G.doors = G.doors || []).push(i); break;   // an AUTO DOOR (js/zonefx.js 'doors'): floor in the layout, shut until you come near
        default: K[i] = FLOOR; if (firstOpen < 0) firstOpen = i; if (Math.abs(x - w / 2) < 1.5 && Math.abs(y - h / 2) < 1.5) cOpen = i; }
    }
    const tgt = cOpen >= 0 ? cOpen : firstOpen; if (tgt >= 0 && o.targets) o.targets.push(tgt); return tgt; }

  // ---------------------------------------------------------------------------------------------- module regions (crypts)
  // The region is cut into C x C cells (axis-aligned, so rotations never skew the tiles). A random maze (DFS) runs through them,
  // `braid` adds loops; each passage gets a socket (wide or choke); each cell then takes a tile whose four borders match exactly.
  T.assemble = (TS, cols, rows, mask, rng, opt = {}) => {
    const C = TS.C, E = expandSet(TS), id = (x, y) => y * cols + x, ok = (x, y) => x >= 0 && y >= 0 && x < cols && y < rows && mask[id(x, y)];
    const D = [[0, -1], [1, 0], [0, 1], [-1, 0]];   // N E S W
    const open = new Uint8Array(cols * rows);   // bitmask per cell
    // maze
    const cells = []; for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (ok(x, y)) cells.push([x, y]);
    if (!cells.length) return null;
    const seen = new Uint8Array(cols * rows);
    for (const [sx, sy] of cells) { if (seen[id(sx, sy)]) continue; const st = [[sx, sy]]; seen[id(sx, sy)] = 1;
      while (st.length) { const [x, y] = st[st.length - 1], nb = []; for (let d = 0; d < 4; d++) { const nx = x + D[d][0], ny = y + D[d][1]; if (ok(nx, ny) && !seen[id(nx, ny)]) nb.push(d); }
        if (!nb.length) { st.pop(); continue; } const d = nb[(rng() * nb.length) | 0], nx = x + D[d][0], ny = y + D[d][1]; open[id(x, y)] |= 1 << d; open[id(nx, ny)] |= 1 << ((d + 2) & 3); seen[id(nx, ny)] = 1; st.push([nx, ny]); } }
    // braid: dead ends get a second way out, plus a few random loops
    const braid = opt.braid === undefined ? .3 : opt.braid;
    for (const [x, y] of cells) { const m = open[id(x, y)], deg = (m & 1) + (m >> 1 & 1) + (m >> 2 & 1) + (m >> 3 & 1); if (rng() > (deg === 1 ? braid : braid * .25)) continue;
      const nb = []; for (let d = 0; d < 4; d++) if (!(m & (1 << d)) && ok(x + D[d][0], y + D[d][1])) nb.push(d); if (!nb.length) continue; const d = nb[(rng() * nb.length) | 0]; open[id(x, y)] |= 1 << d; open[id(x + D[d][0], y + D[d][1])] |= 1 << ((d + 2) & 3); }
    // sockets per passage: candidates' strings on both sides, prefer choke with probability `choke`
    const byMask = {}; for (const t of E) (byMask[t.mask] = byMask[t.mask] || []).push(t);
    const SN = ['N', 'E', 'S', 'W'], sock = {}, isChoke = s => (s.match(/1/g) || []).length <= 1;
    for (const [x, y] of cells) for (const d of [1, 2]) { if (!(open[id(x, y)] & (1 << d))) continue; const nx = x + D[d][0], ny = y + D[d][1];
      const A = new Set((byMask[open[id(x, y)]] || []).map(t => t.s[SN[d]])), B = new Set((byMask[open[id(nx, ny)]] || []).map(t => t.s[SN[(d + 2) & 3]])), both = [...A].filter(s => B.has(s));
      const pool = both.length ? both : [...A].concat([...B]); if (!pool.length) continue; const wantC = rng() < (opt.choke === undefined ? .2 : opt.choke), pref = pool.filter(s => isChoke(s) === wantC);
      sock[id(x, y) + ':' + d] = (pref.length ? pref : pool)[(rng() * (pref.length ? pref : pool).length) | 0]; }
    const need = (x, y, d) => { if (!(open[id(x, y)] & (1 << d))) return null; return d === 1 || d === 2 ? sock[id(x, y) + ':' + d] : sock[id(x + D[d][0], y + D[d][1]) + ':' + ((d + 2) & 3)]; };
    const out = new Array(cols * rows).fill(null), fixes = [];
    for (const [x, y] of cells) { const m = open[id(x, y)], req = [0, 1, 2, 3].map(d => need(x, y, d)), cand = byMask[m] || [];
      const sc = t => req.reduce((a, s, d) => a + (s === null || t.s[SN[d]] === s ? 1 : 0), 0); let best = cand.filter(t => sc(t) === 4);
      if (!best.length && cand.length) { const mx = Math.max(...cand.map(sc)); best = cand.filter(t => sc(t) === mx); fixes.push([x, y]); }
      if (!best.length) { fixes.push([x, y]); continue; }
      out[id(x, y)] = LW.wpick(best.map(t => [t, t.w]), rng); }
    return { C, cols, rows, open, out, fixes, cells };
  };
  function modules(G, md, F, xf, rng, o) {
    const N = G.N, K = G.K, TS = tilesetOf(md, F.set || 'crypt'); if (!TS) { console.warn('LW.Terrain: unknown tileset', F.set); return; }
    const C = TS.C, poly = F.pts && F.pts.length > 2 ? F.pts : [[F.x0 || .1, F.y0 || .1], [F.x1 || .9, F.y0 || .1], [F.x1 || .9, F.y1 || .9], [F.x0 || .1, F.y1 || .9]];
    const tp = poly.map(p => xf.fw(p[0], p[1])); let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9; for (const [x, y] of tp) { bx0 = Math.min(bx0, x); by0 = Math.min(by0, y); bx1 = Math.max(bx1, x); by1 = Math.max(by1, y); }
    bx0 = Math.max(4, bx0); by0 = Math.max(4, by0); bx1 = Math.min(N - 4, bx1); by1 = Math.min(N - 4, by1);
    const cols = Math.floor((bx1 - bx0) / C), rows = Math.floor((by1 - by0) / C); if (cols < 1 || rows < 1) return;
    const ox = Math.round(bx0 + ((bx1 - bx0) - cols * C) / 2), oy = Math.round(by0 + ((by1 - by0) - rows * C) / 2), mask = new Uint8Array(cols * rows);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const cx = ox + x * C + C / 2, cy = oy + y * C + C / 2; mask[y * cols + x] = ptIn(cx, cy, tp) ? 1 : 0; }
    const R = T.assemble(TS, cols, rows, mask, rng, { braid: F.braid, choke: F.choke }); if (!R) return;
    const skin = o.skinIdx(F.skin), so = { ruin: F.ruin || 0, skin, tall: !!F.tall, rng, targets: null, NF: o.NF, NP: F.props ? new Uint8Array(N * N) : o.NP, SKN: o.SKN, HS: G.HS, LC: G.lowCol };
    for (const [x, y] of R.cells) { const t = R.out[y * cols + x], x0 = ox + x * C, y0 = oy + y * C;
      for (let yy = 0; yy < C; yy++) for (let xx = 0; xx < C; xx++) if (G.inb(x0 + xx, y0 + yy)) o.MM[(y0 + yy) * N + x0 + xx] = 1;
      if (t) stamp(G, t.rows, x0, y0, so); else { G.rect(x0 + 1, y0 + 1, x0 + C - 2, y0 + C - 2, FLOOR); } }
    // passages whose two borders don't line up (custom sets): carve the union straight through both borders
    const c = C >> 1;
    for (const [x, y] of R.cells) for (const d of [1, 2]) { if (!(R.open[y * cols + x] & (1 << d))) continue; const nx = x + (d === 1 ? 1 : 0), ny = y + (d === 2 ? 1 : 0), x0 = ox + x * C, y0 = oy + y * C;
      const isOpen = (gx, gy) => walk(K[gy * N + gx]); let any = false;
      for (let q = 0; q < C; q++) { const a = d === 1 ? [x0 + C - 1, y0 + q] : [x0 + q, y0 + C - 1], b = d === 1 ? [a[0] + 1, a[1]] : [a[0], a[1] + 1]; if (isOpen(a[0], a[1]) && isOpen(b[0], b[1])) { any = true; break; } }
      if (!any) { if (d === 1) G.rect(x0 + c, y0 + c - 1, x0 + C + c, y0 + c + 1, FLOOR); else G.rect(x0 + c - 1, y0 + c, x0 + c + 1, y0 + C + c, FLOOR); } }
    const f0 = R.cells[0]; o.targets.push((oy + f0[1] * C + c) * N + ox + f0[0] * C + c);
    G.modules = (G.modules || []).concat([{ ox, oy, C, cols, rows }]);
  }

  // ---------------------------------------------------------------------------------------------- connectivity repair
  // For each target cell not reachable from the entry: cheapest path from the reachable set (walkable 0, rock/wall 1, water 2,
  // mountains / lake borders 7), carved 2 wide (water becomes a plank PATH bridge).
  function repair(G, targets0) {
    const N = G.N, K = G.K, KP = G.keep, flood = X().flood, targets = targets0.slice();
    // then every cut-off pocket of floor big enough to matter (a crypt wing behind a lake, a meadow across a river):
    // one labelling pass per round, biggest pocket first, a pocket that could not be reached is never retried
    const tried = new Uint8Array(N * N), lab = new Int32Array(N * N), q = new Int32Array(N * N);
    for (let guard = 0; guard < 40; guard++) { if (guard) { const f = flood(G, G.entry.x, G.entry.y); lab.fill(0); let best = -1, bn = 13, id = 0;
        for (let i = 0; i < N * N; i++) { if (!walk(K[i]) || f.seen[i] || lab[i]) continue; id++; let h = 0, tl = 0, skip = 0; q[tl++] = i; lab[i] = id;
          while (h < tl) { const c = q[h++], x = c % N; if (tried[c]) skip = 1; for (const j of [c - 1, c + 1, c - N, c + N]) { if (j < 0 || j >= N * N || Math.abs(j % N - x) > 1 || lab[j] || !walk(K[j])) continue; lab[j] = id; q[tl++] = j; } }
          if (!skip && tl > bn) { bn = tl; best = i; } }
        if (best < 0) break; targets.length = 0; targets.push(best); tried[best] = 1; }
    for (const t of targets) { if (t < 0 || t >= N * N) continue; const f = flood(G, G.entry.x, G.entry.y); if (f.seen[t]) continue;
      const D = new Float64Array(N * N).fill(1e9), from = new Int32Array(N * N).fill(-1), H = [];   // binary heap of [d, i]
      const push = (d, i) => { H.push([d, i]); let k = H.length - 1; while (k) { const p = (k - 1) >> 1; if (H[p][0] <= H[k][0]) break; [H[p], H[k]] = [H[k], H[p]]; k = p; } };
      const pop = () => { const top = H[0], l = H.pop(); if (H.length) { H[0] = l; let k = 0; for (;;) { const a = 2 * k + 1, b = a + 1; let m = k; if (a < H.length && H[a][0] < H[m][0]) m = a; if (b < H.length && H[b][0] < H[m][0]) m = b; if (m === k) break; [H[m], H[k]] = [H[k], H[m]]; k = m; } } return top; };
      for (let i = 0; i < N * N; i++) if (f.seen[i]) { D[i] = 0; push(0, i); }
      while (H.length) { const [d, i] = pop(); if (d > D[i]) continue; if (i === t) break; const x = i % N, y = (i / N) | 0;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (!G.inb(nx, ny)) continue; const j = ny * N + nx, k = K[j];
          const c = walk(k) ? .01 : KP && KP[j] ? 7 : k === PIT ? 2 : 1; if (d + c < D[j]) { D[j] = d + c; from[j] = i; push(d + c, j); } } }
      for (let i = t; i >= 0 && !f.seen[i]; i = from[i]) { const x = i % N, y = (i / N) | 0;
        for (const j of [i, x + 1 < N - 3 ? i + 1 : i - 1]) { if (walk(K[j])) continue; K[j] = K[j] === PIT ? PATH : FLOOR; if (KP) KP[j] = 0; if (G.HS) G.HS[j] = 1; } } } }
  }
  T._repair = repair;
})();
