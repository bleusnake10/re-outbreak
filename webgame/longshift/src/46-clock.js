/* the staff passage where the time cards are kept: used for choosing who works tonight */
ROOMS.x_clock = {
  scn: 'menu', name: 'Staff entrance', size: [11, 5], h: 3.1, wet: .25, refl: 1, amb: [V(.050, .046, .040), V(.026, .020, .014)], fog: [.020, .016, .011, .018], grade: { exp: 1.18, lo: [1.02, 1, .88], hi: [1.07, 1, .86], sat: .82 },
  key: { p: [-1.5, 2.95, 1.5], t: [.1, .6, -.6], c: LC.bulb(8), in: .72, out: .30, range: 9 },
  lights: [{ x: -4.6, y: 2.4, z: .2, r: 5, c: LC.bulb(1.6) }, { x: 0, y: 2.5, z: 1.7, r: 6, c: LC.bulb(1.5) }, { x: 4.4, y: 2.4, z: 0, r: 5, c: LC.tube(1.3), fl: .3 }, { x: 0, y: 1.6, z: -2.2, r: 6, c: LC.moon(.5) }],
  cams: [{ z: [-5.5, -2.5, 5.5, 2.5], p: [0, 1.5, 3.4], t: [0, 1.1, -1], f: 46 }],
  build(k) {
    k.shell({ floor: S(0x5c584c, P.terrazzo, .35), ceil: S(0x4a463c, P.wall, .95), wall: S(0x7c725a, P.wall, .85), wains: { h: 1.25, st: S(0x2f3b34, P.tile, .3), rail: mats.wood } }); const o = k.o, g = S(0x4d554a, P.metal, .5, { m: .3 });
    /* the clock, and two racks of cards */
    o.at(-.2, 1.28, -2.42, 0, m => { m.box(0, 0, 0, .36, .62, .22, S(0x3a2214, P.wood, .4), .02); m.box(0, .06, .112, .22, .10, .02, mats.brass, .006); m.box(0, .03, .13, .12, .012, .05, mats.brass, .003); m.box(0, -.10, .02, .30, .10, .22, mats.dark, .02); }); k.sign('clock', 'N', -.2, 1.55, .27, .27, .5, .245);
    for (const [x, n] of [[-1.35, 5], [1.0, 5]]) { o.box(x, 1.15, -2.46, .92, .92, .06, mats.wood, .012); for (let r = 0; r < 4; r++) for (let c = 0; c < n; c++) { const X = x - .36 + c * .18; o.box(X, 1.2 + r * .215, -2.415, .15, .10, .02, g, .003); if ((r * 5 + c * 3) % 7) o.box(X, 1.23 + r * .215, -2.425, .115, .16, .004, S(0xcdbf96, P.wall, .9), .001); } }
    o.box(2.9, 0, -2.44, 1.05, 2.12, .1, g, .01); o.box(2.9, 1.42, -2.38, .34, .42, .012, S(0x2a3440, P.smooth, .12, { e: .35 }), .004); k.sign('exit', 'N', 2.9, 2.3, .5, .2, 1.5); k.lockers(-3.9, -2.2, 0, 4); k.bench(4.7, -.4, -PI / 2, 2.2); k.radiator('N', 4.4, 1.1); k.sign('p_health', 'N', -2.35, 1.3, .62, .92, .1, .02);
    k.pend(-1.5, .9, 2.5, 3.1, 7); k.pend(2.2, .9, 2.5, 3.1, 6); k.runs([[-5.5, 2.85, -2.3], [5.5, 2.85, -2.3]], .045); k.runs([[-5.5, 2.7, -2.36], [1.8, 2.7, -2.36], [1.8, 3.1, -2.36]], .03); k.papers(1.9, .01, .6, 4, 1.4); k.stain(-2.6, .4, .7, 0x14100a); k.wax(5, -2.1, .3, 5);
  }
};
