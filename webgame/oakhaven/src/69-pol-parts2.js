/* ---------- act two, the first half: what moves in the station and under it, and what moves when you are not looking ---------- */
/* a loop round two wheels, as a belt goes: the outline of both of them together */
const beltpts_ = L => { const P_ = L.flatMap(([x, y, r]) => Array.from({ length: 40 }, (_, i) => [x + Math.cos(i * TAU / 40) * r, y + Math.sin(i * TAU / 40) * r])).sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = Q => { const o = []; for (const p of Q) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (p[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (p[0] - o[o.length - 2][0]) <= 0) o.pop(); o.push(p); } o.pop(); return o; }; return [...half(P_), ...half(P_.slice().reverse())]; };
/* [round, up] of the two wheels on the compressor: the motor's, and the one that does the work */
const AIRW = [[0, 1.18, .075], [.31, 1.13, .190]], AIRX = .315;
Object.assign(Dyn, {
  /* the Chief's other case. What was in it has left its shape in the velvet */
  magcase: n => mesh('p_magcase' + n, () => {
    const b = new MB(), w = S(0x33200f, P.wood, .34), v = S(0x22356e, P.cloth, .96), d = S(0x0b1024, P.cloth, .98), br = S(0xb08a3c, P.smooth, .28, { m: .5 }); b.box(0, 0, 0, .42, .050, .26, w, .006); b.box(0, .0445, 0, .39, .010, .23, v, .003); b.box(-.060, .0548, .038, .215, .0012, .032, d, .0003); b.box(.062, .0548, .034, .066, .0012, .056, d, .0003); b.box(.104, .0548, .036, .040, .0012, .044, d, .0003); b.at(.138, .0548, -.018, .42, q => q.box(0, 0, 0, .044, .0012, .128, d, .0003)); b.at(.078, .0548, -.010, 0, q => q.lathe(0, 0, [[.012, 0], [.012, .0012], [.022, .0012], [.022, 0]], d, 18, 0));
    b.at(0, .050, -.128, 0, q => { q.box(0, 0, .130, .42, .030, .26, w, .006); q.box(0, -.0035, .130, .37, .004, .21, v, .002); }, -1.92); for (const s of [-1, 1]) { b.box(s * .12, .030, .131, .030, .020, .004, br, .001); b.rod([s * .14 - .02, .052, -.131], [s * .14 + .02, .052, -.131], .004, .004, br, 8); } for (let i = 0; i < 6; i++) { const x = -.145 + i * .028; b.rod([x, .050, -.070], [x, .0556, -.070], .0078, .0078, d, 14); if (i < n) { b.rod([x, .050, -.070], [x, .0600, -.070], .0068, .0068, br, 14); b.rod([x, .0600, -.070], [x, .0603, -.070], .0026, .0026, mats.steel, 10); } } return b;
  }),
  /* somebody left the radio on */
  pilotl: () => mesh('p_pilot', () => { const b = new MB(); b.box(.150, .167, .1125, .088, .078, .0008, S(0xffc060, P.smooth, .4, { e: 2.1 }), .0002); for (let i = 0; i < 6; i++) b.box(.117 + i * .013, .185, .1132, .0018, .045, .0006, mats.black, .0001); b.box(.156, .170, .1134, .0024, .074, .0006, S(0x7a1c12, P.smooth, .4), .0001); return b; }),
  /* beside the stair: up, or down */
  liftsw: k => mesh('p_liftsw' + k, () => { const b = new MB(), c = S(0x3c4644, P.metal, .46, { m: .4 }), g = S(0xa8841e, P.smooth, .5); b.box(0, 0, .045, .20, .34, .09, c, .012); b.box(0, .02, .0915, .15, .30, .004, S(0x1a2020, P.smooth, .5), .001); for (const s of [-1, 1]) b.box(s * .020, .10, .100, .010, .14, .026, mats.steel, .002); b.at(0, .17, .098, 0, q => { q.rod([-.030, 0, 0], [.030, 0, 0], .009, .009, mats.steel, 10); q.rod([0, 0, 0], [0, 0, .105], .007, .006, mats.steel, 10); q.ball(0, 0, .112, .017, S(0x8a1c12, P.smooth, .3), 14, 10); }, k ? -.80 : .80); for (const [y, u] of [[.285, 1], [.045, -1]]) b.at(0, y, .094, 0, q => q.tri(q.vert([-.022, -.014 * u, 0], [0, 0, 1], g), q.vert([.022 * u, -.014 * u, 0], [0, 0, 1], g), q.vert([0, .022 * u, 0], [0, 0, 1], g))); b.pipe([[0, .34, .03], [0, .8, .03], [0, 1.8, .03]], .011, c, 9); return b; }),
  cslot: () => mesh('p_cslot', () => { const b = new MB(), c = S(0x9aa39e, P.smooth, .34, { m: .25 }), A = AT.u_card; b.box(0, 0, .035, .26, .46, .07, S(0x2c3634, P.metal, .46, { m: .4 }), .012); b.box(0, .015, .0715, .225, .43, .004, c, .001); b.rect([-.095, .20, .0742], [.19, 0, 0], [0, .152, 0], [0, 0, 1], S(0xffffff, P.atlas, .4, { e: .12 }), A); b.box(0, .10, .080, .150, .046, .020, S(0x20282a, P.smooth, .36), .004); b.box(0, .121, .0905, .112, .0045, .0012, mats.black, 0); b.rod([0, .395, .060], [0, .395, .080], .026, .024, S(0x20282a, P.smooth, .36), 20); b.pipe([[0, .46, .03], [0, .9, .03], [0, 2.2, .03]], .012, S(0x3c4644, P.metal, .46, { m: .4 }), 9); return b; }),
  liftlev: () => mesh('p_liftlev', () => { const b = new MB(); b.rod([-.035, 0, 0], [.035, 0, 0], .020, .020, mats.steel, 14); b.rod([0, 0, 0], [0, .27, 0], .011, .009, mats.steel, 12); b.rod([0, .25, 0], [0, .36, 0], .019, .017, S(0x14110f, P.smooth, .36), 16); b.ball(0, .365, 0, .0195, S(0x14110f, P.smooth, .3), 14, 9); return b; }),
  /* ten feet of the shaft, as it looks from the cage: brick, a guide, somebody's cables. k: there is a lamp on it */
  cshaft: k => mesh('p_cshaft' + k, () => {
    const b = new MB(), br = S(0x4a463c, P.brick, .95), con = S(0x3c3e3a, P.concrete, .9), ir = S(0x2e3634, P.metal, .55, { m: .35 }), r = mulberry(5 + k); b.rect([-3, 0, 0], [6, 0, 0], [0, 3.2, 0], [0, 0, 1], br); b.box(0, 0, .03, 6, .26, .10, con, .01); b.box(0, 1.5, .05, 6, .10, .09, ir, .006); b.box(0, 0, .12, .09, 3.2, .05, ir, .004); b.box(0, 0, .17, .030, 3.2, .06, mats.steel, .003); for (const y of [.5, 2.2]) b.box(0, y, .08, .26, .12, .07, ir, .005); for (const [x, c, q] of [[-1.55, 0x1a1a1a, .022], [-1.47, 0x3a2018, .015], [1.62, 0x20282a, .028]]) b.pipe([[x, 0, .07], [x, 1.6, .07], [x, 3.2, .07]], q, S(c, P.smooth, .6), 8); for (let i = 0; i < 5; i++) { const x = -2.2 + r() * 4.4, h = .6 + r() * 1.4; b.rect([x, 3.0 - h, .003], [.10 + r() * .16, 0, 0], [0, h, 0], [0, 0, 1], S(0x6a5c44, P.brick, .6)); }
    if (k) { b.box(.95, 1.72, .07, .16, .26, .10, ir, .01); b.box(.95, 1.75, .125, .12, .20, .05, LAMP(0xffc890, 5.5), .02); for (const e of [-.05, 0, .05]) b.rod([.95 + e, 1.73, .158], [.95 + e, 1.97, .158], .004, .004, ir, 6); } return b;
  }),
  blk: () => mesh('p_blk', () => { const b = new MB(); cblock_(b); return b; }),
  wlever: () => mesh('p_wlever', () => { const b = new MB(); b.box(0, 0, 0, .030, .42, .016, mats.steel, .005); b.rod([0, .38, 0], [0, .52, 0], .021, .019, S(0xb02214, P.smooth, .34), 16); b.ball(0, .53, 0, .023, S(0xb02214, P.smooth, .3), 16, 10); return b; }),
  /* the compressor's two wheels, its belt, and its belt on the floor */
  airpul: () => mesh('p_airpul', () => { const b = new MB(), st = S(0x6a7270, P.metal, .36, { m: .6 }); b.rod([-.030, 0, 0], [.030, 0, 0], .066, .066, st, 30); for (const s of [-1, 1]) b.rod([s * .026, 0, 0], [s * .034, 0, 0], .076, .076, st, 30); for (let i = 0; i < 4; i++) { const a = i * PI / 2; b.rod([.034, Math.cos(a) * .042, Math.sin(a) * .042], [.041, Math.cos(a) * .042, Math.sin(a) * .042], .008, .008, mats.dark, 8); } return b; }),
  airwheel: () => mesh('p_airwheel', () => { const b = new MB(), c = S(0x7a2a1c, P.metal, .42, { m: .3 }), n = 48, R = .182, P_ = [[R - .030, -.032], [R, -.032], [R + .010, -.026], [R + .002, -.020], [R + .002, .020], [R + .010, .026], [R, .032], [R - .030, .032], [R - .030, -.032]]; for (let i = 0; i < n; i++) { const a = i * TAU / n, d = (i + 1) * TAU / n, q = (t, [r, x]) => [x, Math.cos(t) * r, Math.sin(t) * r]; for (let j = 0; j < P_.length - 1; j++) { const e = P_[j], f = P_[j + 1], m = [f[1] - e[1], e[0] - f[0]], N = t => [-m[1], Math.cos(t) * m[0], Math.sin(t) * m[0]]; b.quad(b.vert(q(a, e), N(a), c), b.vert(q(d, e), N(d), c), b.vert(q(d, f), N(d), c), b.vert(q(a, f), N(a), c)); } } b.rod([-.036, 0, 0], [.036, 0, 0], .036, .036, c, 22); for (let i = 0; i < 5; i++) { const a = i * TAU / 5, p = [Math.cos(a), Math.sin(a)]; b.rod([0, p[0] * .028, p[1] * .028], [0, p[0] * (R - .022), p[1] * (R - .022)], .013, .010, c, 9); } b.rod([-.050, 0, 0], [.050, 0, 0], .014, .014, mats.steel, 14); return b; }),
  airbelt: () => mesh('p_airbelt', () => { const b = new MB(), st = S(0x2a1d14, P.cloth, .7), L = beltpts_(AIRW.map(([z, y, r]) => [z, y, r + .003])), M_ = beltpts_(AIRW.map(([z, y, r]) => [z, y, r + .009])), n = L.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n, A = L[i], B = L[j], N = [0, -(B[0] - A[0]), B[1] - A[1]], l = Math.hypot(...N) || 1, m = N.map(v => v / l), at = (p, k, x) => [x, p[1] - m[1] * k, p[0] - m[2] * k]; for (const [k, s] of [[.007, 1], [0, -1]]) b.quad(...[[A, -.019], [B, -.019], [B, .019], [A, .019]].map(([p, x]) => b.vert(at(p, k, x), m.map(v => -v * s), st))); for (const x of [-.019, .019]) b.quad(...[[A, 0], [B, 0], [B, .007], [A, .007]].map(([p, k]) => b.vert(at(p, k, x), [Math.sign(x), 0, 0], st))); } void M_; return b; }),
  airbelt0: () => mesh('p_airbelt0', () => { const b = new MB(), st = S(0x2a1d14, P.cloth, .7), P_ = []; for (let i = 0; i <= 44; i++) { const a = i * TAU / 44, r = .26 + .07 * Math.sin(a * 2 + .6) + .04 * Math.sin(a * 3); P_.push([Math.cos(a) * r * 1.25, Math.sin(a) * r, .020 + .012 * Math.sin(a * 2)]); } for (let i = 0; i < 44; i++) { const [x0, z0] = P_[i], [x1, z1] = P_[i + 1], d = [x1 - x0, z1 - z0], l = Math.hypot(...d) || 1, n = [-d[1] / l, d[0] / l]; for (const s of [1, -1]) b.quad(...[[x0, z0, 0], [x1, z1, 0], [x1, z1, .038], [x0, z0, .038]].map(([x, z, y]) => b.vert([x + n[0] * .0035 * s, y + .002, z + n[1] * .0035 * s], [n[0] * s, 0, n[1] * s], st))); b.quad(...[[x0, z0, 1], [x1, z1, 1], [x1, z1, -1], [x0, z0, -1]].map(([x, z, s]) => b.vert([x + n[0] * .0035 * s, .040, z + n[1] * .0035 * s], [0, 1, 0], st))); } return b; }),
  airgauge: () => mesh('p_airgauge', () => { const b = new MB(), A = AT.u_psi, R = .145, n = 44, st = S(0xffffff, P.atlas, .4, { e: .16 }), c = b.vert([0, 0, .046], [0, 0, 1], st, (A[0] + A[2]) / 2, (A[1] + A[3]) / 2), v = Array.from({ length: n }, (_, i) => { const a = i * TAU / n, x = Math.cos(a), y = Math.sin(a); return b.vert([x * R * .97, y * R * .97, .046], [0, 0, 1], st, lerp(A[0], A[2], .5 + x * .485), lerp(A[1], A[3], .5 + y * .485)); }); for (let i = 0; i < n; i++) b.tri(c, v[i], v[(i + 1) % n]); b.rod([0, 0, 0], [0, 0, .044], R * 1.04, R * 1.04, BRASS_, 44); const P_ = []; for (let i = 0; i <= 44; i++) P_.push([Math.cos(i * TAU / 44) * R * 1.02, Math.sin(i * TAU / 44) * R * 1.02, .050]); b.hose(P_, .0095, BRASS_, 9); b.rod([0, -R, .02], [0, -R - .09, .02], .016, .016, BRASS_, 14); return b; }),
  airhand: () => mesh('p_airhand', () => { const b = new MB(), k = S(0x120e0c, P.smooth, .4); b.loft([[-.030, .0060], [0, .0062], [.095, .0026], [.112, .0006]].map(([x, h]) => ({ p: [x, 0, 0], r: [h, .0014], u: [0, 1, 0], v: [0, 0, 1], st: k })), 8, 3); b.rod([0, 0, -.003], [0, 0, .005], .0105, .0095, BRASS_, 16); return b; }),
  /* a bit of a glass roof, coming down */
  skyglass: i => mesh('p_skyg' + i, () => { const b = new MB(), r = mulberry(i * 17 + 3), g = S(0xa8c0c4, P.smooth, .05, { e: .16 }), n = 4 + (r() * 3 | 0), P_ = Array.from({ length: n }, (_, j) => { const a = (j + r() * .5) * TAU / n, l = .09 + r() * .22; return [Math.cos(a) * l, Math.sin(a) * l]; }); for (const s of [1, -1]) { const v = P_.map(p => b.vert([p[0], .003 * s, p[1]], [0, s, 0], g)); for (let j = 1; j < n - 1; j++) b.tri(v[0], v[j], v[j + 1]); } if (i > 4) b.hose([[-.6, .02, 0], [-.1, .05, .06], [.5, 0, -.04]], .020, PD.iron, 7); return b; }),
  /* something to sit on, at the end of a night */
  goods: () => mesh('p_goods', () => { const b = new MB(); crate_(b, .62, .44, 7); return b; })
});

