/* ---------- act three, the last bus, minute by minute ---------- */
/* how one of them gets from the queue to a seat: along the outside of the others, round the end of the line, in at the door, up the step and down the aisle, and the back is filled first */
const bseat_ = n => [BUSP_[0] - BUS_.rows[(n % 12) >> 1], BUSP_[1] + (n % 2 ? .74 : -.74)];
function onBus_(f, V) {
  const n = V.bqN = (V.bqN || 0) + 1, [sx, sz] = bseat_(n - 1); f.on_ = 1; sfx('shove', f, .35);
  f.bw = [...(f.z < -2.4 ? [[f.x - 1.10, f.z + .8], [.72, -2.5]] : []), ...(f.x > -1 ? [[-.7, .32]] : []), [-6.3, .70], [-7.16, 1.25, .8], [-7.16, 2.45, .6, 1], [-7.16, 3.2, .7, 1], [sx, 3.2, .8, 1], [sx, sz, .55, 2]];
}
/* they will let you by, if you let them be. What they cannot stand is somebody who pushes in */
function queueStep_(dt, F, V, set) {
  const Q = queue_(), S_ = Stage.get('c_square'), far = [.8, 1, 1.15, 1.3][set];
  if (F.c_bdoor && !F.busin && Q.length && (V.bqT -= dt) <= 0) { V.bqT = 1.65; onBus_(Q[0], V); }
  for (const f of G.foes) {
    if (!f.q || f.room !== 'c_square' || !f.sleep || ['dead', 'down', 'seat'].includes(f.st)) continue;
    if (!f.in_) {
      let w = f.hurtT > 0 ? 2 : 0; for (const p of G.party) if (!w && p.room === 'c_square' && able(p) && p.st !== 'hide' && !p.unseen) { const d = dist2(p, f); if (d < .56) w = 1; else if (p.sp > 2.3 && d < 2.2 * far || p.recoil > .4 && d < 6.5 * far || ['swing', 'shove', 'stomp', 'charge'].includes(p.st) && d < 2.3) w = 2; if (w && p.ctl !== 'ai' && !F.qwoke) { F.qwoke = 1; tell(p, w < 2 ? 'You have trodden on somebody’s foot. He turns round to say so.' : 'The one at the end turns round. You are not in the queue, and you have been noticed.', 3.5); } }
      if (w) { Object.assign(f, { sleep: 0, on_: 0, bw: null, st: 'chase', t: 0, hunt: 1, y: Stage.ht(S_, f.x, f.z) }); sfx('moan', f, 1.2); continue; }
    }
    let to = null, v = 0, m = 0; if (f.on_) { if (F.busin && !f.in_) { f.on_ = 0; f.q = 0; continue; } const w = f.bw && f.bw[0]; if (!w) continue; to = w; v = w[2] || .98; m = w[3] || 0; } else if (!F.c_bdoor) { const P = LINE_[Q.indexOf(f)]; if (P && hyp(P[0] - f.x, P[1] - f.z) > .3) { to = P; v = .5; } }
    if (!to) continue; const dx = to[0] - f.x, dz = to[1] - f.z, d = hyp(dx, dz), y = Math.atan2(dx, dz), g = v * (Math.abs(angDiff(f.yaw, y)) < 1 ? 1 : .25), q = d > .001 ? Math.min(1, g * dt / d) : 1;
    f.yaw = turnTo(f.yaw, y, 3.4 * dt); f.x += dx * q; f.z += dz * q; f.sp = g; f.ph += g * dt * TAU / 1.15; f.y = m ? damp(f.y, sq_(f.x) + BUS_.fl, 8, dt) : damp(f.y, Stage.ht(S_, f.x, f.z), 14, dt);
    if (d < .06 + g * dt && f.on_) { f.bw.shift(); if (m && !f.in_) { f.in_ = 1; f.pen = 1; sfx('stepb', f, .6); } if (!f.bw.length) { Object.assign(f, { st: 'seat', t: 0, sp: 0, yaw: -PI / 2 }); V.bdN = (V.bdN || 0) + 1; sfx('creak', f, .5); } }
  }
}
/* the ones who are watching the film. Walk, and they will let you by. In the dark, with nothing on, they remember what else they came for */
function hallStep_(dt, F, V, set) {
  V.auT = (V.auT || 0) - dt; if (V.auT > 0) return; V.auT = .3; const on = F.film && !F.c_up, L = dark_(), up = L.filter(f => f.roused && f.st !== 'seat').length, full = up >= (G.party.length < 2 ? [2, 3, 5, 99] : [3, 5, 9, 99])[set];
  const rouse = (f, p) => { if (f.roused) return; f.roused = 1; f.calm = 0; f.sleep = 0; if (['seat', 'idle', 'slump'].includes(f.st)) wakeFoe(f); if (p && p.ctl !== 'ai') { sfx('shush', cn_(), .9); tell(p, pick(['Somewhere in the rows somebody says “Shh.”', 'You are spoiling it for the others.', 'One of the blankets turns round. Then it gets up.']), 2.6); } };
  for (const f of L) {
    if (f.roused) { if (on && f.st === 'chase' && !(f.tg && f.tg.room === 'c_aud' && dist2(f, f.tg) < 6)) { f.calm = (f.calm || 0) + .3; if (f.calm > 4) { f.roused = 0; f.calm = 0; } } else f.calm = 0; if (f.roused) continue; }
    if (!on) { rouse(f); f.hunt = F.c_up ? 1 : 0; continue; }
    if (f.st === 'seat') f.sleep = 1; else if (['chase', 'idle', 'wind', 'stagger'].includes(f.st) && !f.sleep && !f.grab) Object.assign(f, { st: 'idle', t: 0, sleep: 1, tg: null, trail: null, hunt: 0 });
    if (f.st === 'idle') f.yaw += clamp(angDiff(f.yaw, PI + Math.sin(f.id) * .2), -.5, .5); if (f.hurtT > 0) { rouse(f); continue; }
    for (const p of G.party) if (p.room === 'c_aud' && able(p) && p.st !== 'hide') { const d = dist2(p, f); if (d < (f.seat_ === 2 ? .40 : .66) || !full && (p.sp > 2.3 && d < 2.9 || p.recoil > .4 && d < 6.5 || ['swing', 'shove', 'stomp', 'charge'].includes(p.st) && d < 2.6)) { rouse(f, p); break; } }
  }
}
/* and the ones who got up with the blanket still over their heads. They can't see you. They can hear you run */
function coverStep_(dt) {
  for (const f of G.foes) {
    if (!f.cov || ['dead', 'down', 'rise', 'grab', 'stagger', 'wind', 'strike'].includes(f.st) || f.tr) continue; let n = f.hurtT > 0; for (const p of G.party) if (!n && p.room === f.room && able(p) && p.st !== 'hide') { const d = dist2(p, f); n = d < 1.15 || p.sp > 2.3 && d < 5.2 || p.recoil > .4 && d < 12; }
    if (n) { f.hrT = 2.4; if (f.sleep || f.st === 'idle') Object.assign(f, { sleep: 0, st: 'chase', t: 0 }); continue; } f.hrT = (f.hrT || 0) - dt; if (f.hrT > 0) continue; if (!f.sleep) Object.assign(f, { sleep: 1, st: 'idle', t: 0, tg: null, trail: null, path: null, hunt: 0 }); if (f.st !== 'idle') continue;
    /* they feel their way about */ f.cvT = (f.cvT || 0) - dt; if (f.cvT <= 0) { f.cvG = f.cvG ? 0 : 1; f.cvT = f.cvG ? rr(1.4, 2.6) : rr(1.2, 3.4); if (f.cvG) f.cvY = f.yaw + rr(-1.5, 1.5); } const ox = f.x, oz = f.z; if (f.cvG) { f.yaw = turnTo(f.yaw, f.cvY, 1.6 * dt); moveFoe(f, .36, dt, Stage.get(f.room), ox, oz, 1.15); if (hyp(f.x - ox, f.z - oz) < .1 * dt) f.cvY += 2.2 * dt; }
  }
}
/* two tons of bell. Let go of, it goes on for a while by itself */
function bellStep_(dt, F, V) {
  const B = V.bl, [bx, bz] = BELL_.at; if (!B || Math.abs(B.v) < .004 && Math.abs(B.a) < .004) return; const o = B.a; B.v += (-Math.sin(B.a) * 5.2 - B.v * .20) * dt; B.a = clamp(B.a + B.v * dt, -1.12, 1.12); if (Math.abs(B.a) >= 1.12) B.v *= -.4;
  if (o * B.a < 0 && Math.abs(B.v) > .7) { sfx('bell', at3_('c_bell', bx, bz, 2), clamp(Math.abs(B.v) * .8, .5, 2)); } const f = nem_(), lz = bz - Math.sin(B.a) * 1.75; B.hT = Math.max(0, (B.hT || 0) - dt);
  if (f && f.room === 'c_bell' && !B.hT && !['down', 'rise', 'away'].includes(f.st) && Math.abs(f.x - bx) < 1.15 && Math.abs(B.v) > .75 && Math.abs(f.z - lz) < 1.28 && (lz - f.z) * B.v > -.6) {
    B.hT = 1.5; const p = G.party[B.by] || vale_() || us_()[0], w = Math.sign(f.z - bz) || 1; if (f.grab) release(f); B.v *= -.35; sfx('bell', f, 2.2); sfx('crunch', f, 1.6); Fx.go('quake', 'c_bell', 1.1); hurtFoe(f, f.mhp * [.34, .29, .25, .22][DF().set] * (alone_() ? 1.15 : 1), p, { heavy: 1, quiet: 1 }); if (f.st !== 'down' && f.st !== 'dead') { f.st = 'stagger'; f.t = 0; f.dur = 2.4; f.kz = w * 3.2; } if (!V.belS) { V.belS = 1; sees_('c_bell', 'It goes over your head. It doesn’t go over its head.', 3); }
  }
}

