/**
 * Recipebox: a wooden recipe-card file, its lid hinged open behind, holding
 * five bare index dividers and no cards between them. The divider under the
 * pointer stands up out of the box; the ones behind it lean back and the ones
 * in front lean forward, staggered outwards from it on the 700ms lift curve.
 * The slider is how far the neighbours lean, in degrees.
 *
 * The pattern: one of many. The pointer is put on the plane of the dividers'
 * resting tops and the nearest resting divider is taken, so a divider moving
 * out from under the pointer cannot flip the choice.
 */
const {
  Cam, clamp, fillet, fit, hull, open, poly, proj, rad, ringAt, rrect, run, facing, unproj,
  tdone, tset, tval, tween, disposer, mk, pointer, reflect, register,
} = HL;

const N = 5, W = 74, H = 44, G = 12, Y_0 = 8, TW = 16, TH = 8, TK = 1.4, LIFT = 10, STEP = 45;
const X0 = -6, X1 = W + 6, Y0 = -6, Y1 = 70, BH = 30, WR = 7, WT = 2.6;
const LD = 9, PHI = 112, LIT = 3, ZH = 46;
const REST = [-17, -12, -8, -4, 3];

const yb = (i) => Y_0 + i * G;
/** The steepest lean a divider can take before it meets the back (-1) or front (+1) wall at the rim. */
const room = (i, dir) => Math.atan(((dir < 0 ? yb(i) - Y0 - WT : Y1 - WT - yb(i)) - 1) / BH) * 180 / Math.PI;
/** A run of points ordered left to right on screen. */
const LR = (pts) => (pts[0][0] <= pts[pts.length - 1][0] ? pts : pts.slice().reverse());

/** The box, which never moves: `far` is painted before the dividers, `near` after them; each entry is [d, class]. */
function box(P, front, outer, inner) {
  const far = [
    [poly(hull(ringAt(P, outer, 0).concat(ringAt(P, outer, BH)))), "sil"],
    [poly(ringAt(P, inner, BH)), "nf"],
    [open(ringAt(P, run(inner, (q) => !front(q)), 2.5)), "nf lo"],
  ];
  const iF = LR(ringAt(P, run(inner, front), BH)), oT = LR(ringAt(P, run(outer, front), BH)), oB = LR(ringAt(P, run(outer, front), 0));
  // a brass card-holder on the front, left blank
  const hx = (X0 + X1) / 2, onFront = (ring) => ring.map((q) => P(q.u, Y1, q.v));
  const near = [
    [poly([...iF, oT[oT.length - 1], ...oB.slice().reverse(), oT[0]]), "fo"],
    [open(oT), "nf lo"],
    [open(iF), "nf"],
    [open([oT[0], ...oB, oT[oT.length - 1]]), "nf sil"],
    [poly(onFront(rrect(hx - 13, 11, hx + 13, 21, 2.4, 4))), "nf"],
    [poly(onFront(rrect(hx - 11, 12.6, hx + 11, 19.4, 1.2, 4))), "nf lo"],
  ];
  return { far, near };
}

/** The lid, hinged on the box's back top edge and opened PHI degrees, its inside towards the viewer. */
function lid(P) {
  const D = Y1 - Y0, s = Math.sin(rad(PHI)), c = Math.cos(rad(PHI));
  const L = (u, v, w) => P(u, Y0 + v * c - w * s, BH + v * s + w * c);
  const at = (ring, w) => ring.map((q) => L(q.u, q.v, w));
  const outer = rrect(X0, 0, X1, D, WR, 6), inner = rrect(X0 + WT, WT, X1 - WT, D - WT, WR - WT, 6);
  return [
    [poly(hull(at(outer, 0).concat(at(outer, LD)))), "sil"],
    [poly(at(inner, 0)), "nf"],
  ];
}

/** Divider i: its number from the front, where its tab sits (staggered), and its filleted outline. */
function divider(i) {
  const n = N - i, t0 = 4 + (n - 1) * 13;
  const shape = fillet(
    [[0, 0], [W, 0], [W, H], [t0 + TW, H], [t0 + TW, H + TH], [t0, H + TH], [t0, H], [0, H]],
    [1, 1, 3, 1.6, 2.4, 2.4, 1.6, 3],
  );
  const win = rrect(t0 + 3, H + 2.2, t0 + TW - 3, H + TH - 2, 1.2, 3).map((q) => [q.u, q.v]);
  return { n, t0, shape, win };
}

