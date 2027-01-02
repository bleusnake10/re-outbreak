/* ---------- act two, the other way down: what is done with the hands ---------- */

/* ---- the plan of the warm air ----
   The museum was heated from one boiler, by ducts that a child could walk along, and this is where the caretaker said which way the warm should go. Each brass disc is a damper.
   Turned so that the boiler and the hall both run to the Chief's office, and into nothing else, it gives her a way through the walls. Two of them will not turn until what is
   behind them has been pulled out by somebody.        s = [quarter turns of each disc]. Laid out and followed like the steam in the baths (68-water-work.js)            */
const DUCT_ = ['b_coat', 'b_blanket'], dctXY = (L, i, j) => [-.125 + (i - (L.n - 1) / 2) * PC, ((L.m - 1) / 2 - j) * PC - .050], dctOff = (q, v) => prot(PTY[q.t], v) !== prot(PTY[q.t], q.r);
BENCH.p_duct = {
  at: [-1.72, 1.385, 3.462, PI, 0], size: [1.12, .90], mid: [0, 0], eye: [.07, .03], f: 40, lit: 1.45, n: 'The plan of the warm-air ducts', h: 'Turn the dampers until the boiler and the hall both run to the Chief’s office, and no end is left open.',
  make(rg, hard) { for (let t = 0; t < 60; t++) { const L = BENCH.pipes.make(rg, hard), W = shuf_(L.c.map((q, k) => k).filter(k => L.c[k].u && L.c[k].t !== 'X' && dctOff(L.c[k], L.z[k])), rg); for (const a of W) for (const b of W) if (Math.abs(L.c[a].i - L.c[b].i) + Math.abs(L.c[a].j - L.c[b].j) > 1 && L.c[a].j < L.m - 1 | L.c[b].j < L.m - 1) return { ...L, st: [a, b] }; } throw new Error('ducts'); },
  first: L => L.z.slice(),
  won: (L, s) => pipeFlow(L, s).ok,
  say(F, V) { const L = Bench.lay('p_duct'), n = [0, 1].filter(i => !F[DUCT_[i]]).length; return !F.b_stuck || !n ? null : n > 1 ? 'Two of them will not turn. There is something soft behind them.' : `One of them still will not turn. It is the one marked ${F.b_coat ? 'CELLS' : 'SQUAD ROOM'}.`; },
  parts(L, s, F) {
    const f = pipeFlow(L, s), w = F.ducts || f.ok; return L.c.map((q, k) => { const [x, y] = dctXY(L, q.i, q.j), i = L.st.indexOf(k), no = i >= 0 && !F[DUCT_[i]]; return { id: 't' + k, k: w ? 0 : 'turn', main: !k, hit: .068, st: PI / 2, v: s[k], m: Wk.damper(q.t), p: [x, y, .006], r: [0, 0, -s[k] * PI / 2], rate: 14, bright: .8, also: [f.hot.has(k) && Wk.dampw(q.t), no && Wk.dstop()].filter(Boolean) }; });
  },
  go(L, s, a, b, p) {
    const F = G.flags, k = typeof a === 'string' && a[0] === 't' ? +a.slice(1) : -1; if (F.ducts || !(k >= 0 && k < L.c.length) || typeof b !== 'number' || !b) return 0; const i = L.st.indexOf(k);
    if (i >= 0 && !F[DUCT_[i]]) { if (!F.b_stuck) { F.b_stuck = 1; after(.05, 'goal_'); } sfx('creak', p, .5); tell(p, i ? 'It gives a finger’s width, and comes back. Something soft is in the way of it. CELLS.' : 'It gives a finger’s width, and comes back. Something soft is in the way of it. SQUAD ROOM.', 3.5); return 0; }
    s[k] += clamp(b, -2, 2); sfx('clank', p, .45); after(.12, 'sfx', 'creak', 'p_lock', -1.7, 3.3, .35); return 1;
  },
  done(p) { after(.9, 'b_ducts', p.i); },
  next(L, s) { const k = L.c.findIndex((q, k) => q.u && dctOff(q, s[k]) && !(L.st.includes(k) && !G.flags[DUCT_[L.st.indexOf(k)]])); if (k < 0) return null; const d = [1, 2, 3].find(d => !dctOff(L.c[k], s[k] + d)); return ['t' + k, d === 3 ? -1 : d]; },
  extra(sc, add, M, L) { add(Wk.dplan(L), M); L.st.forEach((k, i) => { const [x, y] = dctXY(L, L.c[k].i, L.c[k].j); add(Wk.dtag(i), M4.mul(M, M4.trs(x, y - .0745, .012))); }); }
};