function pursuitStep_(dt, F, V) {
  const set = DF().set, al = alone_(), L = us_(), f = nem_(), v = vale_(), m = who_('mateo'); slide_(dt, V); polDrops_(dt);
  /* --- there is somebody in the road --- */
  if (!F.tr_in && !F.tr_over) {
    if (!f) nemOn_('c_mill', -6, .3, { st: 'away', yaw: PI / 2 }); if (v && alive(v)) { if (v.stn !== 't_wheel' || v.st !== 'man') Act.set(v, 'man', { stn: 't_wheel', pose: 'drive', mx_: 3.56, mz_: .9 }); Object.assign(v, { x: 3.56, z: .9, y: .66, yaw: -PI / 2, n_wh: Math.sin(G.t * 1.3) * .04 }); }
    if (!V.ask && G.t > 1.2) { V.rdW = (V.rdW || 0) + dt; if (V.rdW > 1.6) Late.c_go('out'); } return;
  }
  if (V.nUp > 0 && !F.c_in) { V.nUp -= dt; if (V.nUp <= 0) Late.c_nup(); } if (F.c_rung && !F.c_rel && (V.relT -= dt * (m && m.ctl !== 'ai' ? .3 : 1)) <= 0) Late.c_released();
  /* he can see the street from up there, and there is one thing in the box that he can do about it */
  if (V.mqL > 0) V.mqL -= dt; if (F.c_rung && F.tr_over && !F.c_in && !F.c_mq && f && f.room === 'c_mill' && f.st !== 'down' && !(f.stay > 0) && !(f.lull > 0)) { V.mqT = (V.mqT || 0) + dt; if (V.mqT > [3, 4.5, 6, 9][set]) Late.c_marq(); }
  /* whoever is holding it: what it has on its chest goes off every now and then, and it is never anybody who is still alive */
  if (f && !['down', 'away'].includes(f.st) && (V.rsT -= dt) <= 0) { const n = L.filter(a => a.room === f.room || routeLen(a.room, f.room) < 2); V.rsT = rr(5, 9); if (n.length) { sfx('radio', f, n.some(a => a.room === f.room) ? 1 : .5); if (n.some(a => a.room === f.room) && (V.olN = (V.olN || 0) + 1) % 3 === 1) { const q = OLDV_[V.olI = ((V.olI ?? -1) + 1) % OLDV_.length]; after(.5, 'voice', q[0], q[1], q[2]); } } }
  /* --- the Regent --- */
  if (F.c_in && !F.met) {
    const on = Post.who('c_tel1') || Post.who('c_tel2'); if (!V.telOn && (V.telT -= dt) <= 0) { V.telOn = 1; V.rgT = 0; V.rgA = 0; pursuitGoal(); }
    if (V.telOn === 1 && !on && !F.c_call) { V.rgA += dt; if ((V.rgT -= dt) <= 0) { V.rgT = 3.3; sfx('ring', at3_('c_lobby', 6.4, -1.95, 1.4), .8); sfx('ring', at3_('c_stage', 6.4, -1.55, 1.4), .8); } if (V.rgA > 48 && !V.rgH) { V.rgH = 1; sfx('radio', at3_('c_stage', 1.5, 1.9, 1), 1); voice('The loudspeaker', 'Whoever that is. Would you mind picking it up?', 3.6); } if (V.rgA > 100) Late.c_hung(); }
    if (V.gapT > 0 && (V.gapT -= dt) <= 0) Late.c_spliced();
  }
  if (any_('c_aud')) hallStep_(dt, F, V, set); if (F.g_creel && !F.nsit && !F.loose && !any_('c_aud')) { V.siT = (V.siT || 0) + dt; if (V.siT > 2.5) Late.c_sits(); }
  if (F.nsit && !F.loose) { V.odT = (V.odT || 6) - dt; if (V.odT <= 0) { V.odT = rr(8, 13); const [x, z] = [SEATX_(-1, 7), ROWS_[8]], p = L.find(a => a.room === 'c_aud' && hyp(a.x - x, a.z - z) < 5); if (p) { sfx('radio', at3_('c_aud', x, z, 1), .28); if (!F.odsaid) { F.odsaid = 1; tell(p, 'Somebody near the back has got a wireless on, under a blanket. They turn it down again.', 3.6); } } } }
  /* --- it is a wooden room, with a mile of film in it --- */
  if (F.c_burn) {
    coverStep_(dt); if (!F.port && !V.ask) { V.poW = (V.poW || 0) + dt; if (V.poW > 1.6) Late.c_port('down'); }
    if (F.port && any_('c_booth')) { V.exT = (V.exT || 0) + dt; if (V.exT > 20 && !V.exS) { V.exS = 1; sees_('c_booth', 'The ceiling has begun to come down, in bits, and the bits are alight.', 3.2); } if (V.exT > 34) { V.exH = (V.exH || 0) - dt; if (V.exH <= 0) { V.exH = 1.2; for (const a of G.party) if (a.room === 'c_booth' && able(a)) hurtPerson(a, 4, 0, null, { quiet: 1, burn: 1, force: 1 }); } } }
    /* it waits until you come in */ if (f && f.room === 'c_aud' && F.port === 'down' && !V.hlN) { if (any_('c_aud')) { V.hlN = 1; sfx('radio', f, 1.2); } else f.stay = Math.max(f.stay || 0, [8, 6, 4.5, 3.5][set] * (al ? 1.2 : 1)); }
    if (F.port === 'up' && !F.c_rope && !V.rpQ) { const a = L.find(q => q.room === 'c_roof' && q.x < -1 && q.st !== 'cross'); if (a) Late.c_ropeat(a.i); }
    if (V.rpQ && !F.c_rope && !V.ask) { V.rpW = (V.rpW || 0) + dt; if (V.rpW > 1.8) Late.c_roped('hold'); }
  }
  if (V.irD && V.iron < 1) { V.irV = (V.irV || 0) + 30 * dt; V.iron = Math.min(1, V.iron + V.irV * dt / IRONH_); if (V.iron >= 1) Late.c_ironland(); }
  if (V.irS === 1 && f && f.room === 'c_aud') { if (f.st !== 'down' && f.st !== 'rise') Object.assign(f, { st: 'away', z: Math.max(f.z, IRONZ_ + .95), yaw: PI, path: null }); V.irB -= dt; if ((V.irK = (V.irK || 1) - dt) <= 0) { V.irK = rr(1.3, 2.2); sfx('slam', at3_('c_aud', f.x, IRONZ_, 1.4), 1.4); Fx.go('quake', 'c_aud', .5); } if (V.irB <= 0) Late.c_bent(); } if (V.irX) V.irU = Math.min(1, (V.irU || 0) + dt * 1.1); V.irW = Math.max(0, (V.irW || 0) - dt);
  if (f && f.pinz && f.st === 'down' && !any_('c_aud') && !any_('c_stage')) nemOff_();
  /* --- the square --- */
  if (F.in1_c_square) {
    if (any_('c_square') || V.bqN) queueStep_(dt, F, V, set); if (V.cdT > 0 && any_('c_square') && (V.cdT -= dt) <= 0) { F.c_card = 1; tm_('card'); sees_('c_square', 'Something small and white comes down out of the sky, turning over, and lands by the seats.', 3.6); }
    if (V.airT > 0) { if ((V.airN = (V.airN || 0) - dt) <= 0) { V.airN = 1.1; sfx('engine', at3_('c_square', .6, 3.2), .35); } V.airT -= dt; if (V.airT <= 0) { V.airT = 0; F.c_air = 1; sfx('steam', at3_('c_square', .6, 3.2), 1.1); sees_('c_square', 'It coughs, and then it holds its breath. There is air in it.', 3); pursuitGoal(); } }
    if (!F.linego && !qdoor_() && (queue_().length < 4 || F.qwoke)) { F.linego = 1; pursuitGoal(); } if (F.linego && !F.c_drop && any_('c_square') && ((V.bdN || 0) > 7 || L.some(a => a.room === 'c_square' && hyp(a.x - TWX_, a.z + 8) < 4.2))) Late.c_dropin(); if (V.busQ && !F.v_bus && !V.ask) { V.bsW = (V.bsW || 0) + dt; if (V.bsW > 1.6) Late.c_bus('tower'); }
  }
  /* --- the clock --- */
  if (F.c_barred && f && f.room === 'c_square') { V.tbT = (V.tbT ?? 1.3) - dt; if (V.tbT <= 0) { V.tbN = (V.tbN || 0) + 1; V.tbT = 2.3; sfx('slam', at3_('c_shaft', 0, 3.9, 1.4), 1.6); Fx.go('quake', 'c_shaft', .8); if (V.tbN > 2) { nemOff_(); V.nr = []; after(2.2, 'sfx', 'scrab', 'c_shaft', 0, 3.9, 1.2); } } }
  if (F.in1_c_tower && !F.faces && Post.who('c_faces')) V.shade = Math.min(.34, (V.shade || 0) + dt * .010);
  if (F.faces && !F.ndial) { V.glT -= dt; V.shade = Math.min(.90, (V.shade || 0) + dt * .009); if (V.glT <= 0 && !V.ask && (L.some(a => a.room === 'c_tower' && a.st !== 'cross') || V.glT < -14)) Late.c_glass(); }
  if (F.faces && !V.over) { V.wvT -= dt; const n = G.foes.filter(o => o.room === 'c_tower' && o.ty !== 'nemesis' && o.st !== 'dead').length, cap = [2, 3, 4, 5][set] + Math.min(1, mob()); if (V.wvT <= 0 && V.wvN < cap && n < (al ? 2 : 3) && any_('c_tower')) { if (F.c_barred) { F.c_barred = 0; unlock('c_tdoor'); sfx('snap', at3_('c_tower', -3.5, -4.4, -1), 1.6); sees_('c_tower', 'A long way down, the bar goes.', 2.8); V.wvT = 7; } else { V.wvN++; V.wvT = rr(12, 18) * (al ? 1.25 : 1); newFoe('walker', 'c_tower', -3.52, -3.95, { yaw: .5, hunt: 1, look: ['w_townE', 'w_townB', 'w_copB', 'w_townF', 'w_robe', 'w_townA'][V.wvN % 6], pace: rr(.68, .95) }); } } }
  if (V.over && any_('c_bell') && !F.c_final) { const a = L.find(q => q.room === 'c_bell' && q.st !== 'cross'); if (a) Late.c_top(a.i); } bellStep_(dt, F, V);
  if (F.c_final && !F.c_heli && !F.c_done) { if (V.heli) V.heli = [damp(V.heli[0], -12.4 + Math.sin(G.t * .31) * 1.2, .8, dt), damp(V.heli[1], 3.2 + Math.sin(G.t * .47) * .5, .8, dt), damp(V.heli[2], -2.6 + Math.cos(G.t * .27) * 2.0, .8, dt), 1.35 + Math.sin(G.t * .23) * .14]; const g = nem_(); /* not the one from the start of this step: c_top puts a new one there */ if (!V.dnQ && (!g || g.st === 'down')) { V.dnQ = 1; after(g ? 1.5 : 1, 'c_helin', V.mw); } } if (F.c_heli && !F.c_done && !V.ask) { V.lnW = (V.lnW || 0) + dt; if (V.lnW > 1.8) Late.c_line('cut'); }
  /* --- he said that he would be all right --- */
  if (m && m.ctl === 'ai' && F.keys && !F.c_done) {
    if (m.st === 'down') { V.mdT = (V.mdT || 0) + dt; if (V.mdT > [34, 30, 26, 22][set]) { V.mdT = 0; Act.set(m, 'free'); m.hp = Math.max(m.hp, m.mhp * .24); m.bleed = 0; m.ifr = 2.5; say(m, V.mdN ? 'I’m all right. I said so the last time.' : 'I’m all right. I said that I would be.', 3); V.mdN = (V.mdN || 0) + 1; } } else V.mdT = 0;
    if (V.ltM > 0) { const a = L[0]; if (!a || m.room === a.room && (m.room !== 'c_aud' || m.z < IRONZ_ - .5)) V.ltM = 0; else if (m.st !== 'down' && (V.ltM += dt) > 9 && a.st !== 'cross' && !a.tr) { V.ltM = 0; bring_(m, a.room, a.x - Math.sin(a.yaw) * .9, a.z - Math.cos(a.yaw) * .9, a.yaw); if (Stage.blocked(Stage.get(a.room), m.x, m.z, .26)) { m.x = a.x; m.z = a.z; } m.ifr = 1.5; say(m, 'I went round. There’s always a way round. They showed me on a map.', 3.4); } }
  }
  if (v && !alive(v) && !V.lostV) { V.lostV = 1; for (const p of G.party) if (p !== v && alive(p)) { Act.set(p, 'gone'); p.left = 1; } }
}

