/* ---------- act two, the other way down: the last car, and who is in it ----------
   He cannot be killed with what anybody has in their bag. He can be hurt enough to let go for a while, and a while is what it takes.                */
Object.assign(FOE.mother, { hp: 2600, one: .60, two: .82, r: 1.25, reach: 3.9, dmg: 24, fv: 5, n: 'what was left of Dr. Thorne' });
/* far: as far back as he goes. gap: as far forward as he fits. pin: what he has his hand on, when he has */
const MND = { k: Mound.SCALE, far: 7.1, gap: 2.66, arm: [.04, -.30] };
const mound_ = () => G.foes.find(f => f.ty === 'mother' && f.st !== 'dead' && !f.gone), armOver_ = f => !!(f && f.limbs && f.limbs[1].st === 'over');
/* local to the world and back: x to his left, z out in front */
const mnd_ = { at: (f, x, y, z) => { const a = Math.sin(f.yaw), b = Math.cos(f.yaw), k = MND.k; return [f.x + (b * x + a * z) * k, .02 + y * k, f.z + (b * z - a * x) * k]; }, to: (f, x, z) => { const a = Math.sin(f.yaw), b = Math.cos(f.yaw), dx = (x - f.x) / MND.k, dz = (z - f.z) / MND.k; return [dx * b - dz * a, dx * a + dz * b]; } };
FOE.mother.shape = f => {
  const k = MND.k, l = (f.lean || 0) * .2, P = (x, y, z) => mnd_.at(f, x + y * l, y + .22, z), o = [[P(-.9, .55, -.2), P(.9, .55, -.2), 1.35 * k, 0], [P(0, 1.1, -.2), P(0, 2.25, .25), .66 * k, 0], [P(-.85, 2.35, .2), P(.85, 2.35, .2), .36 * k, 0], [P(0, 2.95, .55), P(0, 3.2, .5), .38 * k, 1]], c = P(0, 1.86, .55);
  if (f.open > 0) o.push([c, c, .55 * k, 3]); if (armOver_(f)) { const [x, z] = MND.arm; o.push([[x - .1, .20, z - .15], [x + .25, .34, z + .55], .30, -1]); } return o;
};
/* how hard it is to make him let go, and how long he is gone for */
const mLim_ = () => [150, 200, 240, 280][DF().set] * (alone_() ? .8 : 1), mAch_ = () => [45, 62, 78, 95][DF().set] * (alone_() ? .8 : 1), mGone_ = () => [12, 10, 8.6, 7.4][DF().set] * (alone_() ? 1.2 : 1);
const mBack_ = (f, t, far) => { f.poise = 0; f.ach = 0; f.rec = t; f.rz = Math.min(MND.far, f.z + far); f.scream = 1.5; f.open = Math.max(f.open || 0, 2.6); for (const l of f.limbs || []) { l.st = 'back'; l.t = 0; } sfx('roar', f); Fx.go('quake', f.room, 1); };
{
  const hit = Boss.hit; Boss.hit = function (f, dmg, by, o) {
    if (f.ty !== 'mother') return hit.call(this, f, dmg, by, o); if (['away', 'leave', 'dead'].includes(f.st)) return; f.show = 1; let k = o.part === 3 ? 2.2 : f.open > 0 ? 1.7 : .5; if (o.fire || o.jet === 'flame') { k *= 1.4; if (!(f.open > 0) && rnd() < (o.jet ? .04 : .8)) this.open(f, 4); }
    f.hp -= dmg * k; f.poise = (f.poise || 0) + dmg * k; if (armOver_(f)) f.ach = (f.ach || 0) + dmg * (o.part === -1 ? 1.5 : o.part === 3 ? 1.3 : .8);
    if (f.hp <= 1) { /* he has nothing left to do it with. It will find something */ f.hp = f.mhp * .35; mBack_(f, mGone_() * 2, 9); G.flags.mspent = 1; Script.on('mback', f, 2); }
    else if (f.poise > mLim_()) { mBack_(f, mGone_() * 1.15, 3.4); Script.on('mback', f, 1); } else if (armOver_(f) && f.ach > mAch_()) { mBack_(f, mGone_(), 2.6); Script.on('mback', f, 0); }
  };
}
/* he comes on by pulling. Everything he has hold of comes with him */
Boss.mother = function (f, dt) {
  const V = G.v, F = G.flags, s = DF().set, al = alone_(), P_ = G.party.filter(a => a.room === f.room && alive(a) && a.st !== 'hide' && !a.unseen), hard = f.hp < f.mhp * .5; if (!f.limbs) f.limbs = [0, 1, 2].map(i => ({ st: 'idle', t: 0, x: 0, z: 0, wait: 1.5 + i * 1.6 })); f.open = Math.max(0, (f.open || 0) - dt); f.scream = Math.max(0, (f.scream || 0) - dt); f.rec = Math.max(0, (f.rec || 0) - dt); f.poise = Math.max(0, (f.poise || 0) - dt * 5); if (f.sleep || F.pin) return;
  { const to = f.rec > 0 ? f.rz || MND.far : MND.gap, d = to - f.z, pull = Math.max(0, Math.sin(G.t * 2.6)), v = f.rec > 0 ? 2.1 : [.26, .33, .40, .50][s] * (al ? .86 : 1) * pull * 2.4 * (armOver_(f) ? 0 : 1); if (Math.abs(d) > .02) f.z += Math.sign(d) * Math.min(Math.abs(d), v * dt); if (f.rec <= 0 && d < -.1 && pull > .2 !== !!f.pl) { f.pl = pull > .2 ? 1 : 0; if (f.pl) { sfx('drag', f, 1.3); Fx.go('quake', f.room, .14); } } f.x = damp(f.x, 0, 2, dt); }
  /* when he is as far forward as he fits, a hand goes over, and it is the right hand in the right place. He read the same notice that you did */
  const A = f.limbs[1]; if (f.rec <= 0 && f.z < MND.gap + .22 && A.st !== 'over') { A.st = 'over'; A.t = 0; A.x = MND.arm[0]; A.z = MND.arm[1]; f.ach = 0; sfx('slam', at3_(f.room, A.x, A.z)); Fx.go('quake', f.room, .7); for (const a of G.party) if (a.room === f.room && able(a) && hyp(a.x - A.x, a.z - A.z) < .95) hurtPerson(a, FOE.mother.dmg * .7, FOE.mother.fv, f); Script.on('marm', f); }
  f.limbs.forEach((l, i) => {
    l.t += dt; if (l.st === 'over') return;
    if (l.st === 'idle') { l.wait -= dt * (hard ? 1.25 : 1) * (al ? .8 : 1); if (l.wait <= 0 && P_.length && f.scream <= 0 && !(f.rec > 0 && f.z > (f.rz || MND.far) - .3)) { const Q = P_.filter(a => dist2(a, f) < 3.7), T = Q.length && pick(Q); if (T) { l.st = 'aim'; l.t = 0; l.nv = rnd(); l.tg = T.i; l.x = T.x; l.z = T.z; sfx('creak', f, 1.1); } else l.wait = .5; } }
    else if (l.st === 'aim') { const T = G.party[l.tg]; if (l.t < [.70, .80, .90, .98][s] && T && T.room === f.room) { const d = Math.min(3.7, dist2(T, f)), a = Math.atan2(T.x - f.x, T.z - f.z); l.x = f.x + Math.sin(a) * d; l.z = f.z + Math.cos(a) * d; } if (l.t > [1.45, 1.35, 1.25, 1.18][s]) { l.st = 'slam'; l.t = 0; } }
    else if (l.st === 'slam') { if (l.t > .14) { l.st = 'rest'; l.t = 0; const o = { room: f.room, x: l.x, z: l.z }; sfx('slam', o); Fx.go('quake', f.room, .8); Fx.go('bits', f.room, l.x, .1, l.z, [.34, .24, .14], 12); for (const a of G.party) if (a.room === f.room && able(a) && a.ifr <= 0 && hyp(a.x - l.x, a.z - l.z) < .82) hurtPerson(a, FOE.mother.dmg, FOE.mother.fv, f, { bleed: .2 }); f.sl = (f.sl || 0) + 1; if (f.sl % (G.party.length < 2 ? 2 : 4) === 0) this.open(f, hard ? 3.4 : 4.2); } }
    else if (l.st === 'rest') { if (l.t > 1.1) { l.st = 'back'; l.t = 0; } } else if (l.t > .7) { l.st = 'idle'; l.t = 0; l.wait = rr(1.5, 3.2) + (al ? .9 : 0); }
  });
  /* there are a good many people in there, and one or two of them would rather be somewhere else */
  if (s > 0) { f.shed = (f.shed === undefined ? 12 : f.shed) - dt; if (f.shed <= 0) { f.shed = rr(17, 26) / (DF().pop || .7) * (al ? 1.5 : 1); if (G.foes.filter(o => o.room === f.room && o !== f && o.st !== 'dead').length < 1 + (s > 1 ? 1 : 0) + Math.min(1, mob())) { const x = rr(-.9, .9), n = newFoe('walker', f.room, x, f.z - 1.5, { st: 'rise', yaw: PI + x * .3, hunt: 1, look: pick(['w_docA', 'w_docB', 'w_merc', 'w_inmate']) }); sfx('split', n); } } }
};
/* how far each arm has to bend for its hand to land that far off, for an arm that starts that high up */
const MARMS = [.42, .42, 1.30].map(y0 => { const T = [], end = (b, c) => { let y = y0, z = 0, a = b; for (let j = 0; j < 9; j++) { y += Math.cos(a) * .5; z += Math.sin(a) * .5; a += c / 8; } return [y, z]; }; for (let c = 0; c <= 3.4; c += .1) { let lo = -1.0, hi = 2.2; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (end(m, c)[0] > .16) lo = m; else hi = m; } T.push([end(lo, c)[1], lo, c]); } return d => T.reduce((b, q) => Math.abs(q[0] - d) < Math.abs(b[0] - d) ? q : b); });
/* where they come out of him: round the front of him, and one over his shoulder */
const MROOT = [[-1.80, .42, .38, -.16], [1.76, .42, .46, .14], [.98, 1.30, -.80, .10]];
const moundDraw_ = (sc, f, dt, time) => {
  const T = this_, M = T.mnd && T.mnd.id === f.id ? T.mnd : T.mnd = { id: f.id, B: new Float32Array(32 * 16), look: 0, jaw: 0, wk: 0, o: 0, g: 0, y: 0, ln: 0, z: f.z, mv: 0, A: null, L: [0, 1, 2].map(i => ({ rig: new LimbRig(), p: [-.2 + i * .1, 1.9], y: MROOT[i][3], c: 1 })) }, scr = f.scream > 0, op = f.open > 0, br = Math.sin(time * 1.6), K = MND.k, over = armOver_(f);
  M.mv = damp(M.mv, clamp((M.z - f.z) / Math.max(dt, .001), -2, 2), 8, dt); M.z = f.z; M.g = damp(M.g, op || M.o > .2 ? 1 : 0, 12, dt); M.o = damp(M.o, op && M.g > .7 ? 1 : 0, op ? 8 : 5, dt); M.y = damp(M.y, scr ? 1 : 0, 9, dt);
  const sh = scr ? Math.sin(time * 44) * .03 : 0, hurt = f.hurtT > 0 ? .02 * Math.sin(time * 90) : 0, go = clamp(M.mv, -1, 1), W = M4.trs(f.x, .02, f.z, 0, f.yaw, 0, K);
  const base = M4.mul(M4.trs(0, .10, 0, .05 * go, 0, 0), (() => { const s = M4.id(); s[0] = 1 + .014 * br; s[10] = 1 + .012 * br + .05 * go; s[5] = 1 + .018 * br - .03 * Math.abs(go); return s; })()), top = M4.mul(M4.trs(0, .10, 0), M4.trs(sh + hurt, .014 * br, 0, .05 + .018 * br - .05 * M.o + .16 * go - .10 * M.y + (over ? .12 : 0), sh * .8 + .06 * Math.sin(time * .6), .035 * Math.sin(time * .8) + sh + (over ? .07 : 0)));
  { let n = null, d = 99; for (const a of G.party) if (a.room === f.room && a.st !== 'gone') { const q = dist2(a, f); if (q < d) { d = q; n = a; } } const my = npc('maya'), q = my && my.room === f.room && f.hear ? my : n; M.look = damp(M.look, q ? clamp(angDiff(f.yaw, Math.atan2(q.x - f.x, q.z - f.z)), -.95, .95) : 0, 1.9, dt); M.jaw = damp(M.jaw, scr ? .62 : M.o > .5 ? .44 : f.hear ? .05 : .12 + .06 * Math.sin(time * 1.3), 7, dt); M.wk = damp(M.wk, scr ? 1.6 : f.hear ? .3 : 1, 2, dt); }
  const mix = (a, b, k) => a.map((v, e) => lerp(v, b[e], k)), arm = [0, 1].map(i => {
    const s = i ? -1 : 1, q = Math.sin(time * .7 + i * 1.7), q2 = Math.sin(time * .9 + i * 2.3); let w = [s * (1.66 + .10 * q), 1.90 + .16 * q2 + .3 * Math.max(0, go), 1.16 + .12 * q + .4 * Math.max(0, go * Math.sin(time * 2.6 + i * PI)), .5, -1, -.45, .35 + .15 * q, -.25 + .12 * q2];
    w = mix(w, [s * 1.62, 3.05 + .05 * Math.sin(time * 31 + i), .62, 1, -.5, -.35, -.3, -.5], M.y * (1 - M.o)); w = mix(w, [s * (.70 + .74 * M.o), 1.84 + .04 * Math.sin(time * 23 + i) * M.o, 1.06, 1, -.6, -.15, -1.2, .22], M.g); if (f.hear) w = mix(w, [s * .62, 1.35 + .05 * q, 1.5, .8, -1, .1, .9, .35], M.hr = damp(M.hr || 0, 1, 1.5, dt) * .5);
    const A = M.A = M.A || [w.slice(), w.slice()]; A[i] = A[i].map((v, e) => damp(v, w[e], 7, dt)); const a = A[i]; return { to: a.slice(0, 3), pole: [s * a[3], a[4], a[5]], roll: a[6], flex: a[7], up: [0, .05 * q2 + .10 * M.y, 0] };
  }), put = (m, B, n) => { for (let i = 0; i < n; i++) { const o = i * 16; B.set(M4.mul(W, B.subarray(o, o + 16)), o); } sc.items.push({ mesh: m, bones: B, char: 1, dead: 1, tint: f.hurtT > 0 ? [.40, .24, .15, .16 * f.hurtT / .12] : null }); };
  const mo = Mound.mesh(), li = Mound.limb(), bt = Game.beat(f, dt); if (mo && Mound.J) {
    Mound.move(M.B, base, top, { t: time, look: M.look, nod: -.30 * M.y + .04 * Math.sin(time * .9) - .10 * M.o + (f.hear ? .22 : 0), tilt: .10 * Math.sin(time * .43) + (f.hear ? .16 : 0), jaw: M.jaw, wake: M.wk, open: M.o * .96 + .04 * Math.max(0, br), arm }); put(mo, M.B, 30);
    const WT = M4.mul(W, top), k = .30 + .85 * M.o; sc.items.push({ mesh: Giant.heart('mother'), m: M4.mul(WT, M4.mul(Mound.M0, M4.trs(...Mother.HEART, .1, .2, -.15, 1.36 + .12 * bt))), char: 1, hrt: 1, grow: k * (.25 + 1.0 * bt) }); const h = M4.pt(WT, 0, 1.86, 1.25 + .5 * M.o); sc.lights.unshift({ x: h[0], y: h[1], z: h[2], r: 4.2, h: 0, c: [3.0, .86, .22].map(v => v * (.16 + M.o * 1.5) * (.35 + .75 * bt)) });
  }
  M.L.forEach((q, i) => {
    const l = (f.limbs || [])[i] || { st: 'idle', t: 0 }, [bx, by, bz, a0] = MROOT[i], sd = Math.sign(a0); let want = [-.42 + .10 * Math.sin(time * .9 + i * 2), 2.45 + .22 * Math.sin(time * .7 + i)], sp = 3, y = a0 - sd * .16 * M.o, curl = 1; if (i === 2) want = [-.95 + .08 * Math.sin(time * .8), 2.8 + .2 * Math.sin(time * .6)];
    if (['aim', 'slam', 'rest', 'over'].includes(l.st)) { const [lx, lz] = mnd_.to(f, l.x, l.z), d = clamp(hyp(lx - bx, lz - bz), .6, 4.5); y = Math.atan2(lx - bx, lz - bz); if (l.st === 'aim') { const u = smooth(.15, 1.1, l.t), R = i === 2 ? [-1.35, 2.9] : [-1.15, 2.5]; want = [lerp(-.3, R[0], u), lerp(1.9, R[1], u)]; sp = 7; curl = .4; } else { const t = MARMS[i](d); want = [t[1], t[2]]; sp = l.st === 'slam' ? 30 : l.st === 'over' ? 9 : 16; curl = l.st === 'over' ? .22 : .10; } } else if (l.st === 'back') sp = 5;
    q.y += angDiff(q.y, y) * (1 - Math.exp(-(l.st === 'slam' ? 25 : 6) * dt)); q.p = q.p.map((v, k) => damp(v, want[k], sp, dt)); q.c = damp(q.c, curl, 5, dt); q.rig.solve(bx, by, bz, q.y, q.p, q.c, time + i * 3); if (li) put(li, q.rig.B, 20);
  });
};
/* marks on the floor where something is about to come down, and his breath, which is warm */
const moundAir_ = (put, time) => { const M = mound_(); if (!M || !M.limbs || M.room !== G.view) return; for (const l of M.limbs) if (l.st === 'aim' || l.st === 'slam') { const k = clamp(l.t / .8, 0, 1); put(l.x, .03, l.z, .30 + .55 * k, [.02, .012, .008], .60 * k, 0, 0, 0, 4); } if (M.open > 0) for (let i = 0; i < 14; i++) { const t = (time * .8 + i / 14) % 1, p = mnd_.at(M, Math.sin(i * 7 + time) * .5, 1.9 + t * 1.2, 1.1 + t * 1.2); put(p[0], p[1], p[2], .05 + t * .22, [.42, .20, .12], .16 * (1 - t), i, 0, 0, 2); } };
