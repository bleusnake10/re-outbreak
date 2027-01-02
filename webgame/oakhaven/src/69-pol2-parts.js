/* ---------- act two, the other way down: what moves there, and what moves when you are not looking ---------- */
const TUN = { w: 2.62, y: -1.05, l: 8 };
Object.assign(Dyn, {
  /* one length of the line. It goes by, and then it goes by again */
  tunn: () => mesh('b_tunn', () => {
    const b = new MB(), { w, y, l } = TUN, con = S(0x4c4a42, P.concrete, .92), dk = S(0x3a3932, P.concrete, .9), ir = S(0x3a3430, P.metal, .55, { m: .45 }), rl = S(0x8a8e88, P.metal, .26, { m: .6 }), tie = S(0x2a2118, P.wood, .85), rg = mulberry(91); vaultZ(b, w, 1.45, 3.75, 0, l, con, 18); for (const s of [-1, 1]) { const A = [[s * w, y, 0], [s * w, y, l], [s * w, 1.45, l], [s * w, 1.45, 0]].map(p => b.vert(p, [-s, 0, 0], con)); s > 0 ? b.quad(...A) : b.quad(A[3], A[2], A[1], A[0]); }
    for (let i = 0; i < 4; i++) { const z = .2 + i * 2, P_ = [[-w + .05, y, z], [-w + .05, 1.45, z]]; for (let a = 1; a < 14; a++) P_.push([-Math.cos(a * PI / 14) * (w - .05), 1.45 + Math.sin(a * PI / 14) * 2.25, z]); P_.push([w - .05, 1.45, z], [w - .05, y, z]); b.pipe(P_, .085, dk, 7); }
    b.rect([-w, y, 0], [2 * w, 0, 0], [0, 0, l], [0, 1, 0], S(0x3e3a32, P.crust, .95)); for (let i = 0; i < 13; i++) b.box(0, y, .3 + i * l / 13, 2.3, .11, .22, tie, .012); for (const s of [-1, 1]) { b.box(s * .72, y + .10, l / 2, .13, .025, l, ir, .004); b.box(s * .72, y + .12, l / 2, .030, .09, l, ir, .004); b.box(s * .72, y + .20, l / 2, .066, .036, l, rl, .008); } for (let i = 0; i < 40; i++) { const r = .03 + rg() * .05; b.ball((rg() - .5) * 2 * w * .94, y + .01, rg() * l, r, dk, 7, 5, .7); }
    for (const [s, yy, r, c] of [[1, 1.12, .036, 0x191a1a], [1, 1.02, .024, 0x3a2018], [1, .93, .030, 0x1c2224], [-1, 1.30, .060, 0x4a4438], [-1, .96, .030, 0x191a1a]]) b.pipe([0, 1, 2, 3, 4].map(i => [s * (w - .09 - r), yy - (i % 2) * .035 * (r < .05), i * l / 4]), r, S(c, P.smooth, .6), 8); for (const s of [-1, 1]) for (const z of [0.01, 2, 4, 6]) b.box(s * (w - .06), .84, z, .12, .55, .05, ir, .006);
    b.box(w - .10, 1.66, 4, .18, .34, .24, ir, .02); b.box(w - .21, 1.69, 4, .08, .26, .17, LAMP(0xffcf90, 6.5), .03); for (const e of [-.06, 0, .06]) b.rod([w - .256, 1.66, 4 + e], [w - .256, 1.98, 4 + e], .005, .005, ir, 6); for (let i = 0; i < 4; i++) { const z = rg() * (l - .8), h = .5 + rg() * 1.2, s = i % 2 ? 1 : -1, A = [[s * (w - .004), 1.3 - h, z], [s * (w - .004), 1.3 - h, z + .2 + rg() * .3], [s * (w - .004), 1.4, z + .25 + rg() * .2], [s * (w - .004), 1.4, z]].map(p => b.vert(p, [-s, 0, 0], S(0x5c5444, P.concrete, .45))); s > 0 ? b.quad(...A) : b.quad(A[3], A[2], A[1], A[0]); } return b;
  }),
  /* the car behind. v 1: after he has come in */
  carb: v => mesh('b_carb' + v, () => {
    const b = new MB(), rg = mulberry(41 + v), W = CAR.W, E = CAR.L / 2, st = S(0x56605c, P.metal, .5, { m: .35 }), jar = [0x5a3a14, 0x28443a, 0x6a4a1a, 0x3c4a52], gl = (m, x, y, z, s, i) => m.at(x, y, z, i, q => q.lathe(0, 0, [[.045, 0], [.050, .01], [.050, .13], [.022, .17], [.018, .20], [.022, .205], [.022, .22], [.001, .22]], S(jar[i % 4], P.smooth, .12, { m: .2 }), 16, 1), 0, 0, s); wagon_(b, 1, v);
    const rack = (m, l, full) => { for (const x of [-l / 2, l / 2]) for (const z of [-.12, .12]) m.box(x, 0, z, .030, 1.72, .030, st, .004); for (const y of [.10, .62, 1.14, 1.66]) { m.box(0, y, 0, l, .022, .27, st, .004); if (full && y < 1.5) for (let x = -l / 2 + .10; x < l / 2 - .08;) { if (rg() < .45) { gl(m, x, y + .022, (rg() - .5) * .08, .8 + rg() * .5, (rg() * 9) | 0); x += .13; } else { const w = .12 + rg() * .20, h = .18 + rg() * .18; if (x + w > l / 2 - .03) break; m.box(x + w / 2 - .05, y + .022, 0, w, h, .23, S([0x6a6450, 0x3c4a4c, 0x7a6a48, 0x50392a][(rg() * 4) | 0], P.cloth, .9), .006); if (rg() < .7) m.box(x + w / 2 - .05, y + .022 + h * .5, .1165, w * .55, h * .24, .002, S(0xb8b09a, P.smooth, .8), 0); x += w + .02; } } } };
    if (!v) { for (const [s, z, l] of [[-1, -2.35, 1.5], [-1, .2, 1.5], [1, 2.1, 1.3]]) b.at(s * (W - .17), 0, z, s * -PI / 2, m => rack(m, l, 1)); b.at(-.98, 0, E - .62, 0, m => fcase_(m, 1.16, .92, 1.34, 3, { plain: 1 })); b.at(.36, 0, E - .60, .03, m => fcase_(m, 1.12, .88, 1.06, 9, { plain: 1 })); b.at(1.34, 0, E - .56, 0, m => fcase_(m, .62, .84, .74, 4)); b.at(.34, 1.06, E - .62, .2, m => fcase_(m, .74, .56, .40, 6)); { const A = AT.b_car3, h = .78 * (A[3] - A[1]) / (A[2] - A[0]); b.rect([-.60, .78, E - 1.084], [-.78, 0, 0], [0, h, 0], [0, 0, -1], S(0xffffff, P.atlas, .7, {}), A); } }
    else { b.at(-W + .30, .16, -2.9, PI / 2 + .12, m => rack(m, 1.5, 0), -1.28, .10); b.at(W - .34, .14, -3.0, -PI / 2 + .5, m => rack(m, 1.3, 0), -1.36, -.1); for (let i = 0; i < 46; i++) { const x = (rg() - .5) * 3.3, z = -E + .3 + rg() * (2 * E - .5), l = .16 + rg() * .55; b.at(x, .012 + rg() * .03, z, rg() * TAU, q => q.box(0, 0, 0, l, .022, .05 + rg() * .09, S([0x604a32, 0x6c5636, 0x4a3822][i % 3], P.plank, .8), .004), (rg() - .5) * .12, (rg() - .5) * .25); } for (let i = 0; i < 9; i++) b.at((rg() - .5) * 3, .045, -E + .5 + rg() * 5, rg() * TAU, q => gl(q, 0, 0, 0, .9, i), PI / 2); for (let i = 0; i < 16; i++) { const a = rg() * TAU, x = (rg() - .5) * 3.1, z = -E + .4 + rg() * 7, w = .2, h = .28, c = Math.cos(a), s = Math.sin(a); b.rect([x, .008 + i * .0006, z], [c * w, 0, s * w], [-s * h, 0, c * h], [0, 1, 0], S(0xa8a08c, P.smooth, .9)); } }
    return b;
  }),
  brkw: () => mesh('b_brkw', () => { const b = new MB(), ir = S(0x8a2a1a, P.metal, .42, { m: .3 }), dk = S(0x2a3132, P.metal, .46, { m: .45 }); hoop_(b, 0, 0, 0, .215, .0165, ir, 1, 40, 10); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; b.rod([Math.cos(a) * .035, -.012, Math.sin(a) * .035], [Math.cos(a) * .205, 0, Math.sin(a) * .205], .013, .010, ir, 10); } b.rod([0, -.045, 0], [0, .022, 0], .046, .040, ir, 22); b.rod([0, .022, 0], [0, .040, 0], .020, .018, dk, 6); b.rod([.205, .010, 0], [.205, .028, 0], .016, .016, dk, 12); b.rod([.205, .028, 0], [.205, .125, 0], .0145, .0125, S(0x6a4a26, P.wood, .4), 14); return b; }),
  /* an inch and a half of steel, with a ring on it */
  cpin: () => mesh('b_cpin', () => { const b = new MB(), st = S(0x7c807a, P.metal, .30, { m: .6 }); b.rod([0, -.36, 0], [0, .040, 0], .034, .034, st, 22); b.rod([0, .040, 0], [0, .062, 0], .052, .050, st, 24); b.rod([-.030, .078, 0], [.030, .078, 0], .010, .010, st, 10); hoop_(b, 0, .135, 0, .062, .0095, st, 2, 26, 8); return b; }),
  /* two yards of inch-and-a-half bar. v: what has been done to it so far; 9, when he had finished with it */
  dbar: v => mesh('b_dbar' + v, () => { const b = new MB(), h = [0, .022, .060, .115, .185][v] ?? .52, st = S(0x8a3a22, P.metal, .46, { m: .3 }), br = S(0x8a8c86, P.metal, .30, { m: .6 }), L = .97 - h * h * .9, R_ = []; for (let i = 0; i <= 26; i++) { const u = -1 + i / 13, x = u * L, z = h * (1 - Math.abs(u) ** (v > 5 ? 1.15 : 1.5)); R_.push({ p: [x, 0, z], r: [.025, .025], u: [0, 1, 0], v: [0, 0, 1], k: 24, st: Math.abs(u) > .90 || v > 2 && Math.abs(u) < .10 ? br : st }); } b.loft(R_, 12, 1); return b; }),
  carlamp: () => mesh('b_carlamp', () => { const b = new MB(); b.hose([[0, 0, 0], [0, -.10, 0], [0, -.26, 0]], .007, mats.black, 7); b.lathe(0, 0, [[.012, -.24], [.030, -.255], [.040, -.285], [.128, -.335], [.132, -.345], [.120, -.338], [.036, -.300], [.001, -.296]], S(0x2c4448, P.metal, .4, { m: .25 }), 26, 0); b.ball(0, -.345, 0, .040, LAMP(0xffd6a0, 8), 14, 10, 1.15); for (let i = 0; i < 3; i++) { const a = i * PI / 3, c = Math.cos(a) * .070, s = Math.sin(a) * .070; b.pipe([[c, -.33, s], [c * .95, -.39, s * .95], [c * .4, -.425, s * .4], [-c * .4, -.425, -s * .4], [-c * .95, -.39, -s * .95], [-c, -.33, -s]], .0032, mats.steel, 6); } return b; }),
  bookbay: () => mesh('b_bookbay', () => { const b = new MB(); bookbay_(b, BOOKW, 40); return b; })
});

