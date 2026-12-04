#!/usr/bin/env node
// Layout lab (no DOM): build zone layouts in node and print ASCII maps / area stats.
//   node tools/layout_lab.js a2z1 [seed] [size]     ASCII map of one instance
//   node tools/layout_lab.js --stats                 mean walkable tiles per zone over many instances (used by balance_sim)
//   MAPDEF=cloverleaf [VARIANT=x] node tools/layout_lab.js a2z1 3   build a drawn template (js/data/mapdefs.js)
//   ELEV=1 MAPDEF=terrace_test node tools/layout_lab.js a2z1 3   terraces: levels as digits, ramps as arrows
//   SHAPE=loop node tools/layout_lab.js a2z1 3     force a shape (winding loop lakeside open halls cave grid)   PLAN='[{"k":"hall",...}]' an explicit plan
'use strict';
const path = require('path'), root = path.resolve(__dirname, '..');
global.window = global;
const fakeCtx = new Proxy({}, { get: (o, k) => k === 'getImageData' || k === 'createImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(Math.max(1, (k === 'getImageData' ? w * h : x * y)) * 4), width: w, height: h }) : () => ({ addColorStop() { } }) });
global.document = { getElementById: () => ({ getContext: () => fakeCtx, addEventListener() { }, style: {} }), createElement: () => ({ getContext: () => fakeCtx }), addEventListener() { } };
global.addEventListener = () => { }; global.innerWidth = 960; global.innerHeight = 540; global.performance = global.performance || { now: Date.now }; global.requestAnimationFrame = () => { }; global.localStorage = { getItem: () => null, setItem() { } }; Object.defineProperty(global, 'navigator', { value: {}, configurable: true, writable: true }); global.location = { search: '' };
const merge = (d, s) => { for (const k in s) { if (s[k] && typeof s[k] === 'object' && !Array.isArray(s[k])) merge(d[k] = d[k] || {}, s[k]); else d[k] = s[k]; } return d; };
require(path.join(root, 'js/core.js'));
LW.addText = s => merge(LW.TEXT = LW.TEXT || {}, s);
for (const f of ['js/data/balance.js', 'js/data/act_basin.js', 'js/data/act_kingdom.js', 'js/data/act_ship.js', 'js/data/act_suburbs.js', 'js/data/act_sky.js', 'js/data/act_frostfang.js', 'js/data/act_underdeep.js', 'js/data/act_pandemonium.js', 'js/data/act_wedding.js', 'js/data/act_prison.js', 'js/data/act_pantheon.js', 'js/data/act_beastking.js', 'js/data/act_timeoff.js', 'js/data/act_bloodrun.js', 'js/data/mapdefs.js', 'js/data/mapdefs_campaign.js', 'js/data/mapdefs_bside.js', 'js/data/mapdefs_signature.js', 'js/data/mapdefs_signature3.js', 'js/data/mapdefs_signature4.js', 'js/data/mapdefs_signature5.js', 'js/world.js', 'js/elev.js', 'js/terrain.js', 'js/setpiece.js', 'js/art/setpieces_basin.js', 'js/art/setpieces_kingdom.js', 'js/art/setpieces_late.js', 'js/art/setpieces_more.js', 'js/art/setpieces_bside.js', 'js/art/setpieces_signature.js']) require(path.join(root, f));
const Z = LW.ZONES, LAY = LW.Layouts;
// the same per-visit roll LW.Game uses
const inst = (id, seed, size) => { const z = Z[id]; return { layout: Object.assign({}, z.layout, process.env.CLASSIC ? { classic: true } : LW.Bal.zoneLayout(z, seed), size ? { size } : {}, process.env.SHAPE ? { shape: process.env.SHAPE } : {}, process.env.PLAN ? { plan: JSON.parse(process.env.PLAN) } : {}, process.env.MAPDEF ? { mapdef: process.env.MAPDEF } : {}, process.env.VARIANT ? { variant: process.env.VARIANT } : {}) }; };
// --fun [zone..]: playability numbers per zone (12 instances each): route = entry->exit walk, wander = the farthest any walkable tile
// lies from the main route (long dead ends / huge detours show up here), dug = tiles repair() had to dig, dead = share of walkable
// tiles in dead-end pockets more than 12 tiles off the route
// longest dead end: Zhang-Suen skeleton of the reachable area, then leaf pruning (entry / exit protected); the iteration a
// skeleton pixel is pruned on = its distance from the dead end's tip, so the max = the longest dead-end branch (in tiles)
function deadEnd(G, fE) { const M = G.N, A = new Uint8Array(M * M); for (let i = 0; i < M * M; i++) A[i] = fE.seen[i] ? 1 : 0;
  const nb = i => [i - M, i - M + 1, i + 1, i + M + 1, i + M, i + M - 1, i - 1, i - M - 1].map(j => A[j] || 0);
  for (let ch = 1, it = 0; ch && it < 200; it++) { ch = 0; for (const pass of [0, 1]) { const del = [];
      for (let y = 1; y < M - 1; y++) for (let x = 1; x < M - 1; x++) { const i = y * M + x; if (!A[i]) continue; const p = nb(i), B = p.reduce((a, b) => a + b, 0); if (B < 2 || B > 6) continue;
        let T = 0; for (let k = 0; k < 8; k++) if (!p[k] && p[(k + 1) % 8]) T++; if (T !== 1) continue;
        if (pass === 0 ? (p[0] * p[2] * p[4] || p[2] * p[4] * p[6]) : (p[0] * p[2] * p[6] || p[0] * p[4] * p[6])) continue; del.push(i); }
      for (const i of del) A[i] = 0; ch += del.length; } }
  const prot = new Uint8Array(M * M); for (const q of [G.entry, G.exit]) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const x = Math.floor(q.x) + dx, y = Math.floor(q.y) + dy; if (x >= 0 && y >= 0 && x < M && y < M) prot[y * M + x] = 1; }
  let best = 0; for (let it = 1; it < 400; it++) { const del = []; for (let i = M; i < M * M - M; i++) { if (!A[i] || prot[i]) continue; if (nb(i).reduce((a, b) => a + b, 0) <= 1) del.push(i); } if (!del.length) break; for (const i of del) A[i] = 0; best = it; }
  return best; }
if (process.argv[2] === '--fun') {
  const X = LW.Layouts_extra, ids = process.argv.slice(3).length ? process.argv.slice(3) : Object.keys(Z).filter(id => Z[id].packs && Z[id].layout.type !== 'camp' && Z[id].layout.type !== 'arena');
  for (const id of ids) { let r = 0, w = 0, wm = 0, n = 0, N = 0, wk = 0, t0 = Date.now(), sh = {};
    for (let s = 1; s <= 12; s++) { const G = LAY.build(inst(id, s * 977 + 3)), M = G.N, fE = X.flood(G, G.entry.x, G.entry.y), fX = X.flood(G, G.exit.x, G.exit.y), short = fE.dist[Math.floor(G.exit.y) * M + Math.floor(G.exit.x)];
      const D = new Int16Array(M * M).fill(-1), q = new Int32Array(M * M); let h = 0, t = 0;
      for (let i = 0; i < M * M; i++) if (fE.seen[i] && fE.dist[i] + fX.dist[i] - short <= 2) { D[i] = 0; q[t++] = i; }
      while (h < t) { const i = q[h++], x = i % M; for (const j of [i - 1, i + 1, i - M, i + M]) { if (j < 0 || j >= M * M || Math.abs(j % M - x) > 1 || D[j] >= 0 || !fE.seen[j]) continue; D[j] = D[i] + 1; q[t++] = j; } }
      let mx = deadEnd(G, fE);
      r += short; w += mx; wm = Math.max(wm, mx); n++; N += M; wk += G.walkN; sh[G.shape] = (sh[G.shape] || 0) + 1; }
    console.log(id.padEnd(12), 'N~' + String(Math.round(N / n)).padEnd(4), 'walk', String(Math.round(wk / n)).padEnd(5), 'route', String(Math.round(r / n)).padEnd(4), 'deadend', Math.round(w / n) + '/' + wm, (Date.now() - t0) / n | 0, 'ms', Object.keys(sh).join(' ')); }
  process.exit(0);
}
if (process.argv[2] === '--stats') {
  const out = {};
  for (const id in Z) { const z = Z[id]; if (!z.packs || z.layout.type === 'camp' || z.layout.type === 'arena') continue; let w = 0, n = 0, t0 = Date.now(), N = 0;
    for (let s = 1; s <= 12; s++) { const G = LAY.build(inst(id, s * 977 + 3)); w += G.walkN; N += G.N; n++; }
    out[id] = Math.round(w / n); console.log(id.padEnd(8), 'lvl', String(z.lvl).padStart(2), 'N~' + Math.round(N / n), 'walk', Math.round(w / n), (Date.now() - t0) / n | 0, 'ms/layout'); }
  console.log(JSON.stringify(out));
} else {
  const id = process.argv[2] || 'a2z1', G = LAY.build(inst(id, +(process.argv[3] || 1), +(process.argv[4] || 0))), N = G.N, ch = ' .=#,~o';
  const mark = {}; const put = (p, c) => { if (p) mark[Math.floor(p.y) * N + Math.floor(p.x)] = c; };
  (G.packs || []).forEach(p => put(p, 'm')); G.chest.forEach(p => put(p, 'C')); put(G.boss, 'B'); put(G.entry, 'E'); put(G.exit, 'X');
  // ELEV=1: walkable cells print their LEVEL (0-9), ramps / stairs as the way they rise: > right (+x)  < left  v down (+y)  ^ up
  const lvC = i => { if (!G.LV || !process.env.ELEV || (G.K[i] !== 1 && G.K[i] !== 2)) return null; if (G.BD[i]) return G.BD[i] === 1 ? (G.BS[i] > 0 ? '>' : '<') : (G.BS[i] > 0 ? 'v' : '^'); return String(Math.round(G.LV[i])); };
  for (let y = 0; y < N; y++) { let r = ''; for (let x = 0; x < N; x++) r += mark[y * N + x] || lvC(y * N + x) || ch[G.K[y * N + x]]; console.log(r); }
  if (G.LV) console.log(`elevation: top ${G.elevTop}  stairs dug ${G.elevFix.stairs}  pockets flattened ${G.elevFix.flattened}`);
  console.log(`mapdef ${G.mapdef || '-'} variant ${G.variant || '-'} bridges ${(G.bridges || []).length}`);
  console.log(`fail ${G.planFail}  shape ${G.shape || "-"}  N ${N}  walkable ${G.walkN}  packs ${(G.packs || []).length}  chests ${G.chest.length}  nodes ${(G.nodes || []).length}`);
}
process.exit(0);
