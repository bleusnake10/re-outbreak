/* ---------- the station, minute by minute ---------- */
/* white from the feet up. While it lasts it does not go anywhere */
function hFreeze_(f) {
  if (['dead', 'down'].includes(f.st)) { f.soft = 8; return; } if (!(f.soft > 1)) { sfx('snap', f, 1); if (!G.flags.frzsaid) { G.flags.frzsaid = 1; for (const q of us_()) if (q.room === f.room) tell(q, 'It goes white from the feet up. It is still trying to walk.', 3.5); } }
  f.soft = [11, 9.5, 8, 7][DF().set]; if (f.grab) release(f);
}
/* three worlds on three arms, coming round at the height of a chest */
Late.h_arms = () => {
  const V = G.v, by = G.party[V.orI] || us_()[0]; if (!by || by.room !== 'p_hall') return; for (const f of [...G.foes]) {
    if (f.room !== 'p_hall' || f.st === 'dead' || f.y > 1 || ['down', 'rise', 'slump', 'seat'].includes(f.st)) continue; const r = hyp(f.x, f.z); if (r < 1.45 || r > 4.55) continue; sfx('clank', f, 1.8); Fx.go('quake', 'p_hall', .8); mark('arms');
    if (FOE[f.ty].boss) { if (f.grab) release(f); hurtFoe(f, f.mhp * .055, by, { heavy: 1 }); if (!['down', 'dead'].includes(f.st)) { f.st = 'stagger'; f.t = 0; f.dur = 3.6; } if (!G.flags.armsaid) { G.flags.armsaid = 1; after(.5, 'tellP', by.i, 'Saturn hits it in the side of the head. It is the first thing tonight that it has not been expecting.', 4); } } else hurtFoe(f, 62, by, { heavy: 1 });
  }
};
Late.h_hatch = () => { const F = G.flags, V = G.v, s = DF().set; if (F.hatch) return; F.hatch = 1; sfx('slam', at3_('p_cage', 0, 0, 2.5), 1.7); Fx.go('quake', 'p_cage', .9); const f = newFoe(s || !alone_() ? 'loper' : 'walker', 'p_cage', .35, .55, { look: s || !alone_() ? undefined : 'w_mercB', st: 'down', dur: .9, yaw: PI, y: 2.5, hunt: 1, drops: 1 }); f.hp *= alone_() ? .72 : .9; f.fall = 1; tellAll('The hatch.', 1.6); };

/* what the two halves of the night have in common: what drops from a ceiling, what stands behind bars, and who is still at their desk */
const polDrops_ = dt => {
  for (const f of G.foes) if (f.drops) { f.vy = (f.vy || 0) + 9.8 * dt; f.y -= f.vy * dt; const g = Stage.ht(Stage.get(f.room), f.x, f.z); if (f.y <= g) { f.y = g; f.drops = 0; f.t = 0; sfx('fall', f, 1.7); Fx.go('quake', f.room, .7); if (f.ty !== 'loper') { sfx('crack', f, 1.4); Fx.go('splash', f.room, f.x, f.y + .15, f.z, [.24, .02, .012], 18); } } }
};
const polPens_ = (dt, F) => {
  for (const f of G.foes) if (f.pen && f.st !== 'dead') {
    f.sleep = 1; f.wake = f.alert = 0; f.hunt = 0; if (f.st !== 'idle') { f.st = 'idle'; f.t = 0; } let a = null, d = 9; for (const q of G.party) if (q.room === f.room && alive(q)) { const k = dist2(q, f); if (k < d) { d = k; a = q; } } const near = clamp((3.7 - d) / 1.7, 0, 1); f.push = damp(f.push || 0, f.cell === undefined ? .75 : .2 + .8 * near, 2.2, dt);
    if (a && d < 5) { f.hk = damp(f.hk || 0, 1, 2, dt); f.hu = damp(f.hu || 0, clamp(angDiff(f.yaw, Math.atan2(a.x - f.x, a.z - f.z)), -1.0, 1.0), 3, dt); f.hv = -.08; if (rnd() < dt * .10 * near) sfx(pick(['moan', 'hiss', 'clank']), f, .8); if (d < .98 && able(a) && !['hurt', 'cross'].includes(a.st) && !(a.ifr > 0) && f.push > .7) { f.pnT = (f.pnT || 0) + dt; if (f.pnT > .55) { f.pnT = -1.4; sfx('grab', a, 1); hurtPerson(a, 7, 0, f, { force: 1 }); if (!F.barsaid && a.ctl !== 'ai') { F.barsaid = 1; tell(a, 'Keep to the middle.', 2); } } } } else f.hk = damp(f.hk || 0, 0, .8, dt);
  }
};
const polDesks_ = (dt, V, set, al) => {
  if (V.sqT !== undefined && any_('p_squad')) { V.sqT += dt; const k = [0, 1, 2, 3][set] - (al && set > 1 ? 1 : 0); for (const f of G.foes) if (f.desk && f.desk <= k && f.st === 'seat' && V.sqT > 6 + f.desk * 8) { f.desk = 0; Late.h_wake(f.id); sfx('creak', f, 1.2); } }
  for (const f of G.foes) if (f.st === 'seat' && f.room === 'p_squad') { let a = null, d = 3.4; for (const q of G.party) if (q.room === f.room && alive(q) && dist2(q, f) < d) { d = dist2(q, f); a = q; } f.hk = damp(f.hk || 0, a ? 1 : 0, a ? .8 : .5, dt); if (a) { f.hu = damp(f.hu || 0, clamp(angDiff(f.yaw, Math.atan2(a.x - f.x, a.z - f.z)), -1.1, 1.1), .9, dt); f.hv = -.12; } }
};

