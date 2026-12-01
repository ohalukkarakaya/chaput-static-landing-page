/**
 * Gate: a board gate hung between two capped posts on a paved threshold,
 * closed, nobody in front of it. Three drop latches sit on the latch post at
 * uneven heights; at rest they all lie down, the top one bright. The pointer
 * picks the latch nearest it, tested against the rest pose; that latch swings
 * up, its neighbours follow less and later, and the leaf eases ajar while a
 * latch is up. The slider is how far a latch lifts, in degrees.
 */
const {
  Cam, clamp, facing, fillet, fit, open, poly, prism, proj, put, rings, seg, solid,
  tdone, tset, tval, tween, disposer, mk, place, pointer, register,
} = HL;

const HX = 11, LW = 77, V0 = 9, VE = 54, VA = 6, T = 0.9;
const PH = 70, TOP = [52, 39, 17], BL = 19, PIV = 96.5, BY0 = 6, BY1 = 9.4;
const FALL = [1, 0.42, 0.16], OPEN = 0.36;

/** The leaf's arched outline in its own (u along, v up) plane, filleted at its four corners. */
function leafShape() {
  const pts = [[1, V0], [LW, V0], [LW, VE]], r = [2.4, 2.4, 2.4];
  for (let k = 1; k < 12; k++) { const u = LW - (k / 12) * (LW - 1); pts.push([u, VE + VA * Math.sin((Math.PI * (u - 1)) / (LW - 1))]); r.push(0); }
  pts.push([1, VE]); r.push(2.4);
  return fillet(pts, r, 4);
}
const arch = (u) => VE + VA * Math.sin((Math.PI * (u - 1)) / (LW - 1));

