'use strict';
// ============================================================ LW.Net — online co-op, peer to peer (up to 4 witches)
// Transport: Trystero (js/lib/trystero_nostr.js) finds the other browsers through public Nostr relays using the 4-letter room code
// (which is also the password for the handshake); after that the game traffic goes directly between the browsers (WebRTC).
// ?net=local: tabs of one browser find each other over a BroadcastChannel instead (testing without the internet).
//
// Who runs what
//   HOST   the player who opened the room. Runs the world as in single player: monsters, brains, bosses, enemy shots, deaths.
//          Other players are AVATARS here (av.remote): stand-in bodies kept where they are. Monsters pick the nearest player
//          (js/combat.js C.withTarget runs a brain against an avatar); damage to an avatar is sent to its owner as 'hurt'.
//          Sends each guest a SNAPSHOT 15x a second: the monsters and enemy shots near that guest, and 20x a second a RECORDING of
//          what the monsters' effects draw (boss lasers, walls, rings, telegraphs: LW.REC in js/core.js), replayed on the guests.
//          Enemy shots and enemy areas are judged on the guest's own machine against its own witch (no dodging lag).
//   GUEST  runs its own witch, spells, loot, chests and saves. Its monsters are MIRRORS of the host's (e.mirror, no brain):
//          its hits are computed locally (own stats, ailments) and reported ('dmg'); the host applies them and announces kills.
//   ALL    a kill ('k') runs C.kill on every machine: everyone gets the XP, everyone rolls their OWN loot (Last Epoch style),
//          boss kills count for everyone (story flags, waypoints). Players send their state 20x a second ('st') and the look of
//          their spells: shots ('fx', harmless ghosts for the others), damage numbers, and a recording of their own spell effects.
// Travel: anyone taking an exit / waypoint asks the host ('go'); the host picks the instance seed and tells everyone ('tv');
// after a short countdown every machine loads the same instance (layouts are deterministic per seed).
// Death (softcore): you fall as a ghost; a living partner standing over you for REVIVE_T s brings you back at half life;
// if everyone is down the party respawns in the same instance. Hardcore witches die for good (and drop out of the game).
// Dialogue pause (2026-12-02): when anyone's dialogue box opens, the whole party's world stops (N.paused). The first reader to
// finish starts it again for everyone; whoever is still reading then gets GRACE_T s of grace (p.graceT: monsters don't see them,
// nothing hurts them), ending early when they close their box. Reading state rides on 'st' (rd, gr) and a prompt 'rd' on change.
// Monsters get Bal.PARTY.life / .dmg more per extra player (the host rescales live monsters when someone joins / leaves).
(function () {
  const C = LW.Combat, Bal = LW.Bal, Gm = LW.Game, AI = LW.AI, K = LW.Skills, rnd = LW.rnd;
  const G = () => LW.G;
  const GRACE_T = 5, PROTO = 3, MAX = 4, APP = 'lanternwitch-coop', REVIVE_T = 2, ST_HZ = 20, SN_HZ = 15, FR_HZ = 15, VIEW = 26;
  const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ';   // no I / L / O: codes get read out over voice chat
  const N = LW.Net = { open: false, on: false, host: false, guest: false, code: null, peers: {}, applying: false, err: null, zk: null, paused: false, rd: {} };
  N.MAX = MAX;
  N.newCode = () => Array.from(crypto.getRandomValues(new Uint32Array(4)), n => CODE_CHARS[n % CODE_CHARS.length]).join('');
  N.clean = t => String(t || '').toUpperCase().split('').filter(c => CODE_CHARS.includes(c)).join('').slice(0, 4);

  // ---------------------------------------------------------- rooms
  function trysteroRoom(code) {
    const room = window.Trystero.joinRoom({ appId: APP, password: code }, code), act = room.makeAction('m');
    const link = { self: window.Trystero.selfId, send: (m, to) => { act.send(JSON.stringify(m), to ? { target: to } : undefined).catch(() => { }); }, onMessage: () => { }, onJoin: () => { }, onLeave: () => { }, close: () => room.leave() };
    act.onMessage = (data, meta) => { let m; try { m = JSON.parse(data); } catch (_) { return; } link.onMessage(m, meta && meta.peerId); };
    room.onPeerJoin = id => link.onJoin(id); room.onPeerLeave = id => link.onLeave(id);
    return link; }
  // ?net=local: same behaviour over a BroadcastChannel (tabs of one browser, same origin)
  function localRoom(code) {
    const id = Math.random().toString(36).slice(2), ch = new BroadcastChannel('lanternwitch-coop'), peers = new Set();
    const post = p => ch.postMessage(Object.assign({ room: code, from: id }, p)), bye = () => post({ k: 'leave' });
    const link = { self: id, send: (m, to) => post({ k: 'msg', data: JSON.stringify(m), to }), onMessage: () => { }, onJoin: () => { }, onLeave: () => { },
      close: () => { bye(); ch.close(); removeEventListener('pagehide', bye); } };
    addEventListener('pagehide', bye);
    ch.onmessage = ({ data: p }) => { if (p.room !== code || p.from === id || (p.to && p.to !== id)) return;
      if (p.k === 'leave') { if (peers.delete(p.from)) link.onLeave(p.from); return; }
      if (!peers.has(p.from)) { peers.add(p.from); if (p.k === 'join') post({ k: 'here', to: p.from }); link.onJoin(p.from); }
      if (p.k === 'msg' && p.data) link.onMessage(JSON.parse(p.data), p.from); };
    setTimeout(() => post({ k: 'join' }));
    return link; }
  const openRoom = code => LW.Q.get('net') === 'local' ? localRoom(code) : trysteroRoom(code);
  const send = (m, to) => { if (N.link) N.link.send(m, to); };
  N.sendTo = send;

  // ---------------------------------------------------------- party
  const me = () => { const p = G().p; return { n: Gm.heroName(), l: p ? p.lvl : 1, hc: G().prog && G().prog.hc ? 1 : 0 }; };
  const party = () => Object.values(N.peers).filter(q => q.in);
  N.party = party;
  N.size = () => 1 + party().length;
  const sameZone = q => q.in && q.zk && q.zk === N.zk && q.av;
  function peer(id) { return N.peers[id] || (N.peers[id] = { id, in: false, name: '?', lvl: 1, hc: 0, zk: null, known: new Set(), knownP: new Set(), revT: 0, av: null }); }
  // an avatar: where another player is, as a body the monsters can fight (G().p's fields underneath, own position / state on top)
  function avatar(q) { if (q.av) return q.av; const av = q.av = { remote: true, peer: q.id, rx: 0, ry: 0, mvx: .7, mvy: .7, moving: false, dx: 1, back: false, walk: 0, cast: 0, hp: 1, mhp: 1, inv: 0, dead: false, r: .28, equip: {}, mn: [] };
    av.hurt = (amt, elem, o = {}) => { if (av.dead || av.grace || !(amt > 0) || (!o.dot && av.inv > 0)) return 0; if (!o.dot) av.inv = .3;
      send({ t: 'hurt', a: Math.round(amt * 10) / 10, el: elem, d: o.dot ? 1 : 0, pr: o.pre ? 1 : 0, s: o.src && o.src.uid }, q.id); return Math.max(1, amt); };
    // x / y written by monster code (a swap, a pull) are caught here and sent to the owner (tick); the owner's own updates go
    // through av.put and never count as a move; while a move is waiting to be sent, the owner's (older) position doesn't overwrite it
    let X = 0, Y = 0, putting = false;
    Object.defineProperty(av, 'x', { get: () => X, set: v => { X = v; if (!putting) av.moved = true; } });
    Object.defineProperty(av, 'y', { get: () => Y, set: v => { Y = v; if (!putting) av.moved = true; } });
    av.put = (x, y) => { if (av.moved) return; putting = true; av.x = x; av.y = y; putting = false; };
    if (G().p) Object.setPrototypeOf(av, G().p);
    return av; }
  // another player's minion with a body, as a target for the host's monsters (damage goes to its owner: 'mh')
  function minionAv(q, d) { const M = q.mav || (q.mav = {}); let m = M[d[0]]; if (!m) { m = M[d[0]] = { remote: true, minion: true, peer: q.id, uid: d[0], x: d[1], y: d[2], r: d[3], mvx: 0, mvy: 0, moving: false, inv: 0, dead: false };
      m.hurt = (amt, elem, o = {}) => { if (m.dead || !(amt > 0)) return 0; send({ t: 'mh', u: m.uid, a: Math.round(amt * 10) / 10, el: elem, s: o.src && o.src.uid }, q.id); return Math.max(1, amt); };
      if (G().p) Object.setPrototypeOf(m, G().p); }
    m.x = d[1]; m.y = d[2]; m.r = d[3]; m.taunt = d[4]; m.seen = true; return m; }
  // a zone def that only exists on the sender (an endgame map, a dev zone) arrives with the travel
  const adopt = (id, def) => { if (!def || LW.ZONES[id] === def) return; if (def.map && LW.Maps && LW.Maps.adopt) { if (!LW.ZONES[id] || !LW.ZONES[id].map) LW.Maps.adopt(def); } else if (!LW.ZONES[id]) LW.ZONES[id] = def; };
  const zoneKey = () => { const g = G(); return g.zid ? g.zid + '#' + (g.inst && g.inst.id === g.zid ? g.inst.seed : 0) : null; };

  // ---------------------------------------------------------- open / join / leave
  function start(code, host) { N.leave(true); N.code = code; N.host = host; N.guest = !host; N.open = true; N.err = null; N.welcomed = false; N.peers = {}; N.hostId = null;
    try { N.link = openRoom(code); } catch (e) { N.err = 'noNet'; N.open = false; N.link = null; return false; }
    N.self = N.link.self; N.link.onMessage = recv; N.link.onJoin = joined; N.link.onLeave = left; return true; }
  // host: open a room around the game you are playing
  N.openHost = () => { if (N.open) return N.code; if (!start(N.newCode(), true)) return null; N.inGame = true; N.zk = zoneKey(); N.lastN = 1; return N.code; };
  // guest: load the character in `slot`, then look for the room; the host's 'wel' puts you into its world
  N.join = (code, slot) => { Gm.noSave = false; Gm.slot = slot; LW.Store.setLast(slot); Gm.continueGame(); if (!start(code, false)) return false;
    N.findT = 30; N.status = 'find'; return true; };
  N.leave = quiet => { const was = N.open, wasGuest = N.guest && N.welcomed;
    if (N.link) { if (N.host) send({ t: 'bye', r: 'closed' }); try { N.link.close(); } catch (_) { } }
    Object.assign(N, { link: null, open: false, on: false, host: false, guest: false, welcomed: false, inGame: false, peers: {}, pend: null, hostId: null, code: null, mir: {}, prj: {}, frames: {}, paused: false, rd: {} }); const lp = G().p; if (lp) lp.graceT = 0;
    if (!was || quiet) return;
    // a guest left on its own with mirrors and no host: load a fresh solo copy of the same area
    const g = G(); if (wasGuest && g.p && (g.mode === 'play' || g.mode === 'loading') && g.zid) Gm.travel(g.zid, 'map');
    rescale(); };
  function joined(id) { if (N.guest && !N.welcomed) send({ t: 'hi', v: PROTO, ...me() }, id); }
  function left(id) { const q = N.peers[id]; if (LW.Trade) LW.Trade.left(id); delete N.peers[id]; setRd(id, false); delete N.rd[id];
    if (N.guest && id === N.hostId) { Gm.toast(LW.t('net.hostLeft'), LW.UIC.red, 5); N.leave(); return; }
    if (q && q.in) notice(LW.t('net.left', { n: q.name }), '#a0a0b0'); if (N.host && q && q.in) { Gm.toast(LW.t('net.left', { n: q.name }), LW.UIC.dim, 4); sendParty(); } }
  function sendParty() { send({ t: 'pty', h: N.self, ids: party().map(q => q.id) }); }

  // ---------------------------------------------------------- messages
  const H = {};
  function recv(m, from) { if (!m || !N.link) return; const f = H[m.t]; if (f) { try { f(m, from); } catch (e) { console.error('net ' + m.t, e); } } }
  H.hi = (m, from) => { if (!N.host) return; const q = peer(from);
    if (m.v !== PROTO) { send({ t: 'bye', r: 'version' }, from); return; }
    if (!q.in && party().length >= MAX - 1) { send({ t: 'bye', r: 'full' }, from); return; }
    q.in = true; q.name = m.n; q.lvl = m.l; q.hc = m.hc; avatar(q); q.zk = null;
    const g = G(), def = LW.ZONES[g.zid];
    send({ t: 'wel', z: { id: g.zid, seed: g.inst && g.inst.id === g.zid ? g.inst.seed : 0, def: def && (def.map || def.dev) ? def : null } }, from);
    sendParty(); Gm.toast(LW.t('net.joined', { n: m.n }), LW.UIC.goldHi, 4); notice(LW.t('net.joined', { n: m.n }), LW.UIC.goldHi); LW.snd('portal'); };
  H.wel = (m, from) => { if (!N.guest || N.welcomed) return; N.welcomed = true; N.inGame = true; N.hostId = from; N.status = null; peer(from).in = true;
    LW.UI.close(true); travelNow({ id: m.z.id, how: 'map', seed: m.z.seed, def: m.z.def }); };
  H.bye = (m, from) => { if (N.guest && (!N.hostId || from === N.hostId)) { const r = m.r || 'closed'; if (!N.welcomed) { N.err = r; N.leave(true); N.status = 'err'; } else { Gm.toast(LW.t('net.bye.' + r), LW.UIC.red, 5); N.leave(); } } };
  H.pty = (m, from) => { if (!N.guest || from !== N.hostId) return; const ids = new Set(m.ids.concat([from]));
    for (const id of ids) if (id !== N.self) { const q = peer(id); q.in = true; avatar(q); }
    for (const id in N.peers) if (!ids.has(id)) delete N.peers[id]; };
  // player state
  H.st = (m, from) => { const q = N.peers[from]; if (!q || !q.in) return; const av = avatar(q), first = q.zk !== m.zk;
    if (first && N.host) { q.known = new Set(); q.knownP = new Set(); }
    q.zk = m.zk; q.name = m.n; q.lvl = m.l; q.hc = m.hc;
    av.put(m.x, m.y); if (first || Math.hypot(av.rx - m.x, av.ry - m.y) > 4) { av.rx = m.x; av.ry = m.y; }   // x/y: latest (hits), rx/ry: smoothed (drawing)
    av.af = m.af || 0; av.tfs = m.tf ? m.tf[0] : 0; av.tfc = m.tf ? m.tf[1] : 0; av.grace = !!m.gr; setRd(from, !!m.rd);
    if (N.host) { const seen = new Set(); for (const d of m.mb || []) { minionAv(q, d); seen.add(d[0]); } for (const u in q.mav || {}) if (!seen.has(+u)) { q.mav[u].dead = true; delete q.mav[u]; } }
    const wasDead = av.dead;
    av.mvx = m.mx; av.mvy = m.my; av.moving = !!m.mv; av.dx = m.dx; av.back = !!m.b; av.walk = m.w; av.cast = m.c ? .2 : 0; av.hp = m.hp; av.mhp = m.mh; av.dead = !!m.g; av.hc = m.hc;
    if (!first && av.dead !== wasDead) { if (av.dead) { notice(LW.t(m.hc ? 'net.chatDiedHc' : 'net.chatDied', { n: m.n }), '#ff6050'); LW.snd('deny'); } else notice(LW.t('net.chatRevived', { n: m.n }), '#a0f080'); }
    if (m.i) av.inv = Math.max(av.inv, m.i); if (m.vs) q.vst = m.vs; visState(q, m.v || {}); if (m.eq) { av.equip = {}; for (const [s, base, uq] of m.eq) av.equip[s] = { base, uq: uq || undefined }; } };
  // dialogue pause: someone starts reading -> stop the world; the first to finish -> go again, grace for whoever is still reading
  function setRd(id, v) { if (!!N.rd[id] === v) return; N.rd[id] = v;
    if (v) N.paused = true;
    else if (N.paused) { N.paused = false; const p = G().p; if (p && N.rd[N.self]) p.graceT = GRACE_T; } }
  H.rd = (m, from) => { const q = N.peers[from]; if (q && q.in) setRd(from, !!m.v); };
  const reading = () => { const g = G(); return !!(g.p && g.mode === 'play' && g.ui === 'dialog'); };
  N.readers = () => Object.keys(N.rd).filter(id => N.rd[id]).map(id => id === N.self ? Gm.heroName() : (N.peers[id] && N.peers[id].name) || '?');
  // a party notice in the chat log (and a toast, so it is seen even with the log scrolled away)
  const notice = (text, col) => { if (LW.Chat && LW.Chat.sys) LW.Chat.sys(text, col); };
  // party chat (js/ui/chat.js): any member, to everyone
  H.tr = (m, from) => { const q = N.peers[from]; if (q && q.in && LW.Trade) LW.Trade.recv(m, from); };   // trading (js/ui/trade.js)
  H.chat = (m, from) => { const q = N.peers[from]; if (q && q.in && LW.Chat) LW.Chat.recv(m); };
  N.say = (name, parts) => { if (N.open) send({ t: 'chat', n: name, p: parts }); };
  H.hurt = m => { const p = G().p; if (!p || G().mode !== 'play') return; C.hitPlayer(m.a, m.el, { dot: !!m.d, pre: !!m.pr, src: m.s && N.mir[m.s] }); };
  H.tp = (m, from) => { const p = G().p; if (!N.guest || from !== N.hostId || !p || G().mode !== 'play') return; p.x = m.x; p.y = m.y; sendState(); };
  H.sl = (m, from) => { const p = G().p; if (!N.guest || from !== N.hostId || !p) return; p.slowT = Math.max(p.slowT || 0, m.t); p.slowAmt = m.a; };
  H.mh = (m, from) => { const M = LW.Minions; if (!M || from !== N.hostId) return; const mn = M.list.find(x => x.uid === m.u && !x.dead); if (mn) M.hurt(mn, m.a, m.el, m.s && N.mir[m.s]); };
  H.rev = () => { if (G().p && G().p.ghost) { Gm.revive(); Gm.toast(LW.t('net.revived'), LW.UIC.goldHi, 3); sendState(); } };
  // travel
  H.go = (m, from) => { if (!N.host || !(N.peers[from] && N.peers[from].in)) return; adopt(m.id, m.def); if (!LW.ZONES[m.id]) return; startTravel(m.id, m.how, m.def, N.peers[from].name); };
  H.tv = (m, from) => { if (N.guest && from === N.hostId) beginTravel(m); };
  // hits (host)
  H.dmg = (m, from) => { if (!N.host || m.zk !== N.zk) return; const g = G(), by = new Map(g.en.map(e => [e.uid, e])), E = ['fire', 'cold', 'light', 'shadow', 'phys'];
    for (const h of m.h) { const e = by.get(h[0]); if (!e || e.dead || e.spawnT > 0) continue; if (e.invuln) continue; const d = h[1];
      e.hp -= d; e.fl = .12; e.lastHit = g.t; e.by = from;   // the last hitter gets the on-kill effects (js/combat.js kill0)
      if (e.link && !e.link.dead) { const L = e.link, ld = Math.max(1, Math.round(d * (e.linkMul === undefined ? 1 : e.linkMul))); L.hp -= ld; L.fl = .12; L.by = from; if (L.hp <= 0) C.kill(L, E[h[2]]); }
      if (e.asleep) C.wake(e); const kb = e.boss ? .08 : (e.def.heavy ? .4 : 1); e.kx += h[3] / 10 * kb; e.ky += h[4] / 10 * kb;
      const s = e.st; if (h[6] > 0 && h[5] / 10 > s.burn) { s.burn = h[5] / 10; s.burnDps = Math.max(s.burn > 0 ? s.burnDps : 0, h[6] / 10); } if (h[7] / 10 > s.chill) { s.chill = h[7] / 10; e.chillAmt = h[8] / 100; }
      if (h[9] / 10 > s.freeze) s.freeze = h[9] / 10; if (h[10] / 10 > s.shock) s.shock = h[10] / 10;
      if (e.hp <= 0) C.kill(e, E[h[2]]); } };
  // world (guest)
  H.sn = (m, from) => { if (!N.guest || from !== N.hostId) return; applySnap(m); };
  H.k = (m, from) => { if (!N.guest || from !== N.hostId || m.zk !== N.zk || G().mode !== 'play') return; let e = N.mir[m.u];
    if (!e || e.dead) { e = mirror(m.i); if (!e) return; e.dead = false; }
    e.x = m.i.x; e.y = m.i.y; delete N.mir[m.u];
    N.applying = true; N.killMine = m.by === N.self; try { C.kill(e, m.el); } finally { N.applying = false; N.killMine = undefined; } };
  // an enemy area (blast, ground, telegraph landing) on the host: am I inside it, here?
  H.ea = (m, from) => { if (!N.guest || from !== N.hostId || m.zk !== N.zk || G().mode !== 'play') return; const p = G().p; if (C.allyAoe) C.allyAoe(m.x, m.y, m.r, m.a, m.el, m.s && N.mir[m.s]); if (Math.hypot(p.x - m.x, p.y - m.y) < m.r + .2) C.hitPlayer(m.a, m.el, { dot: !!m.d, src: m.s && N.mir[m.s] }); };
  // a guest got hit by one of the host's enemy shots: it's used up
  H.ph = (m, from) => { if (!N.host) return; const g = G(); for (const s of g.pr) if (s.nid === m.n && !s.friendly) { if (s.pierce > 0) s.pierce--; else s.l = -1; break; } };
  // effect recordings: the host's monsters (guests), anyone's own spells (everyone)
  H.fr = (m, from) => { if (m.im) { const D = dynIn[from] || (dynIn[from] = {}); for (const [id, url] of m.im) if (!D[id] && url) { const im = new Image(); im.src = url; D[id] = im; } }
    if (m.zk !== N.zk) return; if (m.k === 'e' && !(N.guest && from === N.hostId)) return; N.frames[from + m.k] = { m: unpack(m), at: G().t, from }; };  H.fx = (m, from) => { const q = N.peers[from]; if (!q || !q.in || m.zk !== N.zk || G().mode !== 'play' || !q.av) return; N.applying = true;
    try { for (const f of m.f) { if (f[0] === 'p') { const [, x, y, z, vx, vy, life, r, kind, size, c, trail] = f, s = C.shoot({ x, y, z, vx, vy, life, r, friendly: true, ghost: true, minion: true, gfx: { kind, size, c, trail: !!trail } });
          s._ph = phantomOf(q); if (K.gfxDraw[kind]) s.draw = K.gfxDraw[kind]; }
        else if (f[0] === 'C') { const [, id, x, y, ax, ay, mx, my] = f, S = LW.SKILLS[id]; if (S) asOf(q, () => { const P0 = G().p; P0.x = x; P0.y = y; P0.mvx = mx; P0.mvy = my; K.KIND[S.kind](Object.assign({ id }, S), { x: ax, y: ay }); }); }
        else if (f[0] === 'c') { const [, id, x, y] = f, S = LW.SKILLS[id]; if (S) asOf(q, () => castLook(S, x, y)); }
        else if (f[0] === 'R') { const [, id, x, y, ang, want, t] = f, S = LW.SKILLS[id]; if (S) { if (q.vis) q.vis.ch = null; asOf(q, () => K.remote.release({ sk: Object.assign({ id }, S), x, y, ang, want: want < 0 ? undefined : want, t })); } }
        else if (f[0] === 'F') { const [, k, x, y, a] = f, T = LW.TreeFx; if (T && T.look[k]) asOf(q, () => { const P0 = G().p; P0.x = x; P0.y = y; T.look[k](...a); }); }
        else if (f[0] === 'M') { if (LW.Minions) asOf(q, () => LW.Minions.look(f[1], f[2])); }
        else if (f[0] === 'n') { const [, x, y, d, crit, el] = f; C.text(x, y, d, crit ? '#ffb040' : LW.UIC.elem[el] || '#fff0a0', !!crit); }
        else if (f[0] === 'P') { const [, x, y, z, n, c, sp, life, grav] = f; C.part(x, y, z, n, c, sp, life, grav); }
        else if (f[0] === 'Q') { const [, x, y, z, vx, vy, vz, l, c, gr] = f; G().pt.push({ x, y, z, vx, vy, vz, l, c, g: gr }); }
        else if (f[0] === 'S') { const [, name, o, at] = f, p = G().p; let v = 1; if (at && p) { const d = Math.hypot(at[0] - p.x, at[1] - p.y); v = Math.max(0, 1 - d / 16) * .7; } if (v > .05) LW.snd(name, Object.assign({}, o || {}, { vol: ((o && o.vol) || 1) * v })); }
        else if (f[0] === 'T') Gm.toast(f[1], f[2] || undefined, f[3] || undefined);
        else if (f[0] === 'X') C.text(f[1], f[2], f[3], f[4], !!f[5]);
        else if (f[0] === 'K') C.shake(f[1]); } }
    finally { N.applying = false; } };

  // ---------------------------------------------------------- travel
  const travel0 = Gm.travel;
  Gm.travel = (id, how, o) => { if (!N.on || N.applying) return travel0(id, how, o);
    const def = LW.ZONES[id], d = def && (def.map || def.dev) ? def : null;
    if (N.host) startTravel(id, how, d, Gm.heroName()); else send({ t: 'go', id, how, def: d }, N.hostId); };
  function startTravel(id, how, def, by) { if (N.pend) return; const g = G(), seed = how === 'respawn' && g.inst && g.inst.id === id ? g.inst.seed : 1 + ((Math.random() * 1e9) | 0);
    const m = { t: 'tv', id, how, seed, def, by, delay: how === 'respawn' ? 2 : 3 }; send(m); beginTravel(m); }
  function beginTravel(m) { adopt(m.id, m.def); N.pend = { m, t: m.delay }; LW.snd('portal'); }
  function travelNow(m) { adopt(m.id, m.def); const g = G(); if (!g.p) return;
    if (g.mode === 'dead') return;   // a fallen hardcore witch stays dead
    if (g.ui) LW.UI.close(true); N.applying = true; try { travel0(m.id, m.how, { seed: m.seed }); } finally { N.applying = false; } }
  N.entered = () => { N.zk = zoneKey(); N.mir = {}; N.prj = {}; N.frames = {}; if (N.host) for (const q of party()) { q.known = new Set(); q.knownP = new Set(); } if (N.open) sendState(); };

  // ---------------------------------------------------------- host: monsters fight whoever is nearest
  const bodies = () => { const out = [], p = G().p; if (p && !p.ghost && p.hp > 0 && !(p.graceT > 0)) out.push(p); for (const q of party()) if (sameZone(q) && !q.av.dead && !q.av.grace) out.push(q.av); return out; };
  const hidden = () => { const p = G().p; return (p && p.graceT > 0) || party().some(q => sameZone(q) && q.av && q.av.grace); };
  N.nearDist = e => { let d = 1e9; for (const b of bodies()) d = Math.min(d, Math.hypot(b.x - e.x, b.y - e.y)); return d; };
  function pick(e) { const g = G(), cur = e.ntg, ok = cur && (cur.remote ? !cur.dead && !cur.grace && sameZone(N.peers[cur.peer] || {}) : cur === g.p && !cur.ghost && !(cur.graceT > 0));
    if (ok && g.t < (e.ntgT || 0)) return cur; e.ntgT = g.t + (e.boss ? 2.5 : .5);
    let best = null, bd = 1e9; for (const b of bodies()) { const d = Math.hypot(b.x - e.x, b.y - e.y) * (b === cur ? .8 : 1); if (d < bd) { bd = d; best = b; } }
    // other players' minions (bosses always want a witch): like js/minions.js, a decoy inside its taunt counts as 3x nearer
    if (!e.boss) for (const q of party()) if (sameZone(q)) for (const u in q.mav || {}) { const m = q.mav[u], d = Math.hypot(m.x - e.x, m.y - e.y); if (d > 8) continue;
      const sc = (m.taunt && d < m.taunt ? d * .33 : d * 1.15) * (m === cur ? .8 : 1); if (sc < bd) { bd = sc; best = m; } }
    return e.ntg = best; }
  const hostWorld = () => N.host && N.on;
  const fight = upd => (e, dt, d) => { if (!hostWorld()) return upd(e, dt, d); const t = pick(e); if (!t && hidden()) { e.moving = false; return; }   // everyone it could see is in grace: it loses them
    if (!t || !t.remote) return upd(e, dt, t ? Math.hypot(t.x - e.x, t.y - e.y) : d);
    return C.withTarget(t, () => upd(e, dt, Math.hypot(t.x - e.x, t.y - e.y))); };
  AI.update = fight(AI.update);
  if (LW.Boss) LW.Boss.update = fight(LW.Boss.update);
  // enemy areas / shots / ground that reach the other players (js/combat.js calls these on the host)
  // (each guest judges these against its own witch: H.ea; enemy shots: snapshots + js/combat.js updProj)
  N.aoeOthers = (x, y, r, dmg, elem, o = {}) => { for (const q of party()) if (sameZone(q) && !q.av.dead && Math.hypot(q.av.x - x, q.av.y - y) < r + 6)
    send({ t: 'ea', zk: N.zk, x: r2(x), y: r2(y), r: r2(r), a: Math.round(dmg * 10) / 10, el: elem, d: o.dot ? 1 : 0, s: o.src && o.src.uid }, q.id); return false; };
  // party scaling: life (and a little damage) per extra player; rescaled live when someone joins or leaves
  const lifeM = n => 1 + Bal.PARTY.life * (n - 1), dmgM = n => 1 + Bal.PARTY.dmg * (n - 1);
  N.scaleEnemy = e => { const n = N.host && N.on ? N.size() : 1; e.pn = n; if (n > 1) { e.mhp = Math.round(e.mhp * lifeM(n)); e.hp = e.mhp; e.dmg *= dmgM(n); } };
  function rescale() { const g = G(), n = N.host && N.on ? N.size() : 1; for (const e of g.en || []) { if (e.mirror || !e.pn || e.pn === n) continue; const f = lifeM(n) / lifeM(e.pn), fd = dmgM(n) / dmgM(e.pn); e.mhp = Math.round(e.mhp * f); e.hp = Math.max(1, e.hp * f); e.dmg *= fd; e.pn = n; } N.lastN = n; }
  // kills (host -> guests)
  N.killed = (e, el) => { if (!N.on) return; const i = info(e); i.x = e.x; i.y = e.y; for (const q of party()) if (sameZone(q)) send({ t: 'k', zk: N.zk, u: e.uid, el, i, by: e.by || N.self }, q.id); };

  // ---------------------------------------------------------- host -> guest snapshots
  const r2 = v => Math.round(v * 100) / 100;
  const info = e => ({ u: e.uid, id: e.id, l: e.lvl, r: e.rar, n: e.name, m: e.mods && e.mods.length ? e.mods : undefined, rad: r2(e.r), res: e.res, mn: e.minion ? 1 : 0, nl: e.noLoot ? 1 : 0, mb: e.mapBoss ? 1 : 0, b: e.boss ? 1 : 0 });
  const flags = e => (e.moving ? 1 : 0) | (e.st.freeze > 0 ? 2 : 0) | (e.st.chill > 0 ? 4 : 0) | (e.st.shock > 0 ? 8 : 0) | (e.st.burn > 0 ? 16 : 0) | (e.asleep ? 32 : 0) | (e.hide ? 64 : 0) | (e.invuln ? 128 : 0)
    | (e.faded ? 256 : 0) | (e.atkAnim > 0 ? 512 : 0) | (e.spawnT > 0 ? 1024 : 0) | (e.fl > 0 ? 2048 : 0) | (e.feign ? 4096 : 0) | (e.anointed ? 8192 : 0);
  let nid = 0;
  // curses live on the host's monsters (everyone's damage reads them): [id, seconds left, eff, elem]
  const curses = e => { if (!e.curses) return 0; const t = G().t, L = e.curses.filter(c => c.t > t); return L.length ? L.map(c => [c.id, r2(c.t - t), c.eff, c.elem]) : 0; };
  function snapFor(q) { const g = G(), av = q.av, V2 = VIEW * VIEW, E = [], NE = [], P = [], NP = [], seen = new Set(), seenP = new Set();
    for (const e of g.en) { if (e.dead) continue; if (!e.boss && (e.x - av.x) ** 2 + (e.y - av.y) ** 2 > V2) continue; seen.add(e.uid);
      if (!q.known.has(e.uid)) NE.push(Object.assign(info(e), { x: r2(e.x), y: r2(e.y) }));
      const ps = e.pose; E.push([e.uid, r2(e.x), r2(e.y), Math.round(e.hp), e.mhp, e.face, flags(e), r2(e.z || 0), ps ? [r2(ps.sx), r2(ps.sy), r2(ps.rot || 0), Math.round(ps.ox || 0), Math.round(ps.oy || 0), r2(ps.a === undefined ? 1 : ps.a)] : 0, e.sprAlt || 0, curses(e)]); }
    for (const s of g.pr) { if (s.friendly || s.ghost) continue; if ((s.x - av.x) ** 2 + (s.y - av.y) ** 2 > 400) continue; s.nid = s.nid || ++nid; seenP.add(s.nid);
      if (!q.knownP.has(s.nid)) NP.push([s.nid, r2(s.r), s.elem, s.gfx.kind, s.gfx.size, s.gfx.c, s.gfx.trail ? 1 : 0, Math.round((s.dmg || 0) * 10) / 10, s.src && s.src.uid || 0, s.draw ? 1 : 0]);
      P.push([s.nid, r2(s.x), r2(s.y), r2(s.z), r2(s.vx), r2(s.vy)]); }
    q.known = seen; q.knownP = seenP;
    return { t: 'sn', zk: N.zk, e: E, ne: NE, p: P, np: NP }; }

  // ---------------------------------------------------------- guest: mirrors of the host's monsters
  N.mir = {}; N.prj = {};
  function mirror(i) { const def = LW.ENEMIES[i.id] || LW.BOSSES[i.id]; if (!def) return null;
    return { uid: i.u, id: i.id, def, x: i.x, y: i.y, tx: i.x, ty: i.y, lvl: i.l, rar: i.r, boss: !!i.b, hp: 1, mhp: 1, dmg: 0, sp: 0, r: i.rad || .32, res: i.res || {}, fl: 0, kx: 0, ky: 0,
      st: { burn: 0, burnDps: 0, chill: 0, freeze: 0, shock: 0 }, asleep: false, seen: true, spawnT: 0, ph: rnd(6.283), face: 1, ai: {}, bs: { q: [] }, mods: i.m || [], name: i.n,
      minion: !!i.mn, noLoot: !!i.nl, mapBoss: !!i.mb, mirror: true, dead: false }; }
  function applySnap(m) { const g = G(); if (m.zk !== N.zk || g.mode !== 'play') return;
    for (const i of m.ne) { const old = N.mir[i.u]; if (old && !old.dead) continue; const e = mirror(i); if (!e) continue; N.mir[i.u] = e; g.en.push(e); if (e.boss && !e.def.mini) g.boss = e; }
    const seen = new Set();
    for (const r of m.e) { const e = N.mir[r[0]]; if (!e || e.dead) continue; seen.add(e);
      e.tx = r[1]; e.ty = r[2]; if (Math.hypot(e.x - e.tx, e.y - e.ty) > 3) { e.x = e.tx; e.y = e.ty; }
      e.hp = Math.max(1, r[3]); e.mhp = r[4]; e.face = r[5]; const f = r[6];
      e.moving = !!(f & 1); e.st.freeze = f & 2 ? FLAG : 0; e.st.chill = f & 4 ? FLAG : 0; e.st.shock = f & 8 ? FLAG : 0; e.st.burn = f & 16 ? FLAG : 0; e.asleep = !!(f & 32); e.hide = !!(f & 64); e.invuln = !!(f & 128);
      e.faded = !!(f & 256); e.atkAnim = f & 512 ? .2 : 0; e.spawnT = f & 1024 ? .3 : 0; if (f & 2048) e.fl = Math.max(e.fl, .08); e.feign = !!(f & 4096); e.anointed = !!(f & 8192);
      e.z = r[7]; mirrorCurses(e, r[10]); if (e.boss && !e.asleep && !e.introDone) { e.introDone = true; Gm.bossWake(e); } const ps = r[8]; e.pose = ps ? { sx: ps[0], sy: ps[1], rot: ps[2], ox: ps[3], oy: ps[4], a: ps[5] } : null; e.sprAlt = r[9] || undefined; }
    for (const u in N.mir) { const e = N.mir[u]; if (!seen.has(e)) { e.dead = true; delete N.mir[u]; } }   // out of view (or gone): dropped quietly
    // enemy shots: the host's, moved here between snapshots by their speed
    for (const a of m.np) { const [id, r, elem, kind, size, c, trail, dmg, src, cd] = a; if (N.prj[id]) continue;
      const s = { x: 0, y: 0, vx: 0, vy: 0, life: 9, l: 9, r, z: .7, friendly: false, net: id, elem, dmg, src: src ? N.mir[src] : null, pierce: 0, chain: 0, kb: 0, gfx: { kind, size, c: c || C.COL[elem] || C.COL.fire, trail: !!trail }, hitSet: new Set() };
      if (cd) { s.draw = () => { }; s.gfx.light = null; s.gfx.trail = false; }   // its look comes with the host's recording
      N.prj[id] = s; g.pr.push(s); }
    const seenP = new Set();
    for (const a of m.p) { const s = N.prj[a[0]]; if (!s) continue; seenP.add(a[0]); s.x = a[1]; s.y = a[2]; s.z = a[3]; s.vx = a[4]; s.vy = a[5]; s.l = 9; }
    for (const id in N.prj) if (!seenP.has(+id)) { N.prj[id].l = -1; delete N.prj[id]; } }
  // the host's list wins, but a curse I just put on (not yet echoed back) stays for a moment
  function mirrorCurses(e, L) { const g = G(), old = e.curses || [], out = [];
    for (const c of L || []) { const o = old.find(x => x.id === c[0]); out.push({ id: c[0], t: g.t + c[1], eff: c[2], elem: c[3], ph: o ? o.ph : rnd(6) }); }
    for (const o of old) if (o.mine && g.t - o.mine < .6 && !out.some(c => c.id === o.id)) out.push(o);
    e.curses = out.length ? out : undefined; }
  const applyCurse0 = K.applyCurse;
  K.applyCurse = (e, sk) => { applyCurse0(e, sk); if (!N.on || N.applying || !e.curses) return; const c = e.curses.find(x => x.id === sk.id); if (!c) return;
    if (e.mirror) { c.mine = G().t; send({ t: 'cu', u: e.uid, id: c.id, r: r2(c.t - G().t), eff: c.eff, el: c.elem, lim: 1 + (G().p.st.raw.curseLimit || 0) }, N.hostId); } };
  H.cu = (m, from) => { if (!N.host) return; const g = G(), e = g.en.find(x => x.uid === m.u && !x.dead); if (!e) return;
    e.curses = (e.curses || []).filter(c => c.id !== m.id && c.t > g.t); e.curses.push({ id: m.id, t: g.t + m.r, eff: m.eff, elem: m.el, ph: rnd(6) }); while (e.curses.length > (m.lim || 1)) e.curses.shift(); };   // the caster's limit: one curse per enemy by default
  N.shotHit = s => { if (s.net) { send({ t: 'ph', n: s.net }, N.hostId); delete N.prj[s.net]; } };
  N.mirrorUpdate = (e, dt) => { const k = Math.min(1, dt * 12); e.x += (e.tx - e.x) * k; e.y += (e.ty - e.y) * k; e.fl -= dt; if (e.atkAnim > 0) e.atkAnim -= dt; };
  // a guest's hit on a mirror -> the host (batched; ailments as the guest's own hit left them on the mirror)
  let dmgQ = [];
  const FLAG = .999, av_ = v => v === FLAG ? 0 : v;   // FLAG: "the host says it has this ailment" (snapshot), not something this hit applied
  const EI = { fire: 0, cold: 1, light: 2, shadow: 3, phys: 4 };
  N.reportHit = (e, d, elem, o) => { const s = e.st;
    dmgQ.push([e.uid, Math.round(d), EI[elem] || 0, Math.round((o.kx || 0) * 10), Math.round((o.ky || 0) * 10), Math.round(av_(s.burn) * 10), Math.round((s.burnDps || 0) * 10), Math.round(av_(s.chill) * 10), Math.round((e.chillAmt || 0) * 100), Math.round(av_(s.freeze) * 10), Math.round(av_(s.shock) * 10)]); };

  // ---------------------------------------------------------- everyone: what my spells look like, as EVENTS + STATE (not pixels)
  // A cast is sent as "skill X from (x, y) at (ax, ay)" ('C'); every other machine re-runs that skill on my stand-in as a PHANTOM
  // (js/combat.js C.asPhantom: full looks - shots, bursts, particles, sounds, rifts that bend my ghost shots - and nothing counts).
  // Things that live on and move on my machine are sent as a few numbers with my state 20x a second (minions, clones, the channel I'm
  // holding, my vortex, beam, barrier) and drawn there by the skills' own draw code (K.remote, LW.Minions.remote, K.vortexDl).
  let fxQ = [];
  const KIND = K.KIND, NOPH = { clone: 1, minion: 1, channel: 1, vortex: 1, beam: 1, buff: 1, heal: 1 };   // lasting: sent as state, not re-run
  for (const k in KIND) { const f = KIND[k]; KIND[k] = (sk, a) => { const p = G().p, x = p.x, y = p.y, mx = p.mvx || 0, my = p.mvy || 0, r = f(sk, a);
    if (r !== false && N.on && !N.applying && !C.phantom && a) { const to = k === 'blink' ? G().p : a;   // a blink: where it landed (its direction came from my mouse)
      fxQ.push([NOPH[k] ? 'c' : 'C', sk.id, r2(x), r2(y), r2(to.x), r2(to.y), r2(mx), r2(my)]); } return r; }; if (f.can) KIND[k].can = f.can; if (f.autoAim) KIND[k].autoAim = f.autoAim; }   // keep a kind's dry-run check (blink) + auto-cast spot (rifts)
  // letting a channel go (Inferno erupts, Snapshot snaps): the same eruptions / snap there
  const rel0 = K.chanRelease; K.chanRelease = () => { const c = K.chan; if (c && N.on && !N.applying && !C.phantom) fxQ.push(['R', c.sk.id, r2(c.x), r2(c.y), r2(c.ang), c.want === undefined || c.want === Infinity ? -1 : r2(c.want), r2(c.t)]); return rel0(); };
  // tree mechanic looks (Frost Nova, Phoenix, Pain Bank, Cinderwalker, Arc Lash...: js/treefx.js TF.look)
  if (LW.TreeFx) LW.TreeFx.emit = (k, a) => { const p = G().p; if (N.on && !N.applying && !C.phantom && p && fxQ.length < 200) fxQ.push(['F', k, r2(p.x), r2(p.y), a.map(v => typeof v === 'number' ? r2(v) : Array.isArray(v) ? v.map(w => w.map(r2)) : v)]); };
  // my minions' attack looks (slams, bites, spore bursts)
  if (LW.Minions) LW.Minions.emit = (k, a) => { if (N.on && !N.applying && !C.phantom) fxQ.push(['M', k, a.map(r2)]); };
  // shots that aren't part of a cast (my minions' spit): as ghosts
  const shoot0 = C.shoot; C.shoot = o => { const s = shoot0(o); if (N.on && !N.applying && !C.phantom && s.minion && fxQ.length < 200)
    fxQ.push(['p', r2(s.x), r2(s.y), r2(s.z), r2(s.vx), r2(s.vy), r2(s.life), r2(s.r), s.gfx.kind, s.gfx.size, s.gfx.c, s.gfx.trail ? 1 : 0]); return s; };
  let numN = 0; N.num = (e, d, crit, el) => { if (N.applying || C.phantom || numN >= 30) return; numN++; fxQ.push(['n', r2(e.x), r2(e.y), d, crit ? 1 : 0, el]); };
  // the stand-in a phantom runs on: another player's avatar with its own position and THEIR stats (area, duration, projectiles...)
  function phantomOf(q) { const ph = q.ph || (q.ph = { owner: q.id, p: null }), av = avatar(q);
    if (!ph.p || Object.getPrototypeOf(ph.p) !== av) { ph.p = Object.create(av); for (const k of ['x', 'y']) Object.defineProperty(ph.p, k, { value: 0, writable: true, enumerable: true }); }
    const mine = G().p; ph.me = mine; ph.p.st = q.vst ? Object.assign({}, mine.st, q.vst, { raw: Object.assign({}, q.vst.raw) }) : mine.st; ph.p.x = av.rx; ph.p.y = av.ry; return ph; }
  const asOf = (q, fn) => { const ph = phantomOf(q); N.applying = true; try { return C.asPhantom(ph, fn); } catch (e) { console.error('phantom', e); } finally { N.applying = false; } };
  // ---- the monsters' side (host -> guests): particles, sounds, toasts, floating words, screen shakes made by monster code
  const shareable = () => N.on && N.host && !N.applying && !C.noShare && !C.phantom && C.enemyCtx > 0 && G().mode === 'play';
  let budget = { P: 0, Q: 0, S: 0, X: 0 };
  const part0 = C.part; let inPart = 0;
  C.part = (x, y, z, n, c, sp = 2, life = .5, grav = 0) => { if (shareable() && budget.P++ < 30) fxQ.push(['P', r2(x), r2(y), r2(z), n, c, r2(sp), r2(life), r2(grav)]);
    inPart++; try { return part0(x, y, z, n, c, sp, life, grav); } finally { inPart--; } };
  function hookPt() { const g = G(), a = g.pt; if (!a || a._net) return; a._net = 1;
    a.push = function (...items) { if (!inPart && shareable()) for (const q of items) { if (budget.Q++ >= 40) break; fxQ.push(['Q', r2(q.x), r2(q.y), r2(q.z), r2(q.vx), r2(q.vy), r2(q.vz), r2(q.l), q.c, r2(q.g || 0)]); }
      return Array.prototype.push.apply(this, items); }; }
  const NOSND = new Set(['ui', 'pick', 'gold', 'item', 'rare', 'equip', 'deny', 'level', 'craft', 'hit', 'kill', 'hurt', 'drink', 'heal', 'die', 'portal', 'warn']);
  const snd0 = LW.snd;
  LW.snd = (name, o) => { const ph = C.phantom;
    if (ph && ph.me) { const d = Math.hypot(ph.p.x - ph.me.x, ph.p.y - ph.me.y), v = Math.max(0, 1 - d / 16) * .7; if (v < .05) return; return snd0(name, Object.assign({}, o || {}, { vol: ((o && o.vol) || 1) * v })); }   // another player's spell: quieter with distance
    if (shareable() && !NOSND.has(name) && budget.S++ < 6) fxQ.push(['S', name, o || 0, 0]); return snd0(name, o); };
  const toast0 = Gm.toast; Gm.toast = (s, c, t) => { if (shareable()) fxQ.push(['T', s, c || 0, t || 0]); return toast0(s, c, t); };
  const text0 = C.text; C.text = (x, y, s, c, big) => { if (shareable() && budget.X++ < 20) fxQ.push(['X', r2(x), r2(y), String(s), c, big ? 1 : 0]); return text0(x, y, s, c, big); };
  const shake0 = C.shake; C.shake = v => { if (shareable()) fxQ.push(['K', r2(v)]); return shake0(v); };
  const frame0 = LW.Render.frame; LW.Render.frame = () => { C.noShare++; try { frame0(); } finally { C.noShare--; } };

  // ---------------------------------------------------------- my state -> everyone
  let eqKey = '', eqT = 0, vsKey = '', vsT = 0;
  const VRAW = ['projCount', 'projSpeed', 'pierce', 'chain', 'ks_echo', 'cloneCount', 'minionCount', 'curseLimit', 'curseEffect', 'ks_bloodMagic'];
  // tree mechanics the others draw on me (js/treefx.js): [Souls, Static]
  const tfOf = p => { const T = LW.TreeFx, r = p.st.raw; if (!T || !p.tf) return 0; const s = p.tf, a = r.ks_soulHarvest ? s.souls : 0, b = r.ks_staticCharge ? Math.floor(s.stat) : 0; return a || b ? [a, b] : 0; };
  function sendState() { const g = G(), p = g.p; if (!p || !N.link || !N.inGame) return; const M = LW.Minions;
    const m = { t: 'st', zk: N.zk, x: r2(p.x), y: r2(p.y), mx: r2(p.mvx || 0), my: r2(p.mvy || 0), mv: p.moving ? 1 : 0, dx: p.dx, b: p.back ? 1 : 0, w: r2(p.walk || 0), c: p.cast > 0 ? 1 : 0,
      hp: Math.round(p.hp), mh: Math.round(p.st.maxLife), g: p.ghost || g.mode === 'dead' || p.hp <= 0 ? 1 : 0, hc: g.prog && g.prog.hc ? 1 : 0, i: p.inv > .3 ? r2(p.inv) : 0, n: Gm.heroName(), l: p.lvl, rd: reading() ? 1 : 0, gr: p.graceT > 0 ? 1 : 0,
      tf: tfOf(p), af: (p.ail && p.ail.freeze > 0 ? 1 : 0) | (p.ail && p.ail.chill > 0 ? 2 : 0) | (p.ail && p.ail.burn > 0 ? 4 : 0) | (p.ail && p.ail.shock > 0 ? 8 : 0),
      mb: M ? M.list.filter(x => !x.dead && x.body && !x.sw).slice(0, 12).map(x => [x.uid, r2(x.x), r2(x.y), r2(x.r), x.kind === 'decoy' ? x.sk.params.taunt : 0]) : [] };
    // what my lasting spells are doing right now (drawn by the others, see above)
    const v = m.v = {};
    if (M && M.list.length) v.mn = M.list.filter(x => !x.dead).slice(0, 16).map(x => [x.uid, x.id, r2(x.x), r2(x.y), r2(x.z || 0), x.face, (x.moving ? 1 : 0) | (x.atk > 0 ? 2 : 0) | (x.sw ? 4 : 0), r2(x.wind || 0), r2(x.sa || 0), Math.round(x.hp), Math.round(x.mhp), x.t === Infinity ? -1 : r2(x.t), r2(x.max || 0)]);
    if (K.clones && K.clones.length) v.cl = K.clones.map(c => [r2(c.x), r2(c.y), r2(c.t), r2(c.max), c.face || 1]);
    const ch = K.chan; if (ch) v.ch = [ch.sk.id, r2(ch.x), r2(ch.y), r2(ch.ang), ch.want === undefined || ch.want === Infinity ? -1 : r2(ch.want), r2(ch.t)];
    const vx = K.vortex; if (vx && vx.st.length) v.vx = [vx.sk.id, r2(vx.a), vx.st.map(q => [r2(q.t), r2(q.age)])];
    if (K.beam && K.beam.tgt && !K.beam.tgt.dead) v.bm = K.beam.tgt.uid;
    if (p.barrier > 0) v.br = 1;
    // my stats that change how my spells look (area, duration, extra projectiles...): when they change, and every 2 s
    const raw = {}; for (const k of VRAW) if (p.st.raw[k]) raw[k] = p.st.raw[k]; const vs = { areaMult: r2(p.st.areaMult), durMult: r2(p.st.durMult), castMult: r2(p.st.castMult), raw }, vk = JSON.stringify(vs);
    if (vk !== vsKey || (vsT -= 1 / ST_HZ) <= 0) { vsKey = vk; vsT = 2; m.vs = vs; }
    const ek = Object.entries(p.equip).map(([s, it]) => it ? s + ':' + (it.uq || it.base) : '').join('|');
    if (ek !== eqKey || (eqT -= 1 / ST_HZ) <= 0) { eqKey = ek; eqT = 2; m.eq = Object.entries(p.equip).filter(([, it]) => it).map(([s, it]) => [s, it.base, it.uq || 0]); }
    send(m); }
  N.died = () => sendState();

  // ---------------------------------------------------------- per frame
  let stT = 0, snT = 0, wipeT = 0, frT = 0;
  N.tick = dt => { if (!N.link) return; const g = G();
    if (N.inGame && g.mode === 'title') { N.leave(true); return; }   // back at the title (saved and quit, or a hardcore death)
    if (N.guest && !N.welcomed) { if ((N.findT -= dt) <= 0) { N.err = 'notFound'; N.status = 'err'; N.leave(true); } return; }
    N.on = N.open && (N.guest ? N.welcomed : party().length > 0);
    if (!N.on) { N.paused = false; N.rd = {}; if (g.p) g.p.graceT = 0; }
    else { const r = reading(); if (r !== !!N.rd[N.self]) { send({ t: 'rd', v: r ? 1 : 0 }); setRd(N.self, r); }
      if (N.paused && !Object.values(N.rd).some(Boolean)) N.paused = false;   // nobody reading any more (a lost message, someone left)
      const p = g.p; if (p && p.graceT > 0) { p.graceT = r ? Math.max(0, p.graceT - dt) : 0; } }
    for (const q of party()) { const av = q.av; if (!av) continue; if (g.p && Object.getPrototypeOf(av) !== g.p) Object.setPrototypeOf(av, g.p);
      // monster code moved this player (a position swap, a pull) or slowed them: tell them (on the host only the stand-in moved)
      if (av.moved) { av.moved = false; if (N.host) send({ t: 'tp', x: r2(av.x), y: r2(av.y) }, q.id); }
      if (N.host && Object.prototype.hasOwnProperty.call(av, 'slowT')) { if (av.slowT > 0) send({ t: 'sl', t: r2(av.slowT), a: r2(av.slowAmt || .4) }, q.id); delete av.slowT; delete av.slowAmt; }
      const k = Math.min(1, dt * 14); av.rx += (av.x - av.rx) * k; av.ry += (av.y - av.ry) * k; av.inv = Math.max(0, av.inv - dt);
      for (const u in q.mav || {}) { const mv = q.mav[u]; if (g.p && Object.getPrototypeOf(mv) !== g.p) Object.setPrototypeOf(mv, g.p); } }
    if (N.host && N.lastN !== N.size()) rescale();
    if (LW.Trade) LW.Trade.tick(dt);
    if (N.pend && (N.pend.t -= dt) <= 0) { const m = N.pend.m; N.pend = null; travelNow(m); }
    if ((stT -= dt) <= 0) { stT = 1 / ST_HZ; sendState(); }
    if (N.on && g.mode === 'play') {
      hookPt(); visTick(dt); if (fxQ.length) { send({ t: 'fx', zk: N.zk, f: fxQ }); fxQ = []; }
      if ((frT -= dt) <= 0) { frT = 1 / FR_HZ; numN = 0; budget = { P: 0, Q: 0, S: 0, X: 0 }; recordAndSend(); }
      if (dmgQ.length && N.guest) { send({ t: 'dmg', zk: N.zk, h: dmgQ }, N.hostId); dmgQ = []; }
      if (N.host && (snT -= dt) <= 0) { snT = 1 / SN_HZ; for (const q of party()) if (sameZone(q)) send(snapFor(q), q.id); }
      // reviving: stand over a fallen partner
      const p = g.p, alive = p && !p.ghost && p.hp > 0;
      for (const q of party()) { const av = q.av; if (!sameZone(q) || !av.dead || av.hc || !alive || Math.hypot(av.x - p.x, av.y - p.y) > 1.4) { q.revT = Math.min(0, q.revT + dt); continue; }
        q.revT += dt; if (q.revT >= REVIVE_T) { q.revT = -2; send({ t: 'rev' }, q.id); } }
      // the whole party down: everyone respawns in the same instance
      if (N.host && !N.pend) { const down = (!p || p.ghost || p.hp <= 0) && party().every(q => !sameZone(q) || q.av.dead);
        wipeT = down ? wipeT + dt : 0; if (wipeT > 1.5) { wipeT = 0; Gm.toast(LW.t('net.wipe'), LW.UIC.red, 3); notice(LW.t('net.wipe'), '#ff6050'); startTravel(g.zid, 'respawn', null, ''); } } }
    else { fxQ = []; dmgQ = []; } };

  // ---------------------------------------------------------- effect recordings (LW.REC)
  // A recorder stands in for the canvas while effects draw: LW's draw helpers (js/core.js) and the canvas calls they make become
  // compact commands in SCREEN space. The receiver replays them shifted by the difference between the two cameras (same zone,
  // same layout, so screen = world projection - camera). Sprites are sent as '<sprite id>.<frame list>.<index>'; other images skipped.
  const r1 = v => typeof v === 'number' ? Math.round(v) : v;   // screen pixels: whole numbers (alpha / angles / scales keep decimals)
  let imgIdx = new WeakMap(), imgMiss = new WeakSet(), idxAt = -1;
  const FIELDS = ['f', 'ff', 'wh', 'whf', 'gf', 'gff'];
  function imgKey(img) { let k = imgIdx.get(img); if (k) return k; if (imgMiss.has(img)) return null;
    const n = Object.keys(LW.SPR).length; if (n !== idxAt) { idxAt = n; for (const id in LW.SPR) { const S = LW.SPR[id]; for (const f of FIELDS) if (Array.isArray(S[f])) S[f].forEach((c, i) => { if (c && typeof c === 'object') imgIdx.set(c, id + '.' + f + '.' + i); }); } }
    k = imgIdx.get(img); if (!k) imgMiss.add(img); return k || null; }
  function imgOf(k) { const [id, f, i] = k.split('.'), S = LW.SPR[id]; return S && S[f] && S[f][+i]; }
  function recorder() { const L = [], st = []; let fs = null, a = 1, gco = 'source-over', ea = 1, eg = 'source-over';
    const sync = () => { if (r.globalAlpha !== ea) { ea = r.globalAlpha; L.push(['a', Math.round(ea * 100)]); } if (r.globalCompositeOperation !== eg) { eg = r.globalCompositeOperation; L.push(['g', eg]); } };
    const r = { globalAlpha: 1, globalCompositeOperation: 'source-over', fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, imageSmoothingEnabled: false,
      cmd(name, ...v) { sync(); L.push([name, ...v.map(r1)]); },
      take() { const out = L.splice(0); st.length = 0; ea = 1; eg = 'source-over'; r.globalAlpha = 1; r.globalCompositeOperation = 'source-over'; fs = null; return out; },
      fillRect(x, y, w, h) { sync(); if (r.fillStyle !== fs) { fs = r.fillStyle; L.push(['fs', fs]); } L.push(['fr', r1(x), r1(y), r1(w), r1(h)]); },
      drawImage(img, ...v) { const k = imgRef(img); if (!k) return; sync(); L.push(['img', k, ...v.map(r1)]); },
      save() { st.push([r.globalAlpha, r.globalCompositeOperation, r.fillStyle, ea, eg, fs]); L.push(['sv']); },
      restore() { const s = st.pop(); if (s) [r.globalAlpha, r.globalCompositeOperation, r.fillStyle, ea, eg, fs] = s; L.push(['rs']); },
      translate(x, y) { L.push(['tr', r1(x), r1(y)]); }, rotate(v) { L.push(['ro', Math.round(v * 1000) / 1000]); }, scale(x, y) { L.push(['sc', Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000]); },
      beginPath() { L.push(['bp']); }, closePath() { L.push(['cp']); }, rect(...v) { L.push(['rect', ...v.map(r1)]); }, ellipse(...v) { L.push(['elp', ...v.map(r2)]); }, arc(...v) { L.push(['arc', ...v.map(r2)]); },
      moveTo(x, y) { L.push(['mt', r1(x), r1(y)]); }, lineTo(x, y) { L.push(['lt', r1(x), r1(y)]); },
      fill() { sync(); L.push(['fill', r.fillStyle]); }, stroke() { sync(); L.push(['stroke', r.strokeStyle, r.lineWidth]); }, clip() { L.push(['clip']); } };
    return r; }
  function play(ctx, L, from) { for (const c of L) { switch (c[0]) {
      case 'a': ctx.globalAlpha = c[1] / 100; break; case 'g': ctx.globalCompositeOperation = c[1]; break; case 'fs': ctx.fillStyle = c[1]; break;
      case 'fr': ctx.fillRect(c[1], c[2], c[3], c[4]); break; case 'R': ctx.fillStyle = c[5]; ctx.fillRect(Math.round(c[1]), Math.round(c[2]), c[3], c[4]); break;
      case 'frame': LW.frame(ctx, c[1], c[2], c[3], c[4], c[5]); break; case 'disc': LW.disc(ctx, c[1], c[2], c[3], c[4]); break;
      case 'ell': LW.ell(ctx, c[1], c[2], c[3], c[4], c[5]); break; case 'ering': LW.ering(ctx, c[1], c[2], c[3], c[4], c[5], c[6]); break;
      case 'pline': LW.pline(ctx, c[1], c[2], c[3], c[4], c[5]); break; case 'tx': LW.tx(ctx, c[1], c[2], c[3], c[4], c[5], c[6]); break;
      case 'img': { const im = c[1][0] === '#' ? (dynIn[from] || {})[c[1].slice(1)] : imgOf(c[1]); if (im && (im.complete === undefined || im.complete)) ctx.drawImage(im, ...c.slice(2)); break; }
      case 'sv': ctx.save(); break; case 'rs': ctx.restore(); break; case 'tr': ctx.translate(c[1], c[2]); break; case 'ro': ctx.rotate(c[1]); break; case 'sc': ctx.scale(c[1], c[2]); break;
      case 'bp': ctx.beginPath(); break; case 'cp': ctx.closePath(); break; case 'rect': ctx.rect(...c.slice(1)); break; case 'elp': ctx.ellipse(...c.slice(1)); break; case 'arc': ctx.arc(...c.slice(1)); break;
      case 'mt': ctx.moveTo(c[1], c[2]); break; case 'lt': ctx.lineTo(c[1], c[2]); break; case 'fill': ctx.fillStyle = c[1]; ctx.fill(); break;
      case 'stroke': ctx.strokeStyle = c[1]; ctx.lineWidth = c[2]; ctx.stroke(); break; case 'clip': ctx.clip(); break; } } }
  // record the effects of one kind ('e' = the monsters' (host), 'p' = my own spells) -> { g: ground, o: over, l: lights (world space) }
  // images that aren't sprite frames (a Snapshot photo, a clone's shade, ice chunks): sent once as a PNG, then by id
  let dynN = 0; const dynId = new WeakMap(); let dynOut = [];
  function imgRef(img) { const k = imgKey(img); if (k) return k; if (!img || !img.toDataURL || !img.width || img.width * img.height > 400000) return null;
    let id = dynId.get(img); if (!id) { id = 'd' + (++dynN); dynId.set(img, id); try { dynOut.push([id, img.toDataURL(), 4]); } catch (_) { return null; } } return '#' + id; }
  const dynIn = {};   // sender -> id -> Image
  // run `build` with drawing captured (LW.REC) and lights collected; particles / texts the draws spawn are dropped (not twice)
  function capture(build) { const g = G(), rc = recorder(), out = { g: [], o: [], l: [], d: [] }, pt0 = g.pt.length, tx0 = g.txt.length, la = LW.Light.add;
    LW.REC = rc; LW.Light.add = (x, y, z, r, c, a) => { out.l.push([r2(x), r2(y), r2(z), Math.round(r), c, r2(a)]); }; C.noShare++;
    try { build(rc, out); } finally { C.noShare--; LW.REC = null; LW.Light.add = la; if (g.pt.length > pt0) g.pt.length = pt0; if (g.txt.length > tx0) g.txt.length = tx0; }
    return out; }
  const safe = (f, fn) => { try { if (f && f._tg) C.withTarget(f._tg, fn); else fn(); } catch (_) { } };
  const ours = h => !h._net && !h._noRec;
  // the monsters' side (host): their effects + enemy shots with a custom look (pages, bats...); vision effects only for their target
  function recordEnemies(vis) { const g = G(), fx = g.fx.filter(f => f._en && (vis ? f.vision && f._tg === vis : !f.vision));
    const shots = vis ? [] : g.pr.filter(q => !q.friendly && !q.ghost && q.draw);
    if (!fx.length && !shots.length) return null;
    return capture((rc, out) => {
      for (const f of fx) if (f.ground) safe(f, () => f.ground(f, rc)); out.g = rc.take();
      for (const f of fx) if (f.over) safe(f, () => f.over(f, rc));
      for (const q of shots) safe(null, () => { const [sx, sy] = w2s(q.x, q.y); q.draw(q, rc, Math.round(sx), Math.round(sy - (q.z + C.projBase(q)) * 16)); });
      out.o = rc.take();
      for (const f of fx) if (f.light) safe(f, () => f.light(f)); }); }
  // colours -> a small table per message ('~3'), which roughly halves a frame
  function pack(m) { const cols = [], at = {}; const col = v => { let i = at[v]; if (i === undefined) { i = at[v] = cols.length; cols.push(v); } return '~' + i; };
    const fix = L => { for (const c of L) for (let i = 1; i < c.length; i++) { const v = c[i]; if (typeof v === 'string' && (v[0] === '#' || v[0] === 'r') && !(i === 1 && (c[0] === 'img' || c[0] === 'tx'))) c[i] = col(v); } };
    for (const k of ['g', 'o']) if (m[k]) fix(m[k]); for (const d of m.d || []) fix(d[3]); for (const l of m.l || []) l[4] = col(l[4]); m.cols = cols;
    for (const k of ['g', 'o']) if (m[k]) m[k] = runs(m[k]); for (const d of m.d || []) d[3] = runs(d[3]); return m; }
  // runs of the same command with the same number of arguments -> ['*', name, n, ...all their arguments]
  function runs(L) { const out = []; for (let i = 0; i < L.length;) { const c = L[i], n = c.length - 1; let j = i + 1; while (j < L.length && L[j][0] === c[0] && L[j].length === c.length && c[0] !== 'img' && c[0] !== 'tx') j++;
      if (j - i < 3) { for (let k = i; k < j; k++) out.push(L[k]); } else { const r = ['*', c[0], n]; for (let k = i; k < j; k++) for (let a = 1; a <= n; a++) r.push(L[k][a]); out.push(r); } i = j; } return out; }
  function unruns(L) { const out = []; for (const c of L) { if (c[0] !== '*') { out.push(c); continue; } const n = c[2]; for (let a = 3; a < c.length; a += n) out.push([c[1], ...c.slice(a, a + n)]); } return out; }
  function unpack(m) { if (!m.cols || m._u) return m; for (const k of ['g', 'o']) if (m[k]) m[k] = unruns(m[k]); for (const d of m.d || []) d[3] = unruns(d[3]); const cl = v => typeof v === 'string' && v[0] === '~' ? m.cols[+v.slice(1)] : v;
    const fix = L => { for (const c of L) for (let i = 1; i < c.length; i++) if (!(i === 1 && (c[0] === 'img' || c[0] === 'tx'))) c[i] = cl(c[i]); };
    for (const k of ['g', 'o']) if (m[k]) fix(m[k]); for (const d of m.d || []) fix(d[3]); for (const l of m.l || []) l[4] = cl(l[4]); m._u = 1; return m; }
  const empty = o => !o || (!o.g.length && !o.o.length && !o.l.length && !o.d.length);
  let sentE = {};
  function recordAndSend() { const cam = [Math.round(LW.cam.x), Math.round(LW.cam.y)], im = dynOut.length ? dynOut.map(d => [d[0], d[1]]) : undefined;
    if (N.host) { const e = recordEnemies(null);
      for (const q of party()) { if (!sameZone(q)) continue; const v = recordEnemies(q.av), m = Object.assign({ t: 'fr', k: 'e', zk: N.zk, c: cam, im }, e || { g: [], o: [], l: [], d: [] });
        if (v) { m.g = m.g.concat(v.g); m.o = m.o.concat(v.o); m.l = m.l.concat(v.l); }
        const any = !empty(m); if (any || sentE[q.id]) send(pack(JSON.parse(JSON.stringify(m))), q.id); sentE[q.id] = any; } }

    dynOut = dynOut.filter(d => --d[2] > 0); }
  N.frames = {};
  const frames = () => { const g = G(), out = []; for (const k in N.frames) { const F = N.frames[k]; if (g.t - F.at > .4 || F.m.zk !== N.zk) { delete N.frames[k]; continue; } out.push(F); } return out; };
  const shifted = (ctx, F, L) => { const m = F.m; ctx.save(); ctx.translate(m.c[0] - Math.round(LW.cam.x), m.c[1] - Math.round(LW.cam.y)); try { play(ctx, L, F.from); } catch (_) { } ctx.restore(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; };
  function replay(ctx, layer) { if (!N.on) return; for (const F of frames()) { const L = F.m[layer]; if (L && L.length) shifted(ctx, F, L); } }
  const mark = h => Object.assign(h, { _net: 1 });   // this module's own hooks: never recorded
  C.hooks.ground.push(mark(ctx => replay(ctx, 'g')));
  C.hooks.over.unshift(mark(ctx => replay(ctx, 'o')));
  C.hooks.depth.push(mark(dl => { if (!N.on) return; for (const F of frames()) for (const d of F.m.d || []) dl.push({ k: d[0], wx: d[1] === null ? undefined : d[1], wy: d[2] === null ? undefined : d[2], fn: ctx => shifted(ctx, F, d[3]) }); }));
  C.hooks.lights.push(mark(() => { if (!N.on) return; for (const F of frames()) for (const l of F.m.l || []) LW.Light.add(l[0], l[1], l[2], l[3], l[4], l[5]); }));

  // ---------------------------------------------------------- other players' lasting spells (from their state), drawn by the skills' own code
  const VCOL = { ranged: C.COL.fire, slam: C.COL.cold, skull: C.COL.light, decoy: ['#ffffff', '#c8f0ff', '#8fd8f8'] };
  function visState(q, v) { const V = q.vis || (q.vis = { mn: {}, cl: [], ch: null, vx: null, bm: 0, br: 0 }), S = LW.SKILLS, seen = new Set();
    for (const d of v.mn || []) { const [uid, id, x, y, z, face, fl, wind, sa, hp, mhp, t, max] = d; if (!S[id]) continue; seen.add(uid); let m = V.mn[uid];
      if (!m) { const sk = Object.assign({ id }, S[id]); m = V.mn[uid] = { uid, sk, id, kind: sk.params.ai, x, y, z, r: sk.params.r || .35, body: sk.params.ai !== 'skull', ph: rnd(6.283), alt: 1, flash: 0, age: 0, hp, mhp, ai: {} }; }
      m.tx = x; m.ty = y; m.z = z; m.face = face; m.moving = !!(fl & 1); if (fl & 2) m.atk = .15; m.sw = fl & 4 ? {} : null; m.wind = wind; m.sa = sa; if (hp < m.hp) m.flash = .12; m.hp = hp; m.mhp = mhp; m.t = t < 0 ? Infinity : t; m.max = max; }
    for (const u in V.mn) if (!seen.has(+u)) { const m = V.mn[u]; C.part(m.x, m.y, .5 + (m.z || 0), 12, VCOL[m.kind] || C.COL.phys, 2, .5); delete V.mn[u]; }   // gone: the same puff as dying there
    V.cl = (v.cl || []).map((d, i) => Object.assign(V.cl[i] || { ph: rnd(6) }, { x: d[0], y: d[1], t: d[2], max: d[3], face: d[4] }));
    if (v.ch) { const [id, x, y, ang, want, t] = v.ch; if (!S[id]) V.ch = null; else { if (!V.ch || V.ch.sk.id !== id) V.ch = { sk: Object.assign({ id }, S[id]), tier: 1, acc: 0 }; Object.assign(V.ch, { x, y, ang, want: want < 0 ? undefined : want, t }); } } else V.ch = null;
    if (v.vx && S[v.vx[0]]) { const [id, a, st] = v.vx, sk = Object.assign({ id }, S[id]); if (!V.vx || V.vx.sk.id !== id) V.vx = { sk, a, st: [] }; const X = V.vx; X.a = a;
      while (X.st.length > st.length) X.st.shift(); while (X.st.length < st.length) X.st.push({ t: 0, age: 0, ics: K.vortexIcicles(sk.params.per) }); st.forEach((d, i) => { X.st[i].t = d[0]; X.st[i].age = d[1]; }); } else V.vx = null;
    V.bm = v.bm || 0; V.br = v.br || 0;
    K.photoWatch = party().filter(o => o.vis && o.vis.ch && o.vis.ch.sk.params.mode === 'photo').length; }
  // between their states: keep everything moving / counting down / spinning up here
  function visTick(dt) { for (const q of party()) { const V = q.vis; if (!V || !sameZone(q)) continue; const k = Math.min(1, dt * 12), cm = (q.vst && q.vst.castMult) || 1;
      for (const u in V.mn) { const m = V.mn[u]; m.x += (m.tx - m.x) * k; m.y += (m.ty - m.y) * k; m.age += dt; m.flash = Math.max(0, m.flash - dt); m.atk = Math.max(0, (m.atk || 0) - dt); if (m.t !== Infinity) m.t -= dt; if (m.wind > 0) m.wind = Math.max(0, m.wind - dt); }
      for (const c of V.cl) c.t -= dt;
      if (V.ch) { V.ch.t = Math.min(V.ch.sk.params.maxT, V.ch.t + dt * cm); asOf(q, () => K.remote.chanTick(V.ch, dt, cm)); }
      if (V.vx) { V.vx.a += V.vx.sk.params.spin * dt; for (const st of V.vx.st) { st.t -= dt; st.age += dt; } } } }
  N.visTick = visTick;
  // the look of a lasting spell being cast (summon, clone, buff...): its sound and a puff; the thing itself comes with their state
  const CSND = { clone: 'dark', vortex: 'ice', beam: 'dark', buff: 'heal', heal: 'heal', channel: 'cast' }, MSND = { ranged: 'seal', skull: 'zap', decoy: 'spore', slam: 'ice' };
  function castLook(S, x, y) { const col = C.COL[S.elem] || C.COL.phys; LW.snd(S.kind === 'minion' ? MSND[S.params.ai] || 'cast' : CSND[S.kind] || 'cast');
    if (S.kind === 'buff') C.addFx(C.ringFx(x, y, 1.4, col[1], .5)); else C.part(x, y, .7, 14, col, 2, .5, -1); }
  const vis = () => party().filter(q => q.vis && sameZone(q) && G().mode === 'play');
  C.hooks.depth.push(mark(dl => { if (!N.on) return; for (const q of vis()) { const V = q.vis;
    for (const u in V.mn) { const m = V.mn[u]; dl.push({ k: m.x + m.y, wx: m.x, wy: m.y, fn: ctx => asOf(q, () => LW.Minions.remote.draw(ctx, m)) }); }
    for (const c of V.cl) if (c.t > 0) dl.push({ k: c.x + c.y, wx: c.x, wy: c.y, fn: ctx => asOf(q, () => K.remote.clone(ctx, c)) });
    if (V.vx) asOf(q, () => K.vortexDl(dl, V.vx, G().p)); } }));
  C.hooks.ground.push(mark(ctx => { if (!N.on) return; for (const q of vis()) { const V = q.vis; asOf(q, () => { for (const u in V.mn) LW.Minions.remote.ground(ctx, V.mn[u]); if (V.ch) K.remote.chanGround(ctx, V.ch); }); } }));
  C.hooks.over.push(mark(ctx => { if (!N.on) return; for (const q of vis()) { const V = q.vis, av = q.av;
    asOf(q, () => { for (const u in V.mn) LW.Minions.remote.over(ctx, V.mn[u]); if (V.ch) K.remote.chanOver(ctx, V.ch); });
    if (V.bm) { const t = N.host ? G().en.find(e => e.uid === V.bm && !e.dead) : N.mir[V.bm]; if (t) K.bolt(ctx, [av.rx, av.ry], [t.x, t.y], C.COL.shadow); }
    if (V.br) { const [sx, sy] = w2s(av.rx, av.ry); ctx.globalAlpha = .5; LW.ering(ctx, sx, sy - 14, 13, 17, '#a8e4fc', 2); ctx.globalAlpha = 1; } } }));
  C.hooks.lights.push(mark(() => { if (!N.on) return; for (const q of vis()) { const V = q.vis; asOf(q, () => { for (const u in V.mn) LW.Minions.remote.light(V.mn[u]); for (const c of V.cl) if (c.t > 0) K.remote.cloneLight(c); if (V.ch) K.remote.chanLight(V.ch);
      if (V.vx) { const p = G().p, n = V.vx.st.length; LW.Light.add(p.x, p.y, .7, 30 + V.vx.sk.params.r * p.st.areaMult * 8 + n * 3, '#8fd8f8', .25 + n * .05); } }); } }));

  // ---------------------------------------------------------- drawing: the other witches, names, revive rings
  const w2s = (x, y, z) => LW.World.w2s(x, y, z);
  function drawAv(c, av) { const g = G(), D = LW.Doll && LW.Doll.get(av); if (!D) return; const [sx, sy] = w2s(av.rx, av.ry);
    const fr = av.moving ? (Math.floor(av.walk) & 3) : 0, fl = av.dx > 0, V = av.back ? D.back : D.front, img = (fl ? V.ff : V.f)[fr], H = D.held;
    c.globalAlpha = av.dead ? .35 + .1 * Math.sin(g.t * 3) : av.grace ? .45 : 1;
    const X = Math.round(sx) - 12, Y = Math.round(sy) - 30, by = fr & 1 ? 0 : 1, lift = av.cast > 0 ? 4 : 0, hx = fl ? X + 24 - H.x - H.w : X + H.x, hy = Y + H.y + by - lift, held = fl ? H.ff : H.f;
    if (av.back) c.drawImage(held, hx, hy); c.drawImage(img, X - 4, Y); if (!av.back) c.drawImage(held, hx, hy); c.globalAlpha = 1;
    if (av.cast > 0) { const tx = fl ? hx + H.w - 1 - H.tx : hx + H.tx; LW.R(tx - 1, hy + H.ty - 1, 3, 3, H.glow); LW.R(tx, hy + H.ty, 1, 1, '#ffffff'); }
    // their ailments, as on your own witch (render.js): ice block / chill tint / embers / sparks
    const af = av.af || 0;
    if (af & 1) { c.globalAlpha = .45; LW.R(X - 1, Y + 6, 26, 25, '#8fd8f8'); c.globalAlpha = .8; LW.R(X - 1, Y + 6, 26, 1, '#f0fcff'); LW.R(X - 1, Y + 6, 1, 25, '#f0fcff'); LW.R(X + 24, Y + 6, 1, 25, '#4a90c8'); LW.R(X - 1, Y + 30, 26, 1, '#4a90c8'); c.globalAlpha = 1; }
    else if (af & 2) { c.globalAlpha = .18; LW.R(X + 2, Y + 8, 20, 22, '#8fd8f8'); c.globalAlpha = 1; }
    if (af & 4 && Math.random() < .3) LW.R(X + 4 + ((Math.random() * 16) | 0), Y + 8 + ((Math.random() * 20) | 0), 1, 1, '#ff7030');
    if (af & 8 && Math.random() < .3) LW.R(X + 2 + ((Math.random() * 20) | 0), Y + 6 + ((Math.random() * 22) | 0), 2, 1, '#f8ec70');
    av.topY = Y; }
  N.avatarsHere = () => party().filter(q => sameZone(q)).map(q => q.av);
  const inView = () => party().filter(q => sameZone(q) && (G().mode === 'play' || G().mode === 'dead'));
  C.hooks.depth.push(mark(dl => { if (!N.on) return; for (const q of inView()) { const av = q.av; dl.push({ k: av.rx + av.ry, fn: c => drawAv(c, av), wx: av.rx, wy: av.ry, ghost: true }); } }));
  C.hooks.ground.push(mark(ctx => { if (!N.on) return; for (const q of inView()) { const [sx, sy] = w2s(q.av.rx, q.av.ry); LW.ell(ctx, sx, sy, 6, 3, 'rgba(4,6,14,.45)');
    if (q.revT > 0) { C.isoRing(ctx, q.av.rx, q.av.ry, .9, '#5a4a30'); C.isoRing(ctx, q.av.rx, q.av.ry, .9 * q.revT / REVIVE_T, '#ffe8a0'); } } }));
  C.hooks.lights.push(mark(() => { if (!N.on) return; for (const q of inView()) if (!q.av.dead) LW.Light.add(q.av.rx, q.av.ry, 1.2, 70, '#ffbe6e', .7); }));
  C.hooks.over.push(mark(ctx => { if (!N.on) return; for (const q of inView()) { const av = q.av, [sx] = w2s(av.rx, av.ry), Y = (av.topY || 0) - 8, X = Math.round(sx);
    LW.txs(q.name, X, Y - 6, av.dead ? '#a08080' : LW.UIC.goldHi, 1, 1);
    LW.R(X - 10, Y + 1, 20, 3, '#0a0810'); LW.R(X - 9, Y + 2, Math.max(0, Math.round(18 * av.hp / Math.max(1, av.mhp))), 1, av.dead ? '#604040' : '#58d040');
    if (av.dead && !av.hc && q.revT <= 0) LW.txs(LW.t('net.reviveHint'), X, Y - 14, LW.UIC.dim, 1, 1); } }));
  // HUD: room code + party, travel countdown, your own ghost
  N.drawHud = ctx => { if (!N.open || !N.inGame) return; const g = G(), U = LW.UIC; let y = 24;
    LW.tx(ctx, LW.t('net.hud', { code: N.code, n: N.size(), max: MAX }), 4, y, N.on ? U.goldHi : U.dim); y += 9;
    const here = N.avatarsHere();
    for (const q of party()) { const av = q.av, i = here.indexOf(av); if (i >= 0 && LW.UI.PARTY_COL) LW.R(4, y + 1, 3, 3, LW.UI.PARTY_COL[i % 3]);   // the colour of their minimap dot
      LW.tx(ctx, LW.t('net.member', { n: q.name, l: q.lvl }) + (sameZone(q) ? '' : '  ...'), 9, y, av && av.dead ? '#a06060' : U.text);
      if (av) { LW.R(4, y + 7, 40, 2, '#0a0810'); LW.R(4, y + 7, Math.max(0, Math.round(40 * av.hp / Math.max(1, av.mhp))), 2, av.dead ? '#604040' : '#58d040'); } y += 12; }
    if (N.pend) { const m = N.pend.m, zn = LW.has('zone.' + m.id + '.name') ? LW.t('zone.' + m.id + '.name') : m.id;
      LW.txs(m.how === 'respawn' ? LW.t('net.respawning', { s: Math.ceil(N.pend.t) }) : LW.t('net.travel', { n: m.by || '', zone: zn, s: Math.ceil(N.pend.t) }), LW.W / 2, 40, U.goldHi, 1, 1); }
    if (N.paused && !N.rd[N.self]) LW.txs(LW.t('net.paused', { n: N.readers().join(', ') }), LW.W / 2, 64, U.goldHi, 1, 1);
    if (g.p && g.p.graceT > 0) LW.txs(LW.t('net.grace', { s: Math.ceil(g.p.graceT) }), LW.W / 2, 64, '#a8e4fc', 1, 1);
    if (g.p && g.p.ghost) LW.txs(LW.t(party().some(q => sameZone(q) && !q.av.dead) ? 'net.ghost' : 'net.ghostAll'), LW.W / 2, 52, '#c0a0a0', 1, 1);
    if (LW.Trade && !g.ui) LW.Trade.drawHud(ctx); };
})();
