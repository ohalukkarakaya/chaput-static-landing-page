// An open postbox with a flag, a letter slot, and four sealed envelopes.
// Distance from the chosen envelope determines both delay and lift.
const { Cam, proj, fit, facing, run, hull, poly, open, seg, fillet, rrect, ringAt, rings, prism,
  solid, put, tween, tset, tval, tdone, disposer, register, pointer, mk, clamp } = HL;

function mount({stage, svg, read}, value) {
  const bag = disposer(), C = Cam(45, .5, 1.94);
  const W = 110, D = 78, H = 41;
  fit(C, [[0,0,0], [W,D,0], [0,D,0], [W+7,0,0], [4,1,113], [W,0,109]], 200, 158);
  const P = proj(C), front = facing(C);
  const root = mk("g", {}, svg);
  const line = (d, cls = "nf", parent = root) => mk("path", {d, class: cls}, parent);
  const panel = (map, x, y, w, h, r) => poly(rrect(x,y,x+w,y+h,r,8).map(q => map(q.u,q.v)));
  const plate = (x,y,w,h,r,z0,z1) => put(solid(root), prism(P,front,...rings(x,y,w,h,r,1),z0,z1));
  // A rolled foot and a deep open shell.
  plate(-2,-2,W+2,D+2,9,0,5);
  const outer = rrect(0,0,W,D,8,8), inner = rrect(4,4,W-4,D-4,4,8);
  line(poly(hull([...ringAt(P,outer,5),...ringAt(P,outer,H)])), "sil");
  line(poly(ringAt(P,inner,H)));
  line(open(ringAt(P,run(inner,q=>!front(q)),8)),"nf lo");
  const letters = [88,81,75,71].map((top,i) => {
    const group = mk("g",{},root);
    const y = 12 + i*18, left = [9,15,7,10][i], w = [91,83,90,90][i];
    const x = left + w/2;
    const back = line("", "lo", group), face = line("", "sil", group);
    const seams = line("", "nf lo", group), flap = line("", "sil", group);
    const stamp = line("", "sil", group), inset = line("", "nf lo", group);
    // The top edge stays inside the box footprint, even with the backward lean.
    const tip = (lift) => y - (3-i)*1.6 + lift*.09;
    const rest = P(x,tip(0),top);
    let last;
    function draw(lift) {
      if (last === lift) return;
      last = lift;
      const map = (u,v) => P(u,tip(lift) + v*(3-i)*.024,top+lift-v);
      const path = (node,d) => node.setAttribute("d", d);
      path(back,panel((u,v)=>P(u,tip(lift)-1.4+v*(3-i)*.024,top+lift-v+.5),left,0,w,55,3));
      path(face,panel(map,left,0,w,55,3));
      path(seams,seg(map(left+1,53),map(x-8,20))+seg(map(left+w-1,53),map(x+8,20)));
      path(flap,poly(fillet([map(left,0),map(left+w,0),map(left+w,4),map(x,26),map(left,4)],
        [3,3,2,5,2],8)));
      path(stamp,panel(map,x-5,18,10,10,5));
      path(inset,panel(map,x-3.3,19.7,6.6,6.6,3.3));
    }
    draw(0);
    return {rest, draw, lift:tween(0), face, flap, stamp};
  });

  // Repaint just the near wall, including the inside and outside edges of the lip.
  const sorted = ring => {
    const pts = ringAt(P,run(ring,front),H);
    return pts[0][0] < pts.at(-1)[0] ? pts : pts.reverse();
  };
  const lip = sorted(inner), rim = sorted(outer);
  const bottom = rim.map(([x,y])=>[x,y+(H-5)*Math.sqrt(.75)*1.94]);
  line(poly([...lip,rim.at(-1),...bottom.slice().reverse(),rim[0]]),"fo");
  line(open(rim),"nf lo");
  line(open(lip));
  line(open([rim[0],...bottom,rim.at(-1)]),"nf sil");
  const door = (x,z)=>P(x,D,z);
  line(panel(door,13,9,84,28,5),"nf lo");
  line(panel(door,21,21,68,10,4),"sil");
  line(panel(door,24,23,62,5,2.5),"nf");
  line(panel(door,52,12,6,6,3),"nf");
  // A hinged mail flag mounted to the right-hand panel.
  const side = (y,z)=>P(W+1,y,z);
  line(panel(side,13,12,18,18,9),"sil");
  line(panel(side,19,19,6,57,3),"sil");
  line(panel(side,-2,61,27,17,3),"sil");
  line(panel(side,18,17,8,8,4),"sil");

  let step = value, active = -1;
  letters.at(-1).stamp.classList.add("hi");
  read.textContent = "rest";
  const clock = register(stage,(_dt,now)=>{
    let moving = false;
    for (const l of letters) {
      l.draw(tval(l.lift,now));
      if (!tdone(l.lift,now)) moving = true;
    }
    return moving;
  });
  function choose(index) {
    if (active === index) return;
    const centre = index < 0 ? active : index, now = performance.now();
    active = index;
    letters.forEach((l,i)=>{
      const d = Math.abs(i-centre);
      tset(l.lift,index < 0 ? 0 : [29,15,8,4][d],now,step*d);
      l.face.classList.toggle("hi",index===i);
      l.flap.classList.toggle("hi",index===i);
      l.stamp.classList.toggle("hi",index<0 ? i===letters.length-1 : index===i);
    });
    read.textContent = index<0 ? "rest" : "zarf " + (letters.length-index);
    clock.wake();
  }
  function hit([x,y]) {
    // At 45 degrees the stationary envelope edges have slope 1/2.
    if (x<73 || x>331 || y<42 || y>277) return -1;
    const ordinate = y-x*.5;
    let i = 0;
    for (let j=1; j<letters.length; ++j) {
      const [a,b]=letters[j-1].rest, [c,d]=letters[j].rest;
      if (ordinate>(b-a*.5+d-c*.5)/2) i=j;
    }
    return i;
  }
  bag.add(clock.unregister);
  bag.add(pointer(stage,{move:p=>choose(hit(p)),leave:()=>choose(-1)}));
  bag.add(()=>svg.replaceChildren());
  return {set:v=>{step=clamp(v,30,60);},destroy:bag.dispose};
}

hairline({
  name: "letterbox",
  means: "Bir mektuba yaklaşınca zarf yükselir, öteki zarflar sırayla onu izler.",
  rules: [1,2,3,4,5,8,9],
  range: [30,45,60],
  tour: [[154,174],[201,116],[243,84],null],
  mount,
});
