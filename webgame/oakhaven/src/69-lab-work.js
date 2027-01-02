/* ---------- the night under the ice, up close ---------- */
/* --- number four. The sides hang from rails, and the rails have points, and there is one place where they come down. Nothing will go past anything else ---
   where they stand when you come in: the wrapped one first, then the rest. Every one of these was worked out backwards from the end */
const RAIL_ = [['a25789c', '8234567', '60238bc', 'c02359b', '623478c', 'c123589', '62578bc', 'c3478ab', '801267a', '812457b', 'a02356c', 'a023678'], ['c23578ab', '8123567b', '8123456a', '61237abc', 'c012468a', 'a125689b', 'c045789b', '601278ab', '601348bc', '80345679', 'a01347bc', 'a013469b'],
  ['8012347bc', '6023589ac', 'a023679bc', '80123456a', '6023458bc', 'a0134789c', '60134578c', 'a01234589', '8012367ac', 'c01234569', 'c0245679b', 'c124569ab'], ['c0124679b', 'c012345ab', 'a0123679b', '6012379ab', '60124589b', 'c013459ab', '6013457ab', '80124579b', '80234579b', 'a0123459b', '80123457b', 'a1234579b']];
const railAdj = YARD.p.map((_, i) => YARD.l.filter(l => l.includes(i)).map(([a, b]) => a === i ? b : a)), railAt = h => [YARD.p[h][0] + 2.8, -(YARD.p[h][1] + 1.0)], RAILV = 2.3;
/* wherever this one can be pulled to from here, and the way it goes */
const railWay = (s, j) => { const f = s[j], w = { [f]: [f] }, q = [f]; while (q.length) { const x = q.shift(); for (const y of railAdj[x]) if (!w[y] && !s.includes(y)) { w[y] = [...w[x], y]; q.push(y); } } return w; };
function railPath(s0) {
  const k0 = s0[0] << 14 | s0.slice(1).reduce((m, h) => m | 1 << h, 0), seen = new Map([[k0, null]]), Q = [k0];
  for (let i = 0; i < Q.length; i++) {
    const k = Q[i], t = k >> 14, m = k & 16383, all = m | 1 << t; if (t === 13) { const o = []; let c = k; while (seen.get(c)) { const q = seen.get(c); o.push([q[1], q[2]]); c = q[0]; } return o.reverse(); }
    const run = (h, f) => { let r = 1 << h; const q = [h]; while (q.length) for (const y of railAdj[q.pop()]) if (!(all >> y & 1) && !(r >> y & 1)) { r |= 1 << y; q.push(y); f(y); } }, put_ = (n, a, b) => { if (!seen.has(n)) { seen.set(n, [k, a, b]); Q.push(n); } };
    run(t, y => put_(y << 14 | m, t, y)); for (let h = 0; h < 14; h++) if (m >> h & 1) run(h, y => put_(t << 14 | (m & ~(1 << h) | 1 << y), h, y));
  } return [];
}
/* hung upright from a board that lies flat on its back, each turned a little its own way */
const HUNG_ = Array.from({ length: 9 }, (_, j) => M4.mul(M4.trs(0, 0, -.035, PI / 2, 0, 0), M4.trs(0, 0, 0, 0, [.5, 2.1, -.7, 1.2, 3.0, -1.6, .2, 2.5, -2.4][j], 0)));
BENCH.rail = {
  at: [-2.8, YARD.y, -1.0, 0, PI / 2], size: [4.9, 3.45], mid: [0, .02], f: 40, dmax: 5.5, eye: [.02, -.60], lit: 1.2, n: 'The rails in number four', h: 'Pull them along the rails, out of each other’s way, and bring the wrapped one down to the platform.',
  make(rg, hard) { const c = RAIL_[hard][Math.floor(rg() * 12)]; return { s: [...c].map(x => parseInt(x, 16)) }; },
  first: L => L.s.slice(),
  won: (L, s) => s[0] === 13,
  parts(L, s, F, V) {
    const o = [], mv = V.rl, me = this.as || 'rail', gone = F[this.fl || 'coker'], done = gone || s[0] === 13; for (let h = 0; h < 14; h++) { const [x, y] = railAt(h); o.push({ id: 'h' + h, k: done ? 0 : 'hole', p: [x, y, .05], hit: .42, fits: q => q[0] === 'm' && !!railWay(Bench.st(me), +q.slice(1))[h] }); }
    s.forEach((h, j) => {
      if (!j && gone) return; let [x, y] = railAt(h), a = 0, dx = 0, dy = 0; const t = mv && mv.j === j ? G.t - mv.t : 99, T = mv ? mv.l / RAILV : 0; if (t < T + 5) { const q = mv.p.map(railAt), n = q.length; if (t < T) { let d = t * RAILV; for (let i = 0; i < n - 1; i++) { dx = q[i + 1][0] - q[i][0]; dy = q[i + 1][1] - q[i][1]; const l = hyp(dx, dy); if (d <= l || i === n - 2) { x = q[i][0] + dx * Math.min(1, d / l); y = q[i][1] + dy * Math.min(1, d / l); dx /= l; dy /= l; break; } d -= l; } a = -.13 * Math.min(1, t * 5); } else { const e = t - T; dx = q[n - 1][0] - q[n - 2][0]; dy = q[n - 1][1] - q[n - 2][1]; const l = hyp(dx, dy); dx /= l; dy /= l; a = Math.exp(-e * 1.05) * (-.13 * Math.cos(e * 4.6) + .17 * Math.sin(e * 4.6)); } }
      o.push({ id: 'm' + j, k: done ? 0 : 'item', main: !j, in: 'h' + h, stay: 1, m: Wk.railhook(), p: [x, y, 0], r: [a * dy, -a * dx, 0], q: [0, .34], hit: .34, rate: 34, bright: .55, also: [[Wk.meat(j ? 1 + j % 3 : 0), HUNG_[j], 1]] });
    }); return o;
  },
  go(L, s, a, b, p) {
    const V = G.v, j = typeof a === 'string' && a[0] === 'm' ? +a.slice(1) : -1, h = typeof b === 'string' && b[0] === 'h' ? +b.slice(1) : -1; if (!(j >= 0 && j < s.length) || !(h >= 0 && h < 14) || h === s[j]) return 0; const w = railWay(s, j)[h]; if (!w) return 0;
    let l = 0; for (let i = 0; i < w.length - 1; i++) { const q = railAt(w[i]), r = railAt(w[i + 1]); l += hyp(q[0] - r[0], q[1] - r[1]); } s[j] = h; V.rl = { j, t: G.t, p: w, l }; sfx('pulley', p, .9); sfx('chain', p, .5); after(l / RAILV, 'sfx', 'clank', this.rm || 'l_four', YARD.p[h][0], YARD.p[h][1], .5); noiseAt(p, 5); return 1;
  },
  done(p) { after(G.v.rl.l / RAILV + .7, 'coker', p.i); },
  next(L, s) { if (G.v.rl && G.t - G.v.rl.t < G.v.rl.l / RAILV) return null; if (this.nk !== s.join() || !this.np || !this.np.length) this.np = railPath(s); const m = this.np.shift(); if (!m) return null; const j = s.indexOf(m[0]), t = s.slice(); t[j] = m[1]; this.nk = t.join(); return ['m' + j, 'h' + m[1]]; },
  /* with one in your hands, the places that it could go to */
  extra(sc, add, M, L, s, F, V, A) { const on_ = Bench.on === (this.as || 'rail'); if (on_) { add(Wk.railtop(), M); const c = (x, y, z, r, c) => { const p = M4.pt(M, x, y, z); return { x: p[0], y: p[1], z: p[2], r, h: 0, c }; }; sc.lights.unshift(c(.6, -1.9, .9, 7, [1.9, 2.1, 2.2]), c(-1.9, 1.0, .5, 5, [1.0, 1.15, 1.25])); } const h = on_ ? Bench.hand : null, w = h ? railWay(s, +h.slice(1)) : null, t = A.t_ = (A.t_ || 0) + .016; for (let i = 0; i < 14; i++) { const v = A['g' + i] = damp(A['g' + i] || 0, w && w[i] && i !== s[+h.slice(1)] ? 1 : 0, 9, .016); if (v > .03) { const [x, y] = railAt(i), on = Bench.sel === 'h' + i; add(Wk.stopring(), M4.mul(M, M4.trs(x, y, .15, 0, 0, 0, v * (on ? 1.25 : 1 + .05 * Math.sin(t * 5)))), { noShadow: 1, char: 1, tint: on ? [1.5, .95, .3, .9] : [.5, .3, .08, .9] }); } } }
};
/* --- the lock on the tunnel. There are lamps behind it, and three brass discs in front of the lamps, and a hole in the brass here and there. Where two discs lie over one another it wants a hole in both --- */
const DSC = .205, DSR = .150, DSN = 12, DSH = .0165, discX = i => (i - 1) * DSC, dmod = v => (v % DSN + DSN) % DSN;
/* where there is no disc there is nothing in the way of the light */
const discEyes = (L, s, F) => L.e.map((e, k) => [0, 1, 2].every(i => !L.T[i][k] || i === 2 && !F.disc3 || L.T[i][k][dmod(s[i])]));
BENCH.discs = {
  at: [1.5, 1.38, -3.395, 0, 0], size: [.98, .66], mid: [0, 0], eye: [.12, .05], f: 36, n: 'The lock on the tunnel', h: 'Turn the discs until the light comes through all of the rings.',
  say: F => !F.disc3 ? 'There is a third spindle, with nothing on it. Somebody has taken a disc away with them.' : null,
  make(rg, hard) {
    const u = (a, b) => a + rg() * (b - a), A = TAU / DSN; for (let tr = 0; tr < 900; tr++) {
      const pol = (i, a, r) => [discX(i) + Math.cos(a) * r, Math.sin(a) * r], up = rg() < .5 ? 1 : -1, e = [pol(0, PI + u(-.9, .9), u(.085, .122)), [-DSC / 2 + u(-.008, .008), up * u(.030, .074)], pol(1, up * -PI / 2 + u(-.3, .3), u(.092, .122)), [DSC / 2 + u(-.008, .008), -up * u(.020, .074)], pol(2, u(-.9, .9), u(.085, .122))]; if (hard > 1) e.push(pol(rg() < .5 ? 0 : 2, PI / 2 * (rg() < .5 ? 1 : -1) + u(-.3, .3), u(.06, .12)));
      if (e.some((p, i) => e.some((q, j) => j > i && hyp(p[0] - q[0], p[1] - q[1]) < .046))) continue; const sol = [0, 1, 2].map(() => Math.floor(rg() * DSN)), H = [], T = []; let bad = 0;
      for (let i = 0; i < 3; i++) { const own = e.map((q, k) => [k, hyp(q[0] - discX(i), q[1]), Math.atan2(q[1], q[0] - discX(i))]).filter(q => q[1] < DSR - .012), h = []; for (const [, r, a] of own) h.push([r, a + sol[i] * A]); const far = (r, a) => h.every(q => hyp(q[0] * Math.cos(q[1]) - r * Math.cos(a), q[0] * Math.sin(q[1]) - r * Math.sin(a)) > .041); if (h.some((q, j) => h.some((w, l) => l > j && hyp(q[0] * Math.cos(q[1]) - w[0] * Math.cos(w[1]), q[0] * Math.sin(q[1]) - w[0] * Math.sin(w[1])) < .038))) { bad = 1; break; }
        /* and holes that are only there to let you think that you have it */
        for (const [, r, a] of own) for (let n = 0, c = 0; n < 14 && c < [1, 2, 2, 3][hard]; n++) { const b = a + (sol[i] + 1 + Math.floor(rg() * (DSN - 1))) * A; if (far(r, b)) { h.push([r, b]); c++; } }
        H.push(h); T.push(e.map((q, k) => { const o = own.find(w => w[0] === k); return o ? Array.from({ length: DSN }, (_, v) => h.some(w => hyp(w[0] * Math.cos(w[1] - v * A) - o[1] * Math.cos(o[2]), w[0] * Math.sin(w[1] - v * A) - o[1] * Math.sin(o[2])) < .005)) : null; })); } if (bad) continue;
      let n = 0; for (let v = 0; v < 1728 && n < 2; v++) { const s = [v % 12, (v / 12 | 0) % 12, v / 144 | 0]; if (e.every((_, k) => [0, 1, 2].every(i => !T[i][k] || T[i][k][s[i]]))) n++; } if (n !== 1) continue;
      for (let q = 0; q < 60; q++) { const s0 = sol.map(v => dmod(v + 2 + Math.floor(rg() * 9))), L = { e, H, T, sol, s0, key: hash_(JSON.stringify(H)) }; if (discEyes(L, s0, { disc3: 1 }).filter(Boolean).length <= (hard > 1 ? 0 : 1)) return L; }
    } throw new Error('discs');
  },
  first: L => L.s0.slice(),
  won: (L, s) => !!G.flags.disc3 && discEyes(L, s, G.flags).every(Boolean),
  parts(L, s, F) { return [0, 2, 1].filter(i => i < 2 || F.disc3).map(i => ({ id: 'd' + i, k: F.discs ? 0 : 'turn', main: !i, hit: DSR * (i === 1 ? .9 : 1), st: TAU / DSN, v: s[i], m: Wk.gdisc(L.key, i, L.H[i]), p: [discX(i), 0, i === 1 ? .030 : .016], r: [0, 0, -s[i] * TAU / DSN], rate: 15, bright: .42 })); },
  go(L, s, a, b, p) { const i = typeof a === 'string' && a[0] === 'd' ? +a.slice(1) : -1; if (!(i >= 0 && i < 3) || i === 2 && !G.flags.disc3 || typeof b !== 'number' || !b) return 0; const n = discEyes(L, s, G.flags).filter(Boolean).length; s[i] += clamp(b, -6, 6); sfx('tick', p, .9); if (discEyes(L, s, G.flags).filter(Boolean).length > n) sfx('switch', p, .7); return 1; },
  done(p) { sfx('clank', p, 1.3); after(.9, 'discsOut', p.i); },
  next(L, s) { for (let i = 0; i < 3; i++) { const d = dmod(L.sol[i] - s[i]); if (d) return ['d' + i, d > 6 ? Math.max(d - 12, -2) : Math.min(d, 2)]; } return null; },
  extra(sc, add, M, L, s, F, V, A) {
    add(Wk.gplate(), M); add(Wk.grings(L.key, L.e), M); const on = discEyes(L, s, F); let n = 0; L.e.forEach((e, k) => { const v = A['e' + k] = damp(A['e' + k] || 0, on[k] ? 1 : 0, 11, .016); n += v; if (v > .02) { const m = M4.mul(M, M4.trs(e[0], e[1], .0375, 0, 0, 0, 1)); add(Wk.geye(), m, { noShadow: 1, char: 1, tint: [2.6 * v, 1.9 * v, 1.0 * v, v] }); } });
    if (n > .05) { const p = M4.pt(M, 0, 0, .34); sc.lights.unshift({ x: p[0], y: p[1], z: p[2], r: 2.6, h: 0, c: [.30 * n, .22 * n, .12 * n] }); }
  }
};
/* --- the blast door has no handle. It has an eye, and the eye wants to be looked at. Some of the glasses on the table have been knocked round, one has gone, and so has the lamp --- */
const LGX = .150, LGC = 6, LGR = 4, lgP = (c, r) => [(c - 2.5) * LGX, (1.5 - r) * LGX + .02], lgO = v => ((-v) % 4 + 4) % 4;
/* where the light goes: [c, r] of every place it turns, and whether it ends up in the eye */
function ray_(L, s, F) {
  const o = [[-.72, L.r0]], M_ = new Map(L.m.map((m, i) => [m[0] * 8 + m[1], i])); let c = -1, r = L.r0, dx = 1, dy = 0; if (!F.blamp) return { p: [], hit: 0 };
  for (let n = 0; n < 60; n++) { c += dx; r += dy; if (r < 0 || r >= LGR || c < 0 || c >= LGC) { if (c >= LGC && r === L.r1) { o.push([5.72, r]); return { p: o, hit: 1 }; } o.push([c < 0 ? -.95 : c >= LGC ? 5.95 : c, r < 0 ? -.75 : r >= LGR ? 3.75 : r]); return { p: o, hit: 0 }; } const i = M_.get(c * 8 + r); if (i === undefined || i === 0 && !F.bmir) continue; const q = lgO(s[i]); if (q === 0) { if (dx) continue; o.push([c, r]); return { p: o, hit: 0 }; } if (q === 2) { if (dy) continue; o.push([c, r]); return { p: o, hit: 0 }; } o.push([c, r]); if (q === 1) [dx, dy] = [-dy, -dx]; else [dx, dy] = [dy, dx]; }
  return { p: o, hit: 0 };
}
BENCH.light = {
  at: [2.37, .935, -11.72, -PI / 2, PI / 2], size: [1.20, .68], mid: [0, .02], eye: [.0, -.66], f: 38, lit: 1.9, n: 'The table by the blast door', h: 'Turn the mirrors until the light goes all the way round and into the eye.',
  say: F => !F.blamp && !F.bmir ? 'The lamp house is empty, and one of the stands has no glass in it.' : !F.blamp ? 'The lamp house is empty. It wants a lamp with a big flat filament, the sort you find in a projector.' : !F.bmir ? 'One of the stands has no glass in it, and the light goes straight by.' : null,
  make(rg, hard) {
    const J = n => Math.floor(rg() * n), T = [1, 2, 2, 3][hard]; for (let tr = 0; tr < 500; tr++) {
      const cs = shuf_([0, 1, 2, 3, 4, 5], rg).slice(0, T).sort((a, b) => a - b), rs = [J(4)]; for (let i = 0; i < T; i++) { let r; do { r = J(4); } while (r === rs[i]); rs.push(r); } const m = [], on = new Set(), K = (c, r) => c * 8 + r; let c0 = 0; for (let i = 0; i < T; i++) { for (let c = c0; c <= cs[i]; c++) on.add(K(c, rs[i])); for (let r = Math.min(rs[i], rs[i + 1]); r <= Math.max(rs[i], rs[i + 1]); r++) on.add(K(cs[i], r)); m.push([cs[i], rs[i]], [cs[i], rs[i + 1]]); c0 = cs[i]; } for (let c = c0; c < 6; c++) on.add(K(c, rs[T]));
      const q = shuf_(m, rg), used = new Set(m.map(w => K(...w))), want = [4, 6, 7, 8][hard]; for (let n = 0; n < 60 && q.length < want; n++) { const c = J(6), r = J(4), k = K(c, r); if (used.has(k) || !hard && on.has(k)) continue; used.add(k); q.push([c, r]); } const L = { m: q, r0: rs[0], r1: rs[T] }, F = { blamp: 1, bmir: 1 }, sol = []; for (let v = 0; v < 1 << 2 * q.length && sol.length < 400; v++) { const s = q.map((_, i) => v >> 2 * i & 3); if (ray_(L, s, F).hit) sol.push(s); } if (!sol.length || sol.length >= 400) continue;
      const turns = s => sol.reduce((b, t) => Math.min(b, t.reduce((n, v, i) => { const d = Math.abs(v - s[i]); return n + Math.min(d, 4 - d); }, 0)), 99); for (let n = 0; n < 80; n++) { const s = q.map(() => J(4)), t = turns(s); if (t >= [2, 4, 5, 6][hard] && t <= [4, 7, 8, 11][hard]) return { ...L, s0: s, sol }; }
    } throw new Error('light');
  },
  first: L => L.s0.slice(),
  won: (L, s) => !!(G.flags.bmir && ray_(L, s, G.flags).hit),
  parts(L, s, F) { return L.m.map(([c, r], i) => { const [x, y] = lgP(c, r); return { id: 'm' + i, k: F.light || !i && !F.bmir ? 0 : 'turn', main: !i, hit: .058, st: PI / 4, v: s[i], m: Wk.omir(i || F.bmir ? i ? 1 : 2 : 0), p: [x, y, 0], r: [0, 0, -s[i] * PI / 4], sc: 1.3, rate: 13, bright: .75 }; }); },
  go(L, s, a, b, p) { const i = typeof a === 'string' && a[0] === 'm' ? +a.slice(1) : -1; if (!(i >= 0 && i < s.length) || typeof b !== 'number' || !b || !i && !G.flags.bmir) return 0; s[i] += clamp(b, -4, 4); sfx('tick', p, .8); return 1; },
  done(p) { sfx('scan', p, 1.2); after(1.1, 'blastOpen', p.i); },
  /* the nearest way of doing it from here */
  next(L, s) { const k_ = (t, i) => ((t[i] - s[i]) % 4 + 4) % 4, far = t => t.reduce((n, _, i) => n + Math.min(k_(t, i), 4 - k_(t, i)), 0), b = L.sol.reduce((b, t) => !b || far(t) < far(b) ? t : b, null), i = s.findIndex((_, i) => k_(b, i)); if (i < 0) return null; const k = k_(b, i); return ['m' + i, k === 3 ? -1 : k]; },
  extra(sc, add, M, L, s, F, V, A) {
    const R = ray_(L, s, F), P3 = ([c, r]) => [...lgP(c, r), .070]; add(Wk.otable(), M); add(Wk.ohouse(F.blamp ? 1 : 0), M4.mul(M, M4.trs(-.52, lgP(0, L.r0)[1], 0))); add(Wk.ocell(R.hit ? 1 : 0), M4.mul(M, M4.trs(.52, lgP(0, L.r1)[1], 0))); if (!R.p.length) return; const P_ = R.p.map(P3), f = .92 + .08 * Math.sin((A.t_ = (A.t_ || 0) + .05) * 7); cord_(add, M, P_, .0032, Wk.ray(), { noShadow: 1, noRefl: 1 });
    { const p = M4.pt(M, ...P_[0].map((v, i) => i === 2 ? .16 : v)), e = M4.pt(M, ...P_[P_.length - 1].map((v, i) => i === 2 ? .12 : v)); sc.lights.unshift({ x: p[0], y: p[1], z: p[2], r: 2.2, h: 0, c: [.75 * f, .62 * f, .40 * f] }, { x: e[0], y: e[1], z: e[2], r: 1.5, h: 0, c: R.hit ? [.15, .75, .28] : [.5 * f, .42 * f, .26 * f] }); }
  }
};
/* --- the cold. Three tall glasses, three sizes, and a cock between each of them and the next. A cock lets it run until the one is empty, or the other is full --- */
const LVU = .074, LVX = i => (i - 1) * .42, LVB = -.30, LVK = [[0, 1], [1, 0], [1, 2], [2, 1], [0, 2], [2, 0]];
const pourTo = (L, s, k) => { const [f, t] = LVK[k], n = Math.min(s[f], L.c[t] - s[t]); if (!n) return null; const o = s.slice(); o[f] -= n; o[t] += n; return o; };
const pourWay = (L, s0, T) => { const seen = new Map([[s0.join(), null]]), Q = [s0]; for (let i = 0; i < Q.length; i++) { const s = Q[i]; if (T && s.join() === T.join()) { const o = []; let k = s.join(); while (seen.get(k)) { o.push(seen.get(k)[1]); k = seen.get(k)[0]; } return o.reverse(); } for (let k = 0; k < 6; k++) { const t = pourTo(L, s, k); if (t && !seen.has(t.join())) { seen.set(t.join(), [s.join(), k]); Q.push(t); } } } return T ? null : Q; };
BENCH.levels = {
  at: [-4.0, 1.42, -4.225, 0, 0], size: [1.30, 1.08], mid: [0, -.06], eye: [.10, .04], f: 38, n: 'The three glasses', h: 'Let it run from glass to glass, until every one of them stands at its red mark.',
  make(rg, hard) {
    const C = [[8, 5, 3], [7, 5, 3], [8, 6, 5], [7, 4, 3], [8, 7, 3], [8, 5, 4]]; for (let tr = 0; tr < 4000; tr++) { const c = shuf_(C[Math.floor(rg() * C.length)], rg), L = { c }, s = c.map(v => Math.floor(rg() * (v + 1))); if (s.reduce((a, b) => a + b) < 5 || s.reduce((a, b) => a + b) > c.reduce((a, b) => a + b) - 4) continue; const all = pourWay(L, s, null).slice(1), T = all[Math.floor(rg() * all.length)]; if (!T) continue; const w = pourWay(L, s, T).length, m = tr > 2000 ? 1 : 0; if (w < [3, 4, 5, 6][hard] - m || w > [4, 5, 7, 9][hard] || T.filter((v, i) => v && v < c[i]).length < 1) continue; /* and however it has been left, it can still be done from there */ if (all.every(q => pourWay(L, q, T))) return { c, s0: s, T }; } throw new Error('levels');
  },
  first: L => L.s0.slice(),
  won: (L, s) => s.every((v, i) => v === L.T[i]),
  parts(L, s, F, V) { const t = V.lvp ? G.t - V.lvp[1] : 99; return LVK.map(([f, g], k) => { const y = k > 3 ? -.555 : -.425, c = (LVX(f) + LVX(g)) / 2, r = LVX(g) > LVX(f) ? 1 : -1, on = V.lvp && V.lvp[0] === k && t < 1.1; return { id: 'c' + k, k: F[this.fl || 'cold'] ? 0 : 'push', main: !k, hit: .050, m: Wk.larrow(r), p: [c + r * .068, y, .050 - (on ? .008 : 0)], sc: 1.22, rate: 22, bright: .8, o: on ? { char: 1, tint: [.35, .22, .05, .9] } : undefined }; }); },
  go(L, s, a, b, p) { const k = typeof a === 'string' && a[0] === 'c' ? +a.slice(1) : -1; if (!(k >= 0 && k < 6)) return 0; const t = pourTo(L, s, k); if (!t) return 0; for (let i = 0; i < 3; i++) s[i] = t[i]; G.v.lvp = [k, G.t]; sfx('valve', p, .6); sfx('drain', p, .35); return 1; },
  done(p) { after(1.4, 'coldOn', p.i); },
  next(L, s) { const w = pourWay(L, s, L.T); return w && w.length ? ['c' + w[0], 1] : null; },
  extra(sc, add, M, L, s, F, V, A) {
    add(this.bm ? this.bm(L.c) : Wk.lboard(L.c), M); for (let i = 0; i < 3; i++) { const v = A['l' + i] = damp(A['l' + i] ?? s[i], s[i], 2.6, .016), h = v * LVU, x = LVX(i); if (h > .002) add(this.fm ? this.fm() : Wk.lfill(), M4.mul(M, new Float32Array([1, 0, 0, 0, 0, h, 0, 0, 0, 0, 1, 0, x, LVB, .062, 1]))); add(Wk.lmark(s[i] === L.T[i] ? 1 : 0), M4.mul(M, M4.trs(x, LVB + L.T[i] * LVU, .062))); sc.trans.push({ mesh: Wk.ltube(L.c[i]), m: M4.mul(M, M4.trs(x, LVB, .062)) }); }
  }
};
/* --- the spinner. It will not run unless it hangs level, and the only things to hand are a few glass tubes, some fuller than others --- */
const RTR = .172, rotA = h => PI / 2 - (h - 1) * PI / 3, rotU = (L, s) => s.reduce((u, h, j) => h ? [u[0] + L.w[j] * Math.cos(rotA(h)), u[1] + L.w[j] * Math.sin(rotA(h))] : u, [0, 0]), rotT = (L, s) => { const u = rotU(L, s), m = hyp(...u); return m < .01 ? [0, 0] : [u[0] / m * .13 * Math.tanh(m / 2.6), u[1] / m * .13 * Math.tanh(m / 2.6)]; }, tubeR = w => .0165 + w * .0048;
const rotAll = w => { const o = [], s = w.map(() => 0), go = j => { if (j === w.length) { if (hyp(...rotU({ w }, s)) < .01) o.push(s.slice()); return; } for (let h = 1; h < 7; h++) if (!s.includes(h)) { s[j] = h; go(j + 1); s[j] = 0; } }; go(0); return o; };
BENCH.rotor = {
  at: [-5.25, .84, .1, PI / 2, PI / 2], size: [.90, .74], mid: [0, -.11], eye: [.0, -.62], f: 38, lit: 1.3, n: 'The spinner', h: 'Set the tubes into the wheel so that it hangs level. All of them.',
  say: (F, V) => F.clear ? null : V.spin ? 'It is running. Stand still.' : null,
  make(rg, hard) { const C = [[[2, 2, 1, 1], [3, 3, 1, 1], [2, 2, 2, 1, 1]], [[3, 2, 1, 1], [3, 1, 2, 2], [4, 3, 1, 1]], [[3, 2, 2, 1, 1], [4, 3, 1, 1], [4, 2, 2, 2]], [[3, 2, 2, 1, 1], [4, 3, 2, 1, 1], [3, 3, 2, 1, 1]]][hard]; for (let i = 0; i < 40; i++) { const w = shuf_(C[Math.floor(rg() * C.length)], rg), A = rotAll(w); if (A.length) return { w, sol: A[Math.floor(rg() * A.length)], slot: shuf_(w.map((_, i) => i), rg) }; } throw new Error('rotor'); },
  first: L => L.w.map(() => 0),
  won: (L, s) => s.every(h => h) && hyp(...rotU(L, s)) < .01,
  parts(L, s, F, V) {
    const t = rotT(L, s), A = Bench.A[this.as || 'rotor'], r = A && A.rot ? A.rot.r : [-t[1], t[0], 0], w = this.won(L, s), sp = V.spin ? (G.t - V.spin) : 0, an = V.spin && !F.clear ? -Math.min(sp * sp * 1.5, sp * 9) : 0, o = [{ id: 'rot', m: Wk.rotor(), p: [0, 0, 0], r: [-t[1], t[0], an], rate: V.spin ? 60 : 4.5 }], up = (x, y) => -(r[1] * x - r[0] * y), N = L.w.length, rs = j => [(L.slot[j] - (N - 1) / 2) * .112, -.465];
    for (let h = 1; h < 7; h++) { const a = rotA(h), x = Math.cos(a) * RTR, y = Math.sin(a) * RTR; o.push({ id: 'h' + h, k: w ? 0 : 'hole', p: [x, y, up(x, y) + .03], hit: .062, fits: q => q[0] === 't' }); } L.w.forEach((v, j) => { const [x, y] = rs(j); o.push({ id: 's' + j, k: w ? 0 : 'hole', p: [x, y, .02], hit: .058, fits: q => q === 't' + j }); });
    L.w.forEach((v, j) => { const h = s[j], a = rotA(h) + an, x = Math.cos(a) * RTR, y = Math.sin(a) * RTR, p = h ? [x, y, up(x, y) - .035] : [...rs(j), -.045]; o.push({ id: 't' + j, k: w ? 0 : 'item', main: !j, in: h ? 'h' + h : 's' + j, m: Wk.vial(v, j ? 0 : 1), p, r: h ? [r[0], r[1], 0] : [0, 0, 0], q: [0, .035], hit: .046, rate: V.spin ? 60 : 15, bright: .8 }); }); return o;
  },
  go(L, s, a, b, p) { if (typeof a !== 'string' || a[0] !== 't' || typeof b !== 'string' || G.v.spin) return 0; const j = +a.slice(1), h = b[0] === 'h' ? +b.slice(1) : b === 's' + j ? 0 : -1; if (!(j >= 0 && j < L.w.length) || h < 0 || h > 6 || h === s[j]) return 0; if (h) { const k = s.indexOf(h); if (k >= 0) s[k] = s[j]; } s[j] = h; sfx('glass', p, .22); sfx('tick', p, .6); return 1; },
  done(p) { after(.7, 'spinUp', p.i); },
  next(L, s) { const T = L.sol, j = L.w.findIndex((w, j) => s[j] !== T[j]); if (j < 0) return null; const k = s.indexOf(T[j]); return k >= 0 && k !== j ? ['t' + k, 's' + k] : ['t' + j, 'h' + T[j]]; },
  extra(sc, add, M, L) { add(Wk.vrack(L.w.length), M); }
};
/* ---------- and what they are made of ---------- */
const PLT_ = S(0x2c3a34, P.metal, .46, { m: .3 }), BRS_ = S(0xa8813a, P.metal, .30, { m: .85 }), ring_ = (b, x, y, z, R, t, st, n = 30) => b.pipe(Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(i * TAU / n) * R, y + Math.sin(i * TAU / n) * R, z]), t, st, 7);
Object.assign(Wk, {
  meat: k => mesh('w_meat' + k, () => { const b = new MB(); beef_(b, [1, 1, -1, 1.5][k], k ? 0 : 1); return b; }),
  /* two wheels on the rail, a strap, and a swivel */
  railhook: () => mesh('w_rhook', () => { const b = new MB(), st = S(0x6c716e, P.metal, .36, { m: .8 }); for (const s of [-1, 1]) { b.box(s * .021, 0, -.03, .006, .036, .14, st, .002); } b.rod([-.026, 0, .088], [.026, 0, .088], .034, .034, st, 22); b.rod([-.030, 0, .088], [.030, 0, .088], .010, .010, mats.steel, 10); b.rod([0, 0, -.05], [0, 0, -.018], .020, .024, st, 16); b.rod([0, 0, -.085], [0, 0, -.05], .009, .012, mats.steel, 10); return b; }),
  railtop: () => mesh('w_railtop', () => { const b = new MB(), st = S(0xc4ccc8, P.smooth, .22, { m: .6, e: .10 }), ye = S(0xd8a428, P.smooth, .4, { e: .25 }); for (const [a, c] of YARD.l) { const p = railAt(a), q = railAt(c), h = Math.abs(p[0] - q[0]) > .1; b.box((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - (h ? .011 : Math.abs(p[1] - q[1]) / 2), .098, h ? Math.abs(p[0] - q[0]) : .022, h ? .022 : Math.abs(p[1] - q[1]), .004, st, 0); } YARD.p.forEach((_, i) => { const [x, y] = railAt(i); ring_(b, x, y, .106, i === 13 ? .15 : .085, i === 13 ? .016 : .007, i === 13 ? ye : st, 30); }); return b; }),
  stopring: () => mesh('w_stop', () => { const b = new MB(); ring_(b, 0, 0, 0, .17, .016, S(0xffc060, P.smooth, .6, { e: .5 }), 34); return b; }),
  /* the lock on the tunnel */
  gplate: () => mesh('w_gplate', () => {
    const b = new MB(), pts = []; for (const [x, y, a0] of [[.40, .20, 0], [-.40, .20, PI / 2], [-.40, -.20, PI], [.40, -.20, PI * 1.5]]) for (let i = 0; i < 7; i++) { const a = a0 + i * PI / 12; pts.push([x + Math.cos(a) * .05, y + Math.sin(a) * .05]); } plate_(b, pts, 0, -.075, 0, PLT_, .006); b.box(0, -.212, .001, .80, .012, .006, BRS_, .002); b.box(0, .200, .001, .80, .012, .006, BRS_, .002);
    for (const s of [-1, 1]) for (const t of [-1, 1]) { b.rod([s * .415, t * .215, 0], [s * .415, t * .215, .010], .013, .011, mats.steel, 6); } for (let i = 0; i < 3; i++) { const x = discX(i); b.rod([x, 0, 0], [x, 0, .044], .011, .011, mats.steel, 16); ring_(b, x, 0, .002, DSR + .006, .0035, S(0x14181a, P.smooth, .5), 60); b.rod([x, 0, .001], [x, 0, .003], DSR + .003, DSR + .003, S(0x0e1110, P.smooth, .7), 48); }
    /* three bolts as thick as a wrist go off to the left, into the door */ for (const y of [-.10, 0, .10]) { b.rod([-.45, y, -.03], [-.66, y, -.03], .026, .026, mats.steel, 18); b.box(-.47, y - .034, -.03, .05, .068, .07, PLT_, .008); } b.pipe([[.30, .25, -.03], [.30, .42, -.03], [.38, .52, -.03], [.38, 1.24, -.03]], .016, mats.dark, 9); return b;
  }),
  gdisc: (key, i, H) => mesh(`w_gd${key}_${i}`, () => {
    const b = new MB(), st = S([0xb58a3e, 0xa47e38, 0xb08238][i], P.smooth, [.30, .36, .32][i], { m: .9 }), n = 120, pts = []; for (let j = 0; j < n; j++) { const a = j * TAU / n, r = DSR - (j % 2 ? .0022 : 0); pts.push([Math.cos(a) * r, Math.sin(a) * r]); } plate_(b, pts, 0, 0, .0070, st, .0014); ring_(b, 0, 0, .0070, DSR - .010, .0011, S(0x3a2c14, P.smooth, .5), 60); ring_(b, 0, 0, .0070, .040, .0011, S(0x3a2c14, P.smooth, .5), 40); b.rod([0, 0, .006], [0, 0, .0125], .030, .026, st, 32); b.rod([0, 0, .0120], [0, 0, .0160], .012, .011, mats.steel, 6);
    for (let j = 0; j < 24; j++) { const a = j * TAU / 24, r = DSR - .006; b.at(Math.cos(a) * r, Math.sin(a) * r, .0071, 0, m => m.box(0, -.002, 0, .0012, j % 2 ? .003 : .005, .0005, S(0x2a1e0c, P.smooth, .6), 0), 0, a - PI / 2); }
    for (const [r, a] of H) { const x = Math.cos(a) * r, y = Math.sin(a) * r; b.rod([x, y, .0068], [x, y, .0073], DSH, DSH, S(0x050505, P.plain, 1), 26); ring_(b, x, y, .0072, DSH + .0008, .0016, S(0xd8b060, P.smooth, .22, { m: .9 }), 26); } return b;
  }),
  grings: (key, E) => mesh('w_gr' + key, () => { const b = new MB(), st = S(0x9aa09e, P.smooth, .26, { m: .85 }); for (const [x, y] of E) { const s = y >= 0 ? 1 : -1; ring_(b, x, y, .047, .0225, .0034, st, 30); b.rod([x, y + s * .0255, .047], [x, s * .222, .047], .0034, .0034, st, 8); b.rod([x, s * .222, .0], [x, s * .222, .050], .0052, .0052, st, 10); } return b; }),
  geye: () => mesh('w_geye', () => { const b = new MB(); b.rod([0, 0, 0], [0, 0, .0016], DSH - .0010, DSH - .0016, S(0xffe2a8, P.smooth, .5, { e: 2.2 }), 24); return b; }),
  /* the optical table */
  otable: () => mesh('w_otable', () => {
    const b = new MB(), st = S(0x3b4341, P.smooth, .46); b.box(0, -.40, -.05, 1.30, .80, .05, st, .010); const d = S(0x8a9290, P.smooth, .35, { m: .6 }); for (let c = 0; c < 6; c++) for (let r = 0; r < 4; r++) { const [x, y] = lgP(c, r); ring_(b, x, y, .0012, .012, .0016, d, 14); } for (let r = 0; r < 4; r++) b.box(0, lgP(0, r)[1] - .0006, 0, .92, .0012, .0007, S(0x3a403e, P.smooth, .6), 0); for (let c = 0; c < 6; c++) b.box(lgP(c, 0)[0], -.235, 0, .0012, .51, .0007, S(0x3a403e, P.smooth, .6), 0);
    for (const s of [-1, 1]) for (const t of [-1, 1]) b.rod([s * .58, t * .33, -.93], [s * .58, t * .33, -.05], .030, .030, LM.frame, 14); b.box(0, -.34, -.60, 1.16, .03, .05, LM.frame, .005); b.box(0, .31, -.60, 1.16, .03, .05, LM.frame, .005); return b;
  }),
  /* 0 a stand with nothing in it, 1 a mirror, 2 somebody's shaving mirror on a cork */
  omir: k => mesh('w_omir' + k, () => {
    const b = new MB(), g = S(0xc4cdd0, P.smooth, .04, { m: 1 }); b.rod([0, 0, 0], [0, 0, .012], .036, .034, BRS_, 34); for (let i = 0; i < 24; i++) { const a = i * TAU / 24; b.box(Math.cos(a) * .030, Math.sin(a) * .030 - .0007, .012, .0014, .0014, .0006, mats.black, 0); } b.rod([0, 0, .012], [0, 0, .026], .012, .010, BRS_, 16); for (const s of [-1, 1]) b.box(s * .045, -.005, .020, .006, .010, .070, BRS_, .0015); b.box(0, -.005, .018, .092, .010, .007, BRS_, .0015);
    if (k === 1) { b.box(0, -.0028, .027, .082, .0056, .066, g, .001); b.box(0, -.0035, .089, .084, .007, .004, BRS_, .001); } if (k === 2) { b.at(0, 0, .062, 0, m => { m.rod([0, -.0032, 0], [0, .0032, 0], .037, .037, g, 36); m.pipe(Array.from({ length: 31 }, (_, i) => [Math.cos(i * TAU / 30) * .038, 0, Math.sin(i * TAU / 30) * .038]), .0040, S(0xc8b48a, P.smooth, .3), 8); }); b.rod([0, 0, .018], [0, 0, .030], .014, .012, S(0x8a6238, P.cloth, .9), 12); } return b;
  }),
  ohouse: on => mesh('w_ohouse' + on, () => { const b = new MB(), st = S(0x23302c, P.metal, .40, { m: .35 }); b.box(-.05, -.055, 0, .16, .11, .125, st, .008); for (let i = 0; i < 5; i++) b.box(-.05, -.040 + i * .020 - .003, .125, .12, .006, .014, st, .002); b.rod([.030, 0, .062], [.085, 0, .062], .034, .030, BRS_, 26); b.rod([.083, 0, .062], [.0865, 0, .062], .024, .024, on ? LAMP(0xffe6b4, 11) : S(0x0c0d0d, P.smooth, .1), 24); b.pipe([[-.13, 0, .03], [-.17, .01, .02], [-.20, .06, -.02], [-.21, .10, -.10]], .006, mats.black, 7); if (!on) { b.box(-.05, .0562, .030, .09, .002, .07, S(0x0a0b0b, P.smooth, .8), 0); } return b; }),
  ocell: on => mesh('w_ocell' + on, () => { const b = new MB(), st = S(0x23302c, P.metal, .40, { m: .35 }); b.box(.055, -.055, 0, .13, .11, .125, st, .008); b.rod([-.050, 0, .062], [-.004, 0, .062], .030, .030, mats.black, 26); ring_(b.push(M4.trs(-.050, 0, .062, 0, PI / 2, 0)) || b, 0, 0, 0, .030, .004, BRS_, 26); b.pop(); b.ball(-.022, 0, .062, .022, on ? LAMP(0x9cffb0, 7) : S(0x3a1410, P.smooth, .05, { e: .25 }), 20, 14); b.ball(.055, 0, .130, .012, on ? LAMP(0x60ff88, 7) : LAMP(0xff3018, 2.2), 12, 8); b.pipe([[.12, 0, .03], [.17, .02, .0], [.20, .10, -.04], [.20, .30, -.06], [.20, .60, -.30]], .008, S(0x4a2018, P.smooth, .5), 8); return b; }),
  ray: () => mesh('w_ray', () => { const b = new MB(); b.loft([0, 1].map(y => ({ p: [0, y, 0], r: [1, 1], u: [1, 0, 0], v: [0, 0, 1], st: S(0xffe8bc, P.smooth, 1, { e: 5.5 }) })), 8, 0); return b; }),
  /* the three glasses */
  lboard: (c, wh) => mesh('w_lboard' + c.join() + (wh ? 'w' : ''), () => {
    const b = new MB(), pk = S(0x56605c, P.metal, .34, { m: .75 }), cu = S(0x9a5a34, P.metal, .34, { m: .85 }); b.box(0, -.64, -.05, 1.44, 1.24, .05, wh ? S(0xc4c6b8, P.smooth, .24) : S(0x26322f, P.metal, .5, { m: .25 }), .010); for (const s of [-1, 1]) for (const t of [-.60, .56]) b.rod([s * .68, t, 0], [s * .68, t, .012], .014, .012, mats.steel, 6);
    for (let i = 0; i < 3; i++) { const x = LVX(i), h = c[i] * LVU; for (const y of [LVB - .045, LVB + h + .005]) { b.at(x, y, .062, 0, m => { m.lathe(0, 0, [[.040, 0], [.064, .004], [.064, .034], [.050, .040]], pk, 30); for (let j = 0; j < 6; j++) { const a = j * TAU / 6; m.rod([Math.cos(a) * .054, .034, Math.sin(a) * .054], [Math.cos(a) * .054, .044, Math.sin(a) * .054], .007, .006, mats.steel, 6); } }); b.box(x, y + .004, .012, .07, .030, .05, pk, .004); } b.box(x, LVB + .01, -.001, .105, h - .01, .004, S(0xc8c4ae, P.smooth, .35), .002); for (let j = 0; j <= c[i]; j++) b.box(x + .040, LVB + j * LVU - .001, .003, .018, .002, .001, mats.black, 0); for (let j = 0; j < 3; j++) { const a = (j + .5) * TAU / 3; b.rod([x + Math.cos(a) * .060, LVB - .02, .062 + Math.sin(a) * .060], [x + Math.cos(a) * .060, LVB + h + .02, .062 + Math.sin(a) * .060], .0042, .0042, mats.steel, 7); } b.rod([x, LVB - .20 - (i === 1 ? -.06 : .07), .040], [x, LVB - .04, .040], .017, .017, cu, 14); }
    for (const [x0, x1, y] of [[LVX(0), LVX(1), -.425], [LVX(1), LVX(2), -.425], [LVX(0), LVX(2), -.555]]) { b.rod([x0, y, .030], [x1, y, .030], .017, .017, cu, 14); const c_ = (x0 + x1) / 2; b.ball(c_, y, .030, .034, BRS_, 20, 14); b.rod([c_, y, .03], [c_, y, .068], .016, .013, BRS_, 14); for (const s of [-1, 1]) { b.rod([c_ + s * .034, y, .030], [c_ + s * .050, y, .030], .024, .024, BRS_, 6); } for (const x of [x0, x1]) b.ball(x, y, .030, .021, cu, 14, 10); } return b;
  }),
  lfill: () => mesh('w_lfill', () => { const b = new MB(), st = S(0x2f8a86, P.smooth, .10, { e: .34 }); b.lathe(0, 0, [[.0455, 0], [.0455, 1]], st, 26, 0); b.rod([0, .999, 0], [0, 1, 0], .0455, .0455, S(0x5cc4b8, P.smooth, .08, { e: .55 }), 26); return b; }),
  ltube: n => mesh('w_ltube' + n, () => { const b = new MB(); b.lathe(0, 0, [[.050, 0], [.050, n * LVU]], S(0xb8d0cc, P.glass, .03, { a: .26 }), 30, 0); return b; }),
  lmark: on => mesh('w_lmark' + on, () => { const b = new MB(), st = on ? S(0x58d878, P.smooth, .4, { e: 1.5 }) : S(0xd03020, P.smooth, .35, { e: .7 }); b.pipe(Array.from({ length: 25 }, (_, i) => [Math.cos(i * TAU / 24) * .0545, 0, Math.sin(i * TAU / 24) * .0545]), .0042, st, 7); for (const s of [-1, 1]) { const a = b.vert([s * .060, 0, .012], [0, 0, 1], st), c = b.vert([s * .094, .017, .012], [0, 0, 1], st), d = b.vert([s * .094, -.017, .012], [0, 0, 1], st); b.tri(a, c, d); } return b; }),
  larrow: d => mesh('w_larrow' + d, () => { const b = new MB(), e = S(0xd8d2bc, P.smooth, .22), rd = S(0xa82a1c, P.smooth, .3, { e: .12 }); b.rod([0, 0, -.018], [0, 0, 0], .030, .030, mats.dark, 26); b.rod([0, 0, 0], [0, 0, .010], .040, .037, e, 34); ring_(b, 0, 0, .009, .0375, .0026, BRS_, 34); b.at(0, 0, .0104, 0, m => { const n = [0, 0, 1], q = [[d * .024, 0], [d * .002, .020], [d * .002, .0075], [d * -.022, .0075], [d * -.022, -.0075], [d * .002, -.0075], [d * .002, -.020]].map(([x, y]) => m.vert([x, y, 0], n, rd)); m.tri(q[0], q[1], q[6]); m.quad(q[2], q[3], q[4], q[5]); }); return b; }),
  /* the spinner: an iron wheel with six steel cups in it and a bubble in the middle */
  rotor: () => mesh('w_rotor', () => {
    const b = new MB(), st = S(0x7d8684, P.smooth, .30, { m: .8 }), dk = S(0x0b0c0c, P.smooth, .7); plate_(b, ringPts(.262, 64), .05, -.016, .004, st, .003); b.rod([0, 0, -.16], [0, 0, .012], .050, .046, st, 36); for (let h = 1; h < 7; h++) { const a = rotA(h), x = Math.cos(a) * RTR, y = Math.sin(a) * RTR; b.rod([x, y, -.13], [x, y, -.014], .038, .044, st, 24); b.rod([x, y, .0042], [x, y, .0050], .040, .040, dk, 30); ring_(b, x, y, .005, .0415, .0042, mats.chrome, 30); const c = a + PI / 6; b.rod([Math.cos(c) * .20, Math.sin(c) * .20, .003], [Math.cos(c) * .20, Math.sin(c) * .20, .0055], .022, .022, S(0x2a2f2e, P.smooth, .6), 22); }
    ring_(b, 0, 0, .013, .036, .0050, BRS_, 34); b.rod([0, 0, .0125], [0, 0, .0150], .034, .034, S(0x9ac83c, P.smooth, .06, { e: .5 }), 30); ring_(b, 0, 0, .0155, .0125, .0009, mats.black, 20); return b;
  }),
  vial: (w, am) => mesh(`w_vial${w}_${am}`, () => { const b = new MB(), r = tubeR(w), h = .125, f = am ? S(0xc07018, P.smooth, .08, { e: .5 }) : S(0x8fb4bc, P.smooth, .08, { e: .16 }); b.rod([0, 0, .004], [0, 0, h * .80], r * .90, r * .90, f, 22); b.ball(0, 0, r * .6, r * .90, f, 18, 12, 1, .7); b.rod([0, 0, h * .80], [0, 0, h], r, r, S(0xbfccc8, P.smooth, .05), 22); b.rod([0, 0, h], [0, 0, h + .018], r * 1.16, r * 1.10, am ? S(0xa82a1c, P.smooth, .35) : S(0x1c1e1c, P.smooth, .5), 24); b.rod([0, 0, h + .018], [0, 0, h + .021], r * .7, r * .7, S(0xd8d2bc, P.smooth, .4), 18); return b; }),
  vrack: n => mesh('w_vrack' + n, () => { const b = new MB(), W = n * .112 + .06, st = S(0x8a6a40, P.wood, .5); b.box(0, -.525, -.055, W, .115, .018, st, .004); b.box(0, -.525, .020, W, .115, .010, st, .003); for (const s of [-1, 1]) b.box(s * (W / 2 - .008), -.525, -.055, .016, .115, .085, st, .003); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * .112; b.rod([x, -.465, .0302], [x, -.465, .0308], .041, .041, S(0x0d0b08, P.plain, 1), 26); ring_(b, x, -.465, .0308, .041, .0018, S(0x5a4022, P.wood, .5), 24); } for (const s of [-1, 1]) b.pipe([[s * (W / 2 - .03), -.41, .0], [s * (W / 2 - .03), -.37, .02], [s * (W / 2 - .03), -.34, .05]], .006, mats.steel, 7); return b; })
});
