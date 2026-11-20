#!/usr/bin/env node
// Validates skills / passive tree / text / icons and prints sample-build numbers.   usage: node tools/check_build.js
'use strict';
const path = require('path'), root = path.resolve(__dirname, '..');
global.window = global;
const merge = (dst, src) => { for (const k in src) { if (src[k] && typeof src[k] === 'object' && !Array.isArray(src[k])) merge(dst[k] = dst[k] || {}, src[k]); else dst[k] = src[k]; } return dst; };
const icons = new Set();
global.LW = { TEXT: {}, addText(src, dst) { merge(dst || LW.TEXT, src); }, SPR: {}, Sprites: { reg(id, d) { icons.add(id); LW.SPR[id] = d; return d; } } };
for (const f of ['js/data/balance.js', 'js/text/en.js', 'js/data/skills.js', 'js/data/tree.js', 'js/text/en_skills.js', 'js/text/en_tree.js', 'js/art/sprites_skills.js'])
  try { require(path.join(root, f)); } catch (e) { console.log('!! cannot load ' + f + ': ' + e.message); }
const B = LW.Bal, S = LW.SKILLS, T = LW.TREE, TX = LW.TEXT, N = T.nodes;
let errs = 0; const err = s => { errs++; console.log('ERROR ' + s); };
const statOk = (o, where) => { for (const k in o || {}) if (!TX.stat[k]) err('unknown stat key ' + k + ' in ' + where); };

// ---------------------------------------------------------------- skills
const KINDS = Object.keys(TX.kind || {}), ELEMS = ['fire', 'cold', 'light', 'shadow'], TAGS = ['proj', 'area', 'dot', 'minion', 'move', 'buff', 'heal'];
const st0 = L => B.derive(L, {});
console.log('== SKILLS (std hits. primary: per 0.34 s. mana skills: hits/mana unit (guide ~2.8), spam dps vs primary (guide ~2.5x); utility: cooldown)');
console.log('id               kind    elem   unl  dmg  hits   cast    cd  mana  perCast  hits/mana  spam');
for (const id of LW.SKILL_ORDER) { const s = S[id];
  if (!KINDS.includes(s.kind)) err('skill ' + id + ' kind ' + s.kind + ' has no kind text');
  if (!ELEMS.includes(s.elem)) err('skill ' + id + ' elem'); for (const t of s.tags) if (!TAGS.includes(t)) err('skill ' + id + ' tag ' + t);
  if (!TX.skill[id] || !TX.skill[id].name || !TX.skill[id].desc) err('skill ' + id + ' has no text'); else if (TX.skill[id].desc.length > 110) err('skill ' + id + ' desc too long (' + TX.skill[id].desc.length + ')');
  if (s.icon !== 'icon_skill_' + id || !icons.has(s.icon)) err('skill ' + id + ' icon not registered');
  if (s.params && s.params.stats) statOk(s.params.stats, 'skill ' + id);
  const per = s.dmg * (s.hits || 1), dmgSkill = !s.primary && s.dmg > 0;
  if (dmgSkill && s.cd) err('skill ' + id + ': damage skills are mana-gated (cd must be 0)');
  if (dmgSkill && !(s.cast > 0)) err('skill ' + id + ': mana skill needs a cast time');
  if (!s.primary && !s.cd && !(s.mana > 0)) err('skill ' + id + ': no cooldown and no mana cost');
  console.log(id.padEnd(16), s.kind.padEnd(7), s.elem.padEnd(6), String(s.unlock).padStart(3), s.dmg.toFixed(2).padStart(5), String(s.hits || 1).padStart(4), (s.cast || 0).toFixed(2).padStart(6), String(s.cd || '').padStart(5),
    s.mana.toFixed(1).padStart(5), per.toFixed(2).padStart(7), dmgSkill ? (per / s.mana).toFixed(2).padStart(10) : ''.padStart(10), s.primary ? (per / (s.cast / 0.34)).toFixed(2) + 'x' : dmgSkill ? (per / s.cast * 0.34).toFixed(2) + 'x' : '');
}
for (const e of ELEMS) { const pr = LW.SKILL_ORDER.filter(i => S[i].elem === e && S[i].primary).length, cdn = LW.SKILL_ORDER.filter(i => S[i].elem === e && !S[i].primary).length; if (pr < 1 || cdn < 2) err('element ' + e + ' needs 1 primary + 2 mana skills'); }
if (LW.START_BAR.length !== 6 || LW.START_BAR.some(i => i && (!S[i] || S[i].unlock > 1)) || !S[LW.START_BAR[0]].primary) err('START_BAR invalid');
for (const b of ['burn', 'chill', 'freeze', 'shock', 'ward', 'flask']) if (!icons.has('icon_buff_' + b)) err('missing icon_buff_' + b);
// mana: how many casts a full pool buys, and how often regen alone sustains one
for (const L of [1, 20, 40]) { const st = st0(L), c = i => B.skillCost(S[i], st);
  console.log(`mana L${L}: pool ${st.maxMana} regen ${st.manaRegen.toFixed(1)}/s | radiant_burst ${c('radiant_burst')} (${(st.maxMana / c('radiant_burst')).toFixed(1)} per pool, 1 per ${(c('radiant_burst') / st.manaRegen).toFixed(1)} s regen) | comet ${c('comet')} | daybreak ${c('daybreak')}`); }

