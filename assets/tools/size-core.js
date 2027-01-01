// Bra and clothing size maths. Tables are the brands' own pages, read on 2027-01-01 (sources in scripts/build-size-tools.mjs).
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.SizeCore = make(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CUPS = ['AA', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  // EN 13402: bust minus underbust, AA 10-12, A 12-14 ... H 26-28.
  const UK = { AA: 'AA', A: 'A', B: 'B', C: 'C', D: 'D', E: 'DD', F: 'E', G: 'F', H: 'FF' };
  const US = { AA: 'AA', A: 'A', B: 'B', C: 'C', D: 'D', E: 'DD', F: 'DDD', G: 'DDDD', H: 'H' };
  const round1 = (n) => Math.round(n * 10) / 10;

  const bandOf = (under) => Math.round(under / 5) * 5; // 73-77 -> 75
  /** Every cup letter whose range touches the difference: two letters exactly on a border. */
  const pick = (ranges, d) => Object.keys(ranges).filter((k) => d >= ranges[k][0] && d <= ranges[k][1]);
  const steps = (letters, from, step) => Object.fromEntries(letters.map((l, i) => [l, [from + i * step, from + (i + 1) * step]]));
  const EN = steps(CUPS, 10, 2);
  const BRA_BRANDS = [
    { name: 'Pinarca', by: 'diff', cups: steps(['A', 'B', 'C', 'D', 'E', 'F'], 12, 2) },
    { name: 'Koton', by: 'diff', cups: steps(['A', 'B', 'C', 'D'], 10, 2) },
    // Blackspade leaves 1 cm between its ranges (10-12, 13-15 ...): a value in the gap belongs to both.
    { name: 'Blackspade', by: 'diff', cups: steps(['A', 'B', 'C', 'D', 'E / DD'], 9.5, 3), shown: 'A 10–12, B 13–15, C 16–18, D 19–21' },
    // Dagi lists the bust itself: for every band it starts 11 cm above the band number.
    { name: 'Dagi', by: 'band', cups: steps(['A', 'B', 'C', 'D', 'E'], 11, 2) },
  ];
  function brandCup(brand, under, bust) {
    const d = round1(bust - (brand.by === 'band' ? bandOf(under) : under));
    const hit = pick(brand.cups, d), all = Object.values(brand.cups);
    if (hit.length) return hit;
    return d < all[0][0] ? 'small' : 'large';
  }
  function abroad(band, cup) {
    const inch = Math.round((band - 75) / 5) * 2 + 34;
    return { eu: `${band}${cup}`, fr: `${band + 15}${cup}`, it: `${(band - 60) / 5}${cup}`, uk: `${inch}${UK[cup]}`, us: `${inch}${US[cup]}` };
  }
  function sisters(band, cup) {
    const i = CUPS.indexOf(cup), r = {};
    if (band > 60 && i < CUPS.length - 1) r.tighter = `${band - 5}${CUPS[i + 1]}`;
    if (band < 125 && i > 0) r.looser = `${band + 5}${CUPS[i - 1]}`;
    return r;
  }
  function bra(under, bust) {
    const band = bandOf(under), diff = round1(bust - under);
    if (band < 60 || band > 125) return { error: 'band' };
    if (diff <= 0) return { error: 'order' };
    if (diff < 10) return { error: 'small', band, diff };
    if (diff > 28) return { error: 'large', band, diff };
    const hit = pick(EN, diff), cup = hit[hit.length - 1];
    const edge = Math.abs(under - band) >= 2 ? (under > band ? band + 5 : band - 5) : null;
    return {
      band, diff, cup, border: hit.length > 1 ? hit : null, edge: edge && edge >= 60 && edge <= 125 ? edge : null,
      abroad: abroad(band, cup), sisters: sisters(band, cup),
      brands: BRA_BRANDS.map((b) => ({ name: b.name, cup: brandCup(b, under, bust) })),
    };
  }
  /** What a label such as 75B stands for. */
  function braLabel(band, cup) {
    const [lo, hi] = EN[cup];
    return { under: [band - 2, band + 2], bust: [band + lo, band + hi], diff: [lo, hi], abroad: abroad(band, cup), sisters: sisters(band, cup) };
  }

  // ---------- clothes ----------
  // A cell is a number, or [from, to] when the brand gives a range.
  const row = (size, eu, bust, waist, hip) => ({ size, eu, bust, waist, hip });
  const BRANDS = [
    { name: 'Koton', rows: [row('XS', '32–34', [76, 80], [60, 64], [86, 90]), row('S', '36', 84, 68, 94), row('M', '38', 88, 72, 98), row('L', '40', 92, 76, 102), row('XL', '42', 96, 80, 106)] },
    { name: 'Mavi', rows: [row('XXS', '', 76, 58, 84), row('XS', '', 80, 62, 88), row('S', '', 86, 68, 94), row('M', '', 90, 72, 98), row('L', '', 96, 78, 104), row('XL', '', 102, 84, 110), row('XXL', '', 108, 90, 116)] },
    { name: 'Pinarca', note: 'ev giyim', rows: [row('XS', '34', 82, 66, 90), row('S', '36', 86, 70, 94), row('M', '38', 90, 74, 98), row('L', '40', 94, 78, 102), row('XL', '42', 99, 83, 107), row('XXL', '44', 105, 89, 113), row('3XL', '46', 111, 95, 119)] },
    { name: 'Marks & Spencer', rows: [
      row('XS', '34', 78, 61, 86), row('S', '36', 82, 65, 90), row('S', '38', 87, 70, 95), row('M', '40', 92, 75, 100), row('M', '42', 97, 80.5, 105),
      row('L', '44', 102.5, 86, 110), row('L', '46', 108, 92, 115), row('XL', '48', 114, 98, 121), row('XL', '50', 120, 104, 127), row('XXL', '52', 126, 110, 133)] },
  ];
  // Mavi women's jeans: [jean, TR, waist, hip]
  const JEANS = [[22, 32, 52, 54, 81, 83], [23, 32, 54, 56, 83, 85], [24, 34, 57, 59, 85, 87], [25, 34, 60, 62, 88, 90], [26, 36, 62, 64, 90, 92], [27, 36, 65, 67, 92, 95], [28, 38, 67, 69, 96, 98], [29, 38, 70, 72, 98, 100], [30, 40, 72, 74, 101, 103], [31, 40, 75, 77, 103, 105], [32, 42, 77, 79, 106, 108], [33, 42, 80, 82, 108, 110], [34, 44, 83, 85, 111, 113], [35, 44, 86, 88, 113, 115], [36, 46, 88, 88, 117, 117], [38, 48, 93, 93, 122, 122], [40, 50, 97, 97, 127, 127], [42, 52, 102, 102, 132, 132]]
    .map(([jean, tr, a, b, c, d]) => ({ size: String(jean), eu: String(tr), waist: [a, b], hip: [c, d] }));
  const lo = (v) => (Array.isArray(v) ? v[0] : v), hi = (v) => (Array.isArray(v) ? v[1] : v);
  /**
   * Position of a measure in a size table: { i } fits row i, { i, next } sits between two rows, { out } is off the table.
   * Near a row (within 30% of the gap) counts as that row.
   */
  function place(rows, key, v) {
    const last = rows.length - 1;
    for (let i = 0; i <= last; i++) {
      if (v >= lo(rows[i][key]) && v <= hi(rows[i][key])) return { i };
      if (i < last && v > hi(rows[i][key]) && v < lo(rows[i + 1][key])) {
        const t = (v - hi(rows[i][key])) / (lo(rows[i + 1][key]) - hi(rows[i][key]));
        return t <= 0.3 ? { i } : t >= 0.7 ? { i: i + 1 } : { i, next: i + 1 };
      }
    }
    if (v < lo(rows[0][key])) return lo(rows[0][key]) - v <= 2 ? { i: 0 } : { out: 'small' };
    return v - hi(rows[last][key]) <= 1 ? { i: last } : { out: 'large' };
  }
  const top = (p) => (p.out === 'large' ? 99 : p.out ? -1 : p.next ?? p.i);
  /** kind: 'top' looks at the bust, 'bottom' at waist and hips, 'dress' at all. The largest need decides. */
  function clothes(kind, m, rows) {
    const keys = { top: ['bust'], bottom: ['waist', 'hip'], dress: ['bust', 'waist', 'hip'] }[kind].filter((k) => m[k]);
    const each = keys.map((k) => ({ key: k, at: place(rows, k, m[k]) }));
    const lead = each.reduce((a, b) => (top(b.at) > top(a.at) || (top(b.at) === top(a.at) && a.at.next !== undefined && b.at.next === undefined) ? b : a));
    const range = each.map((e) => top(e.at));
    return { each, lead, uneven: Math.max(...range) - Math.min(...range) >= 2 };
  }
  /** Rough bust from a bra label: the band, plus the middle of the brands' cup ranges. */
  const bustFromBra = (band, cup) => { const i = CUPS.indexOf(cup); return { lo: band + 8 + 2 * i, mid: band + 10 + 2 * i, hi: band + 12 + 2 * i }; };

  return { CUPS, EN, BRA_BRANDS, BRANDS, JEANS, bandOf, bra, braLabel, abroad, sisters, brandCup, place, clothes, bustFromBra };
});
