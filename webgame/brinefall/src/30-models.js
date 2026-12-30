/* ---------- skeleton and posing ---------- */
const J = { hips: 0, spine: 1, chest: 2, neck: 3, head: 4, aL: 5, fL: 6, hL: 7, aR: 8, fR: 9, hR: 10, tL: 11, sL: 12, ftL: 13, tR: 14, sR: 15, ftR: 16 };
const PAR = [-1, 0, 1, 2, 3, 2, 5, 6, 2, 8, 9, 0, 11, 12, 0, 14, 15];
const REST = [[0, .94, 0], [0, 1.06, 0], [0, 1.25, 0], [0, 1.49, -.012], [0, 1.575, .002], [.185, 1.425, 0], [.222, 1.155, -.008], [.24, .91, .012], [-.185, 1.425, 0], [-.222, 1.155, -.008], [-.24, .91, .012], [.092, .91, 0], [.1, .5, .01], [.104, .085, -.012], [-.092, .91, 0], [-.1, .5, .01], [-.104, .085, -.012]];
const NJ = 17;
class Rig {
  constructor(scale = 1, w = 1) { this.cur = new Float32Array(NJ * 3 + 6); this.tgt = new Float32Array(NJ * 3 + 6); this.W = Array.from({ length: NJ }, () => new Float32Array(16)); this.B = new Float32Array(20 * 16); this.s = scale; this.first = true; }
  clear() { this.tgt.fill(0); return this; }
  r(j, x = 0, y = 0, z = 0) { const t = this.tgt; t[j * 3] += x; t[j * 3 + 1] += y; t[j * 3 + 2] += z; return this; }
  root(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { const t = this.tgt, o = NJ * 3; t[o] += x; t[o + 1] += y; t[o + 2] += z; t[o + 3] += rx; t[o + 4] += ry; t[o + 5] += rz; return this; }
  solve(k, dt, x, y, z, yaw) {
    const c = this.cur, t = this.tgt; if (this.first) { c.set(t); this.first = false; } else { const f = 1 - Math.exp(-k * dt); for (let i = 0; i < c.length; i++) c[i] += (t[i] - c[i]) * f; }
    const o = NJ * 3, base = M4.trs(x, y, z, 0, yaw, 0, this.s), rt = M4.trs(c[o], REST[0][1] + c[o + 1], c[o + 2], c[o + 3], c[o + 4], c[o + 5]); const T = _t1;
    for (let j = 0; j < NJ; j++) {
      const p = PAR[j], R = REST[j];
      if (p < 0) { M4.trs(0, 0, 0, c[0], c[1], c[2], 1, T); M4.mul(M4.mul(base, rt), T, this.W[j]); }
      else { const q = REST[p]; M4.trs(R[0] - q[0], R[1] - q[1], R[2] - q[2], c[j * 3], c[j * 3 + 1], c[j * 3 + 2], 1, T); M4.mul(this.W[p], T, this.W[j]); }
      const w = this.W[j], b = this.B, i = j * 16; for (let e = 0; e < 12; e++) b[i + e] = w[e];
      for (let e = 0; e < 4; e++) b[i + 12 + e] = w[12 + e] - (w[e] * R[0] + w[4 + e] * R[1] + w[8 + e] * R[2]);
    }
  }
  joint(j, x = 0, y = 0, z = 0) { return M4.pt(this.W[j], x, y, z); }
}
const _t1 = new Float32Array(16);

/* ---------- people ----------
   o: {skin,hair,hairStyle,top,topStyle,legs,shoes,build,h,...}   */
function buildHuman(o) {
  const b = new MB(), bw = o.build || 1, sk = S(o.skin, P.skin, .55, { e: o.skinE || 0 }), top = S(o.top, o.topP || P.cloth, .9), top2 = S(o.top2 || o.top, P.cloth, .9), leg = S(o.legs, P.cloth, .92), shoe = S(o.shoes || 0x1c1a19, P.smooth, .5), dark = S(0x121214, P.smooth, .4);
  const seg = 14, fem = o.fem ? 1 : 0, tw = bw * (fem ? .92 : 1);
  /* trunk */
  const T = (y, rx, rz, z, st, bn, k) => ({ p: [0, y, z || 0], r: [rx * tw, rz * tw], k: k || 2.5, st, b: bn });
  b.loft([
    T(.82, .10, .09, -.005, leg, [0, 0, 1]), T(.88, .155 + .01 * fem, .118, -.008, leg, [0, 0, 1]), T(.96, .160 + .008 * fem, .120, -.006, leg, [0, 0, 1]), T(1.0, .152, .113, 0, leg, [0, 1, .7]),
    T(1.0, .158, .119, 0, top, [0, 1, .7]), T(1.08, .144 - .012 * fem, .108, .002, top, [1, 0, .75]), T(1.17, .150 - .008 * fem, .112, .004, top, [1, 2, .6]), T(1.27, .172, .124 + .012 * fem, .008 + .006 * fem, top, [2, 1, .75]),
    T(1.36, .186, .122 + .008 * fem, .004, top, [2, 2, 1]), T(1.43, .176, .105, -.004, top, [2, 2, 1]), T(1.475, .125, .085, -.012, top, [2, 3, .85]), T(1.50, .075, .068, -.014, top, [2, 3, .6])], seg, 3);
  /* neck, head */
  const H = (y, rx, rz, z, k) => ({ p: [0, y, z], r: [rx, rz], k: k || 2.15, st: sk, b: [4, 4, 1] });
  b.loft([{ p: [0, 1.46, -.014], r: [.058, .058], st: sk, b: [2, 3, .5] }, { p: [0, 1.52, -.01], r: [.052, .054], st: sk, b: [3, 3, 1] }, { p: [0, 1.58, -.004], r: [.052, .058], st: sk, b: [4, 3, .6] }], 12, 0);
  b.loft([H(1.548, .022, .02, .052), H(1.556, .040, .042, .038), H(1.575, .055, .064, .022, 2.3), H(1.605, .066, .080, .012, 2.3), H(1.64, .072, .088, .006), H(1.68, .0755, .092, .002), H(1.72, .0755, .092, -.004), H(1.755, .069, .083, -.008), H(1.782, .050, .060, -.010), H(1.796, .022, .028, -.010)], 16, 3);
  b.b = [4, 4, 1];
  /* face */
  const lip = S(o.lip || 0x7c4238, P.skin, .5), brow = S(o.brow || o.hair, P.smooth, .9), eyeW = S(o.eye || 0xc9c4b8, P.smooth, .25, { e: o.eyeE || 0 }), iris = S(o.iris || 0x2a1d12, P.smooth, .2, { e: o.eyeE || 0 });
  b.loft([{ p: [0, 1.692, .083], r: [.006, .006], st: sk }, { p: [0, 1.665, .095], r: [.0095, .010], st: sk }, { p: [0, 1.642, .102], r: [.0145, .014], st: sk }, { p: [0, 1.632, .094], r: [.012, .010], st: sk }], 8, 3);
  for (const s of [-1, 1]) {
    b.ball(s * .0305, 1.680, .0795, .0145, eyeW, 10, 7, .66); b.ball(s * .0300, 1.680, .0885, .0068, iris, 8, 6); b.at(s * .0305, 1.6885, .0865, s * .22, m => m.box(0, -.002, 0, .032, .0045, .012, sk, .002), .25);
    b.at(s * .031, 1.706, .0865, s * .28, m => m.box(0, -.0035, 0, .034, .0062, .010, brow, .002), 0, s * -.1);
    b.ball(s * .0755, 1.668, -.004, .016, sk, 7, 6, 1.45, .7);
    b.ball(s * .036, 1.648, .058, .021, sk, 8, 6, .8);
  }
  b.at(0, 1.602, .083, 0, m => m.box(0, -.006, 0, .038, .010, .012, lip, .004));
  b.ball(0, 1.572, .060, .019, sk, 8, 6, .8);
  /* hair: a shell pulled back off the face */
  if (o.hairStyle !== 'none') {
    const hs = S(o.hair, P.wood, .62), long = o.hairStyle === 'long' || o.hairStyle === 'tied', cut = a => { const f = Math.sin(a); return f; };
    const HR = (y, rx, rz, z) => ({ p: [0, y, z], r: [rx, rz], k: 2.1, st: hs, b: [4, 4, 1] });
    const back = o.hairStyle === 'long' ? 1.50 : o.hairStyle === 'bald' ? 1.66 : 1.60;
    b.loft([HR(back, .058, .040, -.052), HR(1.64, .079, .062, -.036), HR(1.69, .0835, .080, -.026), HR(1.73, .0835, .096, -.008), HR(1.765, .078, .094, -.006), HR(1.80, .056, .068, -.010), HR(1.817, .020, .026, -.012)], 14, 3);
    if (o.hairStyle === 'tied') { b.ball(0, 1.735, -.112, .036, hs, 10, 8); b.loft([{ p: [0, 1.72, -.128], r: [.02, .018], st: hs, b: [4, 4, 1] }, { p: [0, 1.63, -.145], r: [.028, .024], st: hs, b: [4, 4, 1] }, { p: [0, 1.53, -.125], r: [.010, .010], st: hs, b: [4, 2, .5] }], 8, 3); }
    if (o.hairStyle === 'long') for (const s of [-1, 1]) b.loft([{ p: [s * .070, 1.72, .012], r: [.018, .030], st: hs, b: [4, 4, 1] }, { p: [s * .080, 1.62, .004], r: [.018, .032], st: hs, b: [4, 4, 1] }, { p: [s * .078, 1.50, .006], r: [.012, .024], st: hs, b: [4, 2, .6] }], 8, 3);
    if (o.hairStyle === 'curly') for (let i = 0; i < 26; i++) { const a = i * 2.4, y = i / 26; b.ball(Math.cos(a) * .078 * Math.sqrt(1 - y * y * .8), 1.695 + y * .115, Math.sin(a) * .088 * Math.sqrt(1 - y * y * .8) - .022, .028, hs, 7, 5); }
  }
  if (o.beard) { const bs = S(o.beard, P.wood, .85); b.loft([{ p: [0, 1.540, .046], r: [.026, .022], st: bs }, { p: [0, 1.562, .036], r: [.048, .050], st: bs }, { p: [0, 1.592, .020], r: [.062, .073], st: bs }, { p: [0, 1.618, .008], r: [.069, .076], st: bs }], 12, 3); b.at(0, 1.6195, .094, 0, m => m.box(0, -.005, 0, .05, .010, .012, bs, .004)); }
  if (o.cap) { const cs = S(o.cap, P.cloth, .9); b.loft([{ p: [0, 1.735, -.006], r: [.088, .102], st: cs, b: [4, 4, 1] }, { p: [0, 1.785, -.010], r: [.084, .096], st: cs, b: [4, 4, 1] }, { p: [0, 1.818, -.014], r: [.056, .062], st: cs, b: [4, 4, 1] }, { p: [0, 1.827, -.014], r: [.010, .012], st: cs, b: [4, 4, 1] }], 14, 2); b.at(0, 1.738, .118, 0, m => m.box(0, 0, 0, .12, .009, .082, cs, .004), .16); }
  if (o.beanie) { const cs = S(o.beanie, P.cloth, .95); b.loft([{ p: [0, 1.715, -.008], r: [.086, .102], st: cs, b: [4, 4, 1] }, { p: [0, 1.752, -.010], r: [.091, .106], st: cs, b: [4, 4, 1] }, { p: [0, 1.754, -.010], r: [.084, .098], st: cs, b: [4, 4, 1] }, { p: [0, 1.80, -.014], r: [.070, .080], st: cs, b: [4, 4, 1] }, { p: [0, 1.838, -.018], r: [.020, .024], st: cs, b: [4, 4, 1] }], 14, 2); }
  if (o.glasses) for (const s of [-1, 1]) { b.at(s * .031, 1.681, .094, 0, m => { m.box(0, -.013, 0, .040, .003, .004, dark, .001); m.box(0, .012, 0, .040, .003, .004, dark, .001); m.box(-.019, -.012, 0, .003, .026, .004, dark, .001); m.box(.019, -.012, 0, .003, .026, .004, dark, .001); }); b.rod([s * .05, 1.683, .092], [s * .077, 1.68, -.004], .002, .002, dark, 5); }
  /* arms */
  for (const s of [1, -1]) {
    const A = s > 0 ? [5, 6, 7] : [8, 9, 10], x = q => s * q, sl = o.sleeves === 'short', g = o.gloves ? S(o.gloves, P.cloth, .8) : sk, fa = sl ? sk : (o.sleeveStyle ? S(o.sleeveStyle, P.cloth, .9) : top);
    const R = (px, y, z, r, st, bn, r2) => ({ p: [x(px), y, z], r: [r * bw, (r2 || r) * bw], st, b: bn });
    b.loft([R(.150, 1.462, -.006, .030, top, [2, A[0], .7]), R(.182, 1.448, -.004, .058, top, [A[0], 2, .6], .064), R(.200, 1.405, -.002, .060, top, [A[0], 2, .85], .064), R(.208, 1.34, 0, .053, top, [A[0], A[0], 1]), R(.214, 1.27, 0, .049, top, [A[0], A[0], 1]),
      R(.217, 1.225, -.002, sl ? .052 : .046, top, [A[0], A[0], 1]), R(.217, 1.224, -.002, sl ? .041 : .046, fa, [A[0], A[0], 1]), R(.222, 1.165, -.006, .041, fa, [A[0], A[1], .5]), R(.226, 1.10, 0, .042, fa, [A[1], A[1], 1]), R(.233, 1.01, .006, .036, fa, [A[1], A[1], 1]), R(.238, .945, .010, sl ? .027 : .034, fa, [A[1], A[1], 1])], 10, 3);
    b.loft([R(.238, .955, .010, .024, g, [A[1], A[2], .5], .028), R(.241, .905, .012, .022, g, [A[2], A[2], 1], .040), R(.243, .865, .016, .021, g, [A[2], A[2], 1], .044), R(.240, .825, .020, .018, g, [A[2], A[2], 1], .038), R(.232, .785, .024, .013, g, [A[2], A[2], 1], .028)], 10, 3);
    b.b = [A[2], A[2], 1]; b.rod([x(.236), .90, .040], [x(.222), .845, .066], .014, .010, g, 7); b.ball(x(.222), .845, .066, .0105, g, 7, 5);
  }
  /* legs */
  for (const s of [1, -1]) {
    const L = s > 0 ? [11, 12, 13] : [14, 15, 16], x = q => s * q, sr = o.shorts, lk = sr ? sk : leg;
    const R = (px, y, z, r, st, bn, r2) => ({ p: [x(px), y, z], r: [r * bw, (r2 || r) * bw], st, b: bn });
    b.loft([R(.078, .925, -.004, .078, leg, [0, L[0], .7], .095), R(.090, .86, 0, .086, leg, [L[0], 0, .7], .100), R(.094, .76, .002, .080, leg, [L[0], L[0], 1], .088), R(.097, .64, .006, .066, leg, [L[0], L[0], 1], .072), R(.098, .575, .008, sr ? .064 : .058, leg, [L[0], L[0], 1]), R(.098, .572, .008, .055, lk, [L[0], L[0], 1]),
      R(.100, .50, .010, .054, lk, [L[0], L[1], .5], .058), R(.101, .42, .002, .052, lk, [L[1], L[1], 1], .058), R(.102, .30, -.004, .046, lk, [L[1], L[1], 1], .050), R(.103, .17, -.008, sr ? .032 : .043, lk, [L[1], L[1], 1], .046), R(.104, .095, -.010, sr ? .032 : .046, lk, [L[1], L[2], .7], .050)], 11, 3);
    const F = (y, z, rx, rz, st) => ({ p: [x(.106), y, z], r: [rx, rz], k: 2.7, st, b: [L[2], L[2], 1] });
    const bt = o.boots; b.loft([F(.0, .032, .047, .128, shoe), F(.022, .032, .049, .132, shoe), F(.050, .024, .046, .118, shoe), F(.075, .004, .042, .080, shoe), F(.115, -.012, .045, .055, shoe), ...(bt ? [{ p: [x(.103), .24, -.006], r: [.056, .060], st: shoe, b: [L[1], L[1], 1] }] : [])], 12, 3);
  }
  /* clothing pieces */
  const pc = o.pieces || {};
  if (pc.coat) { const c = S(pc.coat, P.cloth, .88), F = a => Math.sin(a) > .86 ? .93 : 1; b.loft([[.66, .205, .165, [0, 0, 1]], [.80, .190, .152, [0, 0, 1]], [.95, .176, .138, [0, 0, 1]], [1.08, .160, .124, [1, 0, .75]], [1.2, .176, .140, [1, 2, .5]], [1.33, .206, .150, [2, 2, 1]], [1.43, .200, .134, [2, 2, 1]], [1.488, .125, .104, [2, 3, .85]]].map(([y, rx, rz, bn]) => ({ p: [0, y, -.004], r: [rx * tw, rz * tw], k: 2.6, st: c, b: bn, f: F })), 18, 0);
    b.b = [2, 2, 1]; b.at(0, 1.3, .143 * tw, 0, m => { m.box(0, -.55, -.006, .012, .68, .006, S(0x3b4348, P.cloth), .002); }); for (const s of [-1, 1]) b.at(s * .055, 1.40, .134 * tw, s * .35, m => m.box(0, -.07, 0, .05, .15, .008, c, .003), -.12, s * -.32); }
  if (pc.vest) { const c = S(pc.vest, P.cloth, .7), rf = S(0xd9d6c2, P.smooth, .3, { e: .12 }); b.loft([[1.04, .172, .150, [1, 0, .8]], [1.10, .176, .156, [1, 1, 1]], [1.2, .180, .160, [1, 2, .5]], [1.32, .200, .164, [2, 2, 1]], [1.42, .186, .138, [2, 2, 1]], [1.475, .128, .10, [2, 2, 1]]].map(([y, rx, rz, bn]) => ({ p: [0, y, .004], r: [rx * tw, rz * tw], k: 3, st: c, b: bn })), 16, 3);
    b.loft([[1.135, .183, .163], [1.165, .184, .164]].map(([y, rx, rz]) => ({ p: [0, y, .004], r: [rx * tw, rz * tw], k: 3, st: rf, b: [1, 2, .7] })), 16, 0); b.b = [2, 2, 1]; for (const s of [-1, 1]) b.at(s * .085, 1.3, .163 * tw, 0, m => m.box(0, .04, 0, .03, .10, .012, S(0x24282b, P.cloth), .004)); }
  if (pc.belt) { const c = S(0x2a1d14, P.smooth, .5); b.loft([[.985, .168, .130], [1.022, .167, .129]].map(([y, rx, rz]) => ({ p: [0, y, 0], r: [rx * tw, rz * tw], k: 2.5, st: c, b: [0, 0, 1] })), 14, 3); b.b = [0, 0, 1]; b.box(0, .982, .130 * tw, .042, .040, .010, S(0xb79a55, P.smooth, .3, { m: .9 }), .003); if (pc.belt > 1) { for (const [x, z] of [[.155, .05], [-.16, .03], [.15, -.05]]) b.box(x * tw, .895, z, .058, .115, .060, S(0x33251a, P.cloth), .010); b.rod([-.175 * tw, .93, .04], [-.17 * tw, .80, .05], .010, .010, S(0xb23a2a, P.smooth, .4), 6); } }
  if (pc.holster) { b.b = [14, 14, 1]; b.box(-.175 * tw, .72, .01, .035, .16, .07, dark, .008); b.b = [0, 0, 1]; }
  if (pc.badge) { b.b = [2, 2, 1]; b.box(.085, 1.345, .131 * tw, .034, .042, .008, S(0xc9ad62, P.smooth, .25, { m: 1 }), .003); }
  if (pc.radio) { b.b = [2, 2, 1]; b.box(-.105 * tw, 1.36, .122 * tw, .038, .085, .026, dark, .005); b.rod([-.115 * tw, 1.44, .122 * tw], [-.115 * tw, 1.51, .122 * tw], .004, .003, dark, 5); }
  if (pc.scarf) { const c = S(pc.scarf, P.cloth, .95); b.loft([[1.465, .092, .088], [1.50, .096, .092], [1.535, .076, .078]].map(([y, rx, rz]) => ({ p: [0, y, -.006], r: [rx, rz], st: c, b: [3, 2, .5] })), 12, 3); b.b = [2, 2, 1]; b.at(.05, 1.40, .128, .1, m => m.box(0, -.12, 0, .06, .2, .014, c, .006)); }
  if (pc.pack) { const c = S(pc.pack, P.cloth, .8); b.b = [2, 2, 1]; b.box(0, 1.08, -.195, .27, .36, .13, c, .035); b.box(0, 1.10, -.275, .19, .17, .05, c, .02); for (const s of [-1, 1]) b.at(s * .10, 1.31, .118, 0, m => m.box(0, -.14, 0, .032, .26, .010, c, .003)); }
  if (pc.tie) { b.b = [2, 1, .7]; b.at(0, 1.44, pc.coat ? .146 : .125, 0, m => m.box(0, -.29, 0, .046, .29, .010, S(pc.tie, P.cloth), .004), .02); }
  if (pc.apron) { const c = S(pc.apron, P.smooth, .35); b.loft([[.60, .178, .150, [0, 0, 1]], [.80, .176, .142, [0, 0, 1]], [1.0, .166, .130, [0, 1, .7]], [1.15, .158, .124, [1, 2, .6]], [1.32, .150, .134, [2, 2, 1]]].map(([y, rx, rz, bn]) => ({ p: [0, y, .010], r: [rx * tw, rz * tw], k: 2.6, st: c, b: bn })), 16, 0); }
  if (o.extra) o.extra(b);
  if (pc.coat) for (const s of [1, -1]) { const A = s > 0 ? [5, 6] : [8, 9], c = S(pc.coat, P.cloth, .88), q = (x, y, r, bn) => ({ p: [s * x, y, 0], r: [r * bw, r * 1.06 * bw], st: c, b: bn }); b.loft([q(.150, 1.468, .036, [2, A[0], .7]), q(.182, 1.452, .066, [A[0], 2, .6]), q(.202, 1.40, .068, [A[0], 2, .85]), q(.214, 1.27, .057, [A[0], A[0], 1]), q(.222, 1.165, .050, [A[0], A[1], .5]), q(.230, 1.05, .046, [A[1], A[1], 1]), q(.236, .965, .043, [A[1], A[1], 1])], 10, 3); }
  return b;
}
/* branching coral growths that have taken hold of a body */
function growCoral(b, rg, n, col, spots) {
  const st = S(col, P.crust, .6, { e: 1.5 }), tip = S(0xffd9b8, P.crust, .5, { e: 3 }), shell = S(0x8d8f86, P.crust, .8);
  const branch = (p, d, l, r, dep) => { const e = [p[0] + d[0] * l, p[1] + d[1] * l, p[2] + d[2] * l]; b.rod(p, e, r, r * .62, dep ? st : tip, 5, 2); if (dep) for (let i = 0; i < 2; i++) { const q = [d[0] + (rg() - .5) * 1.5, d[1] + (rg() - .3) * 1.1, d[2] + (rg() - .5) * 1.5], L = Math.hypot(...q); branch(e, q.map(v => v / L), l * .72, r * .62, dep - 1); } };
  for (let i = 0; i < n; i++) { const s = spots[Math.floor(rg() * spots.length)]; b.b = [s.b, s.b, 1]; const a = [s.n[0] + (rg() - .5) * .7, s.n[1] + (rg() - .5) * .7, s.n[2] + (rg() - .5) * .7], L = Math.hypot(...a); branch([s.p[0] + (rg() - .5) * .06, s.p[1] + (rg() - .5) * .08, s.p[2]], a.map(v => v / L), s.l || .075, .017, 2); }
  for (let i = 0; i < n * 5; i++) { const s = spots[Math.floor(rg() * spots.length)]; b.b = [s.b, s.b, 1]; b.ball(s.p[0] + (rg() - .5) * .14, s.p[1] + (rg() - .5) * .16, s.p[2] + s.n[2] * .004, .012 + rg() * .02, rg() < .3 ? st : shell, 6, 4, .7); }
}
const CORAL_SPOTS = [{ b: 2, p: [.13, 1.42, -.03], n: [.7, .8, -.3] }, { b: 2, p: [-.12, 1.40, -.06], n: [-.5, .7, -.7], l: .1 }, { b: 2, p: [.05, 1.32, .12], n: [.2, .1, 1], l: .05 }, { b: 4, p: [.055, 1.73, -.03], n: [.8, .7, -.2], l: .06 }, { b: 4, p: [-.045, 1.70, .06], n: [-.6, .5, .7], l: .045 }, { b: 5, p: [.215, 1.33, 0], n: [1, .3, 0], l: .06 }, { b: 9, p: [-.232, 1.05, .02], n: [-.9, .1, .3], l: .06 }, { b: 11, p: [.13, .74, .05], n: [.7, .2, .6], l: .05 }, { b: 1, p: [-.10, 1.14, .09], n: [-.5, .1, .9], l: .05 }];

/* the cast */
const CAST = {
  odalys: { name: 'Odalys Marrero', short: 'Odalys', job: 'Ferry deckhand', skin: 0x9a6442, hair: 0x17100d, hairStyle: 'tied', fem: 1, top: 0x25405a, legs: 0x2b2f36, shoes: 0x9a7a2e, boots: 1, gloves: 0x6b5a3a, pieces: { vest: 0xd4511e, belt: 1 }, build: 1.02 },
  teodor: { name: 'Teodor Lind', short: 'Teodor', job: 'Aquarium night vet', skin: 0xd9ac8c, hair: 0x9b9384, hairStyle: 'short', beard: 0xa39a8a, top: 0x35615c, legs: 0x474a42, glasses: 1, pieces: { coat: 0xc9cec6, tie: 0x7a2f2a }, build: .98 },
  wren: { name: 'Wren Okonkwo', short: 'Wren', job: 'Port security', skin: 0x5a3524, hair: 0x0f0c0b, hairStyle: 'curly', fem: 1, top: 0xb9c1c4, top2: 0x2a3340, legs: 0x1d2733, boots: 1, shoes: 0x141416, pieces: { belt: 2, holster: 1, badge: 1, radio: 1, scarf: 0xa88a2c }, build: 1 },
  gus: { name: 'Gus Perrault', short: 'Gus', job: 'Lift mechanic', skin: 0xc58b6b, hair: 0x4a2f20, hairStyle: 'short', beard: 0x4a2f20, beanie: 0x8d3322, top: 0x8a8462, sleeves: 'short', legs: 0x3b4a55, boots: 1, shoes: 0x4a3423, pieces: { belt: 2, pack: 0x5a4a2c }, build: 1.13 }
};
function buildDrowned(v) {
  const rg = mulberry(100 + v * 17), sk = pickv([0x6f8a84, 0x7d9188, 0x5f7a7c, 0x8a9a8c], rg), f = rg() < .5;
  const looks = [
    { top: 0x4a5561, legs: 0x2d3136, pieces: { tie: 0x5a2f35 } }, { top: 0x7a6a52, legs: 0x3a3f45, pieces: { coat: 0x5b5344 } }, { top: 0x2f4a5c, legs: 0x23282e, pieces: { vest: 0xa84a22 } },
    { top: 0x3f6b66, legs: 0x40443f, pieces: { apron: 0x2b5a55 } }, { top: 0x8a5a58, legs: 0x31363d, pieces: { scarf: 0x5c6f3a } }, { top: 0x9aa39c, legs: 0x3d4650, pieces: { coat: 0x9aa29a } }][v % 6];
  const o = Object.assign({ skin: sk, hair: 0x23292a, hairStyle: pickv(['short', 'long', 'short', 'tied'], rg), fem: f, eye: 0xffb48a, iris: 0xff7a4a, eyeE: 2.2, lip: 0x2f3c3c, build: .94 + rg() * .14, extra: b => growCoral(b, rg, 5 + (rg() * 4 | 0), pickv([0xe2553f, 0xe0703a, 0xc9486a], rg), CORAL_SPOTS) }, looks);
  if (f) o.hairStyle = pickv(['long', 'tied'], rg); return buildHuman(o);
}
const pickv = (a, rg) => a[Math.floor(rg() * a.length)];

/* The Piling: a wharf timber that walked ashore. Uses the human joints at 1.5x. */
function buildPiling() {
  const b = new MB(), rg = mulberry(5), tm = S(0x4a3a2b, P.wood, .85), tm2 = S(0x33302a, P.crust, .8), rope = S(0x9a8558, P.cloth, .95), ir = S(0x5a5f60, P.metal, .5, { m: .7 }), glow = S(0xff6a3c, P.crust, .5, { e: 4 }), mus = S(0x1f2a3c, P.smooth, .22);
  const R = (y, rx, rz, st, bn, z = 0) => ({ p: [0, y, z], r: [rx, rz], k: 2.2, st, b: bn, f: a => 1 + .07 * Math.sin(a * 5 + y * 9) });
  b.loft([R(.74, .16, .14, tm2, [0, 0, 1]), R(.90, .23, .19, tm2, [0, 0, 1]), R(1.05, .24, .20, tm, [0, 1, .5]), R(1.2, .27, .22, tm, [1, 2, .5]), R(1.38, .33, .25, tm, [2, 2, 1]), R(1.52, .32, .24, tm, [2, 2, 1]), R(1.66, .22, .19, tm, [2, 2, 1], -.02), R(1.82, .19, .17, tm, [2, 4, .5], -.02), R(1.98, .17, .15, tm, [4, 4, 1], -.01), R(2.03, .15, .13, ir, [4, 4, 1], -.01), R(2.09, .155, .135, ir, [4, 4, 1], -.01)], 18, 3);
  for (const y of [1.08, 1.115, 1.15, 1.60, 1.635]) b.loft([R(y - .017, y < 1.3 ? .275 : .285, y < 1.3 ? .225 : .222, rope, [y < 1.3 ? 1 : 2, 2, y < 1.3 ? .8 : 1]), R(y + .017, y < 1.3 ? .278 : .275, y < 1.3 ? .228 : .215, rope, [y < 1.3 ? 1 : 2, 2, y < 1.3 ? .8 : 1])], 16, 3);
  b.b = [2, 4, .4]; b.ball(0, 1.76, .155, .05, glow, 10, 8, 1.3); b.ball(.085, 1.80, .13, .022, glow, 8, 6); b.ball(-.075, 1.72, .14, .026, glow, 8, 6);
  b.b = [2, 2, 1]; b.ball(.06, 1.40, .235, .07, glow, 10, 8, 1.5);
  for (let i = 0; i < 150; i++) { const y = .85 + rg() * 1.0, a = rg() * TAU, w = y < 1.3 ? .255 : y < 1.6 ? .33 : .21; b.b = y < 1.1 ? [1, 0, .5] : y < 1.7 ? [2, 2, 1] : [4, 2, .5]; const cx = Math.cos(a) * w, cz = Math.sin(a) * w * .77; b.at(cx, y, cz, -a, m => m.ball(0, 0, 0, .022 + rg() * .022, mus, 6, 5, 1.7, .7), rg() * 1.5, rg() * 1.5); }
  for (const s of [1, -1]) {
    const A = s > 0 ? [5, 6, 7] : [8, 9, 10], L = s > 0 ? [11, 12, 13] : [14, 15, 16], Q = (x, y, z, r, st, bn) => ({ p: [s * x, y, z], r: [r, r], st, b: bn, f: a => 1 + .09 * Math.sin(a * 4 + y * 14) });
    const big = s < 0 ? 1.4 : 1;
    b.loft([Q(.20, 1.50, 0, .10, tm, [2, A[0], .6]), Q(.26, 1.42, 0, .105, tm, [A[0], 2, .8]), Q(.255, 1.28, 0, .085, tm, [A[0], A[0], 1]), Q(.24, 1.16, 0, .085 * big, tm2, [A[0], A[1], .5]), Q(.25, 1.0, .01, .085 * big, tm2, [A[1], A[1], 1]), Q(.26, .86, .02, .105 * big, tm2, [A[1], A[2], .5]), Q(.26, .72, .03, .11 * big, tm2, [A[2], A[2], 1]), Q(.255, .62, .04, .05 * big, tm2, [A[2], A[2], 1])], 11, 3);
    b.b = [A[2], A[2], 1]; for (let i = 0; i < 4; i++) b.rod([s * (.20 + i * .04), .68, .06], [s * (.19 + i * .045), .50, .12], .026, .008, ir, 6);
    growCoral(b, rg, 3, 0xe2553f, [{ b: A[0], p: [s * .27, 1.48, -.02], n: [s * .6, 1, -.2], l: .13 }]);
    b.loft([Q(.11, .92, 0, .13, tm2, [0, L[0], .6]), Q(.12, .74, 0, .115, tm, [L[0], L[0], 1]), Q(.115, .52, .01, .095, tm, [L[0], L[1], .5]), Q(.115, .32, 0, .10, tm2, [L[1], L[1], 1]), Q(.12, .10, 0, .125, tm2, [L[1], L[2], .6]), Q(.12, 0, .03, .15, tm2, [L[2], L[2], 1])], 11, 3);
  }
  return b;
}
/* Clatter: a scuttling fist of shell. Bones reused: 0 body, legs 5,6,8,9,11,14 */
const CLEG = [5, 6, 8, 9, 11, 14];
function buildClatter() {
  const b = new MB(), rg = mulberry(9), sh = S(0x7b6f63, P.crust, .7), dk = S(0x2f3a3e, P.smooth, .35), gl = S(0xff7a4a, P.crust, .4, { e: 4 });
  b.b = [0, 0, 1]; b.ball(0, .17, 0, .15, sh, 14, 9, .75, 1.15); b.ball(0, .12, .10, .075, dk, 10, 7, .7); for (const s of [-1, 1]) { b.ball(s * .035, .15, .175, .017, gl, 7, 5); b.rod([s * .03, .13, .15], [s * .034, .15, .17], .008, .008, dk, 5); }
  for (let i = 0; i < 22; i++) { const a = rg() * TAU, e = rg() * 1.2, r = .148; b.rod([Math.cos(a) * Math.cos(e) * r, .17 + Math.sin(e) * r * .74, Math.sin(a) * Math.cos(e) * r * 1.13], [Math.cos(a) * Math.cos(e) * r * 1.35, .17 + Math.sin(e) * r * 1.15, Math.sin(a) * Math.cos(e) * r * 1.5], .024, .012, sh, 6); }
  CLEG.forEach((j, i) => { const s = i % 2 ? -1 : 1, z = [-.09, .01, .11][i >> 1]; b.b = [j, j, 1]; b.rod([s * .10, .13, z], [s * .23, .22, z * 1.5], .02, .015, dk, 6); b.rod([s * .23, .22, z * 1.5], [s * .32, .0, z * 2.1], .015, .004, dk, 6); });
  return b;
}
class ClatterRig {
  constructor() { this.B = new Float32Array(320); for (let i = 0; i < 20; i++) this.B.set(M4.id(), i * 16); }
  solve(x, y, z, yaw, ph, amp, flip, lift) {
    const base = M4.mul(M4.trs(x, y + (flip > 0 ? .1 * flip : 0) + Math.abs(Math.sin(ph * 2)) * .012 * amp, z, -lift, yaw, flip * PI), M4.trs(0, flip * -.2, 0)); this.B.set(base, 0);
    CLEG.forEach((j, i) => { const s = i % 2 ? -1 : 1, zz = [-.09, .01, .11][i >> 1], p = ph + (i % 2 ? PI : 0) + (i >> 1) * 2.1; const m = M4.mul(M4.trs(s * .1, .13, zz, 0, Math.sin(p) * .42 * amp, s * Math.max(0, Math.cos(p)) * .35 * amp + (flip ? Math.sin(ph * 3 + i) * .3 : 0)), M4.trs(-s * .1, -.13, -zz)); this.B.set(M4.mul(base, m), j * 16); });
  }
}

/* ---------- held weapons and pick-ups (modelled in hand space: -Y along the fingers, +Z up when aiming) ---------- */
const IM = {
  pistol: b => { const d = S(0x24272b, P.metal, .35, { m: .8 }), g = S(0x181614, P.cloth, .8); b.box(0, -.20, .045, .026, .19, .034, d, .004); b.box(0, -.17, .020, .022, .13, .022, d, .003); b.at(0, -.045, -.02, 0, m => m.box(0, -.02, -.03, .026, .042, .10, g, .006), .25); b.rod([0, -.205, .048], [0, -.19, .048], .008, .008, S(0x050505), 7); b.box(0, -.198, .064, .004, .008, .006, d, .001); },
  linegun: b => { const o = S(0xc8541c, P.metal, .45), d = S(0x2a2d30, P.metal, .4, { m: .7 }), w = S(0x5d3d25, P.wood, .6); b.rod([0, .02, .045], [0, -.56, .045], .024, .021, d, 10); b.rod([0, -.12, .045], [0, -.40, .045], .034, .034, o, 12); b.cyl(0, -.30, -.012, .055, .12, o, 12); b.at(0, .02, .02, 0, m => m.box(0, 0, -.02, .036, .30, .06, w, .012), -.22); b.rod([0, -.56, .045], [0, -.66, .045], .012, .004, S(0xb8bcbc, P.metal, .3, { m: 1 }), 6); },
  boathook: b => { const w = S(0x9a7347, P.wood, .6), d = S(0x8a9294, P.metal, .35, { m: .9 }); b.rod([0, -.03, -.62], [0, -.03, 1.02], .015, .015, w, 8); b.rod([0, -.03, 1.0], [0, -.03, 1.12], .020, .013, d, 8); b.rod([0, -.03, 1.12], [0, -.03, 1.27], .011, .003, d, 7); b.pipe([[0, -.03, 1.10], [0, -.12, 1.13], [0, -.15, 1.07], [0, -.13, 1.02]], .009, d, 6); },
  axe: b => { const w = S(0xa07a48, P.wood, .6), r = S(0xa8241c, P.smooth, .4), e = S(0xc3c9ca, P.metal, .25, { m: 1 }); b.rod([0, -.03, -.24], [0, -.03, .58], .017, .015, w, 8); b.box(0, -.10, .52, .030, .12, .10, r, .006); b.loft([{ p: [0, -.10, .52], r: [.013, .05], st: r }, { p: [0, -.17, .52], r: [.008, .078], st: r }, { p: [0, -.195, .52], r: [.002, .088], st: e }], 10, 3); b.rod([0, .02, .52], [0, .09, .52], .022, .004, e, 6); },
  wrench: b => { const d = S(0x9b3226, P.metal, .4, { m: .4 }), e = S(0xa9aeb0, P.metal, .3, { m: 1 }); b.box(0, -.045, -.10, .022, .030, .40, d, .007); b.box(0, -.065, .29, .030, .075, .055, e, .008); b.box(0, -.105, .33, .028, .045, .075, e, .006); b.box(0, -.035, .335, .028, .028, .07, e, .006); },
  knife: b => { b.box(0, -.045, -.05, .020, .028, .11, S(0x1f2a2c, P.cloth), .006); b.loft([{ p: [0, -.03, .06], r: [.003, .015], u: [1, 0, 0], v: [0, 1, 0], st: S(0xc6cccd, P.metal, .2, { m: 1 }) }, { p: [0, -.028, .17], r: [.0025, .013], u: [1, 0, 0], v: [0, 1, 0], st: S(0xc6cccd, P.metal, .2, { m: 1 }) }, { p: [0, -.018, .23], r: [.001, .002], u: [1, 0, 0], v: [0, 1, 0], st: S(0xc6cccd, P.metal, .2, { m: 1 }) }], 8, 3); },
  flaregun: b => { const o = S(0xd9641e, P.smooth, .45), d = S(0x25282b, P.metal, .4, { m: .7 }); b.rod([0, .01, .045], [0, -.17, .045], .024, .024, o, 12); b.rod([0, -.17, .045], [0, -.174, .045], .017, .017, S(0x050505), 10); b.at(0, -.02, -.02, 0, m => m.box(0, -.02, -.03, .026, .04, .10, o, .006), .3); b.box(0, -.02, .062, .008, .03, .014, d, .002); }
};
/* pick-ups lying in the world: small props, origin on the surface */
const PM = {
  mag: b => { b.box(0, 0, 0, .10, .05, .07, S(0x8a7442, P.cloth, .8), .004); b.box(0, .05, 0, .102, .012, .072, S(0x9a2f22, P.smooth, .6), .003); for (let i = 0; i < 4; i++) b.cyl(-.035 + i * .022, .062, .012, .006, .022, S(0xc79a4a, P.metal, .25, { m: 1 }), 7); },
  cart: b => { for (let i = 0; i < 4; i++) { b.cyl(-.06 + i * .04, 0, 0, .015, .07, S(0xb23a22, P.smooth, .4), 9); b.cyl(-.06 + i * .04, 0, 0, .0165, .018, S(0xc79a4a, P.metal, .25, { m: 1 }), 9); } },
  gauze: b => { b.rod([-.05, .035, 0], [.05, .035, 0], .035, .035, S(0xe7e3d4, P.cloth, .95), 14); b.rod([-.051, .035, 0], [.051, .035, 0], .012, .012, S(0x9c9684), 8); },
  kit: b => { b.box(0, 0, 0, .24, .09, .17, S(0xdfe4e0, P.smooth, .45), .012); b.box(0, .088, 0, .028, .006, .10, S(0x1c7f78, P.smooth), .001); b.box(0, .088, 0, .10, .006, .028, S(0x1c7f78, P.smooth), .001); b.box(0, .03, .087, .05, .02, .012, S(0x555a5a, P.metal), .003); },
  salt: b => { b.lathe(0, 0, [[.028, 0], [.030, .01], [.030, .07], [.016, .085]], S(0x7a3a16, P.smooth, .15)); b.cyl(0, .085, 0, .018, .022, S(0xe4e4dc), 10); b.box(0, .025, .026, .035, .032, .010, S(0xe9e6d8), .002); },
  dressing: b => { b.box(0, 0, 0, .13, .025, .09, S(0xd8d2be, P.cloth), .006); b.box(0, .024, 0, .06, .006, .05, S(0x8a4a1c, P.cloth), .002); },
  suppressant: b => { b.rod([-.07, .018, 0], [.05, .018, 0], .016, .016, S(0x58e0c8, P.smooth, .1, { e: 1.2 }), 10); b.rod([.05, .018, 0], [.11, .018, 0], .003, .001, S(0xc8cccc, P.metal, .2, { m: 1 }), 5); b.rod([-.12, .018, 0], [-.07, .018, 0], .006, .006, S(0xd8dcdc), 6); b.rod([-.125, .018, 0], [-.118, .018, 0], .02, .02, S(0xd8dcdc), 9); },
  antigen: b => { b.lathe(0, 0, [[.026, 0], [.026, .06], [.012, .078], [.012, .095]], S(0xe0553f, P.smooth, .15, { e: .9 })); b.cyl(0, .095, 0, .014, .016, S(0x222627), 9); },
  saline: b => { b.lathe(0, 0, [[.026, 0], [.026, .06], [.012, .078], [.012, .095]], S(0x9fd0de, P.smooth, .1, { e: .3 })); b.cyl(0, .095, 0, .014, .016, S(0x2a5f9a), 9); },
  card: b => { b.box(0, 0, 0, .09, .006, .058, S(0xdad7c8, P.smooth, .3), .002); b.box(0, .005, -.018, .088, .003, .018, S(0xc8541c, P.smooth, .3), .001); },
  badge: b => { b.box(0, 0, 0, .062, .006, .095, S(0xd6ded8, P.smooth, .3), .002); b.box(0, .005, -.032, .060, .003, .026, S(0x1c7f78, P.smooth, .3), .001); },
  fuse: b => { b.rod([-.05, .022, 0], [.05, .022, 0], .018, .018, S(0xd9d2bd, P.smooth, .4), 12); for (const s of [-1, 1]) b.rod([s * .05, .022, 0], [s * .078, .022, 0], .021, .021, S(0xb98a44, P.metal, .3, { m: 1 }), 12); },
  cutter: b => { for (const s of [-1, 1]) { b.rod([s * .03, .02, .02], [s * .085, .02, .42], .014, .016, S(0xa8241c, P.smooth, .5), 7); b.box(s * .02, .004, -.05, .035, .028, .10, S(0x7b8182, P.metal, .35, { m: 1 }), .008); } },
  tape: b => { b.loft([0, .5, 1].map(t => ({ p: [0, .045 * t, 0], r: [.05, .05], st: S(0x8d9394, P.cloth, .5) })), 14, 3); b.cyl(0, .001, 0, .026, .046, S(0x3b2c1c), 12); },
  flares: b => { for (let i = 0; i < 3; i++) b.rod([-.09, .018 + (i === 2 ? .028 : 0), -.018 + i * .036 - (i === 2 ? .036 : 0) + (i === 2 ? .0 : 0)], [.09, .018 + (i === 2 ? .028 : 0), -.018 + i * .036 - (i === 2 ? .036 : 0)], .016, .016, S(0xc02c1e, P.smooth, .5), 9); }
};
for (const k of ['pistol', 'linegun', 'boathook', 'axe', 'wrench', 'knife', 'flaregun']) PM[k] = b => b.at(0, .02, 0, 0, m => m.at(0, 0, 0, 0, IM[k], 0, PI / 2));
