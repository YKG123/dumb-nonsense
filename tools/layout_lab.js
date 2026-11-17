#!/usr/bin/env node
// Layout lab (no DOM): build zone layouts in node and print ASCII maps / area stats.
//   node tools/layout_lab.js a1z1 [seed] [size]     ASCII map of one instance
//   node tools/layout_lab.js --stats                 mean walkable tiles per zone over many instances (used by balance_sim)
//   SHAPE=loop node tools/layout_lab.js a1z1 3     force a shape (winding loop lakeside open halls cave grid)   PLAN='[{"k":"hall",...}]' an explicit plan
'use strict';
const path = require('path'), root = path.resolve(__dirname, '..');
global.window = global;
const fakeCtx = new Proxy({}, { get: () => () => ({ addColorStop() { } }) });
global.document = { getElementById: () => ({ getContext: () => fakeCtx, addEventListener() { }, style: {} }), createElement: () => ({ getContext: () => fakeCtx }), addEventListener() { } };
global.addEventListener = () => { }; global.innerWidth = 960; global.innerHeight = 540; global.performance = global.performance || { now: Date.now }; global.requestAnimationFrame = () => { }; global.localStorage = { getItem: () => null, setItem() { } }; global.navigator = {}; global.location = { search: '' };
const merge = (d, s) => { for (const k in s) { if (s[k] && typeof s[k] === 'object' && !Array.isArray(s[k])) merge(d[k] = d[k] || {}, s[k]); else d[k] = s[k]; } return d; };
require(path.join(root, 'js/core.js'));
LW.addText = s => merge(LW.TEXT = LW.TEXT || {}, s);
for (const f of ['js/data/balance.js', 'js/data/act1.js', 'js/data/act2.js', 'js/data/act3.js', 'js/data/act4.js', 'js/world.js']) require(path.join(root, f));
const Z = LW.ZONES, LAY = LW.Layouts;
// the same per-visit roll LW.Game uses
const inst = (id, seed, size) => { const z = Z[id]; return { layout: Object.assign({}, z.layout, process.env.CLASSIC ? { classic: true } : LW.Bal.zoneLayout(z, seed), size ? { size } : {}, process.env.SHAPE ? { shape: process.env.SHAPE } : {}, process.env.PLAN ? { plan: JSON.parse(process.env.PLAN) } : {}) }; };
if (process.argv[2] === '--stats') {
  const out = {};
  for (const id in Z) { const z = Z[id]; if (!z.packs || z.layout.type === 'camp' || z.layout.type === 'arena') continue; let w = 0, n = 0, t0 = Date.now(), N = 0;
    for (let s = 1; s <= 12; s++) { const G = LAY.build(inst(id, s * 977 + 3)); w += G.walkN; N += G.N; n++; }
    out[id] = Math.round(w / n); console.log(id.padEnd(8), 'lvl', String(z.lvl).padStart(2), 'N~' + Math.round(N / n), 'walk', Math.round(w / n), (Date.now() - t0) / n | 0, 'ms/layout'); }
  console.log(JSON.stringify(out));
} else {
  const id = process.argv[2] || 'a1z1', G = LAY.build(inst(id, +(process.argv[3] || 1), +(process.argv[4] || 0))), N = G.N, ch = ' .=#,~o';
  const mark = {}; const put = (p, c) => { if (p) mark[Math.floor(p.y) * N + Math.floor(p.x)] = c; };
  (G.packs || []).forEach(p => put(p, 'm')); G.chest.forEach(p => put(p, 'C')); put(G.boss, 'B'); put(G.entry, 'E'); put(G.exit, 'X');
  for (let y = 0; y < N; y++) { let r = ''; for (let x = 0; x < N; x++) r += mark[y * N + x] || ch[G.K[y * N + x]]; console.log(r); }
  console.log(`fail ${G.planFail}  shape ${G.shape || "-"}  N ${N}  walkable ${G.walkN}  packs ${(G.packs || []).length}  chests ${G.chest.length}  nodes ${(G.nodes || []).length}`);
}
process.exit(0);
