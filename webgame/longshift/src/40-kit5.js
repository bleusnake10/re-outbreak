/* ---------- what does not stay where it was ----------
   A live thing is built with the kit like anything else, but it is kept apart from the room: it is there only while its flag says so, and so are its colliders.
   fix: it stands where it stands whichever way it is, so its footprint is the room's. lamp: [x, z], it glows, and how much is up to the night.
   When any of it changes is the night's business (67-dread.js). Nothing in here is ever seen to move */
RoomKit.prototype.live = function (when, fn) {
  const K = ['o', 't', 'solids', 'w'], keep = K.map(k => this[k]), o = this.o = new MB(), t = this.t = new MB(), blk = this.solids = []; this.w = { N: o, S: o, W: o, E: o };
  fn(this, o); K.forEach((k, i) => { this[k] = keep[i]; }); if (when.fix) for (const b of blk.splice(0)) if (!this.solids.some(q => q.every((v, i) => v === b[i]))) this.solids.push(b); this.R.live.push({ on: when.on, off: when.off, lamp: when.lamp, o, t, blk }); return this;
};
/* a row out of a table, as smoothly as if there were one for every height */
const along_ = (R, q) => { const N = R.length - 1, i = clamp(Math.floor(q), 0, N - 1), f = q - i, a = R[Math.max(0, i - 1)], b = R[i], d = R[i + 1], e = R[Math.min(N, i + 2)]; return b.map((v, k) => _cr(a[k], v, d[k], e[k], f)); };
const ridge_ = (x, y, s) => { const t = 1 - Math.abs(2 * n3(x, y, s) - 1); return t * t; };

