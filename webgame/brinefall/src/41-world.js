/* ---------- rooms ----------
   x east, z south, metres, origin at the room centre. Walls face inwards; the back of a wall is not drawn,
   so a camera may stand a little outside the room.                                                          */
const LINKS = [
  { id: 'office', a: 'hall', ap: [-9, -1], b: 'office', bp: [3.5, .5], style: 'wood', sa: 'tickets' },
  { id: 'staff', a: 'hall', ap: [9, 2], b: 'corridor', bp: [-2, 6], style: 'steel', sa: 'staff', lock: 'staff' },
  { id: 'shutter', a: 'hall', ap: [-5, 6], b: 'rotunda', bp: [-8, 4.2], style: 'shutter', w: 2, sa: 'aquarium', sb: 'exit', lock: 'shutter' },
  { id: 'baggage', a: 'corridor', ap: [2, 4], b: 'baggage', bp: [-5, 1], style: 'steel', sa: 'baggage' },
  { id: 'crew', a: 'corridor', ap: [2, -3], b: 'crew', bp: [-3.25, 0], style: 'wood', sa: 'break' },
  { id: 'tunnelS', a: 'corridor', ap: [0, -9], b: 'tunnel', bp: [0, 11], style: 'shutter', w: 1.7, sa: 'aquarium', lock: 'power' },
  { id: 'tunnelN', a: 'tunnel', ap: [0, -11], b: 'rotunda', bp: [0, 8], style: 'glass', w: 1.9, sb: 'exit' },
  { id: 'lab', a: 'rotunda', ap: [8, 0], b: 'lab', bp: [-4, .5], style: 'steel', sa: 'lab', lock: 'lab' },
  { id: 'pump', a: 'rotunda', ap: [-8, -3.2], b: 'pump', bp: [7, 3], style: 'steel', sa: 'pump', lock: 'chain' },
  { id: 'gate', a: 'rotunda', ap: [0, -8], b: 'pier', bp: [0, 17], style: 'gate', w: 2.4, sa: 'piers', lock: 'gate' }
];
const mats = {
  steel: S(0x5c676b, P.metal, .42, { m: .55 }), dark: S(0x23292c, P.metal, .5, { m: .4 }), wood: S(0x7a5634, P.wood, .5), pale: S(0xa98c62, P.wood, .5), black: S(0x101213, P.smooth, .45), white: S(0xd5d9d2, P.smooth, .5),
  cream: S(0xc9bfa4, P.wall, .85), teal: S(0x2d5f62, P.wall, .75), brass: S(0xb08a48, P.metal, .28, { m: 1 }), chrome: S(0xaab4b6, P.metal, .2, { m: 1 }), rust: S(0x6d3c22, P.metal, .8), rubber: S(0x17191a, P.cloth, .9), glass: S(0x9fd0d6, P.glass, .06, { a: .32 }), card: S(0x9b7a4e, P.cloth, .95)
};
const LAMP = (c, e) => S(c, P.smooth, .5, { e });

