/* ---------- room meshes, colliders and navigation, built on demand ---------- */
/* the light a room throws back at itself is painted with the plain program; this is how far that is out, room by room, as measured */
const GLOW_ = {r_office: 1.07, r_aud: 0.88, r_mezz: 1.07, r_wash: 1.14, r_booth: 0.89, r_stage: 0.96, r_boil: 0.85, w_foyer: 1.15, w_change: 1.07, w_show: 1.16, w_pool: 1.13, w_turk: 1.18, w_laun: 1.07, w_gall: 1.04, d_crew: 1.17, d_turb: 1.08, d_cable: 1.09, d_crest: 0.96, l_works: 0.91, l_four: 0.91, l_gate: 1.06, l_spine: 1.15, l_office: 1.09, l_lab: 2.0, l_ward: 1.16, l_kennel: 0.84, l_plant: 1.14, l_store: 0.82, l_adit: 0.94};
const Stage = {
  cache: {}, leaves: {},
  get(id) {
    if (this.cache[id]) return this.cache[id];
    const R = ROOMS[id], k = new RoomKit(id, R); R.build(k); k.dress(); k.safe_(); k.frames(); NightPrint.decorate(k,id);
    const S_ = this.cache[id] = { id, R, kit: k, solids: k.solids, round: k.round, steam: k.steam, solid: { mesh: null, noShadow: false }, W: R.size[0], D: R.size[1] };
    this.nav(S_); return S_;
  },
  /* GPU upload is separate so rules can run without a canvas */
  mesh(id) { const s = this.get(id); if (!s.up && R3.gl) { if (!s.kit.o) this.rekit(s); s.up = 1; s.item = { mesh: R3.mesh(s.kit.o) }; s.walls = {}; for (const k in s.kit.w) if (s.kit.w[k].n) s.walls[k] = { mesh: R3.mesh(s.kit.w[k]) }; s.back = s.kit.f.n ? { mesh: R3.mesh(s.kit.f), noShadow: 1 } : null; s.glass = s.kit.t.n ? { mesh: R3.mesh(s.kit.t) } : null; s.cones = s.kit.c.n ? { mesh: R3.mesh(s.kit.c), add: 1 } : null; for (const l of s.R.live) { l.mo = l.o.n ? { mesh: R3.mesh(l.o) } : null; l.mt = l.t.n ? { mesh: R3.mesh(l.t) } : null; l.o = l.t = null; } s.kit.o = s.kit.t = s.kit.c = s.kit.f = s.kit.w = null; } return s; },
  /* the chip has forgotten what this room looks like. Only its shapes are made again: who sits where, and what has been moved, stays as it is */
  rekit(s) { const R = s.R, { dead, live } = R, k = new RoomKit(s.id, R), q = R.live; R.build(k); k.dress(); k.safe_(); k.frames(); NightPrint.decorate(k, s.id); live.forEach((l, i) => { l.o = R.live[i] ? R.live[i].o : new MB(); l.t = R.live[i] ? R.live[i].t : new MB(); }); R.dead = dead; R.live = live; for (const e of ['o', 't', 'c', 'f', 'w']) s.kit[e] = k[e]; },
  forget() { for (const k in this.cache) { const s = this.cache[k]; s.up = 0; s.item = s.walls = s.back = s.glass = s.cones = null; for (const l of s.R.live) l.mo = l.mt = null; } this.leaves = {}; },
  leaf(L) { const k = L.style + (L.w || 1.1) + (L.hh || '') + (L.skin || ''); if (!(k in this.leaves)) { const b = buildLeaf(L.style, (L.w || 1.1) - .06, doorH(L), undefined, L.skin); this.leaves[k] = b && R3.gl ? R3.mesh(b) : null; } return this.leaves[k]; },
  /* a pair of doors: each half hangs from its own side */
  half(L) { const k = L.style + (L.w || 1.1) + (L.hh || '') + (L.skin || '') + 'h'; if (!(k in this.leaves)) this.leaves[k] = [0, 1].map(i => R3.gl ? R3.mesh(buildLeaf(L.style, (L.w || 1.1) - .06, doorH(L), i, L.skin)) : null); return this.leaves[k]; },
  ht(s, x, z) { return s.R.ht ? s.R.ht(x, z) : 0; },
  /* throw away the meshes of a finished scenario */
  drop(keep) { for (const k in this.cache) if (!inScn(k, keep)) { const s = this.cache[k]; if (s.up) for (const q of [s.item, s.glass, s.cones, s.back, ...Object.values(s.walls), ...s.R.live.flatMap(l => [l.mo, l.mt])]) if (q) R3.freeMesh(q.mesh); delete this.cache[k]; } },
  CELL: .25,
  nav(s) {
    const c = this.CELL, w = Math.ceil(s.W / c), h = Math.ceil(s.D / c), g = new Uint8Array(w * h);
    const xs = s.R.shape; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = -s.W / 2 + (i + .5) * c, z = -s.D / 2 + (j + .5) * c; if (this.blocked(s, x, z, .27)) g[j * w + i] = 1; else if (s.R.ht) { const y = s.R.ht(x, z); if (Math.abs(s.R.ht(x + c, z) - y) > .27 || Math.abs(s.R.ht(x, z + c) - y) > .27 || Math.abs(s.R.ht(x - c, z) - y) > .27 || Math.abs(s.R.ht(x, z - c) - y) > .27) g[j * w + i] = 1; } }
    s.nw = w; s.nh = h; s.g = g;
  },
  blocked(s, x, z, r) {
    if (Math.abs(x) > s.W / 2 - r || Math.abs(z) > s.D / 2 - r) return true;
    if (s.round && hyp(x - s.round[0], z - s.round[1]) < s.round[2] + r) return true;
    for (const b of s.solids) { if (b[5]) { if (hyp(x - (b[0] + b[2]) / 2, z - (b[1] + b[3]) / 2) < b[5] + r) return true; continue; } const dx = x - clamp(x, b[0], b[2]), dz = z - clamp(z, b[1], b[3]); if (dx * dx + dz * dz < r * r) return true; } return false;
  },
  /* a step too high to take: used with rooms that have levels */
  ledge(s, x0, z0, x1, z1) { return s.R.ht && Math.abs(s.R.ht(x1, z1) - s.R.ht(x0, z0)) > .42; },
  /* push a circle out of everything solid */
  resolve(s, o, r, extra) {
    for (let it = 0; it < 3; it++) {
      o.x = clamp(o.x, -s.W / 2 + r, s.W / 2 - r); o.z = clamp(o.z, -s.D / 2 + r, s.D / 2 - r);
      if (s.round) { const dx = o.x - s.round[0], dz = o.z - s.round[1], d = hyp(dx, dz) || .001, m = s.round[2] + r; if (d < m) { o.x = s.round[0] + dx / d * m; o.z = s.round[1] + dz / d * m; } }
      for (const list of [s.solids, extra || []]) for (const b of list) {
        if (b[5]) { const X = (b[0] + b[2]) / 2, Z = (b[1] + b[3]) / 2, dx = o.x - X, dz = o.z - Z, d = hyp(dx, dz) || .001, m = b[5] + r; if (d < m) { o.x = X + dx / d * m; o.z = Z + dz / d * m; } continue; }
        const cx = clamp(o.x, b[0], b[2]), cz = clamp(o.z, b[1], b[3]); let dx = o.x - cx, dz = o.z - cz; const d2 = dx * dx + dz * dz; if (d2 >= r * r) continue;
        if (d2 > 1e-8) { const d = Math.sqrt(d2); o.x = cx + dx / d * r; o.z = cz + dz / d * r; }
        else { const e = [o.x - b[0], b[2] - o.x, o.z - b[1], b[3] - o.z], m = e.indexOf(Math.min(...e)); if (m === 0) o.x = b[0] - r; else if (m === 1) o.x = b[2] + r; else if (m === 2) o.z = b[1] - r; else o.z = b[3] + r; }
      }
    }
  },
  /* bits of floor that no door leads to: behind a desk, between a chair and a wall. Nobody who has to find their own way ever gets out of one */
  iso(s) {
    if (s.io && s.ioB === s.bar) return s.io; const w = s.nw, h = s.nh, g = s.g, I = new Uint8Array(w * h), q = [], D = DOORS[s.id] || []; s.ioB = s.bar; if (!D.length) return s.io = I; I.fill(1);
    for (const d of D) { const c = this.near(s, d.ix, d.iz, g); if (c >= 0 && I[c]) { I[c] = 0; q.push(c); } } for (let i = 0; i < q.length; i++) { const c = q[i], x = c % w, z = c / w | 0; for (const [dx, dz] of _dirs) { const X = x + dx, Z = z + dz, n = Z * w + X; if (X < 0 || Z < 0 || X >= w || Z >= h || g[n] || !I[n] || dx && dz && (g[z * w + X] || g[Z * w + x])) continue; I[n] = 0; q.push(n); } }
    for (let c = 0; c < I.length; c++) if (g[c]) I[c] = 0; return s.io = I;
  },
  /* shoved in behind something, where nobody fits: out again, the short way */
  unpin(s, o, dt) {
    if (!o.hop) {
      const I = this.iso(s), lost = () => { if (o.ctl === 'me' || o.ctl === 'net' || o.sleep || o.pen) return 0; const [i, j] = this.cell(s, o.x, o.z); return I[j * s.nw + i]; };
      o.pin = this.blocked(s, o.x, o.z, .17) || lost() ? (o.pin || 0) + dt : 0; if (o.pin < .45) return; const C = this.CELL, [i, j] = this.cell(s, o.x, o.z); let b = null, bd = 9;
      for (let q = Math.max(0, j - 7); q <= Math.min(s.nh - 1, j + 7); q++) for (let p = Math.max(0, i - 7); p <= Math.min(s.nw - 1, i + 7); p++) { if (s.g[q * s.nw + p] || I[q * s.nw + p]) continue; const x = -s.W / 2 + (p + .5) * C, z = -s.D / 2 + (q + .5) * C, d = hyp(x - o.x, z - o.z); if (d < bd) { bd = d; b = [x, z, 0]; } }
      o.pin = 0; if (!b) return; o.hop = b;
    }
    const h = o.hop, dx = h[0] - o.x, dz = h[1] - o.z, d = hyp(dx, dz), m = Math.min(d, 2 * dt); if (d < .02 || (h[2] += dt) > 1.5) { o.hop = null; return; } o.x += dx / d * m; o.z += dz / d * m;
  },
  cell(s, x, z) { return [clamp(Math.floor((x + s.W / 2) / this.CELL), 0, s.nw - 1), clamp(Math.floor((z + s.D / 2) / this.CELL), 0, s.nh - 1)]; },
  /* what stands in the way for a while: a trolley, a drawer that is out. Whoever finds their way through the room has to know about it */
  over(s, list) { if (!list || !list.length) { s.dy = s.dw = s.dl = null; s.dk = ''; return; } const k = list.map(b => (b[0] * 20 | 0) + ',' + (b[1] * 20 | 0) + ',' + (b[2] * 20 | 0) + ',' + (b[3] * 20 | 0)).join(';'); if (k === s.dk) return; s.dk = k; s.dl = list; s.dw = null; s.dy = this.stamp(s, s.g, list, .27); },
  stamp(s, g0, list, r) { const g = g0.slice(), C = this.CELL; for (const b of list) { const [i0, j0] = this.cell(s, b[0] - r, b[1] - r), [i1, j1] = this.cell(s, b[2] + r, b[3] + r); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = -s.W / 2 + (i + .5) * C, z = -s.D / 2 + (j + .5) * C; if (b[5] ? hyp(x - (b[0] + b[2]) / 2, z - (b[1] + b[3]) / 2) < b[5] + r : hyp(x - clamp(x, b[0], b[2]), z - clamp(z, b[1], b[3])) < r) g[j * s.nw + i] = 1; } } return g; },
  /* the same floor for somebody a yard across: the gaps he would stick in are not there */
  wide(s) { if (!s.gw) { const C = this.CELL, g = s.gw = s.g.slice(); for (let j = 0; j < s.nh; j++) for (let i = 0; i < s.nw; i++) if (!g[j * s.nw + i] && this.blocked(s, -s.W / 2 + (i + .5) * C, -s.D / 2 + (j + .5) * C, .43)) g[j * s.nw + i] = 1; } if (!s.dl) return s.gw; return s.dw || (s.dw = this.stamp(s, s.gw, s.dl, .43)); },
  clear(s, x0, z0, x1, z1, big) { const d = hyp(x1 - x0, z1 - z0), n = Math.ceil(d / .18), g = big ? this.wide(s) : s.dy || s.g; for (let i = 1; i < n; i++) { const t = i / n, [a, b] = this.cell(s, lerp(x0, x1, t), lerp(z0, z1, t)); if (g[b * s.nw + a]) return false; } return true; },
  /* can a shot at chest height pass? low furniture does not stop it */
  sight(s, x0, z0, x1, z1) {
    if (s.leaf && (z0 < s.leaf) !== (z1 < s.leaf)) return false;
    const d = hyp(x1 - x0, z1 - z0), n = Math.ceil(d / .15); let x = 0, z = 0; const in_ = b => b[4] > 1.35 && !(x1 > b[0] && x1 < b[2] && z1 > b[1] && z1 < b[3]) && x > b[0] && x < b[2] && z > b[1] && z < b[3] && !(b[5] && hyp(x - (b[0] + b[2]) / 2, z - (b[1] + b[3]) / 2) > b[5]); for (let i = 1; i < n; i++) { const t = i / n; x = lerp(x0, x1, t); z = lerp(z0, z1, t); if (s.round && hyp(x - s.round[0], z - s.round[1]) < s.round[2] - .1) return false; if (s.solids.some(in_) || s.dl && s.dl.some(in_)) return false; } return true;
  },
  /* breadth-first path; returns world points. Where the place itself cannot be stood on, it leads to the nearest spot that can be walked to, and not into the gap behind the desk */
  path(s, x0, z0, x1, z1, av, big) {
    const w = s.nw, h = s.nh, C = this.CELL, g0 = big ? this.wide(s) : s.dy || s.g, g = av ? g0.slice() : g0; if (av) for (const o of av) { const r = Math.min(o.r, hyp(o.x - x0, o.z - z0) - .2, hyp(o.x - x1, o.z - z1) - .1); if (r <= .1) continue; const [ci, cj] = this.cell(s, o.x, o.z), n = Math.ceil(r / C); for (let j = Math.max(0, cj - n); j <= Math.min(h - 1, cj + n); j++) for (let i = Math.max(0, ci - n); i <= Math.min(w - 1, ci + n); i++) if (hyp(-s.W / 2 + (i + .5) * C - o.x, -s.D / 2 + (j + .5) * C - o.z) < r) g[j * w + i] = 1; } const [ax, az] = this.cell(s, x0, z0), [bx, bz] = this.cell(s, x1, z1);
    /* whoever is squeezed in beside something has to come out the way the gap goes, and not through what is next to them */
    const tight = g[az * w + ax] ? (X, Z) => { if (Math.max(Math.abs(X - ax), Math.abs(Z - az)) > 7) return false; const x = -s.W / 2 + (X + .5) * C, z = -s.D / 2 + (Z + .5) * C; return !this.blocked(s, x, z, .11) && !(s.dl && s.dl.some(b => hyp(x - clamp(x, b[0], b[2]), z - clamp(z, b[1], b[3])) < .11)); } : null; const st = az * w + ax, up = s.R.ht && g[bz * w + bx] ? this.near(s, x1, z1, g) : -1 /* whoever leans on the rail is up there, and not on the floor underneath */, aim = up >= 0 ? up : bz * w + bx, prev = new Int32Array(w * h).fill(-1), q = [st], hh = s.R.ht && g[st] ? c => c === st ? this.ht(s, x0, z0) : this.ht(s, -s.W / 2 + (c % w + .5) * C, -s.D / 2 + ((c / w | 0) + .5) * C) : null /* not up over the edge of whatever they are at the bottom of */, tx = (x1 + s.W / 2) / C - .5, tz = (z1 + s.D / 2) / C - .5; let en = st, bd = 1e9; prev[st] = st;
    for (let i = 0; i < q.length; i++) { const c = q[i], x = c % w, z = c / w | 0, d = (x - tx) ** 2 + (z - tz) ** 2; if (c === aim) { en = c; bd = 0; break; } if (d < bd - 1e-6) { bd = d; en = c; } for (const [dx, dz] of _dirs) { const X = x + dx, Z = z + dz; if (X < 0 || Z < 0 || X >= w || Z >= h) continue; const n = Z * w + X; if (prev[n] >= 0 || g[n] && !(tight && !(dx && dz) && tight(X, Z)) || hh && (g[n] || g[c]) && Math.abs(hh(n) - hh(c)) > .4) continue; if (dx && dz && (g[z * w + X] || g[Z * w + x])) continue; prev[n] = c; q.push(n); } }
    if ((av || big) && bd * C * C > (big ? 1.7 : 1)) return null; const at = c => [-s.W / 2 + (c % w + .5) * C, -s.D / 2 + ((c / w | 0) + .5) * C], out = []; let c = en === aim ? prev[en] : en; while (c !== st) { out.push(at(c)); c = prev[c]; } out.push(at(st)); out.reverse(); out.push([x1, z1]); return out;
  }
};
/* a steel door that comes down across the middle of a room (s.leaf is where it stands): nothing passes it, not a hand, a shot or a blow */
Stage.apart = (a, b) => { const L = a.room === b.room && Stage.get(a.room).leaf; return !!L && (a.z < L) !== (b.z < L); };
/* how deep in a blind corner each bit of floor lies: metres of narrow way back to where there is room for two to pass. Of no interest until something a yard across is coming after you */
Stage.blind = function (s) {
  const g = s.dy || s.g; if (s.bl && s.blG === g && s.blB === s.bar) return s.bl; const W = this.wide(s), w = s.nw, h = s.nh, n = w * h, id = new Int32Array(n).fill(-1), size = [], D = new Float32Array(n).fill(9), q = [];
  const run = (L, ok, put) => { for (let i = 0; i < L.length; i++) { const c = L[i], x = c % w, z = c / w | 0; for (const [dx, dz] of _dirs) { const X = x + dx, Z = z + dz, m = Z * w + X; if (X < 0 || Z < 0 || X >= w || Z >= h || g[m] || !ok(m, c) || dx && dz && (g[z * w + X] || g[Z * w + x])) continue; put(m, c, dx && dz ? 1.41 : 1); L.push(m); } } return L.length; };
  for (let c = 0; c < n; c++) if (!W[c] && !g[c] && id[c] < 0) { const k = size.length; id[c] = k; size.push(run([c], m => !W[m] && id[m] < 0, m => id[m] = k)); }
  const most = Math.max(1, ...size); for (let c = 0; c < n; c++) if (id[c] >= 0 && size[id[c]] > most * .12) { D[c] = 0; q.push(c); } run(q, m => D[m] === 9, (m, c, l) => D[m] = D[c] + l * this.CELL);
  /* but a narrow way with another way out at the far end is no trap */
  const seen = new Uint8Array(n); for (let c0 = 0; c0 < n; c0++) { if (seen[c0] || g[c0] || D[c0] < .5 || D[c0] === 9) continue; const L = [c0], M = []; seen[c0] = 1; for (let i = 0; i < L.length; i++) { const x = L[i] % w, z = L[i] / w | 0; for (const [dx, dz] of _dirs) { if (dx && dz) continue; const X = x + dx, Z = z + dz, m = Z * w + X; if (X < 0 || Z < 0 || X >= w || Z >= h || g[m]) continue; if (D[m] < .5) M.push([X, Z]); else if (!seen[m]) { seen[m] = 1; L.push(m); } } } if (M.some(a => hyp(a[0] - M[0][0], a[1] - M[0][1]) * this.CELL > 1.6)) for (const c of L) D[c] = 0; }
  s.bl = D; s.blG = g; s.blB = s.bar; return D;
};
/* the nearest bit of floor that can be stood on, on the same level if there is one: for whoever is pressed up against something */
Stage.near = function (s, x, z, g = s.dy || s.g) { const w = s.nw, h = s.nh, [ax, az] = this.cell(s, x, z), H = s.R.ht ? this.ht(s, x, z) : 0; for (const lim of s.R.ht ? [.45, 99] : [99]) for (let r = 0; r < 6; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const X = ax + i, Z = az + j; if (X < 0 || Z < 0 || X >= w || Z >= h || g[Z * w + X]) continue; if (lim < 9 && Math.abs(this.ht(s, -s.W / 2 + (X + .5) * this.CELL, -s.D / 2 + (Z + .5) * this.CELL) - H) > lim) continue; return Z * w + X; } return -1; };
/* walking distance from a point to everywhere else in the room, in metres; -1 where nobody can go */
Stage.flood = function (s, x, z) {
  const w = s.nw, h = s.nh, g = s.dy || s.g, D = new Float32Array(w * h).fill(-1), q = []; const c0 = this.near(s, x, z, g); if (c0 >= 0) { q.push(c0); D[c0] = 0; }
  for (let i = 0; i < q.length; i++) { const c = q[i], cx = c % w, cz = c / w | 0; for (const [dx, dz] of _dirs) { const X = cx + dx, Z = cz + dz; if (X < 0 || Z < 0 || X >= w || Z >= h) continue; const n = Z * w + X; if (g[n] || D[n] >= 0 || (dx && dz && (g[cz * w + X] || g[Z * w + cx]))) continue; D[n] = D[c] + (dx && dz ? 1.41 : 1) * this.CELL; q.push(n); } } return D;
};
const _dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const doorSide = (id, p) => { const [W, D] = ROOMS[id].size; return Math.abs(p[0]) >= W / 2 - .01 ? (p[0] < 0 ? 'W' : 'E') : (p[1] < 0 ? 'N' : 'S'); };
/* every room gets a list of its doors: where they stand and which way is in. k: what it is from this side of it. s0: how far out you stand to use it */
const DOORS = {}; for (const id in ROOMS) DOORS[id] = [];
for (const L of LINKS) for (const [e, f] of [['a', 'b'], ['b', 'a']]) { const p = L[e + 'p'], sd = L[e + 'n'] || doorSide(L[e], p), n = { N: [0, 1], S: [0, -1], W: [1, 0], E: [-1, 0] }[sd]; const k = endKind(L, e), s0 = k === 'hatch' ? 1.18 : .62; DOORS[L[e]].push({ L, k, s0, x: p[0], z: p[1], n, side: sd, w: L.w || 1.1, to: L[f], back: L[f + 'p'], ix: p[0] + n[0] * s0, iz: p[1] + n[1] * s0 }); }
const doorOf = (room, L) => DOORS[room].find(d => d.L === L);
const routeTo = (from, to, open) => { if (from === to) return null; const prev = { [from]: 1 }, q = [from]; while (q.length) { const c = q.shift(); for (const d of DOORS[c]) { if (prev[d.to] || !open(d.L)) continue; prev[d.to] = [c, d]; if (d.to === to) { let k = to; while (prev[k][0] !== from) k = prev[k][0]; return prev[k][1]; } q.push(d.to); } } return null; };