/* ---- old friends, under the town ---- */
BENCH.n_beam = { ...BENCH.beam, as: 'n_beam', bar: { room: 'p_sewer', x: 1.6, z: -3.1 }, n: 'The beam over the flood door', say(F, V) { const L = Bench.lay('n_beam'), s = Bench.st('n_beam'), u = beamU(L, s); return u < 0 ? s.some(Boolean) ? 'Still too light. Further out, or a heavier one.' : null : u > 0 ? 'Too heavy. Nearer in, or a lighter one.' : 'Level.'; }, next(L, s) { const T = L.sol, j = L.w.findIndex((w, j) => s[j] !== T[j]), k = s.indexOf(T[j]); return j < 0 ? null : k >= 0 && k !== j ? ['w' + k, 's' + k] : ['w' + j, 'h' + T[j]]; }, done(p) { sfx('unlock', p, 1.2); after(.3, 'b_lift', p.i); } };
BENCH.n_rail = { ...BENCH.rail, as: 'n_rail', rm: 'n_hang', fl: 'wkey', n: 'The rails in the hanging store', h: 'Pull them along the rails, out of each other’s way, and bring the one with the bandage round him down to the platform.', done(p) { after(G.v.rl.l / RAILV + .7, 'b_hung', p.i); } };
BENCH.n_fill = { ...BENCH.levels, as: 'n_fill', fl: 'filled', at: [5.02, 1.63, 3.395, PI, 0], fm: () => Wk.lfilla(), bm: c => Wk.lboard(c, 1), n: 'The measures', h: 'Let it run from glass to glass, until every one of them stands at its red mark.', done(p) { after(1.2, 'b_filled', p.i); } };
BENCH.n_spin = { ...BENCH.rotor, as: 'n_spin', at: [5.30, .84, .75, -PI / 2, PI / 2], done(p) { after(.7, 'b_spun', p.i); } };

/* ---- freight ----
   Somebody has shut the one way through the hall with a case the size of a bed, and stood others on it. There is a hoist. What is heavy may not stand on what is light,
   and not everything that they could go on has room for much. When nothing is left on the big one, it comes up, and hangs there, and there is a way under it.
   s = [where each of the others stands: 0 the low case, 1 the way through, 2 the high case, 3 the one by the wall; then 1 when the big one hangs]                     */