/* what people say when they first see a room. What he says comes a little later, because he has thought about it */
const CFIRST_ = {
  c_alley: 'The back of the Regent. Somebody has put the rubbish out. There is a door, and a bell beside it.', c_aud: 'There is somebody in every seat. They have each got a blanket over their heads, all the way down, and they are all facing the picture.', c_stage: 'From behind it is all the wrong way round. A very large woman says goodbye to somebody, and looks out of a window on the other side.',
  c_roof: 'You can see most of it from up here. It is mostly on fire. There is a clock, over there, with a light in it that goes round.', c_shaft: 'It is cold, and it ticks. Somebody has wiped his feet.', c_tower: 'There is nobody here. The cup is still warm. He has got you up on a board, in order, by date.'
}, CMATE_ = { c_lobby: 'I’ve got all their names written down. I don’t want to leave them on the desk.', c_stage: 'I slept on that one. That was Wednesday.', c_square: 'I told them that there would be a bus. I never said where.', c_shaft: 'He takes these two at a time. You can hear him from the square.', c_tower: 'That’s his cup. He’s very particular about that cup.' };
function pursuitOn_(ev, a, b) {
  const F = G.flags, V = G.v, hum = a && a.person && (a.ctl !== 'ai' || !humans().length);
  if (ev === 'enter') {
    if (a.person) a.sc.doors = (a.sc.doors || 0) + 1; if (!hum) return; const r = a.room, m = who_('mateo');
    if (r === 'c_lobby' && !F.c_in) return Late.c_sign(a.i); if (r === 'c_stage' && !F.c_in) return Late.c_back(a.i);
    if (r === 'c_booth' && !F.met && a.id !== 'mateo') { if (G.party.some(q => Bag.find(q, 'creel') >= 0)) return Late.c_meet(a.i); if (!F.bt1) { F.bt1 = 1; const n = npc('mateo'); if (n && n.st !== 'gone') after(.9, 'npcSay', 'mateo', 'Shut the door, please. It’s the light. Have you got the other reel? It’s in the iron cupboard, on the stage.'); } }
    if (r === 'c_alley' && F.c_burn) { F.in1_c_alley2 = 1; const f = nem_(); if (F.port === 'down' && !F.c_rope && !V.rpQ) { if (F.pinned || f && f.st === 'down' && f.dur - f.t > 12) { F.c_rope = F.c_rope || 0; F.v_mateo = 'whole'; V.rpQ = 1; F.c_rope = 'no'; nemOff_(); V.nr = []; tell(a, 'Nobody comes out after you. It is the first time since ten past five.', 4); } else return Late.c_ropeat(a.i); } pursuitGoal(); }
    if (r === 'c_square' && !F.in1_c_square) return Late.c_sq(a.i);
    if (F['in1_' + r]) return pursuitGoal(); F['in1_' + r] = 1; if (CFIRST_[r]) tell(a, CFIRST_[r], 5); if (r === 'c_tower') tm_('tower'); if (m && F.keys && CMATE_[r] && m.ctl === 'ai' && m.st !== 'down') after(6.5, 'say', m.i, CMATE_[r]); return pursuitGoal();
  }
  if (ev === 'pick') { const k = b && b.k; if (!k || F['g_' + k]) return; if (!ITEMS[k] || ITEMS[k].type !== 'key' && !['nhead', 'nreel'].includes(k)) return; F['g_' + k] = 1; after(.05, 'goal_'); if (k === 'trial2') tell(a, 'A can of film, the size of a saucer. TRIAL 2. POINT C. There is a clean label on it, and a stamp for today.', 4.5); if (k === 'creel') tell(a, 'The Lantern Keeper, reel two. Somebody has written on the lid: THEY LIKE THIS ONE.', 4); return; }
  if (ev === 'kill') { if (b && b.seat_ === 2 && !F.g_boothkey && !F.kdrop) { F.kdrop = 1; drop(b.room, b.x, b.z, 'boothkey', 1); for (const q of us_()) if (q.room === b.room) tell(q, 'There is a key round his neck. He had it in his hand.', 3.5); } return; }
  if (ev === 'mix') { if (b === 'gaff' || b && b.k === 'gaff') mark('gaff'); return; }
  if (ev === 'clock') { if (F.c_final) return voice('Ruth', a > 30 ? 'That’s one minute. I can’t stay here.' : a > 10 ? 'Thirty seconds. I mean it, Valerie.' : 'Ten.', 2.4); if (F.faces) return a < 60 ? voice('Ruth', a > 10 ? 'I can see the glass. I can see that there is somebody on it.' : 'Nearly. Get to a ladder.', 2.8) : 0; if (F.c_call && !F.met) voice('Mateo', a > 30 ? 'That’s about a minute. Excuse me for shouting.' : a > 10 ? 'Half a minute.' : 'It’s going to run out.', 2.6); return; }
  if (ev === 'bossDown' && a && a.ty === 'nemesis') { if (a.room === 'c_bell') { sees_('c_bell', 'It goes down on its hands. Nobody has ever seen it do that.', 3); return; } part_(a.room, a.x, a.z); for (const q of us_()) if (q.room === a.room) after(5.4, 'tellP', q.i, 'It is only sitting down. It has done it before.', 3); return; }
  if (ev === 'bossUp' && a && a.ty === 'nemesis') { for (const q of us_()) if (routeLen(q.room, a.room) < 3) tell(q, 'It gets up. It picks its arm up off the floor, and puts it back where it goes.', 3.2); }
}