/* somebody's overcoat on its hanger, buttoned, with the collar up: height, half across, half through, where the middle is */
const COAT_ = [[1.602, .050, .046, .000], [1.580, .090, .068, .002], [1.546, .152, .084, .006], [1.500, .202, .096, .010], [1.430, .215, .105, .014], [1.300, .206, .110, .016], [1.150, .200, .112, .016], [1.000, .205, .117, .014], [.850, .217, .127, .012], [.700, .230, .140, .010], [.580, .240, .150, .010], [.470, .247, .158, .010]];
function coaton_(m, c = 0x191b1e, sd = 1) {
  const st = S(c, P.cloth, .96, { m: 2 }), dk = S(0x060607, P.smooth, .8), bt = S(0x0c0b0a, P.smooth, .3), N = COAT_.length - 1;
  /* the cloth hangs in long folds that open towards the hem, and the left side is done up over the right */
  const at = (a, v, off = 0) => { const [y, rx, rz, cz] = along_(COAT_, v * N), C = Math.cos(a), Z = Math.sin(a), g = smooth(.20, 1, v), k = Math.pow(Math.pow(Math.abs(C), 2.5) + Math.pow(Math.abs(Z), 2.5), -.4), f = (Math.sin(a * 5 + sd + v * 1.3) * .50 + Math.sin(a * 9 + sd * 2 - v * .8) * .34 + Math.sin(a * 14 + sd * 5) * .18) * .020 * g + (n3(C * 3 + sd, y * 7, Z * 3) - .5) * .012; return [C * (rx * k + f + off), y, cz + Z * (rz * k + f + off)]; };
  const vOf = y => { let a = 0, b = 1; for (let i = 0; i < 22; i++) { const q = (a + b) / 2; if (along_(COAT_, q * N)[0] > y) a = q; else b = q; } return a; }, F = PI / 2;
  drape_(m, 110, 62, (u, v) => at(F - .12 + u * (TAU + .25), v, u < .5 ? -.005 * smooth(.06, 0, u) : .008 * smooth(.93, .985, u)), st, 1);
  m.cyl(0, 1.560, .002, .078, .012, dk, 20);
  /* collar, outside and in, and the fold along the top of it */
  for (const k of [0, 1]) drape_(m, 54, 7, (u, v) => { const a = F + .40 + u * (TAU - .80), e = Math.abs(u - .5) * 2, h = .074 - .020 * smooth(.80, 1, e), y = 1.562 + h * (1 - v) + .006 * Math.sin(a * 3 + sd), fl = .016 * (1 - v) + .004 * Math.sin(a * 5); return [Math.cos(a) * (.084 + fl - k * .007), y, .002 + Math.sin(a) * (.069 + fl - k * .007)]; }, st, k ? 0 : 1);
  for (const s of [-1, 1]) {
    drape_(m, 9, 20, (u, v) => { const w = .30 * Math.pow(1 - v, .8) + .02, q = at(F + s * (.05 + u * w), lerp(vOf(1.560), vOf(1.235), v), .010 + .006 * Math.sin(u * PI)); return q; }, st, s > 0 ? 1 : 0);
    drape_(m, 12, 4, (u, v) => at(F + s * (.66 + u * .52), lerp(vOf(.955), vOf(.895), v), .009 + .003 * Math.sin(v * PI)), st, s > 0 ? 1 : 0);
    /* nothing in the sleeves */
    m.hose([[.176, 1.512, .008], [.216, 1.452, .012], [.240, 1.300, .016], [.250, 1.140, .028], [.248, 1.000, .042], [.243, .886, .054]].map(p => [p[0] * s, p[1] + .004 * s, p[2]]), [.042, .063, .061, .055, .053, .057], st, 18); m.cyl(s * .243, .878, .054, .046, .012, dk, 16);
    for (let i = 0; i < 3; i++) m.ball(s * .243 + .030 * s, .925 + i * .022, .094, .006, bt, 8, 6);
  }
  for (const y of [1.205, 1.070, .935]) { const p = at(F + .045, vOf(y), .009); m.rod(p, [p[0], p[1], p[2] + .006], .013, .012, bt, 14); m.rod([p[0], p[1], p[2] + .005], [p[0], p[1], p[2] + .0075], .005, .005, dk, 8); }
}
/* a hall stand: what it looks like when you have only just come in is somebody waiting */
function hallst_(m, full = 1, c = 0x191b1e, hat = 0x17140f) {
  const w = S(0x2c1a0e, P.wood, .38); m.lathe(0, 0, [[.040, .10], [.044, .16], [.030, .22], [.024, .30], [.030, .34], [.021, .40], [.018, .90], [.024, .94], [.018, .98], [.016, 1.56], [.024, 1.60], [.017, 1.64], [.015, 1.70], [.021, 1.725], [.014, 1.752], [.002, 1.758]], w, 20, 3);
  for (let i = 0; i < 3; i++) m.at(0, 0, 0, i * TAU / 3 + .5, q => q.hose([[.02, .30, 0], [.09, .285, 0], [.17, .185, 0], [.235, .060, 0], [.285, .020, 0], [.312, .026, 0]], [.015, .017, .017, .016, .015, .010], w, 10));
  for (let i = 0; i < 4; i++) m.at(0, 0, 0, i * TAU / 4 + .78, q => { q.hose([[.012, 1.575, 0], [.060, 1.560, 0], [.098, 1.585, 0], [.112, 1.640, 0]], [.0085, .009, .0085, .007], mats.brass, 9); q.ball(.113, 1.650, 0, .013, mats.brass, 10, 8); });
  if (full) { coaton_(m, c, 2); m.at(.004, 1.700, .006, .35, q => trilby_(q, hat), .05, .05); }
}

