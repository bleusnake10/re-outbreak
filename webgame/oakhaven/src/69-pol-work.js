/* ---------- act two: what is done with the hands in the station, and under it ---------- */

/* ---- the brass stand under the orrery ----
   One crank drives three worlds, and they do not all go at the same speed: for a quarter turn of it Venus goes three hours round the dial, Mars two and Saturn one.
   A pin in the hole over a world's cup holds that one still. They have all got to come down to the red line in front of you at the same time.
   s = [Venus, Mars, Saturn: hours from the line, which of them is pinned (nought: none), quarter turns]                                                     */
const OST_ = [1.70, 2.20], OPI = .62, ODX = -.065, ODY = .080, ORR_ = [.072, .122, .172], OCX = i => -.205 + i * .140, OCY = -.217, OPY = -.150, OCR = [.235, .080], m12 = v => (v % 12 + 12) % 12;
/* how far every way it can stand is from home: counted once, from home outwards */
const orrFar_ = (() => { let D = null; const K = (a, b, c, p) => ((a * 12 + b) * 12 + c) * 4 + p; return (a, b, c, p) => { if (!D) { D = new Int16Array(12 * 12 * 12 * 4).fill(-1); let Q = [0, 1, 2, 3].map(p => [0, 0, 0, p]); for (const q of Q) D[K(...q)] = 0; while (Q.length) { const N = []; for (const [a, b, c, p] of Q) { const d = D[K(a, b, c, p)] + 1, go = (x, y, z, w) => { const k = K(m12(x), m12(y), m12(z), w); if (D[k] < 0) { D[k] = d; N.push([m12(x), m12(y), m12(z), w]); } }; for (const n of [-1, 1]) go(a + (p === 1 ? 0 : 3 * n), b + (p === 2 ? 0 : 2 * n), c + (p === 3 ? 0 : n), p); for (let w = 0; w < 4; w++) if (w !== p) go(a, b, c, w); } Q = N; } } return D[K(m12(a), m12(b), m12(c), p)]; }; })();
BENCH.p_orr = {
  at: [OST_[0], 1.02, OST_[1], 0, OPI], size: [.74, .82], mid: [0, .095], eye: [-.05, -.64], f: 62, lit: 1.35, n: 'The stand under the planets', h: 'Turn the crank until all three of them hang over the red line. The pin holds one of them back.',
  make(rg, hard) { const J = n => Math.floor(rg() * n), [lo, hi] = [[3, 4], [5, 6], [6, 7], [7, 8]][hard] /* eight is as far as it goes */; for (let n = 0; n < 4000; n++) { const a = J(4) * 3, b = J(6) * 2, c = J(12), d = orrFar_(a, b, c, 0); if (d >= lo && d <= hi && [a, b, c].filter(Boolean).length > (hard ? 2 : 1)) return { s0: [a, b, c] }; } throw new Error('orrery'); },
  first: L => [...L.s0, 0, 0],
  won: (L, s) => s.slice(0, 3).every(v => m12(v) === 0),
  say(F, V) { const s = Bench.st('p_orr'), n = s.slice(0, 3).filter(v => m12(v) === 0).length; return n === 2 ? 'Two of them are in line. Hold those, or let them go round again.' : null; },
  parts(L, s, F, V) {
    const w = F.orrgo || this.won(L, s), o = [{ id: 'crank', k: w ? 0 : 'turn', main: 1, hit: .095, st: PI / 2, v: s[4], m: Wk.ocrank(), p: [...OCR, .004], r: [0, 0, -s[4] * PI / 2], rate: 9 }]; for (let i = 0; i < 4; i++) o.push({ id: 'h' + i, k: w ? 0 : 'hole', p: i ? [OCX(i - 1), OPY, .008] : [.235, OCY, .008], hit: .036 });
    const q = s[3] ? [OCX(s[3] - 1), OPY] : [.235, OCY]; o.push({ id: 'pin', k: w ? 0 : 'item', in: 'h' + s[3], m: Wk.opin(), p: [...q, .004], hit: .036, pri: .15, rate: 22, bright: .8 }); return o;
  },
  go(L, s, a, b, p) {
    const V = G.v; if (a === 'pin') { const h = typeof b === 'string' && b[0] === 'h' ? +b.slice(1) : -1; if (!(h >= 0 && h < 4) || h === s[3]) return 0; s[3] = h; sfx('latch', p, .6); return 1; }
    if (a !== 'crank' || typeof b !== 'number' || !b) return 0; const n = clamp(b, -2, 2); ORR.arm.forEach((w, i) => { if (s[3] !== i + 1) s[i] += w.k * n; }); s[4] += n; V.or = s.slice(0, 3); V.orT = G.t; V.orI = p.i; sfx('chain', p, .55); sfx('creak', { room: 'p_hall', x: 0, z: 0 }, .8); if (s.slice(0, 3).some((v, i) => s[3] !== i + 1 && m12(v) === 0)) after(.35, 'sfxAt', 'tick', p.i, 1.1); return 1;
  },
  done(p) { after(1.3, 'h_line', p.i); },
  next(L, s) { const [a, b, c, p] = s, d = orrFar_(a, b, c, p); if (d <= 0) return null; for (const n of [1, -1]) if (orrFar_(a + (p === 1 ? 0 : 3 * n), b + (p === 2 ? 0 : 2 * n), c + (p === 3 ? 0 : n), p) < d) return ['crank', n]; for (let w = 0; w < 4; w++) if (w !== p && orrFar_(a, b, c, w) < d) return ['pin', 'h' + w]; return null; },
  extra(sc, add, M, L, s, F, V, A) {
    add(Wk.oplate(), M); const in_ = WRLD_.map(k => F['in_' + k] ? 1 : 0), W = V.or || s; A.w = A.w ? A.w.map((a, i) => damp(a, -W[i] * TAU / 12, 3.4, .016)) : [0, 1, 2].map(i => -W[i] * TAU / 12); for (let i = 0; i < 3; i++) { add(Wk.oneedle(i), M4.mul(M, M4.trs(ODX, ODY, .010 + i * .006, 0, 0, A.w[i]))); if (in_[i]) add(Dyn.pworld(i), M4.mul(M, M4.trs(OCX(i), OCY, .006, PI / 2, 0, 0, 1.0))); }
    const e = M4.pt(M, ODX, ODY, .10); sc.lights.unshift({ x: e[0], y: e[1], z: e[2], r: 1.1, h: 0, c: [.62, .40, .16] });
  }
};

