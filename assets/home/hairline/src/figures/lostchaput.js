/**
 * Lostchaput: the wish tree, every strip tied on but one. Where it hung, an
 * empty knot; the strip itself lies on the ground beside the mound, blown off.
 * The pointer lifts it and carries it over the ground on the wind; near the
 * empty knot it rises and is tied back on. Let go, and it drops where it lay.
 * The 404 page's figure: the page you looked for came loose.
 */
const {
  Cam, clamp, facing, fillet, fit, lerp, open, poly, proj, prism, rad, rrect,
  spring, stepS, tset, tval, tdone, tween, unproj, disposer, mk, place, pointer, put, register, solid,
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
const TK = 1.3, GAP = 6, NEAR = 30, CARRY = 52;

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


// the strip that came loose: the one that hung from the right limb at GAP
const LOST = STRIPS[GAP];
// where it lies: on the ground, to the near right of the mound, swung flat
const GROUND = [30, 34, 1.2], FLAT = 84;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let lean = value;

  const ties = STRIPS.map((s) => { const p = bez(s[0].c, s[1]); return [p[0], p[1], p[2] - radius(s[0], s[1]) * 0.7]; });
  const knot = ties[GAP];

  const C = Cam(45, 0.5, S);
  const box = [W3(-30, -30, -6), W3(30, 30, -6), W3(30, -30, -6), W3(-30, 30, -6), W3(14, 1, 102)];
  STRIPS.forEach((s, i) => box.push(...strip(ties[i], s, s[4], 3, 0)));
  box.push(...strip(GROUND, LOST, FLAT, 0, 0));
  for (const h of [-56, 56]) for (const d of [-20, 44]) for (const a of [20, 70]) box.push(...strip([h, d, CARRY], LOST, a, 4, 0));
  fit(C, box, 200, 160);
  const P = proj(C), P3 = (h, d, z) => P(...W3(h, d, z));

  const root = mk("g", {}, svg);
  put(solid(root), prism(P, facing(C), rrect(-30, -30, 30, 30, 30, 14), rrect(-28, -28, 28, 28, 28, 14), -6, 0));
  const g = mk("g", {}, root);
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

  // the strips still tied on, far to near, drawn once at rest; the empty knot where the lost one hung
  const order = STRIPS.map((_, i) => i).sort((a, b) => ties[a][1] - ties[b][1]);
  order.forEach((i) => {
    const grp = mk("g", {}, g);
    if (i === GAP) { place(mk("circle", { r: 1.9, class: "dot m" }, grp), P3(...knot)); return; }
    const s = STRIPS[i];
    mk("path", { d: poly(strip(ties[i], s, s[4], s[6], 1).map((p) => P(...p))), class: "lo" }, grp);
    mk("path", { d: poly(strip(ties[i], s, s[4], s[6], 0).map((p) => P(...p))), class: "sil" }, grp);
    place(mk("circle", { r: 1.6, class: "dot off" }, grp), P3(...ties[i]));
  });

  // the lost strip: its tie point on springs (where), its swing and flutter on tweens (which pose)
  const lost = mk("g", {}, root), lb = mk("path", { class: "lo" }, lost), lf = mk("path", { class: "sil hi" }, lost);
  const sh = spring(GROUND[0], { eps: 0.03 }), sd = spring(GROUND[1], { eps: 0.03 }), sz = spring(GROUND[2], { eps: 0.03 });
  const ta = tween(FLAT), tf = tween(0);
  let drawn = "";
  function draw(now) {
    const a = tval(ta, now), f = tval(tf, now), T = [sh.x, sd.x, sz.x];
    const key = T.map((x) => x.toFixed(2)).join() + a.toFixed(2) + f.toFixed(2);
    if (key === drawn) return;
    drawn = key;
    // behind the tree while it flies behind the trunk's plane, in front of it otherwise
    const want = sd.x < -6 && state !== "tied" ? "back" : "front";
    if (want === "back" && lost.nextSibling !== g) root.insertBefore(lost, g);
    if (want === "front" && g.nextSibling !== lost) root.appendChild(lost);
    lb.setAttribute("d", poly(strip(T, LOST, a, f, 1).map((p) => P(...p))));
    lf.setAttribute("d", poly(strip(T, LOST, a, f, 0).map((p) => P(...p))));
  }
  // nearer the viewer than the tree when it lies or flies in front; behind the near strips once tied
  const B = register(stage, (dt, now) => {
    const m = [stepS(sh, dt), stepS(sd, dt), stepS(sz, dt)].some(Boolean);
    draw(now);
    return m || !tdone(ta, now) || !tdone(tf, now);
  });
  bag.add(B.unregister);

  let state = "";
  function go(to, T, a, f) {
    const now = performance.now();
    sh.t = T[0]; sd.t = T[1]; sz.t = T[2];
    if (to !== state) { tset(ta, a, now, 0); tset(tf, f, now, 0); state = to; }
    B.wake();
  }
  const kp = P3(...knot);
  function move(pt) {
    if (Math.hypot(pt[0] - kp[0], pt[1] - kp[1]) < NEAR) {
      go("tied", knot, LOST[4], LOST[6]);
      read.textContent = "tied";
      return;
    }
    // the pointer on the plane the strip flies at: a fixed plane, so the hit never moves
    const [x, y] = unproj(C, pt[0], pt[1], CARRY), h = (x - y) * R2, d = (x + y) * R2;
    go("carry", [clamp(h, -56, 56), clamp(d, -20, 44), CARRY], lean, 4);
    read.textContent = "wind";
  }
  function leave() { go("rest", GROUND, FLAT, 0); read.textContent = "rest"; }
  leave();
  draw(performance.now());

  bag.add(pointer(stage, { move, leave }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { lean = v; if (state === "carry") { tset(ta, lean, performance.now(), 0); B.wake(); } },
    destroy: bag.dispose,
  };
}

hairline({
  name: "lostchaput",
  means: "A wish tree with one empty knot: carry the strip that blew off over the ground, and near the knot it is tied back on.",
  rules: [1, 4, 5, 8],
  range: [20, 45, 70],
  tour: [[300, 200], [120, 180], [243, 134], null],
  mount,
});