/* where the lamps hang in the train. The third goes with the car behind */
const CLAMP = [[0, -6.9], [0, -2.5], [0, 4.2]];
/* V.cz: how far the car behind has been left behind. V.cv: how fast the one in front is going, 0 to 1 */
const carDraw_ = (sc, add, V, F, T, dt, time, lit) => {
  const cz = V.cz || 0, v = V.cv ?? 1, tz = T.tz = ((T.tz || 0) + v * 8.6 * dt) % TUN.l, far = F.pin, jolt = T.jo = damp(T.jo || 0, Fx.shake || 0, 3, dt); for (let i = -2; i < (far ? 7 : 3); i++) { const z = i * TUN.l + tz; add(Dyn.tunn(), M4.trs(0, 0, z), { noShadow: 1, noRefl: 1 }); const d = Math.abs(z + 4 - (far ? 1 : 0)); if (d < 7.5) lit(1.95, 1.72, z + 4, 4.6, [1.9, 1.35, .72].map(c => c * smooth(7.5, 2, d))); }
  const sh = .006 * v * Math.sin(time * 31), M = M4.trs(0, sh * .5 + .004 * Math.sin(time * 7.3) * v, CAR.zc + cz, 0, 0, .006 * Math.sin(time * 5.1) * v); if (!F.cgone) { add(Dyn.carb(F.cburst ? 1 : 0), M); }
  CLAMP.forEach(([x, z], i) => { if (i === 2 && F.cgone) return; const w = .05 * v * Math.sin(time * 2.1 + i) + .09 * v * Math.sin(time * 1.37 + i * 2) + jolt * .5 * Math.sin(time * 6 + i), w2 = .04 * v * Math.sin(time * 1.9 + i * 3) + jolt * .3 * Math.sin(time * 5.1), Z = z + (i === 2 ? cz : 0), e = i === 2 && F.cburst ? .35 + .65 * (Math.sin(time * 23) + Math.sin(time * 9.1) > .2 ? 1 : .2) : 1 - .5 * jolt * (Math.sin(time * 50) > 0 ? 1 : 0), L = M4.trs(x, 2.86, Z, w2, 0, w), p = M4.pt(L, 0, -.44, 0); add(Dyn.carlamp(), L, { noShadow: 1 }); /* the light is at his end */ const q = i === 2 ? e : i ? e * .50 : e * .34; lit(p[0], p[1], p[2], i === 2 ? 5.6 : 4.4, [2.6 * q, 1.80 * q, .92 * q]); });
  T.bw = damp(T.bw || 0, (V.brk || 0) * 5.2, 9, dt); add(Dyn.brkw(), M4.trs(CAR.wheel[0], 1.0, CAR.wheel[1], 0, -T.bw)); if (!F.pin) { const sl = V.slack > 0 ? 1 : 0, r = T.pn = damp(T.pn || 0, V.pinUp || 0, 14, dt); add(Dyn.cpin(), M4.trs(CAR.pin[0], .004 + .34 * r + (sl ? .004 * Math.abs(Math.sin(time * 19)) : 0), CAR.pin[1], 0, .5 + .1 * sl * Math.sin(time * 11))); }
};

