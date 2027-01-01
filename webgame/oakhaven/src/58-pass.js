/* ---------- going through a doorway ----------
   Nobody is moved from room to room. They walk up to the door, the leaf swings away from them, they go out into the dark, and they come in out of the dark
   at the other side. On a stair they climb, on a ladder they climb hand over hand. People, partners, callers and the dead all go the same way.
     s   how far inside the room, measured from the wall along the way in. Below nought you are in the doorway, or behind it
     q   how far to the side of the middle of it
     tr  { L the door, t seconds, sw 0 going out / 1 coming in, p 1 once the leaf has begun to move, o how long that has been, w how far to the side there is room }  */
const Pass = {
  OUT: -.86, IN: .44, FULL: 1.54, HATCH: .46, RUNG: .42,
  s: (o, d) => (o.x - d.x) * d.n[0] + (o.z - d.z) * d.n[1], q: (o, d) => (o.x - d.x) * -d.n[1] + (o.z - d.z) * d.n[0],
  put(o, d, s, q) { o.x = d.x + d.n[0] * s - d.n[1] * q; o.z = d.z + d.n[1] * s + d.n[0] * q; },
  /* seconds from shut to open */
  secs: L => ({ shutter: .62, gate: .62, double: .46, glass: .46 })[L.style] || .42,
  lifts: L => L.style === 'shutter' || L.style === 'gate',
  /* how far open after so long: quick off the latch, slow at the end */
  ease: u => 1 - (1 - clamp(u, 0, 1)) ** 2,
  /* is there room for a body of this size here, with the leaf that far open? */
  room(d, s, q, u, r) {
    const L = d.L; if (NOLEAF(L) || doorSt(L).br || s > .45) return true; if (this.lifts(L)) return isOpen(L) && L.lock || u > .74 || s > r + .02; const a = this.FULL * this.ease(u), two = L.style === 'double' || L.style === 'glass', h = d.w / 2 - .03, n = two ? h : h * 2;
    for (const k of two ? [1, -1] : [1]) { const x0 = h * k, x1 = x0 - k * n * Math.cos(a), z0 = -.09, z1 = z0 - n * Math.sin(a), dx = x1 - x0, dz = z1 - z0, t = clamp(((q - x0) * dx + (s - z0) * dz) / (dx * dx + dz * dz), 0, 1); if (hyp(x0 + dx * t - q, z0 + dz * t - s) < r) return false; } return true;
  },
  /* the height of a stair under your feet */
  step_: (d, s) => d.k === 'stair' ? clamp((.02 - s) / .26, 0, 7) * .17 * smooth(.12, -.12, s) : d.k === 'down' ? clamp((-s - .17) / .26, 0, 7) * -.17 : 0,
  /* somebody coming the other way */
  met(o, L) { const T = x => x !== o && x.tr && x.tr.L === L && (x.room === o.room ? x.tr.sw : x.tr.p && !x.tr.sw); return G.party.some(T) || G.foes.some(T) || G.npcs.some(T); },
  /* one of the dead in the way of it */
  foe: L => G.foes.some(f => f.tr && f.tr.L === L && f.tr.p && f.st !== 'dead'),
  begin(o, d, side = 0) { const w = Math.max(0, d.w / 2 - (o.foe ? Math.max(.42, FOE[o.ty].r + .08) : .43)); o.tr = { L: d.L, t: 0, sw: 0, p: 0, o: 0, w, c: side }; o.path = null; if (o.person && !o.npc) Act.set(o, 'cross'); else if (o.foe) { o.st = 'cross'; o.t = 0; o.trail = null; } },
  /* stop, and be somewhere sensible: just inside the room you are in */
  end(o, k) { const T = o.tr; o.tr = null; o.dl = 0; if (k && T) { const d = doorOf(o.room, T.L); if (d && this.s(o, d) < .3) this.put(o, d, d.k === 'hatch' ? d.s0 : .45, clamp(this.q(o, d), -T.w, T.w)); } },
  /* where to be put down when a night is taken up again */
  spot(o) { const d = o.tr && doorOf(o.room, o.tr.L); return d ? { x: d.ix, z: d.iz, y: Stage.ht(Stage.get(o.room), d.ix, d.iz), dl: 0 } : {}; },
  /* the leaf starts to move */
  open(o, d) { const T = o.tr, L = T.L; T.p = 1; T.o = 0; o.dl = L.id; if (d.k === 'up' || d.k === 'hatch') return sfx('clank', o, .4); const n = NOLEAF(L) ? 'step' : this.lifts(L) ? 'shutter' : 'door', b = doorOf(d.to, L), v = o.foe ? 1 : o.crp > .5 ? .34 : .8; sfx(n, o, v); sfx(n, { room: d.to, x: b.x, z: b.z }, v * .8); if (o.foe && !NOLEAF(L) && !this.lifts(L)) sfx('bang', { room: d.to, x: b.x, z: b.z }, .7); },
  /* one moment of it, at v metres a second. Gives back how fast the legs are going. o.tr is gone when it is over */
  step(o, dt, v, on) {
    const T = o.tr, d = doorOf(o.room, T.L); if (!d) { this.end(o); return 0; } T.t += dt; if (T.p) T.o += dt; const x0 = o.x, z0 = o.z, S_ = Stage.get(o.room), y0 = Stage.ht(S_, d.ix, d.iz), r = o.foe ? Math.min(.42, FOE[o.ty].r) : .27, out = Math.atan2(-d.n[0], -d.n[1]), in_ = out + PI; let s = this.s(o, d), q = this.q(o, d); const g = clamp(T.c || q, -T.w, T.w);
    const speed = () => hyp(o.x - x0, o.z - z0) / dt, over = () => { this.end(o); return speed(); };
    if (d.k === 'up' || d.k === 'hatch') return this.climb(o, d, dt, v, s, q, y0, out, speed, over);
    if (!T.sw) {
      const m = q - g, al = Math.abs(m) < .1; /* something is standing where you have to stand */ if (T.p && s > .5 && T.o > 1.5) return over(); if (!T.p) { if (T.t > 2.6) return over(); if (s - .42 < v * .26 && Math.abs(m) < .34 && !(this.met(o, T.L) && T.t < 2)) this.open(o, d); }
      T.th = T.p && al && s < .47 ? 1 : 0; let vs = s > .55 || al ? -v : 0, vq = clamp(-m / .1, -v, v); const l = hyp(vs, vq); if (l > v) { vs *= v / l; vq *= v / l; } const wy = s > .7 && l > .1 ? Math.atan2(d.n[0] * vs - d.n[1] * vq, d.n[1] * vs + d.n[0] * vq) : out; o.yaw = turnTo(o.yaw, wy, 9 * dt); const f = clamp(1.25 - Math.abs(angDiff(o.yaw, wy)) * .7, .12, 1); q += vq * dt * f; let e = s + vs * dt * f * this.queue(o, T, -s);
      if (!T.p) e = Math.max(e, Math.min(s, .40)); else if (e < .47 && !this.room(d, e, q, T.o / this.secs(T.L), r)) e = Math.max(e, s); s = e; this.put(o, d, s, q); if (!T.th) { Stage.resolve(S_, o, o.foe ? Math.min(.3, r) : .26, Script.blocks(o.room)); T.y = undefined; } else T.y = y0 + this.step_(d, s); const w = speed(); if (s < this.OUT) this.over(o, d); return w;
    }
    if (T.o > 9) { this.end(o, 1); return 0; } s += v * dt * this.queue(o, T, s); q += clamp((g - q) / .2, -.4, .4) * dt; o.yaw = turnTo(o.yaw, in_, 9 * dt); this.put(o, d, s, q); T.y = y0 + this.step_(d, s); T.th = 1;
    if (s > .28 && G.foes.some(f => f !== o && FOE[f.ty].boss && f.room === o.room && !['dead', 'down', 'away'].includes(f.st) && dist2(f, o) < FOE[f.ty].r + .3)) return over(); if (s > this.IN && (on || s > (o.person && !o.npc && o.ctl !== 'ai' ? .85 : .6))) return over(); return speed();
  },
  /* one behind the other */
  queue(o, T, k) { const a = x => { if (x === o || !x.tr || x.tr.L !== T.L || x.room !== o.room || x.tr.sw !== T.sw) return false; const d = doorOf(o.room, T.L), e = this.s(x, d) * (T.sw ? 1 : -1) - k; return e > 0 && e < .52 && Math.abs(this.q(x, d) - this.q(o, d)) < .42; }; return T.t < 6 && (G.party.some(a) || G.foes.some(f => f.st !== 'dead' && a(f)) || G.npcs.some(a)) ? .15 : 1; },
  /* out of the dark at this end of it: on the stair, on the rungs, or just behind the frame */
  place(o, p, q = 0) { const T = o.tr, lad = p.k === 'up' || p.k === 'hatch', y0 = Stage.ht(Stage.get(o.room), p.ix, p.iz); this.put(o, p, lad ? p.k === 'up' ? this.RUNG : this.HATCH : this.OUT, lad ? 0 : q); o.yaw = Math.atan2(p.n[0], p.n[1]) + (lad ? PI : 0); T.y = y0 + (lad ? p.k === 'up' ? 1.5 : -1.3 : this.step_(p, this.OUT)); T.in = 0; T.th = 1; o.y = T.y; },
  /* come in by this door from wherever they were */
  from(o, room, id) { const L = LINKS.find(l => l.id === id), d = doorOf(room, L); o.room = room; o.path = null; o.trail = null; o.tr = { L, t: 0, sw: 1, p: 1, o: 9, w: Math.max(0, d.w / 2 - .5), c: 0 }; o.dl = L.id; o.st = 'cross'; o.t = 0; this.place(o, d); },
  /* one of them in a doorway. It can be shot there and thrown back on its heels: it is through when it has got over that. true: nothing else to do for now */
  dead(f, dt) {
    const T = f.tr, D = FOE[f.ty], d = doorOf(f.room, T.L); f.kx = f.kz = 0; if (!d) { this.end(f); return false; }
    if (f.st === 'cross') { const v = D.boss ? 1.35 : f.ty === 'loper' ? 2.6 : D.run ? D.run * .8 : Math.max(.85, (f.pace || 1) * (f.crawl ? .6 : 1.15)), mv = this.step(f, dt, v, 1); f.sp = damp(f.sp, mv, 8, dt); f.ph += f.sp * dt * TAU / (f.ty === 'lurcher' ? Hound.stride(f.sp) : 1.15); f.y = f.tr && f.tr.y !== undefined ? f.tr.y : Stage.ht(Stage.get(f.room), f.x, f.z); if (!f.tr) { f.st = 'chase'; f.t = 0; f.think = 0; f.cool = Math.max(f.cool, .3); } return true; }
    if (!T.th || d.k === 'up' || d.k === 'hatch') { this.end(f, 1); f.y = Stage.ht(Stage.get(f.room), f.x, f.z); return false; } const s = this.s(f, d); if (s > .5) { this.end(f); return false; } const e = Math.min(.52, s + 1.5 * dt); this.put(f, d, e, clamp(this.q(f, d), -T.w, T.w)); T.y = f.y = Stage.ht(Stage.get(f.room), d.ix, d.iz) + this.step_(d, e); return false;
  },
  over(o, d) { const T = o.tr; T.sw = 1; T.c = T.c ? -T.c : 0; crossDoor(o, d); },
  climb(o, d, dt, v, s, q, y0, out, speed, over) {
    const T = o.tr, up = d.k === 'up', at = up ? this.RUNG : this.HATCH, c = Math.min(1.9, Math.max(1.15, v * .75)); T.w = 0; let y = T.y ?? y0; const slide = (a, k = v) => { const e = a - s, l = hyp(e, q), m = l > k * dt ? k * dt / l : 1; s += e * m; q -= q * m; this.put(o, d, s, q); return Math.abs(e) < .04 && Math.abs(q) < .05; };
    if (!T.sw) { o.yaw = turnTo(o.yaw, s > 1.5 || Math.abs(q) > .3 ? Math.atan2(-d.n[0] * (s - at) + d.n[1] * q, -d.n[1] * (s - at) - d.n[0] * q) : out, 8 * dt);
      if (!T.p) { if (T.t > 2.6) return over(); const near = slide(up ? at : d.s0); if (!up || s > .6) Stage.resolve(Stage.get(o.room), o, .26, Script.blocks(o.room)); if (near && Math.abs(angDiff(o.yaw, out)) < .5 && !(this.met(o, T.L) && T.t < 2)) { this.open(o, d); T.th = 1; T.y = y0; } return speed(); }
      if (up) { slide(at); y += c * dt; T.y = y; if (y > y0 + 1.5) this.over(o, d); return 0; }
      if (s > at + .05) { slide(at, Math.min(v, 1.5)); T.y = damp(y, y0 + (s < 1.02 ? .30 : 0), 16, dt); return speed(); } slide(at); T.y = y - c * dt; if (T.y < y0 - 1.3) this.over(o, d); return 0; }
    T.th = 1; if (!T.in) { slide(at); y += (up ? -c : c) * dt; if (up ? y <= y0 : y >= y0 + .30) { y = up ? y0 : y0 + .30; T.in = 1; } o.yaw = out; T.y = y; return 0; }
    /* off the rungs, round, and away from it */
    o.yaw = turnTo(o.yaw, out + PI, 9 * dt); const f = clamp(1.3 - Math.abs(angDiff(o.yaw, out + PI)) * .6, 0, 1), done = slide(d.s0 + .03, v * f); T.y = damp(y, y0 + (!up && s < 1.0 ? .30 : 0), 14, dt); return done ? over() : speed();
  },
  /* how dark it is for somebody going through: 1 is black */
  dark(o) {
    const T = o.tr, d = T && T.p && doorOf(o.room, T.L); if (!d) return 0; if (d.k === 'up' || d.k === 'hatch') { const y = o.y - Stage.ht(Stage.get(o.room), d.ix, d.iz); return d.k === 'up' ? smooth(.45, 1.2, y) : smooth(-.35, -1.05, y); } const s = this.s(o, d); return T.sw ? smooth(-.24, -.70, s) : smooth(-.10, -.66, s);
  }
};
/* the leaves themselves: drawn, not ruled. One stands open for as long as anybody is in the doorway, and swings to behind the last of them */
const Leaves = {
  u: {}, h: {}, on: L => { const T = a => a.tr && a.tr.L === L && a.tr.p; return G.party.some(T) || G.foes.some(f => f.dl === L.id && f.st !== 'dead') || G.npcs.some(n => n.dl === L.id) || Cam.in_ === L; },
  step(L, dt) { const id = L.id, was = this.u[id] || 0; if (this.on(L)) { this.h[id] = .14; this.u[id] = Math.min(1, was + dt / Pass.secs(L)); } else if (was > 0) { if ((this.h[id] = (this.h[id] || 0) - dt) < 0) { this.u[id] = Math.max(0, was - dt / .62); if (!this.u[id] && !Pass.lifts(L)) { const d = doorOf(G.view, L); if (d) hearAt('latch', G.view, d.x, d.z, .5); } } } return Pass.ease(this.u[id] || 0); },
  clear() { this.u = {}; this.h = {}; }
};