/* the builder handed to each room: solid mesh, transparent mesh, colliders */
class RoomKit {
  constructor(id, R) { this.id = id; this.R = R; this.o = new MB(); this.t = new MB(); this.c = new MB(); this.solids = []; this.shots = []; }
  solid(x, z, w, d, h = 2) { this.solids.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2, h]); }
  /* solid box standing on y */
  bx(x, y, z, w, h, d, st, solid, bev) { this.o.box(x, y, z, w, h, d, st, bev); if (solid) this.solid(x, z, w, d, y + h); return this; }
  doorsOn(side) {
    const [W, D] = this.R.size, out = [];
    for (const L of LINKS) for (const e of ['a', 'b']) if (L[e] === this.id) {
      const p = L[e + 'p'], w = L.w || 1.1, on = Math.abs(p[0]) >= W / 2 - .01 ? (p[0] < 0 ? 'W' : 'E') : (p[1] < 0 ? 'N' : 'S'); if (on === side) out.push({ L, p, w, at: side === 'N' || side === 'S' ? p[0] : p[1], h: L.style === 'gate' ? 3 : L.style === 'shutter' ? 2.6 : 2.15 });
    }
    return out;
  }
  /* wall pieces around openings: list of {at,w,h,y0} */
  wall(side, st, opt = {}) {
    const [W, D] = this.R.size, H = opt.h || this.R.h, len = side === 'N' || side === 'S' ? W : D, n = { N: [0, 0, 1], S: [0, 0, -1], W: [1, 0, 0], E: [-1, 0, 0] }[side];
    const P2 = (s, y) => side === 'N' ? [s, y, -D / 2] : side === 'S' ? [s, y, D / 2] : side === 'W' ? [-W / 2, y, s] : [W / 2, y, s], ax = side === 'N' || side === 'S' ? [1, 0, 0] : [0, 0, 1];
    const holes = [...this.doorsOn(side).map(d => ({ at: d.at, w: d.w, h: d.h, y0: 0 })), ...(opt.win || [])].sort((a, b) => a.at - b.at);
    const seg = (s0, s1, y0, y1, m) => { if (s1 - s0 < .005 || y1 - y0 < .005) return; this.o.rect(P2(s0, y0), ax.map(v => v * (s1 - s0)), [0, y1 - y0, 0], n, m); };
    const split = (y0, y1, m) => { let s = -len / 2; for (const h of holes) { const a = h.at - h.w / 2, b = h.at + h.w / 2, hy0 = h.y0, hy1 = h.y0 + h.h; seg(s, a, y0, y1, m); if (hy0 > y0) seg(a, b, y0, Math.min(y1, hy0), m); if (hy1 < y1) seg(a, b, Math.max(y0, hy1), y1, m); s = b; } seg(s, len / 2, y0, y1, m); };
    const wa = opt.wains; if (wa) { split(0, wa.h, wa.st); split(wa.h, H, st); } else split(0, H, st);
    const strip = (y, h, d, m, skip) => { let s = -len / 2; const cut = holes.filter(q => q.y0 < y + h && q.y0 + q.h > y).map(q => [q.at - q.w / 2 - .09, q.at + q.w / 2 + .09]); for (const [a, b] of [...cut, [len / 2, 0]]) { if (a - s > .02) { const c = (s + a) / 2, l = a - s, q = P2(c, y), o = d / 2; this.o.box(q[0] + n[0] * o, y, q[2] + n[2] * o, ax[0] ? l : d, h, ax[0] ? d : l, m, .008); } s = b; } };
    if (opt.base !== 0) strip(0, .12, .03, opt.base || mats.dark); if (wa) strip(wa.h, .05, .045, wa.rail || mats.wood); if (opt.crown) strip(H - .16, .16, .10, opt.crown);
    /* door reveals */
    for (const d of this.doorsOn(side)) this.frame(side, d, P2, n, ax);
    return this;
  }
  frame(side, d, P2, n, ax) {
    const m = d.L.style === 'wood' ? mats.wood : d.L.style === 'gate' ? S(0xa8741c, P.metal, .5) : mats.dark, q = P2(d.at, 0), t = .10, dep = .22, off = -dep / 2 + .05;
    const put = (s, y, w, h) => this.o.box(q[0] + ax[0] * s + n[0] * off, y, q[2] + ax[2] * s + n[2] * off, ax[0] ? w : dep, h, ax[0] ? dep : w, m, .010);
    put(-d.w / 2 - t / 2 + .02, 0, t, d.h + t); put(d.w / 2 + t / 2 - .02, 0, t, d.h + t); put(0, d.h, d.w + .1, t);
    this.o.rect([q[0] - ax[0] * d.w / 2 - n[0] * .22, 0, q[2] - ax[2] * d.w / 2 - n[2] * .22], ax.map(v => v * d.w), [0, d.h, 0], n, S(0x050707, P.smooth, .9));
    const sg = d.L.a === this.id ? d.L.sa : d.L.sb; if (sg) { const A = AT[sg], w = Math.min(1.7, (A[2] - A[0]) / (A[3] - A[1]) * .26); this.sign(sg, side, d.at, d.h + .22, w, .26, sg === 'exit' ? 1.6 : .35); }
  }
  sign(name, side, s, y, w, h, e = .25, off = .06) {
    const [W, D] = this.R.size, A = AT[name], st = S(0xffffff, P.atlas, .5, { e });
    if (side === 'N') { this.o.box(s, y, -D / 2 + off / 2, w + .04, h + .04, off * .8, mats.dark, .006); this.o.rect([s - w / 2, y + .02, -D / 2 + off + .004], [w, 0, 0], [0, h, 0], [0, 0, 1], st, A); }
    if (side === 'S') { this.o.box(s, y, D / 2 - off / 2, w + .04, h + .04, off * .8, mats.dark, .006); this.o.rect([s + w / 2, y + .02, D / 2 - off - .004], [-w, 0, 0], [0, h, 0], [0, 0, -1], st, A); }
    if (side === 'W') { this.o.box(-W / 2 + off / 2, y, s, off * .8, h + .04, w + .04, mats.dark, .006); this.o.rect([-W / 2 + off + .004, y + .02, s + w / 2], [0, 0, -w], [0, h, 0], [1, 0, 0], st, A); }
    if (side === 'E') { this.o.box(W / 2 - off / 2, y, s, off * .8, h + .04, w + .04, mats.dark, .006); this.o.rect([W / 2 - off - .004, y + .02, s - w / 2], [0, 0, w], [0, h, 0], [-1, 0, 0], st, A); }
  }
  shell(o) {
    const [W, D] = this.R.size, H = this.R.h; if (o.floor) this.grid(-W / 2, -D / 2, W, D, 0, o.floor, 1);
    if (o.ceil) this.grid(-W / 2, -D / 2, W, D, H, o.ceil, -1);
    for (const s of 'NSEW') this.wall(s, o.wall, Object.assign({}, o, o[s] || {})); return this;
  }
  grid(x, z, w, d, y, st, up) { this.o.rect([x, y, z], [w, 0, 0], [0, 0, d], [0, up, 0], st); }
  tube(x, y, z, len, axis, e, col = 0xcfe8dc) { const m = this.o; if (axis === 'x') { m.box(x, y, z, len + .1, .05, .14, mats.steel, .01); m.rod([x - len / 2, y - .03, z], [x + len / 2, y - .03, z], .022, .022, LAMP(col, e), 8); } else { m.box(x, y, z, .14, .05, len + .1, mats.steel, .01); m.rod([x, y - .03, z - len / 2], [x, y - .03, z + len / 2], .022, .022, LAMP(col, e), 8); } }
  /* soft light shaft */
  cone(x, y, z, r0, r1, h, col, e) { const seg = 20, a = []; for (let i = 0; i <= seg; i++) { const t = i / seg * TAU, c = Math.cos(t), s = Math.sin(t); a.push([this.c.vert([x + c * r0, y, z + s * r0], [c, .2, s], S(col, P.cone, 1, { e, a: 1 }), 0, 0), this.c.vert([x + c * r1, y - h, z + s * r1], [c, .2, s], S(col, P.cone, 1, { e, a: 1 }), 0, 1)]); } for (let i = 0; i < seg; i++) this.c.quad(a[i][0], a[i + 1][0], a[i + 1][1], a[i][1]); }
  bench(x, z, ry = 0, len = 2.2) { this.o.at(x, 0, z, ry, m => { m.box(0, .40, 0, len, .05, .46, mats.wood, .012); m.box(0, .47, -.235, len, .42, .04, mats.wood, .012); for (const s of [-1, 1]) { m.box(s * (len / 2 - .12), 0, 0, .05, .42, .42, mats.dark, .01); m.box(s * (len / 2 - .12), .58, .02, .05, .04, .40, mats.dark, .01); } m.box(0, .58, .02, .05, .04, .40, mats.dark, .01); }); const r = Math.abs(Math.sin(ry)) > .5; this.solid(x, z, r ? .55 : len, r ? len : .55, .8); }
  crate(x, z, w = .8, h = .7, ry = 0, y = 0) { this.o.at(x, y, z, ry, m => { m.box(0, 0, 0, w, h, w, mats.pale, .012); for (const s of [-1, 1]) for (const t of [-1, 1]) { m.box(s * (w / 2 - .03), 0, t * (w / 2 + .005), .07, h, .02, mats.wood, .004); m.box(0, t > 0 ? h - .08 : .01, s * (w / 2 + .008), w, .07, .02, mats.wood, .004); } }); if (!y) this.solid(x, z, w * 1.05, w * 1.05, h); }
  suitcase(x, y, z, ry, c, w = .5, h = .36, d = .2, lie) { this.o.at(x, y, z, ry, m => { const st = S(c, P.cloth, .75); if (lie) { m.box(0, 0, 0, w, d, h, st, .035); m.box(0, d * .45, 0, w + .008, .014, h + .008, mats.dark, .003); m.box(0, d * .4, h / 2 + .01, .12, .025, .03, mats.black, .008); } else { m.box(0, 0, 0, w, h, d, st, .035); m.box(0, 0, 0, w + .008, h + .006, .014, mats.dark, .003); m.box(0, h, 0, .13, .035, .025, mats.black, .008); } }); }
  locker(x, z, ry, n = 3, c = 0x4e6a6a) { this.o.at(x, 0, z, ry, m => { for (let i = 0; i < n; i++) { const X = (i - (n - 1) / 2) * .42; m.box(X, 0, 0, .41, 1.85, .46, S(c, P.metal, .5, { m: .3 }), .010); m.box(X, .05, .232, .36, 1.74, .012, S(c, P.metal, .45, { m: .3 }), .006); for (let k = 0; k < 4; k++) m.box(X, 1.52 + k * .05, .24, .20, .012, .006, mats.black, .002); m.box(X + .13, .92, .245, .022, .12, .025, mats.chrome, .005); } }); const r = Math.abs(Math.sin(ry)) > .5; this.solid(x, z, r ? .5 : n * .42, r ? n * .42 : .5, 1.9); }
  desk(x, z, w, d, ry = 0) { this.o.at(x, 0, z, ry, m => { m.box(0, .70, 0, w, .045, d, mats.pale, .010); m.box(-w / 2 + .22, 0, 0, .40, .70, d - .08, S(0x6b7472, P.metal, .5, { m: .3 }), .010); for (let i = 0; i < 3; i++) m.box(-w / 2 + .22, .04 + i * .22, d / 2 - .035, .34, .19, .015, S(0x7c8583, P.metal, .5, { m: .3 }), .005); m.box(w / 2 - .04, 0, 0, .04, .70, d - .08, mats.dark, .006); }); const r = Math.abs(Math.sin(ry)) > .5; this.solid(x, z, r ? d : w, r ? w : d, .75); }
  crt(x, y, z, ry, tex = 'screen', e = 1.5) { this.o.at(x, y, z, ry, m => { const g = S(0xa9a48f, P.smooth, .6); m.box(0, 0, -.02, .22, .04, .20, g, .01); m.box(0, .04, -.05, .38, .32, .30, g, .035); m.rect([-.155, .075, .104], [.31, 0, 0], [0, .24, 0], [0, 0, 1], S(0xffffff, P.atlas, .15, { e }), AT[tex]); m.box(0, .0, .22, .40, .022, .14, g, .006); }); }
  chair(x, z, ry, c = 0x31474a) { this.o.at(x, 0, z, ry, m => { m.box(0, .43, 0, .44, .06, .44, S(c, P.cloth), .02); m.box(0, .52, -.21, .42, .42, .05, S(c, P.cloth), .02); m.cyl(0, .08, 0, .025, .36, mats.dark, 8); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; m.rod([0, .08, 0], [Math.cos(a) * .27, .04, Math.sin(a) * .27], .016, .014, mats.dark, 6); } }); this.solid(x, z, .42, .42, .5); }
  drum(x, z, c = 0x2f6470, y = 0) { this.o.lathe(x, z, [[.28, y], [.29, y + .02], [.28, y + .04], [.28, y + .28], [.295, y + .30], [.28, y + .32], [.28, y + .56], [.295, y + .58], [.28, y + .60], [.28, y + .84], [.29, y + .86], [.27, y + .88]], S(c, P.metal, .5, { m: .3 }), 18); if (!y) this.solid(x, z, .52, .52, .9); }
  plant(x, z) { this.o.lathe(x, z, [[.20, 0], [.26, .40], [.28, .42], [.24, .42]], S(0xb7ad95, P.concrete, .8), 14); const l = S(0x35573a, P.cloth, .7); for (let i = 0; i < 18; i++) { const a = i * 2.4, r = .28 + (i % 5) * .07, h = .7 + (i * 37 % 10) * .09; this.o.pipe([[x, .40, z], [x + Math.cos(a) * r * .5, .4 + h * .7, z + Math.sin(a) * r * .5], [x + Math.cos(a) * r, .4 + h * .6, z + Math.sin(a) * r]], .009, l, 5); this.o.at(x + Math.cos(a) * r * .8, .36 + h * .64, z + Math.sin(a) * r * .8, -a, m => m.ball(0, 0, 0, .13, l, 8, 5, .10, .42), 0, -.4); } this.solid(x, z, .5, .5, .5); }
  papers(x, y, z, n = 5, sp = .5) { const rg = mulberry(x * 91 + z * 17 | 0); for (let i = 0; i < n; i++) this.o.at(x + (rg() - .5) * sp, y + .003 + i * .0012, z + (rg() - .5) * sp, rg() * TAU, m => m.rect([-.1, 0, -.14], [.2, 0, 0], [0, 0, .28], [0, 1, 0], S(0xffffff, P.atlas, .9), AT.note)); }
  stain(x, z, r, c = 0x0b2a2b, y = .006) { const v = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => this.t.vert([x + a * r, y, z + b * r], [0, 1, 0], S(c, P.soft, .12, { a: .85 }), a, b)); this.t.quad(...v); }
}
const V = (r, g, b, k = 1) => [r * k, g * k, b * k];