/** Divider i leaning th degrees (negative leans back), lifted by `lift`. */
function pose(P, i, dv, th, lift) {
  const y = yb(i), s = Math.sin(rad(th)), c = Math.cos(rad(th));
  const w = (u, v) => P(u, y + v * s, v * c + lift);
  const wb = (u, v) => P(u, y + v * s - TK * c, v * c + TK * s + lift);
  return {
    back: poly(dv.shape.map((p) => wb(p[0], p[1]))),
    face: poly(dv.shape.map((p) => w(p[0], p[1]))),
    slot: poly(dv.win.map((p) => w(p[0], p[1]))),
  };
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let lean = value;

  // fitted to the open lid and a divider lifted out, so nothing leaves the frame in any pose
  const C = Cam(45, 0.5, 1.5);
  const ls = Math.sin(rad(PHI)), lc = Math.cos(rad(PHI)), D = Y1 - Y0;
  fit(C, [[X0, Y1, -8], [X1, Y1, 0], [X0, Y0, 0], [X1, Y0 + D * lc - LD * ls, BH + D * ls],
    [X0, Y0 + D * lc - LD * ls, BH + D * ls], [W, yb(N - 1), H + TH + LIFT]], 200, 166);
  const P = proj(C), front = facing(C);
  const outer = rrect(X0, Y0, X1, Y1, WR, 6), inner = rrect(X0 + WT, Y0 + WT, X1 - WT, Y1 - WT, WR - WT, 6);
  const paths = box(P, front, outer, inner);

  const g = mk("g", {}, svg);
  reflect(svg, g, P, front, outer, 0, 14);
  for (const [d, cls] of lid(P)) mk("path", { d, class: cls }, g);
  for (const [d, cls] of paths.far) mk("path", { d, class: cls }, g);

  const dvs = [];
  for (let i = 0; i < N; i++) {
    const dv = divider(i), grp = mk("g", {}, g);
    const back = mk("path", { class: "lo" }, grp), face = mk("path", { class: "sil" }, grp);
    const slot = mk("path", { class: "nf lo" }, grp);
    dvs.push({ ...dv, back, face, slot, a: tween(REST[i]), z: tween(0), drawn: "" });
  }
  for (const [d, cls] of paths.near) mk("path", { d, class: cls }, g);

  function draw(i, now) {
    const dv = dvs[i], th = tval(dv.a, now), lift = tval(dv.z, now), key = th + "," + lift;
    if (key === dv.drawn) return;
    dv.drawn = key;
    const q = pose(P, i, dv, th, lift);
    dv.back.setAttribute("d", q.back);
    dv.face.setAttribute("d", q.face);
    dv.slot.setAttribute("d", q.slot);
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    dvs.forEach((dv, i) => { draw(i, now); if (!tdone(dv.a, now) || !tdone(dv.z, now)) moving = true; });
    return moving;
  });
  bag.add(B.unregister);

  // hit: the pointer on the plane at height ZH, against where each divider crosses it AT REST
  const ys = REST.map((th, i) => yb(i) + ZH * Math.tan(rad(th)));
  function hit([sx, sy]) {
    const [x, y] = unproj(C, sx, sy, ZH);
    if (x < X0 - 10 || x > X1 + 10 || y < ys[0] - 14 || y > ys[N - 1] + 14) return -1;
    return ys.reduce((b, v, i) => (Math.abs(y - v) < Math.abs(y - ys[b]) ? i : b), 0);
  }

  let act = -2;
  function pick(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act >= 0 ? act : LIT;
    act = a;
    dvs.forEach((dv, i) => {
      const th = a < 0 ? REST[i] : i < a ? -Math.min(lean, room(i, -1)) : i > a ? Math.min(lean, room(i, 1)) : 0;
      const delay = Math.abs(i - from) * STEP;
      tset(dv.a, th, now, delay); tset(dv.z, i === a ? LIFT : 0, now, delay);
      const on = i === (a < 0 ? LIT : a);
      dv.face.classList.toggle("hi", on); dv.slot.classList.toggle("lo", !on);
    });
    read.textContent = a < 0 ? "rest" : `tab ${dvs[a].n} · 0`;
    B.wake();
  }
  pick(-1);

  bag.add(pointer(stage, { move: (p) => pick(hit(p)), leave: () => pick(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { lean = clamp(v, 0, 30); const a = act; act = -2; pick(a); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "recipebox",
  means: "A recipe box with its lid open and nothing filed yet: the divider under the pointer stands up, its neighbours lean apart.",
  rules: [1, 2, 5, 8],
  range: [8, 16, 24],
  tour: [[158, 173], [182, 150], null],
  mount,
});
