'use strict';
// ============================================================ Grimoire (skill bar + auto-cast), Constellations (passive tree), map / travel.
(function () {
  const UI = LW.UI, W = LW.W, VH = LW.VH, U = LW.UIC, M = LW.mouse, S = LW.SKILLS;
  const G = () => LW.G, P = () => LW.G.p;

  // ---------------------------------------------------------- grimoire
  // the grid: one labelled row per group - the primaries, then the mana skills by element (fire, cold, lightning, shadow), then rifts and
  // curses side by side on the last row. Inside a row: by element, then by unlock level.
  const ELEM = { fire: 0, cold: 1, light: 2, shadow: 3 };
  const ROWS = [[['primary', sk => sk.primary]], [['fire', sk => !sk.primary && sk.elem === 'fire']], [['cold', sk => !sk.primary && sk.elem === 'cold']],
    [['light', sk => !sk.primary && sk.elem === 'light']], [['shadow', sk => !sk.primary && sk.elem === 'shadow']], [['rift', sk => sk.kind === 'rift'], ['curse', sk => sk.kind === 'curse']]];
  const LATE = { rift: 1, curse: 1 };   // their own row, not their element's
  let grid = null;
  const menuGrid = () => grid || (grid = ROWS.map(row => row.map(([k, f]) => ({ k, ids: LW.SKILL_ORDER.filter(id => f(S[id]) && (k === 'rift' || k === 'curse' || !LATE[S[id].kind]))
    .sort((a, b) => (ELEM[S[a].elem] ?? 9) - (ELEM[S[b].elem] ?? 9) || S[a].unlock - S[b].unlock) }))));
  const ROWC = { primary: '#f0d060', rift: '#c8a0f0', curse: '#c87090' };
  UI.register('skills', {
    open() { this.sel = null; this.rebind = null; this.msg = ''; },
    update() { if (this.rebind != null) { this.capture(); return; } if (LW.pressed.Escape) UI.close(); },
    // waiting for a key / mouse button for slot this.rebind; the input is swallowed so it doesn't also click the UI
    capture() { const M = LW.mouse, Sk = LW.Skills; let code = null;
      if (LW.pressed.Escape) { delete LW.pressed.Escape; this.rebind = null; return; }
      for (let b = 0; b < 5; b++) if (M.click[b]) { code = 'Mouse' + b; M.click[b] = false; }
      if (!code) code = Object.keys(LW.pressed).find(k => LW.pressed[k]); if (!code) return; delete LW.pressed[code];
      if (Sk.RESERVED.includes(code)) { this.msg = LW.t('ui.skills.reserved', { key: Sk.keyName(code) }); LW.snd('deny'); return; }
      const b = LW.opts.binds = [0, 1, 2, 3, 4, 5].map(Sk.bind), j = b.indexOf(code); if (j >= 0) b[j] = b[this.rebind];   // already used by another slot: swap
      b[this.rebind] = code; this.rebind = null; this.msg = ''; LW.Game.saveOpts(); LW.snd('equip'); },
    assign(slot) { const p = P(), id = this.sel; if (!id) return; const sk = S[id];
      const old = p.bar.indexOf(id); if (old >= 0 && old !== slot) p.bar[old] = p.bar[slot] || null; p.bar[slot] = id; this.msg = ''; LW.snd('equip'); },   // any skill in any slot; moving one swaps
    draw(ctx) { const p = P(), x0 = 20, y0 = 10; UI.dim(ctx); LW.panel(ctx, x0, y0, 440, 250, LW.t('ui.skills.title')); let hover = null;
      LW.tx(ctx, LW.t('ui.skills.assign'), x0 + 12, y0 + 10, U.dim);
      // the rows: a coloured label, then the skills (rifts and curses share the last row)
      const cell = (id, x, y) => { const sk = S[id],
 known = sk.unlock <= p.lvl, hv = UI.hov(x, y, 22, 22);
        UI.slot(ctx, x, y, 22, this.sel === id, hv); if (!known) ctx.globalAlpha = .3; UI.icon(ctx, sk.icon, x + 3, y + 3); ctx.globalAlpha = 1;
        if (!known) LW.tx(ctx, String(sk.unlock), x + 11, y + 8, U.red, 1, 1); if (p.bar.includes(id)) LW.R(x + 2, y + 19, 18, 1, U.goldHi);
        if (sk.primary) LW.R(x + 1, y + 1, 2, 2, U.gold);
        if (LW.opts.autoCast[id]) LW.R(x + 18, y + 2, 2, 2, '#80f060');
        if (hv) { hover = id; if (M.click[0] && known) { this.sel = id; LW.snd('ui'); } if (M.click[2] && known) { LW.opts.autoCast[id] = !LW.opts.autoCast[id]; LW.Game.saveOpts(); LW.snd('ui'); } } };
      menuGrid().forEach((row, r) => { const y = y0 + 20 + r * 23; let x = x0 + 10;
        for (const g of row) { const col = ROWC[g.k] || U.elem[g.k] || U.text; LW.tx(ctx, LW.t('ui.skills.row.' + g.k), x, y + 8, col); x += 30;
          g.ids.forEach((id, i) => cell(id, x + i * 24, y)); x += g.ids.length * 24 + 8; } });
      // bar
      const by = y0 + 174; LW.tx(ctx, LW.t('ui.skills.bar'), x0 + 12, by - 9, U.dim);
      for (let i = 0; i < 6; i++) { const x = x0 + 12 + i * 34, id = p.bar[i], hv = UI.hov(x, by, 28, 28); UI.slot(ctx, x, by, 28, false, hv); if (id) UI.icon(ctx, S[id].icon, x + 6, by + 6);
        const kh = UI.hov(x, by + 29, 28, 8), rb = this.rebind === i; if (rb || kh) { LW.R(x, by + 29, 28, 8, rb ? '#3a5040' : U.bg3); LW.frame(ctx, x, by + 29, 28, 8, rb ? U.green : U.gold); }
        LW.tx(ctx, rb ? '...' : LW.Skills.slotKey(i), x + 14, by + 31, rb ? U.green : kh ? U.goldHi : U.dim, 1, 1); if (kh && M.click[0] && this.rebind == null) { this.rebind = i; this.msg = ''; LW.snd('ui'); }
        const auto = i === 0 ? LW.opts.autoFire : id && LW.opts.autoCast[id]; if (id) LW.tx(ctx, auto ? LW.t('ui.hud.auto') : '', x + 14, by + 38, '#80f060', 1, 1);
        if (hv) { if (id) hover = id; if (M.click[0]) { if (this.sel) this.assign(i); } if (M.click[2]) { if (i === 0) LW.opts.autoFire = !LW.opts.autoFire; else if (id) LW.opts.autoCast[id] = !LW.opts.autoCast[id]; LW.Game.saveOpts(); LW.snd('ui'); } } }
      if (this.sel) { const on = LW.opts.autoCast[this.sel]; if (UI.btn(ctx, x0 + 12, by + 48, 120, 16, LW.t(on ? 'ui.skills.autoOn' : 'ui.skills.autoOff'))) { LW.opts.autoCast[this.sel] = !on; LW.Game.saveOpts(); } }
      
      if (UI.btn(ctx, x0 + 140, by + 48, 70, 16, LW.t('ui.skills.resetKeys'))) { LW.opts.binds = null; this.rebind = null; LW.Game.saveOpts(); LW.snd('ui'); }
      if (this.rebind != null) LW.tx(ctx, LW.t('ui.skills.press'), x0 + 12, by + 67, U.green); else if (this.msg) LW.tx(ctx, this.msg, x0 + 12, by + 67, U.red);
      LW.wrap(LW.t('ui.skills.help'), 42).forEach((s, i) => LW.tx(ctx, s, x0 + 232, y0 + 206 + i * 7, '#6a5e78'));
      // detail
      const id = hover || this.sel; if (id) { const L = LW.Skills.desc(id); L.forEach((l, i) => LW.tx(ctx, l.t, x0 + 232, y0 + 22 + i * 8, l.c)); }
      if (UI.btn(ctx, x0 + 410, y0 + 232, 24, 14, 'X')) UI.close(); }
  });

  // ---------------------------------------------------------- constellations
  const WINGC = { fire: '#ff8a40', light: '#f8ec70', cold: '#8fd8f8', hearth: '#e05050', shadow: '#b88ae8', lantern: '#7fe0d0', hub: '#c8a868' };
  const R = { start: 5, small: 3, notable: 5, keystone: 7 };
  // ---- node mini-art: every stat family has one 5x5 glyph + colour, so life always reads as life, mana as mana (allocated or not)
  const ICON = {
    heart: '.#.#.##########.###...#..', drop: '..#...###.##########.###.', plus: '..#....#..#####..#....#..', flask: '.###...#...###.#####.###.',
    flame: '..#...##...###.#####.###.', bolt: '...#...#...###...#...#...', flake: '#.#.#.###.##.##.###.#.#.#', shield: '###############.###...#..',
    ward: '.###.#######.#######.###.', prism: '..#...#.#..#.#.#...######', eye: '......###.##.##.###......', drip: '#...#.#.#...#.........#..',
    area: '.###.#...##.#.##...#.###.', arrow: '..#.....#.#####...#...#..', crit: '..#....#..##.##..#....#..', hour: '#####.###...#...###.#####',
    cast: '#.#...#.#...#.#.#.#.#.#..', blade: '..#...###.#.#.#..#....#..', spark: '..#...#.#.#...#.#.#...#..', wisp: '.###.#.#.###########.#.#.',
    coin: '.###.#...#######...#.###.', dot: '.......#...###...#.......',
    cap: '.###.#####.....#.#...###.', hex: '#...#.#.#...#...#.#.#...#', twin: '##.##.#.#..#.#.#.#.##.##', ring: '.###.#...##...##...#.###.' };
  const FAM = { incLife: ['heart', '#e05050'], moreLife: ['heart', '#e05050'], lifeRegenPct: ['plus', '#ff7a70'], incHealing: ['plus', '#ff7a70'],
    leech: ['drop', '#b02838'], lifeOnKill: ['drop', '#b02838'], flaskHeal: ['flask', '#ff6a5a'], incMana: ['drop', '#5a9af0'], incManaRegen: ['drop', '#5a9af0'],
    lessCost: ['coin', '#7fb8f0'], cdr: ['coin', '#7fb8f0'], incArmour: ['shield', '#b8b0a8'], ward: ['ward', '#7fe0d0'], incWard: ['ward', '#7fe0d0'],
    resAll: ['prism', '#d8c0f0'], resFire: ['prism', '#d8c0f0'], resCold: ['prism', '#d8c0f0'], resLight: ['prism', '#d8c0f0'], resShadow: ['prism', '#d8c0f0'],
    incFire: ['flame', '#ff8a40'], igniteChance: ['flame', '#ff8a40'], moreFire: ['flame', '#ff8a40'], incLight: ['bolt', '#f8ec70'], incCold: ['flake', '#8fd8f8'], chillEffect: ['flake', '#8fd8f8'],
    incShadow: ['eye', '#b88ae8'], incDot: ['drip', '#9ad060'], incArea: ['area', '#ffb060'], area: ['area', '#ffb060'], incProj: ['arrow', '#d8d0c0'], projSpeed: ['arrow', '#d8d0c0'],
    critChance: ['crit', '#ffffff'], critMulti: ['crit', '#ffffff'], duration: ['hour', '#c8a868'], castSpeed: ['cast', '#a0f0b0'], incDamage: ['blade', '#f0e4c8'],
    incSecondary: ['spark', '#9ab0ff'], incMinion: ['wisp', '#ffa040'], moreMinion: ['wisp', '#ffa040'], minionCount: ['wisp', '#ffd060'],
    minionLife: ['cap', '#a8e4fc'], curseEffect: ['hex', '#c870e0'], curseLimit: ['hex', '#c870e0'], cloneCount: ['twin', '#9a6ad8'], goldFind: ['coin', '#f0c040'] };
  const famOf = n => { const k = Object.keys(n.stats || {}).find(s => !s.startsWith('ks_')); return FAM[k] || ['dot', '#c8a868']; };
  const shade = (c, f) => '#' + LW.hex(c).map(v => Math.round(v * f + 16 * (1 - f)).toString(16).padStart(2, '0')).join('');
  const glyph = (ctx, name, x, y, col, s = 1) => { const m = ICON[name]; ctx.fillStyle = col; for (let i = 0; i < 25; i++) if (m[i] === '#') ctx.fillRect(x + (i % 5) * s, y + ((i / 5) | 0) * s, s, s); };
  UI.treeGlyph = (ctx, n, x, y, bright) => { const [ic, col] = famOf(n); glyph(ctx, ic, x, y, bright ? col : shade(col, .5)); };   // for other screens / legends
  // search text per node (name, kind, wing, every stat line)
  const findText = {};
  const searchOf = id => { if (findText[id]) return findText[id]; const n = LW.TREE.nodes[id], parts = [LW.has('tree.' + id + '.name') ? LW.t('tree.' + id + '.name') : '', LW.t('treeUi.' + (n.kind === 'start' ? 'small' : n.kind)), LW.t('treeWing.' + n.wing)];
    for (const k in n.stats || {}) parts.push(k.startsWith('ks_') ? LW.t('stat.' + k) : LW.statLine(k, n.stats[k]));
    if (LW.has('tree.' + id + '.desc')) parts.push(LW.t('tree.' + id + '.desc')); return (findText[id] = parts.join(' ').toLowerCase()); };
  // refund list: a node's name, or its first stat line for unnamed small nodes; keystones then notables listed first
  const KORD = { keystone: 2, notable: 1 };
  const nodeLabel = id => { if (LW.has('tree.' + id + '.name')) return LW.t('tree.' + id + '.name'); const st = LW.TREE.nodes[id].stats || {}, k = Object.keys(st)[0];
    return k ? (k.startsWith('ks_') ? LW.t('stat.' + k) : LW.statLine(k, st[k])) : LW.t('treeUi.small'); };
  UI.register('tree', {
    open() { this.ox = 0; this.oy = 6; this.zoom = this.zoom || 1; this.confirm = 0; this.refund = false; this.rset = null; this.drag = null; this.press = null; this.q = this.q || ''; this.focus = false; this.mi = -1; },
    close() { this.focus = false; LW.typing = false; },
    matches() { const q = this.q.trim().toLowerCase(); return q ? Object.keys(LW.TREE.nodes).filter(id => searchOf(id).includes(q)) : []; },
    jump(dir = 1) { const m = this.matches(); if (!m.length) return; this.mi = (this.mi + dir + m.length) % m.length; const n = LW.TREE.nodes[m[this.mi]]; this.ox = -n.x * this.zoom; this.oy = -n.y * this.zoom; },
    update(dt) { const K = LW.K, sp = 160 * dt;
      // search box keyboard
      if (!this.focus && LW.typed.includes('/')) { this.focus = true; LW.typed.length = 0; }
      LW.typing = this.focus;
      if (this.focus) { for (const k of LW.typed) { if (k === 'Backspace') this.q = this.q.slice(0, -1); else if (k === 'Enter') this.jump(1); else if (this.q.length < 18) this.q += k; this.mi = k === 'Enter' ? this.mi : -1; }
        if (LW.pressed.Escape) { this.focus = false; LW.typing = false; delete LW.pressed.Escape; } }
      else if (K.KeyA || K.ArrowLeft) this.ox += sp; if (!this.focus) { if (K.KeyD || K.ArrowRight) this.ox -= sp; if (K.KeyW || K.ArrowUp) this.oy += sp; if (K.KeyS || K.ArrowDown) this.oy -= sp; }
      // middle-drag pans; left-drag pans too once the mouse moved > 3 px (a left click that does not move allocates, see draw)
      if (M.down[1]) { if (this.drag) { this.ox += M.x - this.drag[0]; this.oy += M.y - this.drag[1]; } this.drag = [M.x, M.y]; } else this.drag = null;
      if (M.click[0]) this.press = { x: M.x, y: M.y, ox: this.ox, oy: this.oy, moved: false };
      if (this.press && M.down[0]) { const dx = M.x - this.press.x, dy = M.y - this.press.y; if (this.press.moved || Math.hypot(dx, dy) > 3) { this.press.moved = true; this.ox = this.press.ox + dx; this.oy = this.press.oy + dy; } }
      // wheel zoom around the cursor
      if (M.wheel) { const z0 = this.zoom, z1 = LW.clamp(z0 * (M.wheel < 0 ? 1.18 : 1 / 1.18), .35, 2.2), wx = (M.x - W / 2 - this.ox) / z0, wy = (M.y - VH / 2 - this.oy) / z0;
        this.zoom = z1; this.ox = M.x - W / 2 - wx * z1; this.oy = M.y - VH / 2 - wy * z1; }
      const tb = LW.TREE.bounds || { x: 240, y: 130 }, Z = this.zoom; this.ox = LW.clamp(this.ox, -tb.x * Z, tb.x * Z); this.oy = LW.clamp(this.oy, -tb.y * Z - 10, tb.y * Z + 10); if (!this.focus && LW.pressed.KeyR) this.refund = !this.refund;
      if (LW.pressed.Escape && !this.focus) { if (this.refund) this.refund = false; else UI.close(); } },
    draw(ctx) { const p = P(), T = LW.TREE.nodes, cx = W / 2 + Math.round(this.ox), cy = VH / 2 + Math.round(this.oy), Z = this.zoom || 1, X = n => cx + Math.round(n.x * Z), Y = n => cy + Math.round(n.y * Z); ctx.fillStyle = 'rgba(6,4,12,.93)'; ctx.fillRect(0, 0, W, VH);
      for (let i = 0; i < 80; i++) LW.R((LW.hash(i, 9) * W + this.ox * .3 + W) % W, (LW.hash(i, 8) * VH + this.oy * .3 + VH) % VH, 1, 1, '#2a2040');
      let hover = null;
      // the whole tree (links, discs, glyphs, rings) is drawn in tree space under one scale transform, so zoom scales everything alike
      ctx.save(); ctx.translate(cx, cy); ctx.scale(Z, Z);
      // refund mode: what the hovered node would take with it (last frame's hover, so the preview is drawn under this frame's discs)
      const rs = this.refund && this.rhov ? new Set(LW.Game.refundSet(this.rhov) || []) : null, gone = rs && rs.size ? rs : null, blink = Math.floor(UI.t * 4) & 1;
      for (const id in T) { const a = T[id]; for (const l of a.links) if (l > id) { const b = T[l], on = p.tree[id] && p.tree[l], half = p.tree[id] || p.tree[l], cut = gone && on && (gone.has(id) || gone.has(l)); LW.pline(ctx, Math.round(a.x), Math.round(a.y), Math.round(b.x), Math.round(b.y), cut ? (blink ? '#e04050' : '#8a2030') : on ? U.goldHi : half ? '#6a5030' : '#2c2438'); } }
      const found = new Set(this.matches()), q = found.size || this.q.trim(), cur = this.mi >= 0 ? this.matches()[this.mi] : null;
      for (const id in T) { const n = T[id], sx = X(n), sy = Y(n), x = Math.round(n.x), y = Math.round(n.y), r = R[n.kind] || 3, on = p.tree[id], can = !on && n.links.some(l => p.tree[l]), c = WINGC[n.wing] || U.gold;
        if (sx < -12 * Z || sx > W + 12 * Z || sy < -12 * Z || sy > VH + 12 * Z) continue;
        if (q && !found.has(id)) ctx.globalAlpha = .3;
        LW.disc(ctx, x, y, r + 1, on ? '#fff0c0' : can ? c : '#3a3048'); LW.disc(ctx, x, y, r, on ? '#2a1e14' : '#100c16');
        if (n.kind === 'keystone') { const kc = on ? '#fff0c0' : can ? c : shade(c, .5);
          // its own emblem (js/ui/keystone_art.js), inside the same disc + rim as before (no extra frame: it crowded the reachable ring)
          if (!(LW.ksArt && LW.ksArt(ctx, id, x, y, on ? 2 : can ? 1 : 0))) { LW.disc(ctx, x, y, 3, kc); LW.R(x - 5, y, 11, 1, kc); LW.R(x, y - 5, 1, 11, kc); LW.disc(ctx, x, y, 1, '#100c16'); } }
        else if (n.kind === 'start') LW.disc(ctx, x, y, 2, U.goldHi);
        else UI.treeGlyph(ctx, n, x - 2, y - 2, on || can);
        if (n.kind === 'notable') LW.ering(ctx, x, y, r + 2, r + 2, on ? U.goldHi : can ? c : '#3a3048', 3);
        // reachable: a steady lit ring; it only flashes while there are points to spend
        if (can && (!p.treePts || Math.floor(UI.t * 3) & 1)) { if (!p.treePts) ctx.globalAlpha *= .55; LW.ering(ctx, x, y, r + 3, r + 3, c); }
        ctx.globalAlpha = 1;
        if (gone && gone.has(id)) LW.ering(ctx, x, y, r + 3, r + 3, id === this.rhov ? '#ff6070' : '#c83040', 2);
        else if (this.refund && on && id !== LW.TREE.start) LW.ering(ctx, x, y, r + 2, r + 2, '#5a2030');
        if (found.has(id)) { const pu = 4 + (Math.floor(UI.t * 6) & 1); LW.ering(ctx, x, y, r + pu, r + pu, id === cur ? U.goldHi : '#ffffff', 2); }
        if (Math.hypot(M.x - sx, M.y - sy) <= Math.max((r + 2) * Z, 5)) hover = id; }
      ctx.restore();
      // overlays kept compact (top-left: title + search, bottom-left: undo + respec on one row) so they hide as few nodes as possible;
      // nodes under an overlay can't be hovered / clicked through it (pan them into view instead)
      const OV = [[0, 0, 138, 44], [0, VH - 20, 234, 20], [W - 30, 0, 30, 20]]; if (hover && OV.some(r => UI.hov(...r, true))) hover = null; if (hover && (this.refund ? LW.Game.refundSet(hover) : LW.Game.canAlloc(hover))) UI.wantHand = true;
      this.rhov = this.refund ? hover : null;
      LW.panel(ctx, 4, 4, 130, 20, LW.t('ui.tree.title')); LW.tx(ctx, LW.t('ui.tree.pts', { n: p.treePts }), 12, 13, p.treePts ? U.goldHi : U.text);
      LW.tx(ctx, LW.t('ui.tree.pan'), W - 4, VH - 8, '#6a5e78', 1, 2);
      // search box, with an X on its left that clears the search
      if (UI.btn(ctx, 4, 28, 13, 13, 'X', !this.q)) { this.q = ''; this.mi = -1; this.focus = false; LW.typing = false; LW.snd('ui'); }
      const sb = [19, 28, 115, 13], sh = UI.hov(...sb); LW.R(sb[0], sb[1], sb[2], sb[3], this.focus ? '#1c1428' : '#120c1a'); LW.frame(ctx, sb[0], sb[1], sb[2], sb[3], this.focus ? U.goldHi : sh ? U.gold : U.goldLo);
      if (M.click[0]) this.focus = sh;
      const caret = this.focus && Math.floor(UI.t * 2) & 1 ? '_' : ''; LW.tx(ctx, this.q || this.focus ? this.q + caret : LW.t('ui.tree.search'), sb[0] + 4, sb[1] + 4, this.q || this.focus ? U.text : U.dim);
      if (this.q.trim()) LW.tx(ctx, LW.t('ui.tree.found', { n: found.size }), sb[0] + sb[2] - 4, sb[1] + 4, found.size ? U.goldHi : U.red, 1, 2);
      if (UI.btn(ctx, 4, VH - 17, 50, 13, LW.t('ui.tree.undo'), !p.treeOrder.length)) LW.Game.undoTree();
      const cost = LW.Game.respecCost(); if (UI.btn(ctx, 58, VH - 17, 112, 13, this.confirm > 0 ? LW.t('ui.tree.confirm') : LW.t('ui.tree.respec', { n: cost }), p.gold < cost)) { if (this.confirm > 0) { LW.Game.respec(); this.confirm = 0; } else this.confirm = 3; }
      if (UI.btn(ctx, 174, VH - 17, 58, 13, LW.t(this.refund ? 'ui.tree.refundOn' : 'ui.tree.refund'))) this.refund = !this.refund;
      if (this.refund) { LW.R(174, VH - 4, 58, 1, '#e04050'); LW.tx(ctx, LW.t('ui.tree.refundHint', { g: LW.Game.refundPtCost() }), 238, VH - 13, '#e04050'); }
      this.confirm = Math.max(0, this.confirm - 1 / 60);
      if (UI.btn(ctx, W - 28, 4, 24, 14, 'X')) UI.close();
      const dragging = this.press && this.press.moved;
      if (hover && !M.down[1] && !dragging) { const n = T[hover], L = [];
        L.push({ t: LW.has('tree.' + hover + '.name') ? LW.t('tree.' + hover + '.name') : LW.t('treeUi.' + (n.kind === 'start' ? 'small' : n.kind)), c: WINGC[n.wing] });
        L.push({ t: LW.t('treeWing.' + n.wing) + ' - ' + LW.t('treeUi.' + (n.kind === 'start' ? 'small' : n.kind)), c: U.dim });
        const alt = LW.altHeld(); let hasNote = false;
        for (const k in n.stats || {}) { L.push({ t: k.startsWith('ks_') ? LW.t('stat.' + k) : LW.statLine(k, n.stats[k]), c: k.startsWith('ks_') || k.startsWith('more') ? U.goldHi : U.blue });
          const nt = LW.statNote(k); if (nt) { hasNote = true; if (alt) L.push({ t: '  ' + nt, c: U.dim }); } }
        if (LW.has('tree.' + hover + '.desc')) LW.wrap(LW.t('tree.' + hover + '.desc'), 44).forEach(s => L.push({ t: s, c: U.dim }));
        const rl = this.refund ? LW.Game.refundSet(hover) : null;
        if (rl) { const c = rl.length * LW.Game.refundPtCost(), ok = p.gold >= c, MAX = 12;
          L.push({ t: LW.t('ui.tree.refundCost', { n: rl.length, g: c }), c: ok ? '#ff6070' : U.red });
          const ord = rl.slice().sort((a, b) => (a === hover ? -1 : b === hover ? 1 : 0) || (KORD[T[b].kind] || 0) - (KORD[T[a].kind] || 0));
          ord.slice(0, MAX).forEach(k => L.push({ t: '  - ' + nodeLabel(k), c: k === hover ? U.text : T[k].kind === 'small' ? U.dim : WINGC[T[k].wing] || U.gold }));
          if (ord.length > MAX) L.push({ t: '  ' + LW.t('ui.tree.refundMore', { n: ord.length - MAX }), c: U.dim });
          L.push({ t: ok ? LW.t('ui.tree.refundClick') : LW.t('ui.tree.refundPoor'), c: ok ? U.gold : U.red }); }
        else L.push({ t: p.tree[hover] ? LW.t('ui.tree.taken') : LW.Game.canAlloc(hover) ? LW.t('ui.tree.alloc') : n.links.some(l => p.tree[l]) ? LW.t('ui.tree.pts', { n: 0 }) : LW.t('ui.tree.far'), c: p.tree[hover] ? U.green : U.gold });
        if (hasNote && !alt) L.push({ t: LW.t('altDetails'), c: U.dim });
        UI.tip(ctx, L, M.x, M.y);
        if (M.up[0] && this.press && !this.press.moved) { if (this.refund) LW.Game.refund(hover); else if (LW.Game.canAlloc(hover)) LW.Game.alloc(hover); } }
      if (!M.down[0]) this.press = null;
    }
  });

  // ---------------------------------------------------------- map / travel
  const END = 9;   // act number of the endgame town tab
  UI.register('map', {
    open() { const z = LW.ZONES[G().zid], endOk = G().prog.unlocked.endcamp || LW.DEV_ZONES; this.act = z ? z.act : 1; if (this.act === END && ((z.map && !z.dev) || !endOk)) this.act = endOk ? END : END - 1; },
    update() { if (LW.pressed.Escape) UI.close(); },
    draw(ctx) { const g = G(), x0 = 60, y0 = 16; UI.dim(ctx); LW.panel(ctx, x0, y0, 360, 236, LW.t('ui.map.title'));
      // act tabs 1-8, plus 'Endgame' (the Dawnmere town, act 9) once it is unlocked
      const tabs = g.prog.unlocked.endcamp || LW.DEV_ZONES ? END : END - 1, ts = Math.floor(332 / tabs), tw = ts - 2;
      for (let a = 1; a <= tabs; a++) { const x = x0 + 14 + (a - 1) * ts, on = a === this.act; if (UI.btn(ctx, x, y0 + 10, tw, 16, a === END ? LW.t('ui.map.endgame') : LW.t('ui.map.act', { n: a + (a >= 3 && a <= 8 && LW.Game.route() === 'b' ? 'B' : '') }))) this.act = a; if (on) LW.R(x + 3, y0 + 23, tw - 6, 1, U.goldHi); }
      const zs = Object.keys(LW.ZONES).filter(id => LW.ZONES[id].act === this.act && !LW.ZONES[id].map && !(LW.ZONES[id].dev && !LW.DEV_ZONES) && LW.Game.onRoute(LW.ZONES[id])), rh = Math.min(26, Math.floor(184 / Math.max(1, zs.length))), bh = rh - 4;   // map areas are never waypoints
      zs.forEach((id, i) => { const z = LW.ZONES[id], y = y0 + 34 + i * rh, x = x0 + 16, un = g.prog.unlocked[id] || (LW.ZONES[id].dev && LW.DEV_ZONES), here = g.zid === id, hv = UI.hov(x, y, 328, bh) && un, ty = (bh - 16) >> 1;
        LW.R(x, y, 328, bh, here ? '#3a2c48' : hv ? '#2c2238' : '#140e1c'); LW.frame(ctx, x, y, 328, bh, here ? U.goldHi : hv ? U.gold : '#3a3048');
        if (i < zs.length - 1) LW.R(x + 12, y + bh, 1, 4, U.goldLo);
        LW.disc(ctx, x + 12, y + (bh >> 1), 4, !un ? '#3a3048' : z.boss ? '#c82838' : z.layout.type === 'camp' ? '#80f060' : U.gold);
        LW.tx(ctx, un ? LW.t('zone.' + id + '.name') : LW.t('ui.map.locked'), x + 24, y + ty + 3, un ? U.text : '#5a5068');
        LW.tx(ctx, (z.layout.type === 'camp' ? LW.t('ui.map.camp') + '  ' : '') + LW.t('ui.hud.lvl', { n: LW.Game.zoneLvl(z) }), x + 24, y + ty + 11, U.dim);
        if (here) LW.tx(ctx, LW.t('ui.map.here'), x + 320, y + (bh >> 1) - 2, U.goldHi, 1, 2); else if (un) LW.tx(ctx, LW.t('ui.map.travel'), x + 320, y + (bh >> 1) - 2, hv ? U.goldHi : U.gold, 1, 2);
        if (hv && !here && M.click[0]) { UI.close(); LW.Game.travel(id, 'map'); } });
      LW.tx(ctx, LW.t('tip.map'), x0 + 14, y0 + 222, '#6a5e78');
      // debug character: flip between the A and B routes so both sides' waypoints are reachable
      if (g.prog.flags.debug && UI.btn(ctx, x0 + 262, y0 + 218, 64, 14, LW.t('ui.map.route', { r: LW.Game.route().toUpperCase() }))) g.prog.flags.route = LW.Game.route() === 'b' ? 'a' : 'b';
      if (UI.btn(ctx, x0 + 330, y0 + 218, 24, 14, 'X')) UI.close(); }
  });
})();