/* ---------- everything in Elena's half of the night that is not where it was a second ago ---------- */
SCN.brandt.draw = (r, sc, add, dt, time) => {
  const V = G.v, sh = Intro.shot, F = sh && sh.fl ? { ...G.flags, ...sh.fl } : G.flags, T = this_, t = sh ? Intro.t : 0, tz = V.tz, lit = (x, y, z, rad, c) => sc.lights.unshift({ x, y, z, r: rad, h: 0, c }); if (!V.cd) return;
  /* the station and the white passage are where they were for Marcus. In one picture the train is leaving */
  if (sh && F.b_roll) { V.tz = .26 * t * t; for (const k of Intro.kept || []) if (k[2].room === r) { k[2].z0 ??= k[2].z; k[2].z = k[2].z0 - V.tz; } } SCN.hale.draw(r, sc, add, dt, time); V.tz = tz;

  /* four hundred books, all at once */
  if (r === 'p_chief' && F.books) { const k = F.b_slide ? smooth(.5, 3.6, t) : 1; add(Dyn.bookbay(), M4.trs(BOOKC[0] + .36 * smooth(0, .32, k), 0, BOOKC[1] + BOOKW * smooth(.28, 1, k), 0, PI / 2, 0)); lit(-4.0, 1.6, 1.0, 2.2, [.22, .30, .28]); if (F.b_burn) { const q = 1 + .22 * Math.sin(time * 13) + .16 * Math.sin(time * 29); lit(-1.45, 1.35, -1.0, 4.8, [3.4 * q, 1.5 * q, .42 * q]); } }

  /* a ton of steel, on two chains, in a foot of water */
  if (r === 'p_sewer') {
    const w = Math.sin(time * 1.4) * .006, yo = V.flood + w, yi = V.fl2 + w, g = F.b_up4 ? 1 : F.b_up3 ? smooth(.5, 5.2, t) : V.gate || 0, zl = BULK + .235, by = .02 + g * 2.15, top = by + 2.19, jt = g > 0 && g < 1 ? Math.sin(time * 41) * .002 : 0;
    add(Dyn.water(5, 12.2, 'dr_o', 0x18211d), M4.trs(0, yo, 2.9)); add(Dyn.water(5, 5.8, 'dr_i', 0x18211d), M4.trs(0, yi, -6.1)); sc.reflY = sc.eye[2] < BULK ? yi : yo; add(Dyn.leaf(), M4.trs(jt, by, zl)); for (const s of [-1, 1]) if (top < 2.80) add(Dyn.strand(), span_([s * .62, top, zl + .03], [s * .62, 2.86, BULK + .33]));
  }

  /* she let go of it when she fell, and it stopped at the edge */
  if (r === 'n_cold' && F.b_cas && !F.b_case) add(itemMesh('gcase'), M4.trs(CEDGE_[0], .035, CEDGE_[1] + .12, .10, .55, -.16, 1.3));

  /* across the door, in two brackets. Before that it stands beside it, and afterwards it is no use to anybody */
  if (r === 'n_freight') {
    const q = F.b_bar && V.barM ? 1 - V.barT / V.barM : 0; if (F.b_bar && V.baN > (T.baN ?? 9)) T.baJ = 1; T.baN = V.baN ?? 9; const j = T.baJ = damp(T.baJ || 0, 0, 9, dt), w = (.010 + .022 * q) * j * Math.sin(time * 70);
    add(Dyn.dbar(F.b_broke ? 9 : F.b_bar ? Math.min(4, Math.max(0, Math.floor((q - .34) * 7))) : 0), F.b_broke ? M4.trs(-2.55, .026, -3.75, 0, .7, 0) : F.b_bar ? M4.trs(-3.2, 1.085 + w * .6, -4.862 + .035 * j * (.4 + q), 0, w * .3, w * .5) : M4.trs(-4.30, .965, -4.80, 0, 0, PI / 2 - .05));
  }

  if (r === 'n_ctrl') { const q = F.call || V.ringT > 0 ? .7 + .3 * Math.sin(time * 9) * Math.sin(time * 5.3) : .45; lit(RBUT_[0], 1.12, RBUT_[1] - .42, 1.1, [1.3 * q, .78 * q, .30 * q]); }

  if (r === 'n_car') {
    /* the car behind, on its way back down the hill, with him in it */
    const W = sh && F.pin ? { ...V, cz: F.c_off ? 2.4 + 2.1 * t + .75 * t * t : .05 + .30 * Math.max(0, t - 2.0) ** 2 } : V; carDraw_(sc, add, W, F, T, dt, time, lit); if (sh && F.pin) for (const f of G.foes) if (f.tmp && f.ty === 'mother') f.z = f.z0 === undefined ? (f.z0 = f.z) : f.z0 + W.cz;
    /* there were four drums of fuel at the end of that platform */
    if (F.c_bang) { const a = smooth(1.5, 1.72, t) * (1 - smooth(1.9, 4.6, t)), q = a * (1 + .15 * Math.sin(time * 31)); if (a > .01) { const w = z => smooth(0, .35, t - 1.5 - (46 - z) * .006); lit(0, .9, 8, 15, [3.0 * q * w(8), 1.3 * q * w(8), .36 * q * w(8)]); lit(0, 1.1, 20, 17, [5.2 * q * w(20), 2.3 * q * w(20), .6 * q * w(20)]); lit(0, 1.2, 33, 17, [8 * q, 3.7 * q, 1.0 * q]); lit(0, 1.2, 43, 14, [12 * q, 6.2 * q, 1.9 * q]); } }
    /* afterwards */
    if (G.mode === 'end') {
      const on = F.thon ? 1 : 0, seat = (a, x, z, y, st, o) => a && Object.assign(a, { room: r, x, z, y: 0, yaw: y, st, sp: 0, stn: 0, by: null, aim: 0, lean: 0, look: null, act: 1, tr: null, ...o }), own = id => { const a = G.party.find(q => q.id === id); return a && a.saved && !a.fell ? a : null; };
      /* the bench has an arm in the middle */ seat(npc('maya'), -1.37, -3.42, PI / 2 - .12, 'sit', { t: 0 }); if (on) seat(npc('theo'), -1.37, -3.86, PI / 2 + .05, 'sit', { t: 0 }); seat(own('elena'), -1.37, -2.74, PI / 2 + .22, 'sit', { eq: 'own' }); seat(own('marcus'), -.62, -1.36, PI + .30, 'free', { eq: 'own' }); let n = 0; for (const a of G.party) if (a.saved && !a.fell && !['elena', 'marcus'].includes(a.id)) seat(a, .95, -2.0 - .8 * n++, -PI / 2 - .4, 'free', { eq: 'own' });
    }
  }
  T.lg = G; T.sh_ = sh;
};
SCN.brandt.mother = moundDraw_;
SCN.brandt.warm = () => [...SCN.hale.warm(), () => { Dyn.bookbay(); Dyn.leaf(); Dyn.strand(); Dyn.water(5, 12.2, 'dr_o', 0x18211d); Dyn.water(5, 5.8, 'dr_i', 0x18211d); }, () => Mound.ready() && Mound.mesh(), () => Mound.ready() && Mound.limb(), () => Giant.heart('mother'), () => Dyn.tunn(), () => Dyn.carb(0), () => Dyn.carb(1), () => { Dyn.brkw(); Dyn.cpin(); Dyn.carlamp(); }];

