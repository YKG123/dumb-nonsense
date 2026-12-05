'use strict';
// ============================================================ LW.Atlas — the two atlases (Light World / Dark World) behind the Rune Gate
// Data + design notes: js/data/atlas.js (LW.ATLAS). Sigil -> [light map, dark map]: js/data/map_sigils.js. Text: en_maps.js maps.atlas.
//
// LW.Atlas.side(area)  'L' | 'D'           LW.Atlas.mirror(area)   its sigil's map in the other world      LW.Atlas.tier(area)  1..9
// LW.Atlas.links(area) neighbours on its own atlas                 LW.Atlas.graph()        { L, D }: per world { pos: {area: {x, y, r, th, tier, b}}, edges [a, b, bend], adj }
// LW.Atlas.done(area) / reach(area)       completed? / reachable (tier 1, completed, or linked to a completed map, in either world)
// LW.Atlas.drop(area, tier)               the map a map drops: { area, tier }       LW.Atlas.entry()   a tier 1 map (campaign drops, starters)
// LW.Atlas.screen                          the atlas screen (UI 'atlas'; the Rune Gate's 'View the Atlas' opens it)
// The layout is computed from the data at first use (deterministic), so swapping maps in tools/sigil_maps.html just re-lays the atlas.
(function () {
  const A = LW.ATLAS, TAU = Math.PI * 2;
  const At = LW.Atlas = {};
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return ((h >>> 0) % 10007) / 10007; };

  // ---------------------------------------------------------------- lookups
  let L = null;
  function lookups() { if (L) return L; L = { tierOfSig: {}, side: {}, mirror: {}, sig: {}, biome: {}, byTier: {} };
    A.TIERS.forEach((sigs, i) => { for (const s of sigs) L.tierOfSig[s] = i + 1; });
    for (const s in LW.MAP_SIGILS) { const [a, b] = LW.MAP_SIGILS[s]; L.side[a] = 'L'; L.side[b] = 'D'; L.mirror[a] = b; L.mirror[b] = a; L.sig[a] = L.sig[b] = s;
      const t = L.tierOfSig[s] || 9; (L.byTier[t] = L.byTier[t] || []).push(a, b); }
    A.BIOMES.forEach((b, i) => { for (const a of A.BIOME[b].split(/\s+/)) L.biome[a] = i; });
    return L; }
  At.side = a => lookups().side[a] || 'L';
  At.mirror = a => lookups().mirror[a] || null;
  At.tier = a => lookups().tierOfSig[lookups().sig[a]] || 9;
  At.tierOfSig = s => lookups().tierOfSig[s] || 9;
  At.ofTier = t => (lookups().byTier[t] || []).slice();
  At.all = () => Object.keys(lookups().side);

  // ---------------------------------------------------------------- layout: a clean planar web (like the PoE atlas)
  // 1. Points: evenly spaced, random (best-candidate sampling) over an oval, a hub point in the middle (the sun / the core).
  // 2. A planar mesh over them: shortest-first straight links that cross nothing and pass clear of every other point.
  // 3. Tiers are assigned TO THE POINTS (an annealer swapping labels): every tier n point must touch an n-1 and an n+1 point in the mesh
  //    (Light: the hub counts as tier 0, so tier 1 rings the sun; Dark: the hub counts as tier 10, tier 9 rings the core and tier 1 drifts
  //    to the edge), and tiers drift outward (A.SPREAD: how loosely). Then each tier's maps are dealt onto its points at random.
  // 4. Links = the mesh edges between neighbouring tiers only (never n <-> n): planar by construction. Busy maps keep A.DEGREE.
  // A.SEED reshuffles both worlds.
  const XS = 1.5, HUBR = 46, NODE_GAP = 66, FIELD = 300;
  const rngOf = seed => { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 1e6) / 1e6; }; };
  // a link's drawn path (quadratic bend, sampled) and whether two such paths cross: shared by the layout, the drawing and tools/check_maps.js
  At.curve = (p, q, bend, n = 12) => { const mx = (p.x + q.x) / 2 - (q.y - p.y) * bend, my = (p.y + q.y) / 2 + (q.x - p.x) * bend, o = [];
    for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * p.x + 2 * u * t * mx + t * t * q.x, u * u * p.y + 2 * u * t * my + t * t * q.y]); } return o; };
  const segX = (a, b, c, d) => { const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };
  At.cross = (A1, B1) => { for (let i = 1; i < A1.length; i++) for (let j = 1; j < B1.length; j++) if (segX(A1[i - 1], A1[i], B1[j - 1], B1[j])) return true; return false; };
  const segD = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
  let GR = null;
  function layout(side) { const Lk = lookups(), rnd = rngOf((A.SEED || 1) * (side === 'L' ? 7919 : 104729)), mine = At.all().filter(a => Lk.side[a] === side), N = mine.length;
    // 1. points (index 0 = the hub)
    const pts = [[0, 0]]; const inField = (x, y) => Math.hypot(x / XS, y) <= FIELD && Math.hypot(x / XS, y) >= HUBR + 30;
    const gap = (x, y) => { let m = 1e9; for (const p of pts) m = Math.min(m, Math.hypot((x - p[0]) / 1.15, y - p[1])); return m; };
    // the hub's own ring: exactly as many points as maps that must touch it (Light tier 1 / Dark tier 9), pinned, so they all can
    const K = mine.filter(a => At.tier(a) === (side === 'L' ? 1 : 9)).length, KR = Math.max(HUBR + 52, K * 72 / TAU), off = rnd() * TAU;
    for (let i = 0; i < K; i++) { const th = off + (i + (rnd() - .5) * .3) / K * TAU, r = KR + (rnd() - .5) * 14; pts.push([Math.cos(th) * r * 1.25, Math.sin(th) * r]); }
    for (let i = K; i < N; i++) { let best = null, bs = -1; for (let c = 0; c < 40; c++) { const r = FIELD * Math.sqrt(rnd()), th = rnd() * TAU, x = Math.cos(th) * r * XS, y = Math.sin(th) * r; if (!inField(x, y)) { c--; continue; }
        const g = gap(x, y); if (g > bs) { bs = g; best = [x, y]; } } pts.push(best); }
    for (let it = 0; it < 40; it++) for (let i = K + 1; i <= N; i++) for (let j = 0; j <= N; j++) { if (i === j) continue; const p = pts[i], q = pts[j], dx = p[0] - q[0], dy = p[1] - q[1], d = Math.hypot(dx, dy) || .1, want = j ? NODE_GAP : KR + 44;
      if (d < want) { const f = (want - d) / d * (j ? .25 : .5); p[0] += dx * f; p[1] += dy * f; if (j > K) { q[0] -= dx * f; q[1] -= dy * f; } }
      const r = Math.hypot(p[0] / XS, p[1]); if (r > FIELD) { p[0] *= FIELD / r; p[1] *= FIELD / r; } }
    // 2. the mesh
    const M = N + 1, nb = Array.from({ length: M }, () => []), segs = [], cand = [];
    for (let i = 1; i <= K; i++) { segs.push([0, i]); nb[0].push(i); nb[i].push(0); }   // the hub ring's spokes go in first
    for (let i = 0; i < M; i++) for (let j = i + 1; j < M; j++) { const l = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]); if (l < 200) cand.push([i, j, l]); }
    cand.sort((a, b) => a[2] - b[2]);
    for (const [i, j] of cand) { const a = pts[i], b = pts[j]; let bad = false;
      for (let k = 0; k < M && !bad; k++) if (k !== i && k !== j && segD(pts[k], a, b) < (k ? 20 : HUBR - 4)) bad = true;
      for (const [u, v] of segs) { if (bad) break; if (u === i || u === j || v === i || v === j) continue; if (segX(a, b, pts[u], pts[v])) bad = true; }
      if (!bad) { segs.push([i, j]); nb[i].push(j); nb[j].push(i); } }
    // 3. tiers onto points: start by distance from the hub, anneal
    const want = []; for (let t = 1; t <= 9; t++) for (let k = 0; k < mine.filter(a => At.tier(a) === t).length; k++) want.push(t);
    // the hub ring takes the hub tier outright; everything else is sorted by distance, then annealed
    const hubT0 = side === 'L' ? 1 : 9; want.splice(want.indexOf(hubT0), K);
    const order = Array.from({ length: N - K }, (_, i) => i + K + 1).sort((a, b) => Math.hypot(pts[a][0] / XS, pts[a][1]) - Math.hypot(pts[b][0] / XS, pts[b][1]));
    const lab = new Array(M); lab[0] = side === 'L' ? 0 : 10; for (let i = 1; i <= K; i++) lab[i] = hubT0; order.forEach((pi, k) => { lab[pi] = side === 'L' ? want[k] : want[want.length - 1 - k]; });
    const RK = pts.map(p => Math.hypot(p[0] / XS, p[1]) / FIELD), rank = i => RK[i], expect = t => side === 'L' ? (t - .5) / 9 : (9.5 - t) / 9, SP = A.SPREAD === undefined ? 1 : A.SPREAD;
    const costAt = i => { const t = lab[i]; let c = 0, dn = false, up = false; for (const j of nb[i]) { if (lab[j] === t - 1) dn = true; if (lab[j] === t + 1) up = true; }
      if ((t > 1 || side === 'L') && !dn) c += 10; if ((t < 9 || side === 'D') && !up) c += 10;   // the hub is tier 0 (Light) / 10 (Dark)
      return c + (rank(i) - expect(t)) ** 2 * 30 / (SP * SP); };
    let cost = 0; for (let i = 1; i < M; i++) cost += costAt(i);
    const mark = new Int32Array(M), ITERS = 150000; let stamp = 0;   // (hot loop: a stamp array instead of a Set per call)
    const local = (a, b) => { stamp++; let c = 0; mark[a] = mark[b] = stamp; c = costAt(a) + costAt(b);
      for (const L of [nb[a], nb[b]]) for (let k = 0; k < L.length; k++) { const i = L[k]; if (i && mark[i] !== stamp) { mark[i] = stamp; c += costAt(i); } } return c; };
    for (let it = 0; it < ITERS; it++) { const a = K + 1 + ((rnd() * (N - K)) | 0), b = K + 1 + ((rnd() * (N - K)) | 0); if (lab[a] === lab[b]) continue; const T = 4 * Math.exp(-7.5 * it / ITERS), c0 = local(a, b);
      [lab[a], lab[b]] = [lab[b], lab[a]]; const c1 = local(a, b); if (c1 <= c0 || rnd() < Math.exp((c0 - c1) / T)) cost += c1 - c0; else [lab[a], lab[b]] = [lab[b], lab[a]]; }
    // deal each tier's maps onto its points (shuffled; A.KIN: now and then a map trades places to sit by one of its own biome)
    const pos = {}, at = {}; for (let t = 1; t <= 9; t++) { const P = []; for (let i = 1; i < M; i++) if (lab[i] === t) P.push(i);
      const g = mine.filter(a => At.tier(a) === t); for (let i = g.length - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [g[i], g[j]] = [g[j], g[i]]; }
      g.forEach((a, k) => { at[P[k]] = a; }); }
    for (let i = 1; i < M; i++) if (at[i] && rnd() < (A.KIN || 0)) { const a = at[i], kin = nb[i].some(j => at[j] && Lk.biome[at[j]] === Lk.biome[a]); if (kin) continue;
      for (let j = 1; j < M; j++) if (j !== i && lab[j] === lab[i] && nb[j].some(k => k !== i && at[k] && Lk.biome[at[k]] === Lk.biome[a])) { [at[i], at[j]] = [at[j], at[i]]; break; } }
    for (let i = 1; i < M; i++) { const a = at[i]; pos[a] = { x: pts[i][0], y: pts[i][1], tier: lab[i], b: Lk.biome[a], i, hub: nb[i].includes(0) }; }
    // 4. links: mesh edges one tier apart (+ hand links), trimmed
    const key = (a, b) => a < b ? a + '|' + b : b + '|' + a, cut = new Set(A.CUT.map(([a, b]) => key(a, b)));
    let E = segs.filter(([i, j]) => i && j && Math.abs(lab[i] - lab[j]) === 1).map(([i, j]) => [at[i], at[j]]).filter(([a, b]) => !cut.has(key(a, b)));
    for (const [a, b] of A.LINK) if (pos[a] && pos[b] && !E.some(e => key(e[0], e[1]) === key(a, b))) E.push([a, b]);
    const len = e => Math.hypot(pos[e[0]].x - pos[e[1]].x, pos[e[0]].y - pos[e[1]].y);
    const hasDir = (E, a, t) => E.some(e => (e[0] === a && pos[e[1]].tier === t) || (e[1] === a && pos[e[0]].tier === t));
    const adjOf = E => { const o = {}; for (const a of mine) o[a] = []; for (const [a, b] of E) { o[a].push(b); o[b].push(a); } return o; };
    const hubT = side === 'L' ? 1 : 9, hubs = mine.filter(a => pos[a].hub && pos[a].tier === hubT);   // the sun / core joins its ring
    const conn = E => { const o = adjOf(E); for (const a of hubs) o[a] = o[a].concat(hubs); const seen = new Set([mine[0]]), q = [mine[0]]; while (q.length) for (const n of o[q.pop()]) if (!seen.has(n)) { seen.add(n); q.push(n); } return seen.size === N; };
    const DEG = A.DEGREE || 4, hand = new Set(A.LINK.map(([a, b]) => key(a, b)));
    for (const e of E.slice().sort((x, y) => len(y) - len(x))) { if (hand.has(key(e[0], e[1]))) continue; const o = adjOf(E); if (!(o[e[0]].length > DEG || o[e[1]].length > DEG)) continue; const F = E.filter(x => x !== e);
      if (hasDir(F, e[0], pos[e[1]].tier) && hasDir(F, e[1], pos[e[0]].tier) && conn(F)) E = F; }
    // a gentle bend per link, dropped wherever it would cross another link or graze a map
    const out = [], C = []; for (const [a, b] of E) { let bd = (hash(key(a, b)) < .5 ? -1 : 1) * (.05 + hash(key(b, a)) * .06), cv = At.curve(pos[a], pos[b], bd);
      const graze = cv.some(([x, y]) => mine.some(c => c !== a && c !== b && Math.hypot(x - pos[c].x, y - pos[c].y) < 20));
      if (graze || C.some((o, k) => !(out[k][0] === a || out[k][0] === b || out[k][1] === a || out[k][1] === b) && At.cross(cv, o))) { bd = 0; cv = At.curve(pos[a], pos[b], 0); }
      out.push([a, b, bd]); C.push(cv); }
    for (let k = 0; k < out.length; k++) if (out[k][2]) for (let m = 0; m < out.length; m++) { if (m === k) continue; const [a, b] = out[k], [c, d] = out[m]; if (a === c || a === d || b === c || b === d) continue;
      if (At.cross(C[k], C[m])) { out[k][2] = 0; C[k] = At.curve(pos[a], pos[b], 0); break; } }
    const adj = adjOf(out);
    return { pos, edges: out, adj, rim: FIELD, cost, hubs }; }
  // building both worlds takes a few hundred ms (the annealer), so the result is cached in localStorage under a hash of everything that
  // shapes it (bump LAYOUT_VER when the layout code changes), and built in idle time after startup when there is no cache yet
  const LAYOUT_VER = 5, CACHE = 'lw_atlas_layout';
  const inputsKey = () => { const j = JSON.stringify([LAYOUT_VER, LW.MAP_SIGILS, A.TIERS, A.BIOMES, A.BIOME, A.SEED, A.KIN, A.SPREAD, A.DEGREE, A.LINK, A.CUT]); let h = 2166136261;
    for (let i = 0; i < j.length; i++) h = Math.imul(h ^ j.charCodeAt(i), 16777619); return (h >>> 0).toString(36) + ':' + j.length; };
  At.graph = () => { if (GR) return GR; const ls = typeof localStorage !== 'undefined' ? localStorage : null, key = inputsKey();
    try { const c = ls && JSON.parse(ls.getItem(CACHE) || 'null'); if (c && c.key === key) return (GR = c.g); } catch (e) {}
    GR = { L: layout('L'), D: layout('D') }; try { if (ls) ls.setItem(CACHE, JSON.stringify({ key, g: GR })); } catch (e) {} return GR; };
  At.warm = () => { if (GR) return; const go = () => At.graph(); if (typeof requestIdleCallback === 'function') requestIdleCallback(go, { timeout: 4000 }); else setTimeout(go, 1500); };
  if (typeof window !== 'undefined' && window.addEventListener && typeof document !== 'undefined') window.addEventListener('load', () => setTimeout(At.warm, 800));
  At.relayout = () => { L = null; GR = null; };
  At.links = a => { const g = At.graph()[At.side(a)]; return (g.adj[a] || []).slice(); };

  // ---------------------------------------------------------------- progress
  const atlas = () => LW.Maps.atlas();
  At.done = a => (atlas().areas[a] || 0) > 0;
  At.reach = a => At.tier(a) === 1 || At.done(a) || At.done(At.mirror(a)) || At.links(a).some(At.done);
  // the runes that circle a map in the Rune Gate: what it links to (tier 1-9); tier 10 maps link nowhere, so each AREA gets a fixed
  // handful from a seeded deal: one fixed shuffle of every sigil, area k takes cards k*n .. k*n+n-1 (wrapping), so across all areas
  // every sigil turns up equally often and an area always shows the same ones
  let deck = null;
  At.orbit = (area, tier, n = 4) => { const Lk = lookups();
    if (tier < 10) return At.links(area).map(b => ({ sig: Lk.sig[b], area: b }));
    if (!deck) { const r = rngOf(9001); deck = Object.keys(LW.MAP_SIGILS); for (let i = deck.length - 1; i > 0; i--) { const j = (r() * (i + 1)) | 0; [deck[i], deck[j]] = [deck[j], deck[i]]; } }
    const k = LW.MAPDATA.AREA_IDS.indexOf(area), o = []; for (let j = 0; j < n; j++) o.push({ sig: deck[((Math.max(0, k) * n + j) % deck.length)], area: null }); return o; };
  At.count = side => At.all().filter(a => At.side(a) === side && At.done(a)).length;
  // the atlas bonus: item quantity on a world's maps, growing with how much of that world is complete (A.BONUS at 100%); tier 10 maps
  // belong to neither world and get both worlds' bonus added together
  At.bonus = side => Math.floor(A.BONUS * At.count(side) / (At.all().length / 2));
  At.bonusFor = (area, tier) => tier >= 10 ? At.bonus('L') + At.bonus('D') : At.bonus(At.side(area));

  // ---------------------------------------------------------------- drops
  const pickW = list => { let s = 0; for (const [, w] of list) s += w; let r = Math.random() * s; for (const [v, w] of list) if ((r -= w) <= 0) return v; return list[list.length - 1][0]; };
  const anyArea = () => { const a = At.all(); return a[(Math.random() * a.length) | 0]; };
  // a tier 1 map: of one world ('L' / 'D') or either
  At.entry = side => { const a = At.ofTier(1).filter(x => !side || At.side(x) === side); return a[(Math.random() * a.length) | 0]; };
  // the world a campaign belongs to: the A route is the Light World, the B route (acts 3b-8b) the Dark World. A zone's own side first
  // (where the drop happens), else the character's route (the starter maps)
  At.worldOf = z => (z && z.side ? z.side : (LW.Game.route && LW.Game.route())) === 'b' ? 'D' : 'L';
  At.drop = (area, tier) => { const D = A.DROP;
    if (tier >= 10) return Math.random() < D.t10Keep ? { area: anyArea(), tier: 10 } : { area: (a => a[(Math.random() * a.length) | 0])(At.ofTier(9)), tier: 9 };
    const t = At.tier(area); if (t === 9 && Math.random() < D.t10From9) return { area: anyArea(), tier: 10 };
    const f = a => At.done(a) ? 1 : D.fresh, list = [];
    for (const n of At.links(area)) { const tn = At.tier(n); list.push([n, (tn > t ? D.up : tn < t ? D.down : D.same) * f(n)]); }
    const m = At.mirror(area); if (m) list.push([m, D.flip * f(m)]); list.push([area, D.self]);
    const a = pickW(list); return { area: a, tier: At.tier(a) }; };

  // ---------------------------------------------------------------- the tablets: light maps are upright tablets, dark maps round seals
  // (tier is the colour; the shape is the world). Used by item icons (LW.Maps.icon) and the atlas nodes.
  At.paintShape = (g, side, ramp, ox = 0, oy = 0) => { const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(ox + x, oy + y, w, h); };
    if (side === 'X') {   // tier 10: both worlds fused, a tablet's left half on a seal's right half
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const dx = x - 7.5, dy = y - 7.5, d = Math.sqrt(dx * dx + dy * dy), L = x < 8;
        if (L ? (x < 2 || y < 1 || y > 14 || ((x === 2) && (y < 2 || y > 13))) : d > 7.4) continue;
        const edge = L ? (x === 2 || y === 1 || y === 14) : d > 6.4; R(x, y, 1, 1, edge ? ramp[0] : (L ? (y === 2 || x === 3) : (d > 5.6 && dx + dy < -2)) ? ramp[3] : ramp[1]); }
      R(7, 1, 2, 14, ramp[0]); R(8, 3, 1, 10, ramp[2]); return; }
    if (side !== 'D') { R(3, 1, 10, 14, ramp[0]); R(2, 2, 12, 12, ramp[0]); R(3, 2, 10, 12, ramp[1]); R(3, 2, 9, 1, ramp[3]); R(3, 2, 1, 11, ramp[2]); R(4, 13, 9, 1, ramp[0]); R(12, 3, 1, 10, ramp[0]); return; }
    // the seal: a disc with a dark rim, lit along its upper left, a notch bitten out of the top right (an eclipse)
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const dx = x - 7.5, dy = y - 7.5, d = Math.sqrt(dx * dx + dy * dy); if (d > 7.4) continue;
      const nx = x - 13.2, ny = y - 2.2; if (nx * nx + ny * ny < 6) continue;
      R(x, y, 1, 1, d > 6.4 ? ramp[0] : d > 5.6 && dx + dy < -2 ? ramp[3] : d > 5.6 && dx + dy > 3 ? ramp[0] : ramp[1]); } };

  // ================================================================ the atlas screen (UI 'atlas', opened from the Rune Gate)
  // Pans / zooms like the passive tree. Big chalk sigils on tier-coloured tablets (Light) / seals (Dark), dashed hand-drawn links.
  // Hover: what it links to. Right-click / Tab: its sigil in the other world. (No carving: tier 1 maps are sold in the Runic Chapel.)
  const UI = LW.UI, W = LW.W, VH = LW.VH;
  const STY = {
    L: { bg0: '#f6eed8', bg1: '#c8b690', ring: '#cdb890', edge: '#5a3c1c', edgeDim: '#a89068', hot: '#d03a10', text: '#5a4026', name: '#3a2614' },
    D: { bg0: '#1a1430', bg1: '#05040a', ring: '#251e40', edge: '#a898e8', edgeDim: '#4e4680', hot: '#ffd080', text: '#c8bce8', name: '#e8e0ff' } };
  // links: gently bent, dashed like a hand-drawn chart; stroked so they stay readable zoomed out
  function link(ctx, G, a, b, bend, col, Z, w = 1) { const p = G.pos[a], q = G.pos[b], mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2, dx = q.x - p.x, dy = q.y - p.y;   // = At.curve
    ctx.strokeStyle = col; ctx.lineWidth = Math.max(2, 1.2 / Z) * w; ctx.setLineDash(w > 1 ? [] : [7, 5]); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.quadraticCurveTo(mx - dy * bend, my + dx * bend, q.x, q.y); ctx.stroke(); ctx.setLineDash([]); }
  At.screen = {
    side: 'L', zoom: .42, flash: null, flashT: 0,
    // search: map names you know (reachable / completed / held; the rest stay '? ? ?'), or a tier ('t5'), across BOTH worlds
    close() { this.focus = false; LW.typing = false; },
    matches() { const q = (this.q || '').trim().toLowerCase(); if (!q) return []; const tm = /^t(?:ier)?\s*(\d+)$/.exec(q), held = this.held(), out = [];
      for (const side of [this.side, this.side === 'L' ? 'D' : 'L']) for (const a in At.graph()[side].pos) { const known = At.reach(a) || held[a];
        if (tm ? At.tier(a) === +tm[1] : known && LW.t('maps.area.' + a).toLowerCase().includes(q)) out.push(a); }
      return out; },
    jump(dir) { const m = this.matches(); if (!m.length) return; this.mi = (this.mi + dir + m.length) % m.length; const a = m[this.mi]; if (At.side(a) !== this.side) this.side = At.side(a); this.center(a); this.flash = a; this.flashT = 1.2; },
    open(arg) { this.q = this.q || ''; this.focus = false; this.mi = -1; this.sel = arg && arg.sel && arg.sel.tier < 10 ? arg.sel : null; if (this.sel) this.side = At.side(LW.Maps.areaId(this.sel)); this.t = 0; this.msgT = 0; this.drag = null; this.press = null; this.center(this.sel ? LW.Maps.areaId(this.sel) : null); },
    center(a) { const Z = this.zoom; if (a && At.graph()[this.side].pos[a]) { const p = At.graph()[this.side].pos[a]; this.ox = -p.x * Z; this.oy = -p.y * Z; } else { this.ox = 0; this.oy = 8; } },
    update(dt) { const M = LW.mouse, K = LW.K, sp = 200 * dt; this.t += dt; this.dt = dt; this.msgT -= dt; this.flashT -= dt;
      if (!this.focus && LW.typed.includes('/')) { this.focus = true; LW.typed.length = 0; }
      LW.typing = this.focus;
      if (this.focus) { for (const k of LW.typed) { if (k === 'Backspace') { this.q = this.q.slice(0, -1); this.mi = -1; } else if (k === 'Enter') this.jump(1); else if (k.length === 1 && this.q.length < 18) { this.q += k; this.mi = -1; } }
        if (LW.pressed.Escape) { this.focus = false; LW.typing = false; delete LW.pressed.Escape; } }
      else { if (K.KeyA || K.ArrowLeft) this.ox += sp; if (K.KeyD || K.ArrowRight) this.ox -= sp; if (K.KeyW || K.ArrowUp) this.oy += sp; if (K.KeyS || K.ArrowDown) this.oy -= sp;
        if (LW.pressed.Tab || LW.pressed.KeyF) this.flip(); }
      if (M.down[1]) { if (this.drag) { this.ox += M.x - this.drag[0]; this.oy += M.y - this.drag[1]; } this.drag = [M.x, M.y]; } else this.drag = null;
      if (M.click[0]) this.press = { x: M.x, y: M.y, ox: this.ox, oy: this.oy, moved: false };
      if (this.press && !M.down[0] && !M.click[0]) this.press = null;   // released: a finished drag must not keep hover switched off
      if (this.press && M.down[0]) { const dx = M.x - this.press.x, dy = M.y - this.press.y; if (this.press.moved || Math.hypot(dx, dy) > 3) { this.press.moved = true; this.ox = this.press.ox + dx; this.oy = this.press.oy + dy; } }
      if (M.wheel) { const z0 = this.zoom, z1 = LW.clamp(z0 * (M.wheel < 0 ? 1.18 : 1 / 1.18), .22, 2), wx = (M.x - W / 2 - this.ox) / z0, wy = (M.y - VH / 2 - this.oy) / z0;
        this.zoom = z1; this.ox = M.x - W / 2 - wx * z1; this.oy = M.y - VH / 2 - wy * z1; }
      const B = 560 * this.zoom; this.ox = LW.clamp(this.ox, -B, B); this.oy = LW.clamp(this.oy, -B, B);
      if (LW.pressed.Escape) UI.open('runegate'); },
    flip(to) { this.side = this.side === 'L' ? 'D' : 'L'; if (to) { this.flash = to; this.flashT = 1.8; this.center(to); } LW.snd('ui'); },
    held() { const p = LW.G.p, o = {}; for (const it of p.bag.filter(it => LW.Maps.isMap(it)).concat(LW.Stash ? LW.Stash.maps() : [])) if (it.tier < 10) { const a = LW.Maps.areaId(it); o[a] = (o[a] || 0) + 1; } return o; },
    draw(ctx) { const M = LW.mouse, Uc = LW.UIC, side = this.side, S = STY[side], G = At.graph()[side], Z = this.zoom, cx = W / 2 + Math.round(this.ox), cy = VH / 2 + Math.round(this.oy), T = (k, a) => LW.t('maps.atlas.' + k, a);
      const SX = p => cx + p.x * Z, SY = p => cy + p.y * Z, held = this.held(), selA = this.sel ? LW.Maps.areaId(this.sel) : null, dragging = this.press && this.press.moved;
      // background
      const gr = ctx.createRadialGradient(cx, cy, 10 * Z, cx, cy, (G.rim + 80) * Z); gr.addColorStop(0, S.bg0); gr.addColorStop(1, S.bg1); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, VH);
      if (side === 'D') for (let i = 0; i < 140; i++) LW.R((LW.hash(i, 9) * W + this.ox * .3 + W * 4) % W, (LW.hash(i, 8) * VH + this.oy * .3 + VH * 4) % VH, 1, 1, i % 7 ? '#2a2448' : '#8a80b8');
      // hover (world units)
      let hov = null; { const wx = (M.x - cx) / Z, wy = (M.y - cy) / Z; let hd = 17; for (const a in G.pos) { const p = G.pos[a], d = Math.hypot(wx - p.x, wy - p.y); if (d < hd) { hd = d; hov = a; } } }
      if (M.y < 22 || dragging) hov = null;
      const mm = this.matches(), found = (this.q || '').trim() ? new Set(mm) : null, cur = this.mi >= 0 ? mm[this.mi] : null;
      ctx.save(); ctx.translate(cx, cy); ctx.scale(Z, Z);
      // rings, sun / core
      if (side === 'L') { for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + this.t * .02; LW.pline(ctx, Math.cos(a) * 30, Math.sin(a) * 30, Math.cos(a) * (i % 2 ? 44 : 54), Math.sin(a) * (i % 2 ? 44 : 54), '#e8c878'); }
        LW.disc(ctx, 0, 0, 27, '#e8b850'); LW.disc(ctx, 0, 0, 23, '#fff4c8'); }
      else { LW.disc(ctx, 0, 0, 34, '#2a1e58'); LW.disc(ctx, 0, 0, 30, '#000000'); ctx.strokeStyle = '#7a5cc8'; ctx.beginPath(); ctx.arc(0, 0, 32 + Math.sin(this.t * 1.5), 0, TAU); ctx.stroke(); }
      // the sun feeds every tier 1 (Light); every tier 9 falls into the core (Dark)
      for (const a in G.pos) if (G.pos[a].hub && G.pos[a].tier === (side === 'L' ? 1 : 9)) { const p = G.pos[a], k = 30 / Math.hypot(p.x, p.y); ctx.strokeStyle = At.done(a) ? S.edge : S.edgeDim; ctx.lineWidth = Math.max(2, 1.2 / Z); ctx.setLineDash([7, 5]); ctx.beginPath(); ctx.moveTo(p.x * k, p.y * k); ctx.lineTo(p.x, p.y); ctx.stroke(); ctx.setLineDash([]); }
      // links: lit once either end is done; the hovered map's links glow
      for (const [a, b, kind] of G.edges) link(ctx, G, a, b, kind, At.done(a) || At.done(b) ? S.edge : S.edgeDim, Z);
      if (hov) for (const b of G.adj[hov]) { const e = G.edges.find(e => (e[0] === hov && e[1] === b) || (e[1] === hov && e[0] === b)); link(ctx, G, e[0], e[1], e[2], S.hot, Z, 1.6); }
      // maps
      for (const a in G.pos) { const p = G.pos[a], sx = SX(p), sy = SY(p); if (sx < -30 || sx > W + 30 || sy < -30 || sy > VH + 30) continue;
        const done = At.done(a), reach = At.reach(a), t = p.tier, ramp = LW.Maps.TIERCOL[t - 1], x = Math.round(p.x), y = Math.round(p.y), sg = lookups().sig[a];
        // completed: lit (bright tier frame, lit face, glowing gold sigil, gold seal in the corner); not yet: a dark, unlit
        // tablet with a dull grey sigil; out of reach: the same, faded
        const dimQ = found && !found.has(a); if (dimQ) ctx.globalAlpha = .25;
        if (!reach) ctx.globalAlpha *= .5;
        const rim = done ? ramp[3] : reach ? ramp[1] : '#3a3640', face = done ? ramp[1] : '#0c0a10';
        if (side === 'L') { LW.R(x - 15, y - 16, 30, 32, rim); LW.R(x - 13, y - 14, 26, 28, face); if (done) LW.R(x - 13, y - 14, 26, 1, ramp[2]); }
        else { LW.disc(ctx, x, y, 16, rim); LW.disc(ctx, x, y, 14, face); }
        LW.Sigils.draw(ctx, sg, x - 12, y - 12, 24, done ? '#fff4c0' : reach ? '#9a94a6' : '#5a5664', { glow: done ? '#ffc840' : null });
        ctx.globalAlpha = 1;
        if (dimQ) ctx.globalAlpha = .25;
        if (done) { const bx = x + 12, by = y + 13; LW.disc(ctx, bx, by, 5, '#2a1a08'); LW.disc(ctx, bx, by, 4, '#ffd040'); LW.R(bx - 2, by, 1, 1, '#2a1a08'); LW.R(bx - 1, by + 1, 1, 1, '#2a1a08'); LW.R(bx, by, 1, 1, '#2a1a08'); LW.R(bx + 1, by - 1, 1, 1, '#2a1a08'); LW.R(bx + 2, by - 2, 1, 1, '#2a1a08'); }
        if (held[a]) { const bl = Math.floor(this.t * 3) & 1; LW.disc(ctx, x + 13, y - 14, 4, bl ? '#ffffff' : S.hot); LW.disc(ctx, x + 13, y - 14, 2, S.hot); }
        const ring = a === hov ? S.hot : a === selA || (a === this.flash && this.flashT > 0 && (Math.floor(this.t * 6) & 1)) ? (side === 'L' ? '#c84a20' : '#ffffff') : null;
        if (ring) LW.ering(ctx, x, y, 21, 21, ring);
        ctx.globalAlpha = 1; if (found && found.has(a)) { const pu = 22 + (Math.floor(this.t * 6) & 1); LW.ering(ctx, x, y, pu, pu, a === cur ? S.hot : side === 'L' ? '#3a2614' : '#ffffff', 2); } }
      ctx.restore();
      // labels (screen space): names under reachable maps when zoomed in
      if (Z >= .8) for (const a in G.pos) if (At.reach(a)) { const p = G.pos[a]; LW.tx(ctx, LW.t('maps.area.' + a), SX(p), SY(p) + 18 * Z, S.name, 1, 1); }
      // chrome
      LW.R(0, 0, W, 21, 'rgba(8,6,14,.88)'); LW.R(0, 21, W, 1, Uc.goldLo);
      if (UI.btn(ctx, 4, 4, 74, 14, T('light')) && side !== 'L') this.flip(); if (UI.btn(ctx, 82, 4, 74, 14, T('dark')) && side !== 'D') this.flip();
      LW.frame(ctx, side === 'L' ? 4 : 82, 4, 74, 14, Uc.goldHi);
      LW.tx(ctx, T('progress', { n: At.count(side), m: At.all().length / 2, t: Object.keys(atlas().t10 || {}).length, b: At.bonus(side), x: At.bonus('L') + At.bonus('D') }), 4, VH - 9, side === 'L' ? '#5a4026' : '#c8bce8');
      // search box (click or '/'), X clears; Enter steps through the matches (flipping worlds when the next one is in the other)
      if (UI.btn(ctx, 162, 4, 13, 14, 'X', !this.q)) { this.q = ''; this.mi = -1; this.focus = false; LW.typing = false; LW.snd('ui'); }
      const sb = [177, 4, 128, 14], sh = UI.hov(...sb); LW.R(sb[0], sb[1], sb[2], sb[3], this.focus ? '#1c1428' : '#120c1a'); LW.frame(ctx, sb[0], sb[1], sb[2], sb[3], this.focus ? Uc.goldHi : sh ? Uc.gold : Uc.goldLo);
      if (M.click[0]) { this.focus = sh; if (sh) this.press = null; }
      const caret = this.focus && Math.floor(this.t * 2) & 1 ? '_' : ''; LW.tx(ctx, this.q || this.focus ? this.q + caret : T('search'), sb[0] + 4, sb[1] + 4, this.q || this.focus ? Uc.text : Uc.dim);
      if ((this.q || '').trim()) { const n = mm.length, here = mm.filter(a => At.side(a) === side).length; LW.tx(ctx, n ? T('found', { n: here, o: n - here }) : T('none'), sb[0] + sb[2] + 6, 8, n ? Uc.goldHi : Uc.red); }
      if (UI.btn(ctx, W - 90, 4, 58, 14, T('back'))) { UI.open('runegate'); return; }
      if (UI.btn(ctx, W - 28, 4, 24, 14, 'X')) { UI.close(); return; }
      LW.tx(ctx, T('pan'), W - 4, VH - 9, side === 'L' ? '#7a6040' : '#5a5080', 1, 2);
      if (!hov) return;
      const a = hov, t = At.tier(a), m = At.mirror(a), known = At.reach(a), n = atlas().areas[a] || 0;
      const tip = [{ t: known ? LW.t('maps.area.' + a) : LW.t('maps.gate.unknown'), c: known ? Uc.goldHi : Uc.dim }, { t: T('tierWorld', { t, w: T(side === 'L' ? 'light' : 'dark') }), c: Uc.dim },
        { t: n ? T('done', { n }) : T(known ? 'open' : 'far'), c: n ? Uc.green : Uc.dim }];
      if (atlas().t10[a]) tip.push({ t: T('done10', { n: atlas().t10[a] }), c: '#ff9080' });
      if (held[a]) tip.push({ t: T('held', { n: held[a] }), c: Uc.text });
      if (m) tip.push({ t: T('mirror', { w: T(side === 'L' ? 'dark' : 'light'), name: At.reach(m) ? LW.t('maps.area.' + m) : LW.t('maps.gate.unknown') }), c: side === 'L' ? '#a090d0' : '#e0c080' });
      tip.push({ t: T('flip'), c: Uc.dim });
      UI.tip(ctx, tip, M.x, M.y);
      if (M.click[2] && m) this.flip(m); } };
  if (UI) UI.register('atlas', At.screen);
})();
