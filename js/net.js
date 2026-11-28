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
// Monsters get Bal.PARTY.life / .dmg more per extra player (the host rescales live monsters when someone joins / leaves).
(function () {
  const C = LW.Combat, Bal = LW.Bal, Gm = LW.Game, AI = LW.AI, K = LW.Skills, rnd = LW.rnd;
  const G = () => LW.G;
  const PROTO = 2, MAX = 4, APP = 'lanternwitch-coop', REVIVE_T = 2, ST_HZ = 20, SN_HZ = 15, FR_HZ = 20, VIEW = 26;
  const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ';   // no I / L / O: codes get read out over voice chat
  const N = LW.Net = { open: false, on: false, host: false, guest: false, code: null, peers: {}, applying: false, err: null, zk: null };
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

  // ---------------------------------------------------------- party
  const me = () => { const p = G().p; return { n: Gm.heroName(), l: p ? p.lvl : 1, hc: G().prog && G().prog.hc ? 1 : 0 }; };
  const party = () => Object.values(N.peers).filter(q => q.in);
  N.party = party;
  N.size = () => 1 + party().length;
  const sameZone = q => q.in && q.zk && q.zk === N.zk && q.av;
  function peer(id) { return N.peers[id] || (N.peers[id] = { id, in: false, name: '?', lvl: 1, hc: 0, zk: null, known: new Set(), knownP: new Set(), revT: 0, av: null }); }
  // an avatar: where another player is, as a body the monsters can fight (G().p's fields underneath, own position / state on top)
  function avatar(q) { if (q.av) return q.av; const av = q.av = { remote: true, peer: q.id, x: 0, y: 0, tx: 0, ty: 0, mvx: .7, mvy: .7, moving: false, dx: 1, back: false, walk: 0, cast: 0, hp: 1, mhp: 1, inv: 0, dead: false, r: .28, equip: {}, mn: [] };
    av.hurt = (amt, elem, o = {}) => { if (av.dead || !(amt > 0) || (!o.dot && av.inv > 0)) return 0; if (!o.dot) av.inv = .3;
      send({ t: 'hurt', a: Math.round(amt * 10) / 10, el: elem, d: o.dot ? 1 : 0, pr: o.pre ? 1 : 0, s: o.src && o.src.uid }, q.id); return Math.max(1, amt); };
    if (G().p) Object.setPrototypeOf(av, G().p);
    return av; }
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
    Object.assign(N, { link: null, open: false, on: false, host: false, guest: false, welcomed: false, inGame: false, peers: {}, pend: null, hostId: null, code: null, mir: {}, prj: {}, frames: {} });
    if (!was || quiet) return;
    // a guest left on its own with mirrors and no host: load a fresh solo copy of the same area
    const g = G(); if (wasGuest && g.p && (g.mode === 'play' || g.mode === 'loading') && g.zid) Gm.travel(g.zid, 'map');
    rescale(); };
  function joined(id) { if (N.guest && !N.welcomed) send({ t: 'hi', v: PROTO, ...me() }, id); }
  function left(id) { const q = N.peers[id]; delete N.peers[id];
    if (N.guest && id === N.hostId) { Gm.toast(LW.t('net.hostLeft'), LW.UIC.red, 5); N.leave(); return; }
    if (N.host && q && q.in) { Gm.toast(LW.t('net.left', { n: q.name }), LW.UIC.dim, 4); sendParty(); } }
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
    sendParty(); Gm.toast(LW.t('net.joined', { n: m.n }), LW.UIC.goldHi, 4); LW.snd('portal'); };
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
    av.tx = m.x; av.ty = m.y; if (first || Math.hypot(av.x - m.x, av.y - m.y) > 4) { av.x = av._sx = m.x; av.y = av._sy = m.y; }
    av.mvx = m.mx; av.mvy = m.my; av.moving = !!m.mv; av.dx = m.dx; av.back = !!m.b; av.walk = m.w; av.cast = m.c ? .2 : 0; av.hp = m.hp; av.mhp = m.mh; av.dead = !!m.g; av.hc = m.hc;
    if (m.i) av.inv = Math.max(av.inv, m.i); av.mn = m.mn || []; if (m.eq) { av.equip = {}; for (const [s, base, uq] of m.eq) av.equip[s] = { base, uq: uq || undefined }; } };
  H.hurt = m => { const p = G().p; if (!p || G().mode !== 'play') return; C.hitPlayer(m.a, m.el, { dot: !!m.d, pre: !!m.pr, src: m.s && N.mir[m.s] }); };
  H.tp = (m, from) => { const p = G().p; if (!N.guest || from !== N.hostId || !p || G().mode !== 'play') return; p.x = m.x; p.y = m.y; sendState(); };
  H.sl = (m, from) => { const p = G().p; if (!N.guest || from !== N.hostId || !p) return; p.slowT = Math.max(p.slowT || 0, m.t); p.slowAmt = m.a; };
  H.rev = () => { if (G().p && G().p.ghost) { Gm.revive(); Gm.toast(LW.t('net.revived'), LW.UIC.goldHi, 3); sendState(); } };
  // travel
  H.go = (m, from) => { if (!N.host || !(N.peers[from] && N.peers[from].in)) return; adopt(m.id, m.def); if (!LW.ZONES[m.id]) return; startTravel(m.id, m.how, m.def, N.peers[from].name); };
  H.tv = (m, from) => { if (N.guest && from === N.hostId) beginTravel(m); };
  // hits (host)
  H.dmg = (m, from) => { if (!N.host || m.zk !== N.zk) return; const g = G(), by = new Map(g.en.map(e => [e.uid, e])), E = ['fire', 'cold', 'light', 'shadow', 'phys'];
    for (const h of m.h) { const e = by.get(h[0]); if (!e || e.dead || e.spawnT > 0) continue; if (e.invuln) continue; const d = h[1];
      e.hp -= d; e.fl = .12; e.lastHit = g.t;
      if (e.link && !e.link.dead) { const L = e.link, ld = Math.max(1, Math.round(d * (e.linkMul === undefined ? 1 : e.linkMul))); L.hp -= ld; L.fl = .12; if (L.hp <= 0) C.kill(L, E[h[2]]); }
      if (e.asleep) C.wake(e); const kb = e.boss ? .08 : (e.def.heavy ? .4 : 1); e.kx += h[3] / 10 * kb; e.ky += h[4] / 10 * kb;
      const s = e.st; if (h[6] > 0 && h[5] / 10 > s.burn) { s.burn = h[5] / 10; s.burnDps = Math.max(s.burn > 0 ? s.burnDps : 0, h[6] / 10); } if (h[7] / 10 > s.chill) { s.chill = h[7] / 10; e.chillAmt = h[8] / 100; }
      if (h[9] / 10 > s.freeze) s.freeze = h[9] / 10; if (h[10] / 10 > s.shock) s.shock = h[10] / 10;
      if (e.hp <= 0) C.kill(e, E[h[2]]); } };
  // world (guest)
  H.sn = (m, from) => { if (!N.guest || from !== N.hostId) return; applySnap(m); };
  H.k = (m, from) => { if (!N.guest || from !== N.hostId || m.zk !== N.zk || G().mode !== 'play') return; let e = N.mir[m.u];
    if (!e || e.dead) { e = mirror(m.i); if (!e) return; e.dead = false; }
    e.x = m.i.x; e.y = m.i.y; delete N.mir[m.u];
    N.applying = true; try { C.kill(e, m.el); } finally { N.applying = false; } };
  // an enemy area (blast, ground, telegraph landing) on the host: am I inside it, here?
  H.ea = (m, from) => { if (!N.guest || from !== N.hostId || m.zk !== N.zk || G().mode !== 'play') return; const p = G().p; if (Math.hypot(p.x - m.x, p.y - m.y) < m.r + .2) C.hitPlayer(m.a, m.el, { dot: !!m.d, src: m.s && N.mir[m.s] }); };
  // a guest got hit by one of the host's enemy shots: it's used up
  H.ph = (m, from) => { if (!N.host) return; const g = G(); for (const s of g.pr) if (s.nid === m.n && !s.friendly) { if (s.pierce > 0) s.pierce--; else s.l = -1; break; } };
  // effect recordings: the host's monsters (guests), anyone's own spells (everyone)
  H.fr = (m, from) => { if (m.zk !== N.zk) return; if (m.k === 'e' && !(N.guest && from === N.hostId)) return; N.frames[from + m.k] = { m, at: G().t }; };  H.fx = (m, from) => { const q = N.peers[from]; if (!q || !q.in || m.zk !== N.zk || G().mode !== 'play') return; N.applying = true;
    try { for (const f of m.f) { if (f[0] === 'p') { const [, x, y, z, vx, vy, life, r, kind, size, c, trail] = f, s = C.shoot({ x, y, z, vx, vy, life, r, friendly: true, ghost: true, gfx: { kind, size, c, trail: !!trail } });
          if (K.gfxDraw[kind]) s.draw = K.gfxDraw[kind]; }
        else if (f[0] === 'n') { const [, x, y, d, crit, el] = f; C.text(x, y, d, crit ? '#ffb040' : LW.UIC.elem[el] || '#fff0a0', !!crit); } } }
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
  const bodies = () => { const out = [], p = G().p; if (p && !p.ghost && p.hp > 0) out.push(p); for (const q of party()) if (sameZone(q) && !q.av.dead) out.push(q.av); return out; };
  N.nearDist = e => { let d = 1e9; for (const b of bodies()) d = Math.min(d, Math.hypot(b.x - e.x, b.y - e.y)); return d; };
  function pick(e) { const g = G(), cur = e.ntg, ok = cur && (cur.remote ? !cur.dead && sameZone(N.peers[cur.peer] || {}) : cur === g.p && !cur.ghost);
    if (ok && g.t < (e.ntgT || 0)) return cur; e.ntgT = g.t + (e.boss ? 2.5 : .5);
    let best = null, bd = 1e9; for (const b of bodies()) { const d = Math.hypot(b.x - e.x, b.y - e.y) * (b === cur ? .8 : 1); if (d < bd) { bd = d; best = b; } } return e.ntg = best; }
  const hostWorld = () => N.host && N.on;
  const fight = upd => (e, dt, d) => { if (!hostWorld()) return upd(e, dt, d); const t = pick(e); if (!t || !t.remote) return upd(e, dt, t ? Math.hypot(t.x - e.x, t.y - e.y) : d);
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
  N.killed = (e, el) => { if (!N.on) return; const i = info(e); i.x = e.x; i.y = e.y; for (const q of party()) if (sameZone(q)) send({ t: 'k', zk: N.zk, u: e.uid, el, i }, q.id); };

  // ---------------------------------------------------------- host -> guest snapshots
  const r2 = v => Math.round(v * 100) / 100;
  const info = e => ({ u: e.uid, id: e.id, l: e.lvl, r: e.rar, n: e.name, m: e.mods && e.mods.length ? e.mods : undefined, rad: r2(e.r), res: e.res, mn: e.minion ? 1 : 0, nl: e.noLoot ? 1 : 0, mb: e.mapBoss ? 1 : 0, b: e.boss ? 1 : 0 });
  const flags = e => (e.moving ? 1 : 0) | (e.st.freeze > 0 ? 2 : 0) | (e.st.chill > 0 ? 4 : 0) | (e.st.shock > 0 ? 8 : 0) | (e.st.burn > 0 ? 16 : 0) | (e.asleep ? 32 : 0) | (e.hide ? 64 : 0) | (e.invuln ? 128 : 0)
    | (e.faded ? 256 : 0) | (e.atkAnim > 0 ? 512 : 0) | (e.spawnT > 0 ? 1024 : 0) | (e.fl > 0 ? 2048 : 0) | (e.feign ? 4096 : 0) | (e.anointed ? 8192 : 0);
  let nid = 0;
  function snapFor(q) { const g = G(), av = q.av, V2 = VIEW * VIEW, E = [], NE = [], P = [], NP = [], seen = new Set(), seenP = new Set();
    for (const e of g.en) { if (e.dead) continue; if (!e.boss && (e.x - av.x) ** 2 + (e.y - av.y) ** 2 > V2) continue; seen.add(e.uid);
      if (!q.known.has(e.uid)) NE.push(Object.assign(info(e), { x: r2(e.x), y: r2(e.y) }));
      const ps = e.pose; E.push([e.uid, r2(e.x), r2(e.y), Math.round(e.hp), e.mhp, e.face, flags(e), r2(e.z || 0), ps ? [r2(ps.sx), r2(ps.sy), r2(ps.rot || 0), Math.round(ps.ox || 0), Math.round(ps.oy || 0), r2(ps.a === undefined ? 1 : ps.a)] : 0, e.sprAlt || 0]); }
    for (const s of g.pr) { if (s.friendly || s.ghost) continue; if ((s.x - av.x) ** 2 + (s.y - av.y) ** 2 > 400) continue; s.nid = s.nid || ++nid; seenP.add(s.nid);
      if (!q.knownP.has(s.nid)) NP.push([s.nid, r2(s.r), s.elem, s.gfx.kind, s.gfx.size, s.gfx.c, s.gfx.trail ? 1 : 0, Math.round((s.dmg || 0) * 10) / 10, s.src && s.src.uid || 0]);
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
      e.z = r[7]; const ps = r[8]; e.pose = ps ? { sx: ps[0], sy: ps[1], rot: ps[2], ox: ps[3], oy: ps[4], a: ps[5] } : null; e.sprAlt = r[9] || undefined; }
    for (const u in N.mir) { const e = N.mir[u]; if (!seen.has(e)) { e.dead = true; delete N.mir[u]; } }   // out of view (or gone): dropped quietly
    // enemy shots: the host's, moved here between snapshots by their speed
    for (const a of m.np) { const [id, r, elem, kind, size, c, trail, dmg, src] = a; if (N.prj[id]) continue;
      const s = { x: 0, y: 0, vx: 0, vy: 0, life: 9, l: 9, r, z: .7, friendly: false, net: id, elem, dmg, src: src ? N.mir[src] : null, pierce: 0, chain: 0, kb: 0, gfx: { kind, size, c: c || C.COL[elem] || C.COL.fire, trail: !!trail }, hitSet: new Set() };
      N.prj[id] = s; g.pr.push(s); }
    const seenP = new Set();
    for (const a of m.p) { const s = N.prj[a[0]]; if (!s) continue; seenP.add(a[0]); s.x = a[1]; s.y = a[2]; s.z = a[3]; s.vx = a[4]; s.vy = a[5]; s.l = 9; }
    for (const id in N.prj) if (!seenP.has(+id)) { N.prj[id].l = -1; delete N.prj[id]; } }
  N.shotHit = s => { if (s.net) { send({ t: 'ph', n: s.net }, N.hostId); delete N.prj[s.net]; } };
  N.mirrorUpdate = (e, dt) => { const k = Math.min(1, dt * 12); e.x += (e.tx - e.x) * k; e.y += (e.ty - e.y) * k; e.fl -= dt; if (e.atkAnim > 0) e.atkAnim -= dt; };
  // a guest's hit on a mirror -> the host (batched; ailments as the guest's own hit left them on the mirror)
  let dmgQ = [];
  const FLAG = .999, av_ = v => v === FLAG ? 0 : v;   // FLAG: "the host says it has this ailment" (snapshot), not something this hit applied
  const EI = { fire: 0, cold: 1, light: 2, shadow: 3, phys: 4 };
  N.reportHit = (e, d, elem, o) => { const s = e.st;
    dmgQ.push([e.uid, Math.round(d), EI[elem] || 0, Math.round((o.kx || 0) * 10), Math.round((o.ky || 0) * 10), Math.round(av_(s.burn) * 10), Math.round((s.burnDps || 0) * 10), Math.round(av_(s.chill) * 10), Math.round((e.chillAmt || 0) * 100), Math.round(av_(s.freeze) * 10), Math.round(av_(s.shock) * 10)]); };

  // ---------------------------------------------------------- everyone: my spells' look -> the others
  let fxQ = [];
  const shoot0 = C.shoot; C.shoot = o => { const s = shoot0(o); if (N.on && !N.applying && s.friendly && !s.ghost && fxQ.length < 40)
    fxQ.push(['p', r2(s.x), r2(s.y), r2(s.z), r2(s.vx), r2(s.vy), r2(s.life), r2(s.r), s.gfx.kind, s.gfx.size, s.gfx.c, s.gfx.trail ? 1 : 0]); return s; };
  let numN = 0; N.num = (e, d, crit, el) => { if (N.applying || numN >= 30) return; numN++; fxQ.push(['n', r2(e.x), r2(e.y), d, crit ? 1 : 0, el]); };

  // ---------------------------------------------------------- my state -> everyone
  let eqKey = '', eqT = 0;
  function sendState() { const g = G(), p = g.p; if (!p || !N.link || !N.inGame) return; const M = LW.Minions;
    const m = { t: 'st', zk: N.zk, x: r2(p.x), y: r2(p.y), mx: r2(p.mvx || 0), my: r2(p.mvy || 0), mv: p.moving ? 1 : 0, dx: p.dx, b: p.back ? 1 : 0, w: r2(p.walk || 0), c: p.cast > 0 ? 1 : 0,
      hp: Math.round(p.hp), mh: Math.round(p.st.maxLife), g: p.ghost || g.mode === 'dead' || p.hp <= 0 ? 1 : 0, hc: g.prog && g.prog.hc ? 1 : 0, i: p.inv > .3 ? r2(p.inv) : 0, n: Gm.heroName(), l: p.lvl,
      mn: M ? M.list.filter(x => !x.dead).slice(0, 10).map(x => [r2(x.x), r2(x.y), x.sk.params.spr, x.face, r2(x.z || 0)]) : [] };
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
    for (const q of party()) { const av = q.av; if (!av) continue; if (g.p && Object.getPrototypeOf(av) !== g.p) Object.setPrototypeOf(av, g.p);
      // monster code moved this player (a position swap, a pull) or slowed them: tell them (on the host only the stand-in moved)
      if (N.host && av._sx !== undefined && (Math.abs(av.x - av._sx) > .01 || Math.abs(av.y - av._sy) > .01)) { send({ t: 'tp', x: r2(av.x), y: r2(av.y) }, q.id); av.tx = av.x; av.ty = av.y; }
      if (N.host && Object.prototype.hasOwnProperty.call(av, 'slowT')) { if (av.slowT > 0) send({ t: 'sl', t: r2(av.slowT), a: r2(av.slowAmt || .4) }, q.id); delete av.slowT; delete av.slowAmt; }
      const k = Math.min(1, dt * 14); av.x += (av.tx - av.x) * k; av.y += (av.ty - av.y) * k; av._sx = av.x; av._sy = av.y; av.inv = Math.max(0, av.inv - dt); }
    if (N.host && N.lastN !== N.size()) rescale();
    if (N.pend && (N.pend.t -= dt) <= 0) { const m = N.pend.m; N.pend = null; travelNow(m); }
    if ((stT -= dt) <= 0) { stT = 1 / ST_HZ; sendState(); }
    if (N.on && g.mode === 'play') {
      if (fxQ.length) { send({ t: 'fx', zk: N.zk, f: fxQ }); fxQ = []; } numN = 0;
      if ((frT -= dt) <= 0) { frT = 1 / FR_HZ; recordAndSend(); }
      if (dmgQ.length && N.guest) { send({ t: 'dmg', zk: N.zk, h: dmgQ }, N.hostId); dmgQ = []; }
      if (N.host && (snT -= dt) <= 0) { snT = 1 / SN_HZ; for (const q of party()) if (sameZone(q)) send(snapFor(q), q.id); }
      // reviving: stand over a fallen partner
      const p = g.p, alive = p && !p.ghost && p.hp > 0;
      for (const q of party()) { const av = q.av; if (!sameZone(q) || !av.dead || av.hc || !alive || Math.hypot(av.x - p.x, av.y - p.y) > 1.4) { q.revT = Math.min(0, q.revT + dt); continue; }
        q.revT += dt; if (q.revT >= REVIVE_T) { q.revT = -2; send({ t: 'rev' }, q.id); } }
      // the whole party down: everyone respawns in the same instance
      if (N.host && !N.pend) { const down = (!p || p.ghost || p.hp <= 0) && party().every(q => !sameZone(q) || q.av.dead);
        wipeT = down ? wipeT + dt : 0; if (wipeT > 1.5) { wipeT = 0; Gm.toast(LW.t('net.wipe'), LW.UIC.red, 3); startTravel(g.zid, 'respawn', null, ''); } } }
    else { fxQ = []; dmgQ = []; } };

  // ---------------------------------------------------------- effect recordings (LW.REC)
  // A recorder stands in for the canvas while effects draw: LW's draw helpers (js/core.js) and the canvas calls they make become
  // compact commands in SCREEN space. The receiver replays them shifted by the difference between the two cameras (same zone,
  // same layout, so screen = world projection - camera). Sprites are sent as '<sprite id>.<frame list>.<index>'; other images skipped.
  const r1 = v => typeof v === 'number' ? Math.round(v * 10) / 10 : v;
  let imgIdx = new WeakMap(), imgMiss = new WeakSet(), idxAt = -1;
  const FIELDS = ['f', 'ff', 'wh', 'whf', 'gf', 'gff'];
  function imgKey(img) { let k = imgIdx.get(img); if (k) return k; if (imgMiss.has(img)) return null;
    const n = Object.keys(LW.SPR).length; if (n !== idxAt) { idxAt = n; for (const id in LW.SPR) { const S = LW.SPR[id]; for (const f of FIELDS) if (Array.isArray(S[f])) S[f].forEach((c, i) => { if (c && typeof c === 'object') imgIdx.set(c, id + '.' + f + '.' + i); }); } }
    k = imgIdx.get(img); if (!k) imgMiss.add(img); return k || null; }
  function imgOf(k) { const [id, f, i] = k.split('.'), S = LW.SPR[id]; return S && S[f] && S[f][+i]; }
  function recorder() { const L = [], st = []; let fs = null, a = 1, gco = 'source-over', ea = 1, eg = 'source-over';
    const sync = () => { if (r.globalAlpha !== ea) { ea = r.globalAlpha; L.push(['a', r1(ea)]); } if (r.globalCompositeOperation !== eg) { eg = r.globalCompositeOperation; L.push(['g', eg]); } };
    const r = { globalAlpha: 1, globalCompositeOperation: 'source-over', fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, imageSmoothingEnabled: false,
      cmd(name, ...v) { sync(); L.push([name, ...v.map(r1)]); },
      take() { const out = L.splice(0); st.length = 0; ea = 1; eg = 'source-over'; r.globalAlpha = 1; r.globalCompositeOperation = 'source-over'; fs = null; return out; },
      fillRect(x, y, w, h) { sync(); if (r.fillStyle !== fs) { fs = r.fillStyle; L.push(['fs', fs]); } L.push(['fr', r1(x), r1(y), r1(w), r1(h)]); },
      drawImage(img, ...v) { const k = imgKey(img); if (!k) return; sync(); L.push(['img', k, ...v.map(r1)]); },
      save() { st.push([r.globalAlpha, r.globalCompositeOperation, r.fillStyle, ea, eg, fs]); L.push(['sv']); },
      restore() { const s = st.pop(); if (s) [r.globalAlpha, r.globalCompositeOperation, r.fillStyle, ea, eg, fs] = s; L.push(['rs']); },
      translate(x, y) { L.push(['tr', r1(x), r1(y)]); }, rotate(v) { L.push(['ro', Math.round(v * 1000) / 1000]); }, scale(x, y) { L.push(['sc', Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000]); },
      beginPath() { L.push(['bp']); }, closePath() { L.push(['cp']); }, rect(...v) { L.push(['rect', ...v.map(r1)]); }, ellipse(...v) { L.push(['elp', ...v.map(r1)]); }, arc(...v) { L.push(['arc', ...v.map(r1)]); },
      moveTo(x, y) { L.push(['mt', r1(x), r1(y)]); }, lineTo(x, y) { L.push(['lt', r1(x), r1(y)]); },
      fill() { sync(); L.push(['fill', r.fillStyle]); }, stroke() { sync(); L.push(['stroke', r.strokeStyle, r.lineWidth]); }, clip() { L.push(['clip']); } };
    return r; }
  function play(ctx, L) { for (const c of L) { switch (c[0]) {
      case 'a': ctx.globalAlpha = c[1]; break; case 'g': ctx.globalCompositeOperation = c[1]; break; case 'fs': ctx.fillStyle = c[1]; break;
      case 'fr': ctx.fillRect(c[1], c[2], c[3], c[4]); break; case 'R': ctx.fillStyle = c[5]; ctx.fillRect(Math.round(c[1]), Math.round(c[2]), c[3], c[4]); break;
      case 'frame': LW.frame(ctx, c[1], c[2], c[3], c[4], c[5]); break; case 'disc': LW.disc(ctx, c[1], c[2], c[3], c[4]); break;
      case 'ell': LW.ell(ctx, c[1], c[2], c[3], c[4], c[5]); break; case 'ering': LW.ering(ctx, c[1], c[2], c[3], c[4], c[5], c[6]); break;
      case 'pline': LW.pline(ctx, c[1], c[2], c[3], c[4], c[5]); break; case 'tx': LW.tx(ctx, c[1], c[2], c[3], c[4], c[5], c[6]); break;
      case 'img': { const im = imgOf(c[1]); if (im) ctx.drawImage(im, ...c.slice(2)); break; }
      case 'sv': ctx.save(); break; case 'rs': ctx.restore(); break; case 'tr': ctx.translate(c[1], c[2]); break; case 'ro': ctx.rotate(c[1]); break; case 'sc': ctx.scale(c[1], c[2]); break;
      case 'bp': ctx.beginPath(); break; case 'cp': ctx.closePath(); break; case 'rect': ctx.rect(...c.slice(1)); break; case 'elp': ctx.ellipse(...c.slice(1)); break; case 'arc': ctx.arc(...c.slice(1)); break;
      case 'mt': ctx.moveTo(c[1], c[2]); break; case 'lt': ctx.lineTo(c[1], c[2]); break; case 'fill': ctx.fillStyle = c[1]; ctx.fill(); break;
      case 'stroke': ctx.strokeStyle = c[1]; ctx.lineWidth = c[2]; ctx.stroke(); break; case 'clip': ctx.clip(); break; } } }
  // record the effects of one kind ('e' = the monsters' (host), 'p' = my own spells) -> { g: ground, o: over, l: lights (world space) }
  function record(mine) { const g = G(), rc = recorder(), out = { g: [], o: [], l: [] }, fx = g.fx.filter(mine);
    if (!fx.length) return null; const pt0 = g.pt.length, tx0 = g.txt.length, la = LW.Light.add;
    LW.REC = rc; LW.Light.add = (x, y, z, r, c, a) => { out.l.push([r2(x), r2(y), r2(z), Math.round(r), c, r2(a)]); };
    const run = (f, fn) => { try { if (f._tg) C.withTarget(f._tg, fn); else fn(); } catch (_) { } };
    try { for (const f of fx) if (f.ground) run(f, () => f.ground(f, rc)); out.g = rc.take();
      for (const f of fx) if (f.over) run(f, () => f.over(f, rc)); out.o = rc.take();
      for (const f of fx) if (f.light) run(f, () => f.light(f)); }
    finally { LW.REC = null; LW.Light.add = la; if (g.pt.length > pt0) g.pt.length = pt0; if (g.txt.length > tx0) g.txt.length = tx0; }   // draws that spawn particles: not twice
    return out; }
  let sentE = false, sentP = false;
  function recordAndSend() { const cam = [Math.round(LW.cam.x), Math.round(LW.cam.y)];
    if (N.host) { const e = record(f => f._en); if (e || sentE) { const m = Object.assign({ t: 'fr', k: 'e', zk: N.zk, c: cam }, e || { g: [], o: [], l: [] }); for (const q of party()) if (sameZone(q)) send(m, q.id); sentE = !!e; } }
    const p = record(f => !f._en && !f._net); if (p || sentP) { send(Object.assign({ t: 'fr', k: 'p', zk: N.zk, c: cam }, p || { g: [], o: [], l: [] })); sentP = !!p; } }
  N.frames = {};
  const frames = () => { const g = G(), out = []; for (const k in N.frames) { const F = N.frames[k]; if (g.t - F.at > .4 || F.m.zk !== N.zk) { delete N.frames[k]; continue; } out.push(F.m); } return out; };
  function replay(ctx, layer) { if (!N.on) return; for (const m of frames()) { const L = m[layer]; if (!L || !L.length) continue;
    ctx.save(); ctx.translate(m.c[0] - Math.round(LW.cam.x), m.c[1] - Math.round(LW.cam.y)); try { play(ctx, L); } catch (_) { } ctx.restore(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; } }
  C.hooks.ground.push(ctx => replay(ctx, 'g'));
  C.hooks.over.unshift(ctx => replay(ctx, 'o'));
  C.hooks.lights.push(() => { if (!N.on) return; for (const m of frames()) for (const l of m.l || []) LW.Light.add(l[0], l[1], l[2], l[3], l[4], l[5]); });

  // ---------------------------------------------------------- drawing: the other witches, their minions, names, revive rings
  const w2s = (x, y, z) => LW.World.w2s(x, y, z);
  function drawAv(c, av) { const g = G(), D = LW.Doll && LW.Doll.get(av); if (!D) return; const [sx, sy] = w2s(av.x, av.y);
    const fr = av.moving ? (Math.floor(av.walk) & 3) : 0, fl = av.dx > 0, V = av.back ? D.back : D.front, img = (fl ? V.ff : V.f)[fr], H = D.held;
    c.globalAlpha = av.dead ? .35 + .1 * Math.sin(g.t * 3) : 1;
    const X = Math.round(sx) - 12, Y = Math.round(sy) - 30, by = fr & 1 ? 0 : 1, lift = av.cast > 0 ? 4 : 0, hx = fl ? X + 24 - H.x - H.w : X + H.x, hy = Y + H.y + by - lift, held = fl ? H.ff : H.f;
    if (av.back) c.drawImage(held, hx, hy); c.drawImage(img, X - 4, Y); if (!av.back) c.drawImage(held, hx, hy); c.globalAlpha = 1;
    if (av.cast > 0) { const tx = fl ? hx + H.w - 1 - H.tx : hx + H.tx; LW.R(tx - 1, hy + H.ty - 1, 3, 3, H.glow); LW.R(tx, hy + H.ty, 1, 1, '#ffffff'); }
    av.topY = Y; }
  function drawMn(c, mn) { const [x, y, spr, face, z] = mn, S = LW.SPR[spr]; if (!S) return; const [sx, sy] = w2s(x, y), fi = S.f.length > 1 ? Math.floor(G().t * 6) % 2 : 0, fly = S.fly || 0;
    c.drawImage((face > 0 ? S.ff : S.f)[fi], Math.round(sx) - (S.w >> 1), Math.round(sy) - S.h - fly - Math.round((z || 0) * 16)); }
  const inView = () => party().filter(q => sameZone(q) && (G().mode === 'play' || G().mode === 'dead'));
  C.hooks.depth.push(dl => { if (!N.on) return; for (const q of inView()) { const av = q.av; dl.push({ k: av.x + av.y, fn: c => drawAv(c, av), wx: av.x, wy: av.y, ghost: true }); for (const mn of av.mn) dl.push({ k: mn[0] + mn[1], fn: c => drawMn(c, mn) }); } });
  C.hooks.ground.push(ctx => { if (!N.on) return; for (const q of inView()) { const [sx, sy] = w2s(q.av.x, q.av.y); LW.ell(ctx, sx, sy, 6, 3, 'rgba(4,6,14,.45)');
    if (q.revT > 0) { C.isoRing(ctx, q.av.x, q.av.y, .9, '#5a4a30'); C.isoRing(ctx, q.av.x, q.av.y, .9 * q.revT / REVIVE_T, '#ffe8a0'); } } });
  C.hooks.lights.push(() => { if (!N.on) return; for (const q of inView()) if (!q.av.dead) LW.Light.add(q.av.x, q.av.y, 1.2, 70, '#ffbe6e', .7); });
  C.hooks.over.push(ctx => { if (!N.on) return; for (const q of inView()) { const av = q.av, [sx] = w2s(av.x, av.y), Y = (av.topY || 0) - 8, X = Math.round(sx);
    LW.txs(q.name, X, Y - 6, av.dead ? '#a08080' : LW.UIC.goldHi, 1, 1);
    LW.R(X - 10, Y + 1, 20, 3, '#0a0810'); LW.R(X - 9, Y + 2, Math.max(0, Math.round(18 * av.hp / Math.max(1, av.mhp))), 1, av.dead ? '#604040' : '#58d040');
    if (av.dead && !av.hc && q.revT <= 0) LW.txs(LW.t('net.reviveHint'), X, Y - 14, LW.UIC.dim, 1, 1); } });
  // HUD: room code + party, travel countdown, your own ghost
  N.drawHud = ctx => { if (!N.open || !N.inGame) return; const g = G(), U = LW.UIC; let y = 24;
    LW.tx(ctx, LW.t('net.hud', { code: N.code, n: N.size(), max: MAX }), 4, y, N.on ? U.goldHi : U.dim); y += 9;
    for (const q of party()) { const av = q.av; LW.tx(ctx, LW.t('net.member', { n: q.name, l: q.lvl }) + (sameZone(q) ? '' : '  ...'), 4, y, av && av.dead ? '#a06060' : U.text);
      if (av) { LW.R(4, y + 7, 40, 2, '#0a0810'); LW.R(4, y + 7, Math.max(0, Math.round(40 * av.hp / Math.max(1, av.mhp))), 2, av.dead ? '#604040' : '#58d040'); } y += 12; }
    if (N.pend) { const m = N.pend.m, zn = LW.has('zone.' + m.id + '.name') ? LW.t('zone.' + m.id + '.name') : m.id;
      LW.txs(m.how === 'respawn' ? LW.t('net.respawning', { s: Math.ceil(N.pend.t) }) : LW.t('net.travel', { n: m.by || '', zone: zn, s: Math.ceil(N.pend.t) }), LW.W / 2, 40, U.goldHi, 1, 1); }
    if (g.p && g.p.ghost) LW.txs(LW.t(party().some(q => sameZone(q) && !q.av.dead) ? 'net.ghost' : 'net.ghostAll'), LW.W / 2, 52, '#c0a0a0', 1, 1); };
})();
