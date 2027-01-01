// Knitting and crochet maths. Body sizes: Craft Yarn Council standards (cm). Gauge = stitches and rows per 10 cm of the user's own swatch.
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.KnitCore = make(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  /** Stitches for a width, rounded to the pattern: a multiple of `repeat` plus `edge` extra stitches. */
  function cast(cm, per10, repeat, edge) {
    const raw = cm * per10 / 10, r = Math.max(1, repeat || 1), e = edge || 0;
    const n = Math.max(1, Math.round((raw - e) / r)) * r + e;
    return { raw, n, cm: n * 10 / per10 };
  }
  const even = (n) => Math.round(n / 2) * 2;

  // id: [label, chest, back waist length, cross back, arm to underarm, upper arm, armhole depth]
  const BODY = {
    b3: ['3 ay', 40.5, 15.5, 18.5, 15.5, 14, 8.5], b6: ['6 ay', 43, 17.5, 19.5, 16.5, 15.5, 9], b12: ['12 ay (1 yaş)', 45.5, 19, 21, 19, 16.5, 9.5], b18: ['18 ay', 48, 20.5, 21.5, 20.5, 17.5, 10], b24: ['24 ay (2 yaş)', 50.5, 21.5, 22, 21.5, 19, 10.5],
    c4: ['4 yaş', 58.5, 24, 25, 26.5, 19, 12], c6: ['6 yaş', 63.5, 26.5, 26, 29, 20.5, 12.5], c8: ['8 yaş', 67, 31.5, 27, 31.5, 21.5, 14], c10: ['10 yaş', 71, 35.5, 28.5, 34.5, 22, 15.5], c12: ['12 yaş', 76, 38, 30.5, 38, 23, 16.5], c14: ['14 yaş', 80, 39.5, 31, 40.5, 23.5, 17.5],
    // Adult rows are the middle of the standard's ranges.
    w1: ['Kadın, göğüs 71–76', 73.5, 42, 36, 42, 25, 16], w2: ['Kadın, göğüs 81–86', 83.5, 43, 37.5, 43, 26, 17], w3: ['Kadın, göğüs 91–97', 94, 43.5, 40, 43, 28, 18], w4: ['Kadın, göğüs 101–107', 104, 44.5, 42.5, 44.5, 30.5, 20], w5: ['Kadın, göğüs 111–117', 114, 45, 44.5, 44.5, 34.5, 21], w6: ['Kadın, göğüs 122–127', 124.5, 45.5, 45.5, 45.5, 39.5, 22],
    m1: ['Erkek, göğüs 86–92', 89, 60, 40, 45.5, 30.5, 22], m2: ['Erkek, göğüs 96–102', 99, 65, 42.5, 47, 33, 23.5], m3: ['Erkek, göğüs 106–112', 109, 67, 45, 49.5, 38, 24.5], m4: ['Erkek, göğüs 116–122', 119, 71, 46, 50.5, 39.5, 26],
  };
  const body = (id) => { const [label, chest, back, cross, arm, upper, armhole] = BODY[id]; return { label, chest, back, cross, arm, upper, armhole }; };

  /** Pieces to cast on. `ease` is added to the body measure (negative for a stretchy hat). */
  function castOn(product, o) {
    const pieces = [], repeat = (o.repeat || 1) === 1 && !o.edge ? 2 : o.repeat; // plain knitting: an even number
    const add = (name, cm) => pieces.push(Object.assign({ name, want: cm }, cast(cm, o.sts, repeat, o.edge)));
    if (product === 'bere') add('Bere (yuvarlak, tek parça)', o.around + o.ease);
    else if (product === 'atki') add('Atkı', o.width);
    else {
      const half = (o.around + o.ease) / 2;
      if (product === 'hirka') { add('Arka', half); add('Her bir ön', (half - o.band) / 2); } else { add('Arka', half); add('Ön', half); }
    }
    return { pieces, rows: o.rows && o.length ? even(o.length * o.rows / 10) : null };
  }

  /** `times` increases spread over `n` stitches: k stitches between them for some, k+1 for the rest. */
  function spread(n, times) {
    if (times <= 0) return null;
    const k = Math.floor(n / times), more = n - k * times;
    return { k, a: times - more, more }; // a groups of k, `more` groups of k+1
  }
  /** Top-down baby vest or cardigan, open at the front (button bands not included). */
  function yoke(o) {
    const g = o.sts / 10, r = o.rows / 10;
    const under = Math.max(2, even(o.under * g));
    const back = even((o.chest + o.ease) / 2 * g) - under; // between the armholes at the split
    const front = back / 2;
    const sleeve = even((o.upper + o.sleeveEase) * g) - under;
    const split = back + 2 * front + 2 * sleeve;
    const depthRows = even(o.depth * r);
    const neckWant = o.neck * g;
    // Raglan: 8 increases on every other row; 4 on the body (2 back, 1 each front), 2 on each sleeve.
    const steps = Math.min(Math.round((split - neckWant) / 8), Math.floor((sleeve - 2) / 2), Math.floor(front) - 2);
    const neck = { front: front - steps, sleeve: sleeve - 2 * steps, back: back - 2 * steps };
    const cast0 = split - 8 * steps;
    const raglan = { cast: cast0, neckCm: cast0 / g, steps, everyRows: 2, rows: 2 * steps, plain: Math.max(0, depthRows - 2 * steps), cm: 2 * steps / r, over: 2 * steps > depthRows, neck };
    // Plain yoke: the same total in three rounds, each growing the yoke by the same share.
    const cast1 = even(neckWant), grow = Math.pow(split / cast1, 1 / 3), rounds = [];
    let n = cast1;
    for (let i = 0; i < 3; i++) {
      const inc = i < 2 ? Math.round(n * (grow - 1)) : split - n;
      rounds.push({ at: Math.round(depthRows * (i + 1) / 4 / 2) * 2, from: n, inc, to: n + inc, spread: spread(n, inc) });
      n += inc;
    }
    return {
      split, back, front, sleeve, under, depthRows,
      body: back + 2 * front + 2 * under, bodyCm: (back + 2 * front + 2 * under) / g, sleeveRound: sleeve + under, sleeveCm: (sleeve + under) / g,
      raglan, plain: { cast: cast1, neckCm: cast1 / g, rounds }, bodyRows: even(o.length * r),
    };
  }

  function blanket(o) {
    if (o.way === 'motif') {
      const x = Math.max(1, Math.round(o.w / o.motif)), y = Math.max(1, Math.round(o.h / o.motif));
      const grams = o.grams ? x * y * o.grams * 1.1 : null;
      return { x, y, count: x * y, w: x * o.motif, h: y * o.motif, grams, balls: grams && o.ball ? Math.ceil(grams / o.ball) : null };
    }
    const c = cast(o.w, o.sts, o.repeat, o.edge), rows = even(o.h * o.rows / 10), h = rows * 10 / o.rows;
    const grams = o.grams ? c.cm * h / 100 * o.grams * 1.1 : null; // grams = weight of a 10 x 10 cm swatch
    return { n: c.n, rows, w: c.cm, h, grams, balls: grams && o.ball ? Math.ceil(grams / o.ball) : null };
  }

  /** Bind-offs at one edge: `first` at once, then 2s, then 1s. */
  function steps(total, first) {
    const out = [Math.min(first, total)];
    let left = total - out[0];
    const twos = Math.floor(left / 4);
    for (let i = 0; i < twos; i++) { out.push(2); left -= 2; }
    while (left-- > 0) out.push(1);
    return out.filter(Boolean);
  }
  const group = (list) => list.reduce((a, v) => { const l = a[a.length - 1]; if (l && l.v === v) l.n++; else a.push({ v, n: 1 }); return a; }, []);
  /** `n` shapings over `rows` rows, worked on right-side rows: every x rows, some times every x+2. */
  function pace(n, rows) {
    if (n <= 0) return [];
    const pairs = Math.floor(rows / 2), k = Math.floor(pairs / n);
    if (k < 1) return null;
    const more = pairs - k * n;
    return [{ every: k * 2, n: n - more }, { every: k * 2 + 2, n: more }].filter((x) => x.n > 0);
  }
  function shaping(o) {
    const g = o.sts / 10, r = o.rows / 10;
    const back = even(o.width * g), cross = Math.min(back, even(o.cross * g));
    const side = (back - cross) / 2;
    const arm = { side, steps: group(steps(side, Math.min(Math.round(2.5 * g), Math.ceil(side * 0.6)))), rows: even(o.armhole * r) };
    arm.used = arm.steps.reduce((a, s) => a + s.n, 0) * 2;
    const neckN = even(o.neck * g), shoulder = (cross - neckN) / 2;
    if (shoulder < 2) return { error: 'neck' };
    let neck;
    if (o.shape === 'v') {
      const rows = even(o.drop * r);
      neck = { shape: 'v', n: neckN, each: neckN / 2, rows, pace: pace(neckN / 2, rows) };
    } else {
      const middle = even(neckN * 0.45), each = (neckN - middle) / 2;
      const list = []; let left = each;
      for (const v of [3, 2, 2]) if (left > v) { list.push(v); left -= v; }
      while (left-- > 0) list.push(1);
      const rows = even(o.drop * r);
      neck = { shape: 'round', n: neckN, middle, each, steps: group(list), used: list.length * 2, rows };
    }
    const cuff = even(o.cuff * g), upper = Math.max(cuff, even(o.upper * g));
    const incRows = even(Math.max(2, o.arm - 4) * r); // the last 4 cm before the underarm stay even
    const inc = (upper - cuff) / 2;
    const sleeve = { cuff, upper, inc, rows: even(o.arm * r), pace: pace(inc, incRows) };
    // Sleeve cap: same first bind-off as the armhole, about 7 cm (less for children) left on top, two thirds of the armhole high.
    const first = arm.steps.length ? arm.steps[0].v : 0, last = even(Math.min(7, o.upper * 0.28) * g);
    const capRows = even(o.armhole * 2 / 3 * r), rest = (upper - last) / 2 - first, turns = Math.max(1, capRows / 2 - 1);
    const cap = { first, last, rows: capRows, rest, ones: Math.max(0, Math.min(rest, 2 * turns - rest)), twos: Math.max(0, rest - turns), fits: rest > 0 && rest <= 2 * turns };
    return { back, cross, shoulder, arm, neck, sleeve, cap };
  }

  // Craft Yarn Council yarn weights: [no, Turkish name, stitches/10 cm, needle mm, hook mm, single crochet/10 cm]
  const YARN = [
    [0, 'Dantel ipi kalınlığı', '33–40', '1,5–2,25', '1,4–2,25', '—'], [1, 'Çorap ve ince bebek ipi', '27–32', '2,25–3,25', '2,25–3,25', '21–32'], [2, 'Bebek ve ince merserize ipler', '23–26', '3,25–3,75', '3,5–4,5', '16–20'],
    [3, 'Orta-ince, hafif kazak ipi', '21–24', '3,75–4,5', '4,5–5,5', '12–17'], [4, 'Orta kalın, klasik kazak ipi', '16–20', '4,5–5,5', '5,5–6,5', '11–14'], [5, 'Kalın ip', '12–15', '5,5–8', '6,5–9', '8–11'],
    [6, 'Çok kalın ip', '7–11', '8–12,75', '9–15', '7–9'], [7, 'Jumbo ip', '6 ve altı', '12,75 ve üstü', '15 ve üstü', '6 ve altı'],
  ].map(([no, name, sts, needle, hook, sc]) => ({ no, name, sts, needle, hook, sc }));
  /** Approximate weight from the metres in 100 g. Fibre changes this, the ball band wins. */
  function yarnFromLabel(grams, metres) {
    const m = metres * 100 / grams, cut = [700, 350, 290, 220, 150, 100, 50];
    const i = cut.findIndex((c) => m >= c);
    const at = i === -1 ? 7 : i, near = cut.findIndex((c) => Math.abs(m - c) / c <= 0.06);
    return { per100: m, yarn: YARN[at], near: near === -1 ? null : YARN[near === at ? near + 1 : near] };
  }
  return { cast, castOn, yoke, blanket, shaping, spread, steps, group, pace, YARN, yarnFromLabel, BODY, body };
});
