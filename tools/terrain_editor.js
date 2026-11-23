'use strict';
// Lanternwitch terrain editor: draw map TEMPLATES (mapdefs) and preview them with the game's own generator (js/terrain.js).
// Open tools/terrain_editor.html straight from disk. Work is autosaved in this browser (localStorage); Export gives the code
// to paste into js/data/mapdefs.js.
(function () {
  const LW = window.LW, T = LW.Terrain, clamp = LW.clamp, $ = id => document.getElementById(id);
  const clone = o => JSON.parse(JSON.stringify(o));
  const KEY = 'lw_terrain_editor_v1';
  const DPR = () => window.devicePixelRatio || 1;
  const el = (tag, attrs = {}, kids = []) => { const e = document.createElement(tag); for (const k in attrs) { if (k === 'on') for (const ev in attrs.on) e.addEventListener(ev, attrs.on[ev]); else if (k === 'style') e.style.cssText = attrs.style; else if (k in e && k !== 'list') e[k] = attrs[k]; else e.setAttribute(k, attrs[k]); } for (const c of [].concat(kids)) if (c !== null && c !== undefined) e.append(c); return e; };
  const THEMES = Object.keys(LW.Themes.all).filter(t => t[0] !== '_').sort();
  const KINDS = Object.keys(T.KIND), SHAPES = T.roomShapes(), ROLES = ['', 'entry', 'boss', 'exit', 'chest'];
  const FILLS = ['floor', 'path', 'wall', 'pit', 'low', 'rocks'], BKINDS = ['lake', 'mountain', 'chasm', 'wall'];
  const KCOL = { path: '#c8a060', road: '#a8a8a0', tunnel: '#a07858', hall: '#d07850', corridor: '#d09070', field: '#8ab060', skybridge: '#80c0e8', lane: '#e0d060', plank: '#b07840' };
  const ROLECOL = { '': '#9a8fb0', entry: '#58d878', boss: '#ff5a5a', exit: '#ffb040', chest: '#ffd860' };
  const FILLCOL = { floor: 'rgba(120,100,70,.45)', path: 'rgba(170,150,100,.5)', wall: 'rgba(30,26,40,.85)', pit: 'rgba(40,90,150,.6)', low: 'rgba(130,90,60,.6)', rocks: 'rgba(140,140,150,.45)' };
  const BCOL = { lake: 'rgba(40,100,170,.55)', mountain: 'rgba(110,96,90,.7)', chasm: 'rgba(0,0,0,.75)', wall: 'rgba(30,26,40,.8)' };

  // ================================================================================================ store
  let store = (() => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } })() || {};
  store = Object.assign({ docs: {}, cur: null, structs: {}, tilesets: {} }, store);
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); $('saved').textContent = 'autosaved ' + new Date().toLocaleTimeString(); } catch (e) { $('saved').textContent = 'NOT saved: browser storage blocked - export to keep work'; } };
  const allStructs = () => Object.assign({}, LW.STRUCTS, store.structs);
  const allSets = () => Object.assign({}, LW.TILESETS, store.tilesets);
  const docIds = () => [...new Set(Object.keys(LW.MAPDEFS).concat(Object.keys(store.docs)))].sort();

  let md = null, curId = null, hist = [], hi = -1, sel = null, tool = 'select';
  const brush = { kind: 'path', w: 4, beads: 0, fill: 'floor', struct: 'cabin_ruin', set: 'crypt', rw: 3, level: 1, ramp: 'stairs', rampW: 3 };
  const LVCOL = l => 'hsla(' + (40 - l * 22) + ',75%,' + (38 + l * 7) + '%,.42)';   // terrace tint per level (warm low -> cool high)
  function normalize(d) { d.nodes = d.nodes || []; d.edges = d.edges || []; d.features = d.features || []; d.variants = d.variants || []; d.transform = d.transform || {}; d.type = d.type || 'path'; return d; }
  function newDoc(id) { return normalize({ id, name: id.replace(/_/g, ' '), theme: 'gloamwood', type: 'path', size: [60, 68], transform: { rot: '90', mirror: true, squash: [.9, 1.12], jitter: 1 }, variants: [],
    nodes: [{ id: 'e', x: .12, y: .5, r: 4, shape: 'clearing', role: 'entry' }, { id: 'b', x: .88, y: .5, r: 7, shape: 'clearing', role: 'boss' }], edges: [{ a: 'e', b: 'b', kind: 'path', w: 4, pts: [[.5, .35]] }], features: [] }); }
  function openDoc(id) { curId = id; store.cur = id; md = normalize(clone(store.docs[id] || LW.MAPDEFS[id] || newDoc(id))); md.id = id; hist = [JSON.stringify(md)]; hi = 0; sel = null; persist(); refreshDocSel(); refreshAll(); fitView(); }
  function commit(noPreview) { const s = JSON.stringify(md); if (hist[hi] === s) { if (!noPreview) schedulePreview(); return; } hist = hist.slice(0, hi + 1); hist.push(s); if (hist.length > 150) hist.shift(); hi = hist.length - 1;
    store.docs[curId] = clone(md); persist(); drawEdit(); if (!noPreview) schedulePreview(); }
  function undo(d) { const n = hi + d; if (n < 0 || n >= hist.length) return; hi = n; md = JSON.parse(hist[hi]); store.docs[curId] = clone(md); persist(); sel = null; refreshAll(); }

  // ================================================================================================ geometry helpers
  const rmax = v => Array.isArray(v) ? Math.max(...v) : v;
  const span = () => Math.max(20, rmax(md.size || 64) - 2 * (md.margin !== undefined ? md.margin : 5));
  const cr = (P, closed, seg = 10) => { if (P.length < 3) return closed ? P.concat([P[0]]) : P.slice(); const n = P.length, at = i => closed ? P[(i + n) % n] : P[clamp(i, 0, n - 1)], out = [];
    for (let i = 0; i < (closed ? n : n - 1); i++) { const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2); for (let t = 0; t < seg; t++) { const u = t / seg, u2 = u * u, u3 = u2 * u; out.push([0, 1].map(k => .5 * (2 * p1[k] + (-p0[k] + p2[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u3))); } }
    out.push(closed ? P[0] : P[n - 1]); return out; };
  const nodeById = id => md.nodes.find(n => n.id === id);
  // raw control polygon of an edge (normalised) and the smoothed display path
  const edgeRaw = e => { const A = nodeById(e.a), B = nodeById(e.b); if (!A || !B) return []; const P = [[A.x, A.y]].concat(e.pts || []); if (!(e.a === e.b && P.length > 2)) P.push([B.x, B.y]); return P; };
  const edgePath = e => { const P = edgeRaw(e), K = T.KIND[e.kind] || T.KIND.path, loop = e.a === e.b && P.length > 2; if (!P.length) return [];
    if (K.man) { const M = [P[0]]; for (let i = 1; i < P.length; i++) { const p = M[M.length - 1], q = P[i]; if (Math.abs(p[0] - q[0]) > .005 && Math.abs(p[1] - q[1]) > .005) M.push([q[0], p[1]]); M.push(q); } return M; }
    return P.length > 2 ? cr(P, loop) : P; };
  const SIDEF = { se: (u, v) => 1 - u, sw: (u, v) => 1 - v, nw: u => u, ne: (u, v) => v, s: (u, v) => (2 - u - v) / 2, n: (u, v) => (u + v) / 2, e: (u, v) => (1 - u + v) / 2, w: (u, v) => (1 + u - v) / 2 };
  const borderPoly = F => { const f = SIDEF[F.side] || SIDEF.s, d = F.depth || .2, sq = [[0, 0], [1, 0], [1, 1], [0, 1]], out = [];
    for (let i = 0; i < 4; i++) { const a = sq[i], b = sq[(i + 1) % 4], ia = f(a[0], a[1]) < d, ib = f(b[0], b[1]) < d; if (ia) out.push(a); if (ia !== ib) { const ta = f(a[0], a[1]) - d, tb = f(b[0], b[1]) - d, t = ta / (ta - tb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return out; };
  const structSize = F => { const S = allStructs()[F.id]; return S ? [S.rows[0].length, S.rows.length] : [6, 6]; };
  const inVariant = (e, vid) => !vid || !e.v || !e.v.length || e.v.includes(vid);
  const parseRange = s => { s = String(s).trim(); if (!s) return undefined; const m = s.split(/\s*\.\.\s*/); if (m.length === 2 && !isNaN(+m[0]) && !isNaN(+m[1])) return [+m[0], +m[1]]; return isNaN(+s) ? undefined : +s; };
  const fmtRange = v => v === undefined ? '' : Array.isArray(v) ? v[0] + '..' + v[1] : String(v);
  const uid = (pre, used) => { let k = 1; while (used.includes(pre + k)) k++; return pre + k; };

  // ================================================================================================ editor view (iso / top-down)
  const cv = $('cv'), ctx = cv.getContext('2d'); let iso = true;
  const V = { z: 8, ox: 0, oy: 0 };
  const t2s = (tx, ty) => iso ? [(tx - ty) * V.z + V.ox, (tx + ty) * V.z / 2 + V.oy] : [tx * V.z + V.ox, ty * V.z + V.oy];
  const n2s = (u, v) => { const S = span(); return t2s(u * S, v * S); };
  const s2n = (X, Y) => { const S = span(), x = (X - V.ox) / V.z, y = (Y - V.oy) / V.z; if (!iso) return [x / S, y / S]; const a = x, b = 2 * y; return [(a + b) / 2 / S, (b - a) / 2 / S]; };
  const pxPerTile = () => iso ? V.z * 1.2 : V.z;
  function sizeCanvas(c) { const r = c.getBoundingClientRect(), d = DPR(); if (c.width !== Math.round(r.width * d) || c.height !== Math.round(r.height * d)) { c.width = Math.round(r.width * d); c.height = Math.round(r.height * d); } return [r.width, r.height]; }
  function fitView() { const [w, h] = sizeCanvas(cv), S = span(); if (iso) { V.z = Math.min((w - 60) / (2 * S), (h - 70) / S); V.ox = w / 2; V.oy = (h - S * V.z) / 2 + 12; } else { V.z = Math.min(w - 60, h - 70) / S; V.ox = (w - S * V.z) / 2; V.oy = (h - S * V.z) / 2 + 12; } drawEdit(); }
  const poly = (g, P, close = true) => { g.beginPath(); P.forEach((p, i) => { const [x, y] = n2s(p[0], p[1]); i ? g.lineTo(x, y) : g.moveTo(x, y); }); if (close) g.closePath(); };
  const ellipseN = (g, c, rx, ry) => { const P = []; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; P.push([c[0] + Math.cos(a) * rx, c[1] + Math.sin(a) * ry]); } poly(g, P); };
  const shapePts = F => F.pts && F.pts.length > 2 ? F.pts : F.c ? (() => { const P = [], rx = F.rx || F.r || .1, ry = F.ry || F.r || rx; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; P.push([F.c[0] + Math.cos(a) * rx, F.c[1] + Math.sin(a) * ry]); } return P; })()
    : F.t === 'modules' ? [[F.x0, F.y0], [F.x1, F.y0], [F.x1, F.y1], [F.x0, F.y1]] : [];

  function drawEdit() {
    if (!md) return; const [w, h] = sizeCanvas(cv), d = DPR(), g = ctx; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
    const S = span(), vv = $('vView').value, ghost = e => inVariant(e, vv) ? 1 : .16, isSel = (k, i) => sel && sel.k === k && sel.i === i;
    // map area + grid
    poly(g, [[0, 0], [1, 0], [1, 1], [0, 1]]); g.fillStyle = '#15131b'; g.fill(); g.strokeStyle = '#3a3448'; g.lineWidth = 1; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.04)'; for (let k = 8; k < S; k += 8) { poly(g, [[k / S, 0], [k / S, 1]], false); g.stroke(); poly(g, [[0, k / S], [1, k / S]], false); g.stroke(); }
    // compass (screen directions as the game shows them)
    if (iso) { g.fillStyle = '#5a5268'; g.font = '11px sans-serif'; g.textAlign = 'center'; for (const [lbl, u, v] of [['N', -.06, -.06], ['S', 1.06, 1.06], ['E', 1.07, -.07], ['W', -.07, 1.07]]) { const [x, y] = n2s(u, v); g.fillText(lbl, x, y + 4); } }
    // features
    md.features.forEach((F, i) => { g.globalAlpha = ghost(F); const on = isSel('feat', i);
      if (F.t === 'height') { const P = shapePts(F); if (P.length > 2) { poly(g, P); g.fillStyle = LVCOL(F.level || 0); g.fill(); g.setLineDash([6, 3]); g.strokeStyle = on ? '#ffd080' : 'rgba(255,240,200,.55)'; g.lineWidth = on ? 2 : 1.2; g.stroke(); g.setLineDash([]);
          const c = F.c || P.reduce((a, p) => [a[0] + p[0] / P.length, a[1] + p[1] / P.length], [0, 0]), [x, y] = n2s(c[0], c[1]); g.fillStyle = '#fff4d8'; g.font = 'bold 12px sans-serif'; g.textAlign = 'center'; g.fillText('▲ level ' + (F.level || 0), x, y); } }
      else if (F.t === 'ramp') { const P = F.pts || []; if (P.length >= 2) { const [x0, y0] = n2s(P[0][0], P[0][1]), [x1, y1] = n2s(P[P.length - 1][0], P[P.length - 1][1]), a = Math.atan2(y1 - y0, x1 - x0);
          g.lineCap = 'butt'; g.strokeStyle = 'rgba(230,200,140,.45)'; g.lineWidth = Math.max(4, (F.w || 3) * pxPerTile()); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
          g.strokeStyle = on ? '#ffd080' : '#f0e0b0'; g.lineWidth = on ? 2.5 : 1.5; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineTo(x1 - 9 * Math.cos(a - .45), y1 - 9 * Math.sin(a - .45)); g.moveTo(x1, y1); g.lineTo(x1 - 9 * Math.cos(a + .45), y1 - 9 * Math.sin(a + .45)); g.stroke();
          g.fillStyle = '#fff'; g.font = '10px sans-serif'; g.textAlign = 'center'; g.fillText((F.style || 'stairs') + ' ↑', (x0 + x1) / 2, (y0 + y1) / 2 - 6); } }
      else if (F.t === 'area' || F.t === 'lake') { const P = shapePts(F); if (P.length > 2) { poly(g, P); g.fillStyle = F.t === 'lake' ? 'rgba(40,100,170,.6)' : FILLCOL[F.fill || 'floor']; g.fill(); g.strokeStyle = on ? '#ffd080' : 'rgba(255,255,255,.18)'; g.lineWidth = on ? 2 : 1; g.stroke();
        if (F.t === 'lake' && F.island) { const c = F.c || P[0], rx = (F.rx || .1) * F.island, ry = (F.ry || F.rx || .1) * F.island; ellipseN(g, c, rx, ry); g.fillStyle = 'rgba(100,90,60,.8)'; g.fill(); } } }
      else if (F.t === 'river' || F.t === 'wall') { const P = F.t === 'river' && F.pts.length > 2 ? cr(F.pts, false) : F.pts; poly(g, P, false); g.lineCap = 'round'; g.lineJoin = 'round';
        g.strokeStyle = F.t === 'river' ? 'rgba(50,120,200,.8)' : 'rgba(150,130,180,.85)'; g.lineWidth = Math.max(2, rmax(F.w || (F.t === 'river' ? 3 : 1.5)) * pxPerTile()); g.stroke(); if (on) { g.strokeStyle = '#ffd080'; g.lineWidth = 1.5; g.stroke(); } }
      else if (F.t === 'border') { const P = borderPoly(F); if (P.length > 2) { poly(g, P); g.fillStyle = BCOL[F.kind || 'lake']; g.fill(); if (on) { g.strokeStyle = '#ffd080'; g.lineWidth = 2; g.stroke(); } const c = P.reduce((a, p) => [a[0] + p[0] / P.length, a[1] + p[1] / P.length], [0, 0]), [x, y] = n2s(c[0], c[1]); g.fillStyle = '#fff'; g.font = '11px sans-serif'; g.textAlign = 'center'; g.fillText((F.kind || 'lake') + ' (' + F.side + ')', x, y); } }
      else if (F.t === 'structure') { const [sw, sh] = structSize(F), u = sw / S / 2, v = sh / S / 2; poly(g, [[F.x - u, F.y - v], [F.x + u, F.y - v], [F.x + u, F.y + v], [F.x - u, F.y + v]]); g.fillStyle = 'rgba(160,90,40,.55)'; g.fill(); g.strokeStyle = on ? '#ffd080' : '#c08040'; g.lineWidth = on ? 2 : 1; g.stroke();
        if ((F.count || 1) > 1 || F.spread) { ellipseN(g, [F.x, F.y], F.spread || .05, F.spread || .05); g.setLineDash([4, 4]); g.strokeStyle = 'rgba(220,150,80,.6)'; g.stroke(); g.setLineDash([]); }
        const [x, y] = n2s(F.x, F.y); g.fillStyle = '#ffe0b0'; g.font = '10px sans-serif'; g.textAlign = 'center'; g.fillText(F.id + ((F.count || 1) > 1 ? ' x' + F.count : ''), x, y + 3); }
      else if (F.t === 'modules') { const P = shapePts(F); poly(g, P); g.fillStyle = 'rgba(110,80,140,.28)'; g.fill(); g.strokeStyle = on ? '#ffd080' : '#a080c8'; g.lineWidth = on ? 2 : 1; g.stroke();
        const TS = allSets()[F.set || 'crypt'], C = TS ? TS.C || (TS.auto && TS.auto.C) || 7 : 7, x0 = Math.min(...P.map(p => p[0])), x1 = Math.max(...P.map(p => p[0])), y0 = Math.min(...P.map(p => p[1])), y1 = Math.max(...P.map(p => p[1]));
        g.save(); poly(g, P); g.clip(); g.strokeStyle = 'rgba(160,128,200,.25)'; for (let u = x0; u <= x1; u += C / S) { poly(g, [[u, y0], [u, y1]], false); g.stroke(); } for (let v = y0; v <= y1; v += C / S) { poly(g, [[x0, v], [x1, v]], false); g.stroke(); } g.restore();
        const [x, y] = n2s((x0 + x1) / 2, (y0 + y1) / 2); g.fillStyle = '#e0c8ff'; g.font = '11px sans-serif'; g.textAlign = 'center'; g.fillText('modules: ' + (F.set || 'crypt'), x, y); }
      g.globalAlpha = 1; });
    // edges
    md.edges.forEach((e, i) => { const P = edgePath(e); if (P.length < 2) return; g.globalAlpha = ghost(e); const n = e.n || 1, w = rmax(e.w || (T.KIND[e.kind] || T.KIND.path).w), on = isSel('edge', i), col = KCOL[e.kind] || '#c8a060';
      g.lineCap = 'round'; g.lineJoin = 'round'; poly(g, P, false); g.strokeStyle = col; g.globalAlpha *= .35; g.lineWidth = Math.max(3, (w * n + (n - 1) * (e.sep === undefined ? 2.5 : e.sep)) * pxPerTile()); g.stroke(); g.globalAlpha = ghost(e);
      g.lineWidth = on ? 2.5 : 1.2; g.strokeStyle = on ? '#ffd080' : col; if ((T.KIND[e.kind] || {}).man) g.setLineDash([5, 3]); g.stroke(); g.setLineDash([]);
      if (e.beads && e.beads.every) { let acc = 0; for (let k = 1; k < P.length; k++) { const [x0, y0] = P[k - 1], [x1, y1] = P[k]; acc += Math.hypot(x1 - x0, y1 - y0) * S; if (acc >= e.beads.every) { acc = 0; const [x, y] = n2s(x1, y1); g.fillStyle = col; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); } } }
      { const A = md.nodes.find(n => n.id === e.a), B = md.nodes.find(n => n.id === e.b); if (A && B && A !== B && (A.level || 0) !== (B.level || 0) && (A.level !== undefined || B.level !== undefined)) {   // where the stairs go
          let L = 0; const seg = []; for (let k = 1; k < P.length; k++) { const d = Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]); seg.push(d); L += d; } let want = (e.rampAt === undefined ? .5 : e.rampAt) * L, k = 0; while (k < seg.length - 1 && want > seg[k]) want -= seg[k++];
          const t = seg[k] ? want / seg[k] : 0, [x, y] = n2s(P[k][0] + (P[k + 1][0] - P[k][0]) * t, P[k][1] + (P[k + 1][1] - P[k][1]) * t); g.fillStyle = '#2a2030'; g.strokeStyle = '#f0e0b0'; g.lineWidth = 1.2; g.beginPath(); g.rect(x - 7, y - 7, 14, 14); g.fill(); g.stroke();
          g.fillStyle = '#f0e0b0'; g.font = 'bold 10px sans-serif'; g.textAlign = 'center'; g.fillText(e.ramp === 'ramp' ? '⟋' : '≡', x, y + 4); } }
      (e.pts || []).forEach((p, k) => { const [x, y] = n2s(p[0], p[1]); g.fillStyle = sel && sel.k === 'edge' && sel.i === i && sel.p === k ? '#ffd080' : '#fff'; g.fillRect(x - 3, y - 3, 6, 6); });
      g.globalAlpha = 1; });
    // nodes
    md.nodes.forEach((n, i) => { g.globalAlpha = ghost(n); const [x, y] = n2s(n.x, n.y), r = rmax(n.r === undefined ? 4 : n.r), on = isSel('node', i), rx = iso ? r * V.z * 1.414 : r * V.z, ry = iso ? rx / 2 : rx;
      g.beginPath(); g.ellipse(x, y, Math.max(4, rx), Math.max(3, ry), 0, 0, 7); g.fillStyle = (ROLECOL[n.role || ''] || '#999') + '55'; g.fill(); g.strokeStyle = on ? '#ffd080' : ROLECOL[n.role || '']; g.lineWidth = on ? 2.5 : 1.5; g.stroke();
      g.fillStyle = '#fff'; g.font = 'bold 11px sans-serif'; g.textAlign = 'center'; g.fillText(n.id, x, y + 4);
      g.font = '10px sans-serif'; g.fillStyle = '#c8bcd8'; g.fillText([].concat(n.shape || '(type default)').join('|') + (n.role ? ' · ' + n.role : '') + (n.level !== undefined ? ' · ▲' + n.level : ''), x, y + 16); g.globalAlpha = 1; });
    // in-progress tool geometry
    if (draft) { g.strokeStyle = '#ffd080'; g.fillStyle = '#ffd080'; g.lineWidth = 1.5; g.setLineDash([4, 3]);
      if (draft.pts && draft.pts.length) { poly(g, draft.pts.concat(draft.hover ? [draft.hover] : []), false); g.stroke(); draft.pts.forEach(p => { const [x, y] = n2s(p[0], p[1]); g.fillRect(x - 2, y - 2, 4, 4); }); }
      if (draft.line) { poly(g, draft.line, false); g.stroke(); }
      if (draft.ell) { ellipseN(g, draft.ell.c, draft.ell.rx, draft.ell.ry); g.stroke(); }
      if (draft.rect) { const r = draft.rect; poly(g, [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]]); g.stroke(); }
      g.setLineDash([]); }
    $('viewTag').textContent = (md.name || md.id) + ' · ' + md.type + ' · ~' + rmax(md.size || 64) + ' tiles';
  }

  // ================================================================================================ hit testing
  const hitPoint = (X, Y) => { const tryE = (e, i) => { for (let k = 0; k < (e.pts || []).length; k++) { const [x, y] = n2s(e.pts[k][0], e.pts[k][1]); if (Math.hypot(x - X, y - Y) < 7) return { k: 'edge', i, p: k }; } return null; };
    const tryF = (F, i) => { for (let k = 0; k < (F.pts || []).length; k++) { const [x, y] = n2s(F.pts[k][0], F.pts[k][1]); if (Math.hypot(x - X, y - Y) < 7) return { k: 'feat', i, p: k }; } if (F.c) { const [x, y] = n2s(F.c[0], F.c[1]); if (Math.hypot(x - X, y - Y) < 7) return { k: 'feat', i, p: 'c' }; } return null; };
    if (sel && sel.k === 'edge') { const r = tryE(md.edges[sel.i], sel.i); if (r) return r; } if (sel && sel.k === 'feat') { const r = tryF(md.features[sel.i], sel.i); if (r) return r; }
    for (let i = 0; i < md.edges.length; i++) { const r = tryE(md.edges[i], i); if (r) return r; } for (let i = 0; i < md.features.length; i++) { const r = tryF(md.features[i], i); if (r) return r; } return null; };
  const hitNode = (X, Y) => { for (let i = md.nodes.length - 1; i >= 0; i--) { const n = md.nodes[i], [x, y] = n2s(n.x, n.y), r = rmax(n.r === undefined ? 4 : n.r), rx = Math.max(8, iso ? r * V.z * 1.414 : r * V.z), ry = Math.max(6, iso ? rx / 2 : rx); if (((X - x) / rx) ** 2 + ((Y - y) / ry) ** 2 < 1) return i; } return -1; };
  const segD = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy, t = L ? clamp(((px - ax) * dx + (py - ay) * dy) / L, 0, 1) : 0; return [Math.hypot(px - ax - dx * t, py - ay - dy * t), t]; };
  const lineHit = (P, X, Y, tol) => { let best = null; for (let k = 1; k < P.length; k++) { const a = n2s(P[k - 1][0], P[k - 1][1]), b = n2s(P[k][0], P[k][1]), [d] = segD(X, Y, a[0], a[1], b[0], b[1]); if (d < tol && (!best || d < best.d)) best = { d, seg: k - 1 }; } return best; };
  const hitEdge = (X, Y) => { let best = -1, bd = 1e9; md.edges.forEach((e, i) => { const h = lineHit(edgePath(e), X, Y, Math.max(6, rmax(e.w || 3) * pxPerTile() / 2)); if (h && h.d < bd) { bd = h.d; best = i; } }); return best; };
  const insideP = (P, u, v) => { let ins = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) ins = !ins; } return ins; };
  const hitFeat = (X, Y) => { const [u, v] = s2n(X, Y); for (let i = md.features.length - 1; i >= 0; i--) { const F = md.features[i];
      if (F.t === 'river' || F.t === 'wall' || F.t === 'ramp') { if (lineHit(F.pts || [], X, Y, Math.max(6, rmax(F.w || 2) * pxPerTile() / 2))) return i; }
      else if (F.t === 'structure') { const [sw, sh] = structSize(F), S = span(); if (Math.abs(u - F.x) < sw / S / 2 && Math.abs(v - F.y) < sh / S / 2) return i; }
      else if (F.t === 'border') { const P = borderPoly(F); if (P.length > 2 && insideP(P, u, v)) return i; }
      else { const P = shapePts(F); if (P.length > 2 && insideP(P, u, v)) return i; } } return -1; };

  // ================================================================================================ tools
  const TOOLS = [['select', '➚', 'V', 'Select / move. Drag points, rooms, features. Double-click a line to add a bend point, Alt-click a point to delete it. Del deletes the selection.'],
    ['room', '◯', 'R', 'Click to add a room (node). Click ON a corridor to split it with a new room.'],
    ['link', '↔', 'L', 'Drag from a room to another room to join them with a corridor (drop on empty ground to make a new room there).'],
    ['draw', '✎', 'D', 'Freehand: draw any shape (a cloverleaf, a figure-8...). It becomes a corridor with rooms at its ends; finish near the start to close a loop.'],
    ['river', '≈', 'I', 'River: click points, double-click / Enter to finish. Corridors crossing it get bridges.'],
    ['lake', '◍', 'K', 'Lake: click a polygon (double-click / Enter ends) or drag for an ellipse.'],
    ['area', '▱', 'A', 'Area: open ground (or wall / pit / rocks, see brush). Click a polygon or drag an ellipse.'],
    ['wall', '▬', 'W', 'Wall line: click points, double-click / Enter ends.'],
    ['struct', '⌂', 'S', 'Click to place the brush structure (ruined cabin, chapel...).'],
    ['modules', '▦', 'M', 'Module region (crypt): drag a rectangle or click a polygon. Filled with tiles that piece together by their edge sockets.'],
    ['height', '⛰', 'H', 'Terrace: everything inside sits on the brush LEVEL (click a polygon or drag an ellipse). Rooms on different levels get stairs on their corridors; any cut-off level gets stairs dug automatically.'],
    ['ramp', '⟋', 'U', 'Ramp / stairs: drag from the LOW end to the HIGH end (straight along its longer axis). Its two ends keep the levels painted there.']];
  const tbar = $('tools');
  TOOLS.forEach(([id, ic, key, hint]) => tbar.append(el('button', { id: 'tool_' + id, title: id + ' (' + key + ')', on: { click: () => setTool(id) } }, [ic, el('small', { textContent: key })])));
  tbar.append(el('hr'));
  for (const s of T.SIDES) {}
  function setTool(t) { tool = t; draft = null; for (const [id] of TOOLS) $('tool_' + id).classList.toggle('on', id === t); $('hint').textContent = TOOLS.find(q => q[0] === t)[3]; renderSide(); drawEdit(); }
  let draft = null, drag = null, panning = null, spaceDown = false;
  const mpos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const finishDraft = () => { if (!draft || !draft.pts) { draft = null; return; } const P = draft.pts, t = draft.t; draft = null;
    if ((t === 'river' || t === 'wall') && P.length >= 2) { md.features.push(t === 'river' ? { t, pts: P, w: brush.rw, bridges: 1 } : { t, pts: P, w: 1.5, gaps: 1 }); sel = { k: 'feat', i: md.features.length - 1 }; commit(); }
    else if ((t === 'lake' || t === 'area' || t === 'modules' || t === 'height') && P.length >= 3) { md.features.push(t === 'lake' ? { t, pts: P } : t === 'area' ? { t, pts: P, fill: brush.fill } : t === 'height' ? { t, pts: P, level: brush.level } : { t, pts: P, set: brush.set, braid: .3, choke: .2 }); sel = { k: 'feat', i: md.features.length - 1 }; commit(); }
    renderSide(); drawEdit(); };
  const rdp = (P, eps) => { if (P.length < 3) return P; let dm = 0, ix = 0; const a = P[0], b = P[P.length - 1]; for (let i = 1; i < P.length - 1; i++) { const [d] = segD(P[i][0], P[i][1], a[0], a[1], b[0], b[1]); if (d > dm) { dm = d; ix = i; } } return dm > eps ? rdp(P.slice(0, ix + 1), eps).slice(0, -1).concat(rdp(P.slice(ix), eps)) : [a, b]; };
  const r3 = v => Math.round(v * 1000) / 1000, rp = p => [r3(p[0]), r3(p[1])];
  const addNode = (u, v, o = {}) => { const id = uid('n', md.nodes.map(n => n.id)); const n = Object.assign({ id, x: r3(u), y: r3(v), r: 4 }, o); md.nodes.push(n); return n; };

  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('wheel', e => { e.preventDefault(); const [X, Y] = mpos(e), k = Math.exp(-e.deltaY * .0015); V.ox = X - (X - V.ox) * k; V.oy = Y - (Y - V.oy) * k; V.z *= k; drawEdit(); }, { passive: false });
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); const [X, Y] = mpos(e), [u, v] = s2n(X, Y);
    if (e.button === 1 || e.button === 2 || spaceDown) { panning = { X, Y, ox: V.ox, oy: V.oy }; return; }
    if (tool === 'select') { const hp = hitPoint(X, Y);
      if (hp) { if (e.altKey) { const arr = hp.k === 'edge' ? md.edges[hp.i].pts : md.features[hp.i].pts; if (hp.p !== 'c' && arr) { arr.splice(hp.p, 1); if (hp.k === 'edge' && !arr.length) delete md.edges[hp.i].pts; commit(); } sel = { k: hp.k, i: hp.i }; renderSide(); drawEdit(); return; }
        sel = hp; drag = { kind: 'pt', u, v }; renderSide(); drawEdit(); return; }
      const ni = hitNode(X, Y); if (ni >= 0) { sel = { k: 'node', i: ni }; drag = { kind: 'node', u, v, o: [md.nodes[ni].x, md.nodes[ni].y] }; renderSide(); drawEdit(); return; }
      const ei = hitEdge(X, Y); if (ei >= 0) { sel = { k: 'edge', i: ei }; drag = { kind: 'edge', u, v, o: clone(md.edges[ei].pts || []) }; renderSide(); drawEdit(); return; }
      const fi = hitFeat(X, Y); if (fi >= 0) { sel = { k: 'feat', i: fi }; drag = { kind: 'feat', u, v, o: clone(md.features[fi]) }; renderSide(); drawEdit(); return; }
      sel = null; renderSide(); drawEdit(); return; }
    if (tool === 'room') { const ei = hitEdge(X, Y); if (ei >= 0 && hitNode(X, Y) < 0) splitEdge(ei, u, v); else { const n = addNode(u, v); sel = { k: 'node', i: md.nodes.indexOf(n) }; } commit(); renderSide(); return; }
    if (tool === 'link') { const ni = hitNode(X, Y); if (ni >= 0) { draft = { t: 'link', from: md.nodes[ni], line: [[md.nodes[ni].x, md.nodes[ni].y], [u, v]] }; drawEdit(); } return; }
    if (tool === 'draw') { draft = { t: 'draw', raw: [[u, v]], line: [[u, v]], X0: X, Y0: Y }; return; }
    if (tool === 'struct') { md.features.push({ t: 'structure', id: brush.struct, x: r3(u), y: r3(v), rot: 'any' }); sel = { k: 'feat', i: md.features.length - 1 }; commit(); renderSide(); return; }
    if (tool === 'ramp') { draft = { t: 'ramp', line: [[u, v], [u, v]] }; drawEdit(); return; }
    if (['river', 'wall', 'lake', 'area', 'modules', 'height'].includes(tool)) { if (!draft) draft = { t: tool, pts: [], X0: X, Y0: Y, u0: u, v0: v, down: true }; else { draft.down = true; draft.X0 = X; draft.Y0 = Y; draft.u0 = u; draft.v0 = v; } }
  });
  cv.addEventListener('pointermove', e => { const [X, Y] = mpos(e), [u, v] = s2n(X, Y);
    if (panning) { V.ox = panning.ox + X - panning.X; V.oy = panning.oy + Y - panning.Y; drawEdit(); return; }
    if (drag) { const du = u - drag.u, dv = v - drag.v;
      if (drag.kind === 'pt') { const s = sel, arr = s.k === 'edge' ? md.edges[s.i].pts : null, F = s.k === 'feat' ? md.features[s.i] : null; if (arr) arr[s.p] = rp([u, v]); else if (F && s.p === 'c') F.c = rp([u, v]); else if (F) F.pts[s.p] = rp([u, v]); }
      else if (drag.kind === 'node') { const n = md.nodes[sel.i]; n.x = r3(drag.o[0] + du); n.y = r3(drag.o[1] + dv); }
      else if (drag.kind === 'edge') { const ed = md.edges[sel.i]; if (drag.o.length) ed.pts = drag.o.map(p => rp([p[0] + du, p[1] + dv])); }
      else if (drag.kind === 'feat') { const F = md.features[sel.i], o = drag.o; if (o.pts) F.pts = o.pts.map(p => rp([p[0] + du, p[1] + dv])); if (o.c) F.c = rp([o.c[0] + du, o.c[1] + dv]); if (o.x !== undefined) { F.x = r3(o.x + du); F.y = r3(o.y + dv); } if (o.x0 !== undefined) { F.x0 = r3(o.x0 + du); F.x1 = r3(o.x1 + du); F.y0 = r3(o.y0 + dv); F.y1 = r3(o.y1 + dv); } }
      drag.moved = true; drawEdit(); schedulePreview(true); return; }
    if (draft) { if (draft.t === 'link' || draft.t === 'ramp') { draft.line[1] = [u, v]; }
      else if (draft.t === 'draw') { const l = draft.raw[draft.raw.length - 1], [lx, ly] = n2s(l[0], l[1]); if (Math.hypot(lx - X, ly - Y) > 4) { draft.raw.push([u, v]); draft.line = draft.raw; } }
      else if (draft.down && Math.hypot(X - draft.X0, Y - draft.Y0) > 12 && draft.pts.length === 0 && draft.t !== 'river' && draft.t !== 'wall') { if (draft.t === 'modules') draft.rect = [Math.min(draft.u0, u), Math.min(draft.v0, v), Math.max(draft.u0, u), Math.max(draft.v0, v)]; else draft.ell = { c: [draft.u0, draft.v0], rx: Math.abs(u - draft.u0), ry: Math.abs(v - draft.v0) }; }
      else draft.hover = [u, v];
      drawEdit(); }
    else { const hov = tool === 'select' && (hitPoint(X, Y) || hitNode(X, Y) >= 0 || hitEdge(X, Y) >= 0 || hitFeat(X, Y) >= 0); cv.style.cursor = panning ? 'grabbing' : hov ? 'move' : tool === 'select' ? 'default' : 'crosshair'; } });
  cv.addEventListener('pointerup', e => { const [X, Y] = mpos(e), [u, v] = s2n(X, Y);
    if (panning) { panning = null; return; }
    if (drag) { const m = drag.moved; drag = null; if (m) commit(); return; }
    if (!draft) return;
    if (draft.t === 'link') { const a = draft.from, ni = hitNode(X, Y); let b = ni >= 0 ? md.nodes[ni] : null; if (b === a) { draft = null; drawEdit(); return; } if (!b) b = addNode(u, v); md.edges.push({ a: a.id, b: b.id, kind: brush.kind, w: brush.w }); if (brush.beads) md.edges[md.edges.length - 1].beads = { every: brush.beads }; sel = { k: 'edge', i: md.edges.length - 1 }; draft = null; commit(); renderSide(); return; }
    if (draft.t === 'ramp') { const [a, b] = draft.line; draft = null; if (Math.hypot(a[0] - b[0], a[1] - b[1]) * span() < 1) { drawEdit(); return; }
      md.features.push({ t: 'ramp', pts: [rp(a), rp(b)], w: brush.rampW, style: brush.ramp }); sel = { k: 'feat', i: md.features.length - 1 }; commit(); renderSide(); return; }
    if (draft.t === 'draw') { const raw = draft.raw; draft = null; if (raw.length < 4) { drawEdit(); return; } const S = span(), simp = rdp(raw, 1.2 / S).map(rp), first = simp[0], last = simp[simp.length - 1];
      const [fx, fy] = n2s(first[0], first[1]), [lx, ly] = n2s(last[0], last[1]), closed = Math.hypot(fx - lx, fy - ly) < 22 && simp.length > 3;
      let ai = hitNode(fx, fy), A = ai >= 0 ? md.nodes[ai] : addNode(first[0], first[1], { r: 3.5, shape: 'clearing' });
      if (closed) md.edges.push({ a: A.id, b: A.id, kind: brush.kind, w: brush.w, pts: simp.slice(1, -1) });
      else { const bi = hitNode(lx, ly), B = bi >= 0 && md.nodes[bi] !== A ? md.nodes[bi] : addNode(last[0], last[1], { r: 3.5, shape: 'clearing' }); md.edges.push({ a: A.id, b: B.id, kind: brush.kind, w: brush.w, pts: simp.slice(1, -1) }); }
      if (brush.beads) md.edges[md.edges.length - 1].beads = { every: brush.beads }; sel = { k: 'edge', i: md.edges.length - 1 }; commit(); renderSide(); return; }
    if (draft.down) { draft.down = false;
      if (draft.ell) { const t = draft.t, E = draft.ell; draft = null; md.features.push(t === 'lake' ? { t, c: rp(E.c), rx: r3(Math.max(.02, E.rx)), ry: r3(Math.max(.02, E.ry)) } : t === 'height' ? { t, c: rp(E.c), rx: r3(Math.max(.02, E.rx)), ry: r3(Math.max(.02, E.ry)), level: brush.level } : { t, c: rp(E.c), rx: r3(Math.max(.02, E.rx)), ry: r3(Math.max(.02, E.ry)), fill: brush.fill }); sel = { k: 'feat', i: md.features.length - 1 }; commit(); renderSide(); return; }
      if (draft.rect) { const r = draft.rect; draft = null; md.features.push({ t: 'modules', x0: r3(r[0]), y0: r3(r[1]), x1: r3(r[2]), y1: r3(r[3]), set: brush.set, braid: .3, choke: .2 }); sel = { k: 'feat', i: md.features.length - 1 }; commit(); renderSide(); return; }
      draft.pts.push(rp([u, v])); drawEdit(); } });
  cv.addEventListener('dblclick', e => { const [X, Y] = mpos(e), [u, v] = s2n(X, Y);
    if (draft && draft.pts) { if (draft.pts.length > 1) draft.pts.pop(); finishDraft(); return; }
    if (tool !== 'select') return; const ei = hitEdge(X, Y);
    if (ei >= 0) { const e2 = md.edges[ei], raw = edgeRaw(e2), h = lineHit(raw, X, Y, 1e9); e2.pts = (e2.pts || []).slice(); e2.pts.splice(h ? h.seg : 0, 0, rp([u, v])); sel = { k: 'edge', i: ei }; commit(); renderSide(); return; }
    const fi = hitFeat(X, Y), F = md.features[fi]; if (F && F.pts) { const h = lineHit(F.t === 'river' || F.t === 'wall' ? F.pts : F.pts.concat([F.pts[0]]), X, Y, 1e9); F.pts.splice(h ? h.seg + 1 : F.pts.length, 0, rp([u, v])); commit(); } });
  function splitEdge(ei, u, v) { const e = md.edges[ei], raw = edgeRaw(e), [X, Y] = n2s(u, v), h = lineHit(raw, X, Y, 1e9), k = h ? h.seg : 0, pts = e.pts || [];
    const n = addNode(u, v, { r: 3.5 }), e2 = clone(e); e.b = n.id; e.pts = pts.slice(0, k); e2.a = n.id; e2.pts = pts.slice(k); if (!e.pts.length) delete e.pts; if (!e2.pts.length) delete e2.pts; md.edges.splice(ei + 1, 0, e2); sel = { k: 'node', i: md.nodes.indexOf(n) }; }
  function deleteSel() { if (!sel) return;
    if (sel.p !== undefined && sel.p !== 'c') { const arr = sel.k === 'edge' ? md.edges[sel.i].pts : md.features[sel.i].pts; const min = sel.k === 'feat' ? ({ river: 2, wall: 2 }[md.features[sel.i].t] || 3) : 0; if (arr && arr.length > min) { arr.splice(sel.p, 1); sel = { k: sel.k, i: sel.i }; commit(); renderSide(); return; } }
    if (sel.k === 'node') { const id = md.nodes[sel.i].id; md.nodes.splice(sel.i, 1); md.edges = md.edges.filter(e => e.a !== id && e.b !== id); }
    else if (sel.k === 'edge') md.edges.splice(sel.i, 1); else if (sel.k === 'feat') md.features.splice(sel.i, 1);
    sel = null; commit(); renderSide(); }
  addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return; const k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && k === 'z') { undo(e.shiftKey ? 1 : -1); e.preventDefault(); return; } if ((e.ctrlKey || e.metaKey) && k === 'y') { undo(1); e.preventDefault(); return; }
    if (k === ' ') { spaceDown = true; e.preventDefault(); return; }
    if (k === 'escape') { draft = null; sel = null; renderSide(); drawEdit(); return; } if (k === 'enter') { finishDraft(); return; }
    if (k === 'delete' || k === 'backspace') { deleteSel(); e.preventDefault(); return; } if (k === 'f') { fitView(); return; } if (k === 'g') { $('seed').value = +$('seed').value + 1; schedulePreview(); return; }
    const t = TOOLS.find(q => q[2].toLowerCase() === k); if (t && !e.ctrlKey && !e.metaKey && $('pMap').classList.contains('on')) setTool(t[0]); });
  addEventListener('keyup', e => { if (e.key === ' ') spaceDown = false; });

  // ================================================================================================ side panel (properties)
  const side = $('side');
  const row = (label, ...kids) => el('div', { className: 'row' }, [el('label', { textContent: label }), kids.length > 1 ? el('div', { className: 'pair' }, kids) : kids[0]]);
  const numIn = (obj, key, o = {}) => el('input', { type: 'number', step: o.step || 'any', value: obj[key] === undefined ? '' : obj[key], placeholder: o.ph || '', title: o.title || '', style: o.wide ? 'width:100%' : '', on: { change: ev => { const v = ev.target.value === '' ? undefined : +ev.target.value; if (v === undefined) delete obj[key]; else obj[key] = v; commit(); if (o.after) o.after(); } } });
  const rangeIn = (obj, key, ph) => el('input', { type: 'text', value: fmtRange(obj[key]), placeholder: ph || 'n  or  lo..hi', on: { change: ev => { const v = parseRange(ev.target.value); if (v === undefined) delete obj[key]; else obj[key] = v; commit(); } } });
  const textIn = (obj, key, ph, after) => el('input', { type: 'text', value: obj[key] === undefined ? '' : obj[key], placeholder: ph || '', on: { change: ev => { if (ev.target.value === '') delete obj[key]; else obj[key] = ev.target.value; commit(); if (after) after(); } } });
  const selIn = (obj, key, opts, o = {}) => { const s = el('select', { on: { change: ev => { const v = ev.target.value; if (v === '' && o.empty !== undefined) delete obj[key]; else obj[key] = o.num ? +v : v; commit(); if (o.after) o.after(); } } });
    if (o.empty !== undefined) s.append(el('option', { value: '', textContent: o.empty })); for (const op of opts) { const [v, l] = Array.isArray(op) ? op : [op, op]; s.append(el('option', { value: v, textContent: l })); } s.value = obj[key] === undefined ? '' : obj[key]; return s; };
  const chk = (obj, key, label, after) => el('label', { className: 'tag' }, [el('input', { type: 'checkbox', checked: !!obj[key], on: { change: ev => { if (ev.target.checked) obj[key] = true; else delete obj[key]; commit(); if (after) after(); } } }), ' ' + label]);
  const multi = (obj, key, opts) => { const cur = [].concat(obj[key] || []), box = el('div', { className: 'chips' });
    for (const o of opts) box.append(el('label', {}, [el('input', { type: 'checkbox', checked: cur.includes(o), on: { change: ev => { let c = [].concat(obj[key] || []); if (ev.target.checked) c.push(o); else c = c.filter(x => x !== o); if (!c.length) delete obj[key]; else obj[key] = c.length === 1 ? c[0] : c; commit(); } } }), o])); return box; };
  const variantBlock = e => { if (!md.variants.length) return null; const box = el('div');
    box.append(row('in variants', (() => { const c = el('div', { className: 'chips' }); for (const v of md.variants) c.append(el('label', {}, [el('input', { type: 'checkbox', checked: !e.v || !e.v.length || e.v.includes(v.id), on: { change: ev => { let cur = e.v && e.v.length ? e.v.slice() : md.variants.map(q => q.id); cur = ev.target.checked ? [...new Set(cur.concat([v.id]))] : cur.filter(x => x !== v.id); if (cur.length === md.variants.length) delete e.v; else e.v = cur; commit(); } } }), v.id])); return c; })()));
    for (const v of md.variants) box.append(row('vary: ' + v.id, el('input', { type: 'text', value: e.vary && e.vary[v.id] ? JSON.stringify(e.vary[v.id]).slice(1, -1) : '', placeholder: 'e.g. "kind":"tunnel","w":3', on: { change: ev => { const t = ev.target.value.trim(); e.vary = e.vary || {}; if (!t) delete e.vary[v.id]; else try { e.vary[v.id] = JSON.parse('{' + t + '}'); ev.target.style.borderColor = ''; } catch (err) { ev.target.style.borderColor = 'var(--bad)'; return; } if (!Object.keys(e.vary).length) delete e.vary; commit(); } } })));
    return box; };
  const optRow = e => row('chance', numIn(e, 'opt', { step: .05, ph: '1 = always', title: 'chance this element exists on a visit' }));

  function renderSide() { side.innerHTML = ''; if (!md) return;
    // brush (tool settings)
    side.append(el('h2', { textContent: 'Brush' }));
    side.append(row('corridor', selIn(brush, 'kind', KINDS, { after: () => { brush.w = T.KIND[brush.kind].w; renderSide(); } }), el('input', { type: 'number', value: brush.w, step: .5, title: 'width (tiles)', on: { change: ev => { brush.w = +ev.target.value; } } })));
    side.append(row('rooms every', el('input', { type: 'number', value: brush.beads, step: 1, title: 'string rooms along new corridors every N tiles (0 = none)', on: { change: ev => { brush.beads = +ev.target.value; } } }), el('span', { className: 'note', textContent: 'tiles (draw / link)' })));
    side.append(row('level', el('input', { type: 'number', value: brush.level, step: 1, title: 'level for new terraces (H)', on: { change: ev => { brush.level = +ev.target.value; } } }), selIn(brush, 'ramp', ['stairs', 'ramp']), el('input', { type: 'number', value: brush.rampW, step: 1, title: 'ramp width (tiles)', on: { change: ev => { brush.rampW = +ev.target.value; } } })));
    side.append(row('area fill', selIn(brush, 'fill', FILLS)), row('structure', selIn(brush, 'struct', Object.keys(allStructs()))), row('tileset', selIn(brush, 'set', Object.keys(allSets()))), row('river width', numIn(brush, 'rw', { step: .5 })));
    if (!sel) return renderTemplate();
    if (sel.k === 'node') return renderNode(md.nodes[sel.i]);
    if (sel.k === 'edge') return renderEdge(md.edges[sel.i]);
    if (sel.k === 'feat') return renderFeat(md.features[sel.i]); }
  function renderTemplate() {
    side.append(el('h2', { textContent: 'Template' }));
    side.append(row('id', textIn(md, 'id', '', () => { const nid = md.id.replace(/[^a-z0-9_]/gi, '_'); md.id = nid; if (nid !== curId) { store.docs[nid] = clone(md); delete store.docs[curId]; curId = nid; store.cur = nid; persist(); refreshDocSel(); } })));
    side.append(row('name', textIn(md, 'name')), row('theme', selIn(md, 'theme', THEMES, { empty: '(zone decides)', after: () => { $('pTheme').value = md.theme || 'gloamwood'; } })), row('type', selIn(md, 'type', ['path', 'rooms', 'cave', 'open'])));
    side.append(el('div', { className: 'note', textContent: 'type picks default room shapes + scatter. The zone\'s own theme is used in game; theme here is the suggestion / preview.' }));
    side.append(row('size (tiles)', rangeIn(md, 'size', 'omit = zone size roll')), row('margin', numIn(md, 'margin', { ph: '5' })));
    side.append(row('base', selIn(md, 'base', [['pit', 'pit / sky / water (floating islands)'], ['floor', 'open floor']], { empty: 'rock (carve everything)' })),
      row('sizeScale', numIn(md, 'sizeScale', { ph: '1', step: .02, title: 'zone side x this' })), row('thick', numIn(md, 'thick', { ph: '1', step: .05, title: 'room radii x thick, corridor widths x sqrt(thick)' })));
    side.append(row('full walls', el('input', { type: 'range', min: .25, max: 1, step: .05, value: md.frontScale === undefined ? .3 : md.frontScale, on: { change: ev => { md.frontScale = +ev.target.value; commit(); renderSide(); } } }), el('span', { className: 'note', textContent: md.frontScale === undefined ? 'theme' : md.frontScale })));
    side.append(el('div', { className: 'note', textContent: 'full walls: how much height walls in front of the player keep (1 = full; anything hiding the player turns see-through).' }));
    side.append(el('h2', { textContent: 'Elevation' }));
    side.append(row('base level', numIn(md, 'level', { step: 1, ph: '0', title: 'level of everything no terrace covers' })), row('level height', numIn(md, 'lh', { step: .25, ph: '1 (16 px)', title: 'world units per level; walls are ~2' })));
    side.append(el('div', { className: 'note', textContent: 'Terraces (H) raise ground; give rooms a level and their corridors get stairs (≡) or a ramp (⟋) at "ramp at". Draw extra ramps with U. Unreachable levels get stairs dug automatically (shown in the preview stats). Keep terraces at the back (north) so their cliffs face the camera; raised walkways at least 2 tiles wide.' }));
    side.append(el('h2', { textContent: 'Transform (per visit)' }));
    const tf = md.transform;
    side.append(row('rotate', selIn(tf, 'rot', [['none', 'never (keeps the compass)'], ['180', '0 / 180°'], ['90', 'quarter turns'], ['free', 'any angle']], { empty: 'never' })));
    side.append(row('mirror', chk(tf, 'mirror', 'left-right flip (keeps N/S)')));
    side.append(row('squash', el('input', { type: 'text', value: fmtRange(tf.squash), placeholder: 'e.g. .85..1.18', on: { change: ev => { const v = parseRange(ev.target.value); if (Array.isArray(v)) tf.squash = v; else delete tf.squash; commit(); } } })));
    side.append(row('jitter', numIn(tf, 'jitter', { ph: 'tiles rooms wander' })));
    side.append(el('div', { className: 'note', textContent: 'The topology (what connects to what), corridor widths and the overall size are kept; the drawing is turned / flipped / stretched.' }));
    side.append(el('h2', { textContent: 'Variants' }));
    md.variants.forEach((v, i) => side.append(el('div', { className: 'vrow' }, [el('input', { type: 'radio', name: 'vv', checked: $('vView').value === v.id, title: 'view this variant', on: { change: () => { $('vView').value = v.id; drawEdit(); } } }),
      el('input', { type: 'text', value: v.id, on: { change: ev => { const nid = ev.target.value.replace(/\W/g, '_'); for (const e of md.nodes.concat(md.edges, md.features)) { if (e.v) e.v = e.v.map(x => x === v.id ? nid : x); if (e.vary && e.vary[v.id]) { e.vary[nid] = e.vary[v.id]; delete e.vary[v.id]; } } v.id = nid; commit(); refreshVariantSels(); renderSide(); } } }),
      el('input', { type: 'text', value: v.name || '', placeholder: 'name', on: { change: ev => { v.name = ev.target.value; commit(); } } }), el('input', { type: 'number', value: v.w === undefined ? 1 : v.w, step: .5, title: 'weight', on: { change: ev => { v.w = +ev.target.value; commit(); } } }),
      el('button', { className: 'danger', textContent: '×', on: { click: () => { md.variants.splice(i, 1); for (const e of md.nodes.concat(md.edges, md.features)) { if (e.v) { e.v = e.v.filter(x => x !== v.id); if (!e.v.length) delete e.v; } if (e.vary) delete e.vary[v.id]; } commit(); refreshVariantSels(); renderSide(); } } })])));
    side.append(el('div', { className: 'btnrow' }, [el('button', { textContent: '+ variant', on: { click: () => { md.variants.push({ id: uid('v', md.variants.map(v => v.id)), name: '', w: 1 }); commit(); refreshVariantSels(); renderSide(); } } })]));
    side.append(el('div', { className: 'note', textContent: 'One variant is picked per visit (by weight). Select any element to choose which variants it exists in, or override its settings per variant ("vary").' }));
    side.append(el('h2', { textContent: 'Map edges (borders)' }));
    side.append(el('div', { className: 'btnrow' }, ['n', 's', 'e', 'w', 'ne', 'se', 'sw', 'nw'].map(s => el('button', { textContent: s.toUpperCase(), title: 'add a border band on the ' + s + ' side (screen directions)', on: { click: () => { md.features.push({ t: 'border', side: s, kind: 'lake', depth: .22 }); sel = { k: 'feat', i: md.features.length - 1 }; commit(); renderSide(); } } }))));
    side.append(el('div', { className: 'note', textContent: 'N/S/E/W are screen directions (the corners of the diamond); NE/SE/SW/NW its edges. Use rotate: never to keep them where you drew them.' }));
    side.append(el('h2', { textContent: 'Scatter (per 48x48 tiles)' }));
    md.scatter = md.scatter || {}; const sc = md.scatter;
    side.append(row('rocks', numIn(sc, 'rocks', { step: .005, ph: 'density' })), row('pits', numIn(sc, 'pits', { ph: 'count' })), row('lows', numIn(sc, 'lows', { ph: 'count' })), row('clumps', numIn(sc, 'clumps', { ph: 'count' })));
    side.append(el('h2', { textContent: 'Keys' }));
    side.append(el('div', { className: 'note', innerHTML: TOOLS.map(t => '<span class="kbd">' + t[2] + '</span> ' + t[0]).join(' · ') + '<br><span class="kbd">Del</span> delete · <span class="kbd">Ctrl+Z</span> undo · <span class="kbd">F</span> fit · <span class="kbd">G</span> next seed · <span class="kbd">Space</span>/right-drag pan · wheel zoom' }));
  }
  function renderNode(n) {
    side.append(el('h2', { textContent: 'Room ' + n.id }));
    side.append(row('id', textIn(n, 'id', '', () => { /* re-point edges */ })));
    const oldId = n.id; side.lastChild.querySelector('input').addEventListener('change', ev => { const nid = ev.target.value; for (const e of md.edges) { if (e.a === oldId) e.a = nid; if (e.b === oldId) e.b = nid; } commit(); });
    side.append(row('role', selIn(n, 'role', ROLES.map(r => [r, r || '(none)']))));
    side.append(row('radius', rangeIn(n, 'r', '4  or  3.5..6')), row('level', numIn(n, 'level', { step: 1, ph: 'terrace under it', title: 'ground level of this room (blank = whatever the terraces paint here)' })));
    side.append(el('div', { className: 'note', textContent: 'shape: pick several to roll one per visit. none = just a junction.' }), multi(n, 'shape', SHAPES));
    side.append(chk(n, 'water', 'lake shape: open water'));
    side.append(optRow(n)); const vb = variantBlock(n); if (vb) side.append(vb);
    side.append(el('div', { className: 'btnrow' }, [el('button', { className: 'danger', textContent: 'Delete room', on: { click: deleteSel } })])); }
  function renderEdge(e) {
    side.append(el('h2', { textContent: 'Corridor ' + e.a + ' → ' + e.b }));
    side.append(row('kind', selIn(e, 'kind', KINDS)), row('width', rangeIn(e, 'w', 'tiles: 4  or  3.5..5')));
    side.append(row('parallel', numIn(e, 'n', { ph: '1', title: 'parallel copies' }), numIn(e, 'sep', { ph: 'sep 2.5', title: 'wall between copies' })));
    side.append(row('bend', rangeIn(e, 'bend', 'auto  e.g. -.2..2')));
    side.append(row('crossovers', numIn(e, 'cross', { ph: 'auto', title: 'X crossovers between 2 parallel copies (0 = none)' }), chk(e, 'debris', 'debris')));
    e.beads = e.beads || {}; side.append(row('rooms every', numIn(e.beads, 'every', { ph: 'tiles' }), rangeIn(e.beads, 'r', 'r 3.5..5.5')));
    side.append(el('div', { className: 'note', textContent: 'bead room shapes:' }), multi(e.beads, 'shape', SHAPES));
    if (!Object.keys(e.beads).length) delete e.beads;
    side.append(row('road', numIn(e, 'road', { step: .1, ph: 'kind default (0 = none)' })));
    side.append(row('level change', selIn(e, 'ramp', [['stairs', 'stairs'], ['ramp', 'smooth ramp']], { empty: 'stairs' }), numIn(e, 'rampAt', { step: .05, ph: 'at .5', title: 'where along the corridor (0..1)' }), numIn(e, 'rampLen', { step: .5, ph: 'len 2', title: 'tiles per level' })));
    side.append(optRow(e)); const vb = variantBlock(e); if (vb) side.append(vb);
    side.append(el('div', { className: 'btnrow' }, [el('button', { textContent: 'Clear bend points', on: { click: () => { delete e.pts; commit(); } } }), el('button', { textContent: 'Reverse', on: { click: () => { [e.a, e.b] = [e.b, e.a]; if (e.pts) e.pts.reverse(); commit(); renderSide(); } } }), el('button', { className: 'danger', textContent: 'Delete', on: { click: deleteSel } })])); }
  function renderFeat(F) {
    side.append(el('h2', { textContent: F.t + (F.id ? ': ' + F.id : '') }));
    if (F.t === 'river') side.append(row('width', rangeIn(F, 'w', '3  or  2.5..3.5')), row('bridges', numIn(F, 'bridges', { ph: 'extra' }), numIn(F, 'bw', { ph: 'bridge w 3' })), el('div', { className: 'note', textContent: 'Every corridor that crosses the river gets a bridge on its own.' }));
    if (F.t === 'lake') side.append(row('island', numIn(F, 'island', { step: .05, ph: '0..1' })), row('shore', numIn(F, 'shore', { ph: 'tiles of floor around' })), row('noise', numIn(F, 'noise', { step: .2, ph: '1.6' })), row('radius x/y', numIn(F, 'rx', { step: .01 }), numIn(F, 'ry', { step: .01 })));
    if (F.t === 'area') side.append(row('fill', selIn(F, 'fill', FILLS)), row('density', numIn(F, 'density', { step: .02, ph: 'rocks .12' })), row('noise', numIn(F, 'noise', { step: .2, ph: '1.2 tiles' })));
    if (F.t === 'border') side.append(row('side', selIn(F, 'side', T.SIDES)), row('kind', selIn(F, 'kind', BKINDS)), row('depth', el('input', { type: 'range', min: .05, max: .6, step: .01, value: F.depth || .2, on: { input: ev => { F.depth = +ev.target.value; drawEdit(); }, change: () => commit() } })), row('noise', numIn(F, 'noise', { step: .01, ph: '.05' })));
    if (F.t === 'wall') side.append(row('width', numIn(F, 'w', { step: .5, ph: '1.5' })), row('gaps', numIn(F, 'gaps', { ph: 'openings' })));
    if (F.t === 'height') side.append(row('level', numIn(F, 'level', { step: 1, ph: '0' })), row('noise', numIn(F, 'noise', { step: .2, ph: '.8 tiles' })), el('div', { className: 'note', textContent: 'Later terraces paint over earlier ones (order = list order). A room with its own level wins over both.' }));
    if (F.t === 'ramp') side.append(row('style', selIn(F, 'style', ['stairs', 'ramp'])), row('width', numIn(F, 'w', { step: 1, ph: '3' })), row('from / to', numIn(F, 'from', { step: 1, ph: 'painted' }), numIn(F, 'to', { step: 1, ph: 'painted' })),
      el('div', { className: 'btnrow' }, [el('button', { textContent: 'Flip direction', on: { click: () => { F.pts.reverse(); [F.from, F.to] = [F.to, F.from]; if (F.from === undefined) delete F.from; if (F.to === undefined) delete F.to; commit(); renderSide(); } } })]));
    if (F.t === 'structure') { side.append(row('structure', selIn(F, 'id', Object.keys(allStructs()))), row('rotation', selIn(F, 'rot', [['any', 'random'], [0, '0°'], [1, '90°'], [2, '180°'], [3, '270°']], { empty: 'random' })),
      row('ruin', rangeIn(F, 'ruin', 'struct default  e.g. .2..45')), row('skin', selIn(F, 'skin', THEMES, { empty: '(structure default)' })), row('count', numIn(F, 'count', { ph: '1' }), numIn(F, 'spread', { step: .02, ph: 'spread 0..1' })), chk(F, 'tall', 'tall walls (full height, fade)'));
      side.append(el('div', { className: 'note', textContent: 'skin = draw it with another theme\'s tileset (log cabins in a pine wood). count + spread scatters copies over open ground.' })); }
    if (F.t === 'modules') side.append(row('tileset', selIn(F, 'set', Object.keys(allSets()))), row('braid', numIn(F, 'braid', { step: .05, ph: '.3 loops' })), row('choke', numIn(F, 'choke', { step: .05, ph: '.2 narrow doors' })), row('skin', selIn(F, 'skin', THEMES, { empty: '(zone theme)' })), row('ruin', numIn(F, 'ruin', { step: .05, ph: '0' })), chk(F, 'props', 'theme props on module walls'));
    side.append(optRow(F)); const vb = variantBlock(F); if (vb) side.append(vb);
    side.append(el('div', { className: 'btnrow' }, [el('button', { className: 'danger', textContent: 'Delete', on: { click: deleteSel } })])); }

  // ================================================================================================ preview (the real generator)
  const pv = $('pv'), pg = pv.getContext('2d'); let lastG = null, pvTimer = 0, rollTimer = 0;
  const inlineMd = () => { const m = clone(md), S = {}, TS = {};
    for (const F of m.features) { if (F.t === 'structure' && store.structs[F.id]) S[F.id] = store.structs[F.id]; if (F.t === 'modules' && store.tilesets[F.set || 'crypt']) TS[F.set || 'crypt'] = store.tilesets[F.set || 'crypt']; }
    if (Object.keys(S).length) m.structs = Object.assign({}, m.structs, S); if (Object.keys(TS).length) m.tilesets = Object.assign({}, m.tilesets, TS); return m; };
  const layoutOf = seed => ({ type: md.type || 'path', size: rmax(md.size || 64), seed, mapdef: inlineMd(), variant: $('pVar').value || undefined, noXform: $('noXf').checked });
  function build(seed) { const t0 = performance.now(); try { const G = LW.Layouts.build({ layout: layoutOf(seed) }); G._ms = performance.now() - t0; return G; } catch (err) { console.error(err); return { err }; } }
  function schedulePreview(fast) { clearTimeout(pvTimer); pvTimer = setTimeout(() => { lastG = build(+$('seed').value || 1); drawPreview(); clearTimeout(rollTimer); if (!fast) rollTimer = setTimeout(drawRolls, 60); }, fast ? 120 : 30); }
  const KC = ['', '#5e5040', '#9a8256', '#2a2533', '#80603e', '#24508a', '#9a9aa8'];
  function drawGrid(g, G, X0, Y0, z, isoV, opts = {}) { const N = G.N, K = G.K;
    const cell = isoV ? (x, y) => { const sx = X0 + (x - y) * z, sy = Y0 + (x + y) * z / 2; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + z, sy + z / 2); g.lineTo(sx, sy + z); g.lineTo(sx - z, sy + z / 2); g.closePath(); g.fill(); } : (x, y) => g.fillRect(X0 + x * z, Y0 + y * z, Math.ceil(z), Math.ceil(z));
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, k = K[i]; if (!k) continue; let c = KC[k];
      if (k === 3) { const d = G.DW ? G.DW[i] : 1; if (G.keep && G.keep[i] && G.HS && G.HS[i] > 1.2) c = 'rgb(' + (70 + G.HS[i] * 18 | 0) + ',' + (62 + G.HS[i] * 16 | 0) + ',' + (70 + G.HS[i] * 14 | 0) + ')'; else if (d > 2) c = '#1a1720'; if (G.lowCol && G.lowCol[i]) c = '#6a4a48'; else if (G.noFront && G.noFront[i]) c = '#4a4058'; }
      if (G.skin && G.skin[i] && (k === 1 || k === 2)) c = '#8a5a32'; else if (G.skin && G.skin[i] && k === 3) c = G.lowCol && G.lowCol[i] ? '#7a4a2a' : '#5a3218';
      if (G.LV && opts.elev !== false && (k === 1 || k === 2 || k === 5)) { const lv = G.BD[i] ? (G.B0[i] + G.BS[i] / 2) / (G.LH || 1) : G.LV[i], rgb = c.match(/\w\w/g).map(h => parseInt(h, 16)), f = 1 + lv * .32;   // terraces: lighter + cooler per level
        c = 'rgb(' + Math.min(255, rgb[0] * f + lv * 6 | 0) + ',' + Math.min(255, rgb[1] * f + lv * 10 | 0) + ',' + Math.min(255, rgb[2] * f + lv * 22 | 0) + ')'; if (G.BD[i]) c = G.BT[i] === 1 ? '#d8b878' : '#e8d8a8'; }
      g.fillStyle = c; cell(x, y); }
    // elevation: cliff lines (dark on the cell edges where ground drops a level or more), stair / ramp arrows
    if (G.LV && opts.elev !== false) { const top = i => G.BD[i] ? Math.max(G.B0[i], G.B0[i] + G.BS[i]) : G.B0[i], low = i => G.BD[i] ? Math.min(G.B0[i], G.B0[i] + G.BS[i]) : G.B0[i], LH = G.LH || 1, wk = q => q === 1 || q === 2 || q === 5;
      const P2 = (x, y) => isoV ? [X0 + (x - y) * z, Y0 + (x + y) * z / 2] : [X0 + x * z, Y0 + y * z];
      g.lineWidth = Math.max(1, z * .22); g.strokeStyle = 'rgba(10,6,16,.85)'; g.beginPath();
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; if (!wk(K[i])) continue;
        if (x + 1 < N && wk(K[i + 1]) && Math.abs(G.B0[i + 1] - (G.BD[i] === 1 ? G.B0[i] + G.BS[i] : G.B0[i])) > LH * .5 && !(G.BD[i + 1] === 1 || G.BD[i] === 1)) { const [a, b] = P2(x + 1, y), [c2, d] = P2(x + 1, y + 1); g.moveTo(a, b); g.lineTo(c2, d); }
        if (y + 1 < N && wk(K[i + N]) && Math.abs(G.B0[i + N] - (G.BD[i] === 2 ? G.B0[i] + G.BS[i] : G.B0[i])) > LH * .5 && !(G.BD[i + N] === 2 || G.BD[i] === 2)) { const [a, b] = P2(x, y + 1), [c2, d] = P2(x + 1, y + 1); g.moveTo(a, b); g.lineTo(c2, d); } }
      g.stroke();
      if (z >= 4) { g.strokeStyle = 'rgba(60,40,20,.9)'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < N * N; i++) { const d = G.BD[i]; if (!d) continue; const x = i % N, y = (i / N) | 0, sg = G.BS[i] > 0 ? 1 : -1, dx = d === 1 ? sg * .3 : 0, dy = d === 2 ? sg * .3 : 0, [a, b] = P2(x + .5 - dx, y + .5 - dy), [c2, e] = P2(x + .5 + dx, y + .5 + dy); g.moveTo(a, b); g.lineTo(c2, e); } g.stroke(); } }
    const P = (p, r, col) => { if (!p) return; const sx = isoV ? X0 + (p.x - p.y) * z : X0 + p.x * z, sy = isoV ? Y0 + (p.x + p.y) * z / 2 : Y0 + p.y * z; g.fillStyle = col; g.beginPath(); g.arc(sx, sy, r, 0, 7); g.fill(); return [sx, sy]; };
    if (opts.marks !== false) {
      for (const p of G.packs || []) P(p, Math.max(1.2, z * .3), 'rgba(255,90,90,.55)'); for (const c of G.chest || []) P(c, Math.max(2, z * .6), '#ffd860');
      P(G.boss, Math.max(3, z * .9), '#ff5a5a'); P(G.exit, Math.max(3, z * .8), '#ffb040'); P(G.entry, Math.max(3, z * .9), '#58d878'); } }
  function drawPreview() { const [w, h] = sizeCanvas(pv), d = DPR(); pg.setTransform(d, 0, 0, d, 0, 0); pg.clearRect(0, 0, w, h); const G = lastG; if (!G) return;
    if (G.err) { $('stats').textContent = 'ERROR: ' + G.err.message; return; }
    const N = G.N, avH = h - 130, z = iso ? Math.min((w - 20) / (2 * N), avH / N) : Math.min(w - 20, avH) / N, X0 = iso ? w / 2 : (w - N * z) / 2, Y0 = 40 + (avH - (iso ? N * z : N * z)) / 2;
    drawGrid(pg, G, X0, Y0, z, iso);
    if ($('overlay').checked) { const m = md.margin !== undefined ? md.margin : 5, sp = N - 2 * m, S2 = (u, v) => { const tx = m + u * sp, ty = m + v * sp; return iso ? [X0 + (tx - ty) * z, Y0 + (tx + ty) * z / 2] : [X0 + tx * z, Y0 + ty * z]; };
      pg.strokeStyle = 'rgba(255,208,128,.8)'; pg.lineWidth = 1; for (const e of md.edges) { const P = edgePath(e); pg.beginPath(); P.forEach((p, i) => { const [x, y] = S2(p[0], p[1]); i ? pg.lineTo(x, y) : pg.moveTo(x, y); }); pg.stroke(); }
      for (const n of md.nodes) { const [x, y] = S2(n.x, n.y); pg.strokeStyle = ROLECOL[n.role || '']; pg.beginPath(); pg.arc(x, y, 4, 0, 7); pg.stroke(); } }
    const xf = G.xf || {}, walk = G.walkN;
    $('stats').textContent = `${G.shape || '-'}   N ${N}   walkable ${walk}   packs ${(G.packs || []).length}   chests ${G.chest.length}\n` +
      `turn ${Math.round((xf.rot || 0) * 57.3)}°${xf.mir ? ' mirrored' : ''}  squash ${(xf.sq || 1).toFixed(2)}  scale ${(xf.scale || 0).toFixed(1)} t/unit   bridges ${(G.bridges || []).length}   ${G._ms.toFixed(0)} ms` +
      (G.LV ? `\nelevation: top level ${Math.round(G.elevTop / (G.LH || 1))}   stairs dug to keep it connected ${G.elevFix.stairs}   pockets flattened ${G.elevFix.flattened}` : ''); }
  function drawRolls() { const box = $('rolls'); box.innerHTML = ''; const s0 = +$('seed').value || 1;
    for (let k = 0; k < 6; k++) { const s = s0 + k, c = el('canvas', { title: 'seed ' + s, className: k === 0 ? 'on' : '', on: { click: () => { $('seed').value = s; schedulePreview(); } } }); box.append(c);
      setTimeout(() => { const G = build(s); if (G.err) return; const r = c.getBoundingClientRect(), d = DPR(); c.width = r.width * d; c.height = r.height * d; const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
        const N = G.N, z = Math.min(r.width / (2 * N), (r.height - 4) / N); drawGrid(g, G, r.width / 2, 2 + (r.height - 4 - N * z) / 2, z, true, { marks: true }); g.fillStyle = '#8d849c'; g.font = '9px sans-serif'; g.fillText((G.variant || '') + ' #' + s, 3, 10); }, 20 + k * 15); } }

  // full render through LW.World (the actual baked image + props)
  function renderGame() { const theme = $('pTheme').value || md.theme || 'gloamwood', L = layoutOf(+$('seed').value || 1);
    openModal('Render · ' + theme + ' · seed ' + L.seed, el('div', { className: 'note', textContent: 'rendering…' }), []);
    setTimeout(() => { let Z; try { Z = LW.World.load({ id: '_ed' + Date.now(), theme, layout: L }); } catch (err) { $('mBody').textContent = 'Render failed: ' + err.stack; return; }
      const c = LW.mk(Z.W, Z.H), g = c.getContext('2d'); g.drawImage(Z.img, 0, 0);
      for (const p of Z.props.slice().sort((a, b) => a.k - b.k)) { const f = p.S.f[0]; g.drawImage(f, p.px - (p.S.w >> 1), p.py - p.S.h + 1); }
      const lit = LW.mk(Z.W, Z.H), lg = lit.getContext('2d'); lg.drawImage(c, 0, 0); lg.globalCompositeOperation = 'multiply'; lg.fillStyle = Z.theme.ambient || '#888'; lg.fillRect(0, 0, Z.W, Z.H);
      const wrap = el('div', { id: 'rv' }), show = el('canvas'); let cur = c; const put = src => { show.width = src.width; show.height = src.height; show.getContext('2d').drawImage(src, 0, 0); cur = src; }; put(c); wrap.append(show);
      let sc = Math.min(1, (innerWidth * .9) / Z.W) * 1.5, tx = 0, ty = 0, dr = null; const ap = () => { show.style.transform = `translate(${tx}px,${ty}px) scale(${sc})`; }; ap();
      wrap.addEventListener('wheel', e => { e.preventDefault(); const r = wrap.getBoundingClientRect(), X = e.clientX - r.left, Y = e.clientY - r.top, k = Math.exp(-e.deltaY * .0015); tx = X - (X - tx) * k; ty = Y - (Y - ty) * k; sc *= k; ap(); }, { passive: false });
      wrap.addEventListener('pointerdown', e => { dr = [e.clientX - tx, e.clientY - ty]; wrap.setPointerCapture(e.pointerId); }); wrap.addEventListener('pointermove', e => { if (dr) { tx = e.clientX - dr[0]; ty = e.clientY - dr[1]; ap(); } }); wrap.addEventListener('pointerup', () => { dr = null; });
      $('mBody').innerHTML = ''; $('mBody').append(el('div', { className: 'note', textContent: `${Z.shape} · ${Z.N} tiles. Unlit bake (lights + fading happen in game). Wheel zoom, drag pan.` }), wrap);
      $('mBtns').innerHTML = ''; $('mBtns').append(el('button', { textContent: 'Toggle ambient', on: { click: () => put(cur === c ? lit : c) } }), el('button', { textContent: 'Save PNG', on: { click: () => { const a = el('a', { href: cur.toDataURL(), download: (md.id || 'map') + '_' + L.seed + '.png' }); a.click(); } } })); }, 30); }

  // ================================================================================================ shape macros
  function macros() { const P = { n: 6, k: 4, cols: 3, rows: 3, w: 4, kind: 'path', mode: 'replace' }, body = el('div');
    const ctl = el('div', { className: 'btnrow' }, [el('label', {}, ['rooms ', el('input', { type: 'number', value: P.n, on: { change: e => P.n = +e.target.value } })]), el('label', {}, ['k (petals/braids/spokes) ', el('input', { type: 'number', value: P.k, on: { change: e => P.k = +e.target.value } })]),
      el('label', {}, ['grid ', el('input', { type: 'number', value: P.cols, on: { change: e => P.cols = +e.target.value } }), '×', el('input', { type: 'number', value: P.rows, on: { change: e => P.rows = +e.target.value } })]),
      el('label', {}, ['corridor ', selIn(P, 'kind', KINDS), ' w ', el('input', { type: 'number', value: P.w, step: .5, on: { change: e => P.w = +e.target.value } })]), el('label', {}, [selIn(P, 'mode', [['replace', 'replace rooms + corridors'], ['add', 'add to the drawing']])])]);
    const S = (name, desc, fn) => el('button', { style: 'display:block;width:100%;text-align:left;margin:4px 0', on: { click: () => { const r = fn(); if (P.mode === 'replace') { md.nodes = []; md.edges = []; } const pre = P.mode === 'add' ? uid('g', md.nodes.map(n => n.id)) + '_' : '';
      for (const n of r.nodes) md.nodes.push(Object.assign(n, { id: pre + n.id })); for (const e of r.edges) md.edges.push(Object.assign({ kind: P.kind, w: P.w }, e, { a: pre + e.a, b: pre + e.b })); closeModal(); sel = null; commit(); renderSide(); } } }, [el('b', { textContent: name }), el('span', { className: 'note', textContent: '  ' + desc })]);
    const ring = (n, cx, cy, rx, ry, a0 = 0) => Array.from({ length: n }, (_, i) => [cx + Math.cos(a0 + i / n * 6.283) * rx, cy + Math.sin(a0 + i / n * 6.283) * ry]);
    body.append(ctl,
      S('Chain', 'a winding line of rooms, entry to boss', () => { const nodes = [], edges = []; for (let i = 0; i < P.n; i++) { const t = i / (P.n - 1); nodes.push({ id: 'c' + i, x: .1 + .8 * t, y: .5 + Math.sin(t * Math.PI * 2) * .28, r: i === P.n - 1 ? 7 : 4, role: i === 0 ? 'entry' : i === P.n - 1 ? 'boss' : '' }); if (i) edges.push({ a: 'c' + (i - 1), b: 'c' + i }); } return { nodes, edges }; }),
      S('Loop', 'rooms around a ring: two ways to the boss opposite the entry', () => { const R = ring(P.n, .5, .5, .4, .4, Math.PI), nodes = R.map((p, i) => ({ id: 'l' + i, x: p[0], y: p[1], r: i === P.n >> 1 ? 7 : 4, role: i === 0 ? 'entry' : i === P.n >> 1 ? 'boss' : '' })), edges = nodes.map((n, i) => ({ a: n.id, b: nodes[(i + 1) % P.n].id })); return { nodes, edges }; }),
      S('Cloverleaf', 'k loops out of one central glade', () => { const nodes = [{ id: 'hub', x: .5, y: .5, r: 6, shape: 'clearing' }], edges = []; for (let i = 0; i < P.k; i++) { const a = i / P.k * 6.283 - Math.PI / 2, tip = [.5 + Math.cos(a) * .42, .5 + Math.sin(a) * .42], s = .55 / P.k * 3.2;
        nodes.push({ id: 't' + i, x: tip[0], y: tip[1], r: i === 0 ? 4 : i === P.k >> 1 ? 7 : 4, role: i === 0 ? 'entry' : i === P.k >> 1 ? 'boss' : 'chest' });
        edges.push({ a: 'hub', b: 't' + i, pts: [[.5 + Math.cos(a - s) * .3, .5 + Math.sin(a - s) * .3]] }, { a: 't' + i, b: 'hub', pts: [[.5 + Math.cos(a + s) * .3, .5 + Math.sin(a + s) * .3]] }); } return { nodes, edges }; }),
      S('Hub and spokes', 'k dead-end arms off a central room', () => { const nodes = [{ id: 'hub', x: .5, y: .5, r: 6 }], edges = []; for (let i = 0; i < P.k; i++) { const a = i / P.k * 6.283; nodes.push({ id: 's' + i, x: .5 + Math.cos(a) * .4, y: .5 + Math.sin(a) * .4, r: i === 1 ? 7 : 4, role: i === 0 ? 'entry' : i === 1 ? 'boss' : 'chest' }); edges.push({ a: 'hub', b: 's' + i }); } return { nodes, edges }; }),
      S('Criss-cross', 'k twisting paths of rooms that cross each other', () => { const nodes = [], edges = []; for (let b = 0; b < P.k; b++) { const y0 = .1 + .8 * b / Math.max(1, P.k - 1), y1 = .9 - .8 * b / Math.max(1, P.k - 1); let prev = null;
        for (let i = 0; i < P.n; i++) { const t = i / (P.n - 1), id = 'b' + b + '_' + i; nodes.push({ id, x: .08 + .84 * t, y: y0 + (y1 - y0) * t + Math.sin(t * 9 + b * 2) * .07, r: 3.5, role: b === 0 && i === 0 ? 'entry' : b === P.k - 1 && i === P.n - 1 ? 'boss' : '' }); if (prev) edges.push({ a: prev, b: id }); prev = id; } }
        return { nodes, edges }; }),
      S('Grid of rooms', 'rooms on a grid, joined to their neighbours (some links dropped)', () => { const nodes = [], edges = []; for (let y = 0; y < P.rows; y++) for (let x = 0; x < P.cols; x++) { const id = 'g' + x + '_' + y; nodes.push({ id, x: .1 + .8 * x / Math.max(1, P.cols - 1), y: .1 + .8 * y / Math.max(1, P.rows - 1), r: 4.5, role: !x && !y ? 'entry' : x === P.cols - 1 && y === P.rows - 1 ? 'boss' : '' });
        if (x) edges.push({ a: 'g' + (x - 1) + '_' + y, b: id }); if (y && (x === 0 || Math.random() < .55)) edges.push({ a: 'g' + x + '_' + (y - 1), b: id }); } return { nodes, edges }; }));
    openModal('Shape macros', body, []); }

  // ================================================================================================ export / import
  const fmt = (o, ind = '') => { if (Array.isArray(o)) { if (o.every(v => typeof v !== 'object' || v === null || (Array.isArray(v) && v.every(q => typeof q !== 'object')))) return '[' + o.map(v => fmt(v)).join(', ') + ']'; return '[\n' + o.map(v => ind + '  ' + fmt(v, ind + '  ')).join(',\n') + '\n' + ind + ']'; }
    if (o && typeof o === 'object') { const ks = Object.keys(o).filter(k => o[k] !== undefined); const flat = ks.every(k => typeof o[k] !== 'object' || (Array.isArray(o[k]) && o[k].every(q => typeof q !== 'object' || (Array.isArray(q) && q.every(r => typeof r !== 'object'))))); const inner = ks.map(k => (/^[a-z_$][\w$]*$/i.test(k) ? k : JSON.stringify(k)) + ': ' + fmt(o[k], ind + '  '));
      return flat && inner.join(', ').length < 150 ? '{ ' + inner.join(', ') + ' }' : '{\n' + inner.map(s => ind + '  ' + s).join(',\n') + '\n' + ind + '}'; }
    return typeof o === 'number' ? String(Math.round(o * 1000) / 1000) : JSON.stringify(o); };
  function exportMd() { const m = inlineMd(); for (const e of m.edges) if (e.beads && !Object.keys(e.beads).length) delete e.beads; if (m.scatter && !Object.keys(m.scatter).length) delete m.scatter;
    const js = `  // ${m.name || m.id} — made in tools/terrain_editor.html\n  M.${m.id} = ${fmt(m, '  ')};\n`, zone = `layout: { type: '${m.type}', mapdef: '${m.id}', chests: 3 },${m.theme ? `   // theme: '${m.theme}'` : ''}`;
    const ta = el('textarea', { rows: 26, value: js }), body = el('div', {}, [el('div', { className: 'note', innerHTML: 'Paste into <b>js/data/mapdefs.js</b> (inside the function, next to the other <span class="kbd">M.xxx = …</span> templates). Custom structures / tilesets it uses are embedded. Then hook a zone up with:' }),
      el('textarea', { rows: 2, value: zone }), el('div', { className: 'note', textContent: 'Template:' }), ta]);
    openModal('Export · ' + m.id, body, [el('button', { textContent: 'Copy', on: { click: () => { ta.select(); navigator.clipboard ? navigator.clipboard.writeText(js) : document.execCommand('copy'); } } }), el('button', { textContent: 'Download .js', on: { click: () => { const a = el('a', { href: URL.createObjectURL(new Blob(['LW.MAPDEFS = LW.MAPDEFS || {};\n(function () { const M = LW.MAPDEFS;\n' + js + '})();\n'], { type: 'text/javascript' })), download: 'mapdef_' + m.id + '.js' }); a.click(); } } }), el('button', { textContent: 'Copy JSON', on: { click: () => navigator.clipboard && navigator.clipboard.writeText(JSON.stringify(m, null, 1)) } })]); }
  function importMd() { const ta = el('textarea', { rows: 22, placeholder: 'Paste a mapdef: JSON, or the  M.id = { ... };  line from an export / mapdefs.js' });
    openModal('Import', el('div', {}, [ta]), [el('button', { textContent: 'Import', on: { click: () => { let t = ta.value.trim().replace(/^\s*\/\/.*$/gm, '').trim(), o = null; try { o = JSON.parse(t); } catch (e) { try { o = Function('"use strict"; return (' + t.replace(/^[\w.$\[\]'"]+\s*=\s*/, '').replace(/;\s*$/, '') + ')')(); } catch (e2) { alert('Could not read that: ' + e2.message); return; } }
      if (!o || typeof o !== 'object') return; o = normalize(o); let id = (o.id || 'imported').replace(/\W/g, '_'); if (store.docs[id] || LW.MAPDEFS[id]) id = uid(id + '_', docIds()); o.id = id; store.docs[id] = o; persist(); closeModal(); openDoc(id); } } })]); }

  // ================================================================================================ modal
  function openModal(title, body, btns) { $('mTitle').textContent = title; $('mBody').innerHTML = ''; $('mBody').append(body); $('mBtns').innerHTML = ''; for (const b of btns) $('mBtns').append(b); $('modal').classList.add('on'); }
  function closeModal() { $('modal').classList.remove('on'); }
  $('mClose').onclick = closeModal; $('modal').addEventListener('pointerdown', e => { if (e.target === $('modal')) closeModal(); });

  // ================================================================================================ top bar
  function refreshDocSel() { const s = $('docSel'); s.innerHTML = ''; for (const id of docIds()) s.append(el('option', { value: id, textContent: id + (store.docs[id] ? (LW.MAPDEFS[id] ? ' (edited)' : ' (yours)') : '') })); s.value = curId; $('bRevert').disabled = !(store.docs[curId] && LW.MAPDEFS[curId]); }
  function refreshVariantSels() { for (const [id, first] of [['vView', 'all variants'], ['pVar', 'random variant']]) { const s = $(id), cur = s.value; s.innerHTML = ''; s.append(el('option', { value: '', textContent: first })); for (const v of md.variants) s.append(el('option', { value: v.id, textContent: v.id + (v.name ? ' — ' + v.name : '') })); s.value = md.variants.some(v => v.id === cur) ? cur : ''; } }
  function refreshAll() { refreshVariantSels(); $('pTheme').value = md.theme || 'gloamwood'; renderSide(); drawEdit(); schedulePreview(); }
  $('docSel').onchange = e => openDoc(e.target.value);
  $('bNew').onclick = () => { const id = prompt('Template id (letters, digits, _):', uid('my_map_', docIds())); if (!id) return; const k = id.replace(/\W/g, '_'); store.docs[k] = newDoc(k); persist(); openDoc(k); };
  $('bDup').onclick = () => { const id = uid(curId + '_', docIds()), m = clone(md); m.id = id; m.name = (m.name || '') + ' copy'; store.docs[id] = m; persist(); openDoc(id); };
  $('bRevert').onclick = () => { if (!LW.MAPDEFS[curId] || !confirm('Discard your edits to ' + curId + ' and reload it from js/data/mapdefs.js?')) return; delete store.docs[curId]; persist(); openDoc(curId); };
  $('bDel').onclick = () => { if (!store.docs[curId]) { alert(curId + ' lives in js/data/mapdefs.js; remove it there.'); return; } if (!confirm('Delete ' + curId + ' from this browser?')) return; delete store.docs[curId]; persist(); openDoc(docIds()[0]); };
  $('bUndo').onclick = () => undo(-1); $('bRedo').onclick = () => undo(1); $('bExport').onclick = exportMd; $('bImport').onclick = importMd;
  $('bIso').onclick = () => { iso = !iso; $('bIso').classList.toggle('on', iso); $('bIso').textContent = iso ? 'Iso' : 'Top-down'; fitView(); drawPreview(); };
  $('bFit').onclick = fitView; $('bGen').onclick = macros; $('vView').onchange = () => drawEdit();
  $('seed').onchange = () => schedulePreview(); $('bReroll').onclick = () => { $('seed').value = 1 + (Math.random() * 99999 | 0); schedulePreview(); };
  $('pVar').onchange = $('noXf').onchange = () => schedulePreview(); $('overlay').onchange = () => { if ($('overlay').checked) $('noXf').checked = true; schedulePreview(); };
  for (const t of THEMES) $('pTheme').append(el('option', { value: t, textContent: t })); $('bRender').onclick = renderGame;
  for (const b of document.querySelectorAll('.tabs button')) b.onclick = () => { for (const q of document.querySelectorAll('.tabs button')) q.classList.toggle('on', q === b); for (const p of document.querySelectorAll('.page')) p.classList.toggle('on', p.id === b.dataset.page); if (b.dataset.page === 'pMap') { fitView(); schedulePreview(); } if (b.dataset.page === 'pTiles') renderTiles(); if (b.dataset.page === 'pStruct') renderStructs(); };
  addEventListener('resize', () => { drawEdit(); drawPreview(); });

  // ================================================================================================ painter (shared by tiles + structures)
  const PAL = [['#', 'wall', '#3a3448'], ['%', 'broken wall', '#7a5a58'], ['+', 'solid wall', '#23202c'], ['.', 'floor', '#6e5c44'], ['d', 'door (always open)', '#b89060'], ['_', 'path / rug', '#a88450'], [',', 'yard (zone floor)', '#4e5a3c'], ['=', 'low (tomb, bench)', '#90683e'], ['o', 'post / pillar', '#9a9aa8'], ['~', 'water', '#2a5a90'], [' ', 'leave as is', '#000000']];
  const PC = {}; for (const [c, , col] of PAL) PC[c] = col; let paintCh = '.';
  const palette = after => { const box = el('div', { className: 'pal' }); for (const [c, nm, col] of PAL) box.append(el('button', { className: c === paintCh ? 'on' : '', on: { click: () => { paintCh = c; after(); } } }, [el('i', { style: 'background:' + col }), el('b', { textContent: c === ' ' ? '␣' : c }), ' ' + nm])); return box; };
  const drawRows = (c, rows, px, opts = {}) => { const h = rows.length, w = rows[0].length; c.width = w * px + (opts.pad || 0) * 2; c.height = h * px + (opts.pad || 0) * 2; const g = c.getContext('2d'), o = opts.pad || 0; g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const ch = rows[y][x]; g.fillStyle = PC[ch] || '#f0f'; g.fillRect(o + x * px, o + y * px, px - (px > 6 ? 1 : 0), px - (px > 6 ? 1 : 0)); if (px > 14 && ch !== '.' && ch !== '#') { g.fillStyle = 'rgba(255,255,255,.55)'; g.font = (px * .55 | 0) + 'px monospace'; g.textAlign = 'center'; g.fillText(ch, o + x * px + px / 2, o + y * px + px * .7); } }
    if (opts.sockets) { const s = T.sockets(rows); g.fillStyle = '#7fd88a'; for (let k = 0; k < w; k++) { if (s.N[k] === '1') g.fillRect(o + k * px, 0, px, o - 1); if (s.S[k] === '1') g.fillRect(o + k * px, o + h * px + 1, px, o - 1); } for (let k = 0; k < h; k++) { if (s.W[k] === '1') g.fillRect(0, o + k * px, o - 1, px); if (s.E[k] === '1') g.fillRect(o + w * px + 1, o + k * px, o - 1, px); } } };
  const paintable = (c, getRows, setRows, px, pad = 0) => { let down = false, start = null, base = null;
    const at = e => { const r = c.getBoundingClientRect(), sx = c.width / r.width, x = Math.floor(((e.clientX - r.left) * sx - pad) / px), y = Math.floor(((e.clientY - r.top) * sx - pad) / px); return [x, y]; };
    const put = (rows, x, y) => { if (y < 0 || y >= rows.length || x < 0 || x >= rows[0].length) return rows; const r = rows.slice(); r[y] = r[y].slice(0, x) + paintCh + r[y].slice(x + 1); return r; };
    c.onpointerdown = e => { down = true; c.setPointerCapture(e.pointerId); start = at(e); base = getRows().slice(); setRows(put(base, ...start), true); };
    c.onpointermove = e => { if (!down) return; const [x, y] = at(e); if (e.shiftKey) { let r = base.slice(); for (let yy = Math.min(y, start[1]); yy <= Math.max(y, start[1]); yy++) for (let xx = Math.min(x, start[0]); xx <= Math.max(x, start[0]); xx++) r = put(r, xx, yy); setRows(r, true); } else setRows(put(getRows(), x, y), true); };
    c.onpointerup = () => { if (down) { down = false; setRows(getRows(), false); } }; };

  // ================================================================================================ TILES page
  let tsId = 'crypt', tileIx = 0;
  const editableSet = id => { if (!store.tilesets[id]) { const b = LW.TILESETS[id]; const mat = b.tiles && b.tiles.length ? clone(b) : Object.assign({ name: b.name, C: b.C }, clone(T.autoTiles(b.auto || { C: b.C }))); store.tilesets[id] = mat; persist(); } return store.tilesets[id]; };
  const setOf = id => { const s = store.tilesets[id] || LW.TILESETS[id]; if (!s) return null; return s.tiles && s.tiles.length ? s : Object.assign({}, s, T.autoTiles(s.auto || { C: s.C })); };
  const MASKN = m => ['N', 'E', 'S', 'W'].filter((_, d) => m & (1 << d)).join('+') || 'none';
  for (const st of ['hall', 'chamber', 'crypt', 'pillars']) $('amStyles').append(el('label', {}, [el('input', { type: 'checkbox', checked: st !== 'pillars' || true, value: st }), st]));
  function renderTiles() { const L = $('tList'); L.innerHTML = ''; const ids = [...new Set(Object.keys(LW.TILESETS).concat(Object.keys(store.tilesets)))];
    if (!ids.includes(tsId)) tsId = ids[0];
    for (const id of ids) { const s = store.tilesets[id] || LW.TILESETS[id]; L.append(el('div', { className: 'it' + (id === tsId ? ' on' : ''), on: { click: () => { tsId = id; tileIx = 0; renderTiles(); } } }, [el('span', { textContent: id }), el('small', { textContent: (store.tilesets[id] ? (LW.TILESETS[id] ? 'edited' : 'yours') : (s.auto ? 'auto' : 'file')) + ' · C' + (s.C || (s.auto && s.auto.C)) })])); }
    const S = setOf(tsId); if (!S) return; $('amC').value = S.C;
    const box = $('tThumbs'); box.innerHTML = ''; S.tiles.forEach((t, i) => { const c = el('canvas', { className: i === tileIx ? 'on' : '', title: t.id + ' · w ' + (t.w === undefined ? 1 : t.w), on: { click: () => { tileIx = i; renderTiles(); } } }); drawRows(c, t.rows, 5); box.append(c); });
    const E = T.expandSet(Object.assign({}, S, { _exp: null, tiles: S.tiles })), have = new Set(E.map(t => t.mask)), miss = []; for (let m = 1; m < 16; m++) if (!have.has(m)) miss.push(MASKN(m));
    $('tInfo').textContent = `${S.tiles.length} tiles · ${E.length} with rotations/mirrors` + (miss.length ? ` · NO TILE FOR: ${miss.join(', ')} (those cells get a plain fallback room)` : ' · every passage combination covered');
    const P = $('tPaint'); P.innerHTML = ''; const t = S.tiles[tileIx]; if (!t) return; const editable = !!store.tilesets[tsId];
    P.append(el('h2', { textContent: 'Tile ' + t.id, style: 'font-size:12px;color:var(--accent)' }));
    if (!editable) P.append(el('div', { className: 'note', textContent: 'This set comes from js/data/mapdefs.js' + (LW.TILESETS[tsId] && LW.TILESETS[tsId].auto ? ' (auto-generated)' : '') + '. Painting makes an editable copy with the same id, used by your templates and embedded in their export.' }));
    const cv2 = el('canvas', { className: 'grid' }), px = Math.floor(300 / S.C), pad = 8; const redraw = () => { drawRows(cv2, t.rows, px, { pad, sockets: true }); const s = T.sockets(t.rows); sk.textContent = `sockets  N ${s.N}  E ${s.E}  S ${s.S}  W ${s.W}`; };
    const sk = el('div', { className: 'note', style: 'font-family:monospace' });
    paintable(cv2, () => (setOf(tsId).tiles[tileIx] || t).rows, (rows, live) => { const ES = editableSet(tsId); ES.tiles[tileIx].rows = rows; t.rows = rows; delete ES._exp; redraw(); if (!live) { persist(); renderTiles(); schedulePreview(); } }, px, pad);
    P.append(cv2, sk, palette(() => renderTiles()));
    const meta = el('div'); const ES0 = () => editableSet(tsId).tiles[tileIx];
    meta.append(row('id', el('input', { type: 'text', value: t.id, on: { change: e => { ES0().id = e.target.value; persist(); renderTiles(); } } })), row('weight', el('input', { type: 'number', step: .1, value: t.w === undefined ? 1 : t.w, on: { change: e => { ES0().w = +e.target.value; persist(); } } })),
      row('orientations', el('label', { className: 'tag' }, [el('input', { type: 'checkbox', checked: t.rot !== false, on: { change: e => { ES0().rot = e.target.checked; delete editableSet(tsId)._exp; persist(); renderTiles(); } } }), ' rotate']), el('label', { className: 'tag' }, [el('input', { type: 'checkbox', checked: t.mirror !== false, on: { change: e => { ES0().mirror = e.target.checked; delete editableSet(tsId)._exp; persist(); renderTiles(); } } }), ' mirror'])));
    P.append(meta, el('div', { className: 'note', textContent: 'Tiles connect where their touching borders are identical (green = open). Draw a few and tick rotate / mirror: the game derives every orientation and pieces them together.' })); redraw(); }
  $('tNew').onclick = () => { const id = prompt('New tileset id:', uid('tiles_', Object.keys(allSets()))); if (!id) return; const C = Math.max(5, +prompt('Cell size C (odd, 5-11):', '7') | 1), blank = [], wall = '#'.repeat(C);
    for (let y = 0; y < C; y++) blank.push(y === 0 || y === C - 1 ? wall : '#' + '.'.repeat(C - 2) + '#'); const cross = blank.map((r, y) => y === (C >> 1) ? '.'.repeat(C) : r.slice(0, C >> 1) + '.' + r.slice((C >> 1) + 1));
    store.tilesets[id.replace(/\W/g, '_')] = { name: id, C, tiles: [{ id: 'cross', rows: cross, w: 1 }] }; persist(); tsId = id.replace(/\W/g, '_'); tileIx = 0; renderTiles(); };
  $('tDup').onclick = () => { const S = setOf(tsId), id = uid(tsId + '_', Object.keys(allSets())); store.tilesets[id] = { name: (S.name || tsId) + ' copy', C: S.C, tiles: clone(S.tiles) }; persist(); tsId = id; renderTiles(); };
  $('tDel').onclick = () => { if (!store.tilesets[tsId]) return alert('Built-in set: nothing to delete.'); if (!confirm('Delete ' + tsId + (LW.TILESETS[tsId] ? ' edits (back to the built-in)' : '') + '?')) return; delete store.tilesets[tsId]; persist(); renderTiles(); };
  $('tAdd').onclick = () => { const ES = editableSet(tsId), C = ES.C, rows = []; for (let y = 0; y < C; y++) rows.push(y === 0 || y === C - 1 ? '#'.repeat(C) : '#' + '.'.repeat(C - 2) + '#'); ES.tiles.push({ id: 'tile' + ES.tiles.length, rows, w: 1 }); delete ES._exp; tileIx = ES.tiles.length - 1; persist(); renderTiles(); };
  $('tDupTile').onclick = () => { const ES = editableSet(tsId), t = clone(ES.tiles[tileIx]); t.id += '_b'; ES.tiles.splice(tileIx + 1, 0, t); delete ES._exp; tileIx++; persist(); renderTiles(); };
  $('tDelTile').onclick = () => { const ES = editableSet(tsId); if (ES.tiles.length < 2) return; ES.tiles.splice(tileIx, 1); delete ES._exp; tileIx = Math.max(0, tileIx - 1); persist(); renderTiles(); };
  $('amGo').onclick = () => { const styles = [...$('amStyles').querySelectorAll('input:checked')].map(i => i.value), C = Math.max(5, +$('amC').value | 1), gen = T.autoTiles({ C, wide: +$('amW').value, styles });
    const ES = editableSet(tsId); if (ES.C !== C && ES.tiles.length && !confirm('Cell size differs from this set (C' + ES.C + '). Replace all its tiles?')) return; if (ES.C !== C) ES.tiles = []; ES.C = C;
    const keep = ES.tiles.filter(t => !/^(hall|chamber|crypt|pillars)_\d{4}$/.test(t.id)); ES.tiles = keep.concat(gen.tiles); delete ES._exp; persist(); renderTiles(); };
  $('taGo').onclick = () => { const S = setOf(tsId), cols = +$('taC').value, rows = +$('taR').value, R = T.assemble(Object.assign({}, S, { _exp: null }), cols, rows, new Uint8Array(cols * rows).fill(1), LW.RNG(Math.random() * 1e9 | 0), { braid: +$('taB').value, choke: +$('taK').value });
    const C = S.C, grid = []; for (let y = 0; y < rows * C; y++) grid.push(' '.repeat(cols * C).split(''));
    for (const [x, y] of R.cells) { const t = R.out[y * cols + x]; if (!t) continue; t.rows.forEach((r, yy) => { for (let xx = 0; xx < C; xx++) grid[y * C + yy][x * C + xx] = r[xx]; }); }
    drawRows($('taCv'), grid.map(r => r.join('')), Math.max(3, Math.floor(820 / (cols * C)))); $('taInfo').textContent = R.fixes.length ? R.fixes.length + ' cells had no exact match (the game carves those passages through)' : 'all passages matched exactly'; };

  // ================================================================================================ STRUCTURES page
  let stId = 'cabin_ruin';
  const editableSt = id => { if (!store.structs[id]) { store.structs[id] = clone(LW.STRUCTS[id]); persist(); } return store.structs[id]; };
  function renderStructs() { const L = $('sList'); L.innerHTML = ''; const all = allStructs(), ids = Object.keys(all); if (!all[stId]) stId = ids[0];
    for (const id of ids) L.append(el('div', { className: 'it' + (id === stId ? ' on' : ''), on: { click: () => { stId = id; renderStructs(); } } }, [el('span', { textContent: id }), el('small', { textContent: (store.structs[id] ? (LW.STRUCTS[id] ? 'edited' : 'yours') : 'file') + ' · ' + all[id].rows[0].length + '×' + all[id].rows.length })]));
    const S = all[stId], c = $('sCv'), px = Math.max(10, Math.min(30, Math.floor(560 / Math.max(S.rows[0].length, S.rows.length)))); const redraw = () => drawRows(c, allStructs()[stId].rows, px);
    paintable(c, () => allStructs()[stId].rows, (rows, live) => { editableSt(stId).rows = rows; redraw(); if (!live) { persist(); rolls(); schedulePreview(); } }, px); redraw();
    const rolls = () => { const box = $('sRolls'); box.innerHTML = ''; const S2 = allStructs()[stId]; for (let k = 0; k < 6; k++) { const rng = LW.RNG(k * 977 + 5), ru = Array.isArray(S2.ruin) ? S2.ruin[1] : (S2.ruin || 0), rows = S2.rows.map(r => r.split('').map(ch => { if (ch !== '#' || !ru) return ch; const q = rng(); return q < ru * .3 ? '.' : q < ru * .5 ? '=' : q < ru ? '%' : '#'; }).join('')); const cc = el('canvas'); drawRows(cc, rows, 8); box.append(cc); } }; rolls();
    const P = $('sPaint'); P.innerHTML = ''; P.append(el('h2', { textContent: S.name || stId, style: 'font-size:12px;color:var(--accent)' }));
    if (!store.structs[stId]) P.append(el('div', { className: 'note', textContent: 'From js/data/mapdefs.js. Edits make a copy with the same id (used by your templates, embedded in their export).' }));
    P.append(palette(() => renderStructs()));
    const E = () => editableSt(stId), resize = (dw, dh, left, top) => { const s = E(); let r = s.rows.slice(); if (dh > 0) { const blank = ' '.repeat(r[0].length); if (top) r.unshift(blank); else r.push(blank); } if (dh < 0 && r.length > 2) { if (top) r.shift(); else r.pop(); }
      if (dw > 0) r = r.map(x => left ? ' ' + x : x + ' '); if (dw < 0 && r[0].length > 2) r = r.map(x => left ? x.slice(1) : x.slice(0, -1)); s.rows = r; persist(); renderStructs(); };
    P.append(el('div', { className: 'btnrow' }, [el('span', { className: 'note', textContent: 'size:' }), el('button', { textContent: '+col', on: { click: () => resize(1, 0) } }), el('button', { textContent: '−col', on: { click: () => resize(-1, 0) } }), el('button', { textContent: '+row', on: { click: () => resize(0, 1) } }), el('button', { textContent: '−row', on: { click: () => resize(0, -1) } }), el('button', { textContent: '+col left', on: { click: () => resize(1, 0, true) } }), el('button', { textContent: '+row top', on: { click: () => resize(0, 1, false, true) } })]));
    const set = (k, v) => { const s = E(); if (v === '' || v === undefined) delete s[k]; else s[k] = v; persist(); renderStructs(); schedulePreview(); };
    P.append(row('name', el('input', { type: 'text', value: S.name || '', on: { change: e => set('name', e.target.value) } })), row('skin', (() => { const s = el('select', { on: { change: e => set('skin', e.target.value) } }); s.append(el('option', { value: '', textContent: '(zone theme)' })); for (const t of THEMES) s.append(el('option', { value: t, textContent: t })); s.value = S.skin || ''; return s; })()),
      row('ruin', el('input', { type: 'number', step: .05, value: S.ruin === undefined ? '' : fmtRange(S.ruin), placeholder: '0..1', on: { change: e => set('ruin', e.target.value === '' ? undefined : +e.target.value) } })),
      row('tall walls', el('label', { className: 'tag' }, [el('input', { type: 'checkbox', checked: S.tall !== false, on: { change: e => set('tall', e.target.checked ? undefined : false) } }), ' full height (fades when in front of you)'])));
    P.append(el('div', { className: 'note', innerHTML: 'Put a ring of <b>,</b> (yard) round the outside so it is always reachable. <b>ruin</b> decays that share of <b>#</b> walls into holes, rubble and broken stubs, differently every visit.' })); }
  $('sNew').onclick = () => { const id = prompt('Structure id:', uid('struct_', Object.keys(allStructs()))); if (!id) return; const k = id.replace(/\W/g, '_'); store.structs[k] = { name: id, rows: [',,,,,,,,,', ',###d###,', ',#.....#,', ',#.....#,', ',#.....#,', ',#######,', ',,,,,,,,,'] }; persist(); stId = k; renderStructs(); };
  $('sDup').onclick = () => { const id = uid(stId + '_', Object.keys(allStructs())); store.structs[id] = clone(allStructs()[stId]); store.structs[id].name = (store.structs[id].name || stId) + ' copy'; persist(); stId = id; renderStructs(); };
  $('sDel').onclick = () => { if (!store.structs[stId]) return alert('Built-in structure: nothing to delete.'); if (!confirm('Delete ' + stId + (LW.STRUCTS[stId] ? ' edits (back to the built-in)' : '') + '?')) return; delete store.structs[stId]; persist(); renderStructs(); };

  // ================================================================================================ boot
  setTool('select');
  openDoc(store.cur && (store.docs[store.cur] || LW.MAPDEFS[store.cur]) ? store.cur : 'cloverleaf');
  requestAnimationFrame(fitView);
  window.TE = { get md() { return md; }, build, openDoc, store };   // console access
})();
