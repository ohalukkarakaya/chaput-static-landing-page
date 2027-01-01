// Checks the size and knitting calculators. Run: node scripts/test-size-knit.mjs
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const need = createRequire(import.meta.url);
const S = need('../assets/tools/size-core.js'), K = need('../assets/tools/knit-core.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  ' + name); };
const eq = assert.deepEqual;

test('bra: band edges and EN cups', () => {
  for (const [u, b] of [[73, 75], [77, 75], [78, 80], [82, 80], [67.4, 65], [68, 70]]) assert.equal(S.bandOf(u), b);
  const r = S.bra(75, 90); assert.equal(r.band + r.cup, '75B'); assert.equal(r.border, null);
  eq(S.bra(75, 89).border, ['A', 'B']);
  assert.equal(S.bra(80, 101).cup, 'E');
  assert.equal(S.bra(75, 84).error, 'small'); assert.equal(S.bra(75, 104).error, 'large'); assert.equal(S.bra(75, 70).error, 'order');
});
test('bra: brands disagree as their pages say', () => {
  const b = Object.fromEntries(S.bra(75, 90).brands.map((x) => [x.name, x.cup]));
  eq(b.Pinarca, ['B']); eq(b.Koton, ['C']); eq(b.Blackspade, ['B']); eq(b.Dagi, ['B', 'C']);
  const at = (i, d) => S.brandCup(S.BRA_BRANDS[i], 75, 75 + d);
  eq(at(2, 12), ['A']); eq(at(2, 13), ['B']); eq(at(2, 21), ['D']); eq(at(2, 22), ['E / DD']);
  eq(S.brandCup(S.BRA_BRANDS[3], 80, 92), ['A']); eq(S.brandCup(S.BRA_BRANDS[3], 90, 110), ['E']);
  assert.equal(at(1, 19), 'large'); assert.equal(at(0, 11), 'small');
});
test('bra: abroad and sister sizes', () => {
  eq(S.abroad(75, 'B'), { eu: '75B', fr: '90B', it: '3B', uk: '34B', us: '34B' });
  eq(S.abroad(80, 'F'), { eu: '80F', fr: '95F', it: '4F', uk: '36E', us: '36DDD' });
  eq(S.sisters(75, 'B'), { tighter: '70C', looser: '80A' });
  for (const band of [65, 75, 90]) for (const cup of S.CUPS) { const l = S.braLabel(band, cup); const r = S.bra(band, (l.bust[0] + l.bust[1]) / 2); assert.equal(r.band + r.cup, band + cup); }
});
test('clothes: each brand finds its own rows', () => {
  for (const b of S.BRANDS) b.rows.forEach((r, i) => { for (const k of ['bust', 'waist', 'hip']) eq(S.place(b.rows, k, Array.isArray(r[k]) ? r[k][0] : r[k]), { i }); });
  S.JEANS.forEach((r, i) => { if (i && S.JEANS[i - 1].hip[1] === r.hip[0]) return; eq(S.place(S.JEANS, 'hip', r.hip[0]), { i }); });
  const label = (name, kind, m) => { const b = S.BRANDS.find((x) => x.name === name), a = S.clothes(kind, m, b.rows).lead.at; return a.out || b.rows[a.i].size + (a.next !== undefined ? '/' + b.rows[a.next].size : ''); };
  assert.equal(label('Koton', 'top', { bust: 96 }), 'XL'); assert.equal(label('Marks & Spencer', 'top', { bust: 97 }), 'M');
  assert.equal(label('Koton', 'top', { bust: 90 }), 'M/L'); assert.equal(label('Koton', 'top', { bust: 105 }), 'large');
  assert.equal(label('Mavi', 'bottom', { waist: 68, hip: 104 }), 'L');
  assert.equal(S.clothes('dress', { bust: 102, waist: 72, hip: 98 }, S.BRANDS[1].rows).uneven, true);
  const t = S.bustFromBra(75, 'B'); eq([t.lo, t.mid, t.hi], [87, 89, 91]);
});
test('knit: stitches, repeat and edge', () => {
  eq(K.cast(50, 22, 1, 0), { raw: 110, n: 110, cm: 50 });
  assert.equal(K.cast(50, 22, 4, 2).n, 110); assert.equal(K.cast(50, 20, 6, 1).n, 103); assert.equal((K.cast(37.3, 19, 8, 3).n - 3) % 8, 0);
  const h = K.castOn('hirka', { around: 90, ease: 10, band: 3, sts: 20, rows: 28, length: 55 });
  eq(h.pieces.map((p) => p.n), [100, 48]); assert.equal(h.rows, 154);
  eq(K.castOn('kazak', { around: 88, ease: 8, sts: 20 }).pieces.map((p) => p.n), [96, 96]);
  assert.equal(K.castOn('bere', { around: 56, ease: -4, sts: 20, repeat: 4 }).pieces[0].n, 104);
});
test('knit: every baby yoke adds up', () => {
  for (const id of ['b3', 'b6', 'b12', 'b18', 'b24']) for (const [sts, rows] of [[18, 24], [22, 30], [26, 34], [30, 40]]) for (const neck of [24, 26, 28, 30]) {
    const b = K.body(id), o = { chest: b.chest, ease: 5, upper: b.upper, sleeveEase: 4, under: 2.5, depth: b.armhole + 1.5, length: 15, neck, sts, rows }, y = K.yoke(o), r = y.raglan;
    assert.equal(r.neck.back + 2 * r.neck.front + 2 * r.neck.sleeve, r.cast); assert.equal(r.cast + 8 * r.steps, y.split);
    assert.ok(Object.values(r.neck).every((v) => v >= 2 && Number.isInteger(v)), JSON.stringify([id, sts, neck, r]));
    assert.equal(y.plain.rounds.at(-1).to, y.split); assert.ok(y.plain.rounds.every((x) => x.inc >= 0 && x.inc <= x.from), JSON.stringify(y.plain));
    for (const x of y.plain.rounds) assert.equal(x.spread.a * x.spread.k + x.spread.more * (x.spread.k + 1), x.from);
    assert.ok(Math.abs(y.bodyCm - (b.chest + 5)) < 2.3); assert.ok(y.plain.rounds.at(-1).at <= y.depthRows);
  }
});
test('knit: blanket', () => {
  const m = K.blanket({ way: 'motif', w: 90, h: 110, motif: 10, grams: 8, ball: 100 });
  eq([m.x, m.y, m.count, m.balls], [9, 11, 99, 9]);
  const p = K.blanket({ way: 'duz', w: 80, h: 100, sts: 20, rows: 28, grams: 4, ball: 100 });
  eq([p.n, p.rows, Math.round(p.grams), p.balls], [160, 280, 352, 4]);
});
test('knit: shaping returns to the right stitch counts', () => {
  const sum = (l) => l.reduce((a, s) => a + s.v * s.n, 0);
  for (const id of Object.keys(K.BODY)) for (const [sts, rows] of [[14, 20], [20, 28], [28, 36]]) for (const shape of ['round', 'v']) {
    const b = K.body(id), r = K.shaping({ width: (b.chest + 6) / 2, cross: b.cross, armhole: b.armhole + 1.5, neck: b.cross * 0.42, drop: shape === 'v' ? b.armhole : b.armhole * 0.35, shape, cuff: b.upper * 0.75, upper: b.upper + 4, arm: b.arm, sts, rows });
    assert.ok(!r.error, id); assert.equal(sum(r.arm.steps), r.arm.side); assert.equal(r.cross + 2 * r.arm.side, r.back);
    assert.equal(2 * r.shoulder + r.neck.n, r.cross); assert.ok(r.arm.used <= r.arm.rows);
    if (shape === 'round') assert.equal(r.neck.middle + 2 * sum(r.neck.steps), r.neck.n);
    else assert.equal(r.neck.pace.reduce((a, x) => a + x.n, 0), r.neck.each);
    assert.equal(r.sleeve.cuff + 2 * r.sleeve.inc, r.sleeve.upper);
    if (r.cap.fits) { assert.equal(r.cap.ones + 2 * r.cap.twos, r.cap.rest, JSON.stringify([id, sts, r.cap])); assert.equal(r.cap.last + 2 * (r.cap.first + r.cap.rest), r.sleeve.upper); }
    else console.log('  cap does not fit', id, sts, JSON.stringify(r.cap));
  }
  eq(K.pace(5, 40), [{ every: 8, n: 5 }]); eq(K.pace(6, 40), [{ every: 6, n: 4 }, { every: 8, n: 2 }]); assert.equal(K.pace(30, 20), null);
});
test('knit: yarn label', () => {
  assert.equal(K.yarnFromLabel(50, 120).yarn.no, 3); assert.equal(K.yarnFromLabel(100, 200).yarn.no, 4); assert.equal(K.yarnFromLabel(50, 210).yarn.no, 1); assert.equal(K.yarnFromLabel(100, 30).yarn.no, 7);
  assert.equal(K.yarnFromLabel(100, 215).near.no, 3);
});
console.log(`${n} groups passed`);