const ROOMS = {
  hall: {
    name: 'Waiting hall', size: [18, 12], h: 5.4, wet: .55, refl: 1, storm: 1, amb: [V(.050, .075, .095), V(.022, .020, .018)], fog: [.018, .030, .038, .018], grade: { exp: 1.25, lo: [.86, 1.02, 1.1], hi: [1.08, 1.0, .90] },
    key: { p: [3, 7.5, -13], t: [-.5, 0, 0], c: V(.35, .62, .82, 5), in: .93, out: .86, range: 30 },
    lights: [{ x: -5, y: 4.1, z: 2, r: 9, c: V(1, .62, .28, 4.2) }, { x: 1, y: 4.1, z: 2, r: 9, c: V(1, .62, .28, 4.2), fl: .4 }, { x: 6.6, y: 4.1, z: 2, r: 8, c: V(1, .62, .28, 3.6) }, { x: -8, y: 2.6, z: 3.4, r: 4.5, c: V(1, .8, .5, 1.6) }, { x: 4.4, y: 1.3, z: -4.6, r: 3.6, c: V(.5, .95, .85, 1.8) }, { x: 0, y: 2.2, z: -5.6, r: 5, c: V(.35, .6, .8, 1.5) }],
    cams: [{ z: [-9, -6, -2.6, 6], p: [-1.6, 3.5, 5.7], t: [-7.4, .7, -.9], f: 54 }, { z: [-2.6, -6, 9, -2.2], p: [-3.6, 1.15, -1.3], t: [2.4, 1.35, -5.4], f: 58 }, { z: [-2.6, -2.2, 9, 6], p: [8.6, 4.6, 5.0], t: [1.0, .1, -.4], f: 58 }],
    build(k) {
      const fl = S(0x8b8674, P.terrazzo, .34), wl = S(0xb9ab8a, P.wall, .85), wn = [];
      for (const x of [-7.3, -4.9, 4.9, 7.3]) wn.push({ at: x, w: 1.7, h: 3.1, y0: 1.0 }); wn.push({ at: 0, w: 3.6, h: 3.4, y0: 0 }); for (const x of [-2.75, 2.75]) wn.push({ at: x, w: 1.2, h: 3.1, y0: 1.0 });
      k.shell({ floor: fl, ceil: S(0x4b4a44, P.plank, .8), wall: wl, wains: { h: 1.05, st: S(0x2b4d4f, P.tile, .28), rail: mats.wood }, crown: mats.wood, N: { win: wn } });
      const o = k.o;
      /* windows: frames, wet glass, night outside */
      for (const w of wn) {
        const door = w.y0 === 0, y1 = w.y0 + w.h; k.t.rect([w.at - w.w / 2, w.y0, -6.02], [w.w, 0, 0], [0, w.h, 0], [0, 0, 1], S(0x7fb0bd, P.glass, .05, { a: .5 }));
        o.box(w.at, y1 - .04, -6.02, w.w + .12, .10, .16, mats.dark, .01); for (const s of [-1, 1]) o.box(w.at + s * w.w / 2, w.y0, -6.02, .09, w.h, .16, mats.dark, .01); if (!door) { o.box(w.at, w.y0 - .05, -5.95, w.w + .2, .07, .26, mats.wood, .01); o.box(w.at, w.y0, -6.02, .045, w.h, .08, mats.dark, .008); o.box(w.at, w.y0 + 1.9, -6.02, w.w, .05, .08, mats.dark, .008); }
        else { o.box(0, 2.45, -6.02, 3.6, .09, .12, mats.dark, .01); }
      }
      k.sign('exit', 'N', 0, 3.75, .75, .30, 1.8);
      /* beams and hanging globes */
      for (const x of [-6, 0, 6]) { o.box(x, 5.0, 0, .22, .40, 12, mats.wood, .02); for (const z of [-5.85, 5.85]) { o.box(x, 0, z, .42, 5.0, .30, S(0xa99b7c, P.wall, .8), .03); o.box(x, 0, z, .50, .30, .38, mats.dark, .02); } }
      for (const [x, z] of [[-5, 2], [1, 2], [6.6, 2]]) { o.rod([x, 5.3, z], [x, 4.4, z], .012, .012, mats.brass, 6); o.ball(x, 4.2, z, .17, LAMP(0xffcf93, 5), 14, 10); o.cyl(x, 4.34, z, .07, .10, mats.brass, 12); k.cone(x, 4.2, z, .18, 1.9, 4, 0xffb26a, .10); }
      for (const [x, z] of [[-3, -2.6], [4, -2.4]]) { o.rod([x, 5.3, z], [x, 4.4, z], .012, .012, mats.brass, 6); o.ball(x, 4.2, z, .17, S(0x6b675a, P.smooth, .3), 14, 10); }
      /* departures board, hung over the middle */
      for (const x of [.1, 3.1]) o.rod([x, 5.3, -1.9], [x, 4.6, -1.9], .015, .015, mats.dark, 6); o.box(1.6, 3.25, -1.92, 3.5, 1.42, .16, mats.dark, .02); o.rect([-.08, 3.30, -1.832], [3.36, 0, 0], [0, 1.32, 0], [0, 0, 1], S(0xffffff, P.atlas, .4, { e: 1.5 }), AT.board);
      /* seating */
      k.bench(-1, .9); k.bench(2.0, .9); k.bench(-1, 1.45, PI); k.bench(2.0, 1.45, PI); k.bench(5.2, 4.9, PI); k.bench(-1.2, 4.9, PI);
      k.suitcase(-2.0, 0, 2.3, .5, 0x7a3a2a); k.suitcase(3.4, .45, .95, .15, 0x31505c, .42, .3, .18, 1); k.suitcase(3.9, 0, 3.4, 1.1, 0x8a7a3c, .5, .4, .2, 1); k.suitcase(6.6, 0, -.6, .3, 0x4a2f4a); k.papers(1.5, 0, 3.1, 7, 1.6); k.papers(-5, 0, -2.8, 5, 1.2);
      /* ticket counter with glazed front on the west wall */
      o.box(-8.55, 0, 3.2, .75, 1.05, 3.4, S(0x2b4d4f, P.wood, .5), .02); o.box(-8.5, 1.05, 3.2, .95, .06, 3.5, mats.wood, .015); k.solid(-8.5, 3.2, .95, 3.5, 1.1); for (const z of [1.5, 2.64, 3.77, 4.9]) o.box(-8.62, 1.1, z, .06, 1.2, .06, mats.brass, .01); o.box(-8.62, 2.3, 3.2, .10, .12, 3.5, mats.brass, .01); k.t.rect([-8.62, 1.1, 1.5], [0, 0, 3.4], [0, 1.2, 0], [1, 0, 0], S(0x9fd0d6, P.glass, .06, { a: .3 })); k.o.box(-8.4, 1.11, 2.2, .3, .02, .22, mats.brass, .006);
      k.sign('tickets', 'W', 3.2, 2.7, 1.9, .27, .5);
      for (const [n, s, z, y] of [['p_jelly', 'E', -3.4, 1.5], ['p_ferry', 'E', -1.9, 1.5], ['p_wash', 'W', -3.6, 1.45]]) k.sign(n, s, z, y, .86, 1.2, .12, .04); k.sign('map', 'S', 1.8, 1.5, 1.7, 1.2, .3); k.sign('p_ferry', 'S', -8, 1.5, .86, 1.2, .1, .04); k.sign('p_jelly', 'S', 4.3, 1.5, .86, 1.2, .1, .04);
      k.plant(-8.3, -5.3); k.plant(8.4, -5.3); k.plant(8.4, 5.4); k.plant(-2.6, 5.4);
      for (const z of [-4.4, -3.4]) for (const x of [-2.3, 2.3]) { o.cyl(x, 0, z, .14, .025, mats.dark, 14); o.cyl(x, 0, z, .022, .98, mats.brass, 8); o.ball(x, 1.0, z, .04, mats.brass, 8, 6); k.solid(x, z, .2, .2, .9); } for (const x of [-2.3, 2.3]) o.rod([x, .9, -4.4], [x, .84, -3.4], .014, .014, S(0x7a2f2a, P.cloth), 6);
      k.stain(0, -5, 1.7, 0x0b2a2b); k.stain(-6.6, -.6, 1); k.stain(6.4, 3, 1.1);
    }
  },
  office: {
    name: 'Ticket office', size: [7, 5], h: 2.9, wet: 0, amb: [V(.05, .055, .055), V(.03, .026, .02)], fog: [.02, .022, .02, .018], grade: { exp: 1.2, hi: [1.05, 1, .92] },
    key: { p: [-.4, 2.75, .3], t: [-.6, 0, -.1], c: V(1, .86, .62, 3.4), in: .62, out: .2, range: 7 }, lights: [{ x: -.4, y: 2.45, z: .3, r: 6, c: V(1, .86, .62, 1.5), fl: .25 }, { x: -2.6, y: 1.2, z: -1.7, r: 2.8, c: V(.4, 1, .8, 1.2) }, { x: .6, y: 1.2, z: -1.8, r: 2.4, c: V(.4, 1, .8, .8) }],
    cams: [{ z: [-3.5, -2.5, 3.5, 2.5], p: [3.1, 2.75, 2.35], t: [-.9, .55, -.7], f: 60 }],
    build(k) {
      k.shell({ floor: S(0x5a4a38, P.plank, .55), ceil: S(0x8d897a, P.slab, .9), wall: S(0xa7a07f, P.wall, .85), wains: { h: 1, st: S(0x5b4a34, P.wood, .5), rail: mats.wood } }); const o = k.o;
      k.desk(-2.3, -1.9, 1.9, .85); k.desk(.7, -1.9, 1.9, .85); k.crt(-2.5, .745, -1.98, .15); k.crt(.6, .745, -1.98, -.2); k.chair(-2.1, -1.0, 2.7); k.chair(1.1, -1.05, 3.6, 0x5a3a2c); k.papers(-1.7, .75, -1.75, 5, .3); k.papers(-.8, 0, .4, 9, 1.8); k.tube(-.4, 2.84, .3, 1.5, 'x', 3.2, 0xffe6bd);
      for (let i = 0; i < 3; i++) { const x = -3.2, z = .4 + i * .52; o.box(x, 0, z, .52, 1.32, .48, S(0x5d6a62, P.metal, .5, { m: .3 }), .01); for (let j = 0; j < 4; j++) { o.box(x + .265, .04 + j * .32, z, .012, .28, .43, S(0x6b786f, P.metal, .45, { m: .3 }), .005); o.box(x + .28, .2 + j * .32, z, .02, .02, .12, mats.chrome, .004); } } k.solid(-3.2, .92, .56, 1.6, 1.3);
      /* lost property shelves */
      for (const y of [.25, .85, 1.45, 2.0]) o.box(-.9, y, 2.22, 3.6, .035, .46, mats.pale, .006); for (const x of [-2.7, -.9, .9]) o.box(x, 0, 2.22, .04, 2.05, .46, mats.pale, .006); k.solid(-.9, 2.22, 3.7, .5, 2); [[-2.3, .285, 0x7a3a2a], [-1.6, .285, 0x31505c], [-.3, .285, 0x8a7a3c], [.4, .285, 0x4a2f4a]].forEach(([x, y, c], i) => k.suitcase(x, y, 2.2, i * .2 - .2, c, .46, .34, .2)); for (let i = 0; i < 7; i++) o.box(-2.4 + i * .42, i % 2 ? .885 : 1.485, 2.2, .28, .16 + (i % 3) * .05, .28, i % 3 ? mats.card : S(0x5c6f7a, P.cloth), .015); o.at(.35, 1.485, 2.15, .3, m => m.lathe(0, 0, [[.12, 0], [.13, .06], [.09, .1], [.02, .11]], S(0xc23a2a, P.cloth), 12));
      /* key rack */
      o.box(2.55, 1.25, -2.46, 1.05, .72, .05, mats.wood, .012); for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const x = 2.13 + i * .168, y = 1.80 - r * .22; o.rod([x, y, -2.43], [x, y, -2.40], .006, .006, mats.brass, 5); if ((i * 7 + r * 3) % 4) { o.box(x, y - .10, -2.415, .03, .07, .008, (i + r) % 2 ? mats.brass : mats.chrome, .003); } } k.sign('staff', 'N', 2.55, 2.05, .7, .17, .1, .04);
      k.sign('map', 'W', -1.0, 1.35, 1.2, .85, .1, .03); k.sign('p_wash', 'E', -1.4, 1.2, .7, .98, .1, .03); k.stain(-1.2, -.2, .8, 0x120606);
    }
  },
  corridor: {
    name: 'Staff corridor', size: [4, 18], h: 2.8, wet: .35, refl: 1, amb: [V(.040, .036, .044), V(.024, .018, .020)], ambOn: [V(.05, .06, .055), V(.03, .032, .028)], fog: [.006, .010, .012, .045], grade: { exp: 1.25, lo: [.9, 1, 1.08] },
    key: { p: [.4, 2.7, .6], t: [0, 0, -1.4], c: V(.75, 1, .86, 3.2), in: .6, out: .15, range: 8, on: 'power' },
    lights: [{ x: -1.7, y: 2.4, z: 6, r: 5.5, c: V(1, .14, .07, 5), off: 'power', pulse: 1 }, { x: 1.7, y: 2.4, z: -5, r: 5, c: V(1, .14, .07, 5), off: 'power', pulse: 1 }, { x: 0, y: 2.5, z: 6, r: 6, c: V(.75, 1, .86, 1.7), on: 'power' }, { x: 0, y: 2.5, z: .8, r: 6, c: V(.75, 1, .86, 1.7), on: 'power', fl: .9 }, { x: 0, y: 2.5, z: -5.4, r: 6, c: V(.75, 1, .86, 1.7), on: 'power' }, { x: -1.7, y: 1.5, z: -5, r: 1.8, c: V(1, .75, .2, .8) }],
    cams: [{ z: [-2, 1, 2, 9], p: [1.5, 2.55, 8.75], t: [-.25, .75, 2.6], f: 60 }, { z: [-2, -4, 2, 1], p: [-1.6, 2.5, 2.9], t: [.35, .7, -3.2], f: 60 }, { z: [-2, -9, 2, -4], p: [1.6, 1.0, -2.6], t: [-.7, 1.1, -8.4], f: 58 }],
    build(k) {
      k.shell({ floor: S(0x64706c, P.tile, .3), ceil: S(0x6b6f69, P.slab, .9), wall: S(0x8a9a8c, P.wall, .8), wains: { h: 1.25, st: S(0x3e5a55, P.tile, .3), rail: mats.dark } }); const o = k.o;
      k.locker(1.72, 7.4, -PI / 2, 4); k.locker(-1.72, 1.6, PI / 2, 5); k.locker(1.72, .6, -PI / 2, 3, 0x5a5f4a);
      for (const z of [6, .8, -5.4]) k.tube(0, 2.76, z, 1.3, 'z', 0, 0xcfe8dc); o.pipe([[-1.85, 2.55, 9], [-1.85, 2.55, -9]], .05, mats.rust, 8); o.pipe([[-1.65, 2.62, 9], [-1.65, 2.62, -6], [-1.65, 2.0, -6]], .03, mats.steel, 8); for (let i = 0; i < 9; i++) o.box(-1.85, 2.6, 8 - i * 2, .14, .2, .04, mats.dark, .005);
      for (const [x, z] of [[-1.93, 6.9], [1.93, -5]]) o.ball(x, 2.4, z, .075, LAMP(0xff3a20, 1.2), 10, 8);
      o.box(-1.92, 1.0, -5, .16, 1.0, .75, S(0x6a7276, P.metal, .5, { m: .4 }), .012); o.rect([-1.834, 1.86, -5.3], [0, 0, .6], [0, .10, 0], [1, 0, 0], S(0xffffff, P.atlas, .6), AT.hazard);
      k.drum(-1.55, -7.9); k.drum(-1.0, -8.3, 0x8a5a2a); k.crate(1.5, -8.2, .75, .6); k.crate(1.45, -8.2, .55, .45, .3, .6); o.at(1.72, 0, -.9, 0, m => { m.cyl(0, 0, 0, .15, .30, S(0xc9931f, P.smooth, .5), 12); m.rod([.05, .1, 0], [.12, 1.4, .05], .014, .014, mats.pale, 6); }); k.solid(1.72, -.9, .3, .3, .4); k.papers(.3, 0, 4.3, 5, 1.2); k.stain(-.4, 2.8, .9, 0x140606); k.stain(.5, -6.5, 1.1);
      k.sign('p_wash', 'W', 4.1, 1.35, .7, .98, .06, .03); k.sign('hazard', 'N', 0, 2.62, 1.8, .14, .1, .03);
    }
  },
  baggage: {
    name: 'Baggage hold', size: [10, 8], h: 3.6, wet: .15, amb: [V(.030, .036, .042), V(.018, .016, .014)], fog: [.012, .014, .016, .025], grade: { exp: 1.25, hi: [1.06, 1, .9] },
    key: { p: [1.2, 3.4, .8], t: [.8, 0, -.2], c: V(1, .72, .38, 5.2), in: .72, out: .3, range: 9 }, lights: [{ x: 1.2, y: 3, z: .8, r: 6, c: V(1, .7, .36, 1.2) }, { x: -3.6, y: 2.8, z: -2.6, r: 5, c: V(.45, .7, .85, 1.5), fl: .7 }, { x: 4.5, y: 1.8, z: -1.2, r: 2.6, c: V(.5, .9, .8, .8) }],
    cams: [{ z: [-5, -4, 1.3, 4], p: [-4.7, 3.2, 3.8], t: [.6, .4, -1.3], f: 56 }, { z: [1.3, -4, 5, 4], p: [-.6, 2.9, 3.9], t: [4.1, .6, -1.4], f: 54 }],
    build(k) {
      k.shell({ floor: S(0x6b6860, P.concrete, .75), ceil: S(0x3a3e40, P.metal, .7), wall: S(0x767a72, P.concrete, .9), wains: { h: .9, st: S(0x8a6a24, P.wall, .7), rail: mats.dark } }); const o = k.o;
      /* belt loader */
      o.box(-.8, 0, -3.1, 6.2, .55, 1.05, mats.steel, .02); o.box(-.8, .55, -3.1, 6.1, .05, .86, mats.rubber, .015); for (const s of [-1, 1]) o.box(-.8, .55, -3.1 + s * .49, 6.2, .14, .06, S(0xc9931f, P.metal, .5), .01); k.solid(-.8, -3.1, 6.2, 1.1, .7); for (let i = 0; i < 12; i++) o.box(2.32, 1.12 - (i % 2) * .02, -3.52 + i * .078, .012, .72, .066, mats.rubber, .003); o.box(2.32, 1.82, -3.1, .12, .12, 1.1, mats.dark, .01); for (const s of [-1, 1]) o.box(2.32, .55, -3.1 + s * .53, .1, 1.3, .06, mats.dark, .01);
      [[-3.3, .1, 0x7a3a2a], [-2.4, -.3, 0x31505c], [-1.3, .4, 0x8a7a3c], [.1, .15, 0x4a2f4a], [1.2, -.2, 0x3d5a3a]].forEach(([x, r, c], i) => k.suitcase(x, .6, -3.1, r, c, .55, .42, .22, i % 2));
      /* cage */
      const w = S(0x6d7577, P.metal, .5, { m: .6 }); for (let i = 0; i <= 14; i++) o.rod([-4.9 + i * .19, 0, -1.4], [-4.9 + i * .19, 2.3, -1.4], .009, .009, w, 5, 0); for (const y of [.05, 1.15, 2.3]) o.rod([-4.95, y, -1.4], [-2.2, y, -1.4], .018, .018, w, 6); k.solid(-3.6, -1.4, 2.8, .1, 0);
      k.crate(-.6, 1.6, .95, .85, .1); k.crate(.3, 2.3, .8, .7, .5); k.crate(-.6, 1.6, .6, .5, .6, .85); k.crate(2.9, 3.2, .9, .8, -.2); k.crate(3.8, 3.1, .85, .7, .2); k.suitcase(1.5, 0, 1.0, .8, 0x7a3a2a, .55, .42, .22, 1); k.suitcase(1.75, .22, 1.05, .2, 0x3b4a6a, .5, .36, .2, 1); k.suitcase(-2.7, 0, 2.6, .3, 0x5a5a3a); k.suitcase(-3.3, 0, 2.9, .9, 0x6a2c3a);
      /* coin lockers with a keypad, east wall */
      for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const z = -2.9 + i * .56, y = .1 + j * .47; o.box(4.72, y, z, .5, .46, .55, S((i + j) % 3 ? 0x3f6e70 : 0x486064, P.metal, .45, { m: .3 }), .010); o.box(4.455, y + .03, z, .012, .40, .49, S(0x527f80, P.metal, .4, { m: .3 }), .006); o.box(4.44, y + .2, z + .16, .025, .07, .05, mats.brass, .006); } k.solid(4.72, -1.78, .55, 2.85, 2); o.box(4.44, 1.05, -.12, .05, .34, .26, mats.dark, .01); o.rect([4.41, 1.24, -.22], [0, 0, .2], [0, .10, 0], [-1, 0, 0], S(0x7effd2, P.smooth, .3, { e: 1.6 })); for (let i = 0; i < 9; i++) o.box(4.412, 1.08 + (i / 3 | 0) * .045, -.19 + (i % 3) * .06, .012, .03, .04, mats.white, .004);
      /* workbench */
      o.box(3.2, .82, -3.6, 1.7, .06, .7, mats.wood, .01); for (const x of [2.45, 3.95]) o.box(x, 0, -3.6, .08, .82, .6, mats.dark, .01); k.solid(3.2, -3.6, 1.7, .72, .9); o.box(3.2, 1.35, -3.95, 1.6, .9, .03, mats.pale, .006); for (let i = 0; i < 6; i++) o.box(2.6 + i * .23, 1.6, -3.92, .03, .3 + (i % 3) * .1, .02, i % 2 ? mats.steel : mats.rust, .005);
      o.lathe(1.2, .8, [[.05, 3.6], [.05, 3.42], [.30, 3.28], [.31, 3.26]], S(0x2b4d4f, P.metal, .4), 16, 1); o.ball(1.2, 3.28, .8, .09, LAMP(0xffc27a, 7), 10, 8); k.cone(1.2, 3.25, .8, .28, 2.2, 3.2, 0xffb26a, .13); o.pipe([[-5, 3.35, -2.2], [5, 3.35, -2.2]], .09, mats.rust, 9); o.pipe([[-5, 3.4, -1.8], [5, 3.4, -1.8]], .05, mats.steel, 8); k.sign('hazard', 'N', -.8, 1.0, 5.5, .16, .05, .02); k.stain(2.2, -.4, 1.1, 0x140606); k.papers(1, 0, -.6, 5, 1.4);
    }
  },
  crew: {
    name: 'Crew room', size: [6.5, 5], h: 2.7, wet: 0, calm: 1, amb: [V(.055, .045, .035), V(.035, .026, .018)], fog: [.02, .015, .01, .015], grade: { exp: 1.25, hi: [1.08, 1, .88], sat: 1.08 },
    key: { p: [.7, 2.5, -.3], t: [.5, 0, 0], c: V(1, .66, .32, 4), in: .6, out: .15, range: 6.5 }, lights: [{ x: 2.4, y: 1.45, z: -1.9, r: 4, c: V(1, .6, .25, 2.2) }, { x: -2.6, y: 1.5, z: 1.6, r: 3.5, c: V(1, .75, .45, 1) }, { x: .7, y: 2.1, z: -.3, r: 5, c: V(1, .68, .36, 1) }],
    cams: [{ z: [-3.25, -2.5, 3.25, 2.5], p: [-2.95, 2.5, 2.35], t: [.95, .5, -.75], f: 60 }],
    build(k) {
      k.shell({ floor: S(0x6a4a30, P.plank, .5), ceil: S(0x7a7362, P.slab, .9), wall: S(0x8a5f3c, P.wall, .85), wains: { h: .95, st: S(0x3c5650, P.wood, .5), rail: mats.wood } }); const o = k.o, sf = S(0x7c3a26, P.cloth, .9);
      o.box(.6, .02, -2.0, 2.1, .38, .85, sf, .05); o.box(.6, .3, -2.33, 2.1, .55, .24, sf, .07); for (const s of [-1, 1]) { o.box(.6 + s * 1.05, .02, -2.0, .22, .60, .88, sf, .06); o.box(.6 + s * .48, .38, -1.93, .92, .14, .68, S(0x8c4630, P.cloth, .9), .05); } k.solid(.6, -2.05, 2.4, .9, .7);
      o.box(.6, .36, -.7, 1.15, .045, .6, mats.wood, .012); for (const x of [.1, 1.1]) for (const z of [-.95, -.45]) o.box(x, 0, z, .05, .36, .05, mats.wood, .008); k.solid(.6, -.7, 1.15, .6, .4); o.at(.3, .405, -.65, .4, m => { m.cyl(0, 0, 0, .04, .09, S(0xc8541c, P.smooth, .3), 12); }); k.papers(.85, .41, -.7, 3, .2);
      o.box(2.55, 0, -2.2, .6, .62, .5, mats.wood, .012); k.solid(2.55, -2.2, .6, .5, .6); o.lathe(2.55, -2.2, [[.09, .62], [.10, .64], [.03, .68], [.025, .95]], mats.brass, 12); o.lathe(2.55, -2.2, [[.19, .93], [.12, 1.17]], S(0xffc98a, P.smooth, .9, { e: 1.5 }), 16, 0);
      /* kitchenette, east wall */
      o.box(2.95, 0, .9, .58, .88, 2.3, S(0x3c5650, P.wood, .5), .012); o.box(2.93, .88, .9, .64, .045, 2.36, S(0xb3ab96, P.terrazzo, .3), .01); k.solid(2.95, .9, .64, 2.4, .9); o.box(3.05, 1.45, .9, .36, .62, 2.2, S(0x3c5650, P.wood, .5), .012); for (let i = 0; i < 4; i++) o.box(2.86, 1.47, .1 + i * .54, .02, .56, .50, S(0x456159, P.wood, .5), .006); o.at(2.9, .925, .3, 0, m => { m.lathe(0, 0, [[.09, 0], [.10, .02], [.085, .15], [.03, .18]], mats.chrome, 14); m.pipe([[.08, .05, 0], [.15, .09, 0], [.15, .15, 0]], .01, mats.black, 6); }); for (let i = 0; i < 4; i++) o.cyl(2.86 + (i % 2) * .1, .925, 1.2 + i * .12, .035, .08, i % 2 ? S(0xe5b13a, P.smooth, .3) : mats.white, 10);
      k.locker(-1.9, -2.25, 0, 4, 0x6a4a34); k.locker(-.1, 2.25, PI, 4, 0x6a4a34); o.at(1.55, .0, 1.6, .5, m => { m.box(0, .44, 0, .42, .04, .42, mats.wood, .01); m.box(0, .5, -.2, .42, .4, .03, mats.wood, .01); for (const s of [-1, 1]) for (const t of [-1, 1]) m.box(s * .18, 0, t * .18, .035, .44, .035, mats.wood, .006); }); k.solid(1.55, 1.6, .45, .45, .5);
      o.box(-2.7, .75, 1.95, .8, .04, .6, mats.pale, .01); for (const x of [-3.05, -2.35]) o.box(x, 0, 1.95, .04, .75, .55, mats.dark, .008); k.solid(-2.7, 1.95, .8, .6, .8); o.box(-2.72, .79, 2.0, .42, .22, .2, S(0x33251a, P.wood, .5), .015); o.rect([-2.86, .84, 1.895], [.16, 0, 0], [0, .10, 0], [0, 0, -1], S(0xffc65a, P.smooth, .3, { e: 1.6 })); o.rod([-2.55, 1.0, 2.0], [-2.38, 1.55, 2.05], .004, .003, mats.chrome, 5);
      o.at(.55, .004, -.4, 0, m => m.box(0, 0, 0, 2.6, .012, 1.9, S(0x5a2f3a, P.cloth, .98), .004)); k.sign('p_jelly', 'N', .6, 1.25, .65, .91, .1, .03); k.sign('map', 'N', 1.8, 1.4, .8, .57, .1, .03); k.sign('p_ferry', 'E', -1.4, 1.2, .65, .91, .1, .03);
    }
  },
  tunnel: {
    name: 'Jellyfish tunnel', size: [5, 22], h: 3.4, wet: .4, refl: 1, caustic: 1, amb: [V(.020, .070, .105), V(.012, .030, .050)], fog: [.006, .038, .062, .035], grade: { exp: 1.3, lo: [.85, 1, 1.15], hi: [.95, 1.02, 1.05], bloom: 1.1 },
    key: { p: [0, 7.5, 0], t: [.2, 0, -.6], c: V(.2, .75, .95, 3.6), in: .5, out: .1, range: 16 }, lights: [{ x: -3.6, y: 1.8, z: 6, r: 5.5, c: V(.75, .35, .95, 1.8), sway: 1 }, { x: 3.7, y: 2, z: .5, r: 5.5, c: V(.25, .8, 1, 2), sway: 2 }, { x: -3.8, y: 1.6, z: -4.5, r: 5.5, c: V(.9, .4, .75, 1.8), sway: 3 }, { x: 3.4, y: 2, z: -8.5, r: 5, c: V(.25, .8, 1, 1.8), sway: 4 }, { x: 0, y: 2.6, z: 10, r: 4, c: V(.9, .85, .7, 1.1) }, { x: 0, y: 2.6, z: -10.3, r: 4, c: V(.4, 1, .7, .9) }],
    cams: [{ z: [-2.5, 3.2, 2.5, 11], p: [-1.45, 1.0, 10.75], t: [.35, 1.35, 2], f: 62 }, { z: [-2.5, -3.6, 2.5, 3.2], p: [.4, 2.5, 5.0], t: [-.3, .5, -1.2], f: 58 }, { z: [-2.5, -11, 2.5, -3.6], p: [-.3, 2.5, -1.45], t: [.2, .6, -8.4], f: 60 }],
    build(k) {
      const o = k.o, fl = S(0x2a3b42, P.slab, .25), rib = S(0x2b3b42, P.metal, .4, { m: .6 }), A = 1.75, HH = 3.05;
      k.grid(-1.9, -11, 3.8, 22, 0, fl, 1); o.box(0, .0, 0, 1.3, .03, 19.5, S(0x1b2529, P.deck, .5), .008); for (const s of [-1, 1]) { o.box(s * 1.72, 0, 0, .35, .42, 22, S(0x37505a, P.metal, .4, { m: .5 }), .02); o.rect([s * 1.54, .30, -11], [0, 0, 22], [0, .025, 0], [-s, 0, 0], S(0x58d8ea, P.smooth, .3, { e: 2.2 })); o.rod([s * 1.5, .92, -10.5], [s * 1.5, .92, 10.5], .022, .022, mats.chrome, 8); for (let i = 0; i < 12; i++) o.rod([s * 1.54, .42, -10.2 + i * 1.86], [s * 1.5, .92, -10.2 + i * 1.86], .014, .014, mats.chrome, 6); }
      for (const s of [-1, 1]) k.solid(s * 2.0, 0, 1.1, 22, .9);
      const arc = t => { const a = PI * t; return [-Math.cos(a) * A, .42 + Math.sin(a) * (HH - .42)]; };
      for (let i = 0; i <= 10; i++) { const z = -11 + i * 2.2; for (let q = 0; q < 14; q++) { const a = arc(q / 14), b = arc((q + 1) / 14); o.rod([a[0], a[1], z], [b[0], b[1], z], .07, .07, rib, 7, 0); } }
      for (let q = 0; q < 14; q++) { const a = arc(q / 14), b = arc((q + 1) / 14), n = [-(a[0] + b[0]) / 2, -((a[1] + b[1]) / 2 - .42), 0]; k.t.rect([a[0], a[1], -11], [b[0] - a[0], b[1] - a[1], 0], [0, 0, 22], n, S(0x3fb0cc, P.glass, .04, { a: .22 })); } o.rod([0, HH, -11], [0, HH, 11], .05, .05, rib, 8);
      /* the water outside: far walls, rockwork, kelp */
      const sea = S(0x062c40, P.wall, 1, { e: .30 }), rk = S(0x3b4a48, P.crust, .9); for (const s of [-1, 1]) { o.rect([s * 9, -2, -13], [0, 0, 26], [0, 12, 0], [-s, 0, 0], sea); for (let i = 0; i < 9; i++) { const z = -10 + i * 2.5; o.ball(s * (3.4 + (i * 7 % 5) * .5), -.4, z, .9 + (i % 3) * .35, rk, 10, 7, .9 + (i % 2) * .5); for (let j = 0; j < 3; j++) { const X = s * (3 + (i * 3 + j * 5) % 7 * .5), Z = z + j * .7, kp = S(0x2a4a2c, P.cloth, .8); o.pipe([[X, -.2, Z], [X + .15, 1.4, Z + .1], [X - .1, 2.8, Z], [X + .2, 4.4, Z + .15]], .03, kp, 5); for (let q = 0; q < 6; q++) o.at(X + (q % 2 ? .16 : -.16), .5 + q * .6, Z, q, m => m.ball(0, 0, 0, .2, kp, 7, 4, .16, .35), .3, q % 2 ? -.7 : .7); } } } k.grid(-9, -13, 18, 26, -.6, S(0x4a5a50, P.concrete, 1), 1); o.rect([-9, 9, -13], [18, 0, 0], [0, 0, 26], [0, -1, 0], S(0x2a9ab4, P.crust, 1, { e: .8 }));
      for (const z of [11, -11]) { const s = Math.sign(z), w = s > 0 ? 1.7 : 1.9, st = S(0x20343c, P.wall, .8), n = [0, 0, -s], h = s > 0 ? 2.6 : 2.15; o.rect([-2.2, 0, z], [2.2 - w / 2, 0, 0], [0, 3.6, 0], n, st); o.rect([w / 2, 0, z], [2.2 - w / 2, 0, 0], [0, 3.6, 0], n, st); o.rect([-w / 2, h, z], [w, 0, 0], [0, 3.6 - h, 0], n, st); }
      for (const side of 'NS') for (const d of k.doorsOn(side)) k.frame(side, d, side === 'N' ? (s, y) => [s, y, -11] : (s, y) => [s, y, 11], side === 'N' ? [0, 0, 1] : [0, 0, -1], [1, 0, 0]);
      k.stain(.2, -2, .8, 0x140606); k.stain(-.5, 5.5, .9, 0x0b2a2b); k.papers(.5, .032, -2.4, 4, .8);
    }
  },
  rotunda: {
    name: 'Great tank', size: [16, 16], h: 7, wet: .6, refl: 1, caustic: .8, amb: [V(.045, .105, .135), V(.026, .044, .055)], fog: [.008, .034, .046, .014], grade: { exp: 1.3, lo: [.85, 1, 1.12], hi: [1.02, 1, .98], bloom: 1 },
    key: { p: [0, 9, 0], t: [.3, 0, .2], c: V(.25, .85, 1, 5.5), in: .45, out: .02, range: 17 }, lights: [{ x: 0, y: 2.6, z: 3.6, r: 7, c: V(.18, .75, .9, 5) }, { x: 3.6, y: 2.6, z: 0, r: 7, c: V(.18, .75, .9, 5) }, { x: -3.6, y: 2.6, z: 0, r: 7, c: V(.18, .75, .9, 5) }, { x: 0, y: 2.6, z: -3.6, r: 7, c: V(.18, .75, .9, 5) }, { x: 0, y: 3.6, z: -7.2, r: 5, c: V(1, .6, .2, 2.4) }, { x: 7.2, y: 3, z: 0, r: 4.5, c: V(.9, 1, .85, 1.8) }, { x: -7.2, y: 2.9, z: -3.2, r: 4, c: V(1, .5, .15, 1.8), fl: .4 }, { x: 5, y: 1.6, z: -5, r: 3.4, c: V(.9, .45, .6, 1.6) }],
    cams: [{ z: [-8, 2.6, 8, 8], p: [6.0, 4.6, 7.8], t: [-2.2, .2, 3.9], f: 60 }, { z: [2.6, -3.4, 8, 2.6], p: [4.0, 4.6, 7.2], t: [6.0, .5, -1.4], f: 56 }, { z: [-8, -3.4, -2.6, 2.6], p: [-4.6, 4.4, 6.9], t: [-5.9, .5, -1.6], f: 56 }, { z: [-8, -8, 8, -3.4], p: [-5.4, 3.7, -2.1], t: [1.5, .5, -6.5], f: 64 }],
    build(k) {
      const o = k.o; k.shell({ floor: S(0x3d5358, P.slab, .26), wall: S(0x1f3d46, P.wall, .8), wains: { h: 1.3, st: S(0x21535c, P.tile, .25), rail: mats.brass }, crown: mats.dark }); k.grid(-8, -8, 16, 16, 7, S(0x142228, P.metal, .7), -1);
      /* tank */
      const R = 2.75, seg = 28; o.lathe(0, 0, [[3.15, 0], [3.15, .45], [3.0, .55], [2.8, .60]], S(0x26454d, P.tile, .25), 32, 0); o.lathe(0, 0, [[2.8, 5.6], [3.1, 5.7], [3.1, 6.2], [2.9, 7]], mats.dark, 32, 0); k.solid(0, 0, 5.4, 5.4, 6); k.round = [0, 0, 3.2];
      for (let i = 0; i < seg; i++) { const a = i / seg * TAU, b = (i + 1) / seg * TAU, p = [Math.cos(a) * R, Math.sin(a) * R], q = [Math.cos(b) * R, Math.sin(b) * R]; k.t.rect([p[0], .6, p[1]], [q[0] - p[0], 0, q[1] - p[1]], [0, 5, 0], [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)], S(0x4fd0e6, P.glass, .04, { a: .26 })); if (i % 7 === 0) o.box(p[0] * 1.01, .55, p[1] * 1.01, .12, 5.1, .12, mats.dark, .02); }
      o.lathe(0, 0, [[2.7, .58], [.02, .62]], S(0xb8a477, P.concrete, 1), 24, 0); const rk = S(0x5a6a64, P.crust, .9), cc = [0xe2553f, 0xe0903a, 0xc9486a, 0x57b8a0], rg = mulberry(3); for (let i = 0; i < 9; i++) o.ball((rg() - .5) * 2.2, .7 + (i < 3 ? .6 : 0), (rg() - .5) * 2.2, .5 + rg() * .5, rk, 10, 7, 1.1); for (let i = 0; i < 26; i++) { const a = rg() * TAU, r = rg() * 1.9, y = .8 + rg() * 1.3, c = S(cc[i % 4], P.crust, .7, { e: .7 }); for (let j = 0; j < 4; j++) { const d = [(rg() - .5), 1.1, (rg() - .5)]; o.rod([Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(a) * r + d[0] * .4, y + d[1] * .4, Math.sin(a) * r + d[2] * .4], .045, .02, c, 6); } } k.cone(0, 6.6, 0, 1.2, 2.3, 6, 0x7fe9ff, .5); for (const [r0, e] of [[2.6, .22], [1.7, .16]]) k.cone(0, 5.6, 0, r0, r0, 6.4, 0x2fc4e6, e);
      o.lathe(0, 0, [[2.72, 5.55], [.02, 5.55]], S(0x9ff2ff, P.crust, 1, { e: 1.2 }), 24, 0);
      /* columns, benches, rail */
      for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU, x = Math.cos(a) * 7.1, z = Math.sin(a) * 7.1; o.cyl(x, 0, z, .24, 7, S(0x2a4a52, P.concrete, .6), 14); o.lathe(x, z, [[.34, 0], [.34, .3], [.25, .42]], mats.dark, 14, 0); k.solid(x, z, .5, .5, 6); }
      for (const a of [.785, 2.356, 3.927, 5.498]) { if (a > 5) continue; k.bench(Math.cos(a) * 5.4, Math.sin(a) * 5.4, a > 3 ? 0 : a < 1.5 ? PI : PI, 1.9); }
      /* touch tank */
      o.box(5, 0, -5, 2.0, .75, 1.3, S(0x21535c, P.tile, .25), .03); o.box(5, .75, -5, 2.1, .06, 1.4, mats.brass, .012); o.rect([4.05, .80, -5.6], [1.9, 0, 0], [0, 0, 1.2], [0, 1, 0], S(0x0d5a66, P.smooth, .06, { e: .25 })); for (let i = 0; i < 9; i++) growCoral(o, rg, 1, cc[i % 3], [{ b: 0, p: [4.3 + i * .18, .80, -5.3 + (i % 3) * .3], n: [0, 1, 0], l: .06 }]); k.solid(5, -5, 2.1, 1.4, .8); o.at(5, .82, -4.28, 0, m => { m.box(0, 0, 0, 1.5, .02, .2, mats.dark, .004); m.rect([-.72, .022, .09], [1.44, 0, 0], [0, .02, -.18], [0, 1, .1], S(0xffffff, P.atlas, .5, { e: .5 }), AT.touch); }, 0);
      /* tide gate console */
      o.box(2.9, 0, -7.35, 1.3, .9, .6, S(0x6a7276, P.metal, .5, { m: .4 }), .02); o.at(2.9, .9, -7.35, 0, m => { m.box(0, 0, -.1, 1.3, .5, .3, S(0x6a7276, P.metal, .5, { m: .4 }), .02); m.rect([-.5, .07, .055], [.62, 0, 0], [0, .36, 0], [0, 0, 1], S(0xffffff, P.atlas, .3, { e: 1.6 }), AT.tide); m.rod([.38, .0, .16], [.38, .20, .26], .016, .016, mats.chrome, 7); m.ball(.38, .22, .27, .035, S(0xc02c1e, P.smooth, .3), 9, 7); }); k.solid(2.9, -7.4, 1.4, .7, 1.4); k.sign('gate', 'N', 0, 3.7, 1.3, .29, .6);
      for (const x of [-1.75, 1.75]) { o.lathe(x, -7.75, [[.09, 3.5], [.09, 3.6], [.05, 3.72]], LAMP(0xffa030, 3), 10); }
      k.suitcase(-6, 0, 5.2, .4, 0x7a3a2a); k.suitcase(6.3, 0, 3.6, 1.2, 0x3b4a6a, .5, .36, .2, 1); k.papers(2.5, 0, 5, 7, 2); k.stain(4.6, 3.2, 1.2, 0x140606); k.stain(-4.8, -5.2, 1.5); k.stain(1, -5.4, 1.1, 0x140606); k.plant(-6.9, 1.2); k.plant(7.1, 3); k.sign('p_jelly', 'S', 4.2, 1.6, .9, 1.26, .15, .04); k.sign('p_ferry', 'S', -4.2, 1.6, .9, 1.26, .15, .04); k.sign('p_jelly', 'E', -4.4, 1.6, .9, 1.26, .15, .04);
    }
  },
  lab: {
    name: 'Veterinary lab', size: [8, 6], h: 2.9, wet: .2, refl: 1, amb: [V(.055, .070, .068), V(.034, .040, .038)], fog: [.018, .026, .025, .016], grade: { exp: 1.15, lo: [.92, 1.04, 1.04] },
    key: { p: [.3, 2.8, 0], t: [.3, 0, -.05], c: V(.88, 1, .96, 3.6), in: .5, out: .05, range: 8 }, lights: [{ x: -2, y: 2.5, z: .2, r: 5, c: V(.88, 1, .96, 1.3) }, { x: 2.4, y: 2.5, z: .2, r: 5, c: V(.88, 1, .96, 1.3), fl: .8 }, { x: 3.4, y: 1.3, z: -1.4, r: 3, c: V(.3, .9, 1, 1.5) }, { x: -.6, y: 1.4, z: -2.6, r: 2.6, c: V(1, .4, .5, 1.1) }],
    cams: [{ z: [-4, -3, 4, 3], p: [-3.75, 2.7, 2.85], t: [.75, .4, -.75], f: 60 }],
    build(k) {
      k.shell({ floor: S(0x9aa7a2, P.tile, .22), ceil: S(0x9aa19a, P.slab, .9), wall: S(0xaebab2, P.wall, .75), wains: { h: 1.5, st: S(0x9fb8b2, P.tile, .22), rail: mats.chrome } }); const o = k.o, cab = S(0x8fa09c, P.metal, .4, { m: .3 });
      o.box(-.7, 0, -2.65, 5.0, .85, .62, cab, .012); o.box(-.7, .85, -2.63, 5.06, .045, .68, S(0x2b3335, P.smooth, .2), .010); for (let i = 0; i < 8; i++) { o.box(-2.9 + i * .625, .08, -2.335, .58, .70, .015, S(0xa2b2ad, P.metal, .4, { m: .3 }), .006); o.box(-2.9 + i * .625, .66, -2.32, .16, .02, .02, mats.chrome, .004); } k.solid(-.7, -2.65, 5.06, .7, .9);
      for (let i = 0; i < 5; i++) { const x = -1.6 + i * .34; o.lathe(x, -2.72, [[.10, .895], [.10, 1.22]], S([0xe2553f, 0xc9486a, 0xe0903a][i % 3], P.crust, .5, { e: .7 }), 12, 0); k.t.cyl(x, .895, -2.72, .13, .40, S(0x9fd0d6, P.glass, .05, { a: .3 }), 14); o.cyl(x, 1.295, -2.72, .135, .035, mats.dark, 14); }
      /* centrifuge */ o.at(-2.6, .895, -2.62, 0, m => { m.box(0, 0, 0, .52, .30, .44, mats.white, .03); m.cyl(0, .30, 0, .19, .05, S(0x3c4a4a, P.smooth, .2), 18); m.rect([-.18, .08, .222], [.22, 0, 0], [0, .10, 0], [0, 0, 1], S(0x7effd2, P.smooth, .3, { e: 1.5 })); m.box(.12, .09, .225, .07, .07, .02, S(0xc8541c, P.smooth), .01); });
      k.crt(1.25, .895, -2.66, -.25, 'tide', 1.6); o.at(.65, .895, -2.6, .3, m => { m.box(0, 0, 0, .18, .03, .24, mats.dark, .006); m.rod([0, .03, -.07], [0, .30, -.07], .022, .022, mats.white, 8); m.rod([0, .34, -.05], [0, .14, .05], .024, .018, mats.white, 8); });
      /* exam table, fridge, tall specimen tank */
      o.box(.9, .78, .35, 2.1, .06, .85, mats.chrome, .02); o.box(.9, 0, .35, .30, .78, .30, cab, .02); o.box(.9, 0, .35, .8, .05, .6, cab, .02); k.solid(.9, .35, 2.1, .85, .8); o.loft([[-.95, .02], [-.7, .16], [-.1, .24], [.5, .20], [.85, .07], [1.0, .02]].map(([z, r]) => ({ p: [.9 + z, .84 + r * .6, .35], r: [r * .62, r], u: [0, 1, 0], v: [0, 0, 1], st: S(0x4c5e66, P.skin, .25) })), 14, 3); growCoral(o, mulberry(4), 7, 0xe2553f, [{ b: 0, p: [.9, 1.10, .35], n: [0, 1, 0], l: .07 }, { b: 0, p: [1.3, 1.05, .38], n: [.2, 1, .2], l: .06 }]);
      o.box(3.55, 0, 1.7, .75, 1.85, .8, mats.white, .03); o.box(3.165, .1, 1.7, .025, 1.68, .72, S(0xc6cec8, P.smooth, .35), .015); o.box(3.14, .8, 1.42, .03, .4, .03, mats.chrome, .006); k.solid(3.55, 1.7, .8, .82, 1.9);
      o.box(3.45, 0, -1.4, .95, .55, 1.6, mats.dark, .02); o.box(3.45, 2.15, -1.4, .95, .15, 1.6, mats.dark, .02); o.box(3.5, .55, -1.4, .7, 1.6, 1.4, S(0x0f5a6c, P.smooth, .3, { e: .55 }), .02); k.t.box(3.45, .55, -1.4, .9, 1.6, 1.55, S(0x9fd0d6, P.glass, .05, { a: .3 }), .01); k.solid(3.45, -1.4, 1, 1.65, 2.2);
      for (const x of [-2, 2.4]) k.tube(x, 2.86, .2, 1.5, 'x', 3.6, 0xe2fff4); o.box(-1.6, 1.3, 2.95, 1.6, .7, .04, mats.pale, .008); k.locker(1.5, 2.72, PI, 3, 0x7a8a86); k.desk(-1.6, 2.5, 1.7, .75, PI); k.papers(-1.6, .75, 2.5, 7, .6); k.chair(-1.4, 1.75, .3, 0x2c4a50); k.stain(-.6, .2, .9, 0x140606); k.stain(2, -1.6, .8);
    }
  },
  pump: {
    name: 'Pump room', size: [14, 10], h: 5, wet: .5, refl: 1, water: 1, amb: [V(.028, .032, .036), V(.016, .018, .020)], fog: [.012, .013, .013, .030], grade: { exp: 1.3, hi: [1.08, 1, .88] },
    key: { p: [-2.6, 4.7, 2.2], t: [-.4, 0, -.6], c: V(1, .66, .30, 6.5), in: .72, out: .3, range: 12 }, lights: [{ x: 5.4, y: 3.2, z: 3, r: 6, c: V(1, .62, .26, 2.8) }, { x: -5.8, y: 2.6, z: -2, r: 5, c: V(1, .3, .12, 2.2), pulse: .5 }, { x: 5.9, y: 2.6, z: -3, r: 5, c: V(1, .3, .12, 2.2), pulse: .5 }, { x: 0, y: 3.8, z: -3.6, r: 6.5, c: V(.35, .75, .85, 2.2) }, { x: -2.6, y: 3.8, z: 2.2, r: 5, c: V(1, .66, .3, 1) }],
    cams: [{ z: [.4, -5, 7, 5], p: [6.6, 4.3, 4.9], t: [1.7, .3, -1.6], f: 58 }, { z: [-7, -5, .4, 5], p: [-6.5, 4.2, 4.8], t: [-2.0, .3, -1.7], f: 58 }],
    build(k) {
      k.shell({ floor: S(0x4f544f, P.concrete, .6), wall: S(0x5a625e, P.concrete, .85), wains: { h: 1.2, st: S(0x3b4c4c, P.concrete, .7), rail: mats.rust } }); k.grid(-7, -5, 14, 10, 5, S(0x20262a, P.metal, .8), -1); const o = k.o, body = S(0x2f5f58, P.metal, .45, { m: .3 }), pipe = S(0x7a4a2a, P.metal, .6, { m: .3 }), gr = S(0x86572a, P.metal, .6);
      for (const x of [-3.2, 0, 3.2]) { o.box(x, 0, -.4, 1.5, .28, 2.3, S(0x6b6a60, P.concrete, .8), .03); o.rod([x, .85, -1.3], [x, .85, .35], .52, .52, body, 20); o.rod([x, .85, .35], [x, .85, .50], .58, .58, mats.dark, 20); o.rod([x, .85, -1.45], [x, .85, -1.3], .58, .58, mats.dark, 20); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; o.ball(x + Math.cos(a) * .49, .85 + Math.sin(a) * .49, .51, .028, mats.chrome, 6, 5); } o.rod([x, 1.3, -.5], [x, 4.2, -.5], .16, .16, pipe, 14); for (const y of [1.6, 3]) o.cyl(x, y, -.5, .22, .08, mats.dark, 14); o.box(x + .45, 1.2, .0, .22, .28, .16, mats.dark, .02); k.solid(x, -.4, 1.5, 2.3, 1.4); }
      o.rod([-7, 4.2, -.5], [7, 4.2, -.5], .24, .24, pipe, 16); o.rod([-7, 3.6, -4.6], [7, 3.6, -4.6], .17, .17, mats.rust, 14); o.pipe([[-6.6, 0, -4.6], [-6.6, 3.0, -4.6], [-6.6, 3.0, 4.6]], .10, pipe, 10); o.pipe([[1.6, 4.9, -4.4], [1.6, 2.1, -4.4], [1.6, 2.1, -3.0]], .13, S(0xb23a22, P.metal, .5), 12); o.cyl(1.6, 2.02, -3.0, .19, .18, mats.dark, 14); k.steam = [1.6, 2.1, -2.9];
      for (const [x, z] of [[-6.75, -2], [6.75, -3]]) { const s = Math.sign(x); o.rod([x, .4, z], [x, 3.6, z], .13, .13, pipe, 12); o.box(x - s * .10, 1.02, z, .28, .28, .34, mats.dark, .03); o.rod([x, 1.16, z], [x - s * .36, 1.16, z], .03, .03, mats.chrome, 8); }
      k.drum(-5.9, 4.2); k.drum(-5.2, 4.4, 0x8a5a2a); k.drum(-5.7, 3.5, 0x4a5a3a); k.crate(-2.4, 4.3, .9, .8); k.crate(4.2, -4.3, .9, .8, .3); k.crate(-3.6, 4.35, .7, .6, .4); o.box(0, 0, 4.75, 2.4, 1.9, .42, S(0x6a7276, P.metal, .5, { m: .4 }), .02); for (let i = 0; i < 4; i++) { o.rect([-.95 + i * .5 + .36, 1.2, 4.53], [-.36, 0, 0], [0, .36, 0], [0, 0, -1], S(0xffffff, P.atlas, .3, { e: 1.2 }), AT.tide); for (let j = 0; j < 3; j++) o.ball(-.9 + i * .5 + j * .12, 1.0, 4.53, .022, LAMP(j ? 0xff5a30 : 0x7effa0, 2), 6, 5); } k.solid(0, 4.75, 2.4, .5, 1.9);
      for (const [x, z] of [[-2.6, 2.2], [5.4, 3]]) { o.lathe(x, z, [[.04, 5], [.05, 4.5], [.26, 4.36], [.27, 4.34]], mats.dark, 14, 1); o.ball(x, 4.38, z, .08, LAMP(0xffc27a, 7), 8, 6); k.cone(x, 4.34, z, .24, 2.1, 4.2, 0xffb26a, .15); } for (const [x, z] of [[-6.9, -1.2], [6.9, -2.2]]) o.ball(x, 2.6, z, .08, LAMP(0xff3a20, 3), 8, 6); k.sign('hazard', 'N', 0, 1.3, 9, .2, .08, .02); k.sign('pump', 'N', -3.4, 2.1, 1.4, .3, .25);
    }
  },
  pier: {
    name: 'Pier 1', size: [8, 34], h: 8, wet: .85, refl: 1, storm: 2, out: 1, amb: [V(.030, .045, .065), V(.014, .020, .028)], fog: [.014, .024, .034, .024], grade: { exp: 1.35, lo: [.85, 1, 1.15], hi: [1.08, 1, .92] },
    key: { p: [16, 14, -22], t: [0, 0, -4], c: V(.45, .7, .95, 4), in: .9, out: .72, range: 50 }, lights: [{ x: -3.3, y: 3.3, z: 12, r: 7, c: V(1, .62, .26, 9) }, { x: 3.3, y: 3.3, z: 5, r: 7, c: V(1, .62, .26, 9), fl: .5 }, { x: -3.3, y: 3.3, z: -2, r: 7, c: V(1, .62, .26, 9) }, { x: 3.3, y: 3.3, z: -9, r: 7, c: V(1, .62, .26, 9) }, { x: -3.3, y: 3.3, z: -15, r: 7, c: V(1, .62, .26, 9) }],
    cams: [{ z: [-4, 8, 4, 17], p: [3.7, 3.7, 17.6], t: [-.5, .5, 8.8], f: 58 }, { z: [-4, .5, 4, 8], p: [-3.9, 1.7, 10.9], t: [.7, 1.1, 1.5], f: 58 }, { z: [-4, -7, 4, .5], p: [3.9, 3.9, 3.2], t: [-.6, .3, -5.4], f: 58 }, { z: [-4, -17, 4, -7], p: [-3.8, 3.7, -3.6], t: [.7, .5, -12.6], f: 58 }],
    build(k) {
      const o = k.o, dk = S(0x5b5248, P.deck, .55), wd = S(0x4a4034, P.wood, .7); k.grid(-4, -17, 8, 34, 0, dk, 1); for (const s of [-1, 1]) { o.box(s * 4.0, -.35, 0, .3, .38, 34, wd, .03); for (let i = 0; i < 12; i++) { const z = 16 - i * 2.9; o.rod([s * 4.05, -4, z], [s * 4.05, .55 + (i % 2) * .35, z], .19, .17, wd, 12); o.cyl(s * 4.05, .52 + (i % 2) * .35, z, .20, .06, mats.dark, 12); } for (const y of [.55, 1.0]) o.rod([s * 3.75, y, 17], [s * 3.75, y, -13.4], .024, .024, mats.steel, 7); for (let i = 0; i < 16; i++) o.rod([s * 3.75, 0, 16.5 - i * 2], [s * 3.75, 1.0, 16.5 - i * 2], .026, .026, mats.steel, 7); k.solid(s * 3.95, 1.5, .5, 31, 0); }
      o.box(0, -.35, -17, 8.2, .38, .3, wd, .03);
      /* seaward face of the terminal */
      const wl = S(0x4b5a5c, P.concrete, .85); for (const [x, w] of [[-7.6, 12.8], [7.6, 12.8]]) o.rect([x - w / 2, -1, 17], [w, 0, 0], [0, 7, 0], [0, 0, -1], wl); o.rect([-1.2, 3, 17], [2.4, 0, 0], [0, 3, 0], [0, 0, -1], wl); for (const d of k.doorsOn('S')) k.frame('S', d, (s, y) => [s, y, 17], [0, 0, -1], [1, 0, 0]); k.sign('gate', 'S', 0, 3.4, 1.4, .31, .8);
      for (const [x, z] of [[-3.3, 12], [3.3, 5], [-3.3, -2], [3.3, -9], [-3.3, -15]]) { o.cyl(x, 0, z, .11, .25, mats.dark, 12); o.rod([x, 0, z], [x, 3.5, z], .05, .04, mats.dark, 9); o.rod([x, 3.5, z], [x * .86, 3.62, z], .03, .03, mats.dark, 7); o.lathe(x * .84, z, [[.20, 3.46], [.05, 3.62]], mats.dark, 12, 2); o.ball(x * .84, 3.44, z, .09, LAMP(0xffc27a, 8), 9, 7); k.cone(x * .84, 3.45, z, .16, 1.7, 3.4, 0xffb26a, .22); k.solid(x, z, .22, .22, 3); }
      k.crate(-2.7, 7.6, 1, .9, .1); k.crate(-2.6, 6.5, .8, .7, .4); k.crate(-2.7, 7.6, .7, .6, .5, .9); k.crate(2.7, -1.2, 1, .9, -.15); k.crate(1.9, -.7, .7, .6, .3); k.crate(-2.8, -6.2, .9, .8, .2); k.drum(2.9, 9.9); k.drum(2.4, 10.4, 0x8a5a2a); k.drum(3.0, 10.7, 0x4a5a3a);
      const rp = S(0xa08a5c, P.cloth, .95); for (const [x, z] of [[2.7, 14], [-2.8, 1.8], [2.8, -5.6]]) for (let i = 0; i < 4; i++) { const pts = []; for (let q = 0; q <= 14; q++) { const a = q / 14 * TAU, r = .34 - i * .02; pts.push([x + Math.cos(a) * r, .04 + i * .06, z + Math.sin(a) * r]); } o.pipe(pts, .032, rp, 6); }
      for (const [x, z] of [[-3.1, -11.5], [3.1, -14.5], [-3.1, 4.4]]) { o.lathe(x, z, [[.20, 0], [.20, .04], [.12, .08], [.11, .36], [.19, .42], [.19, .48], [.08, .54]], mats.dark, 14); k.solid(x, z, .36, .36, .5); }
      /* beacon mast */
      o.box(0, 0, -13, .9, .12, .9, S(0xc9931f, P.metal, .5), .02); o.rod([0, .1, -13], [0, 1.15, -13], .07, .06, mats.steel, 10); o.box(0, 1.1, -13, .34, .30, .26, S(0xc8541c, P.metal, .4), .03); o.rod([0, 1.38, -13], [0, 1.78, -13], .045, .05, mats.dark, 10); k.solid(0, -13, .8, .8, 1.2);
      /* sea and far light */
      o.rect([-90, -1.5, -110], [180, 0, 0], [0, 0, 1], [0, 1, 0], S(0x0a1c24, P.smooth, .4)); const sea = S(0x0a2630, P.sea, .12), n = 46; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = -46 + i * 2, z = -72 + j * 2, q = [[x, z], [x + 2, z], [x + 2, z + 2], [x, z + 2]].map(p => o.vert([p[0], -1.75, p[1]], [0, 1, 0], sea)); o.quad(...q); }
      k.stain(.4, 10, 1.3, 0x140606); k.stain(-1, -3.6, 1.2, 0x0b2a2b);
    }
  }
};