/* how a place has been kept: paint gone, damp, soot and hands, and how far frozen. A room may say otherwise */
const WEAR_ = { reel: [.45, .35, .5, 0], water: [.5, .7, .4, 0], dam: [.5, .55, .45, 0], lab: [.32, .3, .35, 0], estate: [.42, .42, .5, 0], police: [.4, .35, .4, 0], street: [.5, .6, .5, 0] };
/* compose the renderer's scene for a room. Whoever asks says where from */
function roomScene(id, time, flags) {
  const s = Stage.mesh(id), R = s.R, is = l => !(l.on && !flags[l.on]) && !(l.off && flags[l.off]), on = l => is(l) && !Dread.out(id, l.p ? l.p[0] : l.x, l.p ? l.p[2] : l.z, flags), am = Dread.amb(id, flags);
  const film = flags.film ? Film.light(time) : 1;
  const lights = R.lights.filter(on).map((l, i) => { let k = 1; if (l.film) k = film; else if (l.fl) { const n = Math.sin(time * 23 + i * 7) * Math.sin(time * 7.3 + i) * Math.sin(time * 1.7 + i * 3); k = n > .28 * (1.6 - l.fl) ? .25 : 1; } if (l.pulse) k *= .62 + .38 * Math.sin(time * 3.2 * l.pulse + i * 2) * Math.sin(time * 1.3 * l.pulse + i); k *= Dread.lit(id, l.x, l.z); return { x: l.x, y: l.y, z: l.z, r: l.r, h: l.h, c: l.c.map(v => v * k) }; });
  const still = R.lights.filter(on).map(l => ({ x: l.x, y: l.y, z: l.z, r: l.r, c: l.film ? l.c.map(v => v * .7) : l.c })), F = R.ht ? R.ht(0, 0) : 0;
  const K = R.key, kd = [K.t[0] - K.p[0], K.t[1] - K.p[1], K.t[2] - K.p[2]], kl = Math.hypot(...kd), lit = R.ambOn && flags[R.dark], amb = lit ? R.ambOn : R.amb, kk = (R.key.on === 'film' ? .82 * Film.shut(time) : 1) * Dread.lit(id, K.p[0], K.p[2]);
  const sc = { eye: [0, 1.6, R.size[1] / 2], target: [0, 1, 0], roll: 0, fov: .85, time, lights, spots: [{ on: on(K), p: K.p, d: kd.map(v => v / kl), c: K.c.map(v => v * kk), in: K.in, out: K.out, range: K.range, near: K.near || (kd[1] / kl < -.5 ? clamp(K.p[1] - 2.25, .15, 1.2) : .15) /* a lamp does not stand in its own light */ }, null, null], ambT: amb[0].map(v => v * am), ambB: amb[1].map(v => v * am), fog: R.fog.slice(), wet: R.wet || 0, refl: R.refl, reflY: R.reflY || 0, caustic: 0, out: R.out ? 1 : 0, walls: s.walls, items: [s.item, ...Object.values(s.walls), ...(s.back ? [s.back] : [])], trans: [], grade: R.grade, wear: R.wear || WEAR_[famOf(R)], still, rain: R.out ? 1 : 0, probe: R.probe || [0, F + Math.min(R.h * .5, 1.7), 0], glow: GLOW_[likeRoom(id)] || 1, box: [R.size[0] / 2, R.h / 2, R.size[1] / 2], pk: id + lights.length + on(K) + lit + (am < .5) };
  for (const l of R.live) if (is(l)) { if (l.mo) sc.items.push({ ...l.mo, live: 1, grow: l.lamp ? Dread.lit(id, ...l.lamp) : 1 }); if (l.mt) sc.trans.push(l.mt); }
  if (R.air) sc.air = R.air; if (s.cones) sc.trans.push(s.cones); if (s.glass) sc.trans.push(s.glass); return sc;
}