/** A drop latch's profile: a bar from its pivot, with a thumb hook turned up at the free end. */
const BAR = fillet([[-1.6, -1.8], [BL, -1.8], [BL, 4.2], [BL - 3, 4.2], [BL - 3, 1.8], [-1.6, 1.8]], [1.6, 1.2, 1.2, 0.8, 0.8, 1.6], 3);

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let LIFT = value;

  const C = Cam(45, 0.5, 1.86);
  fit(C, [[-14, -20, 0], [114, 20, 0], [-14, 20, 0], [114, -20, 0], [-2, -7, PH + 4], [102, 7, PH + 4], [HX + 70, -26, VE]], 200, 168);
  const P = proj(C), front = facing(C);

  /** Leaf plane at swing th (degrees, away from the viewer), offset w across its thickness. */
  const L = (th, w) => { const c = Math.cos(th * Math.PI / 180), s = Math.sin(th * Math.PI / 180); return (u, v) => P(HX + u * c - w * s, -u * s - w * c, v); };
  /** Latch i at angle ph (degrees up), at depth y. */
  const B = (i, ph, y) => { const c = Math.cos(ph * Math.PI / 180), s = Math.sin(ph * Math.PI / 180); return (a, t) => P(PIV - a * c + t * s, y, TOP[i] + a * s + t * c); };

  const g = mk("g", {}, svg);

  // the threshold: one slab of three paving stones, bare
  const [tr, ti] = rings(-14, -20, 114, 20, 4, 1.4);
  put(solid(g), prism(P, front, tr, ti, 0, 3));
  mk("path", { class: "nf lo", d: seg(P(28, -18.6, 3), P(28, 18.6, 3)) + seg(P(72, -18.6, 3), P(72, 18.6, 3)) }, g);

  // the hinge post and its cap, with two hinge pins
  const post = (x0) => {
    const [r, i] = rings(x0, -5, x0 + 10, 5, 2, 0.8); put(solid(g), prism(P, front, r, i, 3, PH));
    const [cr, ci] = rings(x0 - 1.6, -6.6, x0 + 11.6, 6.6, 2.6, 1); put(solid(g), prism(P, front, cr, ci, PH, PH + 4));
  };
  post(0);

  // the leaf: back face, front face, five boards, two ledges and a brace — the Z
  const shape = leafShape();
  const lBack = mk("path", { class: "lo" }, g), lFace = mk("path", { class: "sil" }, g);
  const lBoards = mk("path", { class: "nf lo" }, g), lZ = mk("path", { class: "nf" }, g);
  function drawLeaf(th) {
    const b = L(th, -T), f = L(th, T), f2 = L(th, T + 0.01);
    lBack.setAttribute("d", poly(shape.map((p) => b(p[0], p[1]))));
    lFace.setAttribute("d", poly(shape.map((p) => f(p[0], p[1]))));
    let d = "";
    for (let k = 1; k < 5; k++) { const u = 1 + (k * (LW - 1)) / 5; d += seg(f2(u, V0), f2(u, arch(u))); }
    lBoards.setAttribute("d", d);
    const ledge = (v) => poly([f2(4, v), f2(LW - 3, v), f2(LW - 3, v + 4.5), f2(4, v + 4.5)]);
    const brace = poly([f2(6, V0 + 7.5), f2(10, V0 + 4.5), f2(LW - 6, VE - 11), f2(LW - 10, VE - 8)]);
    lZ.setAttribute("d", ledge(V0 + 3) + ledge(VE - 11) + brace);
  }

  post(90);

  // the three drop latches on the latch post, each with its pivot pin
  const bars = TOP.map((_, i) => {
    const grp = mk("g", {}, g);
    return { back: mk("path", { class: "lo" }, grp), face: mk("path", { class: i === 0 ? "sil hi" : "sil" }, grp), pin: mk("circle", { r: 1.1, class: "dot off" }, grp), a: tween(0) };
  });
  function drawBar(i, ph) {
    const bb = B(i, ph, BY0), bf = B(i, ph, BY1), br = bars[i];
    br.back.setAttribute("d", poly(BAR.map((p) => bb(p[0], p[1]))));
    br.face.setAttribute("d", poly(BAR.map((p) => bf(p[0], p[1]))));
    place(br.pin, bf(0, 0));
  }

  const leaf = tween(0);
  const last = [NaN, NaN, NaN, NaN];
  const R = register(stage, (_dt, now) => {
    let moving = !tdone(leaf, now);
    const th = tval(leaf, now);
    if (th !== last[3]) { drawLeaf(th); last[3] = th; }
    bars.forEach((br, i) => {
      const ph = tval(br.a, now);
      if (ph !== last[i]) { drawBar(i, ph); last[i] = ph; }
      if (!tdone(br.a, now)) moving = true;
    });
    return moving;
  });
  bag.add(R.unregister);

  // hit: each latch's REST centre on screen; the nearest one wins, within reach of the post
  const rest = TOP.map((h) => P(PIV - BL / 2, BY1, h));
  function hit([x, y]) {
    let best = -1, bd = 120;
    rest.forEach((c, i) => { const d = Math.hypot(x - c[0], y - c[1]); if (d < bd) { bd = d; best = i; } });
    return best;
  }

  let act = -1;
  function setActive(a, force) {
    if (a === act && !force) return;
    const now = performance.now(), from = a >= 0 ? a : act;
    act = a;
    bars.forEach((br, i) => {
      const k = Math.abs(i - Math.max(from, 0));
      tset(br.a, a < 0 ? 0 : clamp(LIFT, 0, 60) * FALL[Math.abs(i - a)], now, k * 45);
      br.face.classList.toggle("hi", a < 0 ? i === 0 : i === a);
    });
    tset(leaf, a < 0 ? 0 : clamp(LIFT, 0, 60) * OPEN, now, a < 0 ? 0 : 120);
    read.textContent = a < 0 ? "rest" : "onay " + (a + 1) + " · 0";
    R.wake();
  }
  read.textContent = "rest";
  R.wake();

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { LIFT = v; if (act >= 0) setActive(act, true); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "gate",
  means: "A closed garden gate with three latches and nobody at it: the latch nearest the pointer lifts, and the leaf eases ajar.",
  rules: [1, 2, 5, 8],
  range: [18, 32, 48],
  tour: [[262, 140], [262, 236], [270, 186], null],
  mount,
});
