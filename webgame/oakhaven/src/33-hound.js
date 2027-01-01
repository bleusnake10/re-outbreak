/* ---------- the lurcher ----------
   For three weeks the Health Board ran search dogs over the workings at Tenter Hill. This is what has come back up: a long dog, rough in
   the coat, with wax over both eyes. It goes by ear. It has its collar on still, and the bell on the collar still rings.
   The body is tools/hound.py; here it gets its coat, its collar, its bones and its legs. A foot that is down stays where it was put.      */
const HD = { chest: 1, pelv: 2, n1: 3, n2: 4, head: 5, jaw: 6, t1: 7, t2: 8, t3: 9, legs: [10, 14, 18, 22] };
const _sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], _dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], _nrm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, _crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const Hound = {
  /* near fore, off fore, near hind, off hind: when each comes down at a walk, a trot and a gallop */
  OFF: [[.25, .75, 0, .5], [.5, 1, 0, .5], [.55, 1.45, 0, .12]],
  stride: v => v < 1.1 ? .42 + .36 * v : lerp(.82, 2.05, Math.min(1, (v - 1.1) / 3.2)),
  gait(v) { const t = smooth(1, 1.8, v), g = smooth(2.8, 3.6, v), m = (a, b, c) => lerp(lerp(a, b, t), c, g), O = this.OFF; return { o: [0, 1, 2, 3].map(i => m(O[0][i], O[1][i], O[2][i])), d: m(.62, .48, .27), L: this.stride(v), h: m(.045, .075, .14), t, g }; },
  load() {
    return this.p || (this.p = (async () => {
      const u = asset('d_lurcher'); if (!u) return; const r = unpk(await gunz(u)), D = r.h; D.J[HD.jaw] = D.hinge;
      D.l = D.l.map(([n, t]) => ({ n, F: r.d16(t, 3), P: Float32Array.from(r.d16(n, 3, Int16Array), v => v / 24000), o: r.d8(n, 2), k: r.d8(n, 4), w: r.d8(n, 4), c: r.d8(n, 3), e: r.d8(n, 5) }));
      for (const l of D.l) { const N = l.N = new Float32Array(l.n * 3); for (let i = 0; i < l.n; i++) { const a = (l.o[i * 2] - 128) / 127, b = (l.o[i * 2 + 1] - 128) / 127, y = 1 - Math.abs(a) - Math.abs(b), q = y < 0 ? [(1 - Math.abs(b)) * (a < 0 ? -1 : 1), y, (1 - Math.abs(a)) * (b < 0 ? -1 : 1)] : [a, y, b]; N.set(_nrm(q), i * 3); } }
      this.D = D;
    })());
  },
  mesh() { if (!this.D) { this.load(); return null; } return mesh('hound', () => this.make()); },
  /* no two quite the same colour */
  dye: f => [[0, 1, 1], [.10, .62, 1], [-.06, 1.24, 1], [.05, .82, 1], [0, .50, 1]][(f.id * 3 + (f.id >> 2)) % 5],
  /* which way the hair lies: back along the body, down the legs and the tail. The shader works out the same */
  lie(p, n) { const k = Math.max(smooth(.45, .30, p[1]), smooth(-.42, -.46, p[2])), c = _nrm([0, lerp(-.45, -1, k), lerp(-1, -.15, k)]), d = _dot(c, n); return _nrm([c[0] - n[0] * d, c[1] - n[1] * d + 1e-5, c[2] - n[2] * d]); },
  make() {
    const [A, C] = this.D.l, SH = 9, LEN = .036, fur = i => C.e[i * 5] / 255, use = new Map(), tri = []; for (let i = 0; i < C.F.length; i += 3) { const t = [C.F[i], C.F[i + 1], C.F[i + 2]]; if (t.some(j => fur(j) > .05)) for (const j of t) { if (!use.has(j)) use.set(j, use.size); tri.push(use.get(j)); } }
    const col = this.collar(A), nS = use.size, M = A.n + C.n + nS * SH + col.n, v = new Float32Array(M * VS), ix = new Uint32Array(A.F.length + C.F.length + tri.length * SH + col.i.length), at = (L, i) => [L.P[i * 3], L.P[i * 3 + 1], L.P[i * 3 + 2]], nt = (L, i) => [L.N[i * 3], L.N[i * 3 + 1], L.N[i * 3 + 2]];
    const put = (q, L, i, s) => {
      const o = q * VS, e = L.e, n = nt(L, i), f = e[i * 5] / 255; let p = at(L, i), h = 0; if (s) { h = f * LEN * s; const t = this.lie(p, n); p = p.map((x, a) => x + n[a] * h + t[a] * h * s * .9); } v.set(p, o); v.set(n, o + 3); for (let a = 0; a < 3; a++) v[o + 6 + a] = Math.pow(L.c[i * 3 + a] / 255, 2.2); v[o + 9] = e[i * 5 + 2] / 255 * 1.15 * (s ? .75 : 1);
      v[o + 10] = s ? 43 : 42; v[o + 11] = f; v[o + 12] = s ? f : e[i * 5 + 1] / 255; v[o + 13] = e[i * 5 + 4] / 255; const k = L.k, w = L.w, a = i * 4; v[o + 14] = k[a] + k[a + 1] * 32 + k[a + 2] * 1024 + k[a + 3] * 32768; v[o + 15] = w[a] + w[a + 1] * 256; v[o + 16] = w[a + 2] + w[a + 3] * 256; v[o + 17] = s ? h : e[i * 5 + 3] / 255; v[o + 18] = s;
    };
    for (let i = 0; i < A.n; i++) put(i, A, i, 0); for (let i = 0; i < C.n; i++) put(A.n + i, C, i, 0); for (let s = 0; s < SH; s++) for (const [i, j] of use) put(A.n + C.n + s * nS + j, C, i, (s + 1) / SH); const c0 = M - col.n; v.set(col.v, c0 * VS);
    let o = 0; const part = (T, b, x) => { const p = { o, n: T.length, a: '', b: '', hc: [0, 0, 0], ...x }; for (let i = 0; i < T.length; i++) ix[o++] = T[i] + b; return p; }, a = part(A.F, 0, { k: 'hide' }), f = part(C.F, A.n), c = part(col.i, c0, { k: 'collar' }), u = o; for (let s = 0; s < SH; s++) part(tri, A.n + C.n + s * nS);
    a.o2 = f.o; a.n2 = f.n; c.o2 = c.o; c.n2 = c.n; return Object.assign(new MB(), { v, i: ix, n: M, pk: 1, parts: [a, c, { o: u, n: o - u, o2: 0, n2: 0, a: '', b: '', hc: [0, 0, 0], k: 'fur', ns: 1, cov: 1 }] });
  },
  /* an inch of leather, a buckle, the Board's brass plate, and a bell for the handlers to find them by */
  collar(L) {
    const b = new MB(), R = this.D.col, ax = this.D.ax, n = R.length, c = [0, 1, 2].map(a => R.reduce((s, p) => s + p[a], 0) / n), out = R.map(p => { const d = _sub(p, c), t = _dot(d, ax); return _nrm(d.map((v, a) => v - ax[a] * t)); }), leather = S(0x3a2213, P.smooth, .52), brass = S(0xa07c38, P.smooth, .30, { m: .85 }), dull = S(0x6e5a34, P.smooth, .42, { m: .8 });
    const bone = R.map(p => { let q = 0, m = 9; for (let i = 0; i < L.n; i++) { const d = (L.P[i * 3] - p[0]) ** 2 + (L.P[i * 3 + 1] - p[1]) ** 2 + (L.P[i * 3 + 2] - p[2]) ** 2; if (d < m) { m = d; q = i * 4; } } const k = L.k, w = L.w; return [k[q] + k[q + 1] * 32 + k[q + 2] * 1024 + k[q + 3] * 32768, w[q] + w[q + 1] * 256, w[q + 2] + w[q + 3] * 256]; });
    const at = (i, u, h) => R[i % n].map((v, a) => v + ax[a] * u + out[i % n][a] * h), W = .0125, T = .0042, side = (u0, h0, u1, h1, nn) => { const r = []; for (let i = 0; i <= n; i++) { b.b = bone[i % n]; r.push([b.vert(at(i, u0, h0), nn(i), leather), b.vert(at(i, u1, h1), nn(i), leather)]); } for (let i = 0; i < n; i++) b.quad(r[i][0], r[i + 1][0], r[i + 1][1], r[i][1]); };
    side(-W, T, W, T, i => out[i % n]); side(-W, -.003, -W, T, () => ax.map(v => -v)); side(W, -.003, W, T, () => ax);
    for (let i = 0; i < n; i += 2) { b.b = bone[i]; b.ball(...at(i, 0, T), .0022, dull, 6, 4); } const tan = i => _nrm(_sub(R[(i + 1) % n], R[(i + n - 1) % n]));
    { const i = 9, t = tan(i), q = (s, u) => at(i, u, T + .002).map((v, a) => v + t[a] * s); b.b = bone[i]; for (const [p, r] of [[q(-.010, -.017), q(.010, -.017)], [q(.010, -.017), q(.010, .017)], [q(.010, .017), q(-.010, .017)], [q(-.010, .017), q(-.010, -.017)], [q(-.010, 0), q(.012, 0)]]) b.rod(p, r, .0020, .0020, brass, 8); }
    { const i = n - 8, t = tan(i); b.b = bone[i]; const e = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, u]) => b.vert(at(i, u * .0095, T + .0022).map((v, a) => v + t[a] * s * .019), out[i], brass)); b.quad(...e); }
    /* the bell hangs straight down from a ring at the throat */
    b.b = bone[0]; const r = at(0, 0, T + .004), B_ = [r[0], r[1] - .026, r[2] + .004]; for (let i = 0; i < 10; i++) { const p = a => [r[0] + Math.cos(a) * .0065, r[1] - .003 + Math.sin(a) * .0065, r[2]]; b.rod(p(i / 10 * TAU), p((i + 1) / 10 * TAU), .0013, .0013, dull, 6); }
    b.ball(...B_, .0165, brass, 16, 12); b.rod([B_[0], B_[1] + .015, B_[2]], [B_[0], B_[1] + .021, B_[2]], .003, .0025, dull, 8); for (const s of [0, 1]) for (let i = -3; i < 3; i++) { const p = a => { const q = -PI / 2 + a / 3 * 1.05; return s ? [B_[0] + Math.cos(q) * .0167, B_[1] + Math.sin(q) * .0167, B_[2]] : [B_[0], B_[1] + Math.sin(q) * .0167, B_[2] + Math.cos(q) * .0167]; }; b.rod(p(i), p(i + 1), .0011, .0011, S(0x0c0906, P.smooth, .8), 5); } return b;
  }
};
/* turn a bone so that it runs along b1 where it used to run along b0, keeping its own side to that side */
const limb_ = (o, p, r0, r1, x1, s) => { const q = (x, r) => { const d = _dot(x, r); return _nrm([x[0] - r[0] * d, x[1] - r[1] * d, x[2] - r[2] * d]); }, a = q([1, 0, 0], r0), b = _crs(r0, a), c = q(x1, r1), d = _crs(r1, c); for (let e = 0; e < 3; e++) { for (let i = 0; i < 3; i++) o[e * 4 + i] = (r1[i] * r0[e] + c[i] * a[e] + d[i] * b[e]) * s; o[e * 4 + 3] = 0; } o[12] = p[0]; o[13] = p[1]; o[14] = p[2]; o[15] = 1; return o; };
const _hm = new Float32Array(16), _hn = new Float32Array(16), _hr = new Float32Array(16);
class HoundRig {
  constructor(s = 1) { this.s = s; this.B = new Float32Array(26 * 16); this.W = Array.from({ length: 26 }, () => M4.id()); for (let i = 0; i < 26; i++) this.B.set(this.W[i], i * 16); this.c = null; this.ft = null; this.lf = null; this.FL = [[1, .24], [2, .20], [4, .15], [5, .12], [10, .13], [14, .13], [18, .14], [22, .14]]; }
  joint(j, x = 0, y = 0, z = 0) { return M4.pt(this.W[j], x, y, z); }
  /* where each foot is. Walking, it is put down in front, stays, and is picked up behind; standing, it takes a step if it has been left behind */
  feet(f, dt, Q, base, down) {
    const v = f.sp, u0 = f.ph / TAU, sy = Math.sin(f.yaw), cy = Math.cos(f.yaw), g = Q.g, A = Q.L * Q.d * .5 * this.s, go = v > .15 && !down, J = Hound.D.J; if (!this.ft) this.ft = HD.legs.map(() => null);
    HD.legs.forEach((b, i) => {
      const fr = i < 2, x = J[b + 3][0] * (1 - .38 * g) * this.s, z = (J[b + 3][2] + .05) * this.s, hx = f.x + sy * z + cy * x, hz = f.z + cy * z - sy * x; let F = this.ft[i]; if (!F || hyp(F.x - hx, F.z - hz) > .9) F = this.ft[i] = { x: hx, z: hz, a: f.yaw, s: 0, up: 0, lx: hx, lz: hz, k: 0 };
      if (go) { let u = (u0 - Q.o[i]) % 1; if (u < 0) u++; if (u >= Q.d) { const s = (u - Q.d) / (1 - Q.d); if (!F.s) { F.lx = F.x; F.lz = F.z; } F.s = Math.max(s, .001); F.t = 0; const e = s * s * (3 - 2 * s); F.x = lerp(F.lx, hx + sy * A, e); F.z = lerp(F.lz, hz + cy * A, e); F.up = Math.sin(PI * Math.pow(s, .8)) * Q.h; F.k = Math.sin(PI * Math.min(1, s * 1.15)); F.a = turnTo(F.a, f.yaw, 9 * dt); } else { F.s = 0; F.up = damp(F.up, 0, 30, dt); F.k = damp(F.k, 0, 26, dt); const w = A * (1 - 2 * u / Q.d), ex = hx + sy * w, ez = hz + cy * w, d = hyp(F.x - ex, F.z - ez); if (d > .20) { const m = (d - .20) / d; F.x += (ex - F.x) * m; F.z += (ez - F.z) * m; } } }
      else { if (F.s) { F.t = Math.min(1, (F.t || 0) + dt / .24); const e = smooth(0, 1, F.t); F.x = lerp(F.lx, hx, e); F.z = lerp(F.lz, hz, e); F.up = Math.sin(PI * F.t) * .05; F.k = Math.sin(PI * F.t) * .7; F.a = turnTo(F.a, f.yaw, 10 * dt); if (F.t >= 1) { F.s = 0; F.up = F.k = 0; } } else { F.up = damp(F.up, 0, 20, dt); F.k = damp(F.k, 0, 20, dt); const o = this.ft[i ^ 1], q = this.ft[i ^ 2]; if ((hyp(F.x - hx, F.z - hz) > .085 || Math.abs(angDiff(F.a, f.yaw)) > .5) && !(o && o.s) && !(q && q.s)) { F.s = .001; F.t = 0; F.lx = F.x; F.lz = F.z; } } }
      if (base) { F.x = hx; F.z = hz; F.a = f.yaw; F.s = F.up = F.k = 0; } F.fr = fr;
    }); return this.ft;
  }
  solve(k, dt, f, T, L, Q, gnd, air) {
    const D = Hound.D; if (!D) return; const J = D.J, W = this.W, s = this.s, e = 1 - Math.exp(-k * dt); if (!this.c) { this.c = { ...T }; this.lf = L.map(q => q.slice()); } else { for (const q in T) this.c[q] += (T[q] - this.c[q]) * e; L.forEach((q, i) => q.forEach((v, n) => { this.lf[i][n] += (v - this.lf[i][n]) * e; })); } const c = this.c, ft = this.feet(f, dt, Q, air, c.ff > .5 && c.fh > .5);
    M4.mul(M4.trs(f.x, f.y, f.z, 0, f.yaw, 0, s, _hm), M4.trs(J[0][0], J[0][1] + c.y, J[0][2] + c.z, c.rx, c.ry, c.rz, 1, _hn), W[0]); const turn = [0, [c.ar * .5, c.bn * .5, 0], [-c.ar * .5, -c.bn * .5, 0], [c.nk * .55, c.ny * .30, 0], [c.nk * .45, c.ny * .35, c.hz * .3], [c.hd, c.ny * .35, c.hz * .7], [c.jw - .33, 0, 0], [c.tl, c.ty * .5, 0], [c.tm, c.ty * .3, 0], [c.tm * .8, c.ty * .3, 0]];
    for (let j = 1; j < 10; j++) { const p = D.par[j], a = turn[j]; M4.mul(W[p], M4.trs(J[j][0] - J[p][0], J[j][1] - J[p][1], J[j][2] - J[p][2], a[0], a[1], a[2], 1, _hn), W[j]); }
    const body = (q, o) => M4.pt(W[0], q[0] - J[0][0], q[1] - J[0][1], q[2] - J[0][2]);
    HD.legs.forEach((b, i) => {
      const F = ft[i], fr = i < 2, P_ = W[fr ? 1 : 2], w = clamp(fr ? c.ff : c.fh, 0, 1), q = this.lf[i], j0 = J[b], j1 = J[b + 1], j2 = J[b + 2], j3 = J[b + 3], g = gnd ? gnd(F.x, F.z) : f.y, sy = Math.sin(F.a), cy = Math.cos(F.a), fw = [sy, 0, cy];
      const wl = body(q), toe = [lerp(F.x, wl[0], w), lerp(g + F.up * s, wl[1], w), lerp(F.z, wl[2], w)]; let a = M4.pt(P_, j0[0] - J[fr ? 1 : 2][0], j0[1] - J[fr ? 1 : 2][1], j0[2] - J[fr ? 1 : 2][2]);
      const al = Math.atan2((toe[0] - a[0]) * fw[0] + (toe[2] - a[2]) * fw[2], Math.max(.08, a[1] - toe[1])), rest = fr ? .02 : -.02; if (fr) { const m = clamp((al - rest) * .10, -.045, .045) * (1 - w) * s; a = [a[0] + fw[0] * m, a[1] - Math.abs(m) * .3, a[2] + fw[2] * m]; }
      /* the bone above the foot leans back as it lands and forward as it leaves; in the air it folds */
      const ph = lerp((fr ? -.80 : -.55) * (al - rest) + F.k * (fr ? 1.15 + .5 * Q.g : .55 + .35 * Q.g), q[4], w), pt = lerp(Math.max(0, ph - .22) * (F.k > .02 ? .95 : .7), q[3], w);
      /* which way the foot points: along the ground, or with the body */
      const R = M4.mul(M4.trs(0, 0, 0, 0, F.a, 0, 1, _hm), M4.trs(0, 0, 0, pt, 0, 0, 1, _hn), _hr); if (w > .001) { const U = W[0], cp = Math.cos(q[3]), sp = Math.sin(q[3]), X = [U[0] / s, U[1] / s, U[2] / s], Y = [U[4] / s, U[5] / s, U[6] / s], Z = [U[8] / s, U[9] / s, U[10] / s]; for (let n = 0; n < 3; n++) { R[n] = lerp(R[n], X[n], w); R[4 + n] = lerp(R[4 + n], Y[n] * cp + Z[n] * sp, w); R[8 + n] = lerp(R[8 + n], Z[n] * cp - Y[n] * sp, w); } const z = _nrm([R[8], R[9], R[10]]), x = _nrm(_crs([R[4], R[5], R[6]], z)), y = _crs(z, x); R.set(x, 0); R.set(y, 4); R.set(z, 8); }
      const ky = j3[1], K = toe.map((v, n) => v + (R[4 + n] * ky - R[8 + n] * .05) * s), cph = Math.cos(ph - pt), sph = Math.sin(ph - pt), dy = j2[1] - j3[1], dz = j2[2] - j3[2], uy = dy * cph - dz * sph, uz = dy * sph + dz * cph; let H = K.map((v, n) => v + (R[4 + n] * uy + R[8 + n] * uz) * s);
      const l1 = Math.hypot(..._sub(j1, j0)) * s, l2 = Math.hypot(..._sub(j2, j1)) * s; let d = _sub(H, a), l = Math.hypot(...d); const mx = (l1 + l2) * .992, mn = Math.abs(l1 - l2) * 1.05 + .01; if (l > mx || l < mn) { const m = clamp(l, mn, mx) / (l || 1); d = d.map(v => v * m); H = a.map((v, n) => v + d[n]); l = clamp(l, mn, mx); }
      const n = d.map(v => v / l), t = (l1 * l1 - l2 * l2 + l * l) / (2 * l), h = Math.sqrt(Math.max(0, l1 * l1 - t * t)), sg = fr ? -1 : 1, X = _nrm([P_[0], P_[1], P_[2]]); let pl = [P_[8] * sg, P_[9] * sg, P_[10] * sg]; const kd = _dot(pl, n); pl = _nrm(pl.map((v, m) => v - n[m] * kd)); const E = a.map((v, m) => v + n[m] * t + pl[m] * h);
      limb_(W[b], a, _nrm(_sub(j1, j0)), _nrm(_sub(E, a)), X, s); limb_(W[b + 1], E, _nrm(_sub(j2, j1)), _nrm(_sub(H, E)), X, s); const to = _nrm(_sub(K, H)), l3 = Math.hypot(..._sub(j3, j2)) * s; limb_(W[b + 2], H, _nrm(_sub(j3, j2)), to, [R[0], R[1], R[2]], s); const M = W[b + 3]; for (let m = 0; m < 12; m++) M[m] = R[m] * s; M[3] = M[7] = M[11] = 0; for (let m = 0; m < 3; m++) M[12 + m] = H[m] + to[m] * l3; M[15] = 1;
    });
    const B = this.B; for (let j = 0; j < 26; j++) { const w = W[j], i = j * 16, q = J[j], br = j === 1 ? 1 + c.br : 1; for (let m = 0; m < 12; m++) B[i + m] = m < 3 ? w[m] * br : w[m]; for (let m = 0; m < 3; m++) B[i + 12 + m] = w[12 + m] - (w[m] * q[0] + w[4 + m] * q[1] + w[8 + m] * q[2]); B[i + 15] = 1; }
  }
}
