/* ---------- two: Alder Street Baths ---------- */
LINKS.push(
  { id: 'w_change', a: 'w_foyer', ap: [-6, -.6], b: 'w_change', bp: [5, 1.4], style: 'wood', sa: 'b_change', hp: 150 },
  { id: 'w_pool', a: 'w_foyer', ap: [1.4, -4], b: 'w_pool', bp: [-2, 7.5], style: 'double', w: 1.9, sa: 'b_pool', sb: 'exit', lock: 'poolbar' },
  { id: 'w_gall', a: 'w_foyer', ap: [6, -1.6], b: 'w_gall', bp: [-6, 1], style: 'stair', w: 1.5, sa: 'b_gall' },
  { id: 'w_show', a: 'w_change', ap: [-1, -3.5], b: 'w_show', bp: [-2, 3], style: 'arch', w: 1.3, sa: 'b_show' },
  { id: 'w_show2', a: 'w_show', ap: [4, -.4], b: 'w_pool', bp: [-11, 3.4], style: 'wood', sa: 'b_pool', hp: 150 },
  { id: 'w_turk', a: 'w_pool', ap: [11, 1.6], b: 'w_turk', bp: [-4.5, 0], style: 'double', w: 1.7, sa: 'b_turk', sb: 'exit' },
  { id: 'w_boil', a: 'w_pool', ap: [4.6, -7.5], b: 'w_boil', bp: [-3.4, 4], style: 'down', w: 1.4, sa: 'b_boil' },
  { id: 'w_laun', a: 'w_boil', ap: [5.5, 1.2], b: 'w_laun', bp: [-4.5, .8], style: 'steel', sa: 'b_laun' },
  { id: 'w_yard', a: 'w_laun', ap: [1.6, -3], b: 'w_yard', bp: [-6, 5.5], style: 'steel', w: 1.4, sa: 'b_yard', lock: 'waxseal' }
);
const BT = { cream: S(0xa09a78, P.tile, .22), green: S(0x3a5244, P.tile, .22), floor: S(0x7d7a66, P.tile, .28), wall: S(0x8a8262, P.wall, .9), ceil: S(0x6c674f, P.wall, .95), iron: S(0x34443a, P.metal, .5, { m: .35 }), brick: S(0x574438, P.brick, .9), conc: S(0x55524a, P.concrete, .85) };
const GB = { lo: [.98, 1.02, .86], hi: [1.06, 1.02, .84], sat: .74 };
const POOL = { x0: -8.4, x1: 7.4, z: 3.1 };
Object.assign(ROOMS, {
  w_foyer: {
    scn: 'water', name: 'Baths foyer', size: [12, 8], h: 4, wet: .3, refl: 1, amb: [V(.042, .040, .030), V(.020, .017, .012)], fog: [.018, .017, .012, .022], grade: { exp: 1.18, ...GB },
    key: { p: [-1, 3.9, .4], t: [-1, 0, .3], c: LC.bulb(6), in: .78, out: .35, range: 8 }, lights: [{ x: -1, y: 2.8, z: .4, r: 6, c: LC.bulb(1.5) }, { x: 3.6, y: 1.35, z: 2.6, r: 3.4, c: LC.fire(1.6), pulse: 3 }, { x: 5.6, y: 2.4, z: -1.6, r: 3.6, c: LC.bulb(1.3) }, { x: -5.6, y: 2.4, z: -.6, r: 3.4, c: LC.bulb(.9), fl: .7 }, { x: -1.4, y: 1.8, z: 3.8, r: 4, c: LC.moon(1.0) }],
    cams: [{ z: [-6, -4, .6, 4], p: [2.6, 3.6, 3.6], t: [-3.0, .6, -.8], f: 58, r: 4 }, { z: [.6, -4, 6, 4], p: [-1.6, .5, 1.6], t: [4.4, 1.4, -1.6], f: 60, r: -4 }],
    build(k) {
      const o = k.o; k.shell({ floor: BT.floor, ceil: BT.ceil, wall: BT.wall, wains: { h: 1.7, st: BT.green, rail: S(0x9a8a5a, P.tile, .3) }, crown: S(0x8a8262, P.wall, .8) }); k.pend(-1, .4, 2.9, 4, 7);
      /* front doors, bolted and blocked with benches */
      o.box(-1.4, 0, 3.95, 2.8, 2.7, .12, mats.wood, .02); for (const x of [-2.1, -.7]) { o.box(x, .15, 3.87, 1.2, 1.0, .05, S(0x4a2d1a, P.wood, .45), .01); o.box(x, 1.3, 3.87, 1.2, 1.2, .03, S(0x2a3440, P.smooth, .15, { e: .3 }), .004); } o.box(-1.4, 1.05, 3.78, 2.9, .16, .08, S(0x6a5030, P.wood, .6), .01); k.tableq(-1.9, 3.3, 2.0, .7, .1, 0x4a3420); o.at(-.6, .75, 3.35, .3, m => m.box(0, 0, 0, 1.6, .5, .5, S(0x5b3a22, P.wood, .5), .02)); k.stool(.6, 3.4, 2.2, 1);
      /* pay desk with a brass grille */
      k.counter(3.6, 2.4, 2.6, .9, PI, 0x3a4a3a, 0x4a3420); for (let i = 0; i < 10; i++) o.rod([2.4 + i * .27, 1.05, 2.0], [2.4 + i * .27, 2.1, 2.0], .009, .009, mats.brass, 5); o.box(3.6, 2.1, 2.0, 2.7, .1, .08, mats.brass, .01); k.solid(3.6, 2.0, 2.7, .4, 2.2); k.sign('b_adm', 'S', 3.6, 2.6, 2.6, .27, .08); k.candle(3.2, 1.05, 2.3, .13); k.candle(3.35, 1.05, 2.5, .07); k.candle(4.3, 1.05, 2.4, .10); k.papers(3.8, 1.056, 2.4, 5, .5);
      /* shelter gear */
      k.cot(-4.6, 2.6, .2, 0x5a5a48); k.cot(-4.9, -2.9, PI / 2, 0x4a5058, 1); k.tableq(4.4, -3.2, 1.8, .7, 0, 0x5a4a38); o.cyl(4.0, .74, -3.2, .16, .36, mats.steel, 18); for (let i = 0; i < 5; i++) o.cyl(4.4 + i * .13, .74, -3.2 + (i % 2) * .12, .035, .09, mats.white, 10); k.crate(5.3, 3.4, .6, .5, .2); k.sofa(-1.4, -3.55, 0, 2.0, 0x3a4a3a);
      k.sign('p_swim', 'N', -3.6, 1.8, .85, 1.25, .06, .04); k.sign('p_health', 'N', 3.6, 1.85, .7, 1.02, .05, .02); k.sign('map', 'W', 2.0, 1.85, 1.1, .8, .05, .03); k.sign('clock', 'N', 0, 3.1, .45, .45, .12, .05); k.radiator('W', -2.6, 1.0); k.papers(.4, .012, .8, 7, 3); k.stain(-2.4, .9, 1.0, 0x1a0806); k.wax(2.2, -.6, .35, 6); k.drips('E', .8, 1.9, .9, 7);
    }
  },
  w_change: {
    scn: 'water', name: 'Changing rooms', size: [10, 7], h: 3, wet: .3, refl: 1, amb: [V(.036, .036, .028), V(.018, .017, .012)], fog: [.015, .015, .011, .025], grade: { exp: 1.2, ...GB },
    key: { p: [1.6, 2.9, 0], t: [1.6, 0, 0], c: LC.tube(3.4), in: .7, out: .2, range: 6 }, lights: [{ x: 1.6, y: 2.5, z: 0, r: 6, c: LC.tube(1.3), fl: .6 }, { x: -3.6, y: 2.2, z: -.4, r: 4.4, c: LC.bulb(1.1) }, { x: -2.8, y: .6, z: 2.6, r: 2.6, c: LC.fire(1.4), pulse: 3 }],
    cams: [{ z: [-5, -3.5, 0, 3.5], p: [.6, 2.7, 3.2], t: [-3.0, .6, -.8], f: 62, r: -5 }, { z: [0, -3.5, 5, 3.5], p: [-1.4, 1.1, -3.2], t: [3.6, 1.0, 1.0], f: 62, r: 4 }],
    build(k) {
      const o = k.o; k.shell({ floor: BT.floor, ceil: BT.ceil, wall: BT.wall, wains: { h: 1.9, st: BT.cream, rail: BT.green } }); k.tube(1.6, 2.94, 0, 1.6, 'x', 3.2, 0xe6eec4); k.bulb(-3.6, -.4, 2.4, 3, 5);
      k.lockers(1.6, -3.22, 0, 6); k.lockers(4.72, -1.7, -PI / 2, 5); k.lockers(1.2, .2, 0, 5); k.lockers(1.2, .68, PI, 5); k.lockers(-4.72, -1.4, PI / 2, 6); for (const [x, z, r] of [[1.4, -1.6, 0], [2.9, 2.3, 0], [-2.8, .4, PI / 2]]) k.bench(x, z, r, 2.0);
      k.cot(-1.2, 2.6, PI / 2, 0x4a4a3c, 1); k.cot(-3.6, 2.7, PI / 2, 0x5a4a3a); k.candle(-2.6, 0, 2.5, .14); k.candle(-2.5, 0, 2.65, .08); k.candle(-2.72, 0, 2.68, .05); k.papers(-1.6, .012, .9, 5, 2); k.stain(-.6, -1.2, .9, 0x1a0806); k.body(-2.2, -2.2, 1.2, 0x4a5a44); k.wax(3.4, -2.6, .3, 6); k.sign('p_swim', 'S', 3.2, 1.6, .7, 1.02, .05, .03); o.box(4.96, 1.4, 3.0, .04, .9, .7, S(0x5c6660, P.metal, .08, { m: 1 }), .004);
    }
  },
  w_show: {
    scn: 'water', name: 'Wash house', size: [8, 6], h: 3, wet: .9, refl: 1, amb: [V(.034, .038, .032), V(.018, .020, .015)], fog: [.018, .021, .017, .035], grade: { exp: 1.2, ...GB },
    key: { p: [0, 2.9, -.6], t: [0, 0, -.6], c: LC.tube(3.4), in: .7, out: .2, range: 6 }, lights: [{ x: 0, y: 2.5, z: -.6, r: 6, c: LC.tube(1.3), fl: .9 }, { x: 3.6, y: 2.2, z: -.4, r: 3, c: LC.bulb(1) }, { x: -3.4, y: 1.4, z: -2.2, r: 3, c: V(.5, .8, .6, .8) }],
    cams: [{ z: [-4, -3, 4, 3], p: [3.7, 2.8, 2.7], t: [-1.0, .5, -.7], f: 66, r: 6 }],
    build(k) {
      const o = k.o; k.shell({ floor: BT.floor, ceil: BT.ceil, wall: BT.cream, base: 0 }); k.tube(0, 2.94, -.6, 1.4, 'x', 3.2, 0xdceccc); for (let i = 0; i < 5; i++) { const x = -3.2 + i * 1.35; if (i) { o.box(x - .67, .1, -2.35, .06, 1.9, 1.3, BT.green, .01); k.solid(x - .67, -2.35, .1, 1.3, 2); } o.pipe([[x, .9, -2.94], [x, 2.25, -2.94], [x, 2.3, -2.7]], .016, mats.chrome, 7); o.at(x, 2.24, -2.66, 0, m => m.lathe(0, 0, [[.08, 0], [.07, .02], [.02, .05]], mats.chrome, 14)); o.ball(x, 1.1, -2.9, .035, mats.brass, 8, 6); k.stain(x, -2.2, .4, 0x1a1c14); }
      for (let i = 0; i < 3; i++) k.sink(-3.68, .1 + i * .9, PI / 2); k.mirror('W', 1.0, 1.25, 2.5, .9); k.bench(1.6, 2.5, PI, 2.4); o.box(2.5, .0, 1.0, .5, .02, .5, mats.dark, .004); o.lathe(-1.0, 1.6, [[.22, 0], [.26, .3], [.27, .32]], mats.steel, 18, 1); k.solid(-1, 1.6, .5, .5, .4); k.stain(.4, -.3, 1.2, 0x1a0806); k.wax(-2.2, -2.0, .4, 9); k.drips('N', -2, 2.4, 2.4, 12); k.body(1.0, -1.9, 1.7, 0x3a4048);
    }
  },
  w_pool: {
    scn: 'water', name: 'Pool hall', size: [22, 15], h: 8, wet: .5, refl: 1, ht: (x, z) => Math.abs(z) < POOL.z && x > POOL.x0 && x < POOL.x1 ? (x < -6.4 ? -(x - POOL.x0) / 2 * 1.1 : -1.1 - (x + 6.4) * .055) : 0,
    amb: [V(.066, .072, .064), V(.032, .032, .024)], fog: [.020, .023, .020, .015], grade: { exp: 1.2, ...GB },
    key: { p: [-3, 7.6, 2], t: [-1.5, -1, 0], c: LC.moon(6), in: .82, out: .62, range: 15 }, lights: [{ x: -9.4, y: 2.7, z: 5.6, r: 6, c: LC.bulb(1.8) }, { x: 9.6, y: 2.7, z: 3.6, r: 6, c: LC.bulb(1.8), fl: .5 }, { x: 4.6, y: 2.5, z: -6.6, r: 5, c: LC.bulb(1.7) }, { x: -2, y: 2.8, z: 6.8, r: 5, c: V(.3, .8, .5, .42) }, { x: -5.4, y: .7, z: -5.6, r: 4, c: LC.fire(2.2), pulse: 3 }, { x: 1, y: .5, z: 0, r: 9, h: 0, c: V(.42, .55, .48, 2.0) }, { x: 8, y: 1.8, z: -4.4, r: 7, h: 0, c: V(.5, .55, .42, 1.8) }],
    cams: [{ z: [-11, 3, 1, 7.5], p: [2.4, 3.0, 7.1], t: [-6.8, .5, 3.4], f: 60, r: 5 }, { z: [1, 3, 11, 7.5], p: [-.6, 1.0, 6.9], t: [8.4, 1.2, 2.8], f: 60, r: -4 }, { z: [-11, -7.5, -6, 3], p: [-2.6, 4.4, -5.6], t: [-9.4, -.4, 0], f: 62, r: -5 }, { z: [-6, -7.5, 4, -3], p: [6.6, 3.6, -3.4], t: [-1.6, .4, -6.0], f: 60, r: 5 }, { z: [4, -7.5, 11, 3], p: [1.6, 4.6, 1.0], t: [7.6, .0, -4.6], f: 60, r: -4 }, { z: [-6, -3, 4, 3], p: [7.2, 2.6, 3.0], t: [-1.6, -.9, -.6], f: 60, r: 4 }],
    build(k) {
      const o = k.o, H = ROOMS.w_pool.ht, P_ = POOL, tl = S(0x6f7a68, P.tile, .22), W = 22, D = 15; k.shell({ ceil: S(0x3e4238, P.wall, .95), wall: BT.wall, wains: { h: 2.2, st: BT.cream, rail: BT.green }, crown: BT.iron });
      /* deck around the pit, and the pit itself */
      k.grid(-W / 2, -D / 2, W, D / 2 - P_.z, 0, BT.floor, 1); k.grid(-W / 2, P_.z, W, D / 2 - P_.z, 0, BT.floor, 1); k.grid(-W / 2, -P_.z, P_.x0 + W / 2, P_.z * 2, 0, BT.floor, 1); k.grid(P_.x1, -P_.z, W / 2 - P_.x1, P_.z * 2, 0, BT.floor, 1);
      for (let i = 0; i < 32; i++) { const a = lerp(P_.x0, P_.x1, i / 32), b = lerp(P_.x0, P_.x1, (i + 1) / 32), m = q => H(clamp(q, P_.x0 + .001, P_.x1 - .001), 0); o.rect([a, m(a), -P_.z], [b - a, m(b) - m(a), 0], [0, 0, P_.z * 2], [.05, 1, 0], tl); o.rect([a, m(a), -P_.z], [b - a, 0, 0], [0, -m(a), 0], [0, 0, 1], tl); o.rect([a, m(a), P_.z], [b - a, 0, 0], [0, -m(a), 0], [0, 0, -1], tl); } o.rect([P_.x1, -1.95, -P_.z], [0, 0, P_.z * 2], [0, 1.95, 0], [-1, 0, 0], tl); for (const s of [-1, 1]) o.box((P_.x0 + P_.x1) / 2, -.02, s * (P_.z + .16), P_.x1 - P_.x0 + .6, .06, .34, S(0x9a8a5a, P.tile, .3), .015); o.box(P_.x1 + .16, -.02, 0, .34, .06, 6.8, S(0x9a8a5a, P.tile, .3), .015); for (let i = -1; i < 2; i++) o.rect([P_.x0 + 2, H(-6.3, 0) + .012, i * 2 - .1], [P_.x1 - P_.x0 - 2.1, H(P_.x1 - .01, 0) - H(-6.3, 0), 0], [0, 0, .2], [0, 1, 0], S(0x22302c, P.tile, .25));
      k.rail(-6.2, 3.45, 7.4, 3.45, 0, .95, BT.iron); k.rail(-6.2, -3.45, 7.4, -3.45, 0, .95, BT.iron); k.rail(7.75, -3.4, 7.75, 3.4, 0, .95, BT.iron);
      /* iron columns, gallery front on three sides, roof ribs with skylights */
      for (const x of [-9.4, -4.7, 0, 4.7, 9.4]) for (const s of [-1, 1]) { o.cyl(x, 0, s * 6.1, .10, 3.4, BT.iron, 12); o.cyl(x, 0, s * 6.1, .18, .3, BT.iron, 12); o.box(x, 3.3, s * 6.1, .4, .14, .4, BT.iron, .02); k.solid(x, s * 6.1, .3, .3, 3); } for (const s of [-1, 1]) { o.box(0, 3.44, s * 6.75, 22, .16, 1.5, S(0x5a5644, P.plank, .7), .01); for (let i = 0; i <= 44; i++) o.rod([-11 + i * .5, 3.6, s * 6.05], [-11 + i * .5, 4.5, s * 6.05], .012, .012, BT.iron, 5); o.box(0, 4.5, s * 6.05, 22, .06, .08, mats.wood, .01); } for (let i = 0; i < 6; i++) { const x = -10 + i * 4; o.pipe([[x, 4.6, -7.4], [x, 7.0, -5], [x, 7.8, 0], [x, 7.0, 5], [x, 4.6, 7.4]], .07, BT.iron, 7); } for (let i = 0; i < 5; i++) o.rect([-9.7 + i * 4, 7.93, -1.4], [3.4, 0, 0], [0, 0, 2.8], [0, -1, 0], S(0x4a5a68, P.smooth, .3, { e: .55 }));
      k.sconce('W', 5.6, 2.6, 5); k.sconce('E', 3.6, 2.6, 5); k.sconce('N', 4.6, 2.75, 5); k.sign('clock', 'E', -3, 3.0, .8, .8, .1, .06); for (const [z, y] of [[-2, 2.4], [2, 2.4]]) o.box(-10.94, y, z, .06, .5, 1.6, S(0x2a3830, P.smooth, .4), .01);
      /* shelter: cots along both sides, a line of washing, candles where someone sat up with the dying */
      for (const [x, z, r, b] of [[-8.4, 5.1, PI / 2, 0], [-5.4, 5.2, PI / 2, 1], [3.6, 5.2, PI / 2, 0], [6.4, 5.1, PI / 2, 1], [-9.8, -5.0, 0, 1], [-7.8, -5.0, 0, 0], [-3.2, -5.2, .1, 1], [-1.4, -5.0, 0, 0], [9.7, -4.8, .1, 1]]) k.cot(x, z, r, [0x5a5a48, 0x4a5058, 0x5a4a3a][Math.abs(x * 3 | 0) % 3], b); for (const [x, z, h] of [[-5.4, -5.8, .14], [-5.2, -5.5, .08], [-5.6, -5.5, .05], [-5.1, -5.9, .11]]) k.candle(x, 0, z, h); k.wax(-5.4, -5.6, .5, 12); k.tableq(.8, 6.6, 2.0, .7, 0, 0x5a4a38); k.trolley(8.6, 5.8, .2); k.crate(10.2, 6.6, .8, .7, .1); k.crate(-10.3, 6.7, .8, .8, -.1); k.put(9.8, -1.2, 0, .5, .5, 2.4, m => { m.rod([-.2, 0, 0], [-.2, 2.6, 0], .02, .02, BT.iron, 8); m.rod([.2, 0, 0], [.2, 2.6, 0], .02, .02, BT.iron, 8); for (let i = 0; i < 6; i++) m.rod([-.2, .3 + i * .35, 0], [.2, .3 + i * .35, 0], .016, .016, BT.iron, 7); m.box(-.7, 2.6, 0, 1.9, .06, .5, S(0x6a5a3e, P.wood, .6), .01); });
      o.at(5.6, H(5.6, 0), 1.6, .4, m => m.box(0, 0, 0, .7, .03, .7, mats.dark, .006)); k.stain(-1, 4.6, 1, 0x1a0806); k.papers(-3, .012, 4.4, 7, 5); const rg = mulberry(3); for (let i = 0; i < 24; i++) { const x = rr(-5, 6.8), z = (rg() - .5) * 5.6; o.at(x, H(x, z) + .01, z, rg() * 6, m => m.box(0, 0, 0, .3 + rg() * .5, .03 + rg() * .06, .2 + rg() * .4, S([0x4a4a3c, 0x5a4a3a, 0x6a6650][i % 3], P.cloth, .95), .02)); }
      /* drain key post */
      o.cyl(8.9, 0, .6, .07, 1.0, BT.iron, 10); o.box(8.9, 1.0, .6, .16, .10, .16, mats.brass, .02); k.solid(8.9, .6, .3, .3, 1);
    }
  },
  w_turk: {
    scn: 'water', name: 'Turkish bath', size: [9, 9], h: 4.6, wet: .8, refl: 1, amb: [V(.040, .036, .026), V(.022, .017, .011)], fog: [.030, .026, .019, .045], grade: { exp: 1.18, ...GB },
    key: { p: [.4, 4.5, 0], t: [.4, 0, 0], c: LC.bulb(6), in: .8, out: .4, range: 8 }, lights: [{ x: .4, y: 3.0, z: 0, r: 7, c: LC.bulb(1.6) }, { x: 4.2, y: 2.0, z: -3, r: 4, c: V(.9, .5, .3, 1.6) }, { x: 4.2, y: 2.0, z: 3, r: 4, c: V(.9, .5, .3, 1.6) }, { x: -4.2, y: 2.2, z: 0, r: 3, c: LC.bulb(1) }],
    cams: [{ z: [-4.5, -4.5, 4.5, 4.5], p: [-4.1, 2.95, -1.3], t: [1.0, .7, .5], f: 74, r: -5 }],
    build(k) {
      const o = k.o, st = S(0x3e5a50, P.tile, .2), g = S(0x9a7a3a, P.tile, .25); k.shell({ floor: S(0x8a8060, P.tile, .25), ceil: S(0x4a4a38, P.tile, .5), wall: st, wains: { h: 1.3, st: g, rail: S(0x2a3a34, P.tile, .2) }, base: 0 });
      /* columns and arches round the hot slab */
      for (const x of [-2.7, 2.9]) for (const z of [-2.7, 2.7]) { o.cyl(x, 0, z, .20, 3.2, S(0x8a8060, P.tile, .25), 16); o.cyl(x, 0, z, .3, .3, g, 16); o.box(x, 3.1, z, .62, .2, .62, g, .03); k.solid(x, z, .5, .5, 3); } for (const s of [-1, 1]) { o.box(.1, 3.3, s * 2.7, 6.2, .5, .4, st, .03); o.box(s > 0 ? 2.9 : -2.7, 3.3, 0, .4, .5, 5.6, st, .03); } o.lathe(.4, 0, [[1.25, 0], [1.25, .38], [1.35, .44], [1.35, .50], [.02, .52]], S(0x8f866a, P.tile, .2), 8); k.solid(.4, 0, 2.3, 2.3, .5);
      o.at(.4, 4.2, 0, 0, m => m.lathe(0, 0, [[1.6, 0], [1.3, .25], [.5, .38], [.02, .4]].reverse(), S(0x2c3a34, P.tile, .4), 22)); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; o.ball(.4 + Math.cos(a) * .9, 4.32, Math.sin(a) * .9, .06, LAMP(0xffc880, 3), 8, 6); } k.pend(.4, 0, 3.2, 4.4, 6, 0x6a5020);
      /* benches in the corners, plunge basin, steam valves on the east wall */
      for (const s of [-1, 1]) { o.box(.2, 0, s * 4.15, 5.6, .45, .65, S(0x8f866a, P.tile, .22), .03); k.solid(.2, s * 4.15, 5.6, .65, .5); } for (const z of [-3, 3]) { k.runs([[4.35, .1, z], [4.35, 2.4, z], [4.35, 3.0, z * .8], [4.35, 4.4, z * .8]], .06, 0x6a5a3a); o.at(4.2, .35, z, 0, m => m.box(0, 0, 0, .24, .30, .5, mats.brass, .03)); k.solid(4.25, z, .5, .5, 2.4); } k.stain(-1.6, 1.8, .8, 0x1a0806); k.wax(-3.4, 3.2, .5, 9); k.wax(-3.6, -3.3, .4, 8); k.drips('W', 2.5, 2.4, 1.6, 10); k.drips('N', -1, 2.6, 2.4, 12); k.drips('S', 1, 2.6, 2.4, 12);
    }
  },
  w_boil: {
    scn: 'water', name: 'Boiler house', size: [11, 8], h: 4.6, wet: .4, refl: 1, amb: [V(.030, .026, .020), V(.016, .012, .008)], fog: [.016, .012, .008, .028], grade: { exp: 1.22, ...GB },
    key: { p: [-1.6, 4.5, 1.6], t: [-1.6, 0, 1.6], c: LC.bulb(5), in: .78, out: .35, range: 8 }, lights: [{ x: -1.6, y: 3.0, z: 1.6, r: 6, c: LC.bulb(1.4) }, { x: -1.2, y: .9, z: -1.2, r: 4.6, c: LC.fire(3.2), on: 'fire', pulse: 2.4 }, { x: 2.2, y: .9, z: -1.2, r: 4.6, c: LC.fire(3.2), on: 'fire', pulse: 2.1 }, { x: 5.1, y: 2.4, z: 1.2, r: 4, c: LC.bulb(1.2) }, { x: -5, y: 2.2, z: -2.6, r: 4, c: LC.red(1.3), pulse: 1.3 }],
    cams: [{ z: [-5.5, -4, 0, 4], p: [1.8, 3.9, 3.6], t: [-2.8, .6, .2], f: 60, r: 5 }, { z: [0, -4, 5.5, 4], p: [-1.4, .55, 3.4], t: [3.6, 1.5, -.8], f: 62, r: -4 }],
    build(k) {
      const o = k.o; k.shell({ floor: BT.conc, ceil: S(0x3a3830, P.concrete, .9), wall: BT.brick, base: 0 }); k.pend(-1.6, 1.6, 3.2, 4.6, 6);
      for (const x of [-1.2, 2.2]) k.put(x, -2.6, 0, 2.3, 2.4, 3, m => { const c = S(0x3c342a, P.metal, .55, { m: .35 }); m.loft([-1.2, -1.1, 1.0, 1.1].map((z, i) => ({ p: [0, 1.45, z], r: [i % 3 ? 1.1 : 1.02, i % 3 ? 1.1 : 1.02], u: [1, 0, 0], v: [0, 1, 0], st: c })), 28, 3); for (const z of [-.6, 0, .6]) m.loft([z - .04, z + .04].map(q => ({ p: [0, 1.45, q], r: [1.13, 1.13], u: [1, 0, 0], v: [0, 1, 0], st: mats.rust })), 28, 0); m.box(0, 0, 0, 2.0, .5, 2.2, S(0x4a382c, P.brick, .9), .02); m.box(0, .75, 1.12, .9, .55, .06, mats.dark, .02); m.box(0, .86, 1.15, .62, .26, .02, S(0x1a0c06, P.smooth, .5), .01); for (let i = 0; i < 3; i++) { m.at(-.5 + i * .5, 2.1, 1.12, 0, q => q.loft([{ p: [0, 0, 0], r: [.12, .12], u: [1, 0, 0], v: [0, 1, 0], st: mats.brass }, { p: [0, 0, .05], r: [.11, .11], u: [1, 0, 0], v: [0, 1, 0], st: mats.white }], 18, 2)); } });
      k.runs([[-1.2, 2.5, -2.6], [-1.2, 3.7, -2.6], [5.3, 3.7, -2.6], [5.3, 3.7, 3.4]], .12, 0x7a6a4a); k.runs([[2.2, 2.5, -2.6], [2.2, 3.7, -2.6]], .12, 0x7a6a4a); k.runs([[-5.3, .3, -3.8], [-5.3, 2.8, -3.8], [-5.3, 2.8, 2.4]], .07); k.runs([[5.3, 3.7, -3.0], [5.3, 1.1, -3.0]], .07); k.runs([[-5.25, 2.8, -1.4], [-5.25, 1.1, -1.4]], .07);
      /* coal and the two valve posts (wheels are moving scenery) */
      k.put(3.9, 3.1, 0, 2.6, 1.6, 1, m => { for (let i = 0; i < 60; i++) { const a = i * 2.4, r = Math.sqrt(i / 60); m.ball(Math.cos(a) * r * 1.2, .7 * (1 - r) + .02, Math.sin(a) * r * .75, .13 + (i % 3) * .03, mats.coal, 7, 5, .8); } }); o.at(2.3, 0, 3.5, 0, m => m.box(0, 0, 0, .1, .7, .9, mats.pale, .01)); k.tableq(-4.6, 2.6, 1.3, .8, 0, 0x4a3420); k.papers(-4.5, .75, 2.6, 4, .4); k.shelf(-1.5, 3.75, 1.2, PI, [.3, .85, 1.4], .4, 0x4a4032, 1, 6); k.drum(.4, 3.5, 0x4a4a36); k.stain(-.4, .8, 1.3, 0x0a0806); k.stain(3.6, 1.4, .9, 0x0a0806); k.wax(4.6, -.8, .3, 6); k.sign('b_laun', 'E', 2.6, 2.3, .8, .2, .05); k.body(-3.9, -.4, 1.3, 0x3a4048);
    }
  },
  w_laun: {
    scn: 'water', name: 'Laundry', size: [9, 6], h: 3.4, wet: .4, refl: 1, amb: [V(.036, .034, .026), V(.018, .016, .011)], fog: [.022, .020, .015, .032], grade: { exp: 1.2, ...GB },
    key: { p: [-.6, 3.3, .8], t: [-.6, 0, .8], c: LC.bulb(5), in: .75, out: .3, range: 6 }, lights: [{ x: -.6, y: 2.4, z: .8, r: 6, c: LC.bulb(1.4), fl: .3 }, { x: 1.6, y: 1.6, z: -2.4, r: 3.4, c: V(.95, .75, .35, 1.6) }, { x: -4, y: 2.2, z: .8, r: 3, c: LC.bulb(.9) }],
    cams: [{ z: [-4.5, -3, 4.5, 3], p: [-4.1, 3.0, 2.7], t: [.9, .6, -.8], f: 64, r: 5 }],
    build(k) {
      const o = k.o; k.shell({ floor: BT.floor, ceil: BT.ceil, wall: BT.wall, wains: { h: 1.5, st: BT.cream, rail: BT.green } }); k.pend(-.6, .8, 2.6, 3.4, 6); for (let i = 0; i < 3; i++) k.put(-3.4 + i * 1.25, -2.45, 0, 1.05, 1.0, 1.5, m => { m.box(0, 0, 0, 1.0, 1.35, .9, S(0x8a8a78, P.metal, .4, { m: .4 }), .06); m.at(0, .72, .46, 0, q => { q.loft([{ p: [0, 0, 0], r: [.30, .30], u: [1, 0, 0], v: [0, 1, 0], st: mats.chrome }, { p: [0, 0, .05], r: [.28, .28], u: [1, 0, 0], v: [0, 1, 0], st: mats.chrome }], 24, 2); q.loft([{ p: [0, 0, .04], r: [.22, .22], u: [1, 0, 0], v: [0, 1, 0], st: S(0x161a18, P.smooth, .08) }, { p: [0, 0, .06], r: [.2, .2], u: [1, 0, 0], v: [0, 1, 0], st: S(0x161a18, P.smooth, .08) }], 24, 2); }); }); k.tableq(-1.2, .9, 2.4, 1.0, 0, 0x7a6a4e); k.shelf(4.25, .2, 3.0, -PI / 2, [.3, .8, 1.3, 1.8], .45, 0x5a4a38, 1, 12);
      /* sheets on lines */
      const rg = mulberry(8); for (const [z, X] of [[1.95, [1.7, 3.0]], [2.5, [-.1, 1.25, 2.6]]]) { o.rod([-4.4, 2.42, z], [4.0, 2.42, z], .006, .006, mats.dark, 5); for (const x of X) { const w = 1.05 + rg() * .25, h = 1.25 + rg() * .5; k.drape(x - w / 2, z, x + w / 2, z, 2.4 - h, 2.41, [0x9a937a, 0x8f8a74, 0xa39c84][rg() * 3 | 0], .035, x * 3 + z); for (let q = 0; q < 3; q++) o.box(x - w / 2 + .05 + q * (w - .1) / 2, 2.37, z, .014, .07, .02, mats.wood, .003); } } k.solid(0, 2.55, 7, .7, .1); k.runs([[4.3, 3.1, -2.8], [2.7, 3.1, -2.8], [2.7, 1.2, -2.85]], .06, 0x7a6a4a); o.lathe(2.9, 1.2, [[.3, 0], [.36, .5], [.37, .52]], S(0x7a6a4a, P.plank, .8), 18, 1); k.solid(2.9, 1.2, .7, .7, .6);
      /* the sealed way out */
      k.wax(1.6, -2.7, .8, 20); k.drips('N', .75, 2.4, .3, 6); k.drips('N', 2.45, 2.4, .3, 6); k.stain(-.6, -.6, .9, 0x1a0806); k.papers(.6, .012, .2, 4, 1.4);
    }
  },
  w_gall: {
    scn: 'water', name: 'Gallery ward', size: [12, 5], h: 3.2, calm: 0, amb: [V(.040, .040, .032), V(.020, .018, .013)], fog: [.016, .016, .012, .022], grade: { exp: 1.2, ...GB },
    key: { p: [2, 3.1, 0], t: [2, 0, 0], c: LC.bulb(4.4), in: .75, out: .3, range: 6 }, lights: [{ x: 2, y: 2.2, z: 0, r: 5.4, c: LC.bulb(1.4) }, { x: -3.4, y: 2.2, z: 0, r: 5, c: LC.bulb(1.1), fl: .7 }, { x: 5.6, y: 1.6, z: -.4, r: 3, c: V(.8, .95, .75, 1.3) }, { x: 0, y: 1.8, z: 2.6, r: 6, c: LC.moon(1.2) }],
    cams: [{ z: [-6, -2.5, 0, 2.5], p: [1.4, 2.8, -2.2], t: [-3.6, .5, .5], f: 60, r: -5 }, { z: [0, -2.5, 6, 2.5], p: [-1.6, 1.3, 2.1], t: [4.4, 1.0, -.7], f: 60, r: 4 }],
    build(k) {
      const o = k.o; k.shell({ floor: S(0x5a4a34, P.plank, .55), ceil: BT.ceil, wall: BT.wall, wains: { h: 1.1, st: BT.green, rail: mats.wood }, S: { h: 1.1, wains: null } }); k.pend(2, 0, 2.3, 3.2, 6); k.pend(-3.4, 0, 2.3, 3.2, 4);
      /* open side: iron rail over the pool hall */
      for (let i = 0; i <= 24; i++) o.rod([-6 + i * .5, 1.1, 2.46], [-6 + i * .5, 2.0, 2.46], .012, .012, BT.iron, 5); o.box(0, 1.1, 2.46, 12, .06, .14, mats.wood, .01); for (const x of [-6, -3, 0, 3, 6]) o.box(x, 0, 2.46, .14, 3.2, .14, BT.iron, .02); o.rect([6, 0, 8], [-12, 0, 0], [0, 5, 0], [0, 0, -1], S(0x20261f, P.wall, .95, { e: .06 }));
      for (const [x, b] of [[-4.6, 1], [-2.6, 0], [-.6, 1], [1.4, 0], [3.4, 1]]) { k.cot(x, -1.35, 0, 0x7a745c, b); o.rod([x + .55, 0, -2.2], [x + .55, 1.7, -2.2], .012, .012, mats.chrome, 7); o.box(x + .55, 1.45, -2.2, .1, .22, .04, S(0x9ab0a0, P.smooth, .1), .02); } k.wardscreen(-3.6, -2.35, -3.6, -.75, 0x868268); k.wardscreen(2.45, -2.35, 2.45, -.75, 0x868268);
      k.stool(.4, 1.8, 0); k.trolley(4.6, .9, .3); k.cabinet(5.68, -1.5, -PI / 2, 1.3, 1.9, .5, 0xa8a48c); o.box(5.42, .95, -1.5, .02, .8, 1.0, S(0x5a6a60, P.smooth, .1, { e: .15 }), .004); k.sign('b_clin', 'E', -1.5, 2.1, .8, .19, .2); k.tableq(5.3, .9, .9, 1.1, 0, 0x5a4a38); k.papers(5.3, .75, .9, 5, .5); k.papers(-1, .012, .8, 6, 3); k.stain(-1.4, .6, .8, 0x1a0806); k.sign('p_health', 'N', -5.4, 1.5, .55, .8, .05, .02); k.wax(-4.6, -.2, .3, 6); k.body(3.0, 1.2, 1.4, 0x7a745c);
    }
  },
  w_yard: {
    scn: 'water', name: 'Coal yard', size: [17, 11], h: 7, out: 1, open: 1, wet: 1, refl: 1, amb: [V(.074, .082, .092), V(.030, .029, .029)], fog: [.022, .026, .032, .017], grade: { exp: 1.22, lo: [.96, 1, .98], hi: [1.07, 1, .88], sat: .78 },
    key: { p: [3, 8, 2], t: [1.5, 0, -1], c: LC.moon(3.6), in: .85, out: .65, range: 18 }, lights: [{ x: -6, y: 2.8, z: 4.8, r: 6, c: LC.bulb(2) }, { x: 5.4, y: 3.4, z: 4.4, r: 7, c: LC.sod(2.4), fl: .4 }, { x: 2, y: 1.6, z: -5.2, r: 6, c: LC.bulb(1.8) }, { x: -4, y: .8, z: -6.5, r: 7, c: V(.4, .5, .5, 1.6) }, { x: -5.0, y: 3.0, z: 1.0, r: 8, h: 0, c: LC.moon(2.6) }],
    cams: [{ z: [-8.5, .4, 0, 5.5], p: [1.6, 4.3, 5.0], t: [-5.0, .5, 1.6], f: 58, r: 5 }, { z: [0, .4, 8.5, 5.5], p: [-1.4, .7, 2.6], t: [5.6, 1.3, .2], f: 60, r: -4 }, { z: [-8.5, -5.5, 8.5, .4], p: [7.9, 4.2, 1.6], t: [.4, .2, -3.4], f: 62, r: 4 }],
    build(k) {
      const o = k.o; k.grid(-8.5, -4.2, 17, 9.7, 0, S(0x3a372f, P.brick, .55), 1); k.wall('S', BT.brick, { base: 0 }); k.wall('W', BT.brick, { base: 0 }); k.wall('E', BT.brick, { base: 0 }); o.box(0, -1.4, -4.35, 17, 1.44, .3, BT.conc, .03); o.rect([-14, -.7, -16], [28, 0, 0], [0, 0, 11.7], [0, 1, 0], S(0x10181a, P.water, .08, { a: 1 })); k.solid(0, -5, 17, 1.4, .3);
      k.put(5.4, 3.0, 0, 4.0, 2.6, 1.4, m => { for (let i = 0; i < 120; i++) { const a = i * 2.4, r = Math.sqrt(i / 120); m.ball(Math.cos(a) * r * 1.9, 1.5 * (1 - r) + .02, Math.sin(a) * r * 1.2, .15 + (i % 4) * .03, mats.coal, 7, 5, .8); } }); k.crate(-1.6, 4.6, .9, .8, .1); k.crate(-.6, 4.7, .8, .7, -.2); k.crate(-1.5, 4.6, .6, .5, .4, .8); k.drum(-8.0, -1.6, 0x4a4a36); k.drum(-7.9, -.9, 0x5a3a2a); k.put(-4.6, 2.2, .5, 1.6, .8, .9, m => { m.box(0, .35, 0, 1.4, .5, .75, S(0x4a3a2a, P.wood, .7), .02); m.rod([.75, .3, 0], [1.5, .6, 0], .03, .03, mats.wood, 7); for (const s of [-1, 1]) m.rod([-.4, .28, s * .42], [-.4, .28, s * .46], .28, .28, mats.dark, 16); });
      o.rod([-7.6, 0, -3.6], [-7.6, 4.5, -3.6], .12, .10, mats.dark, 10); o.rod([-7.6, 4.4, -3.6], [-4.4, 5.2, -5.6], .08, .06, mats.dark, 8); o.rod([-7.6, 1.6, -3.6], [-5.4, 4.9, -5.0], .06, .05, mats.dark, 8); k.solid(-7.6, -3.6, .5, .5, 4); for (const x of [-3.2, 3.6]) { o.cyl(x, 0, -3.95, .11, .55, mats.dark, 12); o.cyl(x, .5, -3.95, .15, .08, mats.dark, 12); k.solid(x, -3.95, .3, .3, .6); } o.pipe([[5.4, 3.7, 5.4], [5.4, 3.9, 4.8], [5.4, 3.7, 4.5]], .03, mats.dark, 7); o.ball(5.4, 3.5, 4.5, .07, LAMP(0xffb060, 8), 10, 8);
      k.stain(-3, .4, 1.5, 0x0a0806); k.stain(2.4, -1.4, 1.3, 0x0a0806); k.wax(-6, 4.6, .8, 12); k.papers(0, .012, 1.4, 5, 5); k.body(3.0, -.4, 2.2, 0x4c513c); const rg = mulberry(22); for (let i = 0; i < 7; i++) { const x = -15 + i * 5; o.box(x, -2, -20, 4.8, 9 + rg() * 6, 4, S([0x241f1a, 0x28241f][i % 2], P.brick, .9), .02); for (let q = 0; q < 6; q++) { const lit = rg() < .12; o.box(x - 1.5 + (q % 3) * 1.5, 1 + (q / 3 | 0) * 2.6, -17.95, .7, 1.1, .08, S(lit ? 0xc88a42 : 0x20262c, P.smooth, .3, { e: lit ? .6 : .12 }), .01); } }
    }
  }
});
