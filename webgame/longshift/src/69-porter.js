/* ---------- Mr. Tench ----------
   He was the mortuary porter here. He has been dead since the winter of 1957, and nobody has told him. It got into his eyes and set, so he does his round by ear and by the wall:
   two beds, the stretcher in the tunnel, the table in the laboratory, and the big door, where he stands and listens for a while. The ones who are ready he wheels away. The ones who are not he puts to bed.
   On his back, in the chair they used for carrying, there is a boy. The boy can see.
     f.pm   0 wheeling it to the next place   1 walking up to the bed   2 at it   3 back to the trolley   4 going to where he heard you   5 standing, listening   7 going back to where he left it   8 bending down to somebody
     f.po   where on his round   f.pt  how much longer   f.ear  how sure he is that there was something   f.pe  which end of the trolley he has hold of
     f.open what his hands are doing   1 a bed   2 the door   3 a card   4 somebody on the floor   5 feeling for the keys   6 the table      f.lean  1 while he listens      f.swp  which way his head is turned
     V.tro  [room, x, z, yaw, 1 while it is being wheeled]   V.boyW  how far the boy has woken   V.boyA  which way he is looking   V.boyS  how long he goes on crying out   V.boy  1 once he has come off                          */
Object.assign(FOE, { porter: { hp: 1150, one: .6, r: .46, reach: 1.55, dmg: 30, fv: 5, n: 'the Porter', boss: 1, sc: 1.36 } });
Object.assign(TORN, { porter: { v: 1.85, wind: .7, reach: 1.95, r: 1.9, arc: 1.3, cool: [1.0, 1.8], leap: .7, slam: .2, size: 1.06 } });
Object.assign(TORN_SAY, { porter: ['The chair breaks. Then the coat. He had kept very still inside it for forty-two years.', 'Somewhere wood snaps, and rubber tears, and a boy falls a long way without putting his hands out.'] });
const PST_ = [
  { r: 'l_ward', t: [2.9, .55, PI / 2], at: [.98, -2.05, -PI / 2], s: 13, o: 1 }, { r: 'l_ward', t: [-1.6, .2, -PI / 2], at: [1.14, 2.05, -PI / 2], s: 12, o: 1 }, { r: 'l_spine', t: [-1.0, 8.2, 0], at: [-1.72, 11.2, -PI / 2], s: 10, o: 1 },
  { r: 'l_lab', t: [3.4, 1.2, -PI / 2], at: [3.3, -.80, PI], s: 14, o: 6 }, { r: 'l_spine', t: [-1.5, -10.6, PI], at: [0, -12.42, PI], s: 9, o: 2 }
], PST5_ = { r: 'l_store', t: [-4.7, -2.6, PI], at: [-6.25, -.62, -PI / 2], s: 10, o: 3 };
const TENCH = {
  hear: ['“Now then.”', '“Who’s that out of bed?”', '“It’s gone lights out.”', '“You’ll catch your death.”', '“Come along.”'], none: ['“Pipes.”', '“Hm.”', '“Only the pipes.”'],
  tuck: ['“There we are. Nice and still.”', '“That’s better. That’s better.”', '“Back you go.”'], keys: ['“Who’s had my keys?”'], hit: ['“No call for that.”', '“Steady.”']
};
const Porter = {
  L: 1.44, rooms: ['l_ward', 'l_spine', 'l_lab', 'l_store'], beds: [[-2.6, -1.7], [5.0, -1.9], [-3.05, 1.7], [3.3, 2.3]],
  me: () => G.foes.find(f => f.ty === 'porter'), stn: i => i === 4 && G.flags.light ? PST5_ : PST_[i],
  make() {
    const s = PST_[1], f = newFoe('porter', s.r, s.at[0], s.at[1], { st: 'idle', yaw: s.at[2] }); Object.assign(f, { look: 'porter', pm: 2, po: 1, pt: 1e6, pe: 1, ear: 0, swn: 0, sleep: 1, open: 1, lean: 0, swp: 0, rl: 0, spk: 0, bmp: 0 }); Object.assign(G.v, { tro: [s.r, ...s.t, 0], boyW: 0, boyA: 0, boyS: 0, boyC: 0, boy: 0, pf: 0, pd: 0 });
  },
  speak(f, k) { if (G.t < f.spk) return; f.spk = G.t + 6; const s = pick(TENCH[k]); for (const h of humans()) if (h.room === f.room && dist2(h, f) < 11) tell(h, s, 2.6); sfx('rasp', f, .55); },
  /* how far off he can hear you */
  loud(a) {
    if (!alive(a) || a.st === 'hide') return 0; const s = a.sp || 0; let r = a.st === 'held' ? 6 : a.st === 'down' ? 3.4 : s < .25 ? 0 : s < 1.15 || a.crp > .5 ? 1.3 : s < 2.1 ? 3.6 : 9; if (s > .25 && a.room === 'l_lab' && hyp((a.x - 2.9) / 1.3, (a.z - .95) / .9) < 1) { r = Math.max(4.6, r * 2); if (G.t > (a.crn || 0)) { a.crn = G.t + .42; sfx('crunch', a, .7); } } return r;
  },
  listen(f, dt) {
    const k0 = (G.v.tro[4] && f.sp > .2 ? .6 : 1) * (f.pm === 5 ? 1.25 : 1) * (f.sharp > G.t ? 1.4 : 1); let b = null, bk = 0; for (const a of humans()) { if (a.room !== f.room || a.unseen) continue; const r = this.loud(a) * k0, d = dist2(a, f); if (d < r && 1 - d / r > bk) { bk = 1 - d / r; b = a; } }
    f.ear = b ? Math.min(1.6, f.ear + dt * (.75 + 2.1 * bk)) : Math.max(0, f.ear - dt * .32); return b;
  },
  /* he leaves it standing where it is */
  park(f) { const T = G.v.tro; if (!T[4] || f.tr) return; G.v.tro = [T[0], T[1], T[2], T[3], 0]; sfx('clank', { room: T[0], x: T[1], z: T[2] }, .45); },
  /* something, over there */
  know(f, room, x, z, k = 1) {
    if (!f || G.v.pf || ['down', 'rise', 'dead', 'tear'].includes(f.st) || !this.rooms.includes(room)) return; f.ear = Math.max(f.ear, k); f.hr = room; f.hx = x; f.hz = z; if (f.torn || G.flags.alarm) { f.known = 2.6; return; } if (k < 1 || f.pm === 8 || f.tr && G.v.tro[4]) return; if (f.pm < 4 || f.pm === 7) { this.park(f); f.swn = 0; this.speak(f, 'hear'); } f.pm = 4; f.pt = 0; f.open = 0; f.lean = 0; f.arr = 0; f.sq = 0; f.qx = 99;
  },
  noise(a, r) { const f = this.me(); if (!f || a === f || a.foe) return; if (a.room === f.room) { if (dist2(a, f) < r) this.know(f, a.room, a.x, a.z, 1.1); } else if (r >= 12 && this.rooms.includes(a.room)) { const d = DOORS[f.room].find(d => d.to === a.room); if (d && isOpen(d.L)) this.know(f, a.room, a.x, a.z, 1.1); } },
  /* whoever is right in front of him */
  touch: (f, r, w = 1.2, h = 0) => G.party.find(a => able(a) && !(h && a.ctl === 'ai') && a.room === f.room && a.st !== 'hide' && !a.tr && dist2(a, f) < r && Math.abs(angDiff(f.yaw, Math.atan2(a.x - f.x, a.z - f.z))) < w),
  swing(f) { f.st = 'wind'; f.t = 0; f.atk = f.side = f.side === 1 ? 3 : 1; f.lean = 0; f.open = 0; sfx('rasp', f, .9); },
  /* to another room, with the trolley in front of him or without it. 0: there is no way; null: he is on his way through */
  toward(f, room, dt, v, go) {
    const d = routeTo(f.room, room, isOpen); if (!d || !this.rooms.includes(d.to)) return 0; const w = G.v.tro[4] ? this.L + 1.02 : d.s0, x = d.x + d.n[0] * w, z = d.z + d.n[1] * w, out = Math.atan2(-d.n[0], -d.n[1]), l = go(x, z, v); if (l > .24) return 1; f.yaw = turnTo(f.yaw, out, 1.8 * dt); if (Math.abs(angDiff(f.yaw, out)) > .1) return 1; const q = doorSt(d.L), bar = !q.br && (q.bd || Post.bars(d.L.id) || G.party.some(a => a.st === 'hold' && a.holdId === d.L.id));
    if (bar) { this.park(f); f.dw = 2; atDoor(f, dt, d.L.id); return 1; } if (Pass.met(f, d.L)) return 1; const T = G.v.tro; Pass.begin(f, d); if (T[4]) { Pass.open(f, d); sfx('bang', f, .8); } return null;
  },
  round(f, dt, S_) {
    const V = G.v, T = V.tro, D = FOE.porter, rush = DF().more; let mv = 0; if (f.st === 'wind') { if (f.t > .68 - .05 * rush) { f.st = 'strike'; f.t = 0; f.did = 0; sfx('swing', f, 1.6); } return 0; }
    if (f.st === 'strike') {
      const X = Math.sin(f.yaw), Z = Math.cos(f.yaw); if (f.t < .28) { f.x += X * 1.9 * dt; f.z += Z * 1.9 * dt; } if (f.t > .10 && f.t < .42) for (const a of G.party) if (!(f.did >> a.i & 1) && a.room === f.room && able(a) && a.st !== 'hide' && dist2(a, f) < 1.75 && Math.abs(angDiff(f.yaw, Math.atan2(a.x - f.x, a.z - f.z))) < 1.25) { f.did |= 1 << a.i; if (a.by) { const w = a.by; release(w); w.st = 'stagger'; w.t = 0; w.dur = .8; a.ifr = 0; } hurtPerson(a, D.dmg, D.fv, f); f.hx = a.x; f.hz = a.z; }
      if (f.t > 1.15) { f.st = 'chase'; f.t = 0; f.pm = 5; f.pt = rr(1.3, 2.2); f.cool = .5; } return 0;
    }
    const heard = this.listen(f, dt), go = (x, z, v, w = 2.1) => { const g = goTo(f, x, z, dt); if (g.d > .22) { const e = Math.atan2(g.x, g.z); f.yaw = turnTo(f.yaw, e, w * dt); mv = Math.min(v, g.d * 3) * clamp(1.3 - Math.abs(angDiff(f.yaw, e)) * .95, 0, 1); } return g.d; }, face = (y, w = 1.8) => { f.yaw = turnTo(f.yaw, y, w * dt); return Math.abs(angDiff(f.yaw, y)) < .09; };
    f.st = f.pm < 4 ? 'idle' : 'chase'; f.sleep = f.pm < 4 ? 1 : 0; if (V.pf) { f.ear = 0; f.arr = 0; return 0; }
    /* somebody lying on the floor is somebody who ought to be in bed */
    if (f.pm !== 8) { const q = G.party.find(a => a.st === 'down' && a.room === f.room && dist2(a, f) < 7 && !a.by); if (q) { this.park(f); f.pm = 8; f.ti = q.i; f.pt = 0; f.open = 0; f.lean = 0; f.arr = 0; } }
    if (heard && f.ear >= 1 && f.pm !== 8) this.know(f, f.room, heard.x, heard.z, f.ear); else if (heard && f.pm === 4) { f.hx = heard.x; f.hz = heard.z; f.hr = f.room; }
    /* near enough to feel, if he has gone looking; if not, only when you are right up against him */
    if (f.pm === 4 || f.pm === 5) { const t = this.touch(f, 1.28); if (t && f.cool <= 0) { f.hx = t.x; f.hz = t.z; face(Math.atan2(t.x - f.x, t.z - f.z), 5); this.swing(f); return 0; } } else if (f.pm !== 8) { const t = this.touch(f, D.r + .33, 1.5, 1); if (t) { this.know(f, f.room, t.x, t.z, 1); f.pm = 5; f.pt = .75; f.cool = .75; f.arr = 0; } }
    if (f.pm < 4 && f.ear > .36) { /* he stops. So does the wheel */ if (!f.lean) { f.lean = 1; f.swp = 0; } if (heard) f.swp = damp(f.swp, clamp(angDiff(f.yaw, Math.atan2(heard.x - f.x, heard.z - f.z)), -1.3, 1.3), 4, dt); return 0; } if (f.pm < 4 && f.lean && f.ear < .2) f.lean = 0; if (f.pm < 4 && f.lean) return 0;
    const s = this.stn(f.po);
    if (f.pm === 0) {
      f.pt += dt; if (f.room !== s.r) { const k = this.toward(f, s.r, dt, .95, go); if (k === null) return null; if (!k) f.po = (f.po + 1) % 5; return mv * .9; } const y = s.t[2], x = s.t[0] - Math.sin(y) * this.L, z = s.t[1] - Math.cos(y) * this.L, l = go(x, z, .95, 1.3);
      /* the last of it slowly, until it stands square where it always stands */ if (l < .24 && l > .004) { const m = Math.min(1, .28 * dt / l); f.x += (x - f.x) * m; f.z += (z - f.z) * m; }
      if (l < .24 ? face(y, 1.0) && l < .05 || f.pt > 60 : f.pt > 48) { this.park(f); f.pm = 1; f.pt = 0; } if (f.pt > 30 && !humans().some(h => h.room === f.room)) { f.x = x; f.z = z; f.yaw = y; } return mv;
    }
    if (f.pm === 1) { f.pt += dt; const l = f.arr ? 0 : go(s.at[0], s.at[1], 1.0); if (l < .24 || f.pt > 14) { f.arr = 1; if (l >= .24 && !humans().some(h => h.room === f.room)) { f.x = s.at[0]; f.z = s.at[1]; } if (face(s.at[2])) { f.pm = 2; f.arr = 0; f.pt = s.s * rr(.9, 1.15); f.open = s.o; } } return mv; }
    if (f.pm === 2) { face(s.at[2]); if ((f.pt -= dt) <= 0) { f.pm = 3; f.pt = 0; f.open = 0; f.po = (f.po + 1) % 5; } else if (s.o !== 2 && Math.floor(f.pt / 2.6) !== Math.floor((f.pt + dt) / 2.6)) sfx(s.o === 3 ? 'type' : s.o === 6 ? 'clank' : 'shove', f, .22); return 0; }
    if (f.pm === 3 || f.pm === 7) {
      f.pt += dt; if (f.room !== T[0]) { const k = this.toward(f, T[0], dt, 1.15, go); if (k === null) return null; if (!k) f.pm = 5, f.pt = 4; return mv; } if (f.pm !== 3 || f.pt <= dt * 1.5) { f.te = f.tf = 0; f.tp = f.pt; } f.pm = 3; const wt = f.pt - (f.tp || 0); let X = s.t[0], Z = s.t[1]; if (s.r !== T[0]) { const d = routeTo(T[0], s.r, isOpen); if (d) { X = d.ix; Z = d.iz; } } const sx = Math.sin(T[3]), sz = Math.cos(T[3]); let e = (X - T[1]) * sx + (Z - T[2]) * sz >= 0 ? 1 : -1; /* which end to take hold of: the right one, if there is a way round to it. If that comes to nothing, the other */
      if (!f.arr && (!f.te || wt > 9 && !f.tf)) { const way = e => { const x = T[1] - sx * e * this.L, z = T[2] - sz * e * this.L; return !Stage.blocked(S_, x, z, .40) && Stage.path(S_, f.x, f.z, x, z, null, 1); }; if (f.te) { f.tf = 1; f.te = -f.te; } else { Stage.over(S_, Script.blocks(f.room)); f.te = way(e) || !way(-e) ? e : -e; } } e = f.arr || f.te; const gx = T[1] - sx * e * this.L, gz = T[2] - sz * e * this.L, y = T[3] + (e < 0 ? PI : 0); if (!f.arr) { if (go(gx, gz, 1.05) > .24) { const un = !humans().some(h => h.room === f.room); if (wt < (un ? 12 : 18)) return mv; if (un) { f.x = gx; f.z = gz; } } f.arr = e; }
      /* a last half step, until both hands are where the bar is */ { const dx = gx - f.x, dz = gz - f.z, d = hyp(dx, dz), m = Math.min(d, .42 * dt); if (d > .012) { f.x += dx / d * m; f.z += dz / d * m; } if (!face(y) || d > .09 && wt < 30) return 0; }
      /* his hand goes to the hook first. It always has */ if (G.flags.keysT && !G.flags.keysM) { f.open = 5; f.kt = (f.kt || 0) + dt; if (f.kt < 2.4) return 0; f.open = 0; G.flags.keysM = 1; f.sharp = G.t + 24; this.speak(f, 'keys'); for (const h of humans()) tell(h, h.room === f.room ? 'He is feeling along the rail for something that is not there.' : 'A long way off a man says something, and a trolley is shaken, hard.', 4); sfx('trolley', f, 1.2); f.pm = 5; f.pt = 5; f.swn = 0; f.hx = f.x; f.hz = f.z; return 0; }
      if (G.party.some(a => alive(a) && a.room === f.room && hyp(a.x - T[1], a.z - T[2]) < .62)) return 0; f.pe = e; f.pm = 0; f.pt = 0; f.arr = 0; V.tro = [T[0], T[1], T[2], T[3], 1]; return 0;
    }
    if (f.pm === 4) { f.pt += dt; if (f.room !== f.hr) { const k = this.toward(f, f.hr, dt, 1.3, go); if (k === null) return null; if (!k || f.pt > 14) { f.pm = 5; f.pt = 2; } return mv; } const l = go(f.hx, f.hz, 1.38 + .06 * rush, 2.6); /* he has walked up against something: that is as near as he will get */ let up = 0; if ((f.sq = (f.sq || 0) + dt) > .8) { up = hyp(f.x - f.qx, f.z - f.qz) < .16; f.qx = f.x; f.qz = f.z; f.sq = 0; } if (l < .55 || up || f.pt > 9) { f.pm = 5; f.pt = rr(2.4, 3.4); f.ear = Math.min(f.ear, .5); } return mv; }
    if (f.pm === 5) { f.lean = 1; f.swp = Math.sin(G.t * 1.15 + f.id) * .95; f.pt -= dt; if (f.pt <= 0) { f.lean = 0; if (f.swn < 1 + (rush > 1 ? 1 : 0)) { f.swn++; f.yaw += rr(-.5, .5); this.swing(f); } else { f.pm = 7; f.pt = 0; f.swp = 0; if (!(f.sharp > G.t)) this.speak(f, 'none'); } } return 0; }
    if (f.pm === 8) {
      const a = G.party[f.ti]; if (!a || a.st !== 'down' || a.room !== f.room) { f.pm = 5; f.pt = 1.6; f.open = 0; return 0; } const l = go(a.x, a.z, 1.15); if (l > .95) { f.open = 0; f.pt = 0; return mv; } f.open = 4; f.yaw = turnTo(f.yaw, Math.atan2(a.x - f.x, a.z - f.z), 2.4 * dt); if (!f.pt) this.speak(f, 'tuck'); if ((f.pt += dt) > 2.6) this.tuck(f, a); return 0;
    }
    f.pm = 7; return 0;
  },
  /* twice he puts you to bed. After that there is a drawer ready */
  tuck(f, a) {
    f.pm = 5; f.pt = 2.5; f.open = 0; f.swn = 9; a.tucks = (a.tucks || 0) + 1; if (a.tucks > (DF().set > 2 ? 1 : 2)) { for (const h of humans()) if (h !== a) tell(h, `${a.c.name} has been put away.`, 5); sfx('slide', f, 1); lose_(a); this.dim(a); return; } mark('tucked'); const T = G.v.tro, b = this.beds.filter(p => !(T[0] === 'l_ward' && hyp(T[1] - p[0], T[2] - p[1]) < 1.3)).sort((p, q) => (f.room === 'l_ward' ? hyp(q[0] - f.x, q[1] - f.z) - hyp(p[0] - f.x, p[1] - f.z) : 0) || 0)[a.i % (f.room === 'l_ward' ? 1 : 2)] || this.beds[0];
    Act.set(a, 'free'); Object.assign(a, { room: 'l_ward', x: b[0], z: b[1], y: 0, yaw: b[1] < 0 ? 0 : PI, hp: Math.max(a.hp, a.mhp * .36), bleed: 0, ifr: 2, unseen: 3.5, path: null, hop: null, tr: null, lean: 0 }); a.fever = Math.min(96, a.fever + 5); Script.on('enter', a, f.room); this.dim(a); const c = cardFor(a); tell(a, `You are lying on a bed, and somebody has pulled the blanket up to your chin. There is a label round your wrist. ${c}`, 7); for (const h of humans()) if (h !== a) tell(h, `He has picked ${a.c.short} up like laundry, and gone off with them.`, 4);
  },
  /* the dark comes down over one person's eyes, wherever that person is sitting */
  dim(a) { if (a === G.me) { G.black = 40; Cam.room = ''; } else if (a.ctl === 'net') Net.ev('b', a.i); },
  /* he cannot be dazzled. The boy can */
  dazzle(f, a) { const V = G.v; if (V.boy || f.torn || Math.abs(angDiff(f.yaw + PI, Math.atan2(a.x - f.x, a.z - f.z))) > 1.25) return; V.boyC = 9; V.boyW = V.boyS = 0; tell(a, 'The boy puts his head down and hides his eyes.', 2.6); },
  /* after the bell he has stopped looking after anybody */
  loose(f, dt, S_) {
    const V = G.v, C = f.torn ? TORN.porter : 0; let mv = 0; f.sleep = 0; f.open = 0; f.pm = 5; if (['idle', 'cross'].includes(f.st)) f.st = 'chase'; const bell = G.t - V.alT < 10 ? .55 : 1, go = (x, z, v, w = 2.4) => { const g = goTo(f, x, z, dt); if (g.d > .3) { const e = Math.atan2(g.x, g.z); f.yaw = turnTo(f.yaw, e, w * dt); mv = v * clamp(1.35 - Math.abs(angDiff(f.yaw, e)) * .8, .1, 1); } return g.d; };
    let T = null, d = 99; for (const a of G.party) { if (!alive(a) || a.room !== f.room || a.st === 'hide' || a.unseen) continue; const q = dist2(a, f), r = Math.max(1.75, (a.ctl === 'ai' ? a.sp > 2 ? 9 : a.sp > 1.15 && !(a.crp > .5) ? 5 : 1.7 : this.loud(a) * 1.7) * bell * (C ? 1 : 1.5)); if (q < r && q < d) { d = q; T = a; } }
    if (T) { f.hx = T.x; f.hz = T.z; f.known = 2.4; f.ti = T.i; } else f.known = Math.max(0, (f.known || 0) - dt); { const n = C ? T : T || G.party.filter(a => alive(a) && a.room === f.room && a.st !== 'hide').sort((a, b) => dist2(a, f) - dist2(b, f))[0]; f.tg = n || null; if (!C && n && !T) { f.hx = n.x; f.hz = n.z; f.known = 1; } }
    if (C && Boss.claw(f, dt, T, d, S_)) return 0; if (f.st === 'wind' || f.st === 'strike') { f.st = 'chase'; f.t = 0; }
    if (f.lull > 0) { f.lull -= dt; f.lean = 1; f.swp = Math.sin(G.t * 1.3) * .9; if (!T) return 0; f.lull = 0; } f.lean = 0;
    if (f.known > 0) { const l = go(f.hx, f.hz, C ? C.v * (G.party.length < 2 && DF().set < 2 ? .88 : 1) : 1.5); if (C && T && Boss.begin(f, T, d, dt, S_)) return 0; if (l < 1.05) { mv = 0; if (!T) { f.known = 0; if (C && rnd() < .5) { f.atk = f.side = f.side === 1 ? 3 : 1; f.st = 'wind'; f.t = 0; f.ch = 1; sfx('rasp', f); } else f.lull = rr(1.2, 2.2); } else if (T.st === 'down' && f.cool <= 0 && d < 1.3) nibble(f, T, 6, 1.9); } return mv; }
    if (f.trail && f.trail.room === f.room) { const e = f.trail; if (go(e.x, e.z, 1.35) < .85) { f.dw = f.dw > 0 ? f.dw : .6; atDoor(f, dt, e.id); return f.tr ? null : 0; } f.dw = .6; return mv; } const h = huntRoom(f), to = h && doorOf(f.room, LINKS.find(l => l.id === h.id)).to; f.roam = (f.roam ?? 2) - dt; if (h && f.roam <= 0 && !SCN.lab.noBoss.includes(to)) { f.trail = h; f.roam = rr(4, 8); return 0; } return wander(f, dt) ? .9 : 0;
  },
  /* the trolley goes where he goes */
  wheel(f, dt) {
    const T = G.v.tro, x0 = T[1], z0 = T[2], r0 = T[0]; let y = f.yaw; const L = this.L; if (!f.tr) { const p = { x: f.x + Math.sin(y) * (L + .62), z: f.z + Math.cos(y) * (L + .62) }; Stage.resolve(Stage.get(f.room), p, .36); y += clamp(angDiff(y, Math.atan2(p.x - f.x, p.z - f.z)), -1.1, 1.1); } const was = T[3] + (f.pe < 0 ? PI : 0), yw = r0 !== f.room || f.tr ? y : was + clamp(angDiff(was, y), -2.4 * dt, 2.4 * dt);
    G.v.tro = [f.room, f.x + Math.sin(yw) * L, f.z + Math.cos(yw) * L, angDiff(0, yw + (f.pe < 0 ? PI : 0)), 1]; const q = G.v.tro; if (r0 === f.room) { f.rl += hyp(q[1] - x0, q[2] - z0); if (f.rl > .92) { f.rl = 0; sfx('trolley', { room: q[0], x: q[1], z: q[2] }, .5); } }
    const X = Math.sin(yw), Z = Math.cos(yw); for (const a of G.party.concat(G.foes)) { if (a.foe ? a === f || a.room !== f.room || a.tr || a.grab || ['dead', 'down', 'slump', 'seat'].includes(a.st) : !alive(a) || a.room !== f.room || a.st === 'hide' || a.tr) continue; const dx = a.x - q[1], dz = a.z - q[2], al = dx * X + dz * Z, ac = dx * Z - dz * X; if (Math.abs(al) > 1.22 || Math.abs(ac) > .60) continue; const m = (ac < 0 ? -1 : 1) * (.60 - Math.abs(ac)); a.x += Z * m; a.z -= X * m; if (a.foe) { Stage.resolve(Stage.get(a.room), a, FOE[a.ty].r); continue; } if (a.ctl !== 'ai' && G.t > f.bmp) { f.bmp = G.t + 4; tell(a, 'The end of the trolley finds your hip, and stops.', 2.4); this.know(f, f.room, a.x, a.z, 1); f.pm = 5; f.pt = .9; f.cool = .9; } }
  },
  /* standing askew it is four round things in a row: in a square he would never get to the end of it */
  box(T) { const S = Math.sin(T[3]), C = Math.cos(T[3]), c = Math.abs(C), s = Math.abs(S), r = .345; if (Math.min(c, s) > .10) return [-.635, -.212, .212, .635].map(k => [T[1] + S * k - r, T[2] + C * k - r, T[1] + S * k + r, T[2] + C * k + r, 1.05, r]); const w = c * .33 + s * .98, d = s * .33 + c * .98; return [[T[1] - w, T[2] - d, T[1] + w, T[2] + d, 1.05]]; },
  /* 1 walk, 2 tiptoe: for those who are not steered by anybody */
  hush(a) {
    const f = this.me(); if (!f || ['down', 'dead'].includes(f.st)) return 0; if (f.torn || G.flags.alarm) { if (f.room !== a.room || f.known > 0 || ['wind', 'strike', 'tear', 'stagger', 'rise'].includes(f.st)) return 0; const d = dist2(a, f); return d < 6.6 ? 2 : d < 15 ? 1 : 0; } if (f.room !== a.room) { /* through the door to him, and not so that he hears the latch */ const d = a.tr ? doorOf(a.room, a.tr.L) : DOORS[a.room].find(d => d.to === f.room); if (!d || d.to !== f.room || hyp(a.x - d.ix, a.z - d.iz) > 1.7) return 0; const e = doorOf(f.room, d.L); return hyp(f.x - e.ix, f.z - e.iz) < 5.6 ? 2 : 0; }
    const d = dist2(a, f); return ['wind', 'strike'].includes(f.st) && d < 3.4 ? 0 : d < 4.6 && f.pm !== 8 ? 2 : 1;
  },
  /* is it a bad moment for going through this door? */
  bide(a, d) {
    const f = this.me(), F = G.flags; if (!f || d.to !== f.room || ['down', 'dead'].includes(f.st) || G.party.some(b => b !== a && b.room === f.room && ['held', 'down'].includes(b.st))) return false; const wait = s => { if (!(G.t - a.bidL < 3)) a.bidT = G.t; a.bidL = G.t; return G.t - a.bidT < s; }, e = doorOf(f.room, d.L); if (f.torn || F.alarm) return !(G.v.clock && G.v.clock.t < 75) && hyp(f.x - e.x, f.z - e.z) < 3.8 && !(f.soft > 0) && wait(15); const q0 = hyp(f.x - e.x, f.z - e.z); if (!G.v.boy && !f.tr && q0 < 8 && q0 > 1 && Math.abs(angDiff(f.yaw + PI, Math.atan2(e.x - f.x, e.z - f.z))) < .9 && Stage.sight(Stage.get(f.room), f.x, f.z, e.ix, e.iz)) return wait(45); const T = G.v.tro, at = (x, z) => hyp(x - e.x, z - e.z), hunt = f.pm === 4 || f.pm === 5, back = (f.pm === 3 || f.pm === 7 || hunt) && T[0] === f.room, q = Math.min(at(f.x, f.z), back ? at(T[1], T[2]) : 99);
    return (f.tr && f.tr.L === d.L || q < (hunt ? 4.2 : f.pm === 2 ? 1.9 : 3.4)) && wait(45);
  },
  /* and how somebody behaves who has read the notice: out of his way while he works, and not a sound when he has heard something. null: as usual */
  mind(a, dt) {
    const f = this.me(); if (!f) return null; if (f.torn || G.flags.alarm) return this.mind2(a, f); const hunt = f.pm === 4 || f.pm === 5;
    if (f.room !== a.room) { /* he is just the other side of this door: then not right up against it */ if (a.st !== 'free' || !hunt) return null; const d = DOORS[a.room].find(d => d.to === f.room); if (!d || hyp(a.x - d.ix, a.z - d.iz) > 1.7 || !this.bide(a, d) || G.foes.some(o => o.room === a.room && !['dead', 'down', 'slump', 'seat', 'idle'].includes(o.st) && !o.sleep && !bowed(o))) return null; const b = AI.away(a, { x: d.x, z: d.z }); return { mx: b[0], mz: b[1], run: 0, slow: 1, aim: 0, tg: null }; }
    if (a.st !== 'free' || f.pm === 8 || ['down', 'rise', 'dead', 'stagger', 'wind'].includes(f.st) || f.st === 'strike' && f.t < .3) return null;
    if (G.foes.some(o => o !== f && o.room === a.room && !['dead', 'down', 'slump', 'seat', 'idle'].includes(o.st) && !o.sleep && !bowed(o) && dist2(o, a) < 3.2) || G.party.some(b => b !== a && b.room === a.room && ['held', 'down'].includes(b.st))) return null;
    const I = { mx: 0, mz: 0, run: 0, slow: 1, aim: 0, tg: null }, T = G.v.tro; if (hunt) { const d = dist2(a, f), q = f.pm === 4 ? hyp(a.x - f.hx, a.z - f.hz) : 9; a.look = f; if (d > 3.3 && q > 1.8) return I; const b = AI.evade(a, f, dt); if (d < 1.9) I.slow = 0; I.mx = b[0]; I.mz = b[1]; return I; }
    const c = T[4] ? 1.5 : .3, o = { x: f.x + Math.sin(f.yaw) * c, z: f.z + Math.cos(f.yaw) * c }; if ((T[4] || f.sp > .2) && hyp(a.x - o.x, a.z - o.z) < (T[4] ? 1.9 : 1.3)) { const b = AI.away(a, o); I.mx = b[0]; I.mz = b[1]; return I; } return null;
  },
  /* after the bell. He is at the door, and going out by it is going to him: away from it, let him come in, and then round him */
  mind2(a, f) {
    if (a.st !== 'free' || f.room === a.room || ['down', 'dead'].includes(f.st) || G.v.clock && G.v.clock.t < 75 /* there is no time left to be careful in */) return null; const d = DOORS[a.room].find(d => d.to === f.room), q = d && hyp(a.x - d.ix, a.z - d.iz); if (!d || q > 9 || !this.bide(a, d) || G.foes.some(o => o.room === a.room && !['dead', 'down', 'slump', 'seat', 'idle'].includes(o.st) && !o.sleep && !bowed(o) && dist2(o, a) < 3.2)) return null;
    const I = { mx: 0, mz: 0, run: 0, aim: 0, tg: null }; if (q < 2.9) { const b = AI.away(a, { x: d.x, z: d.z }); I.mx = b[0]; I.mz = b[1]; return I; } const J = Script.job(a), P_ = AI.lead(a); return J ? J.room === a.room ? null : I : P_ !== a && P_.room === a.room ? null : I;
  },
  /* They know him. He has put every one of them to bed, every night, for forty-two years. When he is near they stop where they are and stand with their heads down until he has gone by. One that had hold of you lets go */
  bow(f) {
    const F = G.flags; if (f.torn || F.alarm || G.v.pf || ['down', 'rise', 'dead'].includes(f.st)) return;
    for (const w of G.foes) {
      if (w.ty !== 'walker' || w.tr || w.crawl || !/^w_(kept|davy)/.test(w.look || '') || !['chase', 'idle', 'wind', 'strike', 'grab', 'stagger'].includes(w.st)) continue; let q = null;
      if (w.room === f.room) { if (dist2(w, f) < 6.5) q = f; } else { const d = DOORS[w.room].find(d => d.to === f.room), e = d && doorOf(f.room, d.L); if (e && hyp(f.x - e.x, f.z - e.z) < 3.2 && hyp(w.x - d.x, w.z - d.z) < 7) q = d; } if (!q) continue;
      if (!(w.lull > 0) && w.st !== 'idle' && w.st !== 'stagger' && !F.bowed) for (const h of humans()) if (h.room === w.room && dist2(h, w) < 8) { F.bowed = 1; tell(h, 'It has stopped. It is standing with its head down and its arms at its sides, like somebody at the foot of a bed. It knows who is coming.', 5.5); }
      if (w.st === 'grab') { release(w); w.st = 'chase'; w.t = 0; } w.lull = .7; w.ly = Math.atan2(q.x - w.x, q.z - w.z);
    }
  },
  /* what the boy does: he lifts his head, he finds you, and then he tells */
  boy(f, dt) {
    const V = G.v; V.boyS = Math.max(0, V.boyS - dt); V.boyC = Math.max(0, V.boyC - dt); if (V.boy || f.torn || V.pf) return; if (['down', 'rise', 'stagger', 'tear'].includes(f.st) || f.tr || f.soft > 0) { V.boyW = Math.max(0, V.boyW - dt); return; } const S_ = Stage.get(f.room), back = f.yaw + PI; let b = null, bd = 7.2; for (const a of humans()) { if (a.room !== f.room || a.st === 'hide' || a.unseen || !able(a)) continue; const d = dist2(a, f), q = angDiff(back, Math.atan2(a.x - f.x, a.z - f.z)); if (d < bd && Math.abs(q) < .72 && Stage.sight(S_, f.x, f.z, a.x, a.z)) { b = a; bd = d; } }
    const w = [1.05, .85, .68, .52][DF().set] * (G.party.length < 2 ? 1.15 : 1); if (b) { V.boyA = damp(V.boyA, angDiff(back, Math.atan2(b.x - f.x, b.z - f.z)), 5, dt); if (!V.boyC) { const u = V.boyW; V.boyW = Math.min(1, u + dt / w / (1 + Math.max(0, bd - 3) * .16)); if (u < .25 && V.boyW >= .25 && !(b.boyT > G.t)) { b.boyT = G.t + 40; tell(b, 'The boy on his back has lifted his head.', 2.2); } if (V.boyW >= 1) { V.boyC = [24, 17, 12, 8][DF().set]; V.boyW = .2; V.boyS = 1.7; sfx('cry', f, 1.3); noiseAt({ room: f.room, x: f.x, z: f.z }, 9); this.know(f, b.room, b.x, b.z, 1.3); } } } else V.boyW = Math.max(0, V.boyW - dt * .55);
  },
  step(dt, F, V) {
    const f = this.me(); if (V.pf) this.show(dt, F, V, f); if (!f || f.st === 'dead') return; if (f.st === 'down' && V.tro[4]) this.park(f);
    if (f.tr) { const T = f.tr, d = doorOf(f.room, T.L); if (V.tro[4] && d) { /* the trolley goes first, so he starts from further back and comes in from further off */ if (!T.sw && T.p && Pass.s(f, d) > .45) T.o = Math.min(T.o, 1.1); if (T.sw && !T.far) { T.far = 1; Pass.put(f, d, -1.95, clamp(Pass.q(f, d), -T.w, T.w)); } } }
    if (V.tro[4]) this.wheel(f, dt); this.bow(f); this.boy(f, dt); if (V.pd > 0 && (V.pd -= dt) <= 0) this.arrive(f, V);
  },
  /* ---------- the first time you see him ----------
     He is at the far end with his ear to the door. Then the lamps go out, one after another, towards you */
  first(a) { const F = G.flags, V = G.v, f = this.me(); if (F.first || V.pf || !f || F.alarm) return; V.pf = .01; V.quiet = Math.max(V.quiet || 0, 25); Object.assign(f, { room: 'l_spine', x: .2, z: .7, yaw: PI, pm: 0, po: 4, pe: 1, pt: 1e6, open: 0, ear: 0, lean: 0, arr: 0, st: 'idle', sleep: 1, tr: null, path: null }); f.rig.first = true; V.tro = ['l_spine', .2, .7 - this.L, PI, 1]; V.pn = 0; sfx('trolley', f, .8); },
  show(dt, F, V, f) {
    const H = humans().filter(h => h.room === 'l_spine'), t0 = V.pf; let t = V.pf += dt; const at = s => t0 < s && t >= s, d_ = f.room === 'l_spine' ? Math.min(99, ...H.map(h => dist2(h, f))) : 99, lamp = (n, on) => { if (on) delete F['dark' + n]; else F['dark' + n] = 1; sfx('switch', { room: 'l_spine', x: 0, z: n > 5 ? -12.3 : 10.4 - (n - 1) * 5.2 }, on ? .5 : .9); };
    if (!H.length && t > 2.5) { for (let n = 1; n < 7; n++) delete F['dark' + n]; delete F.red6; return this.off(F, V, f); } if (d_ < 7 && t < 4.3) t = V.pf = 4.3; else if (d_ < 3.2 && t > 7.5 && t < 10.1) t = V.pf = 10.1;
    /* the boy lifts his head first. The lamps go, from the far end to this one; he lets go of the bar and turns round. It is dark. Then the red one comes on, behind him */
    if (t > 1.6 && t < 10) { V.boyW = Math.min(1, V.boyW + dt * .8); V.boyA = damp(V.boyA, 0, 3, dt); } for (const [s, n] of [[4.3, 5], [5.0, 4], [6.0, 3], [6.8, 2], [7.4, 1], [7.45, 6]]) if (at(s)) lamp(n, 0);
    if (at(4.8)) { this.park(f); f.pm = 5; f.pt = 1e6; sfx('creak', f, .7); } if (f.room === 'l_spine' && t > 5.1 && H[0]) f.yaw = turnTo(f.yaw, Math.atan2(H[0].x - f.x, H[0].z - f.z), 1.9 * dt);
    if (at(8.4)) { F.red6 = 1; sfx('power', { room: 'l_spine', x: 0, z: -2.7 }, .6); } if (at(9.2)) f.lean = 1;
    if (at(10.1)) { delete F.red6; sfx('switch', { room: 'l_spine', x: 0, z: -2.7 }, .9); f.room = 'l_ward'; f.x = 4; f.z = .2; f.pm = 2; f.lean = 0; f.path = null; V.tro = ['l_ward', ...PST_[0].t, 0]; } if (at(11)) lamp(6, 1);
    if (t > 11.2 && t < 15.2) { const k = smooth(11.2, 15.2, t), z = lerp(-4, H[0] ? H[0].z - 2.6 : 8, k); V.pn -= dt; if (V.pn <= 0) { V.pn = .84; sfx('trolley', { room: 'l_spine', x: -.4, z }, .35 + .65 * k); } } if (at(16.2)) for (const h of H) { sfx('sniff', { room: h.room, x: h.x + .6, z: h.z - 1.4 }, .8); }
    for (let i = 0; i < 5; i++) if (at(18.0 + i * .30)) lamp(i + 1, 1); if (at(18.1)) { const d = doorOf('l_spine', LINKS.find(l => l.id === 'l_ward')); f.dl = 'l_ward'; sfx('slam', { room: 'l_spine', x: d.x, z: d.z }, .5); for (const h of H) tell(h, 'There is nobody there. The double doors on the right are still moving.', 4); } if (t > 18.7) f.dl = 0; if (t > 19.6) this.off(F, V, f);
  },
  off(F, V, f) { if (!F.first) for (const h of humans()) tell(h, 'To go on tiptoe: Z, or the stick pushed only a little way.', 7); const w = humans().some(h => h.room === 'l_ward'), s = PST_[w ? 3 : 0]; V.pf = 0; V.boyW = 0; F.first = 1; f.dl = 0; Object.assign(f, { room: s.r, x: s.at[0], z: s.at[1], yaw: s.at[2], pm: 2, po: w ? 3 : 0, pt: 7, open: s.o, tr: null, path: null, ear: 0, lean: 0, arr: 0 }); V.tro = [s.r, ...s.t, 0]; },
  /* the ring of square keys */
  keys(p) {
    const F = G.flags, V = G.v, f = this.me(); if (F.keysT || V.tro[4] || V.tro[0] !== p.room) return; F.keysT = 1; if (!Bag.add(p, 'mortkey', 1)) drop(p.room, p.x, p.z, 'mortkey', 1, { id: 'lb_m' }); sfx('chain', p, .35); sfx('trolley', p, .55); goal(F.know17 ? 'Drawer 17, in the cold store. On the left, second from the floor' : 'Square keys, for drawers. Find out which drawer');
    if (f && f.room === p.room && !['down', 'dead'].includes(f.st) && dist2(f, p) < 5) { f.sharp = G.t + 20; this.know(f, p.room, p.x, p.z, 1.1); tell(p, 'They come off the hook. The trolley moves an inch, and the wheel gives you away.', 4); } else { tell(p, 'They come off the hook without a sound. Square keys, and a brass tag: MORTUARY. DO NOT LEND.', 4.5); after(7, 'tenchQuiet'); }
  },
  /* the bell. It is the one thing that he was told to come to */
  alarm() { G.v.pd = rr(6.5, 9); },
  arrive(f, V) {
    if (f.torn || f.st === 'dead') return; if (f.tr && V.tro[4]) { V.pd = .5; return; } const H = humans(), L = LINKS.find(l => l.id === 'l_store'), d = doorOf('l_store', L); this.park(f); if (f.st === 'down' || f.st === 'rise') { f.dur = Math.min(f.dur || 9, f.t + 3); V.pd = 5; return; } f.due = 1; f.pm = 5; f.lean = 0; f.known = 0; if (f.room === 'l_store') return shout_('l_store', 'He has put down his pencil.', 'Somewhere behind you a pencil rolls along a floor.', 3.5);
    if (H.some(h => h.room === f.room) || f.tr) { f.trail = null; f.roam = 0; return; } if (Pass.met(f, L) || H.some(h => h.room === 'l_store' && hyp(h.x - d.x, h.z - d.z) < 1.8)) { V.pd = .8; f.due = 0; return; } Pass.from(f, 'l_store', 'l_store'); sfx('shutter', { room: 'l_store', x: d.x, z: d.z }, 1.2); shout_('l_store', 'He is at the far door. He has left his trolley behind.', 'Somewhere behind you something very large has started to hurry.', 4);
  },
  down(f) { if (f.torn) return shout_(f.room, G.flags.cold ? 'He goes down.' : 'He goes down. It is warm in here. He will be up again.', 'Something very heavy falls over, somewhere.', 4); f.open = 0; f.lean = 0; shout_(f.room, 'He goes down on his face like a wardrobe. The boy on his back is still looking at you.', 'Something very heavy falls over, somewhere.', 4.5); },
  freeze(f) { if (['dead', 'down'].includes(f.st)) { f.soft = 10; return; } if (!(f.soft > 2)) { if (!G.flags.ev_rime) { mark('rime'); tellAll('He goes white from the feet up. He is still trying to walk. Hit him now.', 4); } sfx('snap', f, .8); if (f.st !== 'tear') { f.st = 'stagger'; f.t = 0; f.dur = 2.2; } } f.soft = 10; },
  /* rubber gives. Frozen rubber does not */
  dmg(f, o, dmg, by) { if (['down', 'rise'].includes(f.st)) return 0; if (by && by.x !== undefined && by.room === f.room) { this.know(f, by.room, by.x, by.z, 1.3); if (!f.torn && rnd() < .3) this.speak(f, 'hit'); } const ice = f.soft > 0; if (f.torn) return o.part === 3 ? ice ? 3 : 1.6 : ice ? 2.3 : .8; return (ice ? 2.2 : .5) * (o.fire ? 1.2 : 1); },
  spill(f) { const V = G.v; V.boy = 1; V.boyP = [f.room, f.x - Math.sin(f.yaw) * 1.15, f.z - Math.cos(f.yaw) * 1.15, f.yaw + .6]; const o = { x: V.boyP[1], z: V.boyP[2] }; Stage.resolve(Stage.get(f.room), o, .5); V.boyP[1] = o.x; V.boyP[2] = o.z; sfx('fall', { room: f.room, x: o.x, z: o.z }, 1); sfx('smash', f, .8); },

  /* ---------- how he holds himself ---------- */
  rolling: f => { const T = G.v.tro; return !!(T && T[4] && T[0] === f.room); },
  grip(f) { return this.rolling(f) ? _bar : f.open === 3 ? null : f.st === 'wind' || f.st === 'strike' ? _claw : _easy; },
  pose(f, r, time) {
    const t = f.t, amp = smooth(0, .5, f.sp), s = Math.sin(time * .9 + f.id), b = Math.sin(time * 1.6), o = f.open | 0, L = J.aL, R = J.aR, w = f.swp || 0; let k = 7; walkPose(r, f.ph, amp * .72, 0, .8); r.root(0, -.012, 0, .02).r(J.spine, .07 + .012 * b).r(J.chest, .03).r(J.neck, .05);
    if (f.st === 'wind') { k = 11; const q = f.atk === 3 ? -1 : 1, A = q > 0 ? R : L, B_ = q > 0 ? L : R; r.r(A, -1.35, -1.15 * q, -.28 * q).r(A + 1, -.55).r(A + 2, -.25).r(B_, -1.0, .1 * q, .28 * q).r(B_ + 1, -.75).r(J.chest, -.04, -.78 * q).r(J.spine, -.06).r(J.neck, .04, .55 * q, .14 * q); return k; }
    if (f.st === 'strike') { k = 21; const q = f.atk === 3 ? -1 : 1, e = t < .48 ? 1 : 1 - smooth(.48, 1.05, t), A = q > 0 ? R : L, B_ = q > 0 ? L : R; r.root(0, -.05 * e, 0, .06 * e).r(A, -1.25 * e - .2, 1.10 * q * e, -.08 * q).r(A + 1, -.20).r(A + 2, .2 * e).r(B_, -.35, 0, .30 * q).r(B_ + 1, -.8).r(J.chest, .10 * e, .78 * q * e).r(J.spine, .18 * e).r(J.neck, 0, -.45 * q * e, -.1 * q).r(q > 0 ? J.tL : J.tR, -.35 * e).r(q > 0 ? J.sL : J.sR, .3 * e).r(q > 0 ? J.tR : J.tL, .18 * e); return k; }
    if (f.st === 'stagger') { k = 12; const e = smooth(0, .3, t) * smooth(f.dur, f.dur - .5, t), q = .03 * Math.sin(time * 17) * (f.soft > 0 ? 1.6 : 1) * e; r.root(0, -.16 * e, 0, .05 * e).r(J.spine, .42 * e + q).r(J.neck, .30 * e, q * 3).r(L, -.5 * e, -.2 * e, .1).r(R, -.35 * e, .2 * e, -.1).r(J.fL, -1.0 * e).r(J.fR, -.9 * e).r(J.tL, -.55 * e).r(J.sL, .75 * e).r(J.tR, -.25 * e).r(J.sR, .70 * e).r(J.ftR, .1 * e); return k; }
    if (f.st === 'bang') { k = 15; const q = Math.sin(time * 6 + f.id); r.r(L, -1.55 - .4 * q).r(R, -1.55 + .4 * q).r(J.fL, -.6).r(J.fR, -.6).r(J.spine, .12); return k; }
    if (this.rolling(f)) { /* leaning on it a little. It is the only thing that he ever leans on */ r.root(0, -.015, 0, .05).r(J.spine, .17).r(J.chest, .10).r(J.neck, -.10 + .03 * s, w * .7, f.lean ? .24 : .05 * s).r(L, -.72, 0, .05).r(R, -.72, 0, -.05).r(J.fL, -.32).r(J.fR, -.32).r(J.hL, -.35).r(J.hR, -.35); return f.lean ? 5 : 9; }
    if (o === 1 || o === 6) { const q = o === 1 ? 1 : .55, u = Math.sin(time * .8), v = Math.sin(time * .8 + 1.9), h = Math.sin(time * .37 + f.id) > .55 ? 1 : 0; k = 4; r.root(0, -.05 * q, -.04 * q, .16 * q).r(J.spine, .44 * q + .02 * u).r(J.chest, .26 * q, .06 * v).r(J.neck, .18 - .05 * h, .28 * u * h, .10 * v).r(L, -.95 - .14 * u, .12, .10 + .08 * v).r(R, -.95 - .14 * v, -.12, -.10 + .08 * u).r(J.fL, -.42 + .16 * u).r(J.fR, -.42 + .16 * v).r(J.hL, -.3).r(J.hR, -.3).r(J.tL, -.28 * q).r(J.sL, .30 * q).r(J.tR, -.14 * q).r(J.sR, .20 * q); return k; }
    if (o === 2) { /* his ear is flat to the steel. He is not breathing, but then he would not be */ k = 4; r.root(0, -.02, .10, .06, .92).r(J.hips, 0, 0, 0).r(J.spine, .10, 0, -.10).r(J.chest, .05, 0, -.10).r(J.neck, .04, -.10, -.42).r(J.head, 0, 0, -.14).r(R, -1.62, -.55, -.10).r(J.fR, -.50).r(J.hR, -.75).r(L, -1.10, -.95, .10).r(J.fL, -.95).r(J.hL, -.4); return k; }
    if (o === 3) { const q = Math.sin(time * 7.3) * (Math.sin(time * 1.1) > -.2 ? 1 : 0); k = 6; r.r(J.spine, .12).r(J.neck, .24, .05 * s, .06).r(L, -.92, -.42, .12).r(J.fL, -1.15).r(J.hL, -.35).r(R, -1.02, .46, -.14).r(J.fR, -1.05 + .02 * q).r(J.hR, -.35 + .09 * q, .07 * q); return k; }
    if (o === 4) { const u = smooth(0, .9, f.pt === undefined ? 1 : f.pt) || 1, v = Math.sin(time * 1.1) * .10; k = 4.5; r.root(0, -.40 * u, -.04, .18 * u).r(J.spine, .52 * u).r(J.chest, .28 * u).r(J.neck, .05 + .04 * s).r(L, -1.15 + v, .10, .12).r(R, -1.15 - v, -.10, -.12).r(J.fL, -.22 - v).r(J.fR, -.22 + v).r(J.tL, -1.45 * u).r(J.sL, 1.45 * u).r(J.ftL, -.1).r(J.tR, -.45 * u).r(J.sR, 1.45 * u).r(J.ftR, .5 * u); return k; }
    if (o === 5) { const q = Math.sin(time * 4.2); k = 9; r.r(J.spine, .22, 0, -.10).r(J.chest, .10, -.2).r(J.neck, .20, .15, .18).r(R, -.72 + .10 * q, -.10, -.22).r(J.fR, -.35 + .12 * q).r(J.hR, .1, .2 * q).r(L, -.78, 0, .05).r(J.fL, -.35); return k; }
    if (f.lean) { /* listening, with his hands out in front of him, as if sound were something that you could put your hands on */ k = 5; r.r(J.spine, .03).r(J.neck, -.03, w * .85, .30 * (w < 0 ? -1 : 1)).r(J.head, .05, w * .1, .08).r(J.chest, 0, w * .22).r(L, -.62 + .03 * b, .06, .20).r(R, -.50 - .03 * b, -.06, -.22).r(J.fL, -.95).r(J.fR, -1.05).r(J.hL, -.25).r(J.hR, -.25); return k; }
    if (f.pm === 4 || f.st === 'chase' || f.st === 'cross' && !f.sleep) { r.r(J.spine, .06).r(J.neck, -.02, w * .5 + .10 * s, .10).r(R, -1.18 + .05 * Math.sin(f.ph) * amp, -.16 + .22 * s, -.06).r(J.fR, -.28).r(J.hR, -.3).r(L, -.62 - .10 * Math.sin(f.ph) * amp, .10, .16).r(J.fL, -.80).r(J.hL, -.2); return 8; }
    /* by himself: upright, stiff, his arms at his sides, like somebody waiting to be spoken to */
    r.r(L, -.10 + .16 * Math.sin(f.ph) * amp, 0, .13).r(R, -.10 - .16 * Math.sin(f.ph) * amp, 0, -.13).r(J.fL, -.30).r(J.fR, -.30).r(J.neck, .02, .06 * s); return k;
  },
  /* off his face: hands first, then a knee, then the long way up, with the boy on top of him all the time */
  up(f, r) { const t = f.t / 2.4, a = smooth(0, .36, t), b = smooth(.30, .66, t), c = smooth(.62, 1, t); r.root(0, lerp(lerp(-.82, -.60, a), lerp(-.40, 0, c), b), 0, lerp(lerp(PI / 2, 1.05, a), lerp(.45, 0, c), b)).r(J.spine, lerp(-.10 * a, lerp(.35, .08, c), b)).r(J.neck, lerp(-.2 - .5 * a, lerp(-.3, .05, c), b)).r(J.aL, lerp(lerp(-.3, -1.5, a), lerp(-.9, -.1, c), b), 0, .2).r(J.aR, lerp(lerp(-.3, -1.5, a), lerp(-.6, -.1, c), b), 0, -.2).r(J.fL, lerp(-1.2 * (1 - a) - .1, -.3, b)).r(J.fR, lerp(-1.2 * (1 - a) - .1, -.3, b)).r(J.tL, lerp(-.6 * a, -1.4 * (1 - c), b)).r(J.sL, lerp(1.1 * a, 1.4 * (1 - c), b)).r(J.tR, lerp(-.5 * a, -.3 * (1 - c), b)).r(J.sR, lerp(1.2 * a, 1.5 * (1 - c), b)).r(J.ftR, .45 * b * (1 - c)); return 9; },
  /* where the trolley is in this picture: it has to keep to him, not to the last thing we were told about it */
  at(f) { const T = G.v.tro; if (!f || !this.rolling(f)) return T; const e = f.pe || 1, y = T[3], p = this.pe_ = Math.cos(angDiff(f.yaw, y)) < 0 ? -1 : 1, q = y + (p < 0 ? PI : 0), yy = this.ty === undefined || Math.abs(angDiff(this.ty, q)) > .6 ? q : this.ty; this.ty = Math.abs(angDiff(yy, q)) > 1e-4 ? yy + angDiff(yy, q) * .4 : q; return [T[0], f.x + Math.sin(this.ty) * this.L, f.z + Math.cos(this.ty) * this.L, this.ty + (p < 0 ? PI : 0), 1]; },
  hands(f) { if (f.torn || !this.rolling(f) || ['stagger', 'down', 'rise', 'tear'].includes(f.st)) return; const T = this.now = this.at(f), p = this.pe_, y = T[3] + (p < 0 ? PI : 0), X = Math.sin(y), Z = Math.cos(y); for (const [o, s] of [[5, 1], [8, -1]]) { const H = new Float32Array(f.rig.W[o + 2]); H[12] = T[1] - X * .985 + Z * s * .20; H[13] = f.y + 1.075 + .055; H[14] = T[2] - Z * .985 - X * s * .20; f.rig.reach(H, 1, o); } },

  /* ---------- what can be seen of it ---------- */
  kid: null,
  draw(r, sc, add, dt, time) {
    const V = G.v, F = G.flags, f = this.me(), T0 = V.tro; if (!T0) return; if (T0[0] === r) { const T = f && this.rolling(f) && this.now && f.room === r ? this.now : T0, M = M4.trs(T[1], 0, T[2], 0, T[3]); add(Dyn.mtrolley(), M); if (!F.keysT) add(itemMesh('mortkey'), M4.mul(M, M4.trs(.335, .70, -.52, PI / 2, 0, .06 * Math.sin(time * 2.3) * (T0[4] ? 2 : .3)))); }
    const K = this.kid || (this.kid = { foe: 1, id: 77, ty: 'walker', look: 'w_keptC', st: 'seat', t: 0, sp: 0, ph: 0, x: 0, y: 0, z: 0, yaw: 0, rig: new Rig(1) }), g = K.rig; g.w = bodyWide(K.look);
    if (V.boy && V.boyP && V.boyP[0] === r) { const P_ = V.boyP; if (!this.lay) { this.lay = { foe: 1, id: 78, ty: 'walker', look: K.look, st: 'dead', fall: 2, t: 9, sp: 0, ph: 0, x: P_[1], y: 0, z: P_[2], yaw: P_[3], rig: new Rig(.94) }; poseFoe(this.lay, 1, 0); } People.put(sc, this.lay, K.look, { dead: 1, rime: .2, far: Game.far(sc, this.lay) }); add(Dyn.pchair(1), M4.trs(P_[1] + .5, .10, P_[2] + .2, 1.45, P_[3] + 1.1, .2, .94)); } else if (!V.boy) this.lay = null;
    if (!f || V.boy || f.torn || f.room !== r || f.st === 'dead') return; const W = f.rig.W, u = V.boyW, cry = V.boyS > 0 ? 1 : 0, j = Math.sin(f.ph) * smooth(0, .5, f.sp), dn = f.st === 'down' ? 1 : 0, A = clamp(V.boyA, -1.1, 1.1);
    K.st = cry ? 'wind' : u > .15 || dn ? 'chase' : 'seat'; K.x = f.x; K.z = f.z; g.clear().r(J.tL, -1.42 + .05 * j, 0, .10).r(J.tR, -1.38 - .05 * j, 0, -.12).r(J.sL, 1.22 - .10 * j).r(J.sR, 1.05 + .10 * j).r(J.ftL, .45).r(J.ftR, .5).r(J.spine, .10 - .10 * u).r(J.chest, .08 - .08 * u, A * .25 * u).r(J.neck, lerp(.62, -.12, u), A * .62 * u, lerp(.34, .10, u) + .05 * j).r(J.head, lerp(.18, -.06, u) - .16 * cry, A * .25 * u, .04 * Math.sin(time * 9) * cry).r(J.aL, -.42, -.30, .10).r(J.fL, -.95).r(J.aR, lerp(-.42, -1.50, cry), lerp(.30, -A, cry), -.10).r(J.fR, lerp(-.95, -.12, cry)).r(J.hR, lerp(0, -.15, cry)); g.solve(cry ? 12 : 6, dt, 0, 0, 0, 0); People.face(K, dt, time, 1);
    const M = M4.mul(M4.mul(W[J.chest], M4.trs(0, -.305, -.335, .03, PI, 0, .672)), M4.trs(0, -.94, 0)); for (let i = 0; i < NJ; i++) { g.W[i] = M4.mul(M, g.W[i]); g.skin(i); } const n = sc.items.length; People.put(sc, K, K.look, { dead: 1, rime: .46 + (f.soft > 0 ? .4 : 0), far: Game.far(sc, K) }); add(Dyn.pchair(0), M); if (f.room === G.view && !(Intro.shot)) Game.thin(sc, n, Cam.fade(sc.eye, f));
  }
};
const _bar = { w: .017 }, _easy = { w: .034 };
Late.tenchQuiet = () => { const f = Porter.me(); if (f && f.pm < 4) mark('quiet'); };
Boss.porter = function (f, dt) {
  const F = G.flags, S_ = Stage.get(f.room), ox = f.x, oz = f.z, ice = f.soft > 0 ? .5 : 1, hard = G.diff === 'grim' ? 1.1 : 1;
  if (f.st === 'down') { f.open = f.lean = 0; if (f.torn && F.cold && f.t > 1.2) return this.fall(f, null); if (f.t > f.dur) { f.st = 'rise'; f.t = 0; f.hp = f.mhp * (f.torn ? .45 : .6); sfx('groan', f, 1.3); } return; } if (f.st === 'rise') { if (f.t > 2.5) Object.assign(f, { st: 'chase', t: 0, cool: 1, pm: 5, pt: 3, ear: .8, swn: 0 }); return; }
  if (f.st === 'bang') { if (f.t > .5) { f.st = 'chase'; f.t = 0; } return moveFoe(f, 0, dt, S_, ox, oz, 2.1); } if (f.st === 'stagger') { if (f.t > f.dur) { f.st = 'chase'; f.t = 0; f.pm = 5; f.pt = 1.2; } return moveFoe(f, 0, dt, S_, ox, oz, 2.1); }
  let mv = F.alarm || f.torn ? Porter.loose(f, dt, S_) : Porter.round(f, dt, S_); if (mv === null) return; mv *= ice * hard; if (mv > .1 && Math.floor(f.ph / PI) !== Math.floor((f.ph + f.sp * dt * TAU / 2.1) / PI)) { sfx('boot', f, f.torn ? .8 : .42); if (f.torn) Fx.go('quake', f.room, .12); } moveFoe(f, mv, dt, S_, ox, oz, 2.1);
};