/* ---- the frame by the cells ----
   Four bars, one for each door, and four levers. A brass boss on a lever's rod is where it takes hold of a bar: pull it and every bar it has hold of goes across, out if it was in and in if it was out.
   The wheel opens every door whose bar is out. Nobody has to get it right. But all of the doors have somebody behind them.
   s = [lever, lever, lever, lever, the third door has been opened]                                                                                     */
const BRY = j => .285 - j * .138, BRX = i => -.345 + i * .155, barsOut = (L, s) => L.M.reduce((v, m, i) => s[i] ? v ^ m : v, 0);
BENCH.p_bars = {
  at: [-1.50, 1.26, 1.475, 0, 0], size: [1.14, 1.06], mid: [.01, -.01], eye: [.10, .02], lit: 1.7, n: 'The frame for the cells', h: 'A lever drags every bar it has a brass boss on. Draw the bar of the door you want, leave the rest at home, and turn the wheel.',
  make(rg, hard) { const B = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], n = v => (v & 1) + (v >> 1 & 1) + (v >> 2 & 1) + (v >> 3 & 1), [lo, hi] = [[2, 2], [2, 3], [3, 3], [3, 4]][hard]; for (let t = 0; t < 9000; t++) { const M = [0, 1, 2, 3].map(() => B[Math.floor(rg() * B.length)]); if (M.includes(4) || M.some(v => n(v) > (hard ? 3 : 2)) || hard > 1 && M.filter(v => n(v) === 1).length > 1) continue; const S_ = []; let z = 0; for (let v = 0; v < 16; v++) { const x = M.reduce((a, m, i) => v >> i & 1 ? a ^ m : a, 0); if (x === 4) S_.push(v); if (!x) z++; } if (S_.length !== 1 || z !== 1) continue; const w = n(S_[0]); if (w < lo || w > hi) continue; return { M, sol: [0, 1, 2, 3].map(i => S_[0] >> i & 1) }; } throw new Error('bars'); },
  first: () => [0, 0, 0, 0, 0],
  won: (L, s) => !!s[4],
  parts(L, s, F, V) {
    const x = barsOut(L, s), w = !!s[4], o = []; for (let j = 0; j < 4; j++) { const f = x >> j & 1; o.push({ id: 'b' + j, m: Wk.cbar(), p: [-.055 - f * .060, BRY(j), .034], rate: 10 }, { id: 'f' + j, m: Wk.cflag(f), p: [.355, BRY(j), .034] }); }
    for (let i = 0; i < 4; i++) o.push({ id: 'l' + i, k: w ? 0 : 'push', main: !i, hit: .058, q: [0, .052], m: Wk.clever(L.M[i]), p: [BRX(i), -.405 - s[i] * .040, .060], rate: 15, bright: .9 }); o.push({ id: 'go', k: w ? 0 : 'push', hit: .088, m: Wk.cwheel(), p: [.395, -.400, .055], r: [0, 0, -(V.cdn || 0) * PI / 2], rate: 7 }); return o;
  },
  go(L, s, a, b, p) {
    if (typeof a !== 'string') return 0; if (a[0] === 'l') { const i = +a.slice(1); if (!(i >= 0 && i < 4)) return 0; s[i] ^= 1; sfx('clank', p, .55); sfx('slide', p, .25); return 1; }
    if (a !== 'go') return 0; const x = barsOut(L, s); if (!x) { tell(p, 'It turns a finger’s width, and stops. None of the bars is out.', 3); return 0; } G.v.cdn = (G.v.cdn || 0) + 1; cellsGo_(p, x); if (x & 4) s[4] = 1; return 1;
  },
  done(p) { after(1.2, 'h_cell3', p.i); },
  next(L, s) { const i = [0, 1, 2, 3].find(i => s[i] !== L.sol[i]); return i === undefined ? ['go', 1] : ['l' + i, 1]; },
  how: { k: 'Click a lever, or the wheel. Or arrows and E.', t: 'Tap a lever, or the wheel.', p: 'Stick: choose. A: pull it.' },
  extra(sc, add, M) { add(Wk.cframe(), M); }
};