const CRB_ = [[1.50, 1.20, 1.08], [1.22, .54, .92], [1.02, .48, .80], [.84, .42, .68], [.66, .36, .56]], CRH_ = [1.16, 0, 1.90, 1.30], CRUP = 3.66, CRG = .28, CRN_ = [3, 4, 4, 5], CRC_ = [[2, 9, 1, 2], [2, 9, 1, 2], [2, 9, 0, 2], [2, 9, 1, 2]], CRC0 = [1.19, 2.10];
const crTop = (s, n, q) => { for (let j = n - 1; j > 0; j--) if (s[j - 1] === q) return j; return q === 1 && !s[n - 1] ? 0 : -1; };
const crCan = (L, s, j, q) => j > 0 && q >= 0 && q < 4 && s[j - 1] !== q && crTop(s, L.n, s[j - 1]) === j && crTop(s, L.n, q) < j && s.slice(0, L.n - 1).filter(v => v === q).length < L.cap[q];
/* how many lifts from every way that they could be standing to a clear one */
const crFar = (() => { const C = {}; return L => { const k = L.n + L.cap.join(); if (C[k]) return C[k]; const D = new Map(), Q = [], n = L.n - 1, all = (i, s) => { if (i === n) { const z = [...s, 0]; for (let q = 0; q < 4; q++) if (s.filter(v => v === q).length > L.cap[q]) return; if (!s.includes(1)) { D.set(s.join(''), 0); Q.push(z); } return; } for (let q = 0; q < 4; q++) all(i + 1, [...s, q]); }; all(0, []); for (let i = 0; i < Q.length; i++) { const s = Q[i], d = D.get(s.slice(0, n).join('')); for (let j = 1; j <= n; j++) for (let q = 0; q < 4; q++) if (crCan(L, s, j, q)) { const t = s.slice(); t[j - 1] = q; const h = t.slice(0, n).join(''); if (!D.has(h)) { D.set(h, d + 1); Q.push(t); } } } return C[k] = D; }; })();
/* where the bottom of one stands */
const crY = (s, j, q) => { let y = CRH_[q]; if (q === 1 && j > 0) y += CRB_[0][1]; for (let i = 1; i < j; i++) if (s[i - 1] === q) y += CRB_[i][1]; return y; }, crHang = j => CRUP - CRG - CRB_[j][1];
/* the hoist, and what is on it. A lift is: along, down, up, along, down */
const crLegs = m => { const h = CRB_[m.j][1], vx = 3.5, vy = 2.5, a = Math.abs(m.x0 - m.hx) / vx, b = (CRUP - CRG - h - m.y0) / vy, c = b * 1.1 + .14, d = Math.abs(m.x1 - m.x0) / vx, e = m.up ? 0 : (CRUP - CRG - h - m.y1) / vy * 1.1; return [a, a + b, a + b + c, a + b + c + d, a + b + c + d + e]; };
const crBusy = V => !!V.cm && G.t - V.cm.t < V.cm.T;
function crPose(V) {
  const m = V.cm; if (!m) return { x: LOADX[1] + .9, y: CRUP, j: -1 }; const t = G.t - m.t, [a, b, c, d, e] = crLegs(m), up = CRUP, top = m.y0 + CRB_[m.j][1] + CRG, lo = m.y1 + CRB_[m.j][1] + CRG, k = (x, y, v) => smooth(0, 1, clamp((v - x) / Math.max(.01, y - x), 0, 1));
  if (t < a) return { x: lerp(m.hx, m.x0, k(0, a, t)), y: up, j: -1 }; if (t < b) return { x: m.x0, y: lerp(up, top, k(a, b, t)), j: -1 }; if (t < c) return { x: m.x0, y: lerp(top, up, k(b + .1, c, t)), j: m.j }; if (m.up) return { x: m.x0, y: up, j: m.j }; if (t < d) return { x: lerp(m.x0, m.x1, k(c, d, t)), y: up, j: m.j }; if (t < e) return { x: m.x1, y: lerp(up, lo, k(d, e, t)), j: m.j }; return { x: m.x1, y: lerp(lo, up, k(e + .1, e + .8, t)), j: -1 };
}
BENCH.n_crane = {
  at: [CRC0[0], CRC0[1], ROWZ, PI, 0], size: [8.0, 3.95], f: 54, dmax: 5.7, eye: [-.03, .07], lit: 6, n: 'The hoist', h: 'Clear what is standing on the big case, and lift it. Nothing heavy will stand on anything light.',
  say(F, V) { const L = Bench.lay('n_crane'), s = Bench.st('n_crane'); return crBusy(V) ? 'It is moving.' : !s.slice(0, L.n - 1).includes(1) ? 'There is nothing on it. Lift it.' : null; },
  make(rg, hard) { const L = { n: CRN_[hard], cap: CRC_[hard] }, [lo, hi] = [[2, 2], [3, 3], [4, 4], [5, 6]][hard], D = [...crFar(L)].filter(([, d]) => d >= lo && d <= hi).map(([k]) => k).sort(); if (!D.length) throw new Error('crane'); return { ...L, s0: [...D[Math.floor(rg() * D.length)]].map(Number) }; },
  first: L => [...L.s0, 0],
  won: (L, s) => !!s[L.n - 1],
  parts(L, s, F, V) {
    const w = this.won(L, s), bz = crBusy(V), P_ = crPose(V), o = [], lx = x => -(x - CRC0[0]), ly = y => y - CRC0[1]; for (let q = 0; q < 4; q++) { const n = s.slice(0, L.n - 1).filter(v => v === q).length, t = crTop(s, L.n, q), y = t < 0 ? CRH_[q] : crY(s, t, q) + CRB_[t][1]; o.push({ id: 'h' + q, k: w || bz || n >= L.cap[q] ? 0 : 'hole', p: [lx(LOADX[q]), ly(y + .16), .2], hit: .46, fits: a => a[0] === 'b' && crCan(L, Bench.st('n_crane'), +a.slice(1), q) }); }
    for (let j = 0; j < L.n; j++) {
      let q = j ? s[j - 1] : 1, x = LOADX[q], y = crY(s, j, q), r = [0, 0, 0], top = crTop(s, L.n, q) === j; if (bz && V.cm.j === j) { const t = G.t - V.cm.t, g = crLegs(V.cm); if (P_.j === j) { x = P_.x; y = P_.y - CRG - CRB_[j][1]; r = [0, 0, .035 * Math.sin(t * 3.1) * clamp((g[4] - t) * 2, 0, 1)]; } else if (t < g[1]) { x = V.cm.x0; y = V.cm.y0; } }
      if (!j && w && !bz) { const d = crDrop_(V); if (d.gone) continue; y = d.y; r = [d.rx, 0, d.rz]; } o.push({ id: 'b' + j, k: w || bz || !top ? 0 : j ? 'item' : 'push', main: q === 1, in: 'h' + q, stay: 1, m: Wk.cload(j), p: [lx(x), ly(y), 0], r, q: [CRB_[j][0] * .22, 0], hit: CRB_[j][1] * .62, pri: .1, rate: 60, bright: .35 });
    } return o;
  },
  go(L, s, a, b, p) {
    const V = G.v; if (typeof a !== 'string' || a[0] !== 'b' || crBusy(V)) return 0; const j = +a.slice(1), hx = crPose(V).x, go = m => { const g = crLegs(m); V.cm = { ...m, t: G.t, T: g[4] + .12 }; sfx('pulley', p, 1); sfx('engine', at3_('n_freight', m.x0, ROWZ, 4), .5); after(g[1], 'sfx', 'chain', 'n_freight', m.x0, ROWZ, .9); if (!m.up) after(g[4], 'sfx', 'slam', 'n_freight', m.x1, ROWZ, .55 + .1 * (L.n - m.j)); noiseAt(p, 9); return 1; };
    if (!j) { if (s.slice(0, L.n - 1).includes(1) || s[L.n - 1]) return 0; s[L.n - 1] = 1; return go({ j: 0, hx, x0: LOADX[1], y0: 0, x1: LOADX[1], y1: crHang(0), up: 1 }); }
    const q = typeof b === 'string' && b[0] === 'h' ? +b.slice(1) : -1; if (!crCan(L, s, j, q)) return 0; const x0 = LOADX[s[j - 1]], y0 = crY(s, j, s[j - 1]); s[j - 1] = q; return go({ j, hx, x0, y0, x1: LOADX[q], y1: crY(s, j, q) });
  },
  done(p) { after(G.v.cm.T + .15, 'b_hoist', p.i); },
  next(L, s) { if (crBusy(G.v)) return null; const D = crFar(L), n = L.n - 1, d = D.get(s.slice(0, n).join('')); if (!d) return ['b0', 1]; for (let j = 1; j <= n; j++) for (let q = 0; q < 4; q++) if (crCan(L, s, j, q)) { const t = s.slice(0, n); t[j - 1] = q; if (D.get(t.join('')) < d) return ['b' + j, 'h' + q]; } return null; },
  extra(sc, add, M, L, s, F, V) { hoistDraw_(add, V, L); }
};
/* it has been let go of: how far down it is, and what it is lying on. V.crD when, V.crO something was under it, V.crX when that got out again */
function crDrop_(V) { if (V.crD === undefined) { const t = G.t; return { y: crHang(0) + .012 * Math.sin(t * .9), rx: .012 * Math.sin(t * .7), rz: .016 * Math.sin(t * .83) }; } const t = G.t - V.crD, y0 = crHang(0), lo = V.crO ? .46 : 0, y = Math.max(lo, y0 - 4.9 * t * t), k = y > lo ? 0 : 1; if (V.crX !== undefined) return { gone: 1, y, rx: 0, rz: 0 }; const u = V.crO && k ? .045 * Math.max(0, Math.sin(G.t * 1.7)) ** 6 : 0; return { y: y + u, rx: V.crO ? -.10 * k : 0, rz: V.crO ? .15 * k + u : .02 * k }; }
/* the hoist on its rail, the rope, the hook and the four chains. Anybody in the hall can see it */
function hoistDraw_(add, V, L) {
  const P_ = crPose(V), top = CRAY - .16; add(Wk.choist(), M4.trs(P_.x, CRAY, ROWZ)); const rope = Math.max(.02, top - P_.y); add(Wk.crope(), new Float32Array([1, 0, 0, 0, 0, rope, 0, 0, 0, 0, 1, 0, P_.x, P_.y, ROWZ, 1]), { noRefl: 1 }); const j = P_.j === 0 && V.crD !== undefined ? -1 : P_.j; add(Wk.chookb(), M4.trs(P_.x, P_.y, ROWZ)); if (j >= 0) add(Wk.csling(j), M4.trs(P_.x, P_.y, ROWZ)); if (L.cap[2] < 1) add(Wk.cfixed(), M4.trs(LOADX[2] + .05, CRH_[2], ROWZ, 0, .12, 0)); add(Wk.pendant(), M4.trs(-.40, 1.96, ROWZ, 0, .4 + .05 * Math.sin(G.t * .6), 0));
}