// ---------------------------------------------------------------- tree
const ids = Object.keys(N), cnt = {}, wingCnt = {};
for (const id of ids) { const n = N[id]; cnt[n.kind] = (cnt[n.kind] || 0) + 1; (wingCnt[n.wing] = wingCnt[n.wing] || { small: 0, notable: 0, keystone: 0, start: 0 })[n.kind]++;
  statOk(n.stats, 'tree ' + id);
  for (const l of n.links) { if (!N[l]) err('tree ' + id + ' links to missing ' + l); else if (!N[l].links.includes(id)) err('tree link not symmetric ' + id + ' -> ' + l); }
  if (n.kind !== 'small' && !(TX.tree[id] && TX.tree[id].name)) err('tree ' + id + ' (' + n.kind + ') has no text');
  if (Math.abs(n.x) > 480 || Math.abs(n.y) > 300) err('tree ' + id + ' out of bounds ' + n.x + ',' + n.y);   // the tree screen pans (bounds from LW.TREE.bounds)
  for (const k of ['incLife', 'life']) if (n.stats[k]) err('tree ' + id + ': no life on the passive tree (' + k + ')');
  if (n.stats.moreLife > 0 && !['he_SE', 'sh_K1'].includes(id)) err('tree ' + id + ': moreLife only on the Iron Hearth / Blood Magic keystones');
  if (n.kind === 'keystone') for (const k in n.stats) if (k.startsWith('more') && k !== 'moreTaken' && n.stats[k] > 35) err('keystone ' + id + ' more > 35'); }
let minD = 1e9, minP = ''; for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) { const a = N[ids[i]], b = N[ids[j]], d = Math.hypot(a.x - b.x, a.y - b.y); if (d < minD) { minD = d; minP = ids[i] + '/' + ids[j]; } if (d < 9) err('nodes overlap ' + ids[i] + ' ' + ids[j] + ' d=' + d.toFixed(1)); }
const seen = new Set([T.start]), qu = [T.start]; while (qu.length) for (const l of N[qu.pop()].links) if (!seen.has(l)) { seen.add(l); qu.push(l); }
if (seen.size !== ids.length) err('tree not connected: ' + ids.filter(i => !seen.has(i)).join(','));
const ks = new Set(); for (const id of ids) for (const k in N[id].stats) if (k.startsWith('ks_')) ks.add(k);
for (const k in TX.stat) if (k.startsWith('ks_') && !ks.has(k)) err('keystone flag unused: ' + k);
if (ids.length < 400 || ids.length > 480) err('tree size ' + ids.length);   // v2: ~112 points at level 100 buy about a quarter of the tree
console.log('\n== TREE ' + ids.length + ' nodes', JSON.stringify(cnt), 'min distance ' + minD.toFixed(1) + ' (' + minP + ')');
for (const w in wingCnt) console.log('  ' + w.padEnd(8), JSON.stringify(wingCnt[w]));