/* ---------- the trolley, and the chair ---------- */
/* a cloth over something: fn(u, v) gives the place, the light is worked out from the slope */
const drape_ = (b, nu, nv, fn, st, flip) => { const P_ = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P_.push(fn(i / nu, j / nv)); const at = (i, j) => P_[clamp(j, 0, nv) * (nu + 1) + clamp(i, 0, nu)], id = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = at(i - 1, j), c = at(i + 1, j), d = at(i, j - 1), e = at(i, j + 1), p = c.map((v, k) => v - a[k]), q = e.map((v, k) => v - d[k]); let n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]; const l = Math.hypot(...n) * (flip ? 1 : -1) || 1; n = n.map(v => v / l); id.push(b.vert(at(i, j), n, st)); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const o = j * (nu + 1) + i; b.quad(id[o], id[o + 1], id[o + nu + 2], id[o + nu + 1]); } };
/* somebody lying on their back under a sheet: how high and how wide, from the head (v = 0) to the feet */
const LAIN_ = [[0, .03, .05], [.05, .13, .085], [.11, .19, .095], [.17, .175, .09], [.215, .115, .085], [.26, .165, .19], [.33, .215, .215], [.42, .205, .20], [.52, .165, .185], [.62, .145, .175], [.72, .145, .15], [.80, .115, .135], [.88, .105, .12], [.94, .20, .115], [.975, .215, .10], [1, .05, .07]], lain_ = v => { let i = 1; while (i < LAIN_.length - 1 && LAIN_[i][0] < v) i++; const a = LAIN_[i - 1], c = LAIN_[i], t = smooth(a[0], c[0], v); return [lerp(a[1], c[1], t), lerp(a[2], c[2], t)]; };
const sheet3_ = (w, l, y0, hang, sd = 1, k = 1) => (u, v) => { const x0 = (u - .5) * 2, [h, r] = lain_(clamp(v * 1.06 - .03, 0, 1)), z = (v - .5) * l, a = Math.abs(x0), top = .60; let x, y; const n = n3(x0 * 3 + sd, v * 9, sd * 2.7) - .5; if (a < top) { x = x0 / top * w; const e = Math.abs(x) / (r * 1.28), c = e < 1 ? Math.sqrt(1 - e * e) : 0, fl = Math.exp(-((e - 1) ** 2) * 5) * .22; y = y0 + h * k * Math.max(c, e > .6 ? fl : 0) + n * .010; } else { const q = (a - top) / (1 - top), f = Math.sin(v * 46 + sd * 3 + Math.sin(v * 17)) * .5 + Math.sin(v * 83 + sd) * .25; x = Math.sign(x0) * (w + .012 + .016 * smooth(0, .25, q) + .020 * f * smooth(.05, .8, q)); y = y0 - hang * q * (1 + .10 * Math.sin(v * 7 + sd * 2)) - .004; } return [x, y, z + n * .012]; };
Object.assign(Dyn, {
  mtrolley: () => mesh('p_trolley', () => {
    const b = new MB(), g = S(0x6d736e, P.metal, .40, { m: .6 }), dk = S(0x23272a, P.metal, .5, { m: .4 }), cv = S(0x6a6853, P.cloth, .96), st = S(0x2c2016, P.cloth, .75), rb = S(0x141412, P.smooth, .62), br = mats.brass;
    for (const s of [-1, 1]) { b.rod([s * .27, .27, -.80], [s * .27, .27, .80], .015, .015, g, 10); b.rod([s * .295, .80, -.93], [s * .295, .80, .93], .019, .019, g, 12); for (const t of [-1, 1]) { b.rod([s * .27, .215, t * .78], [s * .27, .80, t * .78], .017, .017, g, 10); b.rod([s * .27, .30, t * .74], [s * .27, .78, t * .20], .009, .009, g, 7); b.box(s * .27, .185, t * .78, .060, .030, .060, dk, .006); for (const e of [-1, 1]) b.box(s * .27 + e * .026, .085, t * .78 + .018, .006, .115, .032, dk, .002); b.rod([s * .27 - .017, .10, t * .80], [s * .27 + .017, .10, t * .80], .099, .099, rb, 30); b.rod([s * .27 - .019, .10, t * .80], [s * .27 + .019, .10, t * .80], .068, .068, g, 24); b.rod([s * .27 - .034, .10, t * .80], [s * .27 + .034, .10, t * .80], .011, .011, dk, 10); } }
    for (const t of [-1, 1]) { b.rod([-.27, .27, t * .78], [.27, .27, t * .78], .014, .014, g, 9); b.pipe([[-.295, .80, t * .90], [-.285, 1.02, t * .955], [-.255, 1.072, t * .982], [-.20, 1.078, t * .985], [.20, 1.078, t * .985], [.255, 1.072, t * .982], [.285, 1.02, t * .955], [.295, .80, t * .90]], .0165, g, 10); for (const s of [-1, 1]) b.rod([s * .07, 1.078, t * .985], [s * .215, 1.078, t * .985], .0215, .0215, rb, 12); }
    b.box(0, .775, 0, .58, .022, 1.86, g, .006); for (const s of [-1, 1]) b.box(s * .284, .79, 0, .012, .055, 1.86, g, .004); b.box(0, .27, 0, .50, .016, 1.52, g, .004); b.box(.0, .286, -.42, .34, .15, .44, S(0x2e2a20, P.cloth, .8), .03); b.lathe(0, .32, [[.11, .286], [.135, .30], [.145, .44], [.135, .44], [.125, .31]], LM.enam, 26, 0);
    const sh = sheet3_(.290, 1.84, .830, .20, 1.7); drape_(b, 46, 110, sh, cv); for (const v0 of [.235, .50, .735]) drape_(b, 46, 3, (u, v) => { const p = sh(u, v0 + (v - .5) * .022), q = Math.abs(u - .5) * 2; p[1] += q < .6 ? .006 : 0; p[0] += q < .6 ? 0 : Math.sign(u - .5) * .007; return p; }, st); for (const v0 of [.235, .50, .735]) b.box(.300 + .020, .70, (v0 - .5) * 1.84, .006, .040, .050, br, .002);
    /* the hook for the keys, and a card in a frame that says whose round it is */
    b.pipe([[.305, .80, -.52], [.340, .80, -.52], [.346, .775, -.52], [.335, .762, -.52], [.322, .770, -.52]], .0045, br, 8); b.box(-.306, .655, .55, .006, .10, .16, br, .002); b.rect([-.3105, .663, .475], [0, 0, .15], [0, .084, 0], [-1, 0, 0], S(0xb9b190, P.smooth, .8)); return b;
  }),
  /* made in a workshop upstairs out of a kitchen chair and two stretchers. how 1: what was left of it */
  pchair: how => mesh('p_chair' + how, () => {
    const b = new MB(), w = S(0x40301e, P.wood, .55), cv = S(0x5d5b45, P.cloth, .95), lt = S(0x2b1d12, P.cloth, .6), br = mats.brass;
    for (const s of [-1, 1]) { b.rod([s * .215, .60, -.155], [s * .215, how && s > 0 ? 1.18 : 1.50, -.165], .0155, .0145, w, 10); b.rod([s * .215, .795, -.16], [s * .205, .775, .30], .0145, .0135, w, 10); b.rod([s * .215, .60, -.155], [s * .207, .768, .20], .011, .011, w, 8); b.box(s * .215, .79, -.158, .042, .05, .042, br, .004); }
    for (const y of how ? [.63, .98] : [.63, .98, 1.30, 1.475]) b.rod([-.215, y, -.160], [.215, y, -.160], .011, .011, w, 8); b.rod([-.205, .772, .285], [.205, .772, .285], .0125, .0125, w, 9); drape_(b, 10, 8, (u, v) => [lerp(-.205, .205, u), .792 - .020 * Math.sin(u * PI) + .004 * Math.sin(v * 9), lerp(-.15, .285, v)], cv); drape_(b, 10, 8, (u, v) => [lerp(-.205, .205, u), .788 - .020 * Math.sin(u * PI), lerp(-.15, .285, v)], cv, 1);
    if (!how) { drape_(b, 10, 12, (u, v) => [lerp(-.205, .205, u), lerp(.84, 1.46, v), -.150 - .012 * Math.sin(u * PI)], cv, 1); drape_(b, 10, 12, (u, v) => [lerp(-.205, .205, u), lerp(.84, 1.46, v), -.156 - .012 * Math.sin(u * PI)], cv); }
    /* two webbing straps: one across the lap and one across the chest. They were for comfort */
    if (!how) for (const [y, z, rx, rz, h] of [[1.235, -.01, .178, .152, .042], [.985, .045, .188, .168, .046]]) { const n = 30, ring = (k, e) => { const a = -PI * .18 + (PI * 1.36) * k / n; return [Math.cos(a) * (rx + e), y, z + Math.sin(a) * (rz + e)]; }; drape_(b, n, 2, (u, v) => { const p = ring(u * n, .004); p[1] += (v - .5) * h; return p; }, lt); b.box(.02, y - .024, z + rz + .006, .05, .048, .008, br, .003); }
    return b;
  })
});