function haleStep_(dt, F, V) {
  const L = us_(), set = DF().set, H = humans(), al = alone_(); slide_(dt, V); const e = enf_();
  polDrops_(dt); polPens_(dt, F);
  /* --- the yard --- */
  if (!F.inside && any_('p_yard')) {
    const P = G.party.filter(a => a.room === 'p_yard' && able(a)), Q = H.length ? P.filter(a => a.ctl !== 'ai') : P, at = at3_('p_yard', -6, 5.3);
    if (!F.vanopen) { V.vanT += dt; V.vr = damp(V.vr, clamp(.3 + V.vanT / 13, 0, 1), 1.2, dt); if ((V.vrN = (V.vrN === undefined ? 2.2 : V.vrN) - dt) <= 0) { V.vrN = rr(1.5, 2.8) * (1.25 - V.vr * .6); sfx(pick(['growl', 'bang', 'snarl']), at3_('p_yard', -5, .8), .9); } if (V.vanT > 13 || P.some(a => hyp(a.x + 5, a.z - 1.5) < 3.3)) Late.h_van(); }
    else {
      V.yd += dt; for (const f of G.foes) if (f.car7 && f.sleep && f.st === 'slump' && V.yd > 4 + f.id % 3 * 2.5) { f.car7 = 0; Late.h_wake(f.id); }
      if (!F.ydoor) { if ((V.baN = (V.baN || 1) - dt) <= 0) { V.baN = rr(1.6, 2.6); sfx('bang', at, 1.1); } if (V.yd > V.ydT) Late.h_ydoor(); else if (V.yd > V.ydT * .5 && !F.tnhalf) { F.tnhalf = 1; voice('Tanner', 'It’s coming. Keep them off me!', 3); } }
      else if (!F.tal && !F.tnS) { V.tdT += dt; const q = Q.find(a => a.st !== 'held' && hyp(a.x + 5.6, a.z - 4.7) < 3.1); if (q) Late.h_tanner(q.i); else if (V.tdT > [20, 16, 13, 11][set]) Late.h_tlost(); else if (V.tdT > 6 && !F.tncall) { F.tncall = 1; voice('Tanner', 'Leave them! Come on, son!', 2.5); } }
      else if (F.tal === 'out' && !F.tnS) { const q = Q.find(a => hyp(a.x + 6, a.z - 4.9) < 1.6); if (q) Late.h_inside(q.i, 'late'); }
      else if (F.tnS && !F.tal && !V.ask) { V.tnW = (V.tnW || 0) + dt; if (V.tnW > 1.2) SCN.hale.choice('tanner', 'shut', G.party[V.tnI]); }
    }
  }
  /* --- somebody at the front door --- */
  if (V.knock > 0 && !F.dome) { if (Post.who('front')) V.knock = Math.max(V.knock, 14); V.knock -= dt; if ((V.knN -= dt) <= 0 && !Post.who('front')) { V.knN = rr(4.2, 6.5); const at = at3_('p_hall', 0, 8.3); sfx('knock', at, 1.7); if (!F.kn1) { F.kn1 = 1; sees_('p_hall', 'Somebody is knocking on the front doors. It is a polite sort of knock.', 4); } } }
  /* --- at their desks --- */
  polDesks_(dt, V, set, al);
  /* --- the cells --- */
  V.cd = V.cd.map((v, i) => damp(v, F['gate' + i] ? 1 : 0, 3.2, dt));
  /* --- what has been holding by habit --- */
  if (F.surge && !F.seen_n_spine) { V.sgT += dt; const T = hShutT_(); if (!F.shutgone && F.fuse !== 'shut') { if (V.sgT > T - 24 && (V.shN = (V.shN || 0) - dt) <= 0) { V.shN = 6; sfx('creak', at3_('p_squad', -1, -4.4), 1.4); } if (V.sgT > T) Late.h_shut(); } if (!F.tankout && F.fuse !== 'cell' && V.sgT > T + 40) Late.h_tank(); }
  /* --- the planets --- */
  V.orl = damp(V.orl || 0, F.dome ? 1 : 0, .8, dt); if (V.orT !== undefined && V.orT !== V.orD) { V.orD = V.orT; if (F.dome) after(.28, 'h_arms'); }
  /* --- the tunnel, and the telephone in it --- */
  if (V.ringT > 0 && any_('p_lift') && (V.ringT -= dt) <= 0) { V.ring = 50; V.riN = 0; } if (V.ring > 0) { V.ring -= dt; if ((V.riN -= dt) <= 0) { V.riN = 3.1; sfx('ring', at3_('p_lift', -2.9, -3.0), 1.1); } }
  if (F.called && !F.liftin) {
    V.liftT -= dt; if ((V.liN -= dt) <= 0) { V.liN = 2.3; sfx('chain', at3_('p_lift', 0, -8.4), .8); } const T = hLiftT_(), n = Math.max(1, [1, 2, 2, 2][set] + (al && set < 2 ? -1 : 0)); if (V.luN < n && T - V.liftT > T * [.24, .55, .80][V.luN]) { const a = L.find(a => a.room === 'p_lift') || L[0]; V.luN++; if (a && a.room === 'p_lift') { const z = clamp(a.z + (V.luN % 2 ? 3.2 : -2.6), -6.8, 6.6), f = newFoe('loper', 'p_lift', V.luN % 2 ? .5 : -.6, z, { st: 'down', dur: .6, yaw: z > a.z ? PI : 0, y: 2.9, hunt: 1, drops: 1 }); f.fall = 1; if (al) f.hp *= .8; sfx('scrab', f, 1.6); if (!F.lusaid) { F.lusaid = 1; tell(a, 'They have been along the ceiling the whole time.', 3); } } }
    if (V.liftT <= 0) Late.h_liftin();
  }
  /* --- three hundred feet --- */
  if (F.liftin && !F.ridden) { const lv = Post.who('lever'); if (lv) { const miss = G.party.find(a => alive(a) && a.room !== 'p_cage'); if (miss) { if ((V.misN = (V.misN || 0) - dt) <= 0) { V.misN = 3.5; tell(lv, `${miss.c.short} is not in yet.`, 2); } } else { if (!F.riding) { F.riding = 1; delete F.open_p_cage1; sfx('slide', at3_('p_cage', 0, 2.4), 1.3); sfx('engine', at3_('p_cage', 0, 0), 1.2); haleGoal(); } V.ride += dt; if ((V.rdN = (V.rdN || 0) - dt) <= 0) { V.rdN = 1.9; sfx('chain', at3_('p_cage', 0, 0, 2.8), .7); Fx.go('quake', 'p_cage', .12); } if (!F.hatch && V.ride > RIDE_ * .40) Late.h_hatch(); if (V.ride > RIDE_) Late.h_ride(); } } }
  /* --- the cold --- */
  for (const i of [0, 1]) if (G.t - V.nh[i] < NHT) { const [x, z] = jetAt(i); for (const f of G.foes) if (f.room === 'n_cold' && f.st !== 'dead' && hyp(f.x - x, f.z - z) < (FOE[f.ty].boss ? 1.8 : 1.6)) { if (FOE[f.ty].boss) hFreeze_(f); else if (!(f.soft > 2)) { f.soft = 5; if (f.grab) release(f); if (UPRIGHT(f) && f.st !== 'rise') { f.st = 'stagger'; f.t = 0; f.dur = 4.5; } } } for (const a of G.party) if (a.room === 'n_cold' && able(a) && hyp(a.x - x, a.z - z) < 1.4) { a.nhT = (a.nhT || 0) - dt; if (a.nhT <= 0) { a.nhT = .8; hurtPerson(a, 5, 0, null, { force: 1 }); } } }
  for (const f of G.foes) if (f.room === 'n_cold' && f.st !== 'dead' && !FOE[f.ty].boss && f.soft > 0) f.rime = Math.max(f.rime || 0, .8);
  if (e) { e.rime = smooth(0, 2, e.soft || 0) * .92; if (e.soft > 1 && !['dead', 'down', 'tear', 'away'].includes(e.st)) { if (e.st !== 'stagger') { e.st = 'stagger'; e.t = 0; } e.dur = e.t + .36; } }
  if (F.mirgot && !F.coldboss && !F.enfdead && !F.cold_ && G.t - V.mirT > 2.7 && here_('n_cold')) Late.h_cold();
  if (F.coldboss && !F.hole && !F.coldend) { if (V.coldT !== undefined && G.t - V.coldT > 1.9 && here_('n_cold')) Late.h_fall(); }
  if (V.hang_ && !F.fell) { const k = G.party[V.hang], q = marc_() || L[0]; if (k && k.st !== 'gone') { if (k.st !== 'hang') Act.set(k, 'hang'); Object.assign(k, { x: .02, z: -2.98, y: 0, yaw: 0, ifr: 1 }); } if (!V.ask) { V.hgW = (V.hgW || 0) + dt; if (V.hgW > 1.5) SCN.hale.choice('fall', 'hand', q); } }
  /* --- the railway --- */
  if (F.airon && !F.air) { if (V.belt !== 1) { V.airT += dt; V.beltT += dt; if ((V.cmN = (V.cmN || 0) - dt) <= 0) { V.cmN = .85; sfx('engine', at3_('p_train', 3.9, 2.15), .55); } if (V.beltT > (V.beltN || 26)) { V.belt = 1; V.beltN = rr(24, 33); sfx('snap', at3_('p_train', 3.6, 2.15), 1.7); sees_('p_train', 'The belt has come off. The needle has stopped.', 3); } } if (V.airT >= hAirT_()) Late.h_full(); }
  if (F.airon && (!F.air || V.waitT > 0)) {
    V.wvT -= dt; const n = G.foes.filter(f => f.room === 'p_train' && f.st !== 'dead').length, cap = Math.max(2, [3, 4, 5, 5][set] + Math.min(1, mob())); if (V.wvT <= 0 && n < cap && any_('p_train')) { V.wvT = [11, 8.6, 7.8, 7.4][set] * (al ? 1.22 : 1) * rr(.8, 1.2); const i = V.wvN++, lp = set && i % 6 === 4, S_ = i % 2; const f = newFoe(lp ? 'loper' : 'walker', 'p_train', S_ ? 2.9 + rr(-.3, .3) : rr(-.2, 1.5), S_ ? 12.3 : -12.3, { yaw: S_ ? PI : 0, hunt: 1, look: lp ? undefined : ['w_townA', 'w_docA', 'w_townC', 'w_merc', 'w_townE', 'w_docB', 'w_townF', 'w_townB'][i % 8], pace: rr(.66, .95) }); if (i < 2) sfx('groan', f, 1); }
  }
  if (F.air && V.waitT > 0 && (V.waitT -= dt) <= 0) { V.waitT = 0; haleGoal(); tellAll('It has gone quiet. There is a door at the far end of the platform, and nobody has come through it yet.', 5); }
}

