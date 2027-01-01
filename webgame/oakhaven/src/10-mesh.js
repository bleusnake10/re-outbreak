/* ---------- mesh builder ----------
   vertex: pos3 nrm3 col3+emissive mat4(pattern, rough, metal, alpha) bone3(bone0, bone1, weight) uv2
   Style: {c:hex, e:emissive, p:pattern, r:roughness, m:metal, a:alpha}                                        */
const P = { plain: 0, tile: 1, plank: 2, concrete: 3, metal: 4, cloth: 5, crust: 6, skin: 7, wood: 8, smooth: 9, water: 10, terrazzo: 11, slab: 12, ice: 13, sea: 14, deck: 15, wall: 16, falls: 17, sky: 18, spill: 19, atlas: 20, cone: 21, glass: 22, soft: 23, skin2: 24, wax: 25, brick: 26, carpet: 27, film: 28, hair: 29, tool: 30 };
const S = (c, p = 0, r = .7, o) => Object.assign({ c, p, r, e: 0, m: 0, a: 1 }, o);
const VS = 19;
/* stuff that wears at its edges: the faces of a box made of it carry their own size */
const EDGED = { 2: 1, 3: 1, 4: 1, 8: 1, 9: 1, 15: 1, 16: 1 };
class MB {
  constructor() { this.v = []; this.i = []; this.n = 0; this.m = null; this.stack = []; this.b = [0, 0, 1]; this.k = 1; }
  push(m) { this.stack.push(this.m); this.m = this.m ? M4.mul(this.m, m) : m; return this; }
  pop() { this.m = this.stack.pop(); return this; }
  at(x, y, z, ry = 0, fn, rx = 0, rz = 0, s = 1) { this.push(M4.trs(x, y, z, rx, ry, rz, s)); fn(this); return this.pop(); }
  vert(p, n, st, u, v) {
    if (this.m) { p = M4.pt(this.m, p[0], p[1], p[2]); n = M4.dir(this.m, n[0], n[1], n[2]); }
    const l = Math.hypot(n[0], n[1], n[2]) || 1, c = lin(st.c), b = this.b, k = this.k;
    this.v.push(p[0], p[1], p[2], n[0] / l, n[1] / l, n[2] / l, c[0] * k, c[1] * k, c[2] * k, st.e || 0, st.p, st.r, st.m || 0, st.a === undefined ? 1 : st.a,
      b[0], b[1], b[2], u || 0, v || 0);
    return this.n++;
  }
  /* winds itself to agree with the vertex normals */
  tri(a, b, c) {
    const v = this.v, A = a * VS, B = b * VS, C = c * VS;
    const ux = v[B] - v[A], uy = v[B + 1] - v[A + 1], uz = v[B + 2] - v[A + 2], wx = v[C] - v[A], wy = v[C + 1] - v[A + 1], wz = v[C + 2] - v[A + 2];
    const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
    const d = nx * (v[A + 3] + v[B + 3] + v[C + 3]) + ny * (v[A + 4] + v[B + 4] + v[C + 4]) + nz * (v[A + 5] + v[B + 5] + v[C + 5]);
    if (d >= 0) this.i.push(a, b, c); else this.i.push(a, c, b);
  }
  quad(a, b, c, d) { this.tri(a, b, c); this.tri(a, c, d); }
  /* flat rectangle: corner o, edges e1 e2, normal n */
  rect(o, e1, e2, n, st, uv) {
    const p = (s, t) => [o[0] + e1[0] * s + e2[0] * t, o[1] + e1[1] * s + e2[1] * t, o[2] + e1[2] * s + e2[2] * t];
    const U = uv || null, q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([s, t]) => this.vert(p(s, t), n, st, U ? lerp(U[0], U[2], s) : undefined, U ? lerp(U[3], U[1], t) : undefined));
    this.quad(...q); return this;
  }
  /* bevelled box centred on x,z, standing on y */
  box(x, y, z, w, h, d, st, bev = .012) {
    const cx = x, cy = y + h / 2, cz = z, hw = w / 2, hh = h / 2, hd = d / 2; bev = Math.min(bev, hw * .9, hh * .9, hd * .9);
    const id = {}, on = EDGED[st.p], K = v => on ? 4 * clamp(Math.round(v * 200), 1, 1600) + 1 : 0, kw = K(w), kh = K(h), kd = K(d), T = s => on && s > 0 ? 1 : 0;
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
      const k = sx + ',' + sy + ',' + sz;
      id[k] = [
        this.vert([cx + sx * hw, cy + sy * (hh - bev), cz + sz * (hd - bev)], [sx, 0, 0], st, kd + T(sz), kh + T(sy)),
        this.vert([cx + sx * (hw - bev), cy + sy * hh, cz + sz * (hd - bev)], [0, sy, 0], st, kw + T(sx), kd + T(sz)),
        this.vert([cx + sx * (hw - bev), cy + sy * (hh - bev), cz + sz * hd], [0, 0, sz], st, kw + T(sx), kh + T(sy))];
    }
    const g = (a, b, c) => id[a + ',' + b + ',' + c];
    for (const s of [-1, 1]) {
      this.quad(g(s, -1, -1)[0], g(s, 1, -1)[0], g(s, 1, 1)[0], g(s, -1, 1)[0]);
      this.quad(g(-1, s, -1)[1], g(1, s, -1)[1], g(1, s, 1)[1], g(-1, s, 1)[1]);
      this.quad(g(-1, -1, s)[2], g(1, -1, s)[2], g(1, 1, s)[2], g(-1, 1, s)[2]);
      for (const t of [-1, 1]) {
        this.quad(g(s, t, -1)[0], g(s, t, 1)[0], g(s, t, 1)[1], g(s, t, -1)[1]);
        this.quad(g(s, -1, t)[0], g(s, 1, t)[0], g(s, 1, t)[2], g(s, -1, t)[2]);
        this.quad(g(-1, s, t)[1], g(1, s, t)[1], g(1, s, t)[2], g(-1, s, t)[2]);
        for (const u of [-1, 1]) this.tri(...g(s, t, u));
      }
    }
    return this;
  }
  /* loft through rings {p:[x,y,z], r:[ru,rv], u, v, k:superellipse, st, b:[bone0,bone1,w0], f:fn(angle)->scale, t:texture v 0..1}
     uv:[u0,v0,u1,v1] wraps the texture once round, seam at the back */
  loft(rings, seg = 12, caps = 3, uv) {
    const pos = [], P0 = [];
    for (const R of rings) {
      const u = R.u || [1, 0, 0], v = R.v || [0, 0, 1], k = 2 / (R.k || 2), row = [];
      for (let s = 0; s < seg; s++) {
        const a = s / seg * TAU, c = Math.cos(a), n = Math.sin(a), f = R.f ? R.f(a) : 1;
        const cu = Math.sign(c) * Math.pow(Math.abs(c), k) * R.r[0] * f, cv = Math.sign(n) * Math.pow(Math.abs(n), k) * R.r[1] * f;
        row.push([R.p[0] + u[0] * cu + v[0] * cv, R.p[1] + u[1] * cu + v[1] * cv, R.p[2] + u[2] * cu + v[2] * cv]);
      }
      pos.push(row); P0.push(R.p);
    }
    const key = p => (p[0] * 2000 | 0) + '_' + (p[1] * 2000 | 0) + '_' + (p[2] * 2000 | 0), N = {};
    const add = (p, n) => { const k = key(p), q = N[k] || (N[k] = [0, 0, 0]); q[0] += n[0]; q[1] += n[1]; q[2] += n[2]; };
    const fn = (a, b, c, o) => {
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const m = [(a[0] + b[0] + c[0]) / 3 - o[0], (a[1] + b[1] + c[1]) / 3 - o[1], (a[2] + b[2] + c[2]) / 3 - o[2]];
      if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0) n = [-n[0], -n[1], -n[2]]; return n;
    };
    for (let r = 0; r < rings.length - 1; r++) for (let s = 0; s < seg; s++) {
      const a = pos[r][s], b = pos[r][(s + 1) % seg], c = pos[r + 1][(s + 1) % seg], d = pos[r + 1][s];
      const o = [(P0[r][0] + P0[r + 1][0]) / 2, (P0[r][1] + P0[r + 1][1]) / 2, (P0[r][2] + P0[r + 1][2]) / 2];
      const n1 = fn(a, b, c, o), n2 = fn(a, c, d, o);
      add(a, n1); add(b, n1); add(c, n1); add(a, n2); add(c, n2); add(d, n2);
    }
    const ids = pos.map((row, r) => { if (rings[r].b) this.b = rings[r].b; const tv = uv ? lerp(uv[3], uv[1], rings[r].t === undefined ? r / (rings.length - 1) : rings[r].t) : 0, q = row.map((p, s) => this.vert(p, N[key(p)] || [0, 1, 0], rings[r].st, uv ? lerp(uv[0], uv[2], (1.75 - s / seg) % 1) : 0, tv)); return q; });
    /* a second vertex on the seam so the texture does not run backwards across one face */
    const sm = Math.round(seg * .75) % seg, dup = uv ? pos.map((row, r) => { if (rings[r].b) this.b = rings[r].b; const p = row[sm]; return this.vert(p, N[key(p)] || [0, 1, 0], rings[r].st, uv[2], lerp(uv[3], uv[1], rings[r].t === undefined ? r / (rings.length - 1) : rings[r].t)); }) : null;
    for (let r = 0; r < rings.length - 1; r++) for (let s = 0; s < seg; s++) { const e = (s + 1) % seg, z = dup && s === sm; this.quad(z ? dup[r] : ids[r][s], ids[r][e], ids[r + 1][e], z ? dup[r + 1] : ids[r + 1][s]); }
    const cap = (r, o) => {
      if (rings[r].b) this.b = rings[r].b;
      const n = [P0[r][0] - P0[o][0], P0[r][1] - P0[o][1], P0[r][2] - P0[o][2]];
      const cu = uv ? (uv[0] + uv[2]) / 2 : 0, cv = uv ? lerp(uv[3], uv[1], rings[r].t === undefined ? r / (rings.length - 1) : rings[r].t) : 0, c = this.vert(P0[r], n, rings[r].st, cu, cv), e = pos[r].map(p => this.vert(p, n, rings[r].st, cu, cv));
      for (let s = 0; s < seg; s++) this.tri(c, e[s], e[(s + 1) % seg]);
    };
    if (caps & 1) cap(0, 1); if (caps & 2) cap(rings.length - 1, rings.length - 2);
    return this;
  }
  /* round bar between two points */
  rod(a, b, r0, r1, st, seg = 8, caps = 3) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1, n = d.map(x => x / l);
    const h = Math.abs(n[1]) > .9 ? [1, 0, 0] : [0, 1, 0];
    let u = [n[1] * h[2] - n[2] * h[1], n[2] * h[0] - n[0] * h[2], n[0] * h[1] - n[1] * h[0]]; const ul = Math.hypot(...u); u = u.map(x => x / ul);
    const v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
    return this.loft([{ p: a, r: [r0, r0], u, v, st }, { p: b, r: [r1, r1], u, v, st }], seg, caps);
  }
  cyl(x, y, z, r, h, st, seg = 16, r1 = r) { return this.rod([x, y, z], [x, y + h, z], r, r1, st, seg); }
  /* pipe along a polyline */
  /* one round skin through all the points, with no joints in it: cable, hose, rope */
  hose(pts, r, st, seg = 9) { const U = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; let u = null; return this.loft(pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)], t = U(c.map((v, k) => v - a[k])); if (!u) u = U(X(t, Math.abs(t[1]) < .9 ? [0, 1, 0] : [1, 0, 0])); const k = u[0] * t[0] + u[1] * t[1] + u[2] * t[2]; u = U(u.map((v, j) => v - t[j] * k)); const q = Array.isArray(r) ? r[i] : r; return { p, r: [q, q], u, v: X(t, u), st }; }), seg); }
  pipe(pts, r, st, seg = 8) { for (let i = 0; i < pts.length - 1; i++) this.rod(pts[i], pts[i + 1], r, r, st, seg); for (let i = 1; i < pts.length - 1; i++) this.ball(...pts[i], r * 1.25, st, 8, 6); return this; }
  ball(x, y, z, r, st, seg = 12, rows = 8, sy = 1, sz = 1) {
    const rings = []; for (let i = 0; i <= rows; i++) { const a = -PI / 2 + PI * i / rows, c = Math.max(.002, Math.cos(a)); rings.push({ p: [x, y + Math.sin(a) * r * sy, z], r: [c * r, c * r * sz], st, b: this.b.slice() }); }
    return this.loft(rings, seg, 0);
  }
  /* surface of revolution, profile [[r,y],...] */
  lathe(x, z, prof, st, seg = 16, caps = 3) { return this.loft(prof.map(([r, y, s]) => ({ p: [x, y, z], r: [r, r], st: s || st })), seg, caps); }
  /* double-sided thin panel */
  panel(o, e1, e2, n, st, uv) { this.rect(o, e1, e2, n, st, uv); this.rect(o, e1, e2, [-n[0], -n[1], -n[2]], st, uv); return this; }
}