/* ---------- what they are made of ---------- */
/* a drum for spinning things in, with its lid up. In front of it at ry 0 is where somebody stands; what is inside belongs to the bench */
const spinner_ = (k, x, z, ry) => {
  const o = k.o, gn = S(0x3e5048, P.smooth, .30); k.post(x, z, .52, .95); o.lathe(x, z, [[.44, 0], [.47, .03], [.47, .70], [.50, .74], [.50, .86], [.47, .90], [.42, .90]], gn, 44); inner_(o, x, z, [[.42, .90], [.40, .88], [.40, .60], [.36, .565], [.001, .56]], S(0x59625f, P.smooth, .34, { m: .6 }), 48);
  o.at(x, 0, z, ry, w => { w.at(0, .88, 0, PI / 2, m => { m.at(.50, 0, 0, 0, q => { q.rod([-.02, .46, 0], [.02, .46, 0], .46, .46, gn, 40); q.rod([-.045, .46, 0], [-.02, .46, 0], .40, .43, S(0x8b9490, P.metal, .3, { m: .7 }), 40); }, 0, -.22); for (const s of [-1, 1]) m.box(.50, -.06, s * .16, .07, .14, .05, mats.steel, .006); }); w.at(0, .42, .46, 0, m => { m.box(0, 0, 0, .34, .24, .03, LM.frame, .006); for (const s of [-1, 1]) { m.rod([s * .09, .12, .015], [s * .09, .12, .03], .056, .056, S(0xb8b6a4, P.smooth, .3), 24); m.box(s * .09, .12, .032, .004, .045, .002, mats.black, .001); } }); });
};
{
  const BR = S(0xb08a3c, P.smooth, .24, { m: .55 }), BD = S(0x6e5426, P.smooth, .38, { m: .45 }), SL = S(0x14201d, P.smooth, .26), GV = S(0x040606, P.smooth, .85), IVO = S(0xd8cfae, P.smooth, .34), RED = S(0xb4251a, P.smooth, .30, { e: .14 }), YE = S(0x9a7418, P.metal, .44, { m: .2 }), LB = S(0xffffff, P.atlas, .36);
  const disc = (m, x, y, z0, z1, r, st, n = 30) => m.rod([x, y, z0], [x, y, z1], r, r, st, n), dome = (m, x, y, z, r, h, st) => m.at(x, y, z, 0, q => q.lathe(0, 0, [[r, 0], [r * .96, h * .35], [r * .74, h * .74], [r * .38, h * .95], [.0005, h]], st, 24, 0), PI / 2), arms = (t, f) => { for (let d = 0; d < 4; d++) if (PTY[t] & PB[d]) f(PDX[d], -PDY[d]); };
  const plate = (b, n, x, y, w, h, z = .004) => { b.box(x, y - h / 2 - .004, z, w + .010, h + .008, .004, BD, .0014); b.rect([x - w / 2, y - h / 2, z + .0023], [w, 0, 0], [0, h, 0], [0, 0, 1], LB, AT[n]); };
  Object.assign(Wk, {
    /* slate in a walnut frame, and the whole building cut into it */
    dplan: L => mesh(`w_dplan${L.n}${L.m}${L.a}${L.b}_${L.c.map(q => q.i + q.j * L.n).join('.')}`, () => {
      const b = new MB(), W = 1.24, H = .90, on = new Set(L.c.map(q => q.i + ',' + q.j)), line = (p, r = .0010) => b.hose(p.map(([x, y]) => [x, y, .0014]), r, BD, 5); b.box(0, -H / 2 - .045, -.034, W + .09, H + .09, .030, PD.walnut, .010); b.box(0, -H / 2, -.006, W, H, .008, SL, .002); for (const s of [-1, 1]) { b.box(s * (W / 2 + .022), -H / 2 - .045, -.012, .046, H + .09, .026, PD.walnutl || PD.walnut, .008); b.box(0, s * (H / 2 + .0225) - .0225, -.012, W, .045, .026, PD.walnutl || PD.walnut, .008); } for (const s of [-1, 1]) for (const t of [-1, 1]) { b.box(s * (W / 2 - .026), t * (H / 2 - .026) - .026, .002, .052, .052, .003, BR, .001); dome(b, s * (W / 2 - .026), t * (H / 2 - .026), .004, .0075, .004, BD); }
      /* the rooms, as the builder drew them */ { const R = .315, O = Array.from({ length: 9 }, (_, i) => { const a = PI / 8 + i * PI / 4; return [-.125 + Math.cos(a) * R, -.050 + Math.sin(a) * R]; }); line(O, .0013); line(O.map(([x, y]) => [-.125 + (x + .125) * .93, -.050 + (y + .050) * .93])); for (const [x, y, w, h] of [[-.545, -.37, .115, .20], [-.545, -.10, .115, .24], [-.545, .20, .115, .16], [.235, .165, .30, .155], [.235, -.40, .30, .13]]) line([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]]); }
      /* ducts: wherever one could run */ for (let i = 0; i < L.n; i++) for (let j = 0; j < L.m; j++) { const [x, y] = dctXY(L, i, j); if (i < L.n - 1) { b.box(x + PC / 2, y - .015, .001, PC, .030, .003, BD, .001); b.box(x + PC / 2, y - .0105, .0030, PC, .021, .0016, GV, 0); } if (j < L.m - 1) { b.box(x, y - PC, .001, .030, PC, .003, BD, .001); b.box(x, y - PC, .0030, .021, PC, .0016, GV, 0); } if (!on.has(i + ',' + j)) { disc(b, x, y, 0, .009, .030, BD, 26); dome(b, x, y, .009, .024, .006, BR); b.box(x, y - .001, .0146, .022, .002, .0008, GV, 0); } }
      for (const [i, n] of [[L.a, 'b_lboil'], [L.b, 'b_lhall']]) { const [x, y] = dctXY(L, i, 0); b.box(x, y, .001, .030, .098, .003, BD, .001); b.box(x, y, .0030, .021, .098, .0016, GV, 0); plate(b, n, x, y + .118, .132, .030); } { const [x, y] = dctXY(L, L.n - 1, L.m - 1); b.box(x + .060, y - .015, .001, .120, .030, .003, BD, .001); b.box(x + .060, y - .0105, .0030, .120, .021, .0016, GV, 0); plate(b, 'b_lchief', x + .225, y, .200, .050); } plate(b, 'b_lwarm', 0, .398, .46, .048); return b;
    }),
    /* a disc with a way through it, and two studs for a finger and a thumb */
    damper: t => mesh('w_damper' + t, () => { const b = new MB(); disc(b, 0, 0, 0, .0120, .0600, BR, 48); hoop_(b, 0, 0, .0115, .0585, .0022, BR, 2, 48, 6); for (let i = 0; i < 36; i++) { const a = i * TAU / 36; b.at(Math.cos(a) * .0602, Math.sin(a) * .0602, .0062, 0, m => m.box(0, -.0016, 0, .0022, .0032, .0100, BD, .0004), 0, a); } arms(t, (x, y) => b.box(x * .029, y * .029 - (y ? .029 : .0125), .0122, y ? .025 : .058, y ? .058 : .025, .0012, GV, 0)); arms(t, (x, y) => b.box(x * .029, y * .029 - (y ? .029 : .0080), .0130, y ? .016 : .058, y ? .058 : .016, .0010, IVO, 0)); disc(b, 0, 0, .0120, .0150, .0150, BD, 24); dome(b, 0, 0, .0150, .0125, .0055, BR); for (const a of [PI / 4, PI * 5 / 4]) { const x = Math.cos(a) * .039, y = Math.sin(a) * .039; disc(b, x, y, .011, .0200, .0062, BD, 14); dome(b, x, y, .0200, .0066, .0034, BR); } return b; }),
    dampw: t => mesh('w_dampw' + t, () => { const b = new MB(), h = S(0xff8a2c, P.smooth, .4, { e: 1.7 }); arms(t, (x, y) => b.box(x * .0300, y * .0300 - (y ? .0290 : .0070), .0142, y ? .014 : .058, y ? .058 : .014, .0006, h, 0)); return b; }),
    dstop: () => mesh('w_dstop', () => { const b = new MB(); hoop_(b, 0, 0, .0135, .0530, .0026, RED, 2, 44, 6); return b; }),
    dtag: i => mesh('w_dtag' + i, () => { const b = new MB(); plate(b, ['b_lsquad', 'b_lcells'][i], 0, 0, .098, .0215, .006); return b; }),
    /* what was in the bottle, thinned with salt water */
    lfilla: () => mesh('w_lfilla', () => { const b = new MB(), st = S(0xa8741c, P.smooth, .10, { e: .36 }); b.lathe(0, 0, [[.0455, 0], [.0455, 1]], st, 26, 0); b.rod([0, .999, 0], [0, 1, 0], .0455, .0455, S(0xe0b04c, P.smooth, .08, { e: .55 }), 26); return b; }),
    /* ---- freight ---- */
    cload: j => mesh('w_cload' + j, () => { const b = new MB(), [w, h, d] = CRB_[j], ex = w / 2 - (j ? .16 : .30), ez = d / 2 - .1; fcase_(b, w, d, h, [5, 3, 8, 4, 7][j], { ir: j < 3, plain: !j }); for (const s of [-1, 1]) for (const e of [-1, 1]) b.hose([[s * ex - .03, h - .01, e * ez], [s * ex - .03, h + .045, e * ez], [s * ex + .03, h + .045, e * ez], [s * ex + .03, h - .01, e * ez]], .011, mats.steel, 8); if (!j) for (const r of [0, PI]) b.at(0, h * .5 - .15, 0, r, q => q.rect([-.40, 0, d / 2 + .022], [.80, 0, 0], [0, .292, 0], [0, 0, 1], S(0xcfcab0, P.atlas, .9, { a: .85, m: 2 }), AT.b_car3)); return b; }),
    /* the four chains, from the hook down to the eyes */
    csling: j => mesh('w_csling' + j, () => { const b = new MB(), [w, , d] = CRB_[j], ex = w / 2 - (j ? .16 : .30), ez = d / 2 - .1, st = S(0x6a6e6c, P.metal, .42, { m: .55 }); for (const s of [-1, 1]) for (const e of [-1, 1]) { const A = [s * .02, -.05, e * .02], B = [s * ex, -CRG + .045, e * ez], n = Math.round(Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]) / .045); for (let i = 0; i < n; i++) { const a = [0, 1, 2].map(k => lerp(A[k], B[k], i / n)), c = [0, 1, 2].map(k => lerp(A[k], B[k], (i + 1.25) / n)); b.rod(a, c, i % 2 ? .0110 : .0075, i % 2 ? .0110 : .0075, st, 7); } } return b; }),
    chookb: () => mesh('w_chookb', () => { const b = new MB(); b.box(0, .02, 0, .15, .20, .11, YE, .020); for (const s of [-1, 1]) b.rod([s * .078, .12, 0], [s * .060, .12, 0], .070, .070, mats.dark, 22); b.rod([0, .03, 0], [0, -.02, 0], .022, .018, mats.steel, 14); b.hose(soft_([[0, -.02, 0], [0, -.055, 0], [.040, -.085, 0], [.030, -.125, 0], [-.010, -.130, 0], [-.036, -.105, 0], [-.030, -.080, 0]], 6), .0125, mats.steel, 10); return b; }),
    crope: () => mesh('w_crope', () => { const b = new MB(), st = S(0x4c4e4a, P.metal, .5, { m: .5 }); for (const s of [-1, 1]) b.rod([s * .030, .1, 0], [s * .030, 1, 0], .0060, .0060, st, 8, 0); return b; }),
    choist: () => mesh('w_choist', () => { const b = new MB(); b.box(0, -.25, 0, .62, .20, .26, YE, .03); b.rod([-.31, -.15, 0], [-.52, -.15, 0], .100, .092, S(0x2c3a38, P.metal, .44, { m: .2 }), 24); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; b.rod([-.33, -.15 + Math.cos(a) * .102, Math.sin(a) * .102], [-.50, -.15 + Math.cos(a) * .096, Math.sin(a) * .096], .006, .006, mats.dark, 6); } b.rod([.31, -.15, 0], [.37, -.15, 0], .080, .076, mats.dark, 22); for (const x of [-.22, .22]) for (const e of [-1, 1]) { b.box(x, -.10, e * .145, .09, .20, .016, mats.dark, .004); b.rod([x, .005, e * .145], [x, .005, e * .085], .042, .042, mats.steel, 18); } b.box(.10, -.19, .134, .20, .10, .006, S(0x1c1c1a, P.smooth, .5), .002); b.ball(.26, -.20, .136, .014, S(0xd03018, P.smooth, .3, { e: 1.6 }), 10, 8); return b; }),
    cfixed: () => mesh('w_cfixed', () => { const b = new MB(); fcase_(b, 1.12, .86, .60, 10); return b; })
  });
}