/* what a companion does without being told */
function haleJob_(a) {
  const F = G.flags, V = G.v, H = humans(), none = !H.length, near_ = r => H.some(h => h.room === r), nth = G.party.filter(b => b.ctl === 'ai' && able(b) && (b.order === 'follow' || b.order === 'assist')).indexOf(a), at = (x, z, r, rm) => H.some(h => h.room === rm && hyp(h.x - x, h.z - z) < r), T_ = d => HTODO_.find(T => T.d === d), e = enf_();
  const fetch = it => ({ room: it.room, x: it.x, z: it.z, r: .55, act: q => { if (!G.items.includes(it)) return; if (Bag.free(q) < 0) { const i = q.inv.findIndex(o => o && ITEMS[o.k].type !== 'key'); if (i < 0) return; drop(q.room, q.x + .3, q.z + .3, q.inv[i].k, q.inv[i].n); q.inv[i] = null; } Act.set(q, 'work', { dur: .5, done: 'pick', args: [it.id], pose: it.y > .5 ? 'use' : 'low', snd: null }); } }), late = (k, s) => { const t = V['j_' + k] ?? (V['j_' + k] = G.t); return G.t - t > (none ? 2 : s); };
  const todo = (T, now) => { const q = T.b || (T.at ? T.at(F, V, a) : [T.x, T.z]); return q && { room: T.r || a.room, x: q[0], z: q[1], r: .45, now, act: w => { if (w.st === 'free') doIt_(w, T); } }; };
  if (a.st !== 'free' && a.st !== 'man' || F.coldboss && V.hang_ && !F.fell) return null;
  /* onto the train, when everybody else is */
  if (F.air && F.train && !(V.waitT > 0)) { if (none || G.party.some(b => b.saved) || H.every(h => h.room === 'p_train' && hyp(h.x + 1.2, h.z + 2.8) < 2.6)) return todo(T_('h_board'), 1); return null; }
  if (F.airon && !F.air && V.belt === 1 && a.room === 'p_train' && !at(HBELT_[0], HBELT_[1], 1.4, 'p_train') && late('belt' + (V.bkd || 0), 1.2)) return todo(T_('h_belt'), 1);
  /* the lever by the north wall is hers */
  if (F.coldboss && !F.hole && e && e.room === 'n_cold' && a.room === 'n_cold') { const cold = [0, 1].some(i => { const [x, z] = jetAt(i); return !F['blk' + i] && e.soft > 1.4 && hyp(e.x - x, e.z - z) < 1.9; }), T = T_('h_drop'); if (cold && !at(LEVER_[0], LEVER_[1], .9, 'n_cold')) return todo(T, 1); if (dist2(e, a) > 3.4 && !(F.blk0 && F.blk1)) return { room: 'n_cold', x: .75, z: LEVER_[1] + .55, r: .5, act: q => { q.yaw = turnTo(q.yaw, Math.atan2(e.x - q.x, e.z - q.z), .1); } }; return null; }
  if (a.id === 'kira' && V.kpick && G.t - V.kpick < 16 && !F.open_p_chief && a.room === 'p_hall') return { room: 'p_hall', x: 2.4, z: -7.86, r: .5, now: 1, act: q => { const d = DOORS.p_hall.find(d => d.to === 'p_chief'); if (d && !isOpen(d.L) && q.st === 'free') Script.tryDoor(q, d); } };
  if (a.id === 'kira' && !F.kfirst && F.netpow && !F.coldboss && near_('n_ctrl') && a.room === 'n_ctrl') return { room: 'n_ctrl', x: HTERM_[0], z: HTERM_[1], r: .35, act: q => { q.yaw = turnTo(q.yaw, 0, .12); } };
  if (nth) return null;
  for (const [id, k, s] of [['p_orr', 'dome', 45], ['p_bars', 'seen_p_cells', 60], ['p_safe', 'seen_p_break', 60], ['n_wires', 'seen_n_ctrl', 50], ['n_light', 'bmir', 45]]) { const P = Post.def(id); if (!P || P.ok && !P.ok(F, V) || !F[k] || Post.who(id) || !near_(P.room) || at(P.x, P.z, 1.3, P.room)) continue; if (late('b_' + id, s)) { const j = Post.go(a, id); if (j) return j; } }
  for (const k of ['armkey', 'cagekey', 'venus', 'mars', 'saturn', 'chiefkey', 'pfuse', 'scard', 'smirror']) { const it = G.items.find(i => i.k === k && !i.hide); if (it && a.room === it.room && near_(it.room) && !at(it.x, it.z, 2.0, it.room) && late('i' + k, 14)) return fetch(it); }
  for (const T of HTODO_) { if (!T.bot || !T.r || T.d === 'h_belt' || !near_(T.r) || a.room !== T.r || !T.ok(F, V, a) || T.mate && !none && !T.mate(F) || T.need && !holder(a, T.need)) continue; if (at(T.x, T.z, 1.5, T.r)) { V['j_' + T.d] = G.t; continue; } if (late(T.d, T.bot)) { const j = todo(T); if (j) return j; } }
  return null;
}