/* what is in the air */
{
  const was = ROOMS.p_chief.scr; ROOMS.p_chief.scr = (put, sc, t, flame) => { if (was) was(put, sc, t, flame); const sh = Intro.shot; if (!sh || !sh.fl || !sh.fl.b_burn) return; flame(-1.75, .80, -1.10, .46, 12, 5); flame(-1.25, .80, -.95, .40, 11, 36); flame(-1.0, .02, -.30, .34, 9, 67); };
  ROOMS.n_car.scr = (put, sc, t) => {
    const V = G.v, sh = Intro.shot, F = sh && sh.fl ? { ...G.flags, ...sh.fl } : G.flags, v = V.cv ?? 1, h = i => { const q = Math.sin(i * 12.9898) * 43758.5453; return q - Math.floor(q); }; moundAir_(put, t);
    /* the brake, when somebody is on it */ if ((V.brk || 0) > .25 && v > .1 && !F.pin) for (let i = 0; i < 22; i++) { const q = (t * 2.3 + h(i)) % 1 * .34, s = i % 2 ? 1 : -1; put(s * 1.62 - s * h(i + 9) * .2, .02 + q * (1.4 + h(i + 3)) - 4.9 * q * q, -.35 + q * (5 + 4 * h(i + 5)), .008, [3.4, 1.7, .5], .9 * (1 - q / .34), 0, .2, .9, 1); }
    /* the line behind, once there is nothing on it */ if (F.pin) for (let i = 0; i < 10; i++) { const q = (t * .22 * (.3 + v) + h(i)) % 1; put((h(i + 2) - .5) * 3.4, .2 + h(i + 5) * 1.8, 1 + q * 26, .5 + q * 1.2, [.055, .060, .058], .22 * (1 - q), i, 0, 0, 2); }
    if (F.c_bang) { const u = Intro.t - 1.5, a = smooth(0, .18, u) * (1 - smooth(.9, 3.9, u)); if (u > 0 && a > .005) { /* it fills the tunnel from one side to the other, and then it comes along it */ for (let i = 0; i < 34; i++) { const g = h(i), r = Math.sqrt(h(i + 40)) * 2.1 * smooth(0, .5, u + .15), an = h(i + 80) * TAU + u * (g - .5), z = 50 - u * (2 + 5 * h(i + 21)), hot = Math.max(0, 1 - u * (.55 + .5 * g)), y = .9 + Math.sin(an) * r * .82 + u * .12; put(Math.cos(an) * r, Math.max(-.6, y), z, .55 + .85 * g + u * .30, [.35 + 3.3 * hot, .10 + 1.5 * hot * hot, .04 + .5 * hot ** 4], a * (.34 + .3 * h(i + 7)), i, 0, 0, 2); if (i < 14) put(Math.cos(an) * r * .8, Math.max(-.5, y), z - .4, .55 + .5 * h(i + 3), [3.0 * hot, 1.25 * hot, .30 * hot], a * .5, i * 3, u * 2 + g, 0, 5); } put(0, 1.0, 46, 5.2, [1.5, .62, .16], a * .30, 0, 0, 0, 0); } const b = smooth(3.0, 4.6, Intro.t); for (let i = 0; i < 12; i++) { const q = (t * .5 + h(i)) % 1; put((h(i + 2) - .5) * 4, .2 + h(i + 5) * 2.4, 22 - q * 20, .8 + q * 1.4, [.16, .10, .06], .24 * b * Math.sin(q * PI), i, 0, 0, 2); } }
  };
}