/* what Mateo does without being told */
function pursuitJob_(a) {
  const F = G.flags, V = G.v, H = humans(), none = !H.length, f = nem_(), near_ = r => H.some(h => h.room === r) || none && a.room === r, at = (x, z, r, rm) => H.some(h => h.room === rm && hyp(h.x - x, h.z - z) < r), T_ = d => CTODO_.find(T => T.d === d), late = (k, s) => { const t = V['j_' + k] ?? (V['j_' + k] = G.t); return G.t - t > (none ? 2 : s); };
  const todo = (T, now) => { const q = T.b || (T.at ? T.at(F, V, a) : [T.x, T.z]); return q && { room: T.r || a.room, x: q[0], z: q[1], r: .45, now, act: w => { if (w.st === 'free') doIt_(w, T); } }; }; if (a.st !== 'free' && a.st !== 'man') return null;
  /* the bell, when it is on the other side of it */
  if (F.c_final && !F.c_heli && a.room === 'c_bell' && f && f.room === 'c_bell' && !['down', 'rise', 'away'].includes(f.st) && Math.abs(f.x - BELL_.at[0]) < 1.5 && Math.abs(V.bl.v) < 1.1) { const s = f.z > BELL_.at[1] ? -1 : 1; if ((a.z - BELL_.at[1]) * s > .6) return { room: 'c_bell', x: BELL_.at[0], z: s > 0 ? 1.45 : -1.95, r: .5, now: 1, act: w => { if (w.st === 'free') doIt_(w, T_('c_swing')); } }; }
  if (f && f.room === a.room && !['down', 'away'].includes(f.st)) return null;
  for (const [id, k, s] of [['c_tune', 'in1_c_tower', 70], ['c_faces', 'c_tuned', 75]]) { const P = Post.def(id); if (!P || P.ok && !P.ok(F, V) || !F[k] || Post.who(id) || !near_(P.room) || at(P.x, P.z, 1.3, P.room)) continue; if (late('b_' + id, s)) { const j = Post.go(a, id); if (j) return j; } }
  for (const T of CTODO_) { if (!T.bot || !T.r || !near_(T.r) || a.room !== T.r || T.r === 'c_square' && F.in1_c_tower || !T.ok(F, V, a)) continue; if (at(T.x, T.z, 1.5, T.r)) { V['j_' + T.d] = G.t; continue; } if (T.d === 'c_bar' && G.party.some(q => alive(q) && !q.saved && !['c_shaft', 'c_tower', 'c_bell'].includes(q.room))) continue; if (late(T.d, T.bot)) { const j = todo(T, 0); if (j) return j; } }
  return null;
}

