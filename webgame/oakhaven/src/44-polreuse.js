/* ---------- the rest of the station, and what is under it: rooms that have been somewhere else before ---------- */
const BOTH = ['hale', 'brandt'], GY = { exp: 1.24, lo: [.95, 1, 1.02], hi: [1.07, 1.01, .88], sat: .78 };
/* a window with bars over it, seen from the street. e: how much light is behind it */
const barwin_ = (k, side, s, y, w, h, e, c = 0xffcf8a) => k.on(side, s, y, m => {
  const fr = PD.stoned, ir = PD.iron, n = Math.round(w / .14); m.box(0, 0, .012, w, h, .024, e ? LAMP(c, e) : S(0x0b0f12, P.smooth, .08), .004); for (const q of [-1, 1]) m.box(q * (w / 2 + .05), -.05, .05, .10, h + .10, .13, fr, .012); m.box(0, h, .05, w + .22, .14, .15, fr, .014); m.box(0, -.15, .08, w + .32, .12, .24, fr, .014); m.box(0, h * .5, .035, w, .035, .03, ir, .003); m.box(0, 0, .035, .035, h, .03, ir, .003); for (let i = 0; i < n; i++) m.rod([-w / 2 + (i + .5) * w / n, .01, .115], [-w / 2 + (i + .5) * w / n, h - .01, .115], .014, .014, ir, 8); for (const q of [.28, .74]) m.rod([-w / 2, h * q, .115], [w / 2, h * q, .115], .009, .009, ir, 7);
});
/* iron gates across an opening 3.4 wide, with a chain round the two that meet. Nobody has the key, and somebody has been looking for it */
const YGATE = -1.3, YVAN = [-5.0, -1.45], YCAR = [4.3, 1.15, .16];
const streetgate_ = m => { const ir = PD.iron, r = mulberry(12); for (const s of [-1, 1]) { const b = s * .018; for (const x of [.03, 1.62]) m.box(s * x, .05, b, .055, 2.62, .055, ir, .006); for (const y of [.10, 1.20, 2.34]) m.box(s * .83, y, b, 1.62, .05, .04, ir, .005); for (let i = 0; i < 12; i++) { const x = s * (.15 + i * .122), d = (r() - .5) * .035; m.hose([[x, .10, b], [x + d * .6, .7, b + .05 * Math.abs(d) * 20], [x + d * .3, 1.24, b], [x, 2.60, b]], .0105, ir, 7); m.lathe(x, b, [[.001, 2.76], [.020, 2.66], [.012, 2.60]], ir, 8, 1); } } m.hose(soft_([[-.10, 1.02, -.03], [-.03, 1.08, .07], [.08, 1.04, .05], [.10, .96, -.04], [0, .92, -.07], [-.10, .97, -.04], [-.08, 1.05, .06], [.02, .98, .09]], 4), .013, S(0x8c918e, P.metal, .3, { m: .7 }), 7); m.box(.02, .82, .085, .075, .095, .035, PD.brass, .010); };
reuse('p_yard', 'w_yard', {
  scn: BOTH, name: 'Yard', grade: GY, sky: [.8, -.2, -1], amb: [V(.070, .072, .084), V(.034, .030, .028)], mute: ['put', 'sheeted', 'post', 'crate', 'drum', 'coffin', 'lid', 'suit', 'bag', 'hat', 'pram', 'shoe', 'brolly', 'tins', 'wax', 'sandb', 'coil', 'rope'], skip: ['k_spat'], swap: { p_health: 'p_health' },
  wrap: { wall: f => (side, st, q) => f(side, st, side === 'E' ? { ...q, win: [{ at: YGATE, w: 3.4, h: 3.0, y0: 0 }] } : q) },
  lights: [{ x: -6, y: 2.6, z: 4.7, r: 6.5, c: LC.bulb(3.2) }, { x: 10.6, y: 1.5, z: -.6, r: 9, c: LC.fire(5), pulse: 2.4 }, { x: -1.5, y: 2.6, z: -6.8, r: 11, c: LC.fire(2.0), pulse: 1.3 }, { x: 5.4, y: 3.4, z: 4.4, r: 6, c: LC.sod(1.8), fl: .4 }, { x: .8, y: 2.0, z: 4.4, r: 3.4, c: LC.bulb(1.1) }],
  perch: [[7.4, 4.4, 3.6], [-7.6, 4.6, 3.6], [7.3, -3.4, 3.4], [-1.6, -3.5, 3.3], [.2, 4.7, 3.8], [-7.7, .8, 3.4], [-2.6, 3.8, 3.2]],
  more(k, o) {
    /* the car you came in, and another that got here first */
    o.at(YCAR[0], .985, YCAR[1], YCAR[2], m => patrol_(m, { dead: 1, star: 1 }), 0, PI / 2); k.solid(YCAR[0] - .70, YCAR[1] - 1.32, 1.5, 2.66, 1.95); k.solid(YCAR[0] - .55, YCAR[1] + 1.35, 1.5, 2.66, 1.95); k.put(1.15, 4.42, PI / 2, 1.95, 5.3, 1.35, m => patrol_(m, { open: 0 }));
    k.glass(2.6, .3, .9, 60, 0x9fb0ac, 3); k.chips(3.4, -1.3, .8, 40, 0x1a1c1e, 9); k.stain(3.2, 1.6, .8, 0x060606);
    /* the van. Somebody has parked it properly */ k.solid(YVAN[0], YVAN[1], 2.1, 4.95, 2.3);
    /* the gate, its stone, and the street on the other side */ k.on('E', YGATE, 0, m => { for (const s of [-1, 1]) m.box(s * 1.84, 0, .06, .30, 3.1, .34, PD.stoned, .02); m.box(0, 3.0, .06, 4.0, .34, .36, PD.stoned, .02); m.box(0, 0, -.06, 3.4, .04, .34, PD.stoned, .01); }); o.at(8.52, 0, YGATE, -PI / 2, streetgate_); k.solid(8.5, YGATE, .22, 3.4, 3);
    const g = k.f, rg = mulberry(8); g.rect([8.6, -.02, -7], [14, 0, 0], [0, 0, 12], [0, 1, 0], S(0x15161a, P.concrete, .35)); for (let i = 0; i < 4; i++) house(g, rg, 18.5, 0, -11 + i * 6, -PI / 2, 5.9, 6, 4 + (rg() * 2 | 0), { up: .7, lit: .25, shop: i % 2 }); g.at(11.9, 0, 1.1, .5, m => { const b = S(0x0c0b0a, P.metal, .9); m.loft([[-2.2, .8, .55, .22], [-1.4, .88, .62, .34], [1.3, .88, .58, .32], [2.2, .8, .5, .20]].map(([z, a, y, h]) => ({ p: [0, y, z], r: [a, h], u: [1, 0, 0], v: [0, 1, 0], k: 6, st: b })), 26, 3); m.loft([[.86, .8, -.3, 1.3], [1.28, .64, -.3, .85]].map(([y, a, z, h]) => ({ p: [0, y, z], r: [h, a], u: [0, 0, 1], v: [1, 0, 0], k: 6, st: b })), 26, 3); for (const s of [-1, 1]) for (const z of [-1.4, 1.4]) m.rod([s * .7, .28, z], [s * .88, .28, z], .28, .28, b, 20); });
    /* the quay, with a rail along it. What has come up over it is not water */ k.rail(-8.4, -4.05, 8.4, -4.05, 0, 1.02, mats.dark, 0); k.solid(0, -4.12, 17, .2, 1.1);
    /* the back of the station: light in it, and bars over that */ barwin_(k, 'S', -3.0, 1.65, 1.0, 1.15, .62); barwin_(k, 'S', 4.6, 1.65, 1.0, 1.15, 0); barwin_(k, 'S', 7.0, 1.65, 1.0, 1.15, .30, 0xff8a50); for (const x of [-7.3, -3.0, 1.2, 4.6]) barwin_(k, 'S', x, 4.5, 1.0, 1.35, x === 1.2 ? .50 : x < -7 ? .34 : 0); k.on('S', -1.0, 2.35, m => { m.rod([0, .05, 0], [0, .05, .42], .018, .018, PD.iron, 8); m.ball(0, -.02, .44, .125, LAMP(0x1c4cc0, 1.5), 22, 15); m.rod([0, .10, .44], [0, .16, .44], .06, .03, PD.iron, 14); }); k.sign('p_s_yard', 'S', -4.86, 1.62, .46, .30, .10, .04);
    k.body(2.0, -2.55, 2.5, 'w_copA', 1); k.pool(2.3, -2.9, .5, 0x340706, 0, 1.2); k.body(-2.2, 2.7, -.9, 'w_copB', 0); k.pool(-2.5, 2.9, .55, 0x340706, 0, .4); k.hat(-1.15, 1.6, .5, 0x1a2436, 1); k.shells(1.2, -2.5, .5, 9, 3); k.news(-.6, -2.4, 1); k.prints([[-5.0, 1.5], [-4.4, 2.5], [-3.4, 3.0], [-2.6, 2.7]], { fade: .97 });
  },
  scr: (put, sc, t, flame) => { /* the street, and what the other side of the river is doing tonight */
    flame(11.7, .75, .9, .95, 22, 3); flame(12.3, .9, 1.7, .70, 14, 17); flame(11.4, .55, -.2, .45, 10, 41); for (let i = 0; i < 26; i++) { const u = (t * .05 + i / 26) % 1, c = [-15, -4, 7, 16][i % 4], g = .5 + .5 * Math.sin(i * 7 + t); put(c + Math.sin(i * 3) * 1.6 + u * 5, 1 + u * 17, -21 - (i % 3), 3.2 + u * 5.5, i % 4 === 3 ? [.16, .07, .03] : [.34 * (1 - u * .8), .13 * (1 - u * .7), .05], .34 * Math.sin(u * PI), i, 0, 0, 2); void g; }
    for (let i = 0; i < 4; i++) flame([-15, -4, 7, 16][i], -.6 + i % 2 * 2.4, -18.2, 1.5 + .5 * (i % 2), 12, 61 + i * 9); for (let i = 0; i < 30; i++) { const u = (t * .11 + i * .137) % 1; put(-10 + (i * 3.77 % 20) + u * 3, .3 + u * 6.5, -12 + (i % 5) * 2.2, .010, [3.2, 1.0, .16], (1 - u) * .8, 0, 0, 0, 0); }
  }
});
/* ---------- the lockers, the break room, the armoury, the chief ---------- */
/* the one that sticks. It is open now */
const mylocker_ = m => {
  const c = S(0x56625b, P.metal, .45, { m: .3 }), dk = S(0x1a201e, P.metal, .6, { m: .2 }), A = S(0xffffff, P.atlas, .7, { e: .03 }); m.box(0, 0, -.235, .42, 1.9, .02, dk, .003); for (const s of [-1, 1]) m.box(s * .202, 0, 0, .016, 1.9, .48, c, .004); m.box(0, 1.885, 0, .42, .016, .48, c, .003); m.box(0, 0, 0, .42, .09, .48, c, .004); m.box(0, 1.50, -.01, .388, .014, .44, c, .003); m.rod([-.19, 1.42, 0], [.19, 1.42, 0], .009, .009, mats.chrome, 9);
  coat_(m, -.02, 1.44, -.02, .9, 0x22304a); m.box(.06, 1.514, -.04, .20, .10, .28, S(0x6a5636, P.smooth, .85), .006); m.box(-.10, .09, .02, .15, .09, .26, S(0x15130f, P.smooth, .35), .02); m.box(.07, .09, .02, .15, .09, .26, S(0x15130f, P.smooth, .35), .02);
  m.at(.202, 0, .24, -2.05, d => { d.box(-.20, .09, 0, .395, 1.79, .018, c, .004); for (let i = 0; i < 5; i++) d.box(-.20, 1.66 + i * .036, .011, .22, .010, .006, dk, .002); for (let i = 0; i < 3; i++) d.box(-.20, .22 + i * .036, .011, .22, .010, .006, dk, .002); d.box(-.34, .98, .014, .04, .13, .016, mats.chrome, .004); d.rect([-.325, 1.46, .0105], [.25, 0, 0], [0, .083, 0], [0, 0, 1], A, AT.p_hale); d.rect([-.075, 1.12, -.0105], [-.25, 0, 0], [0, .1875, 0], [0, 0, -1], A, AT.p_bring); });
};
/* coffee, at fifteen cents. It has its own line from the main */
const vending_ = m => { const b = S(0x3a2018, P.smooth, .4), ch = mats.chrome; m.box(0, .05, 0, .80, 1.78, .62, b, .03); m.box(0, 0, 0, .74, .05, .56, mats.dark, .01); m.rect([-.36, .12, .3135], [.72, 0, 0], [0, 1.66, 0], [0, 0, 1], S(0xffffff, P.atlas, .25, { e: .35 }), AT.p_vend); for (const s of [-1, 1]) m.box(s * .378, .10, .315, .030, 1.70, .016, ch, .005); m.box(.05, .56, .30, .26, .03, .06, ch, .006); m.pipe([[-.30, .1, -.28], [-.30, 1.84, -.28], [-.30, 2.2, -.29]], .016, S(0xa86a3c, P.metal, .35, { m: .9 }), 9); };
reuse('p_lock', 'w_change', {
  scn: BOTH, name: 'Lockers', grade: GY, mute: ['cot', 'candle', 'wax'], skip: ['p_swim', 'k_names'],
  lights: [{ x: 1.6, y: 2.5, z: 0, r: 6, c: LC.tube(1.5), fl: .6 }, { x: -3.6, y: 2.2, z: -.4, r: 4.6, c: LC.bulb(1.5) }, { x: 3.2, y: 1.7, z: -2.4, r: 2.2, c: LC.bulb(.8) }],
  more(k, o) {
    o.at(3.30, 0, -3.20, 0, mylocker_); k.solid(3.30, -3.22, .44, .52, 1.9); k.solid(3.66, -2.86, .30, .20, 1.9); k.sign('p_rules', 'S', 3.2, 1.45, .90, .71, .06, .03); k.stretcher(-3.3, 2.75, PI / 2, { c: 0x4a4c3e, blood: 1 }); k.solid(-3.3, 2.75, 2.2, .5, .4); k.sheeted(-3.3, 2.75, PI / 2, { y: .115, seed: 8, c: 0x6a6656, w: .28, hang: .05, blood: 1 }); k.bag(-.52, 3.08, .4, 0x2e1a12, 1); k.tins(.02, 3.22, 2, 4); k.body(-4.15, -2.55, 1.1, 'w_copB', 3); k.pool(-3.9, -2.3, .42, 0x340706, 0, .8); k.smear('k_run', 'W', -2.55, 1.0, .3, .5); k.sign('p_dont', 'W', -3.35, 1.5, .30, .22, .06, .03); k.hat(3.0, .15, .3, 0x1a2436, 1); k.sign('p_s_hall', 'E', .36, 1.62, .46, .30, .08, .04);
  }
});
reuse('p_break', 'd_crew', {
  scn: BOTH, name: 'Break room', calm: 1, chest: [-1.95, -2.60, 0], punch: ['S', .12, 1.02], mute: ['cot', 'helmet', 'ledge'], skip: ['map', 'k_ph2', 'k_cal', 'p_street', 'd_t1'], grade: { exp: 1.18, lo: [1, 1, .88], hi: [1.07, 1.01, .84], sat: .80 },
  lights: [{ x: .2, y: 2.2, z: .2, r: 6, c: LC.bulb(1.8) }, { x: 2.4, y: 1.1, z: -2.2, r: 2.6, c: LC.fire(1.2), pulse: 2 }, { x: -.55, y: 1.2, z: -1.9, r: 2.4, c: V(1, .72, .46, 1.1) }, { x: -2.6, y: 1.6, z: 2.4, r: 2.6, c: V(.6, .9, .6, .8) }],
  more(k, o) {
    k.put(-.62, -2.66, 0, .82, .66, 1.85, vending_); k.sign('p_dont', 'N', -1.28, 1.52, .32, .235, .08, .03); k.sign('map', 'W', -1.9, 1.32, 1.15, .84, .08, .03); k.sign('p_log', 'N', -2.15, 1.35, .84, .56, .08, .03); k.fuse('S', -1.15, 1.32, { w: .64, h: .78, off: 1 }); k.cond('S', [[-1.15, 2.10], [-1.15, 2.72], [3.3, 2.72]], .012); k.paste('W', .98, 1.55, 'k_miss1', .34, .03); k.sign('p_s_cells', 'E', 1.66, 1.62, .46, .30, .08, .04); k.sign('p_s_hall', 'W', -.84, 1.72, .46, .30, .08, .04);
  }
});
reuse('p_arms', 'd_gate', {
  scn: BOTH, name: 'Armoury', grade: GY, mute: ['window', 'radiator', 'shelf', 'buckets', 'board', 'boots', 'helmet'], skip: ['d_board', 'map'], swap: { scope: 'p_scr' }, shell: { S: {} },
  lights: [{ x: -1, y: 2.7, z: .6, r: 6, c: LC.tube(1.6), fl: .3 }, { x: 3.2, y: 1.4, z: 1.6, r: 3, c: V(.5, .9, .5, 1.2) }, { x: 0, y: 2.4, z: -3, r: 3.6, c: LC.red(1.1), pulse: 1.4 }, { x: 2.9, y: 2.5, z: -2.3, r: 3.4, c: LC.bulb(1.6) }, { x: -.6, y: 2.3, z: 2.7, r: 3.2, c: LC.bulb(1.2) }],
  more(k, o) {
    /* what was handed in, under lock and key */ o.at(3.0, 0, -3.48, 0, m => cagebox_(m)); k.solid(3.0, -3.24, 2.25, .52, 2.1); k.sign('p_prop', 'N', 3.0, 2.28, .75, .50, .08, .03); k.pend(2.9, -2.35, 2.55, 3.4, 4, 0x3c4a40);
    /* room for five. They took four of them out to the yard with them */ k.put(-.35, 3.48, PI, 1.18, .40, 1.7, m => gunrack_(m, 5)); k.solid(-.35, 3.25, 1.2, .4, 1.7); k.on('S', -.35, 1.86, m => { m.rod([0, .10, 0], [0, .10, .30], .012, .012, mats.dark, 8); m.lathe(0, .32, [[.10, 0], [.06, .08], [.02, .11]], S(0x2f4a3c, P.smooth, .3), 22, 0); m.ball(0, .01, .32, .034, LAMP(0xffe0b0, 7), 12, 9); });
    k.sign('map', 'W', 1.95, 1.42, 1.25, .91, .07, .03); k.board('W', 3.05 - .0, 1.35, .7, .8, [['k_rota', .27], ['k_rush', .26]], { seed: 14 }); k.sign('p_s_cells', 'N', .86, 1.64, .46, .30, .08, .04); k.sign('p_s_hall', 'E', -2.26, 1.62, .46, .30, .08, .04); k.body(-2.7, -.6, 2.2, 'w_copA', 1); k.pool(-3.0, -.9, .44, 0x340706, 0, .7); k.shells(-1.8, .4, 1.0, 12, 5); k.crate(-3.9, 2.95, .8, .5, .1); k.crate(-3.85, 2.9, .6, .4, -.2, .5);
  }
});
/* four hundred books, bought by the yard. Three bays of them, and there is a draught from behind the middle one */
const BOOKC = [-3.28, 1.0], BOOKW = 1.12;
const bookbay_ = (m, w, sd) => { const rg = mulberry(sd), bk = [0x5a2a22, 0x2c3c34, 0x6a5634, 0x28303c, 0x4a2c34, 0x3a3a30], t = LM.teak; m.box(0, 0, -.15, w, 2.3, .03, t, .004); for (const s of [-1, 1]) m.box(s * (w / 2 - .0175), 0, 0, .035, 2.3, .33, t, .006); for (let j = 0; j < 6; j++) { m.box(0, .06 + j * .44, 0, w - .02, .03, .32, t, .005); if (j < 5) { let X = -w / 2 + .05; const e = w / 2 - .05; while (X < e - .05) { const a = .022 + rg() * .035, h = .22 + rg() * .12; if (rg() < .07) { X += .05 + rg() * .12; continue; } m.at(X + a / 2, .09 + j * .44, .02 + rg() * .02, 0, q => q.box(0, 0, 0, a, h, .20, S(bk[rg() * 6 | 0], P.smooth, .7), .004), 0, rg() < .1 ? .12 : 0); X += a + .003; } } } m.box(0, 2.3, .0, w + .004, .045, .36, t, .010); };
reuse('p_chief', 'l_office', {
  scn: BOTH, name: 'Chief of police', calm: 1, mute: ['cot'],
  wrap: { shell: (f, k) => { /* there is no panelling where there is no wall */ leave_(k, (x, y, z) => x === -3.485 && z > 0 && z < 2, 'box'); return f; }, put: (f, k) => (x, z, ...q) => { if (x !== BOOKC[0]) return f(x, z, ...q); const W = (2.6 - BOOKW) / 2, [X, Z] = BOOKC; for (const s of [-1, 1]) f(X, Z + s * (BOOKW + W) / 2, PI / 2, W, .36, 2.3, m => bookbay_(m, W, 12 + s)); k.live({ off: 'books' }, () => f(X, Z, PI / 2, BOOKW, .36, 2.3, m => bookbay_(m, BOOKW, 40))).live({ on: 'books' }, q => { q.solid(X + .36, Z + BOOKW, .36, BOOKW, 2.3); }); return k; } }, skip: ['l_forty', 'k_ph3'], swap: { l_chart: 'p_order' }, grade: { exp: 1.18, lo: [1, .99, .90], hi: [1.07, 1.01, .84], sat: .78 }, storm: 0,
  more(k, o) {
    bringb_(k); addgrat_(k, 'N', .38, .07, 'b_out', .052); /* himself, in oils, by subscription */ k.sign('p_pike', 'N', -.62, 1.30, .86, 1.26, .12, .05); k.on('N', -.62, 2.66, m => { m.rod([0, 0, .01], [0, .02, .16], .008, .008, mats.brass, 8); m.box(0, .005, .17, .40, .035, .05, mats.brass, .010); m.box(0, -.002, .17, .36, .008, .03, LAMP(0xffdca8, 5), .002); });
    /* he has packed. He has packed rather well */ k.suit(1.55, 2.45, .12, 0x3a1c12, { open: 1 }); k.suit(2.35, 2.55, -.1, 0x4a2a18); k.suit(2.36, 2.54, -.06, 0x2e3a34, { y: .2 }); k.solid(1.95, 2.5, 1.5, .5, .5); for (let i = 0; i < 7; i++) o.at(1.42 + (i % 3) * .11, .10 + (i / 3 | 0) * .018, 2.40 + (i % 2) * .05, .1 + i * .07, m => { m.box(0, 0, 0, .10, .016, .17, S(0x6f7a5c, P.smooth, .8), .002); m.box(0, .001, 0, .102, .016, .03, S(0xa8987a, P.smooth, .7), .001); }); k.papers(.4, .012, 1.9, 6, 1.2); k.thing('pack', 3.1, 0, 1.75, -.4, 0x2e3a34);
  }
});
/* ---------- what is under it ---------- */
const GU = { exp: 1.24, lo: [.92, 1.01, 1.05], hi: [1.03, 1.02, .93], sat: .72 };
reuse('p_lift', 'd_lift', {
  scn: BOTH, name: 'Under the rotunda', mute: ['boots', 'wax', 'drips'], grade: GU, swap: { d_days: 'u_water', p_health: 'p_health' },
  lights: [{ x: 2.3, y: .45, z: 4.35, r: 4.2, c: LC.bulb(1.8) }, { x: 0, y: 2.9, z: 2.6, r: 5.5, c: LC.sod(1.5) }, { x: 0, y: 2.9, z: -2.6, r: 5.5, c: LC.tube(1.6), fl: .8 }, { x: 0, y: 2.9, z: 6.6, r: 4.8, c: LC.sod(1.4) }, { x: 0, y: 2.6, z: -7.4, r: 4.6, c: LC.red(2), pulse: 1.4 }],
  skip: ['d_days'],
  more(k, o) {
    k.sign('u_s_lift', 'N', 1.95, 1.72, .84, .52, .10, .04); k.sign('a_shield', 'N', -1.95, 1.70, .62, .62, .12, .04); k.sign('u_water', 'W', 5.5, 1.22, .72, 1.01, .10, .03);
    /* five of them, in grey, with everything a person could want to carry. It had not helped */ k.body(1.45, 1.2, 2.0, 'w_merc', 0); k.body(-1.35, -5.9, -.5, 'w_merc', 1); k.body(-2.35, .35, 1.6, 'w_mercB', 3); k.pool(1.7, .9, .6, 0x340706, 0, 1.1); k.pool(-1.5, -6.2, .55, 0x340706, 0, .5); k.smear('k_run', 'W', .30, .95, .4, .6); k.shells(.6, .8, 1.4, 26, 7); k.shells(-1.0, -5.0, 1.0, 16, 3); k.smear('k_claw', 'E', -3.4, 1.9, .5, .84, 'bare'); k.smear('k_claw', 'W', -4.9, 2.1, .46, .78, 'bare', { rz: .4 });
  }
});
/* the cage: 3.4 by 4.2, open at the sides, with the shaft going by */
const cagebars_ = (m, L, H) => { const ir = S(0x3a4442, P.metal, .5, { m: .4 }), n = Math.round(L / .11); for (const y of [.02, 1.02, H - .06]) m.box(0, y, 0, L, .06, .05, ir, .006); for (let i = 0; i <= n; i++) m.rod([-L / 2 + i * L / n, .05, 0], [-L / 2 + i * L / n, H - .03, 0], .0085, .0085, ir, 7); for (let i = 0; i < 2; i++) m.box(0, .12 + i * .40, .002, L, .36, .008, S(0x2c3836, P.metal, .5, { m: .3 }), .003); };
ROOMS.p_cage = {
  scn: BOTH, fam: 'lab', name: 'The lift', size: [4, 5], h: 2.9, open: 0, wear: [.2, .3, .4, 0], amb: [V(.034, .036, .034), V(.017, .017, .014)], fog: [.011, .012, .011, .024], grade: GU, noauto: 1, mist: .5,
  key: { p: [0, 2.8, .2], t: [0, 0, 0], c: LC.tube(4.8), in: .60, out: .12, range: 5.5 }, lights: [{ x: 0, y: 2.3, z: 0, r: 5.0, c: LC.tube(1.6), fl: .3 }, { x: -1.6, y: 1.5, z: -2.0, r: 2.0, c: LC.red(1.2), pulse: 1.6 }],
  build(k) {
    const o = k.o, pl = S(0x3c4644, P.metal, .46, { m: .45 }), fr = S(0x46524e, P.metal, .5, { m: .35 }), yl = S(0xa8841e, P.smooth, .5), dk = S(0x1a2020, P.metal, .55, { m: .3 });
    k.grid(-2, -2.5, 4, 5, 0, S(0x4a5250, P.metal, .42, { m: .5 }), 1); for (let i = 0; i < 20; i++) for (let j = 0; j < 25; j++) o.at(-1.9 + i * .2, .0015, -2.4 + j * .2, (i + j) % 2 ? PI / 4 : -PI / 4, m => m.box(0, 0, 0, .085, .0035, .018, S(0x5c6662, P.metal, .36, { m: .6 }), .0015));
    for (const s of [-1, 1]) { k.wall(s < 0 ? 'N' : 'S', pl, { base: dk, wains: { h: 1.1, st: fr, rail: yl } }); o.at(s * 1.98, 0, 0, s * PI / 2, m => cagebars_(m, 4.94, 2.84)); k.solid(s * 2.02, 0, .12, 5, 2.8); for (const z of [-2.42, 0, 2.42]) o.box(s * 1.96, 0, z, .11, 2.9, .11, fr, .012); }
    /* overhead: a frame with mesh over it, a hatch in the middle of that, and the ropes */ o.rect([-2, 2.9, 2.5], [4, 0, 0], [0, 0, -5], [0, -1, 0], S(0x101514, P.metal, .7)); for (const x of [-1.8, -.58, .58, 1.8]) o.box(x, 2.80, 0, .07, .09, 4.96, fr, .008); for (const z of [-2.3, -.58, .58, 2.3]) o.box(0, 2.80, z, 3.9, .09, .07, fr, .008); k.live({ off: 'hatch', fix: 1 }, (q, O) => { O.box(0, 2.835, 0, 1.08, .03, 1.08, pl, .006); O.pipe([[-.1, 2.82, .4], [-.1, 2.79, .4], [.1, 2.79, .4], [.1, 2.82, .4]], .008, mats.chrome, 7); }).live({ on: 'hatch', fix: 1 }, (q, O) => { O.rect([-.54, 2.895, .54], [1.08, 0, 0], [0, 0, -1.08], [0, -1, 0], S(0x020202, P.smooth, 1)); O.at(-.54, 2.83, 0, 0, m => m.box(.30, -.02, 0, .6, .03, 1.06, pl, .006), 0, -1.25); });
    k.tube(0, 2.72, -1.45, 1.2, 'x', 3.0, 0xdce8cc); k.tube(0, 2.72, 1.45, 1.2, 'x', 2.2, 0xdce8cc);
    /* the post with the lever, and what it is allowed to carry */ k.put(-1.56, -1.80, PI / 2, .34, .30, 1.15, m => { m.box(0, 0, 0, .30, 1.02, .24, fr, .02); m.at(0, 1.02, 0, 0, q => { q.box(0, -.02, 0, .34, .06, .28, dk, .015); q.box(0, .04, 0, .03, .012, .20, yl, .002); }, .25); m.rect([-.11, .62, .1215], [.22, 0, 0], [0, .15, 0], [0, 0, 1], S(0xffffff, P.atlas, .5, { e: .08 }), AT.u_lift); for (const [y, c] of [[.48, 0x1f7a3a], [.38, 0x8a1c12]]) m.rod([0, y, .12], [0, y, .145], .030, .027, S(c, P.smooth, .3, { e: .5 }), 18); });
    k.sign('u_s_lift', 'S', 1.50, 1.72, .50, .31, .10, .03); k.stain(.5, .3, .6, 0x0a0a08); k.body(1.34, 1.55, 3.6, 'w_mercB', 3); k.pool(1.1, 1.3, .42, 0x340706, 0, .6);
  }
};
reuse('n_spine', 'l_spine', {
  scn: BOTH, name: 'The Undercroft', grade: GU, mist: .75, swap: { l_quiet: 'u_water' }, mute: ['tracks'], skip: ['k_w_hold', 'k_cal'],
  more(k, o) {
    k.sign('a_shield', 'S', -1.9, 1.75, .8, .8, .14, .04); k.sign('u_s_spine', 'S', 1.95, 1.75, .84, .52, .10, .04); k.sign('u_s_train', 'N', -1.95, 1.85, .84, .52, .10, .04); k.sign('u_line', 'W', -11.6, 1.45, 1.5, .41, .08, .03); k.body(1.2, 6.9, 2.4, 'w_docA', 1); k.body(-1.5, -4.2, .7, 'w_docB', 0); k.pool(1.4, 6.6, .5, 0x340706, 0, 1); k.smear('k_hands', 'E', 7.0, 1.1, .6, .6); k.smear('k_claw', 'W', -8.6, 2.0, .5, .84, 'bare');
  }
});
/* beyond the glass of the control room: a hall with no floor that you can see, and what stands in it in rows */
const farhall_ = k => {
  const g = k.f, dk = S(0x0c1212, P.concrete, .9), fr = S(0x1c2624, P.metal, .6, { m: .3 }), fl = -.55; g.rect([-16, fl, 4.3], [32, 0, 0], [0, 0, 20], [0, 1, 0], S(0x141c1b, P.concrete, .35)); g.rect([-16, fl, 24], [32, 0, 0], [0, 10, 0], [0, 0, -1], dk); for (const s of [-1, 1]) g.rect([s * 15, fl, s > 0 ? 4.3 : 24], [0, 0, s > 0 ? 20 : -20], [0, 10, 0], [-s, 0, 0], dk); g.rect([-16, 9.2, 24], [32, 0, 0], [0, 0, -20], [0, -1, 0], dk); g.rect([-16, fl, 4.25], [32, 0, 0], [0, 2.0, 0], [0, 0, 1], dk);
  /* two storeys of them, and a walk between that nobody is on */ for (const z of [9.5, 16.2]) { g.box(0, 4.05, z, 30, .10, 1.5, fr, .01); for (let i = 0; i < 13; i++) g.rod([-12 + i * 2, 4.15, z - .72], [-12 + i * 2, 5.1, z - .72], .018, .018, fr, 7); for (const y of [4.62, 5.1]) g.rod([-15, y, z - .72], [15, y, z - .72], .018, .018, fr, 7); } for (let i = 0; i < 5; i++) g.box(0, 8.3, 6.5 + i * 3.4, 30, .5, .28, fr, .02); for (const x of [-10.2, -3.4, 3.4, 10.2]) for (const z of [8.5, 17.4]) g.box(x + 1.7, fl, z, .22, 9, .22, fr, .02);
  const no = new MB(); let n = 0;
  for (const [z, y] of [[6.9, -.15], [11.4, -.15], [16.0, -.15], [20.6, -.15], [11.4, 4.15], [18.4, 4.15]]) for (let i = 0; i < 7; i++) { const x = -10.2 + i * 3.4 + (z > 7 ? 1.1 : 0), far = z > 8, bad = n === 2 || n === 11 || n === 17 || n === 30; n++; for (const [A, B] of [[g, no], [no, k.t]]) { if (far && B === k.t) continue; const M = M4.trs(x, y, z); A.push(M); B.push(M); tank_(A, B, 0, 0, .82, 3.0, { hi: .8, seed: n, broken: bad ? 1 : 0, e: far ? .36 : .46, c: 0x58c8a4 }); A.pop(); B.pop(); } if (!bad) g.at(x, y + 1.52 + (n % 3) * .20, z, n * 1.3, m => curled_(m, 1.0 + (n % 4) * .07, S(n % 5 ? 0x4c6a5c : 0x3a5850, P.smooth, .4, { e: .02 }))); }
};
reuse('n_ctrl', 'd_ctrl', {
  scn: BOTH, name: 'Control', calm: 1, chest: [-5.45, -2.5, PI / 2], punch: ['N', .72, 1.02], mute: ['window', 'helmet', 'radiator', 'wax', 'crate'], skip: ['k_ph4', 'map', 'clock'], swap: { scope: 'u_scr1', d_lvp: 'u_lvp', d_valley: 'u_mains', d_kpa: 'u_kpa', d_kpb: 'u_kpb', d_board: 'u_board' }, grade: GU, storm: 0, sky: 0,
  lights: [{ x: -.52, y: 1.20, z: -.74, r: 2.7, c: LC.bulb(1.5), on: 'netpow' }, { x: 1.2, y: 3.0, z: .4, r: 6, c: LC.tube(1.5), fl: .3 }, { x: -3.6, y: 1.5, z: 2.0, r: 4, c: V(.4, .95, .65, 1.5) }, { x: 3.4, y: 1.5, z: 2.0, r: 4, c: V(.4, .95, .65, 1.5) }, { x: 3.6, y: 2.25, z: -2.85, r: 3.6, c: LC.bulb(1.7) }, { x: -3.6, y: 2.4, z: 9.0, r: 10, h: 0, c: V(.30, .95, .74, 4.4) }, { x: 4.4, y: 2.4, z: 9.4, r: 10, h: 0, c: V(.30, .95, .74, 3.8) }, { x: -5.6, y: 2.6, z: -.8, r: 3.4, c: LC.red(1.1), pulse: 1.5 }],
  more(k, o) {
    farhall_(k); for (const x of [-3.8, 0, 3.8]) { const fr = S(0x2c3634, P.metal, .5, { m: .35 }); for (const s of [-1, 1]) o.box(x + s * 1.6, 1.44, 4.04, .08, 1.72, .22, fr, .012); for (const y of [1.44, 3.06]) o.box(x, y, 4.04, 3.28, .08, .22, fr, .012); for (const s of [-.53, .53]) o.box(x + s, 1.5, 4.04, .05, 1.6, .12, fr, .008); k.glass && 0; k.t.rect([x - 1.6, 1.5, 4.05], [3.2, 0, 0], [0, 1.6, 0], [0, 0, -1], S(0x8fc8b8, P.glass, .04, { a: .07 })); }
    k.sign('u_s_ctrl', 'E', 2.28, 1.66, .46, .285, .08, .04); k.sign('u_man', 'N', -.12, 1.50, .54, .38, .08, .03); k.sign('a_shield', 'W', -2.5, 1.9, .66, .66, .14, .04); k.body(-2.2, .9, -.8, 'w_docA', 1); k.pool(-2.0, 1.2, .5, 0x340706, 0, .5); k.smear('k_hand', 'S', 1.95, 1.6, .17, .21);
  }
});
/* the floor at the north end, which was poured in a hurry: where it goes, and how wide */
const CHOLE = { x: 0, z: -3.55, a: 1.15, b: .95 };
/* a piece of floor with a broken edge: w along it, d out over the hole */
const chunk_ = (m, r, w, d, st) => { const n = 4 + (r() * 2 | 0), P_ = [[-w / 2, -.10], [w / 2, -.10]]; for (let i = 0; i <= n; i++) P_.push([w / 2 - w * i / n + (i && i < n ? (r() - .5) * .07 : 0), d * (.45 + r() * .55) * (i && i < n ? 1 : .6)]); plate_(m, P_, 0, 0, .17, st, .006, 1); };
/* two tons, with an eye in the top of it */
const cblock_ = m => { const c = S(0x7a7b74, P.concrete, .8), y = S(0xa8841e, P.smooth, .6), k = S(0x15171a, P.smooth, .6); m.box(0, 0, 0, 1.12, 1.02, 1.12, c, .05); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let i = 0; i < 7; i++) m.at(a * .562, .07, b * .562, Math.atan2(a, b), q => q.at(-.45 + i * .15, 0, 0, 0, w => w.box(0, 0, 0, .075, .15, .003, i % 2 ? k : y, 0), 0, -.32)); for (const s of [-1, 1]) { m.box(s * .30, 1.0, 0, .09, .045, 1.14, mats.steel, .008); for (const e of [-1, 1]) m.box(s * .30, .0, e * .565, .09, 1.03, .02, mats.steel, .004); } m.hose([[-.13, 1.03, 0], [-.13, 1.18, 0], [-.07, 1.29, 0], [.07, 1.29, 0], [.13, 1.18, 0], [.13, 1.03, 0]], .026, mats.steel, 12); };
reuse('n_cold', 'l_store', {
  scn: BOTH, name: 'Cold store', grade: GU, mute: ['suit', 'wax'], skip: ['k_w_count', 'clock'], shell: { floor: 0 }, cut: CHOLE.a, wrap: { tracks: f => (P_, q) => f(P_.slice(0, -1), q), stain: f => (x, z, ...q) => f(z < -3 ? x - .45 : x, z, ...q) },
  perch: [[-6.0, 7.9, 3.6], [6.0, 7.9, 3.6], [-6.0, -7.9, 3.6], [6.0, -7.9, 3.6], [-6.1, 0, 3.4], [6.1, 0, 3.4], [0, 8.2, 3.9], [0, -8.2, 3.9]],
  more(k, o) {
    k.sign('u_s_cold', 'S', 1.15, 1.70, .46, .285, .10, .04); k.sign('a_shield', 'N', 0, 3.5, .9, .9, .16, .04);
    /* he carried it in here, and sat down with it */ k.body(-2.15, -8.38, .06, 'w_docB', 3); Object.assign(k.R.dead[k.R.dead.length - 1], { rime: .95, mir: 1 }); k.t.at(-2.15, 0, -8.0, 0, m => { const v = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => m.vert([a * .95, .004, b * .85], [0, 1, 0], S(0xa8bcc4, P.soft, .55, { a: .42 }), a, b)); m.quad(...v); });
    /* the floor, and what is under it */ const { x: X, z: Z, a: A, b: B } = CHOLE, fl = LM.floor; k.grid(-7, -9, 14, 9 + Z - B, 0, fl, 1); k.grid(-7, Z + B, 14, 9 - Z - B, 0, fl, 1); k.grid(-7, Z - B, 7 + X - A, 2 * B, 0, fl, 1); k.grid(X + A, Z - B, 7 - X - A, 2 * B, 0, fl, 1);
    const crack = (m, P_, w) => { const st = S(0x050607, P.smooth, .9); for (let i = 1; i < P_.length; i++) { const [x0, z0] = P_[i - 1], [x1, z1] = P_[i], l = hyp(x1 - x0, z1 - z0) || 1, nx = (z1 - z0) / l, nz = -(x1 - x0) / l, a = w * (1 - (i - 1) / P_.length * .7), b = w * (1 - i / P_.length * .7); m.quad(...[[x0 - nx * a, z0 - nz * a], [x0 + nx * a, z0 + nz * a], [x1 + nx * b, z1 + nz * b], [x1 - nx * b, z1 - nz * b]].map(([x, z]) => m.vert([x, .0035, z], [0, 1, 0], st))); } };
    k.live({ off: 'hole', fix: 1 }, (q, m) => { m.rect([X - A, 0, Z - B], [2 * A, 0, 0], [0, 0, 2 * B], [0, 1, 0], fl); for (const i of [0, 1]) ring9_(m, q.t, i, A, 0); });
    for (const i of [0, 1]) k.live({ on: 'blk' + i, off: 'hole', fix: 1 }, (q, m) => { const s = i ? 1 : -1, r = mulberry(31 + i); for (const [a, l] of [[s < 0 ? .1 : PI - .1, 2.1], [s < 0 ? -.55 : PI + .6, 1.5], [s < 0 ? .8 : PI - .8, 1.2], [s < 0 ? 2.4 : .7, 1.0], [s < 0 ? -2.0 : -1.2, .9]]) { const P_ = []; let x = s * 1.85 + Math.cos(a) * .5, z = -3.55 + Math.sin(a) * .5, d = a; for (let j = 0; j < 9; j++) { P_.push([x, z]); d = a + (r() - .5) * 1.1; x += Math.cos(d) * l / 9; z += Math.sin(d) * l / 9; } crack(m, P_, .018); } q.chips(s * 1.85, -3.55, 1.1, 46, 0x6a6b64, 5 + i); });
    k.live({ on: 'hole', fix: 1 }, (q, m) => {
      const r = mulberry(77), dk = S(0x1a1e1f, P.concrete, .95), ed = S(0x5c5d57, P.concrete, .9), rb = S(0x5a2a16, P.metal, .8, { m: .3 }), D = 5.2; /* it is a culvert. There is a good deal of room in it */
      for (const s of [-1, 1]) { m.rect([X + s * (A + .5), -D, Z - s * (B + .7)], [0, 0, s * 2 * (B + .7)], [0, D - .16, 0], [-s, 0, 0], dk); m.rect([X + s * (A + .5), -D, Z + s * (B + .7)], [-s * 2 * (A + .5), 0, 0], [0, D - .16, 0], [0, 0, -s], dk); } m.rect([X - A - .5, -D + .1, Z - B - .7], [2 * A + 1, 0, 0], [0, 0, 2 * B + 1.4], [0, 1, 0], S(0x06100f, P.water, .06));
      m.rect([X - A - .5, -.165, Z + B + .7], [2 * A + 1, 0, 0], [0, 0, -.7], [0, -1, 0], dk); m.rect([X - A - .5, -.165, Z - B], [2 * A + 1, 0, 0], [0, 0, -.7], [0, -1, 0], dk);
      for (const [cx, cz, ry, len] of [[X, Z - B, 0, 2 * A], [X, Z + B, PI, 2 * A], [X - A, Z, PI / 2, 2 * B], [X + A, Z, -PI / 2, 2 * B]]) m.at(cx, 0, cz, ry, e => { const n = Math.round(len / .42); e.rect([-len / 2, -.17, .001], [len, 0, 0], [0, .17, 0], [0, 0, 1], ed); for (let i = 0; i < n; i++) { const w = len / n * 1.04, x = -len / 2 + (i + .5) * len / n, d = .10 + r() * .34; e.at(x, .0015, 0, (r() - .5) * .10, c => chunk_(c, r, w, d, i % 2 ? fl : ed), PI / 2 + .03 + r() * .20); if (r() < .7) { const y = -.09, l = .15 + r() * .45, b = (r() - .5) * .3; e.hose([[x, y, 0], [x + b * .2, y - .01, l * .5], [x + b * .6, y - .05 - r() * .12, l], [x + b, y - .15 - r() * .2, l * 1.15]], .0075, rb, 7); } } });
      for (const [x, z, a, b, w, d] of [[-.72, Z - .62, .9, .2, .62, .5], [.66, Z + .52, -1.0, -.3, .55, .48], [.9, Z - .5, .8, 1.0, .4, .4]]) m.at(x, -.42, z, b, e => e.box(0, 0, 0, w, .15, d, fl, .02), a); q.chips(X, Z + 1.35, .9, 40, 0x6a6b64, 4); q.chips(X - .4, Z - 1.3, .8, 30, 0x6a6b64, 9);
    });
    /* what the blocks hang from */ for (const s of [-1, 1]) { o.box(s * 1.85, 6.42, -3.55, .34, .30, .46, S(0x6a5320, P.metal, .5, { m: .3 }), .03); o.box(s * 1.85, 6.70, -3.55, .16, .20, 1.3, LM.frame, .01); k.chain(s * 1.85, -3.55, 4.45, 6.42, .030); o.at(s * 1.85, 4.36, -3.55, 0, m => { m.box(0, 0, 0, .16, .12, .12, mats.steel, .012); for (const e of [-1, 1]) m.hose([[e * .05, .02, 0], [e * .11, -.06, 0], [e * .10, -.17, 0], [e * .03, -.22, 0]], .018, mats.steel, 9); }); }
    /* the lever that lets go of whichever has something cold under it */ k.on('N', 0, 1.02, m => { const b = S(0x3c4644, P.metal, .46, { m: .4 }); m.box(0, 0, .03, .34, .62, .06, b, .012); for (const s of [-1, 1]) { m.box(s * .045, .18, .11, .018, .22, .12, b, .006); for (const y of [.05, .57]) m.rod([s * .13, y, .06], [s * .13, y, .074], .014, .014, mats.steel, 8); } m.rod([-.07, .29, .125], [.07, .29, .125], .016, .016, mats.steel, 12); m.pipe([[0, .62, .05], [0, 1.5, .05], [0, 5.9, .05]], .016, LM.frame, 9); m.box(0, .66, .032, .30, .09, .006, S(0xa8841e, P.smooth, .6), .002); });
  }
});
LINKS.push(
  { id: 'p_lock', a: 'p_hall', ap: [-8.5, 2.2], b: 'p_lock', bp: [5, 1.4], style: 'wood', skin: 'panel', sa: 'p_s_lock', hp: 260 },
  { id: 'p_yard', a: 'p_lock', ap: [-1, -3.5], b: 'p_yard', bp: [-6, 5.5], style: 'steel', w: 1.4, sa: 'p_s_yard', lock: 'yard', hp: 420 },
  { id: 'p_arms', a: 'p_hall', ap: [-8.5, -2.2], b: 'p_arms', bp: [4.5, -1.4], style: 'steel', sa: 'p_s_arms', lock: 'arms', hp: 420 },
  { id: 'p_break', a: 'p_hall', ap: [2.7, 8.5], b: 'p_break', bp: [-3.5, 0], style: 'wood', w: .95, skin: 'panel', sa: 'p_s_break', hp: 220 },
  { id: 'p_cells', a: 'p_arms', ap: [0, -3.5], b: 'p_cells', bp: [1.8, 6.5], style: 'down', w: 1.1 },
  { id: 'p_cells2', a: 'p_break', ap: [3.5, .7], b: 'p_cells', bp: [.5, -6.5], style: 'steel', w: .95, sb: 'p_s_break', lock: 'back', hp: 420 },
  { id: 'p_squad', a: 'p_hall', ap: [-2.4, -8.5], b: 'p_squad', bp: [3.6, 4.5], style: 'wood', skin: 'panel', sa: 'p_s_squad', sb: 'p_s_hall', hp: 200 },
  { id: 'p_chief', a: 'p_hall', ap: [2.4, -8.5], b: 'p_chief', bp: [3.5, .6], style: 'wood', skin: 'panel', sa: 'p_s_chief', lock: 'chief', hp: 320 },
  { id: 'p_down', a: 'p_hall', ap: [0, 1.45], an: 'N', b: 'p_lift', bp: [0, 8], style: 'down', w: 1.2, lock: 'orrery', hid: 'floor' },
  { id: 'p_cage1', a: 'p_lift', ap: [0, -8], b: 'p_cage', bp: [0, 2.5], style: 'gate', w: 1.8, lock: 'lifttop' },
  { id: 'p_cage2', a: 'p_cage', ap: [0, -2.5], b: 'n_spine', bp: [0, 13], style: 'gate', w: 1.8, lock: 'liftfoot' },
  { id: 'n_ctrl', a: 'n_spine', ap: [-3, 8.6], b: 'n_ctrl', bp: [6, 1.4], style: 'steel', skin: 'aegis', sa: 'u_s_ctrl', sb: 'u_s_spine', hp: 420 },
  { id: 'n_cold', a: 'n_spine', ap: [3, -6.6], b: 'n_cold', bp: [0, 9], style: 'steel', w: 1.2, skin: 'cold', sa: 'u_s_cold', lock: 'cold', hp: 600 },
  { id: 'n_train', a: 'n_spine', ap: [0, -13], b: 'p_train', bp: [2.9, 13], style: 'shutter', w: 2, skin: 'blast', sb: 'u_s_spine', lock: 'light' }
);
