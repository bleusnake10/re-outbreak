/* ---------- where Elena goes, and Marcus did not: behind the books, through the drain, and the far side of the Undercroft ---------- */
/* leave out single things that the old room draws by hand, by where they stand. bringb_ when the old room is done */
const leave_ = (k, f, w = 'at') => { const g = k.o[w]; k.o[w] = function (a, ...q) { return f(a, ...q) ? this : g.call(this, a, ...q); }; }, bringb_ = k => { delete k.o.at; delete k.o.rect; delete k.o.box; };
/* sheet iron, a yard at a time, hung from the ceiling on straps: how the museum was kept warm. a and b are its ends */
const duct_ = (m, a, b, r = .23, H = 2.8, sd = 3) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.round(L / 1.15), g = mulberry(sd), st = S(0x6c6e66, P.metal, .46, { m: .45 }), sm = S(0x55574f, P.metal, .5, { m: .5 }); m.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, Math.atan2(b[0] - a[0], b[2] - a[2]), q => { const R = []; for (let i = 0; i <= n * 4; i++) { const d = i % 4 === 2 ? (g() - .5) * .020 : 0; R.push({ p: [0, d, -L / 2 + i * L / n / 4], r: [r - Math.abs(d) * .6, r - Math.abs(d)], u: [1, 0, 0], v: [0, 1, 0], st }); } q.loft(R, 26, 3); for (let i = 0; i <= n; i++) { const z = -L / 2 + i * L / n; q.rod([0, 0, z - .020], [0, 0, z + .020], r + .010, r + .010, sm, 26); if (i % 2) { for (const s of [-1, 1]) q.box(s * (r + .012), .02, z + .06, .004, H - a[1] - .02, .032, mats.dark, .001); q.hose(Array.from({ length: 9 }, (_, j) => { const t = PI + j * PI / 8; return [Math.cos(t) * (r + .012), .02 + Math.sin(t) * (r + .012), z + .06]; }), .006, mats.dark, 5); } } }); };
/* ---- the passage: put in with the heating, and left off the plans ---- */
reuse('p_cable', 'd_cable', {
  scn: 'brandt', name: 'Behind the books', grade: { ...GY, exp: 1.30 }, mute: ['helmet', 'wax', 'buckets', 'heap', 'hurr'], skip: ['k_volt', 'd_volts', 'hazard'], storm: 0,
  more(k, o) {
    duct_(o, [2.17, 2.46, -7.95], [2.17, 2.46, 7.95], .225, 2.8, 5);
    /* where she gets in. It has been open so often that it no longer shuts */ o.at(2.17, 2.225, 2.05, 0, m => { m.box(0, 0, 0, .36, .03, .42, S(0x020202, P.smooth, 1), .004); for (const s of [-1, 1]) { m.box(s * .20, -.012, 0, .035, .04, .48, mats.dark, .004); m.box(0, -.012, s * .23, .43, .04, .035, mats.dark, .004); } m.at(0, -.01, -.22, 0, q => { q.box(0, -.43, 0, .38, .43, .014, S(0x62645c, P.metal, .5, { m: .4 }), .004); for (let i = 0; i < 6; i++) q.box(0, -.38 + i * .06, .010, .28, .014, .008, mats.dark, .002); }, .16); });
    /* and what she does while she waits. She has reached as high as she can */ k.smear('k_kid1', 'S', -.72, 1.02, .98, .77, 'chalk', { a: .9 }).smear('k_kid2', 'E', -6.05, .98, 1.16, .91, 'chalk', { a: .9 }).smear('k_kid3', 'S', .56, .86, 1.20, .69, 'chalk', { a: .9 });
    k.prints([[1.7, 5.9], [.7, 4.3], [1.45, 2.55]], { c: 'wet', size: .185, boot: 1, step: .30, fade: .99, a: .9 });
    /* the luggage. He has had to put it down */ k.suit(-.95, 3.25, 1.0, 0x4a2a18, { open: 1 }); k.solid(-.95, 3.25, .6, .6, .3); for (let i = 0; i < 14; i++) { const a = i * 2.4, d = .28 + .075 * i; o.at(-.75 + Math.cos(a) * d * .8, .008 + (i % 3) * .002, 3.0 + Math.sin(a) * d, a, m => m.box(0, 0, 0, .075, .0025, .16, S(0x8c9476, P.smooth, .85), .0005)); } o.at(-.62, .02, 3.62, .7, m => cloth_(m, .26, 0xb9b6a6, .06, 5, 1.1));
    k.live({ on: 'pikegone' }, q => { q.trail([[1.75, 6.0], [.7, 5.3], [.15, 3.4], [.05, .6], [.2, -2.6], [.1, -5.0]], { w: .46, a: .9 }); q.smear('k_hands', 'E', 4.95, .62, .6, .6, 'wet', { a: .9 }); q.smear('k_drag', 'W', -5.0, .9, .01, .01, 'old'); });
    k.sign('p_s_gal', 'N', -1.55, 1.62, .78, .19, .10, .03); k.pool(.15, -5.2, .62, 0x340706, 0, .7); k.chips(1.0, 6.4, .5, 20, 0x6a4634, 8);
  }
});
/* ---- the drain: everything goes into it, and it comes out at Mill Street ---- */
reuse('p_sewer', 'd_drain', {
  scn: 'brandt', name: 'City drain', grade: { ...GU, exp: 1.30 }, mute: ['wax', 'boots', 'horn'], skip: ['k_w_sing', 'k_rush'], storm: 0,
  lights: [{ x: 0, y: 2.4, z: 6.8, r: 4.4, c: LC.sod(1.5) }, { x: 0, y: 2.4, z: .8, r: 5, c: LC.tube(1.5), fl: .9 }, { x: 0, y: 2.4, z: -5.8, r: 5, c: LC.tube(1.5), fl: .5 }, { x: 0, y: 2.2, z: -8.2, r: 4.2, c: LC.red(1.8), pulse: 1.5 }, { x: 1.7, y: 2.1, z: -2.3, r: 2.6, c: LC.bulb(1.5) }, { x: 1.2, y: 1.0, z: -6.9, r: 3.0, c: V(.50, .82, .46, 1.5) }],
  more(k, o) {
    /* eight: the outfall. A pipe as wide as a person, and what has been coming out of it since Saturday */
    k.on('E', -6.9, .74, m => { const ir = S(0x4c4f48, P.metal, .55, { m: .4 }), sl = S(0x66785a, P.wax, .20); m.rod([0, 0, -.02], [0, 0, .26], .46, .46, ir, 32); m.rod([0, 0, .26], [0, 0, .30], .52, .52, ir, 32); m.rod([0, 0, .301], [0, 0, .304], .40, .40, S(0x030403, P.smooth, .9), 30); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; m.ball(Math.cos(a) * .485, Math.sin(a) * .485, .305, .017, mats.rust, 9, 6, 1, .6); } for (let i = 0; i < 9; i++) { const x = -.27 + i * .066, d = .30 + .10 * Math.sin(i * 2.1), e = .05 + .04 * Math.sin(i * 1.3 + 1); m.hose([[x, -.30 - .02 * (i % 2), .296], [x, -.34, .30 + e], [x + .01, -.34 - d * .6, .325 + e * .5], [x, -.34 - d, .33]], [.020, .030, .020 + .010 * (i % 3), .010], sl, 9); } m.ball(0, -.37, .30, .33, sl, 20, 10, .16, .10); });
    k.solid(2.3, -6.9, .4, 1.0, 1.3); k.sign('u_s_drain', 'E', -7.85, 1.52, .84, .185, .10, .03); k.sign('b_fall', 'W', -6.75, 1.42, .46, .63, .10, .03);
    /* two of the five who came for him. The rest are further on */ k.body(-.95, 5.3, 2.2, 'w_merc', 1); k.body(1.55, 1.9, -1.0, 'w_mercB', 2); k.smear('k_run', 'E', 4.9, 1.05, .5, .6); k.smear('k_claw', 'W', 1.9, 1.75, .6, 1.0, 'bare'); k.shells(.2, 4.2, 1.3, 18, 6); k.smear('k_kid3', 'W', 8.35, .92, .78, .45, 'chalk', { a: .85 });
    k.sign('p_s_drain', 'S', 1.3, 1.65, .70, .18, .10, .03);
    /* the Chief of Police, as far as he got */ k.body(.78, 6.95, 2.5, 'x_pike', 1); k.R.dead[k.R.dead.length - 1].on = 'pikegone'; k.live({ on: 'pikegone' }, q => { q.pool(.95, 6.55, .62, 0x340706, 0, .7); q.trail([[-1.95, 7.6], [-.9, 7.5], [.1, 7.25], [.7, 7.0]], { w: .40 }); });
  }
});
/* ---- five: the hanging store. They had run out of beds ---- */
reuse('n_hang', 'l_four', {
  scn: 'brandt', name: 'Hanging store', grade: GU, storm: 0, mute: [], skip: [],
  wrap: { shell: (f, k) => { leave_(k, (x, y, z) => x === 4.8 && y === 2.36); return f; } },
  lights: [{ x: -2.4, y: 2.9, z: .9, r: 5.6, c: V(.75, .92, 1, 1.7), fl: .25 }, { x: 4.8, y: 2.9, z: -3.2, r: 4.0, c: V(.6, .8, 1, 1.2) }, { x: 2.0, y: 1.05, z: 3.3, r: 3.6, c: LC.bulb(1.5) }, { x: 3.2, y: 2.8, z: .2, r: 5, c: V(.6, .8, 1, .9) }, { x: 4.3, y: 2.5, z: 3.5, r: 3.0, c: LC.red(1.3), pulse: 1.2 }],
  more(k, o) { bringb_(k); k.sign('a_shield', 'E', 2.5, 1.95, .62, .62, .12, .04); k.pool(4.2, -2.3, .5, 0x340706, 0, .6); caged_(o, 4.3, 2.62, 3.98, PI, 0, 4, 0xff3a20); }
});
/* ---- three: observation. There are two windows, and a field in summer in both of them ---- */
const TBED = [-.02, -2.35], BWIN = 2.05;
/* a bed, and what is on it, in layers: the sheet and the pillow; a blanket from v0 down, over as much of somebody as k says; a strap across both of them */
const pillow_ = f => (u, v) => { const p = f(u, v), e = smooth(.35, .28, Math.abs(p[0])) * smooth(-1.0, -.94, p[2]) * smooth(-.52, -.60, p[2]); p[1] = Math.max(p[1], lerp(p[1], .622, e)); return p; }, sheetbed_ = (m, sd) => drape_(m, 46, 78, pillow_(sheet3_(.418, 1.90, .530, .15, sd, 0)), S(0x7c7665, P.cloth, .96, { m: 2 }));
const blank_ = (m, sd, v0) => { const f = sheet3_(.442, 1.90, .549, .18, sd, 0); tuck_(m, f, v0); };
/* somebody under the blanket: how high they come, in the middle and out at the arms, from the pillow end to the foot. Measured off them, lying there */
const INB_ = {
  lie: { e: [.34, .43], t: [[-.5, .815, .735], [-.35, .812, .715, .395], [-.25, .803, .710, .400], [-.15, .797, .705, .405], [-.05, .795, .700, .405], [.05, .775, .690, .400], [.15, .748, .650], [.35, .730, .625], [.45, .710, .630], [.55, .690, .625], [.65, .670, .600], [.75, .645, .600], [.85, .695, .680], [.92, .732, .720], [.95, .715, .690]] },
  prop: { e: [.32, .43], t: [[-.3, .790, .680], [-.2, .765, .690], [-.1, .742, .690], [0, .722, .660], [.1, .700, .640], [.2, .690, .645], [.3, .660, .620], [.38, .645, .600], [.46, .690, .670], [.52, .735, .720], [.6, .745, .730], [.67, .720, .690], [.75, .565, .560], [.95, .553, .553]] },
  kid: { e: [.24, .35], t: [[-.45, .755, .690], [-.3, .755, .685], [-.2, .747, .675], [-.1, .735, .675], [0, .725, .670], [.1, .725, .670], [.2, .705, .655], [.3, .675, .645], [.5, .672, .650], [.6, .685, .680], [.66, .670, .650], [.74, .565, .560], [.95, .553, .553]] }
};
const over_ = (who, { w = .442, hang = .18, up = 0, sd = 1 } = {}) => { const { e, t } = INB_[who], f = sheet3_(w, 1.90, .549 + up, hang, sd, 0); return (u, v) => { const p = f(u, v); if (Math.abs(u - .5) > .3001) return p; const a = Math.abs(p[0]), z = (v - .5) * 1.90; let i = 1; while (i < t.length - 1 && t[i][0] < z) i++; const A = t[i - 1], C = t[i], k = clamp((z - A[0]) / (C[0] - A[0]), 0, 1), hc = lerp(A[1], C[1], k), ha = lerp(A[2], C[2], k), e0 = lerp(A[3] || e[0], C[3] || e[0], k), y = a < e0 ? lerp(hc, ha, smooth(.08, e0, a)) : lerp(ha, .549, smooth(e0, Math.max(e[1], e0 + .036), a)), q = smooth(.43, .36, a); p[1] = Math.max(p[1], y + .025 + up + q * (.014 * (n3(p[0] * 5 + sd, v * 13, sd) - .5) + .004 * Math.sin(p[0] * 21 + v * 46 + sd))); return p; }; };
/* an army blanket, and the edge of the sheet turned back over it */
const tuck_ = (m, f, v0) => { drape_(m, 46, 52, (u, v) => { const p = f(u, lerp(v0, 1, v)); p[1] += .008 * smooth(.05, 0, v); return p; }, S(0x34382e, P.cloth, .97, { m: 2 })); drape_(m, 46, 10, (u, v) => { const p = f(u, lerp(v0 - .035, v0 + .060, v)); p[1] += .009 + .006 * Math.sin(PI * v); p[0] *= 1.012; return p; }, S(0x7c7665, P.cloth, .96, { m: 2 })); };
const strap_ = (m, who, v0) => { const f = over_(who, { w: .450, hang: .30, up: .008 }), st = S(0x3a2014, P.cloth, .62); drape_(m, 60, 2, (u, v) => { const p = f(u, v0 + .030 * v); p[1] += .004; return p; }, st, 0); const q = f(.5 + .3 * .06 / .45, v0 + .015); m.at(.06, q[1] + .004, q[2], 0, b => { b.box(0, 0, 0, .058, .006, .074, S(0x8a8e88, P.smooth, .3, { m: .5 }), .002); b.box(0, .004, 0, .034, .006, .050, st, .001); b.rod([-.014, .009, 0], [.020, .009, 0], .0028, .0028, mats.steel, 8); }); };
reuse('n_ward', 'l_ward', {
  scn: 'brandt', name: 'Observation', grade: { ...GU, sat: .74 }, storm: 0, skip: ['l_quiet', 'k_w_knock', 'k_w_still'], mute: ['radiator'],
  wrap: { shell: (f, k) => { leave_(k, (x, y, z, r, fn) => x === -3.9 && /inbed/.test(String(fn))); return f; }, live: (f, k) => (c, fn) => c.off === 'dr_bed1' || c.on === 'dr_bed1' ? k : f(c, fn) },
  lights: [{ x: -2.05, y: 1.7, z: -3.0, r: 4.2, c: V(.95, .92, .66, 1.9) }, { x: 2.05, y: 1.7, z: -3.0, r: 4.2, c: V(.95, .92, .66, 1.9), off: 'wbreak' }, { x: -5.1, y: 1.15, z: -2.4, r: 3.4, c: LC.bulb(1.6) }, { x: 5.4, y: 2.4, z: 1.9, r: 3.6, c: LC.red(1.2), pulse: 1 }, { x: 0, y: 2.6, z: 1.4, r: 5, c: V(.6, .75, .9, .7), fl: .5 }, { x: 4.4, y: 1.5, z: 2.9, r: 3.0, c: V(.7, .95, .9, 1.2) }],
  more(k, o) {
    /* his, with two straps across it, and hers */ o.at(-.02, 0, -2.35, 0, m => sheetbed_(m, 1)); o.at(-3.9, 0, -2.35, 0, m => sheetbed_(m, 5)); const at = (x, fn) => (q, m) => m.at(x, 0, -2.35, 0, fn);
    k.live({ off: 'b_up' }, at(-.02, m => tuck_(m, over_('lie'), .335))).live({ off: 'b_str' }, at(-.02, m => { strap_(m, 'lie', .440); strap_(m, 'lie', .880); })).live({ on: 'b_up', off: 'well' }, at(-.02, m => tuck_(m, over_('prop'), .353))).live({ on: 'well' }, at(-.02, m => bedback_(m, 1)));
    k.live({ off: 'b_kid' }, at(-3.9, m => blank_(m, 5, .335))).live({ on: 'b_ill' }, at(-3.9, m => tuck_(m, over_('kid', { sd: 5 }), .300))).live({ on: 'well' }, at(-3.9, m => bedback_(m, 5)));
    k.sign('b_ward', 'W', -1.05, 1.28, .98, .70, .10, .03); k.sign('b_chart', 'N', .62, 1.55, .30, .395, .06, .02); k.smear('k_kid3', 'N', -.96, .98, .66, .38, 'chalk', { a: .9 });
    /* the bench on the south side, where it is made up */ k.put(4.55, 3.08, PI, 2.5, .68, .86, m => { const t = S(0x8b8d80, P.metal, .4, { m: .2 }), w = S(0xa9a99c, P.tile, .25); m.box(0, .82, 0, 2.5, .04, .68, w, .008); for (const s of [-1, 0, 1]) m.box(s * .84, .08, -.02, .78, .74, .60, t, .012); for (const s of [-1, 0, 1]) { m.box(s * .84, .46, .285, .70, .30, .016, S(0x7c7e72, P.metal, .42, { m: .2 }), .006); m.box(s * .84, .12, .285, .70, .30, .016, S(0x7c7e72, P.metal, .42, { m: .2 }), .006); for (const y of [.62, .28]) m.box(s * .84, y, .300, .14, .016, .018, mats.chrome, .004); } m.box(0, 0, -.02, 2.4, .08, .54, mats.dark, .004); m.box(0, .86, -.325, 2.5, .10, .02, w, .004); });
    k.tube(4.55, 2.36, 3.36, 1.3, 'x', 3.2, 0xdff0e4); /* and what it is spun in */ spinner_(k, 5.30, .75, -PI / 2);
    k.live({ on: 'wbreak', fix: 1 }, (q, m) => { /* it was never a window */ m.rect([BWIN - .66, 1.18, -3.420], [1.32, 0, 0], [0, 1.18, 0], [0, 0, 1], S(0x030303, P.smooth, 1)); for (const [x, y, a, l] of [[-.55, 1.30, .5, .5], [.48, 1.26, -.6, .6], [-.35, 2.24, 2.3, .4], [.52, 2.2, -2.2, .5], [.02, 1.2, .1, .4]]) m.at(BWIN + x, y, -3.34, 0, w => w.box(0, 0, 0, .04, l, .03, LM.teak, .004), .35, a); q.glass(BWIN, -2.6, .9, 60, 0x9fb0ac, 6); q.chips(BWIN + .2, -2.9, .7, 40, 0x6a6c60, 9); });
  }
});
/* ---- seven: freight. The light in the roof is a lamp as well ---- */
const ROWZ = 1.30, GAPX = 1.30, LOADX = [-1.98, GAPX, 2.95, 4.36], CRAY = 4.02;
/* a packing case: w by d by h, standing on y 0 */
const fcase_ = (m, w, d, h, sd = 1, o = {}) => { const g = mulberry(sd), c = [0x6c5636, 0x5e4a30, 0x756040][sd % 3], bd = S(c, P.plank, .82), bt = S(o.bt || 0x4a3822, P.wood, .8), ir = S(0x3a3632, P.metal, .55, { m: .5 }); m.box(0, .08, 0, w - .05, h - .08, d - .05, bd, .006); for (const s of [-1, 1]) m.box(s * (w / 2 - .14), 0, 0, .12, .09, d - .04, bt, .006); for (const [L, D, r] of [[w, d, 0], [w, d, PI], [d, w, PI / 2], [d, w, -PI / 2]]) m.at(0, 0, 0, r, q => { const z = D / 2 - .012, n = L > 1.2 ? 3 : 2; for (const y of [.10, h - .11]) q.box(0, y, z, L - .01, .11, .026, bt, .005); for (let i = 0; i < n; i++) q.box(-L / 2 + .055 + i * (L - .11) / (n - 1), .10, z + .001, .10, h - .12, .026, bt, .005); for (let i = 0; i < n; i++) for (const y of [.155, h - .055]) q.ball(-L / 2 + .055 + i * (L - .11) / (n - 1), y, z + .016, .010, ir, 7, 5, 1, .5); if (L > 1 && g() < .8 && !o.plain) q.at((g() - .5) * .2, h / 2 - .17, z - .010, 0, w_ => w_.rect([-.17, 0, 0], [.34, 0, 0], [0, .34, 0], [0, 0, 1], S(0xb8b49c, P.atlas, .9, { a: .75 }), AT.a_shield)); }); if (o.ir) for (const s of [-1, 1]) { const x = s * (w / 2 - .30); m.box(x, h - .004, 0, .07, .008, d + .01, ir, .002); for (const e of [-1, 1]) m.box(x, .02, e * (d / 2 + .004), .07, h - .02, .008, ir, .002); } m.box(0, h - .012, 0, w - .02, .02, d - .02, bd, .004); };
/* the one that goes on the hook: iron bands, an eye in each corner, and the chains that meet over it */
const fload_ = (m, big) => { const w = big ? 1.5 : .95, h = big ? 1.2 : .62, d = big ? 1.08 : .80; fcase_(m, w, d, h, big ? 5 : 3, { ir: 1 }); for (const s of [-1, 1]) for (const e of [-1, 1]) m.hose([[s * (w / 2 - .30) - .03, h, e * (d / 2 - .1)], [s * (w / 2 - .30) - .03, h + .05, e * (d / 2 - .1)], [s * (w / 2 - .30) + .03, h + .05, e * (d / 2 - .1)], [s * (w / 2 - .30) + .03, h, e * (d / 2 - .1)]], .011, mats.steel, 8); if (big) { m.at(0, h * .5 - .15, d / 2 + .022, 0, q => q.rect([-.34, 0, 0], [.68, 0, 0], [0, .25, 0], [0, 0, 1], S(0xcfcab0, P.atlas, .9, { a: .85, m: 2 }), AT.b_car3)); } };
reuse('n_freight', 'l_works', {
  scn: 'brandt', name: 'Freight', grade: { ...GU, exp: 1.28 }, storm: 0, wet: .5, mute: ['tableq', 'stool', 'crate', 'hat', 'bike'], skip: ['l_price', 'l_van', 'l_law', 'clock', 'l_led', 'l_loaf', 'k_rota'],
  wrap: {
    shell: (f, k) => { leave_(k, (x, y, z) => (x === 2.6 && z === 4.98) || (x === 1.2 && z === 2.3) || (x === -.4 && z === 1.72) || (z === 4.55 && x < -2.7)); leave_(k, (x, y, z) => z === -1.75, 'box'); return f; },
    solid: (f, k) => (x, z, ...q) => x === 1.2 || x === 5.1 || x === -3.12 ? k : f(x, z, ...q), papers: (f, k) => (x, ...q) => x === -.8 ? k : f(x, ...q)
  },
  lights: [{ x: -2.0, y: 2.6, z: -1.6, r: 6.0, c: V(1, .88, .62, 1.9) }, { x: 2.0, y: 3.6, z: -.6, r: 8, c: LC.moon(1.5) }, { x: -3.2, y: 2.9, z: -4.5, r: 4.4, c: LC.red(2.2), pulse: 1.3 }, { x: 2.6, y: 2.9, z: 4.3, r: 5.0, c: LC.sod(1.8) }, { x: -5.4, y: 3.2, z: 1.4, r: 6, c: LC.moon(1.1) }, { x: 3.75, y: 1.30, z: -3.45, r: 9.0, c: LC.bulb(3.4) }, { x: -1.4, y: 2.7, z: 3.9, r: 4.6, c: LC.tube(1.2), fl: .5 }],
  perch: [[-3.6, -4.4, 3.5], [6.4, -4.3, 3.5], [1.3, -4.6, 3.2], [-3.9, .3, 3.3], [6.4, -.2, 3.4], [-3.6, 4.5, 3.5], [6.4, 4.4, 3.5], [.6, 4.6, 3.3], [-3.9, 2.4, 3.3]],
  more(k, o) {
    bringb_(k);
    /* somebody has walled the hall across with what there was, and left one way through, and then stood something in that */
    const row = [[-3.45, 1.50, 1.60, 1], [-1.98, 1.32, 1.16, 2], [-.46, 1.60, 1.22, 4], [2.95, 1.42, 1.90, 7], [4.36, 1.30, 1.30, 8]]; for (const [x, w, h, sd] of row) { o.at(x, 0, ROWZ, 0, m => fcase_(m, w, 1.10, h, sd)); k.solid(x, ROWZ, w + .06, 1.16, h); } o.at(-3.5, 1.60, 1.28, .12, m => fcase_(m, .9, .8, .62, 11)); k.solid(6.86, ROWZ, .30, 1.1, 1.6); for (let i = 0; i < 2; i++) o.at(6.80, 0, 1.02 + i * .36, 0, m => { const c = S(i ? 0x6a2a1e : 0x2e4c56, P.metal, .4, { m: .2 }); m.lathe(0, 0, [[.125, 0], [.13, .02], [.13, 1.25], [.11, 1.36], [.045, 1.44], [.04, 1.52]], c, 22, 1); m.cyl(0, 1.52, 0, .03, .08, mats.brass, 12); m.rod([-.05, 1.60, 0], [.05, 1.60, 0], .012, .012, mats.brass, 8); });
    /* overhead: a rail right across, and a hoist that runs on it. The hoist is 69-pol2-parts.js */
    { const st = S(0x6a5320, P.metal, .5, { m: .3 }), fr = LM.frame; for (const x of [-3.6, -.6, 2.4, 5.4]) { o.box(x, 4.16, .45, .10, .12, 2.72, fr, .008); o.box(x, CRAY + .10, ROWZ, .14, .06, .16, fr, .006); } o.box(1.45, CRAY, ROWZ, 11.0, .12, .10, st, .008); for (const s of [-1, 1]) o.box(1.45, CRAY - .05, ROWZ + s * .09, 11.0, .025, .10, st, .004); for (const x of [-4.02, 6.92]) o.box(x, CRAY - .12, ROWZ, .06, .26, .24, fr, .01); }
    /* the flex the buttons hang on */ k.lead([[-.95, CRAY - .06, ROWZ], [-.60, 3.5, ROWZ], [-.42, 2.5, ROWZ], [-.40, 1.96, ROWZ]], .014, 0x161614);
    /* beside the shutter: up, and a hole where DOWN used to be */ k.on('S', SBUT_[0], 1.08, m => { const c = S(0x3c4644, P.metal, .46, { m: .4 }); m.box(0, 0, .045, .15, .30, .09, c, .012); m.box(0, .02, .0915, .115, .26, .004, S(0xa8841e, P.smooth, .5), .001); m.rod([0, .20, .09], [0, .20, .112], .030, .028, S(0x1f6a34, P.smooth, .3, { e: .55 }), 22); m.rod([0, .09, .0935], [0, .09, .0945], .026, .026, mats.black, 20); m.pipe([[0, .30, .035], [0, .8, .035], [0, 2.3, .035]], .012, c, 9); });
    /* somebody took off a good coat, and folded it, and did not come back for it */ k.live({ on: 'b_kc' }, (q, m) => coat_(m, 6.93, 1.62, -3.35, -PI / 2, 0x8d9096));
    /* the watchman's lamp, on the end of the counter, still pointing at what he was told to watch */ fieldlamp_(o, 3.72, .975, -3.85, -.44, 9);
    k.sign('b_mani', 'N', 5.25, 1.72, 1.12, .80, .10, .03); k.sign('a_shield', 'N', .9, 2.75, 1.2, 1.2, .14, .05); k.sign('u_line', 'S', -1.6, 2.0, 2.4, .66, .10, .03);
    k.body(-1.9, -2.2, 1.9, 'w_merc', 1); k.R.dead[k.R.dead.length - 1].off = 'dr_frt1'; k.pool(-2.1, -2.6, .5, 0x340706, 0, .8); k.body(5.5, -2.2, -2.4, 'w_docB', 0); k.pool(5.3, -2.4, .45, 0x340706, 0, 1.5); k.smear('k_claw', 'W', -2.9, 2.2, .6, 1.0, 'bare'); k.shells(-1.2, -1.2, 1.1, 20, 4); k.papers(3.2, .012, -2.2, 5, 1.6); k.trolley(-2.5, 3.6, .3);
    /* two of the ice cans, out of the way of the lane behind the tank */ for (let i = 0; i < 2; i++) o.at(-2.44 + i * .38, 0, 4.60, .07 * i - .03, m => icecan_(m)); k.solid(-2.25, 4.60, .86, .60, 1.1);
    /* this side of it nobody has walked since it was shut */ k.crate(-3.5, 2.9, .7, .6, .15); k.drum(4.9, 4.3, 0x3a4a50);
  }
});
LINKS.push(
  { id: 'p_books', a: 'p_chief', ap: [-3.5, 1.0], b: 'p_cable', bp: [2.5, 6], style: 'arch', w: 1.0, lock: 'books', hid: 'books' },
  { id: 'p_sew', a: 'p_cable', ap: [0, -8], b: 'p_sewer', bp: [-2.5, 7.6], style: 'down', w: 1.3, sa: 'p_s_drain' },
  { id: 'p_sew2', a: 'n_hang', ap: [4.8, -4], b: 'p_sewer', bp: [0, -9], style: 'ladder' },
  { id: 'n_hang', a: 'n_spine', ap: [-3, .4], b: 'n_hang', bp: [4.3, 4], style: 'double', w: 1.7, skin: 'cold', sa: 'u_s_hang', sb: 'u_s_spine', lock: 'hang', hp: 600 },
  { id: 'n_ward', a: 'n_spine', ap: [3, 5.2], b: 'n_ward', bp: [-6, 1.2], style: 'double', w: 1.7, hh: 2.06, skin: 'ward', sa: 'u_s_ward', sb: 'u_s_spine', lock: 'ward', hp: 300 },
  { id: 'n_frt', a: 'n_ward', ap: [6, -1.4], b: 'n_freight', bp: [-3.2, -5], style: 'steel', w: 1.3, skin: 'aegis', sa: 'u_s_freight', sb: 'u_s_ward', lock: 'frt', hp: 420 },
  { id: 'n_plat', a: 'n_freight', ap: [2.6, 5], b: 'p_train', bp: [4.5, -3], style: 'shutter', w: 2.1, skin: 'blast', sa: 'u_s_train', sb: 'u_s_freight', lock: 'plat' }
);