// ---------------------------------------------------------------- sample builds
// Greedy allocator: `must` nodes are pathed to first (shortest path), then the best value-per-point path (<= 4 steps) is taken until `pts` are spent.
function alloc(must, w, pts) {
  const own = new Set([T.start]); let left = pts;
  const val = id => { let v = 0; const s = N[id].stats; for (const k in s) v += (w[k] || 0) * s[k]; return v; };
  const paths = maxLen => { const out = [], dist = new Map(); const q = []; for (const o of own) { dist.set(o, null); q.push([o, []]); }
    while (q.length) { const [id, p] = q.shift(); for (const l of N[id].links) { if (dist.has(l)) continue; const np = p.concat(l); dist.set(l, np); out.push(np); if (np.length < maxLen) q.push([l, np]); } } return out; };
  for (const m of must) { if (own.has(m)) continue; const p = paths(40).find(p => p[p.length - 1] === m); if (p.length > left) continue; for (const i of p) own.add(i); left -= p.length; }
  while (left > 0) { let best = null, bv = 0; for (const p of paths(Math.min(4, left))) { const v = p.reduce((a, i) => a + val(i), 0) / p.length; if (v > bv) { bv = v; best = p; } } if (!best) break; for (const i of best) own.add(i); left -= best.length; }
  own.delete(T.start); return [...own];
}
const L = 40, gear = { incDamage: 180, flatAll: 0.5 * B.spellBase(L), castSpeed: 30, critChance: 15, critMulti: 60 };
const dmgW = el => ({ ['inc' + el]: 1, incDamage: 1, ['more' + el]: 3, moreDamage: 3, castSpeed: 1.6, critChance: 2.2, critMulti: 0.25 });
const BUILDS = [
  { name: 'fire burn/area', skill: 'candlebreath', alt: 'ember', must: ['fi_K1'], w: Object.assign(dmgW('Fire'), { incArea: 1, incDot: .5, incSecondary: .4, igniteChance: .5, area: .4 }) },
  { name: 'lightning crit proj', skill: 'spark', must: ['li_SE', 'li_NB'], w: Object.assign(dmgW('Light'), { incProj: 1, chain: 12, critMulti: .5 }), ctx: { moving: false } },
  { name: 'shadow leech dot', skill: 'hex_lance', alt: 'hexfire', must: ['sh_K1', 'sh_NB'], w: Object.assign(dmgW('Shadow'), { incDot: .8, incProj: .9, leech: 15, duration: .4, critChance: 0, critMulti: 0, castSpeed: 1.2 }) },
  { name: 'wisp summoner', skill: 'moths', minion: true, must: ['la_K1'], w: { incMinion: 1, incDamage: 1, moreMinion: 3, minionCount: 25, incFire: .7, incShadow: .5, incProj: .9, lessCost: .5, duration: .3 } },
  { name: 'hearth tank (frost)', skill: 'frost_shard', must: ['he_SE'], w: { moreLife: 4, incArmour: .8, resAll: 1.5, lifeRegenPct: 10, incHealing: .3, incCold: .5, incDamage: .5, ward: .1, incWard: .2, flaskHeal: .2 } },
];
const incFor = (raw, s) => { const g = k => raw[k] || 0; let i = g('incDamage') + g('inc' + B.ELEM_OF[s.elem]); for (const [t, k] of [['proj', 'incProj'], ['area', 'incArea'], ['dot', 'incDot'], ['minion', 'incMinion']]) if (s.tags.includes(t)) i += g(k); return i + g(s.primary ? 'incPrimary' : 'incSecondary'); };
console.log(`\n== SAMPLE BUILDS  L${L}, 45 points, gear: +180% inc, flat ${gear.flatAll.toFixed(0)}, +30% cast, +15% crit, +60% crit multi.  mLife(${L}) = ${B.mLife(L)}  (target TTK 0.4-1.0 s)`);
const mL = B.mLife(L);
for (const b of BUILDS) {
  const own = alloc(b.must, b.w, 45), tree = B.aggregate(own.map(i => N[i].stats)), raw = B.aggregate([gear].concat(own.map(i => N[i].stats))), st = B.derive(L, raw), s = S[b.skill];
  const treeInc = incFor(tree, s), dps = B.skillDps(s, st, b.ctx); let extra = '', total = dps;
  if (b.minion) { const w = S.wisps, h = B.skillHit(w, st), n = w.params.max + (raw.minionCount || 0), wd = n * h.avg * (1 + h.crit / 100 * (h.critMulti / 100 - 1)) / w.params.rate; total += wd; extra = ` + ${n} wisps ${wd.toFixed(0)} (tree inc for wisps +${incFor(tree, w)}%)`; }
  if (b.alt) { const a = S[b.alt]; extra += ` | ${b.alt}: tree inc +${incFor(tree, a)}%, ${a.primary ? 'dps ' + B.skillDps(a, st).toFixed(0) : 'per cast ' + (B.skillDps(a, st) * (a.cd ? a.cd * st.cdrMult : (a.cast || .34) / st.castMult)).toFixed(0)}`; }
  const kss = own.filter(i => N[i].kind === 'keystone'), nots = own.filter(i => N[i].kind === 'notable').length;
  console.log(`\n${b.name}  [${own.length} pts, ${nots} notables, keystones: ${kss.join(' ') || '-'}]`);
  console.log(`  tree: +${treeInc}% inc for ${b.skill}, regen +${(tree.lifeRegenPct || 0).toFixed(1)}%/s, incArmour +${tree.incArmour || 0}%, more: ${Object.keys(tree).filter(k => k.startsWith('more')).map(k => k + ' x' + tree[k].toFixed(2)).join(' ') || '-'}`);
  console.log(`  ${b.skill} dps ${dps.toFixed(0)}${extra}`);
  console.log(`  total dps ${total.toFixed(0)} -> normal TTK ${(mL / total).toFixed(2)} s (magic ${(mL * 2.4 / total).toFixed(1)} s, rare ${(mL * 6 / total).toFixed(1)} s) | life ${st.maxLife} (${(st.maxLife / B.mDmg(L)).toFixed(1)} std hits raw) crit ${st.critChance}% x${st.critMulti}% cast x${st.castMult.toFixed(2)}`);
  if (b.verbose || process.argv.includes('-v')) console.log('  nodes: ' + own.join(' '));
}
console.log(errs ? `\n${errs} ERROR(S)` : '\nOK: all checks passed'); process.exit(errs ? 1 : 0);
