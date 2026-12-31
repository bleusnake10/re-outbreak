/* ---------- one: the Regent cinema ---------- */
LINKS.push(
  { id: 'r_office', a: 'r_lobby', ap: [-7, -2.2], b: 'r_office', bp: [3, .6], style: 'wood', sa: 's_office', lock: 'officekey', hp: 160 },
  { id: 'r_aud', a: 'r_lobby', ap: [1.6, -5], b: 'r_aud', bp: [0, 10], style: 'double', w: 1.9, sa: 's_aud', sb: 'exit' },
  { id: 'r_mezz', a: 'r_lobby', ap: [-4.2, -5], b: 'r_mezz', bp: [-6.5, 1.4], style: 'stair', w: 1.6, sa: 's_mezz' },
  { id: 'r_wash', a: 'r_mezz', ap: [6.5, 1.2], b: 'r_wash', bp: [-3.5, 1.2], style: 'wood', sa: 's_wash', hp: 140 },
  { id: 'r_booth', a: 'r_mezz', ap: [1.4, -3.5], b: 'r_booth', bp: [1.4, 2.6], style: 'steel', sa: 's_booth', lock: 'boothkey' },
  { id: 'r_stage', a: 'r_aud', ap: [-8, -7.6], b: 'r_stage', bp: [-6, 3], style: 'steel', sa: 's_stage', sb: 'exit' },
  { id: 'r_boil', a: 'r_stage', ap: [7, -.4], b: 'r_boil', bp: [-4.5, 2], style: 'down', w: 1.3, sa: 's_boil' },
  { id: 'r_roof', a: 'r_booth', ap: [-3.5, -.6], b: 'r_roof', bp: [8, 1], style: 'ladder', w: 1, sa: 's_roof', lock: 'hatch' },
  { id: 'r_alley', a: 'r_roof', ap: [-8, 1.4], b: 'r_alley', bp: [9, -2], style: 'gate', w: 1.5, lock: 'fireescape' }
);
const RG = { paper: S(0x75614a, P.wall, .85), red: S(0x4a2c24, P.wall, .85), carpet: S(0x3e1d17, P.carpet, .95), dado: S(0x3a2214, P.wood, .42), ceil: S(0x6a5c44, P.wall, .95), dirty: S(0x7a745e, P.wall, .9), brick: S(0x5c463a, P.brick, .9), conc: S(0x5c584c, P.concrete, .85), boards: S(0x4a3826, P.plank, .6) };
const GR = { lo: [1.02, 1, .86], hi: [1.08, 1, .84], sat: .72 };
Object.assign(ROOMS, {
  r_lobby: {
    scn: 'reel', name: 'Regent lobby', size: [14, 10], h: 4.4, wet: .1, refl: 1, amb: [V(.045, .038, .030), V(.022, .015, .010)], fog: [.022, .017, .011, .020], grade: { exp: 1.15, ...GR },
    key: { p: [.6, 4.3, 1.2], t: [.2, 0, .8], c: LC.bulb(6), in: .80, out: .40, range: 11 },
    lights: [{ x: .6, y: 3.0, z: 1.2, r: 8, c: LC.bulb(1.5) }, { x: -6.5, y: 2.3, z: 1.2, r: 4.6, c: LC.bulb(1.7) }, { x: 6.4, y: 2.3, z: -3, r: 4.6, c: LC.bulb(1.7), fl: .6 }, { x: -4.2, y: 2.4, z: -5.8, r: 3.6, c: LC.bulb(1.2) }, { x: 0, y: 1.7, z: 5.4, r: 5, c: LC.moon(1.3) }, { x: 5.2, y: 1.5, z: .9, r: 3.2, c: V(1, .85, .55, 1.4) }, { x: 0, y: 1.9, z: 5.2, r: 9, c: V(1, .22, .10, 3.4), fl: .5, on: 'neon', off: 'signdown' }],
    cams: [{ z: [-7, -5, -1.4, 1.4], p: [-.9, 3.9, 3.6], t: [-4.9, .8, -2.6], f: 56, r: -4 }, { z: [-1.4, -5, 7, .4], p: [6.6, 3.7, 2.4], t: [1.6, .8, -3.0], f: 58, r: 4 }, { z: [-7, 1.4, 1.2, 5], p: [-6.6, .55, -.7], t: [-1.2, 1.35, 4.6], f: 60, r: -3 }, { z: [-1.4, .4, 7, 5], p: [-3.6, 3.8, -.8], t: [2.6, .7, 3.4], f: 58, r: 3 }],
    build(k) {
      const win = []; for (const x of [-4.6, 4.6]) win.push({ at: x, w: 2.2, h: 2.1, y0: .75 }); win.push({ at: 0, w: 3.0, h: 2.6, y0: 0 });
      k.shell({ floor: S(0x7a6f56, P.terrazzo, .3), ceil: RG.ceil, wall: RG.paper, wains: { h: 1.15, st: RG.dado, rail: mats.brass }, crown: S(0x8a744a, P.wood, .5), S: { win } }); const o = k.o;
      for (const x of [-4.6, 4.6]) k.window('S', x, .75, 2.2, 2.1, .22);
      /* carpet runner, columns, plaster ribs */
      o.rect([-.9, .006, -5], [5, 0, 0], [0, 0, 8.2], [0, 1, 0], RG.carpet); for (const x of [-6.6, 6.6]) for (const z of [-4.6, 4.6]) { o.box(x, 0, z, .55, 4.3, .55, S(0x8a7650, P.wall, .8), .05); o.box(x, 0, z, .66, .30, .66, mats.wood, .03); o.box(x, 3.9, z, .70, .2, .70, mats.brass, .03); }
      for (const z of [-2.4, 1.2]) o.box(0, 4.15, z, 13.6, .22, .3, S(0x7a6648, P.wall, .85), .04); o.lathe(.6, 1.2, [[.9, 4.38], [.8, 4.28], [.3, 4.25], [.1, 4.2]], S(0x8a744a, P.wall, .8), 28);
      /* chandelier: ring of small lamps */
      o.rod([.6, 4.2, 1.2], [.6, 3.4, 1.2], .015, .015, mats.brass, 6); const ring = []; for (let i = 0; i <= 20; i++) ring.push([.6 + Math.cos(i * TAU / 20) * .55, 3.35, 1.2 + Math.sin(i * TAU / 20) * .55]); o.pipe(ring, .02, mats.brass, 6); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, X = .6 + Math.cos(a) * .55, Z = 1.2 + Math.sin(a) * .55; o.rod([.6, 3.42, 1.2], [X, 3.35, Z], .009, .009, mats.brass, 5); o.cyl(X, 3.36, Z, .02, .08, S(0xb8aa7c, P.wax, .5), 8); o.ball(X, 3.47, Z, .028, LAMP(0xffd9a0, i % 3 ? 7 : .3), 8, 6, 1.4); }
      k.sconce('W', 1.2, 2.2, 5); k.sconce('E', -3, 2.2, 5); k.sconce('W', -4.2, 2.2, .4);
      /* box office, till and ticket machine */
      k.counter(-5.1, 3.0, 2.4, .8, 0); o.box(-5.1, 1.05, 2.98, 2.4, .05, .7, mats.wood, .01); for (const x of [-6.25, -3.95]) o.box(x, 1.05, 3.3, .07, 1.35, .07, mats.brass, .01); o.box(-5.1, 2.38, 3.3, 2.5, .28, .12, mats.wood, .02); for (let i = 0; i < 9; i++) o.rod([-6.1 + i * .25, 1.6, 3.3], [-6.1 + i * .25, 2.4, 3.3], .008, .008, mats.brass, 5); k.solid(-5.1, 3.3, 2.5, .5, 2.4); o.at(-4.6, 1.10, 3.0, 0, m => { m.box(0, 0, 0, .36, .30, .30, S(0x6a6a5a, P.metal, .4, { m: .5 }), .03); m.box(0, .2, .155, .22, .08, .01, S(0x14120e, P.smooth, .2, { e: .1 }), .003); m.box(0, .05, .155, .2, .02, .02, mats.chrome, .004); }); o.rect([-5.9, 2.42, 3.365], [1.6, 0, 0], [0, .2, 0], [0, 0, 1], S(0xffffff, P.atlas, .5, { e: .15 }), AT.s_box);
      /* confectionery kiosk with a lit glass case */
      k.counter(5.3, .4, 2.6, .8, -PI / 2); k.t.rect([4.88, 1.10, -.8], [0, 0, 2.3], [0, .55, 0], [-1, 0, 0], S(0xb8c0a8, P.glass, .06, { a: .22 })); o.box(5.3, 1.64, .35, .8, .03, 2.4, mats.brass, .008); for (const z of [-.8, 1.5]) o.box(4.92, 1.05, z, .04, .6, .04, mats.brass, .006); o.box(5.3, 1.3, .35, .7, .015, 2.3, mats.glass, .003); const rg = mulberry(4); for (let i = 0; i < 26; i++) o.box(5.05 + (i % 2) * .3, i < 13 ? 1.07 : 1.32, -.7 + (i % 13) * .17, .2, .05 + rg() * .09, .12, S([0x6a2a1e, 0xb08a3a, 0x3a4a3a, 0x8a7a5a, 0x4a2a3a][rg() * 5 | 0], P.smooth, .5), .006); o.box(5.3, 1.62, .35, .06, .02, 2.2, LAMP(0xffe6b0, 3), .004); k.sign('s_kiosk', 'E', .4, 2.75, 2.8, .32, .2); k.shelf(6.75, .4, 2.6, -PI / 2, [1.0, 1.4, 1.8, 2.2], .28, 0x3a2214, 1, 8);
      /* benches, rope queue, posters, clock */
      k.sofa(-1.6, -4.35, 0, 2.2); k.sofa(4.6, -4.35, 0, 2.0); for (const [x, z] of [[-2.4, 1.3], [-2.4, 2.6], [-.8, 1.3], [-.8, 2.6]]) { o.cyl(x, 0, z, .15, .03, mats.brass, 18); o.cyl(x, 0, z, .022, .95, mats.brass, 9); o.ball(x, .97, z, .035, mats.brass, 9, 7); k.solid(x, z, .22, .22, .9); } for (const x of [-2.4, -.8]) { const p = []; for (let i = 0; i <= 8; i++) p.push([x, .86 - Math.sin(i / 8 * PI) * .18, 1.3 + i * 1.3 / 8]); o.pipe(p, .02, mats.velvet, 7); }
      for (const [n, s, z] of [['p_lantern', 'E', 2.9], ['p_salt', 'W', -.4], ['p_street', 'N', 5.6]]) { k.sign(n, s, z, 1.35, .95, 1.4, .06, .05); } k.sign('p_health', 'N', -.9, 1.55, .7, 1.02, .05, .02); k.sign('clock', 'N', 1.6, 3.15, .5, .5, .12, .06); k.radiator('W', -3.9, 1.1);
      k.papers(1.2, .01, 2.0, 7, 2.4); k.papers(-3.8, .01, -.6, 5, 1.6); k.stain(-.4, 3.4, 1.1, 0x1a0806); k.stain(2.8, -1.6, .8, 0x1a0806); k.stool(1.9, 2.9, .4, 1); k.wax(-2.4, -3.2, .3, 5);
      o.at(1.6, 0, 4.0, .7, m => { m.box(0, 0, 0, .34, .55, .02, S(0xb08a26, P.smooth, .5), .004); m.box(0, 0, .14, .34, .53, .02, S(0xb08a26, P.smooth, .5), .004); });
    }
  },
  r_office: {
    scn: 'reel', name: 'Manager’s office', size: [6, 5], h: 3, amb: [V(.034, .030, .024), V(.018, .012, .008)], fog: [.018, .014, .009, .02], grade: { exp: 1.2, ...GR }, calm: 1,
    key: { p: [-.9, 1.7, -1.1], t: [-1.2, 0, -.2], c: V(.9, .95, .5, 4), in: .5, out: .05, range: 5 }, lights: [{ x: -.95, y: 1.35, z: -1.2, r: 3.4, c: V(1, .85, .45, 1.6) }, { x: 1.4, y: 2.4, z: 1.2, r: 5, c: LC.bulb(1.0) }, { x: -2.7, y: 1.7, z: 1.2, r: 3, c: LC.moon(.8) }],
    cams: [{ z: [-3, -2.5, 3, 2.5], p: [2.7, 2.75, -2.2], t: [-.9, .6, .4], f: 64, r: 5 }],
    build(k) {
      k.shell({ floor: RG.boards, ceil: RG.ceil, wall: S(0x5c5a40, P.wall, .88), wains: { h: 1.0, st: RG.dado, rail: mats.wood }, crown: mats.wood, W: { win: [{ at: 1.2, w: 1.2, h: 1.4, y0: 1 }] } }); const o = k.o; k.window('W', 1.2, 1, 1.2, 1.4, .3); o.rect([-2.1, .006, -1.6], [3.6, 0, 0], [0, 0, 3], [0, 1, 0], RG.carpet);
      k.tableq(-.8, -1.1, 1.9, .9, 0, 0x4a2a18); o.box(-.8, .1, -1.35, 1.7, .6, .3, S(0x4a2a18, P.wood, .5), .01); k.o.at(-.95, .74, -1.25, 0, m => { m.cyl(0, 0, 0, .09, .03, mats.brass, 14); m.rod([0, .03, 0], [0, .33, 0], .012, .012, mats.brass, 7); m.loft([{ p: [0, .33, .02], r: [.17, .06], st: S(0x2c5a34, P.smooth, .2, { e: .5 }) }, { p: [0, .41, .02], r: [.13, .03], st: S(0x2c5a34, P.smooth, .2, { e: .5 }) }], 16, 3); m.rod([-.12, .345, .02], [.12, .345, .02], .018, .018, LAMP(0xffeab0, 5), 8); }); k.papers(-.4, .75, -1.0, 8, .6); o.rect([-1.6, .752, -1.1], [.34, 0, 0], [0, 0, .25], [0, 1, 0], S(0xffffff, P.atlas, .9), AT.ledger);
      k.chair(-.8, -1.95, .1, 0x4a1c16); k.sofa(-2.2, -.6, PI / 2, 1.4, 0x3a2a1c); k.shelf(.9, 2.25, 2.6, PI, [.3, .75, 1.2, 1.65, 2.1], .34, 0x3a2214, 1, 21); k.cabinet(-1.7, 2.2, PI, .9, 1.35, .5, 0x4a4a3a);
      /* the safe */
      k.put(2.4, -1.55, -PI / 2, .75, .7, 1.05, m => { const c = S(0x2c3630, P.metal, .4, { m: .5 }); m.box(0, .08, 0, .74, .95, .68, c, .03); m.box(0, .15, .35, .60, .80, .04, S(0x34403a, P.metal, .35, { m: .5 }), .012); m.at(-.08, .60, .38, 0, q => { q.loft([{ p: [0, 0, 0], r: [.07, .07], u: [1, 0, 0], v: [0, 1, 0], st: mats.brass }, { p: [0, 0, .03], r: [.065, .065], u: [1, 0, 0], v: [0, 1, 0], st: mats.brass }], 24, 2); }); m.rod([.14, .60, .39], [.14, .60, .44], .02, .02, mats.chrome, 8); m.rod([.14, .60, .44], [.14, .44, .44], .013, .013, mats.chrome, 7); for (const a of [-1, 1]) for (const b of [-1, 1]) m.cyl(a * .3, 0, b * .28, .035, .08, mats.dark, 9); });
      k.sign('p_street', 'N', -.2, 1.35, .62, .92, .05, .04); k.sign('map', 'N', 1.3, 1.45, .9, .65, .05, .03); k.sign('clock', 'S', -.7, 2.35, .32, .32, .05, .05); k.body(.9, .5, 2.3, 'w_patronA'); k.stain(.9, .3, .7, 0x1a0806);
    }
  },
  r_aud: {
    scn: 'reel', dark: 'film', name: 'Auditorium', air: .010, size: [16, 20], h: 8, ht: (x, z) => clamp((z + 5.5) * .085, 0, 1.2), refl: 0, amb: [V(.066, .066, .072), V(.036, .030, .026)], fog: [.014, .014, .016, .016], grade: { exp: 1.3, lo: [.96, 1, .98], hi: [1.04, 1, .92], sat: .75 },
    key: { p: [.4, 6.6, 9.6], t: [0, 3.6, -9.6], c: LC.film(9), in: .955, out: .93, range: 26, on: 'film' },
    lights: [{ x: 0, y: 3.8, z: -6.6, r: 17, c: LC.film(9), on: 'film', film: 1 }, { x: -7.6, y: 2.8, z: 2, r: 5, c: LC.bulb(1.6) }, { x: 7.6, y: 2.8, z: 2, r: 5, c: LC.bulb(1.1), fl: .7 }, { x: -7.6, y: 1.9, z: -4.5, r: 4.6, c: LC.bulb(1.1) }, { x: 0, y: 3.4, z: 9.2, r: 5, c: V(.3, .9, .5, 1.2) }, { x: 0, y: 6.2, z: 1, r: 18, c: LC.bulb(9), on: 'house' }, { x: 7.6, y: 1.9, z: -5, r: 4.2, c: V(.3, .9, .5, .9) }, { x: 0, y: .75, z: -3.2, r: 4.6, c: LC.bulb(.62) }, { x: 0, y: 1.2, z: 3.0, r: 4.6, c: LC.bulb(.62) }],
    cams: [{ z: [-8, 4, 8, 10], p: [5.8, 5.6, 1.4], t: [-.6, 1.6, 8.4], f: 60, r: 5 }, { z: [-8, -4.4, 0, 4], p: [-1.2, 4.4, -7.0], t: [-4.4, 1.0, 2.0], f: 62, r: -4 }, { z: [0, -4.4, 8, 4], p: [7.3, 2.6, 6.4], t: [1.4, 1.5, -5.5], f: 62, r: 4 }, { z: [-8, -10, 8, -4.4], p: [6.8, 3.9, -3.4], t: [-2.6, .8, -7.6], f: 62, r: 4 }],
    build(k) {
      const o = k.o, H = this.ht, fl = S(0x3a201a, P.carpet, .95); k.shell({ ceil: S(0x2a2420, P.wall, .95), wall: RG.red, wains: { h: 2.0, st: RG.dado, rail: mats.brass }, crown: mats.wood });
      /* raked floor in strips */
      for (let i = 0; i < 40; i++) { const z0 = -10 + i * .5, z1 = z0 + .5, y0 = H(0, z0), y1 = H(0, z1); o.rect([-8, y0, z0], [16, 0, 0], [0, y1 - y0, .5], [0, 1, -.08], fl); }
      /* the screen, stage lip and curtains */
      o.box(0, 0, -9.3, 13.6, .9, 1.4, S(0x2e2014, P.plank, .5), .03); k.solid(0, -9.3, 13.6, 1.4, 1); k.o.rect([-5, 1.7, -9.55], [10, 0, 0], [0, 5.2, 0], [0, 0, 1], S(0x6a6862, P.plain, .95)); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) o.rod([s * (5.2 + i * .19), .9, -9.25 + (i % 2) * .16], [s * (5.2 + i * .19), 7.6, -9.25 + (i % 2) * .16], .13, .13, mats.velvet, 9); for (let i = 0; i < 26; i++) o.rod([-6.7 + i * .535, 6.9 + (i % 2) * .06, -9.1], [-6.7 + i * .535, 8, -9.1], .24, .24, mats.velvet, 8); o.box(0, 6.86, -9.0, 14, .1, .1, mats.brass, .02);
      /* seats: two blocks either side of a centre aisle and side aisles */
      const rows = [-4.6, -3.4, -2.2, -1.0, .2, 1.4, 2.6, 3.8, 5.0]; for (const z of rows) for (const s of [-1, 1]) if (!(z === .2 && s < 0)) k.seats(s * 3.85, z, 9, H(0, z)); k.seats(-4.7, .2, 6, H(0, .2)); k.body(-1.9, .55, .4, 'w_patronC', 1);
      /* the little lamps that stop people falling down the aisles */
      for (const z of rows) for (const s of [-1, 1]) for (const [x, q] of [[1.31, -1], [6.39, 1]]) if (!(z === .2 && s < 0 && x < 2)) { o.box(s * x, H(0, z) + .13, z + .06, .05, .07, .15, mats.dark, .012); o.box(s * (x + q * .03), H(0, z) + .145, z + .06, .012, .03, .10, LAMP(0xffa850, 5), .004); }
      for (const s of [-1, 1]) for (const z of [-7, -2, 3, 8]) { o.box(s * 7.8, 0, z, .35, 7.4, .5, S(0x6a4a34, P.wall, .8), .05); o.box(s * 7.74, 2.0, z, .5, .16, .62, mats.brass, .03); } k.sconce('W', 2, 2.7, 4); k.sconce('E', 2, 2.7, 3); k.sconce('W', -4.5, 1.8, 3); k.sign('exit', 'E', -5, 2.6, .7, .28, 1.6); k.sign('s_stage', 'W', -5.9, 1.5, .5, .14, .05);
      /* balcony lip with the projector port */
      o.box(0, 4.4, 9.5, 16, .5, 1.0, S(0x4a2f1c, P.wood, .5), .04); o.box(0, 5.7, 9.95, 1.2, .4, .1, mats.black, .01); o.box(.4, 5.78, 9.9, .22, .22, .06, LAMP(0xe8f0ff, 6), .01);
      for (const [x, z] of [[-6.2, 6.8], [5.6, 7.6]]) k.stool(x, z, .8, 1); k.papers(0, H(0, 2) + .01, 2, 6, 3); k.stain(.3, -5.6, 1.4, 0x1a0806); k.wax(6.4, -6.4, .5, 8);
    }
  },
  r_mezz: {
    scn: 'reel', name: 'Mezzanine café', size: [13, 7], h: 3.2, amb: [V(.036, .030, .024), V(.018, .012, .008)], fog: [.020, .015, .010, .022], grade: { exp: 1.2, ...GR },
    key: { p: [-2.4, 3.0, .6], t: [-2.4, 0, .3], c: LC.bulb(4), in: .75, out: .3, range: 6 }, lights: [{ x: -2.4, y: 2.0, z: .6, r: 5, c: LC.bulb(1.5) }, { x: 3.4, y: 2.0, z: .4, r: 5, c: LC.bulb(1.4), fl: .5 }, { x: 1.4, y: 2.3, z: -3, r: 3, c: V(1, .15, .08, 1.6) }, { x: -5.6, y: 1.8, z: 1.4, r: 3.4, c: LC.bulb(.9) }, { x: 0, y: 1.6, z: 3.2, r: 4, c: LC.moon(.8) }],
    cams: [{ z: [-6.5, -3.5, -1, 3.5], p: [.4, 2.9, 3.0], t: [-4.0, .6, -.6], f: 58, r: -4 }, { z: [-1, -3.5, 6.5, 3.5], p: [-1.6, 1.0, 2.9], t: [3.6, 1.2, -1.8], f: 60, r: 3 }],
    build(k) {
      const o = k.o, win = [-3.4, 0, 3.4].map(x => ({ at: x, w: 1.9, h: 1.7, y0: .9 })); k.shell({ floor: RG.boards, ceil: RG.ceil, wall: RG.paper, wains: { h: 1.05, st: RG.dado, rail: mats.wood }, crown: mats.wood, S: { win } }); for (const w of win) k.window('S', w.at, .9, 1.9, 1.7, .3);
      o.rect([-6.5, .006, .5], [13, 0, 0], [0, 0, 1.6], [0, 1, 0], RG.carpet); k.pend(-2.4, .6, 2.1, 3.2, 6); k.pend(3.4, .4, 2.1, 3.2, 5); o.box(1.4, 2.4, -3.42, .22, .14, .1, S(0xff2010, P.smooth, .4, { e: 4 }), .02);
      for (const [x, z] of [[-3.6, -.6], [-1.2, -1.2], [3.4, -.6], [4.9, -2.3]]) k.table(x, z); for (const [x, z, r, t] of [[-3.0, -.4, 1.4], [-4.3, -.7, -1.5], [-1.2, -.5, 0, 1], [-1.3, -1.95, PI], [3.0, -1.2, 2.6], [4.0, -.3, 1.2], [5.6, -2.4, 1.6], [2.0, .2, 2, 1]]) k.stool(x, z, r, t); for (const [x, z] of [[-3.55, -.7], [3.3, -.5]]) { o.cyl(x, .74, z, .05, .07, mats.white, 12); o.cyl(x + .15, .737, z + .1, .08, .01, mats.white, 16); }
      k.counter(-3.0, -2.9, 4.2, .7, 0, 0x3a2214); o.at(-4.3, 1.05, -2.95, 0, m => { m.box(0, 0, 0, .55, .45, .4, S(0x8a8c86, P.metal, .22, { m: .9 }), .03); for (const s of [-1, 1]) m.rod([s * .12, .2, .2], [s * .12, .1, .3], .016, .014, mats.black, 7); m.cyl(0, .45, 0, .1, .1, mats.brass, 14); }); k.shelf(-3.0, -3.36, 3.6, 0, [1.3, 1.65, 2.0], .22, 0x3a2214, 1, 31); for (let i = 0; i < 6; i++) o.cyl(-2.4 + i * .13, 1.05, -2.9 + (i % 2) * .1, .035, .09, mats.white, 10);
      k.sign('p_salt', 'N', 4.0, 1.2, .8, 1.18, .05, .04); k.sign('p_lantern', 'N', .1, 1.2, .8, 1.18, .05, .04); k.radiator('S', -1.7, .9); k.papers(.4, .012, .6, 6, 2); k.stain(2.2, -1.4, .8, 0x1a0806); k.sofa(-5.95, -1.6, PI / 2, 1.7);
    }
  },
  r_wash: {
    scn: 'reel', name: 'Cloakroom', size: [7, 6], h: 2.9, wet: .35, refl: 1, amb: [V(.034, .038, .032), V(.018, .018, .014)], fog: [.014, .016, .012, .02], grade: { exp: 1.2, lo: [.96, 1.04, .9], hi: [1.02, 1.04, .88], sat: .75 },
    key: { p: [.4, 2.8, .4], t: [.4, 0, .4], c: LC.tube(3), in: .7, out: .2, range: 5 }, lights: [{ x: .4, y: 2.4, z: .4, r: 6, c: LC.tube(1.5), fl: .8 }, { x: -2.4, y: 1.9, z: 2.6, r: 2.6, c: LC.bulb(.9) }],
    cams: [{ z: [-3.5, -3, 3.5, 3], p: [-3.2, 2.7, -2.6], t: [.8, .5, .6], f: 66, r: -6 }],
    build(k) {
      const o = k.o, tl = S(0x9a9a80, P.tile, .25); k.shell({ floor: S(0x6a6858, P.tile, .3), ceil: S(0x6a6652, P.wall, .95), wall: S(0x8a8468, P.wall, .9), wains: { h: 1.5, st: tl, rail: S(0x3a4a3a, P.tile, .3) } }); k.tube(.4, 2.84, .4, 1.4, 'x', 3.4, 0xeaf2c8);
      for (let i = 0; i < 3; i++) k.sink(-1.4 + i * .95, -2.72, 0); k.mirror('N', -.45, 1.25, 2.7, .9); k.t.rect([-.9, 1.3, -2.955], [.5, 0, 0], [0, .7, 0], [0, 0, 1], S(0xd8e0d0, P.glass, .05, { a: .2 }));
      /* stalls */
      for (let i = 0; i < 4; i++) { const z = -1.3 + i * 1.05; o.box(2.75, .15, z - .5, 1.5, 1.85, .04, S(0x3e4a3c, P.wood, .5), .01); if (i < 3) { o.at(2.02, .15, z - .48, i === 1 ? -.9 : -.12, m => m.box(0, 0, .43, .035, 1.8, .84, S(0x46543f, P.wood, .5), .01)); o.lathe(3.0, z, [[.14, 0], [.13, .2], [.19, .36], [.20, .40], [.15, .41], [.12, .3]], S(0xb0ad9a, P.smooth, .2), 18); o.box(3.34, .4, z, .2, .4, .42, S(0xb0ad9a, P.smooth, .2), .04); } } k.solid(2.75, -1.29, 1.5, 1.02, 2); k.solid(2.75, .80, 1.5, 1.10, 2); k.solid(2.75, 1.85, 1.5, .04, 2); k.solid(3.2, -.25, .56, .44, .5);
      k.sofa(-2.0, 2.55, PI, 1.6, 0x5a4a3a); k.cabinet(.6, 2.72, PI, .8, 1.7, .42, 0x4a5448); k.radiator('W', -1.2, .8); k.stain(.3, .8, .9, 0x1a0806); k.papers(-1, .012, .4, 4, 1); k.sign('p_health', 'S', -.6, 1.55, .55, .8, .05, .02);
    }
  },
  r_booth: {
    scn: 'reel', name: 'Projection booth', size: [7, 5.2], h: 2.8, amb: [V(.030, .026, .022), V(.016, .012, .008)], fog: [.016, .013, .009, .028], grade: { exp: 1.2, ...GR },
    key: { p: [-.4, 2.7, .8], t: [-.2, 0, -.2], c: LC.bulb(3.6), in: .7, out: .2, range: 5 }, lights: [{ x: -.4, y: 2.2, z: .8, r: 5, c: LC.bulb(1.3) }, { x: .5, y: 1.4, z: -1.5, r: 3, c: LC.film(2.4), on: 'film', fl: .3, film: 1 }, { x: -3.2, y: 2.6, z: -.6, r: 3.2, c: LC.moon(1.3) }, { x: 2.8, y: 1.8, z: -1.8, r: 2.6, c: LC.red(1.2) }],
    cams: [{ z: [-3.5, -2.6, 3.5, 2.6], p: [3.2, 2.55, -2.3], t: [-1.2, .75, .5], f: 66, r: 6 }],
    build(k) {
      const o = k.o; k.shell({ floor: RG.conc, ceil: RG.conc, wall: RG.dirty, wains: { h: 1.3, st: S(0x3e4636, P.wall, .7), rail: mats.dark } }); k.bulb(-.4, .8, 2.3, 2.8, 6);
      const proj = (x, on) => k.put(x, -1.35, PI, .6, 1.3, 1.6, m => { const c = S(0x3b4a41, P.smooth, .33, { m: .3 }), d = mats.dark; m.lathe(0, 0, [[.26, 0], [.24, .05], [.09, .12], [.08, .75]], d, 14); m.box(0, .75, -.05, .34, .50, .52, c, .03); m.box(0, .82, -.55, .42, .44, .55, c, .05); m.cyl(0, 1.26, -.55, .08, .28, d, 12); m.rod([0, 1.0, .2], [0, 1.0, .42], .05, .06, mats.brass, 14); if (on) m.rod([0, 1.0, .42], [0, 1.0, .43], .045, .045, LAMP(0xe0ecff, 7), 12); for (const [y, z] of [[1.55, .12], [.48, .16]]) { m.rod([-.05, y, z], [.05, y, z], .25, .25, S(0x1c1814, P.smooth, .3), 24); } m.box(.19, .85, -.05, .02, .2, .2, S(0x1a1612, P.smooth, .1, { e: .1 }), .004); }); proj(.5, 1); proj(-1.1, 0);
      for (const x of [.5, -1.1]) o.box(x, .9, -2.56, .36, .3, .08, mats.black, .01); k.shelf(2.76, 2.28, 1.3, PI, [.25, .7, 1.15, 1.6], .42, 0x4a4a3e, 0); for (let i = 0; i < 9; i++) o.at(2.30 + (i % 3) * .42, [.28, .73, 1.18][i / 3 | 0] + .16, 2.28, 0, m => m.rod([-.03, 0, 0], [.03, 0, 0], .17, .17, S([0x6a6a5a, 0x5a3a2a, 0x3a4a4a][i % 3], P.metal, .45, { m: .5 }), 18)); k.tableq(-2.5, 1.6, 1.5, .75, 0, 0x4a3420); k.papers(-2.5, .75, 1.6, 4, .5); o.cyl(-2.9, .74, 1.6, .16, .03, mats.steel, 20); k.stool(-1.4, 1.4, 1.9); k.cabinet(3.15, -.2, -PI / 2, .8, 1.8, .45, 0x6a2a1e); k.sign('s_booth', 'E', -1.3, 1.7, .6, .14, .1); k.sign('p_street', 'W', 1.2, 1.4, .55, .8, .05, .02);
      o.box(-3.1, 2.72, -.6, .8, .08, .9, mats.dark, .01); o.rect([-3.45, 2.7, -1.0], [.7, 0, 0], [0, 0, .8], [0, -1, 0], S(0x26303c, P.smooth, .4, { e: .6 }));
    }
  },
  r_stage: {
    scn: 'reel', name: 'Behind the screen', size: [14, 6], h: 7, amb: [V(.032, .029, .026), V(.017, .014, .011)], fog: [.012, .010, .008, .030], grade: { exp: 1.3, ...GR },
    key: { p: [-3.5, 4.6, .4], t: [-3.5, 0, 0], c: LC.bulb(5), in: .85, out: .5, range: 8 }, lights: [{ x: -3.5, y: 2.9, z: .4, r: 5.5, c: LC.bulb(1.3) }, { x: 4.6, y: 2.4, z: -.4, r: 5, c: LC.bulb(1.3), fl: .5 }, { x: .75, y: 2.2, z: -1.75, r: 4.4, c: LC.bulb(2.6), on: 'winch' }, { x: 0, y: 3.8, z: 2.6, r: 7, c: LC.film(1.6), on: 'film', fl: .3, film: 1 }],
    cams: [{ z: [-7, -3, 0, 3], p: [-.4, .45, 2.5], t: [-5.2, 1.5, -.6], f: 62, r: 4 }, { z: [0, -3, 7, 3], p: [.4, 4.8, 2.4], t: [4.4, .4, -.8], f: 60, r: -5 }],
    build(k) {
      const o = k.o; k.shell({ floor: S(0x3e2f20, P.plank, .6), ceil: S(0x1a1612, P.plank, .9), wall: RG.brick, base: 0 }); o.rect([5, 1.6, 2.9], [-10, 0, 0], [0, 5.2, 0], [0, 0, -1], S(0x6a675c, P.plain, .95)); for (const x of [-5.2, 5.2]) o.box(x, 0, 2.7, .14, 7, .14, mats.wood, .01); for (let i = 0; i < 6; i++) o.box(-5 + i * 2, 1.4, 2.82, .06, 5.4, .06, mats.wood, .008); o.box(0, 1.35, 2.8, 10.4, .1, .1, mats.wood, .01);
      k.pend(-3.5, .4, 3.0, 7, 6); k.pend(4.6, -.4, 2.5, 7, 6); for (let i = 0; i < 9; i++) o.rod([-6 + i * 1.5, 7, -2.7], [-6 + i * 1.5, 1.1 + (i % 3) * .3, -2.75], .012, .012, S(0x6a5a3e, P.cloth, .95), 5); o.box(0, 1.05, -2.8, 12.4, .12, .16, mats.wood, .02);
      /* old scenery flats, horn speakers, crates, winch */
      o.at(-2.2, 0, -2.3, .12, m => { m.box(0, 0, 0, 2.4, 3.2, .06, S(0x4a5a4a, P.wall, .9), .01); m.box(.3, .5, .035, .9, 1.4, .02, S(0x8a7a4a, P.wall, .9), .01); }, -.08); k.solid(-2.2, -2.4, 2.4, .5, 3); k.put(1.5, 1.9, PI, 1.7, .9, 2.2, m => { m.box(0, 0, 0, 1.6, 1.1, .8, S(0x2c2a24, P.wood, .6), .02); for (const s of [-1, 1]) m.loft([{ p: [s * .4, 1.65, -.3], r: [.12, .1], u: [1, 0, 0], v: [0, 1, 0], st: mats.dark }, { p: [s * .4, 1.65, .4], r: [.38, .5], u: [1, 0, 0], v: [0, 1, 0], st: mats.black }], 14, 1); }); k.crate(3.0, -2.2, .9, .8, .1); k.crate(3.1, -2.2, .6, .5, .5, .8); k.crate(4.1, -2.3, .7, .6, -.2); k.crate(-6.2, -1.9, .9, .9, .2); k.drum(5.9, 2.2, 0x4a4a36);
      k.put(-.2, -2.3, 0, .8, .6, 1.1, m => { m.box(0, 0, 0, .7, .1, .5, mats.dark, .01); for (const s of [-1, 1]) m.box(s * .3, .1, 0, .06, .8, .3, mats.dark, .01); m.box(-.52, .1, 0, .30, .46, .36, S(0x4a5248, P.metal, .5, { m: .3 }), .03); for (let i = 0; i < 6; i++) m.box(-.52, .16 + i * .06, .185, .26, .02, .012, mats.dark, .003); }); o.rod([-.2, .84, -2.36], [-.2, 6.9, -2.78], .009, .009, mats.steel, 6); o.box(-.2, 6.5, -2.86, .22, .30, .16, mats.dark, .02); o.at(.52, 1.12, -2.96, 0, m => { m.rect([-.12, 0, .004], [.24, 0, 0], [0, .18, 0], [0, 0, 1], S(0xffffff, P.atlas, .9), AT.b_card); }); k.papers(2, .012, .4, 4, 2); k.body(-5.6, .9, 1.2, 'w_usher'); k.stain(-5.4, 1.0, .9, 0x1a0806); k.wax(5.2, .8, .4, 7);
    }
  },
  r_boil: {
    scn: 'reel', name: 'Cellar', size: [9, 8], h: 2.7, wet: .5, refl: 1, amb: [V(.033, .028, .022), V(.018, .013, .009)], ambOn: [V(.036, .032, .024), V(.018, .014, .010)], fog: [.012, .009, .006, .035], grade: { exp: 1.3, ...GR }, dark: 'power',
    key: { p: [1.2, 2.6, -.6], t: [1.2, 0, -.6], c: LC.bulb(4), in: .7, out: .25, range: 5, on: 'power' }, lights: [{ x: 2.2, y: .9, z: -2.6, r: 5, c: LC.fire(2.6), pulse: 2.2 }, { x: -1.6, y: 1.6, z: -3.6, r: 2.4, c: LC.red(1.6), off: 'power', pulse: 1.4 }, { x: -1.5, y: 2.25, z: -3.05, r: 3.4, c: LC.bulb(2.0), on: 'power' }, { x: 1.2, y: 2.2, z: -.6, r: 6, c: LC.bulb(1.6), on: 'power' }, { x: -3.4, y: 2.0, z: 2, r: 3, c: LC.bulb(.7) }],
    cams: [{ z: [-4.5, -4, 0, 4], p: [-4.1, 2.2, -2.2], t: [-.9, .6, 2.0], f: 66, r: -5 }, { z: [0, -4, 4.5, 4], p: [-.6, .6, 3.6], t: [2.6, 1.2, -1.8], f: 62, r: 4 }],
    build(k) {
      const o = k.o; k.shell({ floor: RG.conc, ceil: S(0x4a4436, P.plank, .9), wall: RG.brick, base: 0 }); for (const x of [-2.2, .8, 3.4]) o.box(x, 2.45, 0, .2, .25, 8, mats.wood, .02); k.bulb(1.2, -.6, 2.2, 2.7, 5);
      /* boiler */
      k.put(2.6, -2.7, 0, 1.9, 1.7, 2, m => { const c = S(0x4a3426, P.metal, .6, { m: .3 }); m.loft([-.8, -.75, .75, .8].map((z, i) => ({ p: [0, 1.0, z], r: [i % 3 ? .85 : .78, i % 3 ? .85 : .78], u: [1, 0, 0], v: [0, 1, 0], st: c })), 26, 3); for (const z of [-.5, 0, .5]) m.loft([z - .03, z + .03].map(q => ({ p: [0, 1.0, q], r: [.875, .875], u: [1, 0, 0], v: [0, 1, 0], st: mats.rust })), 26, 0); m.box(0, 0, 0, 1.5, .3, 1.4, S(0x5a3a2a, P.brick, .9), .02); m.box(0, .55, .81, .62, .5, .05, mats.dark, .02); m.box(0, .66, .84, .40, .18, .02, S(0xff7a20, P.smooth, .5, { e: 4 }), .01); m.box(.3, .8, .85, .05, .2, .05, mats.steel, .008); }); k.runs([[2.6, 1.85, -2.9], [2.6, 2.4, -2.9], [-4.4, 2.4, -2.9]], .08); k.runs([[3.3, 1.5, -3.6], [4.3, 1.5, -3.6], [4.3, 1.5, 3.9]], .05); k.runs([[-4.3, 2.2, -3.8], [-4.3, 2.2, 3.8]], .06, 0x6a5a3a);
      /* main board */
      o.box(-1.6, .85, -3.93, 1.3, 1.0, .13, S(0x3a4038, P.metal, .5, { m: .3 }), .02); o.box(-.72, 1.0, -3.9, .24, .56, .16, S(0x3a4038, P.metal, .5, { m: .3 }), .02); k.runs([[-1.6, 1.85, -3.9], [-1.6, 2.65, -3.9]], .03, 0x2a2a24);
      k.shelf(-4.15, -.6, 2.4, PI / 2, [.3, .85, 1.4, 1.9], .45, 0x4a4032, 1, 5); k.put(3.6, 2.4, 0, 1.6, 2.0, 1.0, m => { for (let i = 0; i < 40; i++) { const a = i * 2.4, r = Math.sqrt(i / 40) * .85; m.ball(Math.cos(a) * r * .9, .62 * (1 - r) + .02, Math.sin(a) * r, .13 + (i % 3) * .03, mats.coal, 7, 5, .8); } }); k.crate(-1.5, 3.3, .8, .7, .2); k.crate(-.6, 3.4, .6, .5, -.3); k.drum(1.1, 3.4, 0x5a4a2a); k.stain(.2, .8, 1.2, 0x0a0806); k.wax(-3.2, 3.3, .4, 7); k.drips('S', -3.2, 1.5, .7, 6); k.papers(-1.6, .012, -2.6, 3, .8);
    }
  },
  r_roof: {
    scn: 'reel', name: 'Roof', size: [16, 11], h: 6, out: 1, open: 1, wet: .9, refl: 1, amb: [V(.074, .084, .098), V(.034, .030, .028)], fog: [.020, .024, .030, .018], grade: { exp: 1.2, lo: [.95, 1, 1.02], hi: [1.06, 1, .9], sat: .8 },
    key: { p: [5, 11, -4], t: [0, 0, 1], c: LC.moon(3.4), in: .86, out: .7, range: 24 }, lights: [{ x: -2, y: 3.2, z: 3.9, r: 8, c: V(1, .45, .25, 3.2), fl: .4, on: 'neon', off: 'signdown' }, { x: 3.4, y: 3.2, z: 3.9, r: 7, c: V(1, .45, .25, 3.0), on: 'neon', off: 'signdown' }, { x: .7, y: 2.6, z: 6.4, r: 12, c: LC.sod(5.5) }, { x: -4.4, y: 1.75, z: 4.55, r: 7.5, c: LC.bulb(4.2), fl: .12, on: 'power', off: 'signdown' }, { x: 7.4, y: 2.4, z: 1, r: 4.5, c: LC.bulb(1.7) }, { x: 0, y: .5, z: 7.5, r: 9, c: LC.sod(2.4) }, { x: -3.6, y: 1.5, z: -2.4, r: 6.5, c: LC.film(3.4), on: 'film', fl: .3 }],
    cams: [{ z: [1, -5.5, 8, 5.5], p: [-1.6, 4.6, -4.8], t: [4.4, .6, 1.4], f: 60, r: -6 }, { z: [-8, -5.5, 1, .4], p: [2.4, .6, 1.2], t: [-5.0, 1.8, -2.4], f: 62, r: 4 }, { z: [-8, .4, 1, 5.5], p: [-7.4, 3.9, -2.2], t: [-1.6, .9, 3.6], f: 60, r: 5 }],
    build(k) {
      const o = k.o, tar = S(0x33322e, P.concrete, .6), br = RG.brick; k.grid(-8, -5.5, 16, 11, 0, tar, 1); for (let i = 0; i < 6; i++) o.box(-8 + i * 3.2, .0, 0, .04, .012, 11, S(0x1c1b18, P.smooth, .5), .004);
      /* parapet; higher blocks at the back */
      o.box(0, 0, 5.4, 16, .75, .3, br, .02); o.box(0, .75, 5.4, 16.1, .08, .42, RG.conc, .02); o.box(0, 0, -5.4, 16, 1.0, .3, br, .02); o.box(0, 1.0, -5.4, 16.1, .08, .42, RG.conc, .02); for (const s of [-1, 1]) { o.box(s * 7.9, 0, s > 0 ? 3.9 : 3.9, .3, .75, 3.2, br, .02); o.box(s * 7.9, 0, -2.6, .3, .9, 5.6, br, .02); } k.solid(0, 5.35, 16, .5, .8); k.solid(0, -5.35, 16, .5, 1);
      /* stair head with the ladder hatch */
      o.box(8.6, 0, 1, 1.4, 2.6, 2.6, br, .02); o.box(8.6, 2.6, 1, 1.7, .1, 2.9, RG.conc, .02); k.sconce('E', 2.2, 2.1, 5); o.box(7.88, 0, 1, .06, 2.1, 1.0, S(0x3a4038, P.metal, .5, { m: .3 }), .01);
      /* skylight over the auditorium, water tank, vents, chimney */
      k.put(-3.6, -2.4, 0, 3.0, 1.8, 1.0, m => { m.box(0, 0, 0, 3.0, .45, 1.8, br, .02); for (const s of [-1, 1]) m.at(0, .45, 0, 0, q => { q.box(0, 0, s * .45, 3.0, .04, 1.05, S(0x4a5a58, P.smooth, .1, { e: .35 }), .01); for (let i = 0; i < 6; i++) q.box(-1.45 + i * .58, .03, s * .45, .05, .04, 1.05, mats.dark, .006); }, s * .52); }); k.put(4.6, -3.4, 0, 2.2, 2.2, 3.6, m => { for (const a of [-1, 1]) for (const b of [-1, 1]) m.box(a * .85, 0, b * .85, .12, 1.5, .12, mats.dark, .01); m.lathe(0, 0, [[1.1, 1.5], [1.1, 3.2], [1.0, 3.25], [.1, 3.7]], S(0x4a3a2a, P.plank, .8), 22); for (const y of [1.8, 2.4, 3.0]) m.loft([y, y + .05].map(q => ({ p: [0, q, 0], r: [1.12, 1.12], st: mats.dark })), 22, 0); }); for (const [x, z] of [[1.2, -4.2], [-6.6, -4.0], [-6.9, .2]]) k.put(x, z, 0, .5, .5, 1.1, m => { m.cyl(0, 0, 0, .16, .8, mats.steel, 14); m.lathe(0, 0, [[.26, .78], [.24, .95], [.05, 1.02]], mats.steel, 14); });
      /* the sign, seen from behind: lattice and backs of the letters. The letters themselves are drawn as moving scenery so they can fall */
      k.solid(.7, 4.6, 8.6, .5, 1.2); o.rod([-4.4, 0, 4.7], [-4.4, 1.72, 4.7], .028, .028, mats.dark, 8); o.cyl(-4.4, 0, 4.7, .11, .03, mats.dark, 14); o.rod([-4.4, 1.70, 4.7], [-4.4, 1.70, 4.52], .018, .018, mats.dark, 7); o.ball(-4.4, 1.66, 4.50, .055, LAMP(0xffd8a0, 9), 14, 10, 1.2); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; o.pipe([[-4.4 + Math.cos(a) * .03, 1.74, 4.50 + Math.sin(a) * .03], [-4.4 + Math.cos(a) * .085, 1.68, 4.50 + Math.sin(a) * .085], [-4.4 + Math.cos(a) * .07, 1.58, 4.50 + Math.sin(a) * .07], [-4.4, 1.56, 4.50]], .004, mats.dark, 5); }
      k.crate(2.4, -4.4, .7, .6, .3); k.papers(-1, .012, .6, 5, 4); k.stain(1.6, 1.4, 1.3, 0x14100c); k.wax(-5.2, 2.2, .4, 6); k.rubble(6.6, -.9, .5, 8);
      /* the street: lit windows across the way */
      const rg = mulberry(12); for (let i = 0; i < 9; i++) house(k.f, rg, -20 + i * 5, -9, 18 + (i % 3) * 1.1, PI, 4.85, 5, 4 + (rg() * 3 | 0), { up: 1.5, lit: .24, shop: 1 }); for (let i = 0; i < 8; i++) { house(k.f, rg, -21 + i * 6, -9, -18 - (i % 2) * 1.2, 0, 5.8, 5, 4 + (rg() * 3 | 0), { up: .4, lit: .16 }); house(k.f, rg, i % 2 ? 19 : -19, -9, -14 + i * 4.2, i % 2 ? -PI / 2 : PI / 2, 7.6, 5, 4 + (rg() * 3 | 0), { up: .5, lit: .18 }); }
      /* and the rest of Halloway, going away over the roofs */
      for (let i = 0; i < 13; i++) { house(k.f, rg, -58 + i * 9.6, -9, 38 + rg() * 9, PI, 8.6, 6, 5 + (rg() * 4 | 0), { far: 1, lit: .22, up: .5 }); if (i < 11) house(k.f, rg, -50 + i * 10, -9, -40 - rg() * 9, 0, 8.6, 6, 5 + (rg() * 4 | 0), { far: 1, lit: .20, up: .5 }); } k.f.rect([-60, -9, -50], [120, 0, 0], [0, 0, 100], [0, 1, 0], S(0x15171a, P.concrete, .5)); for (let i = 0; i < 7; i++) { const x = -21 + i * 7; o.rod([x, -9, 12.4], [x, -4.6, 12.4], .06, .05, mats.dark, 7); o.ball(x, -4.5, 12.4, .16, LAMP(0xffa850, 6), 8, 6); }
    }
  },
  r_alley: {
    scn: 'reel', name: 'Tanner’s Alley', size: [20, 7], h: 7, out: 1, open: 1, wet: 1, refl: 1, amb: [V(.040, .046, .054), V(.018, .016, .015)], fog: [.018, .021, .026, .016], air: .0125, grade: { exp: 1.25, lo: [.97, 1, 1], hi: [1.08, 1, .88], sat: .8 },
    key: { p: [4, 6, 0], t: [3.6, 0, 0], c: LC.sod(6), in: .8, out: .4, range: 9 }, lights: [{ x: 4, y: 4.2, z: -2.6, r: 7, c: LC.sod(2.2) }, { x: -3.4, y: 3.6, z: 2.8, r: 6, c: LC.sod(1.8), fl: .6 }, { x: -9.4, y: 1.4, z: 0, r: 8, c: V(1, .85, .6, 3) }, { x: -9, y: 3.4, z: 0, r: 7, c: V(1, .2, .1, 1.4), pulse: 1.5 }],
    cams: [{ z: [1.5, -3.5, 10, 3.5], p: [-.8, .55, 1.3], t: [6.6, 1.55, -1.4], f: 60, r: -4 }, { z: [-4, -3.5, 1.5, 3.5], p: [3.6, 4.4, -2.9], t: [-2.4, .4, .6], f: 58, r: 5 }, { z: [-10, -3.5, -4, 3.5], p: [-3.2, 1.2, -2.9], t: [-9, 1.3, 1.0], f: 60, r: -3 }],
    build(k) {
      const o = k.o; k.grid(-13, -3.5, 26, 7, 0, S(0x35322c, P.tile, .5), 1); for (const s of ['N', 'S']) k.wall(s, RG.brick, { base: 0 }); k.wall('E', RG.brick, { base: 0 }); for (const [x, y, s] of [[6.5, 3, 'N'], [2, 3.2, 'N'], [-3, 3, 'N'], [5, 3, 'S'], [-1, 3.2, 'S'], [-6, 3, 'S']]) { litWin(o, (x * 7 % 3 | 0) ? -1 : Math.abs(x * 3) % 6 | 0, x, y, s === 'N' ? -3.49 : 3.49, 1.0, 1.45, s === 'N' ? 0 : PI, 1.5); }
      /* fire escape */
      for (let i = 0; i < 3; i++) o.box(8.2, 2.6 + i * 2.2, -2.9, 3.2, .06, 1.1, mats.dark, .01); k.rail(6.6, -2.35, 9.8, -2.35, 2.6, .9, mats.dark, 0); for (let i = 0; i < 9; i++) o.box(6.4 - i * .25, 2.4 - i * .28, -2.9, .3, .04, .9, mats.dark, .008); for (const x of [6.7, 9.7]) o.rod([x, 0, -2.4], [x, 7, -2.4], .03, .03, mats.dark, 7);
      for (const [x, z] of [[4, -3.3], [-3.4, 3.3]]) { o.pipe([[x, 4.4, z], [x, 4.6, z * .85], [x, 4.4, z * .78]], .03, mats.dark, 7); o.at(x, 4.2, z * .78, 0, m => m.lathe(0, 0, [[.2, 0], [.16, .12], [.05, .2]], mats.dark, 14)); o.ball(x, 4.18, z * .78, .07, LAMP(0xffb060, 8), 10, 8); }
      /* skips, bins, crates, a parked van */
      k.put(1.0, 2.6, 0, 1.9, 1.2, 1.3, m => { m.loft([[0, .8, .5], [.1, .85, .55], [1.15, .95, .6], [1.2, .98, .62]].map(([y, a, b]) => ({ p: [0, y, 0], r: [a, b], k: 5, st: S(0x3a4a34, P.metal, .6, { m: .3 }) })), 24, 3); m.box(0, 1.2, -.1, 1.9, .06, 1.1, S(0x2a3426, P.metal, .6), .02); }); k.put(-1.2, -2.8, 0, .7, .7, 1, m => { m.cyl(0, 0, 0, .28, .8, mats.steel, 16); m.lathe(0, 0, [[.31, .8], [.28, .88], [.06, .92]], mats.steel, 16); }); k.put(-.4, -2.9, 0, .7, .7, 1, m => m.cyl(0, 0, 0, .28, .8, mats.steel, 16)); k.crate(4.6, 2.9, .8, .7, .2); k.crate(5.5, 2.8, .7, .6, -.3); k.crate(4.9, 2.9, .6, .5, .5, .7); k.stain(3, .4, 1.4, 0x0a0806); k.papers(0, .012, .6, 9, 5); k.sign('p_health', 'S', 3.0, 1.2, .7, 1.0, .05, .02); k.sign('p_health', 'N', -6, 1.2, .7, 1.0, .05, .02); k.sign('exit', 'N', 4, 2.4, .6, .24, 1.2); o.box(4, 0, -3.44, 1.1, 2.1, .1, S(0x4d554a, P.metal, .5, { m: .3 }), .01); k.body(-5.6, 2.2, 1.9, 'w_patronB', 2); k.body(2.2, -2.2, .3, 'w_patronC', 3);
      /* street end: glow and a wall of parked cars */
      for (const s of [-1, 1]) o.box(-14.5, 0, s * 6, 5, 8, 5, RG.brick, .02); { const rg = mulberry(44); for (let i = 0; i < 5; i++) house(k.f, rg, -18, 0, -10.4 + i * 5.2, PI / 2, 5.0, 5, 4 + (i % 2), { up: .9, lit: .3, shop: 1 }); }
    }
  }
});
