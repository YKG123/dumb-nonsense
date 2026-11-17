'use strict';
// node tools/check_items.js — validates js/data/items.js (+ text + icons) and prints a gear balance table.
const path = require('path'), root = path.join(__dirname, '..');
global.window = global;
const addText = (src, dst) => { for (const k in src) { if (src[k] && typeof src[k] === 'object' && !Array.isArray(src[k])) { dst[k] = dst[k] || {}; addText(src[k], dst[k]); } else dst[k] = src[k]; } };
const icons = {}, errs = [], err = s => errs.push(s);
global.LW = { TEXT: {}, addText(src, dst) { addText(src, dst || LW.TEXT); }, SPR: {},
  Sprites: { reg(id, d) { if (icons[id]) err('duplicate icon ' + id); icons[id] = d; const fr = d.frames || [d.rows]; for (const rows of fr) { const w = rows[0].length; rows.forEach((r, y) => { if (r.length !== w) err(`icon ${id}: row ${y} is ${r.length} wide, expected ${w}`); for (const ch of r) if (ch !== '.' && !d.pal[ch]) err(`icon ${id}: char '${ch}' not in palette`); }); d.w = w; d.h = rows.length; } return d; } } };
for (const f of ['js/data/balance.js', 'js/text/en.js', 'js/data/items.js', 'js/text/en_items.js', 'js/art/sprites_items.js']) { try { require(path.join(root, f)); } catch (e) { err('LOAD ' + f + ': ' + e.message); } }
const B = LW.Bal, D = LW.ITEMDATA, TX = LW.TEXT, ST = TX.stat;
const curveOk = c => !!B.AFFIX[c] || c === 'baseArmour' || c === 'baseWard';
const curve = (c, l) => c === 'baseArmour' ? B.baseArmour(l) : c === 'baseWard' ? B.baseWard(l) : B.AFFIX[c](l);
const icon = (id, w, where) => { if (!icons[id]) err(`${where}: icon ${id} not registered`); else if (w && (icons[id].w !== w || icons[id].h !== w)) err(`${where}: icon ${id} is ${icons[id].w}x${icons[id].h}, expected ${w}x${w}`); };

// ---------------------------------------------------------------- validation
for (const id in D.bases) { const b = D.bases[id];
  if (!D.slots.includes(b.slot)) err(`base ${id}: bad slot ${b.slot}`);
  if (!TX.base || !TX.base[id]) err(`base ${id}: no text`);
  if (!(b.lvl >= 1)) err(`base ${id}: bad lvl`);
  icon(b.icon, 16, 'base ' + id);
  for (const k in b.imp) { if (!ST[k]) err(`base ${id}: unknown stat ${k}`); if (!curveOk(b.imp[k][0])) err(`base ${id}: unknown curve ${b.imp[k][0]}`); } }
for (const s of D.slots) { if (!Object.values(D.bases).some(b => b.slot === s && b.lvl === 1)) err(`slot ${s}: no level-1 base`); if (!TX.slot || !TX.slot[s]) err(`slot ${s}: no text`); if (!TX.rareName.b[s]) err(`slot ${s}: no rare nouns`); }
let np = 0, ns = 0;
for (const id in D.affixes) { const a = D.affixes[id];
  if (a.kind === 'p') np++; else if (a.kind === 's') ns++; else err(`affix ${id}: bad kind`);
  if (!ST[a.stat]) err(`affix ${id}: unknown stat ${a.stat}`);
  if (!B.AFFIX[a.curve]) err(`affix ${id}: unknown curve ${a.curve}`);
  if (!TX.affix || !TX.affix[id]) err(`affix ${id}: no text`);
  else if ((a.kind === 's') !== /^of /.test(TX.affix[id])) err(`affix ${id}: text '${TX.affix[id]}' does not match kind ${a.kind}`);
  for (const s of a.slots) if (!D.slots.includes(s)) err(`affix ${id}: bad slot ${s}`);
  for (const s in a.sm || {}) if (!a.slots.includes(s)) err(`affix ${id}: sm for slot ${s} not in slots`);
  if (!(a.w > 0) || !a.group) err(`affix ${id}: weight/group`); }
for (const s of D.slots) for (const k of ['p', 's']) { const g = new Set(Object.values(D.affixes).filter(a => a.kind === k && a.slots.includes(s) && !a.minIlvl).map(a => a.group)); if (g.size < 3) err(`slot ${s}: only ${g.size} ${k} groups available at ilvl 1 (need 3)`); }
for (const id in D.uniques) { const u = D.uniques[id];
  if (!D.bases[u.base]) err(`unique ${id}: unknown base ${u.base}`); else if (D.bases[u.base].lvl > u.lvl) err(`unique ${id}: base lvl above unique lvl`);
  const t = TX.unique && TX.unique[id]; if (!t || !t.name || !t.flavor) err(`unique ${id}: no text`); else if (t.flavor.length > 56) err(`unique ${id}: flavor ${t.flavor.length} chars`);
  icon(u.icon, 16, 'unique ' + id);
  for (const k in u.mods) { if (!ST[k]) err(`unique ${id}: unknown stat ${k}`); const v = u.mods[k]; if (Array.isArray(v) ? !(v.length === 2 && v[0] < v[1]) : typeof v !== 'number' || !isFinite(v)) err(`unique ${id}: bad value for ${k}: ${v}`); } }
