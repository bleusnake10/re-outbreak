/* ---------- the lurcher: how it hunts, and how it holds itself ----------
   It cannot see. It hears somebody running from across a room, somebody walking from a few steps off, and somebody standing still hardly at all.
   It goes to where the noise was. In twos and threes one comes in while the others go round; it takes hold, and it shakes.                       */
const loud = a => a.st === 'held' ? 9 : a.st === 'down' ? 2.4 : ['swing', 'shove', 'stomp', 'charge', 'sweep', 'roll', 'toss', 'hurt', 'help'].includes(a.st) ? 4.6 : a.st === 'reload' ? 3 : a.sp > 2.1 ? 7.5 : a.sp > 1.15 ? 2.9 : a.sp > .2 ? 1.9 : a.st === 'man' || a.st === 'work' ? 1.7 : 1.05;
const Pack = {
  busy: f => G.foes.some(o => o !== f && o.ty === 'lurcher' && o.room === f.room && ['wind', 'strike', 'grab'].includes(o.st)),
  /* a noise: something fell, somebody fired, somebody ran */
  hear(f, x, z, a) { if (['dead', 'grab', 'strike', 'rise'].includes(f.st)) return; f.hx = x; f.hz = z; f.hT = G.t; if (a) f.tg = a; f.trail = null; if (f.st === 'idle' || f.st === 'slump') f.wake = 1; },
  noise(room, x, z, r, a) { for (const f of G.foes) if (f.ty === 'lurcher' && f.room === room && hyp(f.x - x, f.z - z) < r * (f.st === 'slump' ? .6 : 1)) this.hear(f, x, z, a); },
  /* it can only come by a way that has nothing to turn in it */
  way: L => L.style !== 'ladder' && (NOLEAF(L) || !!(G.doors[L.id] && G.doors[L.id].br)) && isOpen(L),
  hunt(f, any) { let best = null, bl = 99; for (const a of G.party) { if (!alive(a) || a.room === f.room || ROOMS[a.room].calm) continue; const d = routeTo(f.room, a.room, any ? L => isOpen(L) && L.style !== 'ladder' : this.way); if (!d) continue; const n = routeLen(f.room, a.room); if (n < bl) { bl = n; best = d; } } return best && (!any || bl < 2) ? { room: f.room, x: best.ix, z: best.iz, id: best.L.id } : null; },
  tip(f) { for (const a of G.party) if (a.ctl !== 'ai' && alive(a) && a.room === f.room && !(a.dogW > 0) && dist2(a, f) < 8) { a.dogW = 1; tell(a, 'There is wax over its eyes. It goes by ear. Move quietly, and do not be where it last heard you.', 5.5); } },
  step(f, dt, S_, ox, oz) {
    let mv = 0; const D = FOE.lurcher, asleep = f.st === 'slump', H = G.party.filter(a => a.room === f.room); f.atk = 0;
    if (f.think <= 0) {
      f.think = .14; let b = null, bs = 1; for (const a of H) { if (!senses(f, a) || Stage.apart(f, a)) continue; const q = dist2(a, f) / (loud(a) * (asleep ? .5 : 1)) * (a.st === 'down' ? 2 : 1) * (f.tg === a ? .8 : 1); if (q < bs) { bs = q; b = a; } } for (const n of G.npcs) if (n.prey && n.room === f.room && n.st !== 'gone' && dist2(n, f) < 4 && !b) b = n;
      if (b) this.hear(f, b.x, b.z, b);
    }
    const T = f.tg && f.tg.room === f.room && (f.tg.npc ? f.tg.st !== 'gone' : senses(f, f.tg)) ? f.tg : null, ago = G.t - (f.hT ?? -99), hd = hyp((f.hx ?? 0) - f.x, (f.hz ?? 0) - f.z), known = ago < 1.7; f.swp = damp(f.swp || 0, ago < 6 ? clamp(angDiff(f.yaw, Math.atan2(f.hx - f.x, f.hz - f.z)), -1.1, 1.1) : 0, 7, dt);
    f.moan -= dt; if (f.moan <= 0) { f.moan = rr(3, 8); if (!asleep && f.st !== 'grab') sfx(known ? 'growl' : 'sniff', f, known ? .8 : .7); } if (!asleep && H.length) this.tip(f);
    if (f.st === 'idle' || asleep) { if (f.alert > 0) { f.alert -= dt; if (f.alert <= 0) f.wake = 1; } if (f.wake) { f.wake = 0; f.sleep = 0; f.st = asleep ? 'rise' : 'chase'; f.t = 0; f.cool = Math.max(f.cool, asleep ? .2 : .5); sfx('growl', f, 1); } else if (f.hunt && !f.sleep && !asleep) { f.st = 'chase'; f.t = 0; } f.sp = damp(f.sp, 0, 8, dt); return moveFoe(f, 0, dt, S_, ox, oz, Hound.stride(f.sp)); }
    if (f.st === 'stagger') { if (f.t > f.dur) { f.st = 'chase'; f.t = 0; f.cool = Math.max(f.cool, .5); } }
    else if (f.st === 'grab') {
      const a = f.grab; if (!a) { f.st = 'stagger'; f.t = 0; f.dur = .8; } else { f.yaw = turnTo(f.yaw, Math.atan2(a.x - f.x, a.z - f.z), 9 * dt); a.x = damp(a.x, f.x + Math.sin(f.yaw) * .66, 12, dt); a.z = damp(a.z, f.z + Math.cos(f.yaw) * .66, 12, dt); a.yaw = turnTo(a.yaw, f.yaw + PI, 9 * dt); f.bite = (f.bite || 0) + dt; if (f.bite > .7) { f.bite = 0; if (a.person) hurtPerson(a, 5.5, 1.3, null, { force: 1, quiet: 1, bleed: .3 }); sfx('bite', a, .9); sfx('snarl', f, .6); Fx.go('spray', a.room, (a.x + f.x) / 2, a.y + 1.2, (a.z + f.z) / 2, 0, 0, 4, 0); } }
    }
    else if (f.st === 'wind') { f.yaw = turnTo(f.yaw, Math.atan2(f.hx - f.x, f.hz - f.z), 5 * dt); if (f.t > .52) { f.st = 'strike'; f.t = 0; f.did = 0; sfx('snarl', f, 1.3); } }
    else if (f.st === 'strike') {
      const L = .42; if (f.t < L) { f.x += Math.sin(f.yaw) * 6.4 * dt; f.z += Math.cos(f.yaw) * 6.4 * dt; }
      if (!f.did && f.t < L + .1) for (const a of H) if (!f.did && able(a) && a.ifr <= 0 && a.st !== 'hide' && !Stage.apart(a, f) && dist2(a, f) < .82 && Math.abs(angDiff(f.yaw, Math.atan2(a.x - f.x, a.z - f.z))) < 1.1) {
        f.did = 1; if (a.st !== 'held' && a.st !== 'cross' && !G.god && !(a.grT > G.t) && rnd() < .42) { f.grab = a; f.bite = .25; Act.set(a, 'held', { by: f, free: 0 }); f.st = 'grab'; f.t = 0; sfx('bite', a, 1.2); if (a.ctl === 'ai') Talk.say(a, 'held', 1); else Talk.any('playerHeld', a); return; } hurtPerson(a, D.dmg, D.fv, f, { bleed: .35 }); sfx('bite', a, .8);
      }
      for (const n of G.npcs) if (!f.did && n.prey && n.room === f.room && dist2(n, f) < .9) { f.did = 1; Script.on('npcHit', n, f); }
      if (f.t > L + .55) { f.st = 'chase'; f.t = 0; f.cool = rr(1.5, 2.8) - DF().more * .2; f.orbit = rnd() < .5 ? 1 : -1; }
    } else if (f.st === 'bang') stepBang(f, dt);
    else {
      const turn = (g, k) => { f.yaw = turnTo(f.yaw, Math.atan2(g.x, g.z), k * dt); }, sharp = g => clamp(1.25 - Math.abs(angDiff(f.yaw, Math.atan2(g.x, g.z))) * .75, .25, 1);
      if (f.lure) { f.lure[2] -= dt; const g = goTo(f, f.lure[0], f.lure[1], dt); if (g.d > .55) { turn(g, 8); mv = (g.d > 2.5 ? 3.8 : 1.5) * sharp(g); } else f.atk = 1; if (f.lure[2] <= 0) { f.lure = null; f.hT = -99; } }
      else if (known && T) {
        f.lost = 0; f.trail = null; const g = goTo(f, f.hx, f.hz, dt), clear = Stage.sight(S_, f.x, f.z, f.hx, f.hz), free = f.cool <= 0 && !this.busy(f) && myTurn(f, T);
        if (T.st === 'down') { if (hd < .85) { if (f.cool <= 0) { nibble(f, T, 4, 1.5); sfx('bite', f, .6); } } else { turn(g, 7); mv = 2.4 * sharp(g); } }
        else if (free && clear && hd < 3.3) { f.st = 'wind'; f.t = 0; sfx('growl', f, 1.3); }
        else if (!free && hd < 5) { /* round and round, just out of reach */ const o = f.orbit || (f.orbit = f.id % 2 ? 1 : -1), a = Math.atan2(f.x - f.hx, f.z - f.hz) + o * .75, R = 2.9 + (f.id % 3) * .35, q = goTo(f, f.hx + Math.sin(a) * R, f.hz + Math.cos(a) * R, dt); turn(q, 7); mv = (hd < 1.7 ? 3.3 : 2.35) * sharp(q); if (f.skT > .6 && f.sp < .5) f.orbit = -o; }
        else { turn(g, 7); mv = (hd > 4.4 ? 4.3 : 3) * sharp(g); }
      }
      else if (ago < 8) { /* it had you a moment ago. It goes there, and puts its nose down */
        const w = f.nz && f.nz[2] > G.t ? f.nz : (f.nz = ago < 2.4 ? [f.hx, f.hz, G.t + .3] : [f.hx + rr(-1.9, 1.9), f.hz + rr(-1.9, 1.9), G.t + rr(1.1, 2.2)]), g = goTo(f, w[0], w[1], dt); f.atk = 1; if (g.d > .45) { turn(g, 5); mv = (ago < 2.4 ? 2.2 : .85) * sharp(g); }
      }
      else if (f.trail && f.trail.room === f.room) { const e = f.trail, g = goTo(f, e.x, e.z, dt); if (g.d > .8) { mv = 3.4 * sharp(g); turn(g, 6); f.dw = NOLEAF(LINKS.find(l => l.id === e.id)) ? .1 : rr(1.6, 3); } else atDoor(f, dt, e.id); }
      else { f.trail = null; f.tg = null; const tr = f.hunt || G.v.hunt ? this.hunt(f) || (rnd() < dt * .12 ? this.hunt(f, 1) : null) : null; if (tr) f.trail = tr; else { f.lost = (f.lost || 0) + dt; mv = wander(f, dt) ? .95 : 0; f.atk = mv ? 1 : 0; if (f.lost > 11 && !f.hunt) { f.st = 'idle'; f.t = 0; f.lost = 0; } } }
    }
    if (f.st !== 'grab') moveFoe(f, mv, dt, S_, ox, oz, Hound.stride(f.sp)); else f.sp = damp(f.sp, 0, 8, dt);
  }
};
const _toe = [[.081, 0, .276, 0, 0], [-.081, 0, .276, 0, 0], [.075, 0, -.292, 0, 0], [-.075, 0, -.292, 0, 0]];
function poseHound(f, dt, time) {
  const r = f.rig, D = Hound.D; if (!D) { Hound.load(); return; } const id = f.id, st = f.st, Q = Hound.gait(f.sp), am = smooth(.1, .9, f.sp), u = f.ph / TAU, s = (k, o = 0) => Math.sin(TAU * (u * k + o)), S_ = Stage.get(f.room), sw = f.swp || 0, wob = Math.sin(time * 1.3 + id * 2.1);
  const T = { y: 0, z: 0, rx: 0, ry: 0, rz: 0, ar: 0, bn: 0, nk: .16, ny: 0, hd: -.08, hz: 0, jw: -.20, tl: .10, tm: 0, ty: .06 * wob, ff: 0, fh: 0, br: .012 * Math.sin(time * (st === 'slump' ? 1.5 : 9)) }, L = _toe.map(q => q.slice()); let k = 10, air = 0;
  /* turning: it goes round itself, nose first and tail last */
  const dy = r.yw === undefined || r.yw === null ? 0 : angDiff(r.yw, f.yaw) / Math.max(dt, .004); r.yw = f.yaw; r.tw = damp(r.tw || 0, clamp(dy, -5, 5), 7, dt); const tw = r.tw; T.bn += tw * .085; T.ny += tw * .07; T.ty -= tw * .11; T.rz -= tw * .02 * am;
  /* walk, trot, gallop: the back stays flat, bounces, and folds */
  const w0 = am * (1 - Q.t), w1 = am * Q.t * (1 - Q.g), w2 = am * Q.g; T.y += .006 * s(2, .1) * w0 + .014 * s(2, .10) * w1 + (.030 * Math.cos(TAU * 2 * (u - .40)) - .035) * w2; T.rz += .020 * s(1, .12) * w0 + .012 * s(1) * w1; T.bn += .05 * s(1, .2) * w0 + .03 * s(1, .2) * w1; T.nk += .05 * s(2, .3) * w0 + (.10 + .03 * s(2, .3)) * w1 + (.34 - .13 * s(1, .22)) * w2; T.hd += .10 * w1 * -1 + -.24 * w2; T.ar += .52 * Math.cos(TAU * (u - .93)) * w2; T.rx += -.085 * s(1) * w2; T.jw += .05 * w1 + .12 * w2 + .03 * Math.sin(time * 14) * am; T.tl += .22 * w1 + .62 * w2; T.tm += .16 * w2 - .05 * w1; T.ty += .16 * s(1, .3) * (w0 + w1);
  const nose = q => { T.nk += .70 * q; T.hd += .26 * q; T.y -= .035 * q; T.rx += .05 * q; };
  const down = () => { const o = f.fall || 1; T.rz = 1.50 * o; T.y = -.535; T.ar = .10; T.nk = .05; T.hd = -.10; T.ny = -.30 * o; T.bn = -.10 * o; T.jw = -.04; T.tl = -.3; T.ty = -.20 * o; T.ff = T.fh = 1; T.br = 0; [[.10, .02, .44, .5, .5], [-.10, .06, .34, .7, .8], [.10, .03, -.30, .5, .3], [-.10, .07, -.44, .6, .4]].forEach((q, i) => { L[i] = [q[0] * .5 - .045 * o, q[1], q[2], q[3], q[4]]; }); };
  const lie = () => { T.y = -.335; T.rx = -.13; T.z = -.02; T.nk = .92 + .02 * Math.sin(time * 1.5); T.hd = -.28; T.hz = .10 * (id % 2 ? 1 : -1); T.ny = .22 * (id % 2 ? 1 : -1); T.jw = -.24; T.tl = -.10; T.ty = .5 * (id % 2 ? 1 : -1); T.ar = .25; T.ff = T.fh = 1; const o = .335; L[0] = [.105, o - .025, .60, 0, -1.32]; L[1] = [-.095, o - .025, .55, 0, -1.32]; L[2] = [.17, o + .01, -.13, 0, -1.22]; L[3] = [-.16, o + .01, -.17, 0, -1.22]; };
  switch (st) {
    case 'dead': k = 8; down(); break;
    case 'slump': k = 7; lie(); break;
    case 'rise': { k = 9; const t = clamp(f.t / 1.1, 0, 1); if (t < .22) lie(); else { T.y = lerp(-.28, 0, smooth(.2, .9, t)); T.rx = -.30 * Math.sin(PI * smooth(.2, .8, t)); T.nk = .3; T.jw = .05; T.ff = 0; T.fh = t < .5 ? 1 : 0; L[2] = [.12, .20, -.18, 0, -.2]; L[3] = [-.12, .20, -.18, 0, -.2]; } break; }
    case 'wind': { k = 13; T.y = -.115; T.z = -.07; T.rx = .085; T.nk = .34; T.hd = -.30; T.ny = sw * .4; T.jw = -.02 + .05 * Math.sin(time * 34); T.tl = -.12; T.ar = .16; T.rz = .012 * Math.sin(time * 41); break; }
    case 'strike': { const e = f.t / .42; k = 24; if (e < 1) { const h = Math.sin(PI * clamp(e, 0, 1)); T.y = .30 * h; T.rx = lerp(-.42, .24, smooth(.15, .95, e)); T.ar = lerp(-.30, .22, smooth(.4, 1, e)); T.nk = .30; T.hd = -.42; T.jw = .34; T.tl = .85; T.tm = .1; T.ff = 1; T.fh = smooth(.0, .22, e); L[0] = [.07, .20 - .10 * e, .62, .5, .1]; L[1] = [-.07, .25 - .12 * e, .56, .6, .2]; const hz = lerp(-.60, -.12, smooth(.45, 1, e)), hy = lerp(.10, .14, h); L[2] = [.07, hy, hz, .9, .7]; L[3] = [-.07, hy + .03, hz + .06, .9, .7]; air = 1; } else { const q = 1 - smooth(1, 1.9, e); T.y = -.10 * q; T.rx = .10 * q; T.nk = .42 * q + .16; T.jw = -.05; air = e < 1.08; } break; }
    case 'grab': { k = 14; const b = Math.sin(time * 23 + id) * (Math.sin(time * 2.9 + id) > -.25 ? 1 : .15), A = f.grab || G.party.find(a => a.st === 'held' && a.room === f.room && hyp(a.x - f.x, a.z - f.z) < 1.3), hy = A ? A.y - f.y : 0; T.rx = -1.02 + .03 * b; T.y = .10 + hy * .5; T.z = -.02; T.ar = -.12; T.nk = .34; T.hd = .52 + .06 * Math.sin(time * 11); T.ny = .30 * b; T.hz = .22 * b; T.jw = .02 + .10 * Math.sin(time * 9); T.tl = -.3; T.ty = .3 * b; T.rz = .05 * b; T.ff = 1; T.bn = .10 * b; L[0] = [.115, .33, .60, 1.2, .4]; L[1] = [-.115, .30, .62, 1.2, .4]; break; }
    case 'stagger': { k = 17; const e = Math.sin(clamp(f.t / f.dur, 0, 1) * PI), o = id % 2 ? 1 : -1; T.rz = .42 * e * o; T.y = -.10 * e; T.z = -.10 * e; T.ny = -.75 * e * o; T.nk = .16 - .25 * e; T.hz = .5 * e * o; T.jw = .22 * e - .1; T.bn = -.35 * e * o; T.tl = -.35 * e; break; }
    case 'bang': { k = 18; const q = time * 11 + id, a = Math.max(0, Math.sin(q)), b = Math.max(0, -Math.sin(q)); T.rx = -.34; T.y = .03; T.ar = -.1; T.nk = .28; T.hd = -.1; T.jw = -.02; T.ff = 1; L[0] = [.07, .02 + .20 * a, .44 + .05 * a, .8, -.2]; L[1] = [-.07, .02 + .20 * b, .44 + .05 * b, .8, -.2]; break; }
    case 'cross': case 'chase': if (f.atk) { nose(1 - .35 * w1); T.ny += .32 * Math.sin(time * 2.1 + id) * (1 - am * .5); T.hd += .05 * Math.sin(time * 13); T.jw = -.24; } else { T.ny += sw * .45; if (!am) { T.jw = -.06; T.nk -= .06; } } break;
    default: { /* standing: nose down, then all at once head up, to listen */ k = 4.5; const c = (time * .16 + id * .37) % 1, up = smooth(.52, .56, c) * smooth(.98, .92, c); nose((1 - up) * .8); T.ny += (1 - up) * .30 * Math.sin(time * .9 + id) + up * (sw * .5 + .35 * Math.sin(Math.floor(time * .16 + id * .37) * 2.7)); T.hz += up * .30 * Math.sin(Math.floor(time * .16 + id * .37) * 1.9); T.nk -= .10 * up; T.jw = -.25; if (up > .5) k = 11; }
  }
  if (f.hurtT > 0 && st !== 'dead') T.ny += .25 * (id % 2 ? 1 : -1); const ramp = S_.R.ht && st !== 'cross' && !f.tr, gnd = ramp ? (x, z) => { const h = Stage.ht(S_, x, z); return Math.abs(h - f.y) < .6 ? h : f.y; } : null; if (gnd && !T.ff) { const sy = Math.sin(f.yaw), cy = Math.cos(f.yaw), a = gnd(f.x + sy * .28, f.z + cy * .28), b = gnd(f.x - sy * .29, f.z - cy * .29); T.rx += Math.atan2(b - a, .57); T.y += (a + b) / 2 - f.y; }
  r.solve(k, dt, f, T, L, Q, gnd, air);
}
