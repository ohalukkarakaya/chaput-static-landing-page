/**
 * Zodiacwheel: a round dial lying on the ground, its rim cut into twelve
 * rounded tiles around a low hub. At rest the tiles ride a slow wave, and the
 * tile of the season carries the bright dot. The tile under the pointer rises
 * and its neighbours follow around the ring, staggered by distance. Each tile
 * carries its number as a single dot whose place along the tile counts it.
 */
const {
  Cam, clamp, facing, fillet, fit, open, poly, prism, proj, rad, rings, rrect,
  tdone, tset, tval, tween, unproj, disposer, mk, place, pointer, put, register, solid,
} = HL;

const N = 12, R0 = 36, R1 = 66, GAPD = 2.4, H = 4.2, LIFT = 18, SEASON = 8;
const S = 2.02;
const NAMES = ["koç", "boğa", "ikizler", "yengeç", "aslan", "başak", "terazi", "akrep", "yay", "oğlak", "kova", "balık"];

/** The tile's outline on the ground: an annular sector with rounded corners. */
function tileShape(i) {
  const a0 = rad(i * 30 - 90) + GAPD / R1, a1 = rad((i + 1) * 30 - 90) - GAPD / R1;
  const b0 = rad(i * 30 - 90) + GAPD / R0, b1 = rad((i + 1) * 30 - 90) - GAPD / R0;
  const pts = [], n = 7;
  for (let k = 0; k <= n; k++) { const a = a0 + (a1 - a0) * k / n; pts.push([Math.cos(a) * R1, Math.sin(a) * R1]); }
  for (let k = n; k >= 0; k--) { const a = b0 + (b1 - b0) * k / n; pts.push([Math.cos(a) * R0, Math.sin(a) * R0]); }
  const corners = pts.map((_, k) => (k === 0 || k === n || k === n + 1 || k === 2 * n + 1 ? 3 : 0.01));
  return fillet(pts, corners, 3);
}
/** The tile's rest height: a slow wave around the ring, never flat. */
const restZ = (i) => 1.6 + 2.4 * (0.5 + 0.5 * Math.sin(rad(i * 30 * 2 + 40)));

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value;

  const C = Cam(45, 0.5, S);
  const box = [];
  for (let k = 0; k < 24; k++) { const a = rad(k * 15); box.push([Math.cos(a) * (R1 + 4), Math.sin(a) * (R1 + 4), -4], [Math.cos(a) * R1, Math.sin(a) * R1, LIFT + H + 6]); }
  fit(C, box, 200, 170);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  // the base: a wide low disc the tiles sit on, round enough to need its own rings
  const base = rrect(-(R1 + 4), -(R1 + 4), R1 + 4, R1 + 4, R1 + 4, 14);
  const baseIn = rrect(-(R1 + 2.4), -(R1 + 2.4), R1 + 2.4, R1 + 2.4, R1 + 2.4, 14);
  put(solid(g), prism(P, front, base, baseIn, -4, 0));
  mk("path", { d: poly(rrect(-(R0 - 3), -(R0 - 3), R0 - 3, R0 - 3, R0 - 3, 14).map((q) => P(q.u, q.v, 0))), class: "nf lo" }, g);

  // the hub: a raised round boss with a crease, and a small post on it; painted between the ring's far and near halves
  const hubG = mk("g", {}, g);
  put(solid(hubG), prism(P, front, rrect(-20, -20, 20, 20, 20, 14), rrect(-18.4, -18.4, 18.4, 18.4, 18.4, 14), 0, 7));
  const [postR, postI] = rings(-3.2, -3.2, 3.2, 3.2, 3.2, 0.8);
  put(solid(hubG), prism(P, front, postR, postI, 7, 16));

  // tiles, far to near: each a bottom outline (the thickness) and a top face
  const shapes = Array.from({ length: N }, (_, i) => tileShape(i));
  const mid = (i) => { const a = rad(i * 30 - 75); return [Math.cos(a) * (R0 + R1) / 2, Math.sin(a) * (R0 + R1) / 2]; };
  const order = shapes.map((_, i) => i).sort((a, b) => (mid(a)[0] + mid(a)[1]) - (mid(b)[0] + mid(b)[1]));
  const tiles = [];
  order.forEach((i) => {
    const grp = mk("g", {}, g);
    // hub sits in the middle of the paint order: tiles behind it are painted before it
    const low = mk("path", { class: "lo" }, grp), top = mk("path", { class: "sil" }, grp);
    // its number: one dot, placed along the tile's arc by its count
    const dot = mk("circle", { r: 1.5, class: "dot " + (i === SEASON ? "" : "off") }, grp);
    tiles[i] = { grp, low, top, dot, z: tween(restZ(i)), last: NaN };
  });
  g.insertBefore(hubG, tiles[order.find((i) => mid(i)[0] + mid(i)[1] > 0)].grp);

  function draw(i, z) {
    const t = tiles[i];
    if (Math.abs(z - t.last) < 0.01) return;
    t.last = z;
    t.low.setAttribute("d", poly(shapes[i].map(([x, y]) => P(x, y, z))));
    t.top.setAttribute("d", poly(shapes[i].map(([x, y]) => P(x, y, z + H))));
    const a = rad(i * 30 - 90 + 4 + (i / (N - 1)) * 22), r = (R0 + R1) / 2;
    place(t.dot, P(Math.cos(a) * r, Math.sin(a) * r, z + H));
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    tiles.forEach((t, i) => { draw(i, tval(t.z, now)); if (!tdone(t.z, now)) moving = true; });
    return moving;
  });
  bag.add(B.unregister);

  /** The tile under the pointer, read on the ground plane, which never moves. */
  function hit(pt) {
    const [x, y] = unproj(C, pt[0], pt[1], 0), r = Math.hypot(x, y);
    if (r < R0 - 8 || r > R1 + 10) return -1;
    const a = (Math.atan2(y, x) * 180 / Math.PI + 90 + 360) % 360;
    return Math.floor(a / 30) % N;
  }

  let act = -1;
  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act;
    act = a;
    tiles.forEach((t, i) => {
      const d = Math.min(Math.abs(i - from), N - Math.abs(i - from));
      const lift = a < 0 ? restZ(i) : restZ(i) + clamp(LIFT * Math.pow(0.42, d), 0, LIFT);
      tset(t.z, lift, now, d * stag);
      t.top.classList.toggle("hi", i === a);
      t.dot.setAttribute("class", "dot " + (i === a || (a < 0 && i === SEASON) ? "" : "off"));
    });
    read.textContent = a < 0 ? "rest" : NAMES[a];
    B.wake();
  }

  tiles.forEach((t, i) => draw(i, restZ(i)));
  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());
  read.textContent = "rest";

  return { set: (v) => { stag = v; }, destroy: bag.dispose };
}

hairline({
  name: "zodiacwheel",
  means: "A dial of twelve tiles around a hub: the sign under the pointer rises, and its neighbours follow around the ring.",
  rules: [1, 2, 3, 5],
  range: [0, 45, 90],
  tour: [[290, 190], [130, 200], [220, 110], null],
  mount,
});