const CUR = ['transmute', 'augment', 'alchemy', 'regal', 'chaos', 'exalt', 'annul', 'scour', 'divine', 'kindle'];
for (const id of CUR) { const c = D.currency[id]; if (!c) { err(`currency ${id} missing`); continue; } if (!TX.cur || !TX.cur[id] || !TX.cur[id].name || !TX.cur[id].desc) err(`currency ${id}: no text`); if (c.icon !== 'icon_cur_' + id) err(`currency ${id}: icon id`); icon(c.icon, 12, 'currency ' + id); }
for (const id in D.currency) if (!CUR.includes(id)) err(`currency ${id}: unexpected`);
for (const id of ['icon_gold', 'icon_flask', 'icon_flask_empty']) icon(id, 0, 'misc');
for (const k of ['base', 'affix', 'unique']) for (const id in TX[k]) if (!(k === 'base' ? D.bases : k === 'affix' ? D.affixes : D.uniques)[id]) err(`text ${k}.${id}: no such data id`);

console.log(`bases ${Object.keys(D.bases).length}  affixes ${np}p + ${ns}s  uniques ${Object.keys(D.uniques).length}  currency ${Object.keys(D.currency).length}  icons ${Object.keys(icons).length}`);
if (errs.length) { console.log('\nERRORS (' + errs.length + '):\n  ' + errs.join('\n  ')); } else console.log('validation OK');

// ---------------------------------------------------------------- balance table
// expected (average) value of an affix on a slot at an item level, using the tier weighting from the items.js header
const expAffix = (id, slot, ilvl) => { const a = D.affixes[id]; if (!a.slots.includes(slot)) throw new Error(id + ' cannot roll on ' + slot); if ((a.minIlvl || 1) > ilvl) return 0; const m = a.mult * (a.sm && a.sm[slot] || 1); if (a.curve === 'one') return m; const tmax = B.tierFor(ilvl); let s = 0, ws = 0; for (let d = 0; d < D.tierW.length && tmax - d >= 0; d++) { s += D.tierW[d] * B.AFFIX[a.curve](B.TIERS[tmax - d]) * m; ws += D.tierW[d]; } return s / ws; };
const bestBase = (famId, L) => { let best = null; for (const id in D.bases) { const b = D.bases[id]; if (b.fam === famId && b.lvl <= L && (!best || b.lvl > best.lvl)) best = b; } return best; };
const impOf = b => { const o = {}; for (const k in b.imp) o[k] = curve(b.imp[k][0], b.lvl) * b.imp[k][1]; return o; };
// A believable "average rare" set for a fire caster in armour gear: 4 useful affixes per item (the other 0-2 are assumed junk).
const RARE = { weapon: ['staff', 'p_incDamage', 'p_flatFire', 's_castSpeed', 's_critChance'], lantern: ['lantern_f', 'p_incFire', 'p_life', 's_resFire', 's_resCold'],
  hat: ['hat_a', 'p_life', 'p_armour', 's_resLight', 's_resShadow'], robe: ['robe_a', 'p_life', 'p_armour', 'p_incArmour', 's_resFire'],
  gloves: ['gloves_a', 'p_life', 'p_armour', 'p_flatFire', 's_castSpeed'], boots: ['boots_a', 'p_life', 'p_armour', 'p_moveSpeed', 's_resCold'],
  amulet: ['amulet_tooth', 'p_life', 'p_incDamage', 's_resLight', 's_critMulti'], ring: ['ring_iron', 'p_life', 'p_flatFire', 's_resShadow', 's_leech'] };
// the same character in magic items (1 prefix + 1 suffix) — what a player really wears in Act 1
const MAGIC = { weapon: ['staff', 'p_incDamage', 's_castSpeed'], lantern: ['lantern_f', 'p_incFire', 's_resFire'], hat: ['hat_a', 'p_life', 's_resLight'], robe: ['robe_a', 'p_life', 's_resFire'],
  gloves: ['gloves_a', 'p_armour', 's_castSpeed'], boots: ['boots_a', 'p_moveSpeed', 's_resCold'], amulet: ['amulet_tooth', 'p_life', 's_resShadow'], ring: ['ring_iron', 'p_life', 's_resAll'] };