SCN.hale.draw = (r, sc, add, dt, time) => {
  const V = G.v, sh = Intro.shot, F = sh && sh.fl ? { ...G.flags, ...sh.fl } : G.flags, T = this_, fresh = sh && sh !== T.sh_ || T.lg !== G, ease = (k, v, q) => { const o = T['l' + k]; return T['l' + k] = o === undefined || fresh ? v : damp(o, v, q, dt); }, clear = (m, M) => sc.trans.push({ mesh: m, m: M }), lit = (x, y, z, rad, c) => sc.lights.unshift({ x, y, z, r: rad, h: 0, c }); if (!V.cd) return;
  if (F.flash && sh) { const t = Intro.t, v = t > .5 && t < .62 ? .8 : t > .78 && t < 1.7 ? 1 - (t - .78) / .95 : t > 4.1 && t < 4.22 ? .6 : 0; if (v > 0) G.light = Math.max(G.light || 0, v); }

  if (r === 'p_yard') yardDraw_(sc, add, V, F, time);

  if (r === 'p_hall') {
    const t = Intro.t; orrDraw_(add, sh && F.dome ? { or: V.or, orl: F.fallin ? smooth(1.45, 1.75, t) : 1 } : V, T, dt, fresh);
    if (F.dome) { const M = (time * 1.35) % 1; for (const k of [0, 1]) add(Dyn.rain1(), M4.trs(0, (k - M) * 10.2, 0), { noShadow: 1, noRefl: 1 }); }
    /* the floor, one board after another */ if (F.orrgo && !F.floor) for (let i = 0; i < SLAT.n; i++) { const u = clamp(((sh ? t : G.t - (V.orgT || 0)) - .9 - i * .30) / .62, 0, 1); add(Dyn.slat(i), M4.trs(0, SLAT.y(i) * u * u * (3 - 2 * u), SLAT.z(i))); }
    /* the roof, all at once, and what was on it */ if (F.fallin && sh) { const u = Math.max(0, t - .12); for (let i = 0; i < 46; i++) { const g = _h3(i, 1, 4), d = Math.sqrt(_h3(i, 2, 4)) * 2.5, a = g * TAU, q = Math.max(0, u - _h3(i, 3, 4) * .28), y = 9.5 + _h3(i, 4, 4) * .8 - q * (1.5 + _h3(i, 5, 4) * 2) - 4.9 * q * q; if (y > .03) add(Dyn.skyglass(i % 8), M4.trs(Math.cos(a) * d * (1 + q * .25), y, Math.sin(a) * d * (1 + q * .25), q * (2 + g * 7), a, q * (5 - g * 6), .7 + g)); } for (const f of G.foes) if (f.tmp && f.fallin) f.y = Math.max(0, 11.2 - 4.9 * u * u - 1.5 * u); }
  }

  if (r === 'p_arms') {
    if (!F.rtaken) add(Dyn.rackgun(), M4.mul(M4.trs(-.35, 0, 3.48, 0, PI), M4.trs(.20, .15, .235))); const a = ease('cg', F.cageo ? 1 : 0, 2.6); add(Dyn.cableaf(), M4.trs(4.075, .05, -2.955, 0, 1.85 * a)); if (!F.cageo) add(itemMesh('venus'), M4.trs(VSHELF_[0], VSHELF_[2], VSHELF_[1], 0, .5));
  }

  if (r === 'p_squad' && !F.pf) { const M = M4.trs(-4.3, 1.365, 4.12, 0, 2.6); add(Dyn.pilotl(), M, { noShadow: 1 }); const p = M4.pt(M, .15, .17, .30), k = .8 + .2 * Math.sin(time * 2.3) * Math.sin(time * 7.1); lit(p[0], p[1], p[2], 1.7, [1.05 * k, .66 * k, .26 * k]); }

  if (r === 'p_chief') add(Dyn.magcase(F.gcase ? 0 : 3), M4.trs(GCASE_[0], GCASE_[2], GCASE_[1], 0, PI + .14));

  if (r === 'p_cells') cellDraw_(add, sh && sh.r === r && F.kira === undefined && F.cell3 ? V.cd.map((v, i) => F['gate' + i] ? 1 : v) : V.cd);

  if (r === 'p_lift') {
    add(Dyn.liftsw(F.below ? 1 : 0), M4.trs(1.05, .98, 7.985, 0, PI)); add(Dyn.cslot(), M4.trs(HSLOT_[0], 1.02, -7.985)); const k = F.liftin ? 'g' : F.called ? Math.sin(time * 5) > 0 ? 'a' : 'o' : F.ridden ? 'o' : 'r', c = { g: [.10, .62, .26], a: [.80, .46, .16], r: [.62, .09, .05] }[k]; add(Dyn.lens(k), M4.trs(HSLOT_[0], 1.415, -7.905, 0, 0, 0, .84)); if (c) lit(HSLOT_[0], 1.45, -7.62, 1.7, c); if (F.liftin && !F.ridden) lit(0, 2.2, -7.5, 4.2, [1.6, 1.8, 1.5]);
  }

  if (r === 'p_cage') {
    const y = (V.ride || 0) * 2.7, a = ease('lv', Post.who('lever') && F.liftin && !F.ridden ? 1 : 0, 9); add(Dyn.liftlev(), M4.mul(M4.trs(-1.56, 1.07, -1.80, 0, PI / 2), M4.trs(.05, 0, 0, lerp(-.55, .62, a)))); for (const s of [-1, 1]) for (let n = -1; n < 2; n++) { const Y = y % 3.2 + n * 3.2; add(Dyn.cshaft(s > 0 ? 1 : 0), M4.trs(s * 2.75, Y, 0, 0, s * -PI / 2), { noShadow: 1 }); if (s > 0) { const h = Y + 1.85, k = smooth(2.6, 0, Math.abs(h - 1.2)); if (k > .02) lit(2.30, clamp(h, -.5, 3.2), .95, 4.2, [2.1 * k, 1.5 * k, .85 * k]); } }
  }

  if (r === 'n_spine') for (let i = 0; i < 5; i++) add(Dyn.tunlamp(F['dark' + (i + 1)] ? 0 : 1), M4.trs(0, 3.56, 10.4 - i * 5.2), { noShadow: 1 });

  if (r === 'n_ctrl') {
    const on = F.netpow ? 1 : 0, [sx, sy, sz] = SYNC, v = ease('nv', on, 1.6), L_ = 61.35 + time * .0031; add(Dyn.sneedle(), M4.trs(sx, sy, sz + .004, 0, 0, on ? Math.sin(time * 3.1) * .012 : PI * .86)); for (const s of [-1, 1]) { add(Dyn.lens('o'), M4.trs(sx + s * .425, 1.78, -3.314, 0, 0, 0, 1.36)); add(Dyn.vhand(), M4.trs(sx + s * .425, 1.47 - .0232, -3.324, 0, 0, lerp(1.04, -.269, v) + Math.sin(time * 9 + s) * .01 * v)); } add(Dyn.knife(), M4.trs(sx, .90, -3.300, lerp(.98, 0, ease('kn', on, 20)), 0, 0));
    /* it is still going in */ [[-.235, L_ / 1000, -1], [0, L_ / 100, 1], [.235, L_ / 10, -1]].forEach(([x, f, s]) => add(Dyn.ghand(), M4.trs(LVL[0] + x, LVL[1], LVL[2] + .004, 0, 0, s * (f % 1) * TAU)));
    add(Dyn.desklamp(on), M4.trs(-.62, .745, -1.02, 0, .55)); add(Dyn.crankh(.055, .036), M4.mul(M4.trs(TEL[0] - .176, TEL[1] + .085, TEL[2], 0, -PI / 2), M4.trs(0, 0, 0, 0, 0, .7))); add(Dyn.handset(), M4.trs(TEL[0] + .02, TEL[1] + .212, TEL[2] + .012)); add(Dyn.cord(), span_([TEL[0] + .10, TEL[1] + .14, TEL[2] + .06], [TEL[0] + .108, TEL[1] + .200, TEL[2] + .054]));
    for (const i of [0, 1]) { const M = M4.mul(M4.trs(KEYS_[i][0], 0, KEYS_[i][1], 0, KEYS_[i][2]), M4.trs(0, .98, 0, .40)); for (const s of [-1, 1]) add(Dyn.lens(s > 0 && on ? 'r' : 'o'), M4.mul(M, M4.trs(s * .165, .096, -.165, 0, 0, 0, .74))); } add(Dyn.crankh(.11, .075), M4.mul(M4.trs(.250, .80, 3.49, 0, PI / 2), M4.trs(0, 0, 0, 0, 0, .4))); { const k = .8 + .2 * Math.sin(time * 11) * Math.sin(time * 3.7); lit(HSCR_[0], 1.30, HSCR_[1] - .55, 2.3, [.16 * k, .74 * k, .46 * k]); }
  }

  if (r === 'n_cold') {
    for (const n of DRW_) { const q = drwAt(n), g = n === 80 ? .13 : n === 8 ? .74 : n === 95 ? .42 : 0, M = M4.trs(q.x - q.s * g, q.y, q.z, 0, q.s < 0 ? PI / 2 : -PI / 2); add(Dyn.ldraw(n), M); if (n === DAVY) add(Dyn.lfront(), M4.mul(M, M4.trs(0, .012, .006))); }
    for (const i of [0, 1]) {
      const u = G.t - V.nh[i]; if (u >= 0 && u < NHR + 9) { const k = 1.62 * smooth(0, 2.2, u) * (1 - smooth(NHR - 2, NHR + 9, u) * .8), j = nozzle_(i).j; if (k > .1) clear(Dyn.frostspot(), M4.trs(j[0], .002, j[1], 0, i, 0, k)); }
      if (F.hole) continue; const [x, z] = jetAt(i), w = F['blk' + i] ? G.t - V.bk[i] : -1, y = w < 0 ? 3.1 : Math.max(0, 3.1 - 12.4 * w * w), lie = w > .5, s = .012 * Math.sin(time * .9 + i * 2); add(Dyn.blk(), lie ? M4.trs(x, -.07, z, i ? .05 : -.04, .16 - i * .3, i ? -.06 : .05) : M4.trs(x - (w < 0 ? s * 1.3 : 0), y, z, 0, .1 - i * .2, w < 0 ? s : 0));
    }
    const k = V.lvT === undefined ? 9 : G.t - V.lvT, a = k < .18 ? lerp(.22, 2.25, k / .18) : lerp(2.25, .22, smooth(.5, 2.1, k)); add(Dyn.wlever(), M4.trs(0, 1.31, -8.872, a)); if (!F.mirgot) add(itemMesh('smirror'), M4.trs(...FMIR_)); if (!F.coldend) lit(-2.15, 1.0, -7.4, 2.0, [.26, .34, .42]);
    /* the case is in her other hand */ const h = F.hcase && !F.fell ? G.party.find(q => q.id === 'kira') : 0; if (h && h.room === r && h.rig && h.rig.W) add(itemMesh('gcase'), M4.mul(h.rig.W[J.hL], M4.trs(.02, -.215, .02, PI / 2, 0, 0, 1.35)));
  }

  if (r === 'p_train') {
    trainDraw_(add, G.mode === 'end' && F.train === 'go' ? 37 : V.tz || 0); const A = M4.trs(3.9, 0, 2.15, 0, -PI / 2), run = F.airon && !F.air, on = run && V.belt !== 1; T.as = damp(T.as || 0, on ? 1 : 0, on ? 1.4 : .9, dt); T.ap = ((T.ap || 0) + dt * (run ? 26 : T.as * 26)) % TAU; T.aw = ((T.aw || 0) + dt * T.as * 10.3) % TAU; add(Dyn.airpul(), M4.mul(A, M4.trs(AIRX, AIRW[0][1], AIRW[0][0], T.ap))); add(Dyn.airwheel(), M4.mul(A, M4.trs(AIRX, AIRW[1][1], AIRW[1][0], T.aw)));
    if (V.belt === 1) add(Dyn.airbelt0(), M4.trs(3.02, 0, 2.55, 0, .7)); else add(Dyn.airbelt(), M4.mul(A, M4.trs(AIRX, on ? Math.sin(time * 43) * .0016 : 0, 0))); const v = F.air ? 71 : clamp((V.airT || 0) / hAirT_(), 0, 1) * 70; T.av = damp(T.av === undefined || fresh ? v : T.av, v, 3, dt); add(Dyn.airgauge(), M4.mul(A, M4.trs(-1.30, 1.34, .30))); add(Dyn.airhand(), M4.mul(A, M4.trs(-1.30, 1.34, .352, 0, 0, -(135 + 2.7 * T.av) * PI / 180 + (on ? Math.sin(time * 31) * .010 : 0)))); lit(3.10, 1.45, .85, 1.5, [.62, .58, .46]);
    /* afterwards. He can see the door from there */
    if (G.mode === 'end') { const go = F.train === 'go', S_ = go ? [[3.66, -7.45, -PI / 2, 'sit'], [3.66, -8.25, -PI / 2 + .1, 'sit']] : [[-1.62, -2.62, PI / 2 + .25, 'sit'], [-1.28, -3.42, PI / 2 + .5, 'free']]; if (!go) add(Dyn.goods(), M4.trs(-1.66, 0, -2.62, 0, .1)); let n = 0; for (const id of ['marcus', 'kira']) { const a = G.party.find(q => q.id === id); if (!a || !a.saved || a.fell) continue; const s = S_[n++ % 2], g = a.inv.findIndex(i => i && /^riot/.test(i.k)); Object.assign(a, { room: r, x: s[0], z: s[1], y: 0, yaw: s[2], st: s[3], sp: 0, stn: 0, by: null, eq: id === 'marcus' && g >= 0 ? g : 'own', aim: 0, lean: 0, look: null }); } }
  }
  T.lg = G; T.sh_ = sh;
};
/* built behind the loading screen, so that nothing has to be made at the moment it is first looked at */
SCN.hale.warm = () => [() => { Dyn.dogvan(0); Dyn.dogvan(1); }, () => { Dyn.orrt(); Dyn.orrb(); [0, 1, 2].map(i => Dyn.orra(i)); }, () => { Dyn.rain1(); for (let i = 0; i < SLAT.n; i++) Dyn.slat(i); for (let i = 0; i < 8; i++) Dyn.skyglass(i); }, () => { Dyn.rackgun(); Dyn.cableaf(); Dyn.pilotl(); Dyn.magcase(0); Dyn.magcase(3); Dyn.celld(0); Dyn.celld(1); }, () => { Dyn.liftsw(0); Dyn.liftsw(1); Dyn.cslot(); Dyn.liftlev(); Dyn.cshaft(0); Dyn.cshaft(1); ['a', 'o', 'r', 'g'].map(k => Dyn.lens(k)); }, () => { Dyn.sneedle(); Dyn.vhand(); Dyn.ghand(); Dyn.knife(); Dyn.desklamp(0); Dyn.desklamp(1); Dyn.tunlamp(0); Dyn.tunlamp(1); Dyn.handset(); Dyn.cord(); }, () => { DRW_.map(n => Dyn.ldraw(n)); Dyn.lfront(); Dyn.frostspot(); Dyn.blk(); Dyn.wlever(); }, () => Dyn.loco(), () => TCAR.map((c, i) => Dyn.boxcar(i)), () => { Dyn.airpul(); Dyn.airwheel(); Dyn.airbelt(); Dyn.airbelt0(); Dyn.airgauge(); Dyn.airhand(); }];
/* the two jets, in white, drawn with the rest of the room's air */
{ const was = ROOMS.n_cold.scr; ROOMS.n_cold.scr = (put, sc, t, flame) => { if (was) was(put, sc, t, flame); jets_(put, t); }; }

