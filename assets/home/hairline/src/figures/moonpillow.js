/**
 * Moonpillow: a crescent moon asleep on a soft pillow, with a few stars
 * hanging over it on dashed threads. At rest the moon leans back into the
 * pillow and one star is bright. The moon rocks toward the pointer like a
 * cradle; the star nearest the pointer rises on its thread and takes the
 * bright.
 */
const {
  Cam, clamp, facing, fillet, fit, lerp, poly, prism, proj, rad, rrect, seg,
  spring, stepS, tdone, tset, tval, tween, disposer, mk, place, pointer, put, register, solid,
} = HL;

const S = 1.9, R2 = Math.SQRT1_2, TK = 4.2;
const W3 = (h, d, z) => [(h + d) * R2, (d - h) * R2, z];
const PH = 20, RO = 34, REST = -9;
// stars: [h, d, z]
const STARS = [[-70, -12, 74], [-40, 18, 98], [38, -20, 104], [72, 8, 70], [6, -34, 118]];
const LIT = 3, NEAR = 26, RISE = 9;

/** The crescent in its own plane (h across, z up), centred on the outer circle's centre. */
function crescent() {
  const n = 96, inner = [16, 9, 28], outer = [], inn = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2, p = [Math.cos(a) * RO, Math.sin(a) * RO];
    if (Math.hypot(p[0] - inner[0], p[1] - inner[1]) > inner[2]) outer.push([a, p]);
    const b = [inner[0] + Math.cos(a) * inner[2], inner[1] + Math.sin(a) * inner[2]];
    if (Math.hypot(b[0], b[1]) < RO) inn.push([a, b]);
  }
  // each run is one arc; start it after its gap so it runs tip to tip
  const arc = (list) => {
    let cut = 0;
    for (let i = 1; i < list.length; i++) if (list[i][0] - list[i - 1][0] > 0.1) cut = i;
    return list.slice(cut).concat(list.slice(0, cut)).map((x) => x[1]);
  };
  const o = arc(outer), i = arc(inn).reverse();
  const pts = o.concat(i);
  const radii = pts.map((_, k) => (k === 0 || k === o.length - 1 || k === o.length || k === pts.length - 1 ? 1.6 : 0.01));
  return fillet(pts, radii, 3);
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let reach = value;

  const C = Cam(45, 0.5, S);
  const shape = crescent();
  const pivot = [0, PH], centre = [0, PH + RO];
  /** The moon's points, rocked by th degrees about the point where it touches the pillow; dd pushes the back face away. */
  const moon = (th, dd) => {
    const c = Math.cos(rad(th)), s = Math.sin(rad(th));
    return shape.map(([u, v]) => {
      const x = u + centre[0] - pivot[0], z = v + centre[1] - pivot[1];
      return W3(pivot[0] + x * c - z * s, dd, pivot[1] + x * s + z * c);
    });
  };
  const box = [W3(-64, -40, 0), W3(64, 40, 0), W3(64, -40, 0), W3(-64, 40, 0)];
  for (const th of [-24, 24]) box.push(...moon(th, 0));
  STARS.forEach(([h, d, z]) => box.push(W3(h, d, z + RISE + 3)));
  fit(C, box, 200, 162);
  const P = proj(C), front = facing(C), P3 = (h, d, z) => P(...W3(h, d, z));

  const g = mk("g", {}, svg);
  // threads first: guides sit behind everything they belong to
  const threads = STARS.map(() => mk("path", { class: "nf dash" }, g));
  // the pillow: a long soft block with a deep round, its seam a crease, two pinches at the ends
  const pr = 22, pillow = [];
  for (const [a, b] of [[0, 0], [1.8, 1.8]]) {
    const ring = rrect(-64 + a, -40 + b, 64 - a, 40 - b, pr - a, 14);
    pillow.push(ring.map((q) => ({ ...q, u: (q.u + q.v) * R2, v: (q.v - q.u) * R2, nu: (q.nu + q.nv) * R2, nv: (q.nv - q.nu) * R2 })));
  }
  put(solid(g), prism(P, front, pillow[0], pillow[1], 0, PH));
  mk("path", { d: seg(P3(-50, 40, PH * 0.5), P3(50, 40, PH * 0.5)), class: "nf lo" }, g);

  // the moon: back face dim, front face the silhouette
  const mg = mk("g", {}, g);
  const mb = mk("path", { class: "lo" }, mg), mf = mk("path", { class: "sil" }, mg);
  const stars = STARS.map((p, i) => ({ dot: mk("circle", { r: 2.3, class: "dot " + (i === LIT ? "" : "m") }, g), z: tween(0), p }));

  const th = spring(REST, { eps: 0.02 });
  let drawn = NaN;
  function draw(now) {
    if (!(Math.abs(th.x - drawn) <= 0.01)) {
      drawn = th.x;
      mb.setAttribute("d", poly(moon(th.x, -TK).map((p) => P(...p))));
      mf.setAttribute("d", poly(moon(th.x, 0).map((p) => P(...p))));
    }
    stars.forEach((s, i) => {
      const [h, d, z] = s.p, lift = tval(s.z, now), top = P3(h, d, z + lift);
      place(s.dot, top);
      threads[i].setAttribute("d", seg(top, P3(h, d, z > 100 ? 40 : 20)));
    });
  }
  const B = register(stage, (dt, now) => {
    const m = stepS(th, dt);
    draw(now);
    return m || stars.some((s) => !tdone(s.z, now));
  });
  bag.add(B.unregister);

  // hit areas: the stars' rest points, and the moon's rest box; neither moves
  const rest = STARS.map(([h, d, z]) => P3(h, d, z));
  const mc = P3(0, 0, PH + RO);
  let act = -2;
  function choose(a) {
    if (a === act) return;
    act = a;
    const now = performance.now();
    stars.forEach((s, i) => {
      tset(s.z, i === a ? RISE : 0, now, 0);
      s.dot.setAttribute("class", "dot " + (i === a || (a === -2 && i === LIT) ? "" : a === -1 || a >= 0 ? "off" : "m"));
    });
    mf.classList.toggle("hi", a === -1);
    read.textContent = a === -2 ? "rest" : a === -1 ? "moon" : a === -3 ? "sky" : "star " + (a + 1);
    B.wake();
  }
  function move(pt) {
    let best = -1, bd = NEAR;
    rest.forEach((r, i) => { const d = Math.hypot(pt[0] - r[0], pt[1] - r[1]); if (d < bd) { bd = d; best = i; } });
    const onMoon = Math.hypot(pt[0] - mc[0], pt[1] - mc[1]) < RO * S * 0.9;
    choose(best >= 0 ? best : onMoon ? -1 : -3);
    // where: the moon rocks toward the pointer, as far as the slider lets it
    th.t = clamp((pt[0] - mc[0]) / 110, -1, 1) * reach;
    B.wake();
  }
  function leave() { th.t = REST; choose(-2); B.wake(); }
  leave();
  draw(performance.now());

  bag.add(pointer(stage, { move, leave }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { reach = v; }, destroy: bag.dispose };
}

hairline({
  name: "moonpillow",
  means: "A crescent moon asleep on a pillow under hanging stars: the moon rocks toward the pointer, the nearest star rises.",
  rules: [1, 4, 5, 8],
  range: [8, 16, 24],
  tour: [[110, 150], [290, 80], [200, 140], null],
  mount,
});