// a min-maxed damage set (every damage prefix, top-tier rolls are still averaged) to show the ceiling
const BIS = { weapon: ['staff', 'p_incDamage', 'p_incFire', 'p_flatFire', 's_castSpeed'], lantern: ['lantern_f', 'p_incDamage', 'p_incFire', 'p_flatFire'], gloves: ['gloves_a', 'p_flatFire', 's_castSpeed'],
  amulet: ['amulet_ember', 'p_incDamage', 'p_incFire', 'p_flatFire', 's_castSpeed'], ring: ['ring_signet', 'p_incDamage', 'p_incFire', 'p_flatFire'] };
const build = (set, L) => { const src = []; for (const eq in set) { const slot = eq.replace(/\d$/, ''), [famId, ...affs] = set[eq]; const b = bestBase(famId, L) || bestBase('ring_iron', L); const groups = new Set(); let p = 0, s = 0; src.push(impOf(b)); for (const id of affs) { const a = D.affixes[id]; if (groups.has(a.group)) throw new Error('group clash ' + id); groups.add(a.group); a.kind === 'p' ? p++ : s++; src.push({ [a.stat]: expAffix(id, slot, L) }); } if (p > 3 || s > 3) throw new Error('too many affixes on ' + eq); } return B.aggregate(src); };
const row = (name, set, L) => { const raw = build(set, L), st = B.derive(L, raw), g = k => raw[k] || 0;
  const hit = B.mDmg(L), dr = st.armour / (st.armour + 8 * hit);
  const inc = g('incDamage') + g('incFire'), flat = (g('flatFire') + g('flatAll')) / B.spellBase(L);
  const resSum = g('resFire') + g('resCold') + g('resLight') + g('resShadow') + 4 * g('resAll'), oneRes = expAffix('s_resFire', 'hat', L);
  return [name, L, Math.round(g('life')), (g('life') / B.pLife(L)).toFixed(2), st.armour, Math.round(dr * 100) + '%', Math.round(inc) + '%', Math.round(flat * 100) + '%', ((1 + inc / 100) * (1 + flat)).toFixed(2) + 'x',
    Math.round(g('castSpeed')) + '%', Math.round(resSum / 4) + '%', oneRes.toFixed(1), Math.ceil(75 / oneRes), Math.round(g('moveSpeed')) + '%']; };
const head = ['set', 'L', 'life', 'xpLife', 'armour', 'physDR', 'inc', 'flat', 'dmgMult', 'cast', 'res/elem', '1 res sfx', 'sfx to cap', 'move'];
const rows = [head];
try {
  for (const L of [1, 10]) rows.push(row('magic', MAGIC, L));
  for (const L of [1, 10, 20, 30, 40, 60]) rows.push(row('rare', RARE, L));
  for (const L of [10, 20, 40, 60]) rows.push(row('dmg-max', BIS, L));
  const wd = head.map((_, i) => Math.max(...rows.map(r => String(r[i]).length)));
  console.log('\nGEAR BALANCE (expected values; "rare" = 9 average rares with 4 useful affixes each, armour bases, staff + flame lantern)');
  for (const r of rows) console.log('  ' + r.map((c, i) => String(c).padStart(wd[i])).join('  '));
  console.log('  targets: xpLife .8-1.2 | physDR 35-55% | dmgMult ~1.6x L10 (magic), ~2.5x L20, 3.5-4.5x L40 | 3-4 suffixes to cap one resist');
  // ward set
  console.log('\nWARD SET (ward bases + p_ward on hat/robe/gloves/boots + p_incWard on robe)');
  for (const L of [1, 10, 20, 30, 40, 60]) { const set = {}; for (const s of ['hat', 'robe', 'gloves', 'boots']) set[s] = [s + '_w', 'p_ward'].concat(s === 'robe' ? ['p_incWard'] : []); const st = B.derive(L, build(set, L)); console.log(`  L${String(L).padStart(2)}  ward ${String(st.maxWard).padStart(4)}  = ${(st.maxWard / B.pLife(L)).toFixed(2)} x base life, ${(st.maxWard / B.mDmg(L)).toFixed(1)} standard hits`); }
  // unique listing
  console.log('\nUNIQUES');
  const fmt = v => Array.isArray(v) ? v[0] + '..' + v[1] : v;
  for (const id in D.uniques) { const u = D.uniques[id], b = D.bases[u.base]; console.log(`  L${String(u.lvl).padStart(2)} ${(TX.unique[id] ? TX.unique[id].name : id).padEnd(24)} ${b.slot.padEnd(7)} ` + Object.keys(u.mods).map(k => k + ' ' + fmt(u.mods[k])).join(', ')); }
} catch (e) { console.log('TABLE ERROR: ' + e.stack); errs.push(e.message); }
process.exit(errs.length ? 1 : 0);