/* somebody under a sheet who has sat up. Height over what they were lying on, half across, half through, and how far forward */
const SAT_ = [[.904, .010, .012, .022], [.893, .050, .056, .022], [.866, .081, .093, .023], [.826, .096, .112, .024], [.780, .099, .117, .024], [.735, .096, .111, .020], [.690, .104, .104, .010], [.650, .128, .104, -.004], [.610, .166, .112, -.016], [.565, .208, .126, -.026], [.505, .233, .137, -.031], [.420, .237, .147, -.034], [.320, .239, .161, -.031], [.220, .250, .181, -.021], [.120, .276, .216, -.006], [.040, .312, .264, .0], [-.004, .350, .318, .002]];
function sat_(m, { c = 0x736d5c, sd = 1, fa = 0, w = .32, l = 1.86, hang = .03, feet = 1 } = {}) {
  const st = S(c, P.cloth, .97, { m: 2 }), N = SAT_.length - 1, F = PI / 2 - fa;
  drape_(m, 120, 104, (u, v) => {
    const a = u * TAU, [y, rx, rz, cz] = along_(SAT_, Math.pow(v, .92) * N), C = Math.cos(a), Z = Math.sin(a), d = angDiff(F, a), e = Math.abs(d), g = smooth(.74, .58, y), h = smooth(.45, 0, y);
    /* the folds start at the crown and hang off it; where the cloth lies against a face you can see whose way it is turned */
    let f = (Math.sin(a * 6 + sd + y * 2.2) * .5 + Math.sin(a * 11 - sd * 2 + y * 3) * .34 + Math.sin(a * 17 + sd * 4) * .2) * (.011 * g + .018 * h) + (n3(C * 4 + sd, y * 9, Z * 4) - .5) * (.006 + .014 * g);
    const q = smooth(1.5, 1.0, e); if (q > 0) f += q * (.021 * Math.exp(-((d / .13) ** 2) - ((y - .782) / .024) ** 2) + .007 * Math.exp(-((d / .5) ** 2) - ((y - .832) / .016) ** 2) - .021 * Math.exp(-(((e - .36) / .15) ** 2) - ((y - .806) / .016) ** 2) - .027 * Math.exp(-((d / .175) ** 2) - ((y - .728) / .021) ** 2) + .006 * Math.exp(-((d / .36) ** 2) - ((y - .757) / .010) ** 2) + .009 * Math.exp(-((d / .34) ** 2) - ((y - .690) / .018) ** 2));
    return [C * (rx + f), Math.max(y, .002), cz + Z * (rz + f)];
  }, st, 1);
  /* the rest of them has stayed lying down */
  const s0 = sheet3_(w, l, .014, hang, sd, 1), s1 = feet ? (u, v) => s0(u, v * .925) : s0; drape_(m, 44, 42, (u, v) => s1(u, .46 + .54 * v), S(c, P.cloth, .97, { m: 2 }));
  if (feet) for (const k of [-1, 1]) m.at(k * .085, .118, l * .452, PI, q0 => q0.at(0, 0, 0, k * .30, q => { toes_(q, k); shank_(q); }), PI / 2);
}
/* a bare shin to go with a foot that is lying on its heel */
const shank_ = q => hide_(q, [[.020, .030, .036, .066], [.050, .0275, .033, .064], [.085, .0285, .034, .062], [.120, .032, .038, .060], [.170, .036, .042, .058]].map(([y, a, b, z]) => Array.from({ length: 19 }, (_, i) => { const e = i / 18 * TAU; return { p: [Math.cos(e) * a, y, z - Math.sin(e) * b], c: [.165 + .03 * Math.sin(e * 3), .135 + .02 * Math.sin(e * 3), .088] }; })), { p: P.skin, r: .46, m: 0, e: 0, a: 1 });

/* a sheet with nobody under it any more. It has kept the shape of whoever it was for as long as it could */
function empty_(m, { c = 0x736d5c, sd = 1, w = .46, l = 1.90, k = 1, stain = .55 } = {}) {
  const g = lin(c), dye = (u, v) => { const x = Math.abs(u - .5) * 2 * w, r = lain_(clamp(v * 1.06 - .03, 0, 1))[1], n = n3(u * 9 + sd, v * 16, sd) - .5, s = stain * smooth(1.28, .80, x / r + n * .5) * (.65 + .7 * (n3(u * 5, v * 8, sd + 4) - .2)); return g.map(q => Math.max(0, q * (1 - s * .72))).reduce((h, q, i) => h << 8 | Math.round(255 * Math.pow(q * [1, .93, .80][i] ** (s > .05 ? 1 : 0), .4545)), 0); };
  drape_(m, 78, 120, (u, v) => {
    const x = (u - .5) * 2, z = (v - .5) * 2, X = x * w, Z = z * l / 2, wa = (n3(X * 6 + sd, Z * 6, 2) - .5) * .16, r = ridge_(X * 5.2 + wa * 5 + sd, Z * 4.4, sd + 1) * .55 + ridge_(X * 10 + sd, Z * 8.5 + wa * 8, sd + 3) * .28 + n3(X * 3.5, Z * 3.5, sd + 7) * .17, ed = smooth(1, .90, Math.max(Math.abs(x), Math.abs(z))), hole = .30 + .70 * smooth(.28, .74, Math.abs(x) + .20 * (n3(Z * 3, sd, 1) - .5)), y = .004 + .078 * k * r * hole * ed;
    const ex = .05 * (n3(Z * 2.4 + sd, 3, 1) - .5) * Math.abs(x), ez = .09 * (n3(X * 3.2 + sd, 5, 2) - .5) * Math.abs(z); return [X + ex + wa * .05, y, Z + ez];
  }, S(c, P.cloth, .97, { m: 2 }), 0, dye);
}

