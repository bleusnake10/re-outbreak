/* ---------- act one: what moves in Blackwood House, and what moves when you are not looking ---------- */
/* a thing one metre long, and one metre to each side, along +z: stretched from here to there, so thick at the end */
const strut_ = (a, b, r, k = 1) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1e-5, n = d.map(v => v / l), x = v3_.n(v3_.x(Math.abs(n[1]) > .96 ? [1, 0, 0] : [0, 1, 0], n)), y = v3_.x(n, x); return new Float32Array([x[0] * r, x[1] * r, x[2] * r, 0, y[0] * r, y[1] * r, y[2] * r, 0, d[0] * k, d[1] * k, d[2] * k, 0, a[0], a[1], a[2], 1]); };
const NOMOVE = M4.trs(0, 0, 0), rope_ = (a, b, sag, n, f = .02) => hang_(a, b, sag, n, 0).map(p => [p[0], Math.max(f, p[1]), p[2]]);
/* which way a mirror has to face for the light to leave it the way it does: half way between where it comes from and where it goes */
const mface_ = (V, i) => { const p = i ? [CMIR_[i][0] - CMIR_[i - 1][0], CMIR_[i][1] - CMIR_[i - 1][1]] : [1.6, -1.9], l = hyp(p[0], p[1]), o = mdir_(V.mir[i]), x = o[0] - p[0] / l, z = o[1] - p[1] / l; return hyp(x, z) < .05 ? Math.atan2(p[1], -p[0]) : Math.atan2(x, z); };

