/**
 * Wishtree: a small wish tree on a round mound, its trunk running up into a
 * leader with one branch to each side, and eight cloth strips (çaput) tied
 * along them, each a thin plate with a forked tail leaning in the breeze. The
 * strip nearest the pointer lifts and flutters out sideways; its neighbours
 * follow, staggered by distance. The slider is how far a strip lifts, in
 * degrees.
 *
 * The pattern: one of many. Tweens, a stagger by distance, and a hit test on
 * the strips' resting centres, so a strip swinging away never moves the choice.
 */
const {
  Cam, clamp, facing, fillet, fit, lerp, open, poly, proj, prism, rad, rrect,
  tset, tval, tdone, tween, disposer, mk, place, pointer, put, register, solid,
} = HL;

const S = 1.86, R2 = Math.SQRT1_2;
/** World from (h across the screen, d towards the viewer, z up). */
const W3 = (h, d, z) => [(h + d) * R2, (d - h) * R2, z];
// limbs: three control points (h, d, z) of a curve, the radius at foot and tip
const TRUNK = { c: [[0, 0, 0], [-5, 0, 52], [4, 1, 96]], r0: 7.4, r1: 2.2, foot: true };
const LEFT = { c: [[0, 0, 28], [-34, -2, 36], [-50, -5, 70]], r0: 4.6, r1: 1.6 };
const RIGHT = { c: [[2, 0, 42], [32, 3, 48], [50, 6, 80]], r0: 4.2, r1: 1.5 };
const TWIGS = [
  { c: [[-40, -3, 50], [-34, -3, 60], [-30, -3, 72]], r0: 2, r1: 1 },
  { c: [[40, 4, 64], [32, 4, 72], [30, 4, 86]], r0: 1.9, r1: 1 },
  { c: [[2, 1, 84], [10, 1, 90], [14, 1, 100]], r0: 1.8, r1: 0.9 },
];
// strips, left to right: limb, where on it, length, width, rest lean, curl, flutter, yaw
const STRIPS = [
  [LEFT, 0.88, 19, 5.4, 7, 12, 0.7, 24],
  [LEFT, 0.62, 25, 6, 12, 18, 1.2, -16],
  [LEFT, 0.42, 21, 5.6, 4, 8, 0.5, 30],
  [TRUNK, 0.66, 23, 5.8, 10, 14, 0.9, 12],
  [TRUNK, 0.86, 17, 5.2, 15, 20, 1.4, -22],
  [RIGHT, 0.42, 22, 6, 6, 10, 0.6, 18],
  [RIGHT, 0.62, 26, 6.2, 13, 16, 1.1, -12],
  [RIGHT, 0.9, 18, 5.4, 9, 22, 0.8, 28],
];
const LIT = 6, FALL = [1, 0.5, 0.24, 0.1], STEP = 45, MAXLIFT = 80, TK = 1.3, NEAR = 64;

const bez = (c, t) => [0, 1, 2].map((k) => (1 - t) ** 2 * c[0][k] + 2 * (1 - t) * t * c[1][k] + t * t * c[2][k]);
const radius = (L, t) => lerp(L.r0, L.r1, t) + (L.foot ? 6 * (1 - t) ** 6 : 0);

/** A strip's outline in its own plane (u across, v down): square top, forked tail, rounded. */
function outline(w, L) {
  const pts = fillet([[-w / 2, 0], [w / 2, 0], [w / 2, L], [0, L - 3.4], [-w / 2, L]], [0.8, 0.8, 1.2, 0.6, 1.2]);
  const out = [];
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 2.5);
    for (let k = 0; k < n; k++) out.push([lerp(p[0], q[0], k / n), lerp(p[1], q[1], k / n)]);
  });
  return out;
}