/* ---------- what is not where it was ---------- */
SHIFTS.hale = [
  { id: 'feet1', r: 'p_hall', at: [3.6, 3.2], when: F => F.hall, say: ['Look at the floor. Somebody has been across here with no shoes on. Somebody small.'] },
  { id: 'chair1', r: 'p_squad', at: [2.6, 1.6], snd: 'creak', say: ['That chair was at the desk. It’s facing the door now.'] },
  { id: 'sheet1', r: 'p_cells', at: [2.55, 1.95], say: ['There was somebody under that sheet.'] },
  { id: 'cart1', r: 'p_lift', at: [1.7, -4.6], say: ['He’s sitting up. On the truck. He’s sitting up.', 'Don’t look at the truck. Just walk.'] },
  { id: 'cart2', r: 'p_lift', at: [1.7, -4.6], of: 'cart1', say: ['There’s nobody on the truck.'] },
  { id: 'trol1', r: 'n_cold', at: [-4.5, -8.3], say: ['That one is sitting up. It was lying down, and it was frozen.'] },
  { id: 'trol2', r: 'n_cold', at: [-4.5, -8.3], of: 'trol1', say: ['It has got down. Where does one go, from in here?'] },
  { id: 'tel1', r: 'n_spine', at: [2.9, .6], snd: 'pickl', say: ['That receiver was hanging off. Somebody has put it back.'] }
];
LAMPS_.hale = [['p_arms', -1, .6], ['p_squad', 2.3, -.6]];
CALLS_.hale = [
  { id: 'car7', r: 'p_squad', at: [-1.1, -.6], near: 2.1, t: 20, who: 'The receiver', s: '“Car seven to dispatch. I’m outside. I’ve been outside since noon. Would somebody let me in?”', then: ['That’s Pruitt. I walked past Pruitt.', 'Put it down. He can hear us.'] },
  { id: 'two', r: 'n_spine', at: [2.9, .6], near: 1.8, t: 16, who: 'The receiver', s: '“Front office. It’s only Dot. Would somebody bring a glass of water down to number two?”', then: ['We are three hundred feet under number two.', 'Don’t answer it. Don’t say anything.'] }
];
PHONES_.p_hall = [1.1, -3.6]; PHONES_.p_lift = [-3, -3.02]; /* on the front desk, and in the tunnel */
Object.assign(UNDER, { p_yard: 'stepw', p_hall: 'step', p_lock: 'step', p_break: 'step', p_arms: 'step', p_squad: 'step', p_chief: 'stepb', p_cells: 'stepc', p_lift: 'stepc', p_cage: 'stepi', n_spine: 'stepc', n_ctrl: 'step', n_cold: 'stepc', p_train: 'stepc' });