SCN.estate.draw = (r, sc, add, dt, time) => {
  const V = G.v, sh = Intro.shot, F = sh && sh.fl ? { ...G.flags, ...sh.fl } : G.flags, T = this_, fresh = sh && sh !== T.sh_ || T.lg !== G, ease = (k, v, q) => { const o = T['l' + k]; return T['l' + k] = o === undefined || fresh ? v : damp(o, v, q, dt); }, clear = (m, M) => sc.trans.push({ mesh: m, m: M }), glow = (m, M) => sc.trans.push({ mesh: m, m: M, add: 2 }); if (!V.mir) return;
  if (F.flash && sh) { const t = Intro.t, v = t > .5 && t < .62 ? .8 : t > .78 && t < 1.7 ? 1 - (t - .78) / .95 : t > 4.1 && t < 4.22 ? .6 : 0; if (v > 0) G.light = Math.max(G.light || 0, v); }

  if (r === 'e_drive') {
    const n = npc('moss'); if (n && n.room === r && n.st !== 'gone' && n.rig && !F.mossgone && !(sh && sh.none)) { const W = n.rig.W[J.hR], M = M4.mul(W, M4.trs(0, -.06, .03, 0, -PI / 2, 0)), p = M4.pt(M, .6, 0, 0); add(Dyn.droplamp(), M); sc.lights.unshift({ x: p[0], y: Math.max(.2, p[1]), z: p[2], r: 3.0, h: 0, c: [2.0, 1.7, 1.15] }); }
    if (F.mossgone) { add(Dyn.droplamp(), M4.trs(-5.3, .012, 2.7, 0, 2.5, 0)); const k = .85 + .15 * Math.sin(time * 31) * Math.sin(time * 4.3); sc.lights.unshift({ x: -5.62, y: .16, z: 2.46, r: 2.3, h: 0, c: [2.3 * k, 1.9 * k, 1.25 * k] }); }
  }

  if (r === 'e_hall') {
    const t = sh && sh.fl && sh.fl.chandcut ? sh.fl.chandown ? 9 : Intro.t : F.chandcut && !F.chandown ? G.t - V.chandT : F.chandown ? 9 : -1, up = Math.max(0, 5.35 - 4.9 * Math.max(0, t) ** 2);
    if (F.chandown && t > 1) add(Dyn.chandd(), M4.trs(.04, .30, 1.62, .09, .7, -.07)); else { const k = t > 0 ? 3.5 : 1; add(Dyn.chand(), M4.trs(0, Math.max(.35, up), 1.6, .012 * k * Math.sin(time * .7), .2 + .03 * Math.sin(time * .23), .010 * k * Math.cos(time * .6))); }
    /* what is left of its lamps, going out */ { const q = sh && sh.fl && sh.fl.chandown ? Intro.t : F.chandown && V.chandT !== undefined ? G.t - V.chandT - 1 : 9; if (q >= 0 && q < 5) { const k = (1 - q / 5) * (.55 + .45 * Math.sin(time * 37) * Math.sin(time * 9.1)); for (const [x, y, z] of [[.7, .9, 2.1], [-.8, .8, 1.1]]) sc.lights.unshift({ x, y, z, r: 5.5, h: 0, c: [4.4 * k, 2.7 * k, 1.1 * k] }); } }
    add(Dyn.cleat(), M4.trs(1.35, 4.10, -6.92)); if (!F.chandcut) { cord_(add, NOMOVE, [[1.36, 4.17, -6.865], [1.34, 6.2, -6.84], [1.30, 8.42, -6.76]], .0085, Dyn.rope1(), { noShadow: 1 }); cord_(add, NOMOVE, hang_([1.30, 8.42, -6.76], [0, 8.63, 1.6], .22, 9, 0), .0085, Dyn.rope1(), { noShadow: 1 }); }
    if (F.chain) add(Dyn.chainlock(), M4.trs(0, 1.10, 6.885, 0, PI, 0));
  }

  if (r === 'e_dine') {
    for (const f of G.foes) if (f.tied && f.room === r) { const j = f.jolt ? .012 * Math.sin(time * 37) * f.jolt : 0; add(Dyn.ties(f.seat % 3), M4.trs(f.x + j, 0, f.z, 0, f.yaw)); }
    if (!F.gun) add(itemMesh('coach'), M4.trs(3.00, .665, .03, 0, PI / 2 + .12, .0));
  }

  if (r === 'e_cons') {
    const B = beamPath_(V), lit = B.n, P_ = B.P, q = .035 * (1 + .04 * Math.sin(time * 1.3)); CMIR_.forEach(([x, z], i) => { const a = mface_(V, i), o = T['m' + i], n = T['m' + i] = o === undefined || fresh ? a : o + angDiff(o, a) * (1 - Math.exp(-11 * dt)); add(Wk.mstand(), M4.trs(x, 0, z, 0, i * 1.1, 0)); add(Wk.mhead(i ? i % 2 : 2), M4.trs(x, MIRY, z, 0, n, 0)); });
    for (let i = 0; i < P_.length - 1; i++) { const a = P_[i], b = P_[i + 1]; glow(Wk.mbeam(), strut_(a, b, i ? q * .62 : q * 1.1)); glow(Wk.mbeam(1), strut_(a, b, i ? q * 2.0 : q * 3)); } for (let i = 1; i < P_.length; i++) { const e = P_[i], k = i === P_.length - 1 ? .12 : .085; glow(Wk.mglow(), M4.trs(e[0], e[1], e[2], 0, 0, 0, k)); if (i === P_.length - 1) sc.lights.unshift({ x: e[0] - Math.sign(e[0]) * .35, y: e[1], z: e[2] - (Math.abs(e[2]) > 4.5 ? Math.sign(e[2]) * .35 : 0), r: 2.6, h: 0, c: [.50, .66, .86] }); else if (i === lit) sc.lights.unshift({ x: e[0], y: e[1] + .3, z: e[2], r: 2.0, h: 0, c: [.24, .32, .42] }); }
    const M = M4.trs(5.462, MOTH_[1], MOTH_[2], 0, -PI / 2, 0), w = T.mw = F.mothopen ? T.mw === undefined || fresh ? G.t - V.mothT > 2 ? 1 : 0 : Math.min(1, (T.mw || 0) + dt / 2.1) : 0, wa = lerp(1.36, .04, smooth(0, 1, w)) + (F.mothopen ? .02 * Math.sin(time * .8) : .015 * Math.sin(time * .5)); add(Wk.mothb(), M); add(Wk.mothbody(), M); for (const s of [-1, 1]) add(Wk.mothw(s), M4.mul(M, M4.trs(s * .012, 0, .030, 0, -s * wa, 0)));
    if (!F.mothgot) { const C = M4.mul(M, M4.trs(0, 0, -.044)); add(Wk.vplate(1), C); add(Wk.vvine(1), C); }
    add(Dyn.pot(), F.pot ? M4.trs(4.86, .86, -2.02, 0, .6, 0) : M4.trs(5.06, .885, -2.40, .06, .2, .03)); if (!F.pot) add(itemMesh('owheel'), M4.trs(5.05, .864, -2.40, 0, .4, 0, 1.25));
  }

  if (r === 'e_study') { const o = F.safe ? 1 : 0, q = ease('sf', o, 2.6); add(Wk.safedoor(o ? 0 : 1), M4.trs(2.024, .15, -1.85, 0, -PI / 2 - q * 1.75)); if (!o) clear(Wk.lockglass(), M4.trs(1.984, .62, -1.605, 0, -PI / 2)); }

  if (r === 'e_bath' && V.fill > 0) {
    const y = poolLevel(V) + Math.sin(time * .9) * .006; add(Dyn.water(POOL.x1 - POOL.x0, POOL.z * 2, 'pool', 0x1c2a24), M4.trs((POOL.x0 + POOL.x1) / 2, y, 0)); if (V.fill > .25) sc.reflY = y; sc.pk += V.fill * 6 | 0;
    if (V.sk > 0 && V.fill < .995) clear(Dyn.gyre(), M4.trs(6.45, y + .016, .2, 0, -time * 1.7, 0, .95));
  }

  if (r === 'e_cellar') { add(Dyn.shade(F.power ? 1 : 0), M4.trs(-1.5, 2.16, -3.1)); add(Wk.board(), M4.trs(-1.6, 1.36, -3.832)); add(Dyn.fuseclip(), M4.trs(-.72, 1.11, -3.81)); }

  if (r === 'e_tank') {
    const M = M4.trs(0, 0, -2.4), k = F.tankgone ? 1 : 0; add(Dyn.bigtank(k), M); clear(Dyn.bigglass(k), M); TANKS_.forEach(([x, z], i) => { const b = V.tk && V.tk[i] ? 1 : 0, q = M4.trs(x, 0, z, 0, i * .7, 0); add(Dyn.smalltank(b), q); clear(Dyn.smallglass(b), q); });
    if ((F.tankgone || F.watchdown) && !F.watch) { add(Dyn.swatch(), M4.trs(1.7, .010, 1.1, 0, .7, 0)); if (sh && sh.fl && sh.fl.watchdown) sc.lights.unshift({ x: 1.95, y: .55, z: 1.35, r: 1.5, h: 0, c: [.95, .90, .75] }); }
    if (F.called && !F.liftin) sc.lights.unshift({ x: 4.6, y: 2.2, z: -5.5, r: 3, h: 0, c: [1.6, .9, .3].map(v => v * (.5 + .5 * Math.sin(time * 5))) }); if (F.liftin) sc.lights.unshift({ x: 4.6, y: 2.0, z: -5.3, r: 4.4, h: 0, c: [1.9, 2.1, 1.9] });
  }

  if (r === 'e_roof') {
    const A = apx_(), end = G.mode === 'end', w = [MAST_[0] + .5, .95, MAST_[1] + .35], c = V.cabP ? G.party[V.cabP - 1] : null;
    /* the cable: to a hand, or to a collar */
    const hand = c && c.room === r && c.rig ? c.rig.joint(J.hR, 0, -.07, .03) : null, neck = A && A.room === r && A.rig && F.hooked ? A.rig.joint(J.neck === undefined ? J.chest : J.neck, 0, .02, -.14) : null, e = hand || neck; if (e) { const d = Math.hypot(e[0] - w[0], e[1] - w[1], e[2] - w[2]); cord_(add, NOMOVE, rope_(w, e, .75 + Math.max(0, 9 - d) * .16, 22), .0125, Dyn.wire1(), {}); }
    /* when it is struck */
    const bt = sh && sh.fl && sh.fl.bolt ? Intro.t - .55 : V.boltT !== undefined ? G.t - V.boltT : 9; if (bt > 0 && bt < .62 && !end) { const f = bt < .12 || bt > .2 && bt < .36 || bt > .44 ? 1 : .25; G.light = Math.max(G.light || 0, f); add(Dyn.bolt((bt * 9 | 0) % 3), M4.trs(MAST_[0], 11.0, MAST_[1]), { noShadow: 1, noRefl: 1 }); const s = neck || (A && A.room === r ? [A.x, 1.9, A.z] : null); if (s) { add(Dyn.spark(), M4.trs(s[0], s[1], s[2], 0, 0, 0, .05 + .06 * f), { noShadow: 1 }); sc.lights.unshift({ x: s[0], y: s[1] + .1, z: s[2], r: 7, h: 0, c: [5 * f, 6 * f, 8 * f] }); } sc.lights.unshift({ x: MAST_[0], y: 5, z: MAST_[1], r: 12, h: 0, c: [3.4 * f, 4.2 * f, 6 * f] }); }
    /* and she comes round again */
    const H = end ? { x: PAD_[0], y: 0, z: PAD_[1], yaw: PI / 2, roll: 0, pitch: 0 } : heliPos_(V); if (H) {
      const M = M4.trs(H.x, H.y, H.z, H.pitch, H.yaw, H.roll); add(Dyn.helib(), M); add(Dyn.rotorh(), M4.mul(M, M4.trs(0, 2.80, -.15, 0, -time * 21, 0))); clear(Dyn.rotorb(), M4.mul(M, M4.trs(0, 2.90, -.15, 0, time * 3, 0)));
      if (H.y < 7) { const p = M4.pt(M, .95, 1.5, -.25), g = 1 - H.y / 7; sc.lights.unshift({ x: p[0], y: p[1], z: p[2], r: 4.2, h: 0, c: [2.1 * g, 1.6 * g, .9 * g] }); }
      if (!end) { const s = spotAt_(V), o = T.sx === undefined || fresh ? T.sx = s.slice() : T.sx; for (const i of [0, 1]) o[i] = damp(o[i], s[i], V.slOn > 0 ? 4.5 : 2.2, dt); const land = V.landT !== undefined ? smooth(1, 4, G.t - V.landT) : 0, p = M4.pt(M, 0, .7, 1.6), g = lerp(o[0], PAD_[0], land), h = lerp(o[1], PAD_[1], land), on = V.slOn > 0 && V.slOn < 4.1 ? 1 : .62, R_ = lerp(1.7, 1.25, V.slOn > 0 ? 1 : 0); if (p[1] > 2.5) { glow(Dyn.beamc(), strut_(p, [g, .02, h], R_)); sc.lights.unshift({ x: g, y: 1.9, z: h, r: 5.2, h: 0, c: [6.2 * on, 6.6 * on, 7.0 * on] }); } }
    }
    /* afterwards: whoever got to her, with the door open behind them */
    if (end) { const S_ = [[-4.15, -1.18, PI + .55], [-5.05, -1.28, PI - .35], [-3.35, -1.6, PI + .9], [-5.9, -1.65, PI - .7]]; let n = 0; for (const a of G.party) if (a.saved && !a.stayed) { const s = S_[n++ % 4]; Object.assign(a, { room: r, x: s[0], z: s[1], y: 0, yaw: s[2], st: 'free', sp: 0, stn: 0, by: null, eq: 'own', aim: 0, lean: 0, look: null }); } }
  }
  T.lg = G; T.sh_ = sh;
};
/* built behind the loading screen, so that nothing has to be made at the moment it is first looked at */
SCN.estate.warm = () => [() => Dyn.chand(), () => Dyn.chandd(), () => { Dyn.cleat(); Dyn.chainlock(); Dyn.droplamp(); Dyn.pot(); Dyn.swatch(); }, () => [0, 1, 2].map(k => Dyn.ties(k)), () => [0, 1].map(k => { Dyn.bigtank(k); Dyn.bigglass(k); Dyn.smalltank(k); Dyn.smallglass(k); }), () => Dyn.helib(), () => { Dyn.rotorh(); Dyn.rotorb(); Dyn.beamc(); Dyn.spark(); [0, 1, 2].map(k => Dyn.bolt(k)); }, () => { Wk.mstand(); [0, 1, 2].map(k => Wk.mhead(k)); Wk.mbeam(); Wk.mbeam(1); Wk.mglow(); }, () => { Wk.mothb(); Wk.mothbody(); Wk.mothw(-1); Wk.mothw(1); }];