/* a sheet on a line with somebody standing against the back of it, near enough for their face to be in the cloth. They are facing -z */
function press_(k, x0, x1, y0, y1, z, c, sd = 1) {
  const o = k.o, cx = (x0 + x1) / 2, W = (x1 - x0) / 2, cap = (x, y, ax, ay, bx, by, r) => { const dx = bx - ax, dy = by - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); return hyp(x - ax - dx * t, y - ay - dy * t) / r; }, tent = (e, d, w = 1.3) => d * (e < .8 ? Math.sqrt(1 - e * e) : .6 * Math.exp((.8 - e) * w));
  const A = []; for (const s of [-1, 1]) { A.push([[s * .232, 1.475, s * .236, 1.50, .046], .062, 1.0]); for (let i = 0; i < 4; i++) A.push([[s * .236 + (i - 1.5) * .020, 1.525, s * .240 + (i - 1.5) * .034, 1.598 - Math.abs(i - 1.5) * .011, .0105], .060, .55]); A.push([[s * .206, 1.475, s * .172, 1.512, .0125], .057, .6]); A.push([[s * .300, 1.235, s * .242, 1.44, .030], .034, .62]); }
  const deep = (x, y) => { let q = Math.pow(tent(hyp(x / .081, (y - 1.602) / .114), .122, .95), 7); for (const [a, d, w] of A) q += Math.pow(tent(cap(x, y, ...a), d, w), 7); const g = (X, Y, a, b) => Math.exp(-(((x - X) / a) ** 2) - ((y - Y) / b) ** 2); q += Math.pow(.030 * g(0, 1.335, .190, .125) + .034 * g(0, 1.06, .165, .165), 7); for (const s of [-1, 1]) q += Math.pow(.046 * g(s * .100, .640 + s * .012, .066, .074) + .018 * g(s * .100, .50, .050, .11), 7); let d = Math.pow(q, 1 / 7); d += .024 * g(0, 1.592, .012, .022) + .006 * g(0, 1.640, .045, .010) - .020 * (g(-.031, 1.618, .017, .014) + g(.031, 1.618, .017, .014)) - .030 * g(0, 1.540, .023, .021) + .008 * g(0, 1.503, .028, .012); return d; };
  const wave = (x, y) => .030 * (Math.sin(x * 13 + sd) + .5 * Math.sin(x * 27 + sd * 3 + y) + .35 * Math.sin(x * 5 + sd * 7)) * (.30 + .5 * smooth(y1, y0, y)), T = [[0, y1], [.10, 1.74], [.60, 1.35], [1, y0]];
  const P_ = (u, v, b) => { const t = (u - .5) * 2, x = Math.sign(t) * W * (.55 * Math.abs(t) + .45 * Math.abs(t) ** 2.4); let i = 1; while (i < 3 && T[i][0] < v) i++; const y = lerp(T[i - 1][1], T[i][1], (v - T[i - 1][0]) / (T[i][0] - T[i - 1][0])), d = deep(x, y), top = smooth(y1, y1 - .22, y); return [cx + x, y - (v === 0 ? .020 * Math.abs(Math.sin((x / W + 1) * PI)) : 0), z + wave(x, y) * (1 - smooth(.004, .040, d)) - d * top + b]; }, st = S(c, P.cloth, .96, { m: 2 });
  drape_(o, 170, 190, (u, v) => P_(u, v, 0), st, 1); drape_(o, 50, 60, (u, v) => P_(u, v, .006), st, 0);
  for (const s of [-1, 1]) o.at(cx + s * .098, .002, z + .145, PI - s * .10, m => stand_(m));
}
/* the bed as it is when whoever was in it has thrown the blanket off */
function bedback_(m, sd = 1) {
  m.at(.06, .526, .58, .3, q => cloth_(q, .46, 0x34382e, .26, sd + 3, .78)); m.at(-.16, .528, .28, 1.2, q => cloth_(q, .30, 0x7c7665, .17, sd + 5, .8)); m.at(.40, .30, .52, 0, q => drape_(q, 20, 22, (u, v) => [.055 + .020 * Math.sin(u * 11 + sd + v * 2) * (.4 + v), .20 - v * .40, (u - .5) * .62 + .03 * Math.sin(v * 5)], S(0x34382e, P.cloth, .97, { m: 2 }), 0));
}
/* wet feet going away from somewhere, set down when the night has got that far rather than when the room was built */
const fakekit_ = id => ({ t: new MB(), R: ROOMS[id], mark: RoomKit.prototype.mark });