/* door leaves are separate so they can move */
function buildLeaf(style, w, h) {
  const b = new MB(), hw = w / 2;
  if (style === 'wood') { b.box(hw, 0, 0, w, h, .045, S(0x5b3a22, P.wood, .5), .008); for (const y of [.18, 1.12]) b.box(hw, y, .022, w - .3, .78, .02, S(0x6a4529, P.wood, .5), .01); b.ball(w - .10, 1.0, .06, .034, mats.brass, 9, 7); b.ball(w - .10, 1.0, -.06, .034, mats.brass, 9, 7); }
  else if (style === 'steel') { b.box(hw, 0, 0, w, h, .055, S(0x62706f, P.metal, .45, { m: .4 }), .008); b.box(hw, .06, .03, w - .06, .26, .008, mats.chrome, .003); b.box(hw, 1.42, .03, .34, .40, .012, mats.dark, .006); b.box(hw, 1.45, .037, .28, .34, .008, S(0x7fa7a8, P.smooth, .1, { e: .15 }), .003); for (const s of [-1, 1]) { b.rod([w - .22, 1.0, s * .055], [w - .06, 1.0, s * .055], .012, .012, mats.chrome, 7); } }
  else if (style === 'glass') { for (const s of [0, 1]) { const x = s * hw + hw / 2; for (const dx of [-1, 1]) b.box(x + dx * (hw / 2 - .035), 0, 0, .07, h, .05, mats.dark, .008); for (const y of [0, h - .1]) b.box(x, y, 0, hw, .1, .05, mats.dark, .008); b.box(x, .1, 0, hw - .14, h - .2, .012, S(0x2a6470, P.smooth, .08, { e: .12 }), .002); b.rod([hw + (s ? .07 : -.07), .85, .05], [hw + (s ? .07 : -.07), 1.35, .05], .014, .014, mats.chrome, 7); } }
  else if (style === 'gate') { b.box(hw, 0, 0, w, h, .14, S(0x8a6a24, P.metal, .5, { m: .3 }), .015); for (let i = 0; i < 4; i++) b.box(hw, .25 + i * .75, .08, w - .1, .10, .05, mats.dark, .01); b.rect([.05, .45, .085], [w - .1, 0, 0], [0, .24, 0], [0, 0, 1], S(0xffffff, P.atlas, .6), AT.hazard); b.rect([w - .05, .45, -.085], [-(w - .1), 0, 0], [0, .24, 0], [0, 0, -1], S(0xffffff, P.atlas, .6), AT.hazard); }
  else { const n = Math.round(h / .13); for (let i = 0; i < n; i++) b.box(hw, i * h / n, 0, w, h / n - .012, .04, S(0x6e7b7c, P.metal, .45, { m: .5 }), .012); }
  return b;
}