/* ---------- what is not where it was ---------- */
SHIFTS.estate = [
  { id: 'office1', r: 'e_study', at: [2.7, -.35], say: ['He was lying on the floor. I walked round him.', 'Did you sit him up? I did not sit him up.'] },
  { id: 'office2', r: 'e_study', at: [.9, .5], of: 'office1', say: ['He has lain down again. On his face, this time.'] },
  { id: 'coat1', r: 'e_smoke', at: [1.7, 2.7], say: ['That was a coat on a chair.', 'I thought that was a coat.'] },
  { id: 'coat2', r: 'e_smoke', at: [-1.7, 2.5], of: 'coat1', say: ['It is in the other chair now. Nobody came past us.'] },
  { id: 'coat3', r: 'e_smoke', at: [-1.7, 2.5], of: 'coat2', say: ['It is only a coat.'] },
  { id: 'glass1', r: 'e_smoke', at: [0, 3.4], say: ['Look at the window. That is the wrong side for fingers.'] },
  { id: 'pool1', r: 'e_bath', at: [7.35, -6.4], say: ['There were three of them under sheets. Count them.'] },
  { id: 'coffin1', r: 'e_bath', at: [-2.55, -7.0], snd: 'settle', say: ['That one had its lid off. Who puts a lid on?'] },
  { id: 'slab1', r: 'e_hot', at: [.4, 0], say: ['That one is sitting up.', 'It was flat on its back. I looked at it.'] },
  { id: 'slab2', r: 'e_hot', at: [.4, 0], of: 'slab1', say: ['It has got down. It has got down, and gone.'] },
  { id: 'suit1', r: 'e_lab', at: [4.5, -3.6], say: ['There were three suits on those pegs.'] }
];
LAMPS_.estate = [['e_smoke', 3.4, .4], ['e_kennel', .4, .2]];
CALLS_.estate = [
  { id: 'kennel', r: 'e_kennel', at: [-1.18, -3.2], near: 2.1, t: 15, who: 'The receiver', s: '“Seventy-one minutes. Seventy-two.”', then: ['That’s him. That’s Vance. He is counting.', 'Who is he reading it out to?'] },
  { id: 'post', r: 'e_gate', at: [-2.3, .42], near: 1.7, t: 60, who: 'Lisk’s radio', s: '“Vanguard Two, this is home. We have nobody on the sheet for tonight. Who are you?”', then: ['They don’t know that we’re here.', 'He never told anybody.'] }
];
PHONES_.e_hall = [6.18, -1.55]; /* the one on the front desk. It rings while you are next door */
Object.assign(UNDER, { e_study: 'stepb', e_smoke: 'stepb', e_drive: 'stepw', e_cons: 'step', e_bath: 'step', e_hot: 'step', e_cellar: 'step', e_gate: 'step', e_lab: 'stepc', e_kennel: 'step', e_tank: 'stepi', e_roof: 'stepw' });
