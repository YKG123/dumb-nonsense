'use strict';
// ============================================================ LW.Game / LW.G — state machine, main loop, zone travel, player, saving, debug.
// Modes: title | loading | play | dead | ending.  G.ui = name of the open UI screen (game paused while set).
(function () {
  const C = LW.Combat, Bal = LW.Bal, Wd = LW.World, S = LW.SKILLS, D = LW.ITEMDATA, Q = LW.Q;
  const Gm = LW.Game = {};
  Gm.START = 'basin';   // a new character washes up on the Basin shore (act 1); the first town (a2camp, act 2) comes after its boss
  const G = LW.G = { t: 0, mode: 'title', ui: null, p: null, en: [], pr: [], pt: [], fx: [], drops: [], txt: [], boss: null, shake: 0, flash: 0, hurt: 0, msg: '', msgT: 0,
    toasts: [], prog: null, zone: null, zid: null, npcs: [], aim: { x: 0, y: 0 }, aimMouse: false, interact: null, kills: 0, stock: null };
  LW.opts = Object.assign({ autoFlask: true, lootMin: 0, upFilter: 0, upSkill: null, recordRuns: true }, LW.opts); LW.opts.autoCast = LW.opts.autoCast || {};
  const OPTKEYS = ['recordRuns', 'binds', 'pixelFont', 'autoFire', 'skipDlg', 'autoLoot', 'autoFlask', 'lootMin', 'upFilter', 'upSkill', 'sound', 'shake', 'autoCast'];
  Gm.saveOpts = () => { const o = {}; for (const k of OPTKEYS) o[k] = LW.opts[k]; LW.Store.saveOpts(o); LW.audioOn = LW.opts.sound; };

  // ---------------------------------------------------------- player
  const newProg = () => ({ zone: Gm.START, unlocked: { [Gm.START]: true }, flags: {} });
  Gm.newPlayer = () => {
    const p = { x: 0, y: 0, dx: -1, back: false, walk: 0, cast: 0, inv: 0, mvx: .7, mvy: .7, moving: false, lvl: 1, xp: 0, hp: 1, mp: 1, ward: 0, wardT: 0, barrier: 0,
      equip: {}, bag: new Array(40).fill(null), gold: 0, cur: {}, tree: {}, treeOrder: [], treePts: 0, bar: LW.START_BAR.slice(), cd: {}, buffs: [], flask: { n: Bal.BASE.flaskCharges, acc: 0, t: 0, per: 0 }, st: null };
    for (const s of D.equip) p.equip[s] = null;
    p.tree[LW.TREE.start] = true;
    p.equip.weapon = LW.Items.gen({ ilvl: 1, base: 'staff_1', rar: 0 });
    p.equip.lantern = LW.Items.gen({ ilvl: 1, base: 'lantern_f_1', rar: 0 });
    return p;
  };
  // ---------------------------------------------------------- glove cursor
  // The equipped gloves become the mouse cursor (idea from 1991sim's click_fx.gd): normally a plain arrow (LW.HAND_ARROW), and a
  // pointing hand (LW.HAND_POINTER) only while the mouse is over something clickable (LW.UI.wantHand, set by UI.hov / UI.btn while
  // drawing). Both are drawn in that glove's own palette, scaled up (nearest). Hotspots: the arrow's tip, the middle of the fingertip.
  // No gloves -> the default crosshair.
  const CURSOR = { scale: 2 };
  let cursorKey = null, cursors = null, cursorNow = null;
  const bakeCursor = (rows, pal, mid) => { const s = CURSOR.scale, img = LW.spr(rows, pal), cv = LW.mk(img.width * s, img.height * s), g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(img, 0, 0, cv.width, cv.height);
    let hx = 0, hy = 0; for (let y = 0; y < rows.length; y++) { const xs = [...rows[y]].map((ch, x) => pal[ch] ? x : -1).filter(x => x >= 0); if (xs.length) { hx = mid ? Math.round((xs[0] + xs[xs.length - 1] + 1) / 2 * s) - 1 : xs[0] * s; hy = y * s; break; } }
    return 'url(' + cv.toDataURL() + ') ' + hx + ' ' + hy + ', ' + (mid ? 'pointer' : 'default'); };
  Gm.cursor = () => { const it = G.p && G.p.equip && G.p.equip.gloves, ic = it && (LW.SPR[it.uq ? D.uniques[it.uq].icon : D.bases[it.base].icon] || LW.SPR[D.bases[it.base].icon]);
    const key = it ? (it.uq || it.base) : ''; if (key === cursorKey) return; cursorKey = key; cursorNow = null;
    if (!it || !LW.HAND_POINTER) { cursors = null; LW.cv.style.cursor = ''; return; }
    const q = (ic && ic.pal) || {}, k = q.k || '#140c18', a = q.a || '#4a3c38', b = q.b || '#6e5a50', c = q.c || '#94806c', m = q.m || q.g || q.s || a, n = q.n || q.t || k;
    const pal = { k, a, b, c, m, n, x: q.w || q.g || q.s || c };
    cursors = { arrow: bakeCursor(LW.HAND_ARROW, pal, false), hand: bakeCursor(LW.HAND_POINTER, pal, true) }; Gm.applyCursor(false); };
  Gm.applyCursor = hand => { if (!cursors) return; const c = hand ? cursors.hand : cursors.arrow; if (c !== cursorNow) { cursorNow = c; LW.cv.style.cursor = c; } };
  // resistance penalty: -10% to all resistances for every act from act 3 on whose final boss is dead (act 3..8 -> up to -60%).
  // An act's final boss = a boss zone whose `next` leads into a later act (or nowhere).
  Gm.RES_PEN = { from: 3, per: 10 };
  Gm.resPenalty = () => { const F = (G.prog && G.prog.flags) || {}, Z = LW.ZONES, done = new Set();
    for (const k in F) { if (!F[k] || !k.startsWith('boss_')) continue; const z = Z[k.slice(5)]; if (!z || !z.boss || !(z.act >= Gm.RES_PEN.from)) continue;
      const nk = z.side === 'b' ? z.next : Gm.nextOf(z), nx = nk && Z[nk]; if (!nx || (nx.act || 0) > z.act) done.add(z.act); }
    return -Gm.RES_PEN.per * done.size; };
  Gm.recalc = () => {
    const p = G.p, src = [];
    for (const s of D.equip) if (p.equip[s]) src.push(LW.Items.stats(p.equip[s]));
    for (const id in p.tree) if (p.tree[id] && LW.TREE.nodes[id]) src.push(LW.TREE.nodes[id].stats);
    for (const b of p.buffs) src.push(b.stats);
    if (G.zone && G.zone.map && G.zone.pstats) src.push(G.zone.pstats);
    const pen = Gm.resPenalty(); if (pen) src.push({ resAll: pen });
    p.st = Bal.derive(p.lvl, Bal.aggregate(src));
    if (p.equip.boots && p.equip.boots.dbgSpeed) p.st.moveSpeed *= p.equip.boots.dbgSpeed;   // LW.dbg.zoomBoots: past the normal +60% cap (dev only)
    p.hp = Math.min(p.hp, p.st.maxLife); p.mp = Math.min(p.mp, p.st.maxMana); p.ward = Math.min(p.ward, p.st.maxWard);
    p.flaskMax = Bal.BASE.flaskCharges + (p.st.raw.flaskCharges || 0); p.flask.n = Math.min(p.flask.n, p.flaskMax);
    Gm.cursor();
  };
  const refill = () => { const p = G.p; p.hp = p.st.maxLife; p.mp = p.st.maxMana; p.ward = p.st.maxWard; };
  Gm.faceTo = (dx, dy) => { const p = G.p, s = dx - dy; if (Math.abs(s) > .05) p.dx = s < 0 ? -1 : 1; p.back = dx + dy < 0; };
  Gm.toast = (s, c = '#f0e4c8', t = 2.6) => { G.toasts.push({ s, c, t, max: t }); if (G.toasts.length > 4) G.toasts.shift(); };
  // 8 acts, levels 1..82; maps carry their own level (82+). (Deeper Night / prog.cycle is gone: old saves just ignore it.)
  Gm.zoneLvl = def => def.dev ? Math.max(1, G.p ? G.p.lvl : 1) : def.lvl || 1;   // dev showcase zones match the witch
  // ---------------------------------------------------------- campaign route (B-side)
  // After the act 2 boss the witch picks a side (dialogue choice, js/ui/ui.js): route 'a' (vow to destroy the vampire lord: acts 3-8)
  // or route 'b' (become his thrall: acts 3b-8b, zones with side:'b'). prog.flags.ironic = sided with him "ironically" (same route,
  // some lines differ: dialogue lines carry `ironic:'other text'` or `only:'ironic'|'sincere'`). Old saves have no route = 'a'.
  Gm.route = () => (G.prog && G.prog.flags.route) || 'a';
  Gm.nextOf = def => def && (Gm.route() === 'b' && def.nextB ? def.nextB : def.next);
  Gm.onRoute = z => !z || !z.side ? !(z && z.act >= 3 && z.act <= 8 && Gm.route() === 'b') : z.side === Gm.route();
  Gm.choose = (opt, zid) => { const F = G.prog.flags; if (opt.set) Object.assign(F, opt.set); const def = LW.ZONES[zid || G.zid], nx = Gm.nextOf(def);
    if (def && def.branch && nx) { G.prog.unlocked[nx] = true; for (const k of [def.next, def.nextB]) if (k && k !== nx && !F['boss_' + k]) delete G.prog.unlocked[k]; } Gm.save(); };
  Gm.knownSkills = () => LW.SKILL_ORDER.filter(id => S[id].unlock <= G.p.lvl);

  // ---------------------------------------------------------- xp / kills / death (kernel hooks)
  Gm.gainXp = n => {
    const p = G.p; if (p.lvl >= Bal.MAXLVL) return; p.xp += n * (1 + (p.st.xpGain || 0) / 100);
    let up = false;
    while (p.lvl < Bal.MAXLVL && p.xp >= Bal.xpToNext(p.lvl)) { p.xp -= Bal.xpToNext(p.lvl); p.lvl++; p.treePts++; up = true; onLevel(); }
    if (up) { Gm.recalc(); refill(); C.part(p.x, p.y, .8, 40, C.COL.gold, 3, 1, -2); LW.snd('level'); Gm.toast(LW.t('msg.levelup', { n: p.lvl }), LW.UIC.goldHi); Gm.save(); if (!G.prog.flags.tipTree) { G.prog.flags.tipTree = 1; Gm.toast(LW.t('tip.tree'), LW.UIC.text, 5); } }
  };
  function onLevel() { const p = G.p;
    for (const id of LW.SKILL_ORDER) if (S[id].unlock === p.lvl) { Gm.toast(LW.t('msg.newSkill', { name: LW.t('skill.' + id + '.name') }), LW.UIC.elem[S[id].elem], 3.5);
      if (!S[id].primary && !p.bar.includes(id)) { const i = p.bar.findIndex((b, k) => k > 0 && !b); if (i > 0) p.bar[i] = id; } } }
  Gm.onKill = e => {
    const p = G.p; G.kills++;
    // map mods: death pools, revivals -- monster-side, so only where the monsters live (the host; a guest's mirror kill would double them)
    if (G.zone && G.zone.map && LW.Maps.onKill && !e.mirror) { const C = LW.Combat; C.enemyCtx++; try { LW.Maps.onKill(e); } finally { C.enemyCtx--; } }
    if (!e.minion) { p.flask.acc++; if (p.flask.acc >= Bal.BASE.flaskKills) { p.flask.acc = 0; if (p.flask.n < p.flaskMax) p.flask.n++; } }
    if (!e.boss) return;
    if (G.zone && G.zone.map) { if (e.mapBoss) LW.Maps.complete(e); return; }
    const zid = G.zid, def = G.zone, F = G.prog.flags;
    if (e.def.mini) { Gm.say(e.def.outro); G.prog.flags['mini_' + zid] = 1; return; }
    // act boss
    const pen0 = Gm.resPenalty(), first = !F['boss_' + zid]; F['boss_' + zid] = 1; G.bossDead = true; Gm.lockExit(false); LW.snd('roar');
    {
    if (first) { p.treePts++; Gm.toast(LW.t('msg.treePoint'), LW.UIC.goldHi, 3.5); }
      const pen1 = Gm.resPenalty(); if (pen1 < pen0) { Gm.recalc(); Gm.toast(LW.t('msg.resPenalty', { n: pen1 }), LW.UIC.red, 5); } }
    if (Gm.nextOf(def) && !def.branch) G.prog.unlocked[Gm.nextOf(def)] = true;
    Gm.toast(LW.t('msg.zoneCleared'), LW.UIC.goldHi, 3.5);
    if (def.final) F.campaignDone = 1;
    // the finale doesn't cut straight to the ending: the boss leaves a dawn-gold portal where he fell, so his loot can be picked up first
    if (def.final) { const Z = Wd.cur; let x = e.x, y = e.y; if (Z.blocked(x, y, .4)) { const s = Z.bossSpot || Z.exit; x = s.x; y = s.y; }
      G.winPortal = { x, y }; const S = LW.portalSprite('#ffe8a0'); G.winPortal.prop = Wd.addProp({ spr: S.id, S, x, y, r: 0, light: ['#ffe8a0', 64, .85], glow: true, fps: 3, dyn: true });
      C.part(x, y, 1, 40, ['#fff8d0', '#ffe8a0', '#f0b040'], 2.5, 1.2, -2); }
    const after = () => { Gm.save(); if (def.final) Gm.toast(LW.t('msg.winPortal'), LW.UIC.goldHi, 5); };
    // spared bosses (def.spare): they yield instead of dying; their npc sprite stays kneeling where they fell
    if (e.def.spare && LW.SPR[e.def.spare]) Wd.addProp({ spr: e.def.spare, x: e.x, y: e.y, r: .4, dyn: true });
    const ids = [e.def.outro]; if (def.story && def.story.clear && def.story.clear !== e.def.outro) ids.push(def.story.clear);
    Gm.sayAll(ids, after);
  };
  Gm.onDeath = () => { G.prog.flags.deaths = (G.prog.flags.deaths || 0) + 1;
    // online (js/net.js), softcore: you fall as a ghost where you stand until someone revives you (or the whole party is down)
    if (LW.Net && LW.Net.on && !G.prog.hc) { const p = G.p; p.ghost = true; p.hp = 0; p.buffs = []; LW.Net.died(); return; }
    G.mode = 'dead'; G.deadT = 0;
    if (G.prog.hc) { G.prog.dead = { zone: G.zid, lvl: G.p.lvl }; Gm.save(); } };
  // online: a partner stood over your ghost long enough (or the party respawned): back on your feet at half life
  Gm.revive = full => { const p = G.p; if (!p.ghost) return; p.ghost = false; Gm.recalc(); p.hp = p.st.maxLife * (full ? 1 : .5); p.mp = Math.max(p.mp, p.st.maxMana * .5); p.inv = 2; C.cureAil(p);
    C.part(p.x, p.y, .8, 30, C.COL.gold, 2.5, 1, -2); LW.snd('heal'); };
  Gm.respawn = () => { if (G.prog.dead) { G.mode = 'title'; LW.UI.open('title'); return; } const p = G.p; p.buffs = []; p.barrier = 0; Gm.recalc(); refill(); G.mode = 'play';
    // dying in an endgame map loses the map: back to town, the map's zone is gone (the item was consumed when it was opened)
    if (G.zone && G.zone.map) { const id = G.zid, hub = G.prog.mapHub || 'a8camp'; if (LW.Maps) LW.Maps.active = null; Gm.travel(hub, 'map'); delete LW.ZONES[id]; Gm.toast(LW.t('msg.mapLost'), LW.UIC.red, 4); return; }
    Gm.travel(G.zid, 'respawn'); };

  // ---------------------------------------------------------- loot
  Gm.bagFree = () => G.p.bag.indexOf(null);
  Gm.pickup = (o, manual) => {
    const p = G.p;
    if (o.k === 'gold') { p.gold += o.v; if (LW.TreeFx) LW.TreeFx.onGold(); C.text(o.x, o.y, '+' + o.v, '#f8e060'); LW.snd('gold'); return true; }
    if (o.k === 'orb') { C.heal(p.st.maxLife * .2); p.mp = Math.min(p.st.maxMana, p.mp + p.st.maxMana * .2); LW.snd('heal'); return true; }
    if (o.k === 'cur') { p.cur[o.v] = (p.cur[o.v] || 0) + 1; if (LW.Run) LW.Run.cur('found', o.v); C.text(o.x, o.y, LW.t('cur.' + o.v + '.name'), '#7fe0d0'); LW.snd('pick'); return true; }
    if (o.k === 'item') { if (!manual && (LW.Loot ? LW.Loot.wanted(o.v) !== true : !o.v.map && o.v.rar < (LW.opts.lootMin || 0))) return false; const i = Gm.bagFree(); if (i < 0) { if (manual || !o.warned) { Gm.toast(LW.t('msg.bagFull'), LW.UIC.red); o.warned = 1; } return false; }
      p.bag[i] = o.v; C.text(o.x, o.y, LW.Items.name(o.v), LW.UIC.rar[o.v.rar]); LW.snd(o.v.rar >= 2 ? 'rare' : 'item'); return true; }
    return false;
  };
  const BREAK = /urn|crate|barrel|cask|pot|jar|box|pod|sac|egg/;
  // hit / mult (optional): the blow itself, so things that care how hard they were hit (js/zonefx.js: the great bell) can scale with it
  Gm.hitProp = (x, y, r, hitInfo, mult) => { const Z = Wd.cur; if (!Z || C.phantom) return false; let hit = false;   // (phantom: another player's spell, looks only)
    if (LW.ZoneFx && LW.ZoneFx.hit(x, y, r, hitInfo, mult)) hit = true;
    for (let i = Z.props.length - 1; i >= 0; i--) { const q = Z.props[i]; if (q.hidden || !q.r || q.npc || q.chest || !BREAK.test(q.spr)) continue; if (Math.hypot(q.x - x, q.y - y) > r + q.r + .1) continue;
      Wd.removeProp(q); hit = true; C.part(q.x, q.y, .4, 14, ['#c89a78', '#96705c', '#6a4a44'], 2.5, .5); LW.snd('hit');
      const L = Gm.zoneLvl(G.zone); if (Math.random() < .3) C.drop('gold', q.x, q.y, Math.max(1, Math.round(Bal.goldAmt(L) * 1.5))); if (Math.random() < .06) C.drop('orb', q.x, q.y, 0); if (Math.random() < .015) C.drop('cur', q.x, q.y, LW.Items.rollCurrency(L)); if (Math.random() < .025) C.drop('item', q.x, q.y, LW.Items.gen({ ilvl: L })); }
    return hit; };
  function openChest(c) { if (c.opened) return; c.opened = true; const Z = Wd.cur, L = Gm.zoneLvl(G.zone); Wd.removeProp(c.prop); c.prop = Wd.addProp({ spr: LW.SPR.prop_chest_open ? 'prop_chest_open' : 'prop_chest', x: c.x, y: c.y, r: 0, dyn: true, chest: true });
    LW.snd('item'); C.part(c.x, c.y, .5, 20, C.COL.gold, 2.5, .7, -2);
    C.drop('gold', c.x, c.y, Math.round(Bal.goldAmt(L) * 4)); const n = Math.random() < .25 ? 2 : 1; for (let i = 0; i < n; i++) C.drop('item', c.x, c.y, LW.Items.gen({ ilvl: L, minRar: 1, mf: 50 }));
    if (Math.random() < .35) C.drop('cur', c.x, c.y, LW.Items.rollCurrency(L)); }

  // ---------------------------------------------------------- equipment
  Gm.equipSlotFor = it => it.slot;
  Gm.equip = (bagIdx, slot) => { const p = G.p, it = p.bag[bagIdx]; if (!it) return; if (it.map) { LW.snd('deny'); Gm.toast(LW.t('maps.tip.use'), LW.UIC.dim, 2); return; } if (!LW.Items.canWear(it, p.lvl)) { LW.snd('deny'); Gm.toast(LW.t('itemUi.tooLow', { n: LW.Items.req(it) }), LW.UIC.red, 2); return; } slot = slot || Gm.equipSlotFor(it); const old = p.equip[slot]; p.equip[slot] = it; p.bag[bagIdx] = old || null; Gm.recalc(); LW.snd('equip'); };
  Gm.unequip = slot => { const p = G.p, i = Gm.bagFree(); if (i < 0 || !p.equip[slot]) { LW.snd('deny'); return; } p.bag[i] = p.equip[slot]; p.equip[slot] = null; Gm.recalc(); LW.snd('equip'); };
  // satchel sort: maps last, then by slot (doll order), best rarity first, highest item level first; empty cells at the end
  Gm.sortBag = () => { const p = G.p, so = D.slots, key = it => [it.map ? 1 : 0, it.map ? -(it.tier || 0) : so.indexOf(it.slot), -(it.rar || 0), -(it.ilvl || 0), it.base || ''];
    const items = p.bag.filter(Boolean).sort((a, b) => { const A = key(a), B = key(b); for (let i = 0; i < A.length; i++) if (A[i] !== B[i]) return A[i] < B[i] ? -1 : 1; return 0; });
    p.bag = items.concat(new Array(p.bag.length - items.length).fill(null)); };
  Gm.sell = bagIdx => { const p = G.p, it = p.bag[bagIdx]; if (!it) return; const v = LW.Items.value(it); p.gold += v; p.bag[bagIdx] = null; LW.snd('gold');
    (G.sold = G.sold || []).unshift({ it, v }); if (G.sold.length > 8) G.sold.length = 8; };   // buy-back list (this session), newest first, same price
  Gm.buyBack = i => { const p = G.p, e = (G.sold || [])[i]; if (!e) return 'gone'; if (p.gold < e.v) return 'poor'; const b = Gm.bagFree(); if (b < 0) return 'full';
    p.gold -= e.v; p.bag[b] = e.it; G.sold.splice(i, 1); LW.snd('gold'); return null; };

  // ---------------------------------------------------------- passive tree
  const TN = () => LW.TREE.nodes;
  Gm.canAlloc = id => { const p = G.p, n = TN()[id]; return n && !p.tree[id] && p.treePts > 0 && n.links.some(l => p.tree[l]); };
  Gm.alloc = id => { if (!Gm.canAlloc(id)) return false; const p = G.p; p.tree[id] = true; p.treeOrder.push(id); p.treePts--; Gm.recalc(); LW.snd('craft'); return true; };
  Gm.undoTree = () => { const p = G.p, id = p.treeOrder.pop(); if (!id) return false; delete p.tree[id]; p.treePts++;
    // refuse if it disconnects the tree
    if (!treeConnected()) { p.tree[id] = true; p.treePts--; p.treeOrder.push(id); LW.snd('deny'); return false; } Gm.recalc(); LW.snd('ui'); return true; };
  function treeConnected() { const p = G.p, seen = new Set([LW.TREE.start]), q = [LW.TREE.start]; while (q.length) { const c = q.pop(); for (const l of TN()[c].links) if (p.tree[l] && !seen.has(l)) { seen.add(l); q.push(l); } } return Object.keys(p.tree).filter(k => p.tree[k]).every(k => seen.has(k)); }
  // refund one node for gold: it goes, and so does everything that loses its path to the start without it (a BFS from the
  // start that skips `id`, so loops that still reach the start through another way stay). Returns the ids that would go.
  Gm.refundSet = id => { const p = G.p; if (!p.tree[id] || id === LW.TREE.start) return null; const seen = new Set([LW.TREE.start]), q = [LW.TREE.start];
    while (q.length) { const c = q.pop(); for (const l of TN()[c].links) if (l !== id && p.tree[l] && !seen.has(l)) { seen.add(l); q.push(l); } }
    return Object.keys(p.tree).filter(k => p.tree[k] && !seen.has(k)); };
  Gm.refundPtCost = () => Math.ceil(Gm.respecCost() / 10);   // so refunding 10+ points costs as much as rekindling everything
  Gm.refund = id => { const p = G.p, s = Gm.refundSet(id); if (!s) return false; const c = s.length * Gm.refundPtCost(); if (p.gold < c) { LW.snd('deny'); return false; }
    p.gold -= c; for (const k of s) delete p.tree[k]; p.treeOrder = p.treeOrder.filter(k => p.tree[k]); p.treePts += s.length; Gm.recalc(); LW.snd('gold'); return true; };
  Gm.respecCost = () => Math.round(20 + G.p.lvl * G.p.lvl * 2);
  Gm.respec = () => { const p = G.p, c = Gm.respecCost(); if (p.gold < c) return false; p.gold -= c; const n = Object.keys(p.tree).filter(k => p.tree[k] && k !== LW.TREE.start).length; p.tree = { [LW.TREE.start]: true }; p.treeOrder = []; p.treePts += n; Gm.recalc(); return true; };

  // ---------------------------------------------------------- dialogue
  // dialogue lines of a dlg id, with the route's variants applied (see Gm.route); choice lines survive "skip dialogue" (the pick matters)
  Gm.lines = id => { const d = id && LW.TEXT.dlg && LW.TEXT.dlg[id]; if (!Array.isArray(d)) return [];
    const ir = !!(G.prog && G.prog.flags.ironic), rt = Gm.route ? Gm.route() : 'a', ls = d.filter(l => (!l.only || l.only === (ir ? 'ironic' : 'sincere')) && (!l.route || l.route === rt)).map(l => Object.assign({}, l, { text: LW.cast(ir && l.ironic ? l.ironic : l.text) }));
    return LW.opts.skipDlg ? ls.filter(l => l.choice) : ls; };
  Gm.say = (id, done) => { const ls = Gm.lines(id); if (!ls.length) { done && done(); return; } LW.UI.open('dialog', { lines: ls, done }); };   // {cast} tokens -> names (js/cast.js)
  Gm.sayAll = (ids, done) => { ids = ids.filter(Boolean); const next = () => { if (!ids.length) { done && done(); return; } Gm.say(ids.shift(), next); }; next(); };
  Gm.bossWake = e => { const F = G.prog.flags, k = 'intro_' + e.id; if (e.def.intro && !F[k]) { F[k] = 1; Gm.say(e.def.intro); } LW.snd('roar'); };

  // ---------------------------------------------------------- zones
  // o.seed: the instance to load (online: everyone loads the host's instance; js/net.js wraps Gm.travel to sync the party)
  Gm.travel = (id, how = 'map', o) => {
    let def = LW.ZONES[id]; if (!def) { console.error('no zone ' + id); return; }
    if (G.ui && G.ui !== 'map') LW.UI.close(); if (G.ui === 'map') LW.UI.close();
    // every visit is a fresh instance (new seed + size, see Bal.zoneLayout); dying keeps the instance you died in. Maps keep their own seed.
    let key = id; const keep = how === 'respawn' && G.inst && G.inst.id === id, seed = def.map ? def.layout.seed : o && o.seed ? o.seed : keep ? G.inst.seed : 1 + ((Math.random() * 1e9) | 0);
    const lay = Bal.zoneLayout(def, seed, Gm.zoneLvl(def));
    if (lay.seed) { def = Object.assign({}, def, { layout: Object.assign({}, def.layout, lay) }); if (!def.map) key = id + '#' + seed; G.inst = { id, seed }; }
    G.mode = 'loading'; G.load = { id, def, how, p: 0 }; G.zone = def; G.zid = id;
    Wd.beginLoad(def, key);
  };
  function enterZone() {
    const { id, def, how } = G.load, Z = Wd.cur, p = G.p, F = G.prog.flags; G.load = null;
    C.reset(); LW.Skills.reset(); G.npcs = []; G.chests = []; G.kills = 0; G.winPortal = null; G.bossDead = !!F['boss_' + id]; G.exitUsed = false;
    Wd.clearDyn(Z);
    const st = how === 'prev' ? Z.exit : (Z.entryGate || Z.entry);
    let sx = st.x, sy = st.y; if (how === 'prev') { const dx = Z.entry.x - Z.exit.x, dy = Z.entry.y - Z.exit.y, l = Math.hypot(dx, dy) || 1; for (let k = 1.5; k < 4; k += .5) { const x = st.x + dx / l * k, y = st.y + dy / l * k; if (!Z.blocked(x, y, .3)) { sx = x; sy = y; break; } } }
    else { const dx = Z.exit.x - st.x, dy = Z.exit.y - st.y, l = Math.hypot(dx, dy) || 1; for (let k = 1.2; k < 3; k += .4) { const x = st.x + dx / l * k, y = st.y + dy / l * k; if (!Z.blocked(x, y, .3)) { sx = x; sy = y; break; } } }
    p.x = sx; p.y = sy; p.inv = 1; p.cd = {}; if (p.ghost) { p.ghost = false; refill(); } C.cureAil(p); p.flask.n = p.flaskMax; p.mp = p.st.maxMana; if (how !== 'respawn') p.hp = Math.max(p.hp, p.st.maxLife * .5); else refill();
    if (def.dev) { if (G.prog.unlocked.endcamp) G.prog.zone = 'endcamp'; } else if (def.map) G.prog.zone = G.prog.mapHub || 'a8camp'; else { G.prog.zone = id; G.prog.unlocked[id] = true; }   // never save inside a map (its zone def is not persistent)
    Gm.recalc();
    const L = Gm.zoneLvl(def), camp = def.layout.type === 'camp';
    // chests (not in camps: the camp chest is decor)
    for (const c of Z.chestSpots || []) { if (camp) continue; const ch = { x: c.x, y: c.y, opened: false }; ch.prop = Wd.addProp({ spr: 'prop_chest', x: c.x, y: c.y, r: .35, dyn: true, chest: true }); G.chests.push(ch); }
    // NPCs
    (def.npcs || []).filter(n => !n.need || F[n.need]).forEach((n, i) => { const s = (Z.npcSpots || [])[i] || Z.randomFloor(); G.npcs.push(Object.assign({}, n, { x: s.x, y: s.y, spr: 'npc_' + n.id, ph: i * 1.7 })); });
    // set-piece props
    if (id === 'a2boss' && LW.SPR.prop_throne && Z.bossSpot) { const b = Z.bossSpot, ex = Z.exit; Wd.addProp({ spr: 'prop_throne', x: b.x - 2.6, y: b.y, r: .6, dyn: true }); }
    if (id === 'a7boss' && LW.SPR.prop_gate && Z.bossSpot) Wd.addProp({ spr: 'prop_gate', x: Z.exit.x - 1.2, y: Z.exit.y, r: 0, dyn: true });
    for (const l of Z.links || []) for (const e of [l.a, l.b]) Wd.addProp({ spr: e.up ? 'prop_stairs_up' : 'prop_stairs_down', x: e.x, y: e.y, r: 0, dyn: true, light: ['#9fd8ff', 34, .45] });
    // monsters (an online guest gets the host's monsters instead: js/net.js)
    const guest = LW.Net && LW.Net.guest;
    if (def.packs && !camp && !guest) spawnPacks(def, Z, L);
    if (def.mini && LW.BOSSES[def.mini] && !guest) { const b = Z.bossSpot || Z.exit; C.spawnEnemy(def.mini, b.x, b.y, L + 1, 3); }
    if (def.boss && LW.BOSSES[def.boss] && !guest) { const b = Z.bossSpot; C.spawnEnemy(def.boss, b.x, b.y, L, 3); }
    Gm.lockExit(!!def.boss && !G.bossDead);
    if (Z.entryProp) Z.entryProp.hidden = !def.prev;
    tintPortals(Z, def);
    if (camp && G.stockZone !== id) { G.stock = LW.Items.vendorStock(Math.max(1, p.lvl)); G.stockZone = id;
      if (id === 'endcamp' && LW.Maps.unlocked()) for (let i = 0; i < 4; i++) G.stock[G.stock.length - 1 - i] = LW.Maps.gen({ area: LW.Atlas.entry(LW.Atlas.worldOf(null)), rar: 0 }); }   // the Runic Chapel's vendor keeps a few tier 1 maps of your campaign's world (the only way to buy maps)
    if (camp) LW.Maps.placeGate(Z); else G.gate = null;
    if (camp) LW.Camp.place(Z); else { G.stashAt = null; G.loomAt = null; }
    LW.Maps.onEnter(Z);
    if (LW.ZoneFx) LW.ZoneFx.enter(Z);   // live theme effects (js/zonefx.js): doors shut, bells still
    G.mode = 'play'; G.flash = .6;
    Gm.toast(LW.t('zone.' + id + '.name'), LW.UIC.goldHi, 3); if (LW.has('zone.' + id + '.sub')) Gm.toast(LW.t('zone.' + id + '.sub'), LW.UIC.dim, 3);
    LW.snd('portal'); Gm.save(); if (LW.Net) LW.Net.entered();
    if (def.story && def.story.enter && !F['enter_' + id]) { F['enter_' + id] = 1; Gm.say(def.story.enter); }
    else if (id === Gm.START && !F.tipFire) { F.tipFire = 1; Gm.toast(LW.t('tip.autofire'), LW.UIC.text, 6); }
  }
  function spawnPacks(def, Z, L) {
    // pack count comes from the layout (walkable area x Bal.mobsPer100), pack size from Bal.packSize; the zone gives the monster table
    const P = def.packs, rng = Math.random, dens = !!def.layout.packDensity, spots = (Z.packSpots || []).slice(0, dens ? 999 : P.n), size = dens ? Bal.packSize(L) : P.size;
    if (!dens) while (spots.length < P.n) spots.push(Z.randomFloor());
    for (const s of spots) {
      const n = LW.irnd(size[0], size[1]), rareLead = rng() < (P.rare || 0), main = LW.wpick(P.table);
      for (let i = 0; i < n; i++) {
        const id = rng() < .7 ? main : LW.wpick(P.table); let x = s.x, y = s.y;
        for (let t = 0; t < 10; t++) { const a = rng() * 6.283, r = i ? .5 + rng() * 1.6 : 0; x = s.x + Math.cos(a) * r; y = s.y + Math.sin(a) * r; if (!Z.blocked(x, y, .3)) break; x = s.x; y = s.y; }
        const rar = i === 0 && rareLead ? 2 : rng() < (P.magic || 0) ? 1 : 0;
        C.spawnEnemy(id, x, y, L, rar);
      }
    }
  }
  // portals take the colour of the place they lead to: zone.portal override, else the destination theme's portal colour
  // (theme.portal, or derived from its palette; see LW.Themes.portalCol in world.js)
  Gm.portalCol = zid => { const z = LW.ZONES[zid]; return (z && (z.portal || LW.Themes.portalCol(z.theme))) || '#ffb060'; };
  function tintPortals(Z, def) { const set = (pr, zid, glow) => { if (!pr || !zid) return; const col = Gm.portalCol(zid), S = LW.portalSprite(col); pr.S = S; pr.spr = S.id; pr.light = [col, glow ? 56 : 34, glow ? .75 : .4]; };
    set(Z.exitProp, def.map ? def.prev : Gm.nextOf(def), true); set(Z.entryProp, def.prev, false);
    if (G.exitLocked && Z.exitProp) { const S = LW.portalSprite('#6a6478'); Z.exitProp.S = S; Z.exitProp.spr = S.id; Z.exitProp.light = ['#6a6478', 30, .3]; } }   // sealed until the boss falls
  // a boss-sealed exit portal is not shown at all (no sprite, light, minimap dot or prompt) until the boss falls, then it opens with a flash
  Gm.lockExit = on => { const was = G.exitLocked; G.exitLocked = on; const Z = Wd.cur; if (Z && Z.exitProp) { Z.exitProp.hidden = !!on; if (G.zone) tintPortals(Z, G.zone);
      if (was && !on && LW.Combat.part) { LW.Combat.part(Z.exit.x, Z.exit.y, 1, 30, Gm.portalCol(Gm.nextOf(G.zone)) || '#ffb060', 2, 1, -2); LW.snd('portal'); } } };

  // ---------------------------------------------------------- interaction
  function findInteract() {
    const p = G.p, Z = Wd.cur, def = G.zone; let best = null, bd = 1.6;
    const consider = (x, y, o) => { const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = o; } };
    for (const n of G.npcs) consider(n.x, n.y, { label: LW.t('msg.talk', { who: LW.t('npc.' + n.id + '.name') }), fn: () => talk(n) });
    if (G.gate) consider(G.gate.x, G.gate.y, { label: LW.t('maps.gate.use'), fn: () => LW.UI.open('runegate') });
    LW.Camp.interact(consider);
    if (G.winPortal) consider(G.winPortal.x, G.winPortal.y, { label: LW.t('msg.winPortalUse'), fn: () => { LW.snd('portal'); G.winPortal = null; G.mode = 'ending'; LW.UI.open('ending'); } });
    if (def.map) consider(Z.exit.x, Z.exit.y, { label: LW.t('msg.enter', { zone: LW.t('zone.' + def.prev + '.name') }), fn: useExit, exit: true });
    else if ((Gm.nextOf(def) || def.final || def.hub) && !G.exitLocked) consider(Z.exit.x, Z.exit.y, { label: Gm.nextOf(def) ? LW.t('msg.enter', { zone: LW.t('zone.' + Gm.nextOf(def) + '.name') }) : LW.t('ui.map.title'), fn: useExit, exit: true });
    // tower stairs: step onto the partner landing on the floor above / below
    for (const l of Z.links || []) for (const [s, t] of [[l.a, l.b], [l.b, l.a]]) consider(s.x, s.y, { label: LW.t(s.up ? 'msg.stairsUp' : 'msg.stairsDown', { n: t.f + 1 }), fn: () => useStairs(t) });
    if (def.prev && Z.entryGate) consider(Z.entryGate.x, Z.entryGate.y, { label: LW.t('msg.enter', { zone: LW.t('zone.' + def.prev + '.name') }), fn: () => Gm.travel(def.prev, 'prev') });
    return best;
  }
  function useStairs(t) { const p = G.p, Z = Wd.cur; let x = t.x, y = t.y;
    for (let k = 0; k < 12; k++) { const a = k * .785, r = 1.6; if (!Z.blocked(t.x + Math.cos(a) * r, t.y + Math.sin(a) * r, .3)) { x = t.x + Math.cos(a) * r; y = t.y + Math.sin(a) * r; break; } }
    p.x = x; p.y = y; p.inv = Math.max(p.inv || 0, .8); G.flash = .5; LW.snd('portal'); Gm.toast(LW.t('msg.floor', { n: t.f + 1 }), LW.UIC.goldHi, 2); }
  function useExit() { const def = G.zone;
    if (def.map) { LW.Maps.leave(); return; }
    if (G.exitLocked) { Gm.toast(LW.t('msg.portalLocked'), LW.UIC.red); LW.snd('deny'); return; }
    const nx = Gm.nextOf(def); if (!nx) { if (def.final || def.hub) LW.UI.open('map'); return; }
    G.prog.unlocked[nx] = true;
    const F = G.prog.flags, cl = def.story && def.story.clear; if (cl && !def.boss && !F['clear_' + G.zid]) { F['clear_' + G.zid] = 1; Gm.say(cl, () => Gm.travel(nx, 'next')); return; }
    Gm.travel(nx, 'next'); }
  function talk(n) { const F = G.prog.flags, base = n.dlg, all = Object.keys(LW.TEXT.dlg || {}).filter(k => k === base || k.startsWith(base + '_')), k = 'talk_' + base, i = F[k] || 0;
    const open = () => { if (n.role === 'vendor') LW.UI.open('vendor'); };
    if (n.role === 'vendor') { if (i >= all.length) { open(); return; } F[k] = i + 1; Gm.say(all[i], open); return; }
    F[k] = i + 1; if (LW.opts.skipDlg && all.length) { C.text(n.x, n.y - .8, LW.t('msg.dlgSkipped'), '#a0a0b0'); return; }   // dialogue-only npc: say so instead of silently doing nothing
    Gm.say(all[i % Math.max(1, all.length)]); }
  Gm.talkTo = talk;

  // ---------------------------------------------------------- flask
  Gm.drinkFlask = auto => { const p = G.p, f = p.flask; if (f.t > 0) return; if (f.n <= 0) { if (!auto) { Gm.toast(LW.t('msg.flaskEmpty'), LW.UIC.red, 1.2); LW.snd('deny'); } return; }
    f.n--; f.t = 1.5; if (LW.TreeFx) LW.TreeFx.onFlask(); if (C.frozen(p)) C.part(p.x, p.y, .6, 14, C.COL.cold, 2, .5); C.cureAil(p); f.per = p.st.maxLife * Bal.BASE.flaskHeal * (1 + (p.st.raw.flaskHeal || 0) / 100) / 1.5; LW.snd('drink'); C.part(p.x, p.y, .6, 16, C.COL.blood, 1.5, .6, -3); };

  // ---------------------------------------------------------- snag-free movement
  // Walking into terrain steers around it instead of stopping: try the straight step, then directions turned away from the
  // obstacle in growing steps (both sides, the side that worked last time first, so it doesn't jitter), keeping most of the speed
  // for small turns. A head-on wall (needs > ~70 deg) still stops you. Sub-steps keep fast movement from clipping corners.
  const PR = .26;
  Gm.movePlayer = (dx, dy) => { const p = G.p, Z = Wd.cur, d = Math.hypot(dx, dy); if (d < 1e-6) return;
    const n = Math.ceil(d / .1), sx = dx / n, sy = dy / n, a0 = Math.atan2(dy, dx), st = d / n;
    for (let k = 0; k < n; k++) {
      if (!Z.blocked(p.x + sx, p.y + sy, PR)) { p.x += sx; p.y += sy; continue; }
      let moved = false;
      for (const t of [.25, .5, .75, 1.0, 1.25, 1.4]) { for (const s of [p.steer || 1, -(p.steer || 1)]) { const a = a0 + s * t, f = Math.max(.3, Math.cos(t)) * st, nx = p.x + Math.cos(a) * f, ny = p.y + Math.sin(a) * f;
          if (!Z.blocked(nx, ny, PR)) { p.x = nx; p.y = ny; p.steer = s; moved = true; break; } } if (moved) break; }
      if (!moved) { if (!C.moveEnt(p, sx, sy, PR)) break; } }
  };

  // ---------------------------------------------------------- per-frame play update
  // move speed x this while casting (Bal.CAST_MOVE) or channelling (Bal.CHAN_MOVE); boots' castMove negates part of the slow
  const castSlow = p => { const m = Math.min(p.chanMul === undefined ? 1 : p.chanMul, (p.lockT || 0) > 0 || (p.castT || 0) > 0 ? Bal.CAST_MOVE : 1), neg = Math.min(100, (p.st.raw && p.st.raw.castMove) || 0) / 100;
    return 1 - (1 - m) * (1 - neg); };
  function updatePlayer(dt) {
    const p = G.p, st = p.st, K = LW.K, M = LW.mouse;
    p.inv = Math.max(0, p.inv - dt); p.cast = Math.max(0, p.cast - dt); if (p.slowT > 0) p.slowT -= dt;   // slowT/slowAmt: webs, wails (js/boss_moves.js)
    // regen
    if (p.hp > 0) p.hp = Math.min(st.maxLife, p.hp + st.lifeRegen * dt);
    p.mp = Math.min(st.maxMana, p.mp + st.manaRegen * dt);
    p.wardT += dt; if (p.wardT > Bal.BASE.wardDelay && p.ward < st.maxWard) p.ward = Math.min(st.maxWard, p.ward + st.maxWard * Bal.BASE.wardRate * dt);
    if (p.flask.t > 0) { p.flask.t -= dt; C.heal(p.flask.per * dt, true); }
    C.updateAil(p, dt); const frozen = C.frozen(p);   // burn ticks, chill / freeze / shock timers (js/combat.js)
    // online the world never pauses: with a screen open (or as a ghost) the witch just stands there
    const idle = !!G.ui || p.ghost;
    if (LW.pressed.KeyV && !idle) Gm.drinkFlask(false); else if (LW.opts.autoFlask && p.hp < st.maxLife * .35 && p.hp > 0) Gm.drinkFlask(true);
    // movement (screen-relative input -> world)
    let mx = (K.KeyD || K.ArrowRight ? 1 : 0) - (K.KeyA || K.ArrowLeft ? 1 : 0), my = (K.KeyS || K.ArrowDown ? 1 : 0) - (K.KeyW || K.ArrowUp ? 1 : 0);
    if (LW.joy.id !== null) { mx = LW.joy.x; my = LW.joy.y; }
    if (idle) mx = my = 0;
    const ml = Math.hypot(mx, my);
    if (ml > .15 && !frozen && p.chanMul !== 0) {   // chanMul: channelled spells slow (or root) the witch; any other cast (lockT / castT running) slows her to Bal.CAST_MOVE // same ON-SCREEN speed in every direction (iso squash would otherwise make left/right ~2x faster than up/down).
      // screen dir (ux,uy) -> world: x = sx/32 + sy/16, y = sy/16 - sx/32 ; screen speed 16 px per moveSpeed unit
      const ux = mx / ml, uy = my / ml, sp = st.moveSpeed * Math.min(ml, 1) * castSlow(p) * (p.slowT > 0 ? 1 - (p.slowAmt || .4) : 1) * C.chillMult(p), wx = ux / 2 + uy, wy = uy - ux / 2, wl = Math.hypot(wx, wy); p.mvx = wx / wl; p.mvy = wy / wl; Gm.movePlayer(wx * sp * dt, wy * sp * dt); p.walk += dt * 9 * st.moveSpeed / 4.3; p.moving = true;   // NOT normalised: (wx,wy) is already sized for equal on-screen speed
      if (p.cast <= 0) { if (mx < -.1) p.dx = -1; else if (mx > .1) p.dx = 1; p.back = my < -.1; } }
    else { p.walk = 0; p.moving = false; }
    // aim
    const [ax, ay] = Wd.s2w(M.x, M.y); G.aim.x = ax; G.aim.y = ay;
    G.aimMouse = !M.touch && LW.joy.id === null;   // playing with a mouse: every spell you cast aims at the cursor (LW.Skills.aimPoint)
    // interaction
    G.interact = p.ghost ? null : findInteract();
    if (LW.pressed.KeyF && G.interact && !G.ui) G.interact.fn();
    if (!p.ghost) for (const c of G.chests) if (!c.opened && Math.hypot(p.x - c.x, p.y - c.y) < .9) openChest(c);
  }
  function updatePlay(dt) {
    G.t += dt; updatePlayer(dt); if (LW.Run) LW.Run.update(dt); LW.Skills.update(dt); C.update(dt); LW.Maps.update(dt); if (LW.ZoneFx) LW.ZoneFx.update(dt); Wd.updateWeather(dt);
    G.shake = Math.max(0, G.shake - dt * 1.5); G.flash = Math.max(0, G.flash - dt * 2); G.hurt = Math.max(0, G.hurt - dt);
  }

  // ---------------------------------------------------------- hotkeys
  const HOT = { KeyI: 'inv', KeyK: 'skills', KeyP: 'tree', KeyM: 'map' };   // Tab = map overlay (below), not a screen
  function hotkeys() {
    if (G.mode !== 'play' || G.ui === 'dialog' || LW.typing) return;   // a text box has the keyboard
    if (LW.pressed.Tab && !G.ui) { G.overlay = !G.overlay; LW.snd('ui'); }
    for (const k in HOT) if (LW.pressed[k]) { if (G.ui === HOT[k]) LW.UI.close(); else if (!G.ui || G.ui !== 'dialog') { if (G.ui) LW.UI.close(); LW.UI.open(HOT[k]); } return; }
    if (LW.pressed.Escape) { if (G.ui) LW.UI.close(); else LW.UI.open('pause'); }
  }

  // ---------------------------------------------------------- saving
  // Gm.slot = character slot in play. Hardcore (prog.hc): death is final - prog.dead is written at once and the slot can no longer be played.
  Gm.slot = 0;
  Gm.save = () => { const p = G.p; if (!p || Gm.noSave) return; LW.Store.save(Gm.slot, { v: 3, prog: G.prog, minions: LW.Minions ? LW.Minions.saveList() : [], p: { lvl: p.lvl, xp: p.xp, gold: p.gold, cur: p.cur, equip: p.equip, bag: p.bag, tree: p.tree, treeOrder: p.treeOrder, treePts: p.treePts, treeVer: LW.TREE.ver, bar: p.bar } }); if (LW.Stash) LW.Stash.save(); };
  Gm.playable = s => !!(s && s.p && s.prog && !s.prog.dead);
  Gm.hasSave = () => { const i = LW.Store.last(); return i >= 0 && Gm.playable(LW.Store.load(i)); };
  Gm.heroName = () => (G.prog && G.prog.name) || LW.t('ui.chars.defName');
  Gm.newGame = (hc, name) => { G.prog = newProg(); if (hc) G.prog.hc = 1; if (name) G.prog.name = name; G.p = Gm.newPlayer(); if (LW.Minions) LW.Minions.clear(); Gm.recalc(); refill(); G.stock = null; G.stockZone = null; };
  // make + save a fresh character in a slot without starting the game (the online screen: name a witch, then Host / Join with her)
  Gm.create = (slot, hc, name) => { Gm.noSave = false; Gm.slot = slot; LW.Store.setLast(slot); Gm.newGame(hc, name); G.prog.zone = Gm.START; Gm.save(); };
  Gm.continueGame = () => { const s = LW.Store.load(Gm.slot); if (!Gm.playable(s)) return Gm.newGame(); G.prog = Object.assign(newProg(), (s.v || 0) < 3 ? migrateActIds(s.prog) : s.prog); G.p = Gm.newPlayer(); Object.assign(G.p, s.p); while (G.p.bag.length < 40) G.p.bag.push(null);
    migrateRings(G.p); migrateTree(G.p, s.p.treeVer || 1);
    if (G.prog.cycle) { delete G.prog.cycle; delete G.prog.ngBase; }   // Deeper Night was removed
    migrateZones(G.prog);
    // skills removed from the game (2026-11-27: frost nova, daybreak, storm call, candlebreath, ember orbit, wisps, winter lantern) leave their slot empty
    G.p.bar = G.p.bar.map(id => id && S[id] ? id : null); if (!G.p.bar.some(Boolean)) G.p.bar[0] = LW.START_BAR[0];   // any skill in any slot (2026-12-02)
    if (LW.Minions) LW.Minions.clear(); Gm.recalc(); refill(); if (LW.Minions) LW.Minions.restore(s.minions || []); };
  // saves before v3 used the pre-Basin act numbers in zone / dialogue ids (a1z1 was the Dark Kingdom, now act 2): a1->a2, a2->a6, a3->a7, a4->a8
  // in every id the prog holds (zone, mapHub, unlocked keys, flags such as boss_a1boss / talk_bram_a1). One pass, so a1->a2 never chains on to a6.
  // 2026-12-05 A-side reshuffle: the Tranquility's outer decks ('tranquility') are gone (-> its next area, the boiler rooms), and new
  // areas sit between old ones: a waypoint is unlocked whenever the area after it already is, so saves past them can still go back.
  const GONE = { tranquility: 'boiler' };
  function migrateZones(prog) { const U = prog.unlocked || (prog.unlocked = {}), Z = LW.ZONES;
    for (const k in GONE) { if (U[k]) { delete U[k]; U[GONE[k]] = true; } if (prog.zone === k) prog.zone = GONE[k]; if (prog.mapHub === k) prog.mapHub = GONE[k]; }
    for (let more = true; more;) { more = false; for (const id in Z) { const z = Z[id]; if (!U[id] && !z.map && !z.dev && z.next && U[z.next] && Z[z.next] && Z[z.next].prev === id) { U[id] = true; more = true; } } } }
  function migrateActIds(prog) { const N = { 1: 2, 2: 6, 3: 7, 4: 8 };
    return JSON.parse(JSON.stringify(prog).replace(/(?<![A-Za-z0-9#.\-])a([1-4])(?=camp|z\d|boss|_[a-z]|"|$)/g, (m, d) => 'a' + N[d])); }
  // saves from when there were two ring slots: keep the first ring worn, the second goes to the satchel (or is sold if it is full)
  function migrateRings(p) { const e = p.equip; if (!('ring1' in e) && !('ring2' in e)) return; const a = e.ring1, b = e.ring2; delete e.ring1; delete e.ring2;
    e.ring = e.ring || a || b || null; const spare = e.ring === a ? b : e.ring === b ? a : (a || b); if (!spare) return; const i = p.bag.indexOf(null); if (i >= 0) p.bag[i] = spare; else p.gold += LW.Items.value(spare); }
  // the passive tree was rebuilt (LW.TREE.ver): refund every point for free so the build can be re-planned
  function migrateTree(p, ver) { for (const id in p.tree) if (!LW.TREE.nodes[id]) delete p.tree[id]; p.treeOrder = (p.treeOrder || []).filter(id => LW.TREE.nodes[id]);
    if (ver === LW.TREE.ver) return; const n = Object.keys(p.tree).filter(k => p.tree[k] && k !== LW.TREE.start).length;
    p.tree = { [LW.TREE.start]: true }; p.treeOrder = []; p.treePts += n; if (n) setTimeout(() => Gm.toast(LW.t('msg.treeReset', { n }), LW.UIC.goldHi, 6), 1500); }
  // start(cont, slot = last played, hc): continue that slot, or begin a new (hardcore) character in it
  Gm.start = (cont, slot, hc, name) => { Gm.noSave = false; Gm.slot = slot != null ? slot : Math.max(0, LW.Store.last()); LW.Store.setLast(Gm.slot); if (cont) Gm.continueGame(); else Gm.newGame(hc, name); LW.UI.close(); const z = G.prog.zone; Gm.travel(z && LW.ZONES[z] ? z : Gm.START, 'map'); };
  // DEBUG character (title screen button): immortal, every campaign waypoint of both routes unlocked (the map gets an A/B route toggle),
  // never saved, so no slot is touched. Use LW.dbg.level(n) / LW.dbg.gear() from the console to make it hit harder.
  Gm.startDebug = () => { Gm.noSave = true; Gm.newGame(false, 'DEBUG'); G.p.god = true; G.prog.flags.debug = 1; G.prog.flags.nightDone = 1;
    for (const id in LW.ZONES) { const z = LW.ZONES[id]; if (!z.map && !z.dev) G.prog.unlocked[id] = true; }
    // gear: a top-base rare staff and boots with every affix at its best tier and highest roll; the boots fill moveSpeed to its cap
    const I = LW.Items, ID = LW.ITEMDATA, top = Bal.tierFor(Bal.MAXLVL), mk = (base, ids) => { const it = I.gen({ base, rar: 2, ilvl: Bal.MAXLVL });
      it.aff = ids.map(id => { const a = ID.affixes[id], tier = a.curve === 'one' ? 0 : top; return { id, kind: a.kind, tier, stat: a.stat, v: I.affRange(a, tier, it.slot)[1] }; }); return it; };
    G.p.equip.weapon = mk('staff_6', ['p_incDamage', 'p_flatAll', 'p_skillAll', 's_castSpeed', 's_critChance', 's_critMulti']);
    const boots = G.p.equip.boots = mk('boots_w_6', ['p_moveSpeed', 'p_life', 's_resAll']), ms = boots.aff[0];
    ms.v = Math.max(ms.v, 60 - (boots.imp.moveSpeed || 0));   // Bal.derive clamps moveSpeed at +60%
    Gm.recalc(); refill();
    LW.UI.close(); Gm.travel(Gm.START, 'map'); };
  Gm.toEndgame = () => { G.prog.flags.nightDone = 1; G.prog.unlocked.endcamp = true; LW.UI.close(); G.mode = 'play'; Gm.travel('endcamp', 'map'); };

  // ---------------------------------------------------------- touch joystick
  LW.touchJoy = (x, y, id, move) => { if (!move) { if (G.mode !== 'play' || G.ui || x > 150 || y < 120) return false; LW.joy.id = id; LW.joy.ox = x; LW.joy.oy = y; LW.joy.x = LW.joy.y = 0; return true; }
    const dx = (x - LW.joy.ox) / 24, dy = (y - LW.joy.oy) / 24, l = Math.hypot(dx, dy); LW.joy.x = l > 1 ? dx / l : dx; LW.joy.y = l > 1 ? dy / l : dy; return true; };

  // ---------------------------------------------------------- main loop
  let last = performance.now();
  Gm.frame = now => {
    let dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now;
    if (LW.Net) LW.Net.tick(dt);
    for (let i = G.toasts.length - 1; i >= 0; i--) if ((G.toasts[i].t -= dt) <= 0) G.toasts.splice(i, 1);
    if (G.mode === 'loading') { G.load.p = Wd.stepLoad(40); if (G.load.p >= 1) enterZone(); }
    else {
      LW.UI.wantHand = false;   // UI.hov / UI.btn raise it again this frame if the mouse is over something clickable
      hotkeys();
      LW.UI.update(dt);
      if (G.mode === 'play' && (!G.ui || (LW.Net && LW.Net.on)) && !(LW.Net && LW.Net.paused)) updatePlay(dt);   // online only dialogue pauses (the whole party: js/net.js)
      else if (G.mode === 'dead') { G.deadT += dt; C.update(dt); Wd.updateWeather(dt); }
    }
    // some effects (shadow pools, burning ground...) emit particles from their draw code; while the world is paused nothing
    // moves or ages them, so they'd pile up and all burst out on unpause - drop whatever drawing added while paused
    const sim = (G.mode === 'play' && (!G.ui || (LW.Net && LW.Net.on)) && !(LW.Net && LW.Net.paused)) || G.mode === 'dead', ptN = G.pt ? G.pt.length : 0;
    LW.Render.frame();
    if (!sim && G.pt && G.pt.length > ptN) G.pt.length = ptN;
    Gm.applyCursor(!!LW.UI.wantHand);
    LW.endFrame();
  };
  function loop(now) { try { Gm.frame(now); } catch (e) { console.error(e && e.stack || e); LW.endFrame(); throw e; } finally { requestAnimationFrame(loop); } }

  // ---------------------------------------------------------- debug hooks
  LW.dbg = {
    goto(id) { Gm.travel(id, 'map'); return id; },
    level(n) { const p = G.p; const d = n - p.lvl; p.lvl = Math.max(1, Math.min(Bal.MAXLVL, n)); p.treePts = Math.max(0, p.treePts + d); p.xp = 0; for (const id of LW.SKILL_ORDER) if (S[id].unlock <= p.lvl && !S[id].primary && !p.bar.includes(id)) { const i = p.bar.findIndex((b, k) => k > 0 && !b); if (i > 0) p.bar[i] = id; } Gm.recalc(); refill(); return p.lvl; },
    gear(ilvl, rar = 2) { const p = G.p; ilvl = ilvl || p.lvl; for (const s of D.equip) p.equip[s] = LW.Items.gen({ ilvl, rar, slot: s }); Gm.recalc(); refill(); return true; },
    // kit(id): wear a real save's gear, passive tree and skill bar (js/data/dev_kits.js, URL ?kit=<id>); sets the kit's level first
    kit(id) { const k = LW.DEV_KITS && LW.DEV_KITS[id]; if (!k) { console.warn('no kit', id, Object.keys(LW.DEV_KITS || {})); return false; } const p = G.p;
      if (k.lvl && p.lvl !== k.lvl) LW.dbg.level(k.lvl); p.equip = JSON.parse(JSON.stringify(k.equip));
      const spent = Object.keys(p.tree).filter(n => p.tree[n] && n !== LW.TREE.start).length; p.tree = { [LW.TREE.start]: true }; p.treeOrder = []; p.treePts += spent;
      for (const n of k.tree) if (LW.TREE.nodes[n] && !p.tree[n]) { p.tree[n] = true; p.treeOrder.push(n); p.treePts = Math.max(0, p.treePts - 1); }   // all of them: the save had quest points a debug char lacks
      p.bar = k.bar.slice(); Gm.recalc(); refill(); return p.treeOrder.length; },
    give(o = {}) { const i = Gm.bagFree(); if (i < 0) return false; G.p.bag[i] = LW.Items.gen(Object.assign({ ilvl: G.p.lvl }, o)); return G.p.bag[i]; },
    cur(n = 5) { for (const id of D.curOrder) G.p.cur[id] = (G.p.cur[id] || 0) + n; return true; },
    gold(n = 10000) { G.p.gold += n; return G.p.gold; },
    god(on = true) { G.p.god = on; return on; },
    // dev boots: the Scorched Heels (+35% move speed) with an extra x mult on top of the stat cap, to zoop round a map ( ?zoom=2.5 )
    zoomBoots(mult = 2.5) { const it = LW.Items.gen({ ilvl: G.p.lvl, slot: 'boots', uq: 'scorchedheels' }); it.dbgSpeed = mult; G.p.equip.boots = it; Gm.recalc(); return G.p.st.moveSpeed; },
    kill() { for (const e of G.en.slice()) if (!e.boss) C.kill(e); return G.en.length; },
    killAll() { for (const e of G.en.slice()) C.kill(e); return G.en.length; },
    tp(x, y) { G.p.x = x; G.p.y = y; },
    toBoss() { const b = Wd.cur.bossSpot; for (let k = 3; k < 9; k++) { const x = b.x + k, y = b.y; if (!Wd.cur.blocked(x, y, .3)) { G.p.x = x; G.p.y = y; break; } } return true; },
    toExit() { const e = Wd.cur.exit; G.p.x = e.x; G.p.y = e.y; return true; },
    ui(n, arg) { LW.UI.open(n, arg); return G.ui; },
    autoTree(n = 99) { let k = 0; while (G.p.treePts > 0 && k < n) { const c = Object.keys(TN()).filter(Gm.canAlloc); if (!c.length) break; Gm.alloc(LW.pick(c)); k++; } return k; },
    state() { const p = G.p; return { mode: G.mode, ui: G.ui, zone: G.zid, lvl: p && p.lvl, hp: p && Math.round(p.hp), en: G.en.length, boss: G.boss && { id: G.boss.id, hp: Math.round(G.boss.hp), ph: G.boss.bs && G.boss.bs.ph } }; },
  };
  Gm.init = () => {
    LW.UI.init && LW.UI.init();
    if (Q.get('zone')) {
      Gm.noSave = Q.get('nosave') !== '0'; Gm.newGame(); const L = +Q.get('lvl') || (LW.ZONES[Q.get('zone')] || {}).lvl || 1;
      if (L > 1) LW.dbg.level(L); if (Q.get('gear')) LW.dbg.gear(L); if (Q.get('god')) G.p.god = true; if (Q.get('tree')) LW.dbg.autoTree(); if (Q.get('kit')) LW.dbg.kit(Q.get('kit'));
      // zoom: debug-speed boots; with a kit the kit's own boots get the speed instead, so its gear stays whole
      if (Q.get('zoom')) { const B = Q.get('kit') && G.p.equip.boots; if (B) { B.dbgSpeed = +Q.get('zoom') || 2.5; Gm.recalc(); } else LW.dbg.zoomBoots(+Q.get('zoom') || 2.5); }
      if (Q.get('nodlg')) for (const id in LW.ZONES) { G.prog.flags['enter_' + id] = 1; const z = LW.ZONES[id]; for (const b of [z.boss, z.mini]) if (b) G.prog.flags['intro_' + b] = 1; }
      // ?zone=a8camp&mapsig=mahjong[&tier=3][&boss=yk_suushii]: open a map of that area straight away (dev / screenshots; LW.Maps.devSig)
      if (Q.get('mapsig') && LW.Maps && LW.Maps.devSig(Q.get('mapsig'), +Q.get('tier') || 1, Q.get('boss'))) return requestAnimationFrame(loop);
      Gm.travel(Q.get('zone'), 'map');
    } else { G.mode = 'title'; LW.UI.open('title'); }
    requestAnimationFrame(loop);
  };
})();