/* ---------- and afterwards ---------- */
Object.assign(SCN.pursuit, {
  warm: () => [() => Dyn.ctruck(), () => Dyn.ctruckd(), () => Dyn.cbus(0), () => Dyn.cbus(1), () => Dyn.cbusg(), () => { Dyn.cbell(); Dyn.cclap(); }, () => Dyn.ciron(), () => { Dyn.cstood(0); Dyn.cstood(1); }, () => { Dyn.cstood(2); Dyn.cstood(3); }, () => [0, 1, 2, 3].forEach(i => Dyn.cfar(i)), () => { Dyn.codd(); Dyn.cbarb(); }, () => { Dyn.helib(); Dyn.rotorh(); Dyn.rotorb(); Dyn.beamc(); }],
  outro: F => [{ r: 'c_square', e: [-6.2, 1.5, -1.2], e2: [-5.6, 1.7, -1.9], t: [1.6, 9.5, -12], f: 50, d: 9.5, none: 1, snd: 'faroff', fl: { c_card: 0 } }],
  ending(n, F) {
    const V = G.v, m = who_('mateo'), k = V.ln, a = k === 'jump' ? '“This is Hollis,” says the radio in the clock, to an empty room. “I’ve come down in a field. I’m all right. I can’t say the same for the field.”' : k === 'late' ? 'Ruth goes round twice, as low as she dares, and then she has to go and find somewhere to put it down.' : 'Ruth goes up until she is only another light. She says that she will be back on Sunday. She says it twice, in case it hasn’t got through.';
    if (m && !m.saved) return ['A mile and a quarter', a + '\n\nIt is a mile and a quarter to the General. She does it by the walls. She tells herself that she is nearly there, because there is nobody else to say it.'];
    return ['Nearly there', a + '\n\nMateo carries her. It is a mile and a quarter to the General, and nobody they meet wants to be spoken to. He tells her that they are nearly there. He says it at the clock, and at the bank, and at the corner by the school.\n\n' + (F.v_mateo === 'cut' ? '“You cut it,” he says, about half way.\n\n“Yes,” she says.\n\n“I only wanted to know if you were still awake.”' : F.v_mateo === 'held' ? '“There were two hundred labels in that,” he says, about half way. She doesn’t laugh. He hadn’t thought that she would.' : '“What was it like?” he says, about half way. “Your street.” She tells him as far as the wool shop.') + '\n\nAfter that she stops asking what time it is.'];
  },
  coda(F, V, won) {
    if (!won) return ['In the clock a man looks at his watch, and fills in the last line.']; const o = [], n = V.bdN || 0;
    if (F.ack) o.push('Mrs. Ackerley was seen on Mill Street at about nine, in her good coat, with her case, and with something pink under her arm. She seemed to know where she was going.');
    o.push(F.busin ? 'The Courier did not come out on Saturday. There is a bus in the front office.' : n > 3 ? `There are ${num_(n)} people on the bus in the square. They are all sitting down. Nobody has asked the driver why it doesn’t go.` : 'There is a bus in the square, with its lights on. It is waiting for the people from the Regent.');
    o.push(have_e('trial2') ? 'In her pocket there is a can of film, the size of a saucer. She has asked him twice to see whether it is still there.' : 'There was an iron cupboard on the stage of the Regent, and a can in it with a clean label. Film burns very well.');
    o.push(F.vlog ? 'Somebody has come back to the clock for his cup. He has noticed what is missing. He has started another one.' : 'Somebody has come back to the clock for his cup. He writes down the time.'); o.push('What is on the belfry has been told to wait there. It has got very good at it.'); return o;
  },
  tale: (F, V, won) => !won ? {} : ({ act3a: 1, v_road: V.road || 0, v_hall: F.port || 0, v_mateo: F.v_mateo || 'whole', v_bus: F.v_bus || 0, v_ruth: V.ln === 'jump' ? 'hit' : 'ok', v_ln: V.ln || 0, v_can: have_e('trial2') ? 1 : 0, v_log: F.vlog ? 1 : 0, v_ack: F.ack ? 1 : 0, v_parts: V.parts || 0, v_shots: score_().shots, v_hits: score_().hits, chest: (V.chest || []).map(i => i ? { k: i.k, n: i.n } : null) })
});