/** The world points of a strip hanging from tie T, swung th degrees, curled, fluttering by amp; back is pushed off by the thickness. */
function strip(T, s, th, amp, back) {
  const [, , L, w, , curl, , yaw] = s, ps = rad(yaw), A = [Math.cos(ps), Math.sin(ps)], N = [-Math.sin(ps), Math.cos(ps)];
  const K = 10, ds = L / K, phi = (v) => rad(th + curl * Math.sign(th || 1) * (v / L)), cl = [[...T]];
  for (let k = 0; k < K; k++) {
    const f = phi((k + 0.5) * ds), c = cl[k];
    cl.push([c[0] + Math.sin(f) * A[0] * ds, c[1] + Math.sin(f) * A[1] * ds, c[2] - Math.cos(f) * ds]);
  }
  return outline(w, L).map(([u, v]) => {
    const k = clamp(Math.floor(v / ds), 0, K - 1), t = v / ds - k, c = cl[k].map((x, j) => lerp(x, cl[k + 1][j], t));
    const f = phi(v), wv = amp * Math.sin(Math.PI * 1.6 * v / L) * (v / L) - back * TK;
    return W3(c[0] + Math.cos(f) * A[0] * u + N[0] * wv, c[1] + Math.cos(f) * A[1] * u + N[1] * wv, c[2] + Math.sin(f) * u);
  });
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let lift = value;

  const ties = STRIPS.map((s) => { const p = bez(s[0].c, s[1]); return [p[0], p[1], p[2] - radius(s[0], s[1]) * 0.7]; });
  const dir = ties.map((t) => (t[0] < -2 ? -1 : 1));
  const restA = STRIPS.map((s) => s[4]);
  const liftA = (i, f) => clamp(dir[i] * (Math.abs(restA[i]) + lift * f), -88, 88);

  const C = Cam(45, 0.5, S);
  const box = [W3(-30, -30, -6), W3(30, 30, -6), W3(30, -30, -6), W3(-30, 30, -6), W3(14, 1, 102)];
  STRIPS.forEach((s, i) => { for (const th of [restA[i], dir[i] * (Math.abs(restA[i]) + MAXLIFT)]) box.push(...strip(ties[i], s, clamp(th, -88, 88), 3, 0)); });
  fit(C, box, 200, 166);
  const P = proj(C), P3 = (h, d, z) => P(...W3(h, d, z));

  const g = mk("g", {}, svg);
  // the mound: a low round plinth of earth the tree stands in
  put(solid(g), prism(P, facing(C), rrect(-30, -30, 30, 30, 30, 14), rrect(-28, -28, 28, 28, 28, 14), -6, 0));
  // the limbs, as tapered tubes: the branches first, so the trunk covers where they join it
  function tube(L) {
    const n = 16, ax = [], rs = [];
    for (let k = 0; k <= n; k++) { ax.push(P3(...bez(L.c, k / n))); rs.push(radius(L, k / n) * S); }
    const nor = ax.map((_, i) => {
      const a = ax[Math.max(0, i - 1)], b = ax[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    });
    const side = (i, s) => [ax[i][0] - nor[i][1] * rs[i] * s, ax[i][1] + nor[i][0] * rs[i] * s];
    const cap = (i, from, ty) => {
      const o = [], t = nor[i], m = [-t[1], t[0]];
      for (let k = 1; k < 8; k++) { const f = Math.PI * k / 8 + from; o.push([ax[i][0] + (m[0] * Math.cos(f) + t[0] * Math.sin(f)) * rs[i], ax[i][1] + (m[1] * Math.cos(f) + t[1] * Math.sin(f)) * rs[i] * ty]); }
      return o;
    };
    const left = ax.map((_, i) => side(i, 1)), right = ax.map((_, i) => side(i, -1));
    const pts = [...left, ...cap(n, 0, 1), ...right.reverse(), ...cap(0, Math.PI, L.foot ? 0.5 : 1)];
    mk("path", { d: poly(pts), class: "sil" }, g);
    if (L.foot) mk("path", { d: open(ax.slice(2, 10).map((_, i) => side(i + 2, -0.4))), class: "nf lo" }, g);
  }
  TWIGS.forEach(tube); tube(LEFT); tube(RIGHT); tube(TRUNK);

  // the strips, far to near, each with its knot, its thickness and its face
  const order = STRIPS.map((_, i) => i).sort((a, b) => ties[a][1] - ties[b][1]);
  const strips = [];
  order.forEach((i) => {
    const grp = mk("g", {}, g), back = mk("path", { class: "lo" }, grp), face = mk("path", { class: "sil" }, grp);
    place(mk("circle", { r: 1.6, class: "dot off" }, grp), P3(...ties[i]));
    strips[i] = { back, face, a: tween(restA[i]), f: tween(STRIPS[i][6]), drawn: "" };
  });

  function draw(i, now) {
    const s = strips[i], a = tval(s.a, now), f = tval(s.f, now), key = a.toFixed(3) + "," + f.toFixed(3);
    if (key === s.drawn) return;
    s.drawn = key;
    s.back.setAttribute("d", poly(strip(ties[i], STRIPS[i], a, f, 1).map((p) => P(...p))));
    s.face.setAttribute("d", poly(strip(ties[i], STRIPS[i], a, f, 0).map((p) => P(...p))));
  }

  const B = register(stage, (_dt, now) => {
    let m = false;
    strips.forEach((s, i) => { draw(i, now); if (!tdone(s.a, now) || !tdone(s.f, now)) m = true; });
    return m;
  });
  bag.add(B.unregister);

  let act = -2;
  /** Lifts strip a (-1 lets them all fall back). The stagger spreads out from the strip lifted, or the one let go. */
  function pick(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : Math.max(act, 0), lit = a < 0 ? LIT : a;
    act = a;
    strips.forEach((s, i) => {
      const d = Math.abs(i - from), fl = FALL[clamp(d, 0, 3)];
      tset(s.a, a < 0 ? restA[i] : liftA(i, fl), now, d * STEP);
      tset(s.f, a < 0 ? STRIPS[i][6] : lerp(STRIPS[i][6], 3, fl), now, d * STEP);
      s.face.classList.toggle("hi", i === lit);
    });
    read.textContent = a < 0 ? "rest" : `çaput ${a + 1}`;
    B.wake();
  }
  pick(-1);

  // hit: the strip whose resting centre is nearest the pointer on screen, within reach
  const mids = STRIPS.map((s, i) => { const q = strip(ties[i], s, restA[i], s[6], 0); return P(...q[Math.floor(q.length / 2)]).map((x, j) => (x + P3(...ties[i])[j]) / 2); });
  const hit = (pt) => {
    let b = -1, bd = NEAR;
    mids.forEach((m, i) => { const dd = Math.hypot(pt[0] - m[0], pt[1] - m[1]); if (dd < bd) { bd = dd; b = i; } });
    return b;
  };

  bag.add(pointer(stage, { move: (pt) => pick(hit(pt)), leave: () => pick(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { lift = v; const a = act; act = -2; pick(a); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "wishtree",
  means: "A wish tree hung with cloth strips: the strip nearest the pointer lifts in the wind, its neighbours after it.",
  rules: [1, 2, 4, 5],
  range: [30, 55, 80],
  tour: [[133, 173], [197, 151], [264, 152], null],
  mount,
});