/* ---------- what is not where it was ---------- */
SHIFTS.brandt = [
  { id: 'chair1', r: 'p_squad', at: [2.6, 1.6], snd: 'creak', say: ['That chair was at the desk. It’s facing the door now.'] },
  { id: 'sheet1', r: 'p_cells', at: [2.55, 1.95], say: ['There was somebody under that sheet.'] },
  { id: 'trol1', r: 'n_cold', at: [-4.5, -8.3], say: ['That one is sitting up. It was lying down, and it was frozen.'] },
  { id: 'trol2', r: 'n_cold', at: [-4.5, -8.3], of: 'trol1', say: ['It has got down. Where does one go, from in here?'] },
  { id: 'bed2', r: 'n_ward', at: [.1, 2.3], when: () => false, say: ['There was somebody in that bed.'] },
  { id: 'tel1', r: 'n_spine', at: [2.9, .6], snd: 'pickl', say: ['That receiver was hanging off. Somebody has put it back.'] },
  { id: 'frt1', r: 'n_freight', at: [-1.9, -2.2], do: V => { V.nxl = 'w_merc'; }, say: ['There were two of them on the floor in here. There’s one.', 'Somebody has got up, and gone for a walk.'] }
];
LAMPS_.brandt = [['p_arms', -1, .6], ['p_squad', 2.3, -.6]];
CALLS_.brandt = [
  { id: 'desk', r: 'p_hall', at: [1.72, -3.66], near: 1.9, t: 40, who: 'The receiver', s: '“Swift Couriers. We’ve got one for the police station, for Miss Brandt. It says that it’s from her brother. Is she in?”', then: ['Nobody has dialled that. The wire’s cut. Look at it.', 'Put it down. Whoever that is, put it down.'] },
  { id: 'two', r: 'n_ward', at: [-5.15, -2.55], near: 1.9, t: 30, who: 'The receiver', s: '“Sister? It’s only number two. Might we have some more water down here? There are rather a lot of us now.”', then: ['How many is rather a lot?', 'Don’t say anything. He’ll know that there’s somebody here.'] }
];
PHONES_.n_ward = PHONES_.l_ward;
Object.assign(UNDER, { p_cable: 'stepc', p_sewer: 'stepw', n_hang: 'stepc', n_ward: 'step', n_freight: 'stepc', n_car: 'stepb' });