/* ---------- what is not where it was. Only while she is looking for the way up to the box: before that there is no time, and after it there is less ---------- */
SHIFTS.pursuit = [
  { id: 'bag1', r: 'c_lobby', at: [-1.42, 4.12], snd: 'drag', say: ['That bag was with the others. It has got as far as the door.', 'Somebody has packed.'] },
  { id: 'bag2', r: 'c_lobby', at: [-1.42, 4.12], of: 'bag1', snd: 'settle', say: ['The bag has gone. I didn’t hear the door.'] },
  { id: 'stood1', r: 'c_aud', at: [-2.7, 7.3], when: F => !F.c_up, say: ['One of them has stood up. At the back.', 'They were all sitting down. I looked.'] },
  { id: 'stood2', r: 'c_aud', at: [-2.7, 7.3], of: 'stood1', when: F => !F.c_up, say: ['The one at the back isn’t there now.'] },
  { id: 'cot1', r: 'c_stage', at: [-4.3, 2.05], snd: 'creak', say: ['That bed was empty.'] },
  { id: 'case1', r: 'c_alley', at: [1.62, -3.12], snd: 'settle', say: ['Somebody has put a case down under that sign.', 'They’ve started a queue.'] }
];
LAMPS_.pursuit = [['c_stage', -5.3, -1.7]];
CALLS_.pursuit = [
  { id: 'horn', r: 'c_stage', at: [1.5, 1.9], near: 3.4, t: 70, who: 'The loudspeaker', s: '“Ladies and gentlemen, we are sorry for the wait. Will whoever is behind the screen please come and sit down.”', then: ['That isn’t in the picture.', 'I’ve seen this picture. Nobody says that.'] },
  { id: 'box', r: 'c_square', at: [-9.9, -2.2], near: 1.6, t: 60, who: 'The receiver', s: '“Thank you for waiting. You are number thirteen in the queue.”', then: ['There are twelve of them. I counted.', 'Hang it up. Hang it up and come away.'] }
];
PHONES_.c_square = [-10.6, -2.2]; /* the call box. Not the two in the picture house: those ring for a reason */
Object.assign(UNDER, { c_tower: 'stepb', c_shaft: 'stepb', c_bell: 'stepw' });