/* ---- old friends ---- */
BENCH.p_safe = { ...BENCH.bolts, as: 'p_safe', n: 'The break room safe', done(p) { sfx('clank', p, 1.1); after(.75, 'h_safe', p.i); } };
BENCH.n_wires = { ...BENCH.wires, as: 'n_wires', n: 'The board under the table', done(p) { sfx('bell', p, .7); after(1.0, 'h_net', p.i); } };
BENCH.n_light = { ...BENCH.light, as: 'n_light', say: F => !F.blamp ? 'The lamp house is dark. There is no current on this side of the control room.' : !F.bmir ? 'One of the stands has no glass in it, and the light goes straight by.' : null, done(p) { sfx('scan', p, 1.2); after(1.1, 'h_blast', p.i); } };

/* ---------- what they are made of ---------- */
/* the foot of the stand, standing in the room */
const ostand_ = b => { const BR = S(0xb08a3c, P.smooth, .24, { m: .55 }), BD = S(0x6e5426, P.smooth, .38, { m: .45 }); b.lathe(0, 0, [[.235, 0], [.240, .02], [.225, .05], [.16, .07], [.13, .10], [.085, .13], [.070, .20], [.062, .46], [.070, .72], [.090, .78], [.10, .82], [.085, .86]], PD.brassd, 34, 1); for (const y of [.215, .705]) b.lathe(0, 0, [[.072, y - .012], [.086, y], [.072, y + .012]], BR, 30, 0); for (let i = 0; i < 10; i++) { const a = i * TAU / 10; b.rod([Math.sin(a) * .066, .23, Math.cos(a) * .066], [Math.sin(a) * .066, .69, Math.cos(a) * .066], .0065, .0065, BD, 7); } b.at(0, .955, -.035, 0, m => { m.box(0, -.07, -.100, .22, .14, .07, PD.walnut, .012); }, -OPI); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; b.ball(Math.sin(a) * .19, .045, Math.cos(a) * .19, .020, BR, 12, 8); } };
{
  const BR = S(0xb08a3c, P.smooth, .24, { m: .55 }), BD = S(0x6e5426, P.smooth, .38, { m: .45 }), BK = S(0x0e1112, P.smooth, .16), IR = S(0x1d2422, P.smooth, .40, { m: .25 }), HO = S(0x030303, P.smooth, .9), RED = S(0xb4251a, P.smooth, .30, { e: .10 }), IVO = S(0xd8cfae, P.smooth, .34), GRN = S(0x26392f, P.metal, .46, { m: .2 }), STL = S(0x8d9391, P.smooth, .28, { m: .5 });
  const disc = (m, x, y, z0, z1, r, st, n = 30) => m.rod([x, y, z0], [x, y, z1], r, r, st, n), dome = (m, x, y, z, r, h, st) => m.at(x, y, z, 0, q => q.lathe(0, 0, [[r, 0], [r * .96, h * .35], [r * .74, h * .74], [r * .38, h * .95], [.0005, h]], st, 24, 0), PI / 2);
  Object.assign(Wk, {
    /* the face of it */
    oplate: () => mesh('w_oplate', () => {
      const b = new MB(); b.box(0, -.325, -.050, .70, .65, .084, PD.walnut, .012); b.box(0, -.302, -.0045, .655, .605, .010, S(0x7a5a28, P.smooth, .36, { m: .30 }), .003); for (const s of [-1, 1]) { b.box(s * .318, -.292, .0052, .0016, .584, .0008, BD, 0); b.box(0, s * .292 - .0008, .0052, .636, .0016, .0008, BD, 0); }; for (const [x, y] of [[-.312, -.286], [.312, -.286], [-.312, .288], [.312, .288]]) { dome(b, x, y, .0005, .0085, .004, BR); b.box(x, y - .0008, .0046, .011, .0016, .0008, HO, 0); }
      /* the dial: black enamel, three rings, twelve hours, and the line */ disc(b, ODX, ODY, 0, .0035, .206, BK, 60); hoop_(b, ODX, ODY, .003, .207, .0055, BR, 2, 64, 8); for (const r of ORR_) hoop_(b, ODX, ODY, .0036, r, .0017, BD, 2, 56, 6); for (let i = 0; i < 60; i++) { const a = i * TAU / 60, k = i % 5 === 0; b.at(ODX, ODY, .0036, 0, m => m.box(0, k ? -.1995 : -.1985, 0, k ? .0040 : .0014, k ? .0150 : .0080, .0012, k ? IVO : BD, .0002), 0, a); }
      b.box(ODX, ODY - .2025, .0042, .0062, .180, .0016, RED, .0004); b.at(ODX, ODY - .222, .0042, 0, m => m.box(0, -.012, 0, .017, .017, .0016, RED, .0004), 0, PI / 4);
      /* the sun */ dome(b, ODX, ODY, .003, .026, .012, BR); dome(b, ODX, ODY, .030, .0150, .0135, S(0xffb648, P.smooth, .15, { e: 2.0 })); disc(b, ODX, ODY, .003, .031, .0110, BD, 20); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; b.at(ODX, ODY, .0060, 0, m => m.box(0, .020, 0, .0036, i % 2 ? .016 : .024, .002, BR, .0006), 0, a); }
      /* cups, the holes over them, and the marks between */ for (let i = 0; i < 3; i++) { const x = OCX(i); hoop_(b, x, OCY, .003, .0430, .0055, BR, 2, 40, 8); disc(b, x, OCY, 0, .0012, .041, BK, 36); b.box(x, OCY - .008, .0018, .016, .016, .003, HO, .001); hoop_(b, x, OPY, .002, .0125, .0038, BR, 2, 24, 7); disc(b, x, OPY, 0, .0016, .0100, HO, 18); b.box(x, OCY + .050, .0006, .0022, .010, .0016, BD, .0003); b.rect([x - .050, OCY - .072, .0012], [.100, 0, 0], [0, .0200, 0], [0, 0, 1], S(0xffffff, P.atlas, .4), AT['p_ow' + i]); } hoop_(b, .235, OCY, .002, .0125, .0038, BR, 2, 24, 7); disc(b, .235, OCY, 0, .0016, .0100, HO, 18);
      /* where the crank goes in, and which way it goes: both */ hoop_(b, OCR[0], OCR[1], .002, .050, .0045, BR, 2, 40, 8); disc(b, OCR[0], OCR[1], 0, .0016, .048, BD, 36); for (const s of [-1, 1]) { b.hose(Array.from({ length: 12 }, (_, i) => { const a = PI / 2 + s * (.5 + i * .075); return [OCR[0] + Math.cos(a) * .084, OCR[1] + Math.sin(a) * .084, .0012]; }), .0018, IVO, 5); const a = PI / 2 + s * 1.36; b.at(OCR[0] + Math.cos(a) * .084, OCR[1] + Math.sin(a) * .084, .0012, 0, m => m.box(0, -.005, 0, .010, .010, .0022, IVO, .0004), 0, PI / 4); } return b;
    }),
    /* one of the three hands: it points straight down when it is home */
    oneedle: i => mesh('w_oneedle' + i, () => { const b = new MB(), R = ORR_[i]; b.rod([0, .030, 0], [0, -R, 0], .0032, .0022, BR, 8); b.ball(0, .034, 0, .0060, BD, 10, 8); disc(b, 0, 0, -.002, .003, .0125, BR, 20); if (i === 0) b.ball(0, -R, .006, .0125, S(0xcdaf72, P.smooth, .17, { e: .05 }), 20, 14); if (i === 1) b.ball(0, -R, .006, .0125, S(0xb03c1c, P.smooth, .2, { e: .05 }), 20, 14); if (i === 2) { b.ball(0, -R, .006, .0120, S(0xb8965c, P.smooth, .22, { e: .04 }), 20, 14); hoop_(b, 0, -R, .007, .0190, .0022, S(0xd0a458, P.smooth, .26, { e: .04 }), 2, 34, 6); } return b; }),
    ocrank: () => mesh('w_ocrank', () => { const b = new MB(); disc(b, 0, 0, 0, .018, .021, BR, 28); dome(b, 0, 0, .018, .016, .008, BD); b.loft([[0, .0125], [.03, .0105], [.072, .0095], [.084, .0110]].map(([y, w]) => ({ p: [0, y, .0105], r: [.0055, w], u: [0, 0, 1], v: [1, 0, 0], k: 5, st: BR })), 16, 3); disc(b, 0, .080, .010, .024, .0075, BD, 16); b.at(0, .080, .020, 0, m => m.lathe(0, 0, [[.0080, 0], [.0125, .006], [.0140, .024], [.0120, .042], [.0060, .050], [.0005, .052]], S(0x3a1d0e, P.wood, .30), 20, 1), PI / 2); return b; }),
    opin: () => mesh('w_opin', () => { const b = new MB(); disc(b, 0, 0, -.010, .030, .0062, STL, 16); dome(b, 0, 0, .030, .0150, .012, RED); disc(b, 0, 0, .027, .031, .0150, RED, 24); return b; }),
    /* the frame: green paint over iron, with a window for each of the bars */
    cframe: () => mesh('w_cframe', () => {
      const b = new MB(); b.box(0, -.53, .004, 1.10, 1.00, .020, GRN, .006); for (const s of [-1, 1]) { b.box(s * .545, -.555, .030, .030, 1.05, .070, IR, .006); } b.box(0, .455, .030, 1.12, .040, .080, IR, .008); b.box(0, -.560, .030, 1.12, .040, .080, IR, .008); b.box(0, -.270, .020, 1.06, .016, .030, IR, .004); for (const x of [-.505, .505]) for (let i = 0; i < 6; i++) dome(b, x, -.48 + i * .18, .014, .0085, .005, IR);
      for (let j = 0; j < 4; j++) { const y = BRY(j); b.box(-.075, y - .030, .0165, .80, .060, .006, HO, .003); for (const e of [-.032, .030]) b.box(-.075, y + e - .002, .024, .80, .005, .018, BD, .001); /* the keep it goes into */ b.box(.276, y - .034, .034, .034, .068, .042, STL, .004); b.box(.257, y - .017, .034, .006, .034, .016, HO, .001); b.rect([.415, y - .034, .0150], [.096, 0, 0], [0, .068, 0], [0, 0, 1], S(0xffffff, P.atlas, .5), AT[['p_c1', 'p_c2', 'p_c3', 'p_ct'][j]]); }
      /* slots for the levers, and a collar where each goes through */ for (let i = 0; i < 4; i++) { b.box(BRX(i), -.520, .0155, .026, .235, .004, HO, .002); b.box(BRX(i), .418, .050, .044, .030, .030, IR, .004); } disc(b, .395, -.400, .012, .050, .024, IR, 22); b.rect([.300, -.300, .0150], [.190, 0, 0], [0, .0226, 0], [0, 0, 1], S(0xffffff, P.atlas, .5), AT.p_cgo); return b;
    }),
    cbar: () => mesh('w_cbar', () => { const b = new MB(); b.box(0, -.014, 0, .620, .028, .010, S(0xb9923e, P.smooth, .24, { m: .45, e: .02 }), .003); b.box(.318, -.011, 0, .022, .022, .009, S(0xcaa452, P.smooth, .2, { m: .45 }), .003); for (let i = 0; i < 9; i++) b.box(-.28 + i * .07, .0005, .0053, .0030, .0110, .0006, BD, .0002); return b; }),
    cflag: f => mesh('w_cflag' + (f ? 1 : 0), () => { const b = new MB(); disc(b, 0, 0, -.018, .002, .029, IR, 30); disc(b, 0, 0, .002, .006, .025, f ? S(0xeee8d2, P.smooth, .3, { e: .22 }) : S(0xa01c12, P.smooth, .3, { e: .12 }), 30); b.at(0, 0, .0064, 0, m => m.box(0, -.017, 0, .0085, .034, .001, f ? S(0x1e6a3c, P.smooth, .4, { e: .1 }) : S(0xeee8d2, P.smooth, .4), .0003), 0, f ? 0 : PI / 2); return b; }),
    /* a lever: the grip at the bottom, and on its rod a boss for every bar it has hold of */
    clever: mk => mesh('w_clever' + mk, () => { const b = new MB(); b.rod([0, .04, 0], [0, .835, 0], .0085, .0085, STL, 12); for (let j = 0; j < 4; j++) if (mk >> j & 1) { const y = BRY(j) + .400; disc(b, 0, y, -.026, .012, .0155, BD, 22); dome(b, 0, y, .010, .0230, .014, S(0xe0b45c, P.smooth, .2, { m: .35, e: .05 })); } b.loft([[-.066, .0130], [-.060, .0175], [-.020, .0185], [.020, .0150], [.044, .0125]].map(([y, r]) => ({ p: [0, y, .004], r: [r, r], u: [0, 0, 1], v: [1, 0, 0], st: RED })), 18, 3); b.box(0, -.010, -.020, .010, .030, .030, IR, .003); return b; }),
    cwheel: () => mesh('w_cwheel', () => { const b = new MB(); hoop_(b, 0, 0, .016, .076, .0095, RED, 2, 40, 9); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; b.rod([0, 0, .014], [Math.cos(a) * .074, Math.sin(a) * .074, .016], .0070, .0058, RED, 9); } disc(b, 0, 0, 0, .028, .0185, IR, 22); dome(b, 0, 0, .028, .0125, .007, BR); b.rod([.054, .054, .020], [.054, .054, .062], .0070, .0070, STL, 10); b.ball(.054, .054, .064, .0115, IR, 14, 10); return b; })
  });
}
