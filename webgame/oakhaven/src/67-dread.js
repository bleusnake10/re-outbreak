/* ---------- dread ----------
   Two kinds of thing go wrong in a night.
   Some of it has really happened, while nobody was looking: somebody has turned round, or sat up, or is not there any more. The host decides that, everybody finds the same, and it is in the save.
   The rest is the fever, and that is yours alone. Nobody else sees it, it cannot touch you, and it is gone when you look for it again. Nothing in the second half may ever change the rules */

/* what changes in each night. The flag is dr_ + id, and the room is built both ways (RoomKit.live).
   r: where, at: what you would be looking at, of: what has to have been seen first, and: another room that has to be empty too, gap: how long since anybody was there, say: what somebody may say when they have taken it in */
const SHIFTS = {
  reel: [
    { id: 'stall1', r: 'r_wash', at: [2.1, .8], say: ['Those feet were facing the wall.', 'He’s turned round. He was facing the other way.'] },
    { id: 'stall2', r: 'r_wash', at: [2.1, .8], of: 'stall1', say: ['He’s gone. No shoes on, and he’s gone.'] },
    { id: 'coat1', r: 'r_mezz', at: [1.7, 2.7], say: ['Was that coat stand there before?', 'That’s a coat. It’s only a coat.'] },
    { id: 'coat2', r: 'r_mezz', at: [-1.7, 2.5], of: 'coat1', say: ['That stand has moved again. There’s nobody here to move it.'] },
    { id: 'coat3', r: 'r_mezz', at: [-1.7, 2.5], of: 'coat2', say: ['Somebody’s taken the coat.', 'The coat’s gone. The hat as well.'] },
    { id: 'glass1', r: 'r_mezz', at: [0, 3.4], say: ['Hands. On the outside. We’re one floor up.'] },
    { id: 'office1', r: 'r_office', at: [2.7, -.35], say: ['He was lying down before.', 'Somebody’s sat him up. Who sat him up?'] },
    { id: 'office2', r: 'r_office', at: [2.7, -.35], of: 'office1', do: V => { V.nxl = 'w_patronA'; }, say: ['He’s gone. The one who was sitting there. He’s gone.'] },
    { id: 'pram1', r: 'r_lobby', at: [-2.75, -3.2], snd: 'trolley', say: ['That pram was by the front doors.'] }
  ],
  water: [
    { id: 'show1', r: 'w_show', at: [-.5, -1.8], say: ['They were facing the wall, in there. They’re not now.'] },
    { id: 'show2', r: 'w_show', at: [-.5, -1.8], of: 'show1', say: ['There was somebody behind that curtain.'] },
    { id: 'sheet1', r: 'w_laun', at: [1.7, 1.9], say: ['There’s somebody behind that sheet. Don’t go near it.', 'Look at the floor. Under the sheet. Feet.'] },
    { id: 'sheet2', r: 'w_laun', at: [1.7, 1.9], of: 'sheet1', say: ['There was somebody behind that. Where did they go?'] },
    { id: 'slab1', r: 'w_turk', at: [.4, 0], when: (F, V) => !V.cand, say: ['That one’s sitting up.', 'It was flat on its back. I saw it.'] },
    { id: 'slab2', r: 'w_turk', at: [.4, 0], of: 'slab1', when: (F, V) => !V.cand, say: ['It’s got down. It’s got down and gone.'] },
    { id: 'pool1', r: 'w_pool', at: [7.35, -6.4], say: ['There were three of them under sheets. Count them.'] },
    { id: 'coffin1', r: 'w_pool', at: [-2.55, -7.0], snd: 'settle', say: ['That one had its lid off. Who put the lid on?'] },
    { id: 'change1', r: 'w_change', at: [-1.2, 2.6], say: ['The one on the cot’s gone.'] }
  ],
  dam: [
    { id: 'crew1', r: 'd_crew', at: [-1.6, -2.2], say: ['They covered him up. They covered him up and he’s gone.'] },
    { id: 'cart1', r: 'd_lift', at: [1.7, -4.6], say: ['He’s sitting up. On the cart. He’s sitting up.', 'Don’t look at the cart. Just walk.'] },
    { id: 'cart2', r: 'd_lift', at: [1.7, -4.6], of: 'cart1', say: ['The cart’s empty.'] },
    { id: 'crest1', r: 'd_crest', at: [4.55, -2.3], say: ['That stretcher was empty.'] }
  ],
  lab: [
    { id: 'suit1', r: 'l_lab', at: [4.5, -3.6], when: F => F.note_visor /* not before somebody has read what is written in it */, say: ['There were three suits on those pegs.'] },
    { id: 'suit2', r: 'l_spine', at: [2.4, -8.3], of: 'suit1', blind: 1, say: ['There’s somebody standing down there. No. It’s one of the suits.'] },
    { id: 'suit3', r: 'l_spine', at: [2.4, -8.3], of: 'suit2', and: 'l_lab', see: ['l_lab', 4.5, -3.6], say: ['It’s back on its peg. The boots are wet.'] },
    { id: 'bed1', r: 'l_ward', at: [0, -2.3], say: ['There was somebody in that bed.'] },
    { id: 'bed2', r: 'l_ward', at: [.1, 2.3], of: 'bed1', say: ['That’s two beds empty.', 'Another one’s got up.'] },
    { id: 'drawer1', r: 'l_ward', at: [5.7, 1.95], snd: 'trolley', say: ['One of those drawers is open. It opens from the outside.'] },
    { id: 'trol1', r: 'l_store', at: [-4.5, -8.3], say: ['He’s sitting up. Forty years, and he’s sitting up.'] },
    { id: 'trol2', r: 'l_store', at: [-4.5, -8.3], of: 'trol1', say: ['He’s gone to see who it is.'] },
    { id: 'tel1', r: 'l_spine', at: [2.9, .6], snd: 'pickl', say: ['That receiver was hanging off. Somebody’s put it back.'] }
  ]
};
/* lamps that may die, one or two in a night, while you are standing under them: the room, and where the lamp is */
const lampsOf_ = id => [].concat(ROOMS[id].scn).flatMap(s => LAMPS_[s] || []);
const LAMPS_ = { reel: [['r_mezz', 3.4, .4], ['r_wash', .4, .4]], water: [['w_change', 1.6, 0], ['w_gall', 2, 0]], dam: [['d_gate', -1, .6]], lab: [['l_kennel', .4, .2]] };
/* what speaks up by itself, once, when somebody is near enough to make out the words. near: how close, t: not before, then: what somebody says to it */
const CALLS_ = {
  reel: [{ id: 'line', r: 'r_lobby', at: [6.9, -1.95], near: 2.1, t: 15, who: 'The receiver', s: '“…are you still there? I can hear breathing. Is that you, dear?”', then: ['It was off the hook when I came in.', 'I never touched it.'] }],
  water: [{ id: 'horn', r: 'w_pool', at: [10.8, -6.1], near: 15, t: 75, who: 'The loudspeaker', s: '“All out of the water, please. All out.”', then: ['Who is that? Who’s up there?', 'There’s nobody in the office. I looked.'] }],
  dam: [{ id: 'gate', r: 'd_gate', at: [4.4, .22], near: 2.1, t: 15, who: 'The receiver', s: '“Gatehouse? There’s a lady singing on this line. Ask her not to stop, would you.”', then: ['Hang it up.', 'Put it down. Put it down and come away.'] }],
  lab: [{ id: 'wire', r: 'l_kennel', at: [-1.18, -3.2], near: 2.3, t: 10, who: 'The wireless', s: '“…and the outlook for tomorrow, Tuesday. Cold. That is the end of the news.”', then: ['That isn’t plugged in.', 'The plug’s on the table. Look. It’s on the table.'] }]
};
/* where there is a telephone */
const PHONES_ = { r_lobby: [7, -1.95], w_foyer: [-6, .78], d_gate: [4.5, .22], d_lift: [-3, -3.02], l_gate: [4, -.58], l_spine: [3, .62], l_ward: [-5.3, -2.5] };
const WHISPER_ = ['Sit down a minute.', 'You could stop here.', 'They only want company.', 'You answered.', 'You left the light on.', 'It’s warmer lying down.', 'You’ve been here before.', 'Who did you leave behind?'];

/* how much of what is seen is not there. Where nobody runs a fever, it is the dark, and the hours, and what has been done to them so far */
const nerve_ = p => sickly(p) ? p.fever : clamp(smooth(60, 900, G.t) * 46 + (1 - clamp(p.hp / p.mhp, 0, 1)) * 44, 0, 84);
/* the long room whose lamps go out one after another and come back on with somebody in it */
const CAB_ = 'p_cable';
const Dread = {
  /* picture and test scripts do without the fever unless they ask for it */
  off: typeof window !== 'undefined' && !!window.__shot, g: null, h: null, l: null, k: 1, tk: 1, hs: 1, dr: 0, rattle: 0, fk: {}, wc: {}, want: '',
  begin() {
    if (this.g === G) return; if (this.l && this.l.feet) R3.freeMesh(this.l.feet.mesh); this.g = G; this.k = this.tk = this.hs = 1; this.dr = this.rattle = 0; this.fk = {}; this.wc = {};
    this.h = { n: 45, t: 0, ups: 0, seen: {}, at: {}, by: {}, look: {}, said: null, lamps: null };
    this.l = { q: 0, t: 0, nx: 0, last: [], n: {}, run: [], path: [], walk: 0, arm: 0, fig: null, dips: [], torch: null, feet: null, mine: null, shade: null, ring: null, room: null, via: null, un: {} };
    for (const r in ROOMS) for (const q of ROOMS[r].dead || []) { if (q.as) q.f = null; q.as = null; q.set = 0; if (q.f) q.f.hk = 0; }
  },

  /* ================= what is really there (host) ================= */
  step(dt) {
    this.begin(); const h = this.h, F = G.flags, V = G.v, S = SCN[G.scn], H = humans(); if ((h.t -= dt) > 0) return; h.t = .25;
    if (!h.said) { h.said = {}; for (const c of SHIFTS[G.scn] || []) if (F['dr_' + c.id]) h.said[c.id] = 1; for (const k in F) if (k.startsWith('up_')) h.ups++; }
    for (const a of H) h.seen[a.room] = G.t; this.remark(h, F); this.calls(F, H); if (V.quiet > 0 || S.calm && S.calm()) return; this.behind(h, F, H); this.lamps(h, F, H); if (G.t < h.n) return;
    const L = (SHIFTS[G.scn] || []).filter(c => !F['dr_' + c.id] && (!c.of || F['dr_' + c.of] && (c.blind || (h.seen[c.r] ?? -1) > (h.at[c.of] ?? -2) + 1)) && F['seen_' + c.r] && G.t - (h.seen[c.r] ?? G.t) > (c.gap || 18) && !this.in_(c.r) && !(c.and && (this.in_(c.and) || G.t - (h.seen[c.and] ?? -99) < 10)) && !(c.when && !c.when(F, V)));
    if (!L.length) { h.n = G.t + 2.5; return; } const c = pick(L); F['dr_' + c.id] = 1; h.at[c.id] = G.t; if (c.do) c.do(V); h.n = G.t + rr(24, 52); sfx(c.snd || 'stir', { room: c.r, x: c.at[0], z: c.at[1] }, .55);
  },
  in_: r => G.party.some(a => alive(a) && a.room === r) || G.npcs.some(n => n.room === r && n.st !== 'gone' && n.sp > .1),
  /* is this in front of them, near, and is anything about to eat them? */
  takes(a, x, z, m) { if (hyp(a.x - x, a.z - z) > m) return false; const y = a === G.me && Math.abs(Cam.yaw) < 1e4 ? Cam.yaw : a.yaw + (a.lk || 0); return Math.abs(angDiff(y, Math.atan2(x - a.x, z - a.z))) < .62 && Stage.sight(Stage.get(a.room), a.x, a.z, lerp(x, a.x, .25), lerp(z, a.z, .25)) && !this.awake(a.room).length; },
  awake: r => G.foes.filter(f => f.room === r && !['dead', 'seat'].includes(f.st) && !f.sleep && !(f.st === 'slump' && !f.wake)),
  /* somebody has noticed */
  remark(h, F) {
    for (const c of SHIFTS[G.scn] || []) { if (!c.say || h.said[c.id] || !F['dr_' + c.id]) continue; const [r, x, z] = c.see || [c.r, ...c.at], a = G.party.find(a => able(a) && a.room === r && a.st !== 'cross' && this.takes(a, x, z, 6.5)); if (!a) { h.look[c.id] = 0; continue; } if ((h.look[c.id] = (h.look[c.id] || 0) + .25) < .8) continue; h.said[c.id] = 1; if (rnd() < .28) continue; after(.35, 'say', a.i, pick(c.say)); }
  },
  calls(F, H) {
    for (const c of CALLS_[G.scn] || []) { if (F['dr_c_' + c.id] || G.t < c.t) continue; const a = H.find(a => a.room === c.r && a.st === 'free' && !a.tr && hyp(a.x - c.at[0], a.z - c.at[1]) < c.near); if (!a || this.awake(c.r).length) continue;
      F['dr_c_' + c.id] = 1; this.h.n = Math.max(this.h.n, G.t + 12); sfx('radio', { room: c.r, x: c.at[0], z: c.at[1] }, .8); voice(c.who, c.s, 5); after(5.6, 'sfx', 'dry', c.r, c.at[0], c.at[1], .7); const b = G.party.filter(b => able(b) && b.room === c.r).pop(); if (b) after(6.2, 'say', b.i, pick(c.then)); return; }
  },
  /* crowd bodies that nothing in the story needs */
  spare: (r, i) => { const q = (ROOMS[r].dead || [])[i]; return !!q && !q.on && !q.off && !q.still && !ROOMS[r].calm && /^w_/.test(q.look) && !G.flags['up_' + r + '_' + i]; },
  /* on its feet, or trying. What lay there is not there any more, and what comes for you is wearing its clothes */
  up(r, i, o) {
    const q = ROOMS[r].dead[i], S_ = Stage.get(r), B = Script.blocks(r), no_ = (x, z) => Stage.blocked(S_, x, z, .30) || B.some(b => x > b[0] - .3 && x < b[2] + .3 && z > b[1] - .3 && z < b[3] + .3); let x = q.x, z = q.z; for (let n = 1; n < 60 && no_(x, z); n++) { const a = n * 2.4, e = .08 + n * .020; x = q.x + Math.cos(a) * e; z = q.z + Math.sin(a) * e; } if (no_(x, z)) return null;
    G.flags['up_' + r + '_' + i] = 1; return newFoe('walker', r, x, z, { yaw: q.ry, look: q.look, dn: q.n || 7, ...o });
  },
  /* a walker is due somewhere, and nobody is there to see it arrive: better one they have already stepped over */
  stands(rooms) { const L = []; for (const r of rooms) if (G.flags['seen_' + r]) (ROOMS[r].dead || []).forEach((q, i) => { if (this.spare(r, i)) L.push([r, i]); }); if (!L.length || rnd() > .7) return null; const [r, i] = pick(L); return this.up(r, i, { hunt: rnd() < .35 ? 1 : 0 }); },
  /* the one behind you. You have to have been close to it, and gone on, and nobody may be looking */
  behind(h, F, H) {
    const V = G.v; if (G.t < 120 || h.ups >= [0, 1, 2, 3][DF().set] + (G.party.length > 2 ? 1 : 0)) return;
    for (const r of new Set(H.map(a => a.room))) {
      const A = H.filter(a => a.room === r), D = ROOMS[r].dead || []; for (let i = 0; i < D.length; i++) { if (!this.spare(r, i)) continue; const q = D[i], k = r + i, d = Math.min(...A.map(a => hyp(a.x - q.x, a.z - q.z))); if (d < 2.3) { h.by[k] = G.t; continue; } if (!h.by[k] || G.t - h.by[k] < 2 || G.t - h.by[k] > 45 || d < 3.3 || d > 10) continue;
        if (A.some(a => a.st !== 'free' || Math.abs(angDiff(a === G.me ? Cam.yaw : a.yaw + (a.lk || 0), Math.atan2(q.x - a.x, q.z - a.z))) < 1.45) || this.awake(r).length || rnd() > .10) continue;
        const f = this.up(r, i, { st: 'rise', hunt: 1, moan: 1.3, pace: .72 }); if (!f) continue; h.ups++; h.n = Math.max(h.n, G.t + 20); V.dir = (V.dir || 0) + 25; sfx('drag', f, .9); return; }
    }
  },
  /* a lamp goes while you are under it. And once, in the cable gallery, all of them, one after another, towards you */
  lamps(h, F, H) {
    if (!h.lamps) { const L = (LAMPS_[G.scn] || []).filter(l => !F['dr_lamp_' + l[0]]); h.lamps = L.sort(() => rnd() - .5).slice(0, 1 + (rnd() < .6)).map(l => ({ l, t: 1.5 + rnd() * 5 })); }
    for (const q of h.lamps) { const r = q.l[0]; if (q.done || G.t < 100 || !H.some(a => a.room === r && a.st === 'free' && !a.tr) || this.awake(r).length) continue; if ((q.t -= .25) > 0) continue; q.done = 1; h.n = Math.max(h.n, G.t + 15); Fx.go('flick', r, 1.5); sfx('sag', { room: r, x: q.l[1], z: q.l[2] }, .8); after(1.5, 'lampout', r, q.l[1], q.l[2]); return; }
    const a = G.scn === 'brandt' && !F.dr_cable && G.t > 60 && H.find(a => a.room === CAB_ && a.st === 'free' && Math.abs(a.z) < 4.5); if (a && !this.awake(CAB_).length && (h.cab = (h.cab || 0) + .25) > 1) { F.dr_cable = G.t; G.v.cabz = a.z; G.v.quiet = Math.max(G.v.quiet || 0, 12); for (let i = 0; i < 4; i++) after(.1 + i * .62, 'sfx', 'clank', CAB_, 0, a.z < 0 ? 7 - i * 2.4 : -7 + i * 2.4, .9 - i * .08); after(6.3, 'sfx', 'power', CAB_, 0, 4, .6); }
  },

  /* ================= what a room shows ================= */
  /* the lamp that may die in this room: is this it? */
  lamp(id, x, z) { const L = lampsOf_(id), l = L && L.find(l => l[0] === id); return !!l && hyp(x - l[1], z - l[2]) < 1.7; },
  out(id, x, z, F) { return !!F['dr_lamp_' + id] && this.lamp(id, x, z); },
  /* and with the lamp goes what the walls gave back of it */
  amb(id, F) { if (F['dr_lamp_' + id]) return .62; const L = lampsOf_(id), l = L && L.find(l => l[0] === id); return l ? lerp(.62, 1, this.lit(id, l[1], l[2])) : id === CAB_ ? lerp(.45, 1, this.lit(id, 0, G && G.v.cabz || 0)) : 1; },
  /* how much is left of a lamp at the moment */
  lit(id, x, z) {
    let k = 1; if (!G) return 1; const q = this.fk[id]; if (q && G.time > q.t && G.time < q.t + q.d && this.lamp(id, x, z)) { const t = (G.time - q.t) / q.d; k = t < .16 ? .45 : t < .30 ? .95 : t < .52 ? .30 : t < .66 ? .8 : t < .9 ? .16 : .55; if (!Opt.haunt) k = 1 - t * .9; }
    if (id === CAB_ && G.flags.dr_cable > 1) { const t = G.t - G.flags.dr_cable, far = Math.abs(z - (G.v.cabz || 0)), o = .1 + (1 - clamp(far / 10, 0, 1)) * 2.1; if (t > o && t < 6.3) k *= .012; else if (t >= 6.3 && t < 6.8) k *= t < 6.5 ? .5 : .15; } return k;
  },
  /* colliders of what has moved */
  walls(r, base) {
    const L = ROOMS[r] && ROOMS[r].live; if (!L || !L.length) return base; let m = 0, any = 0; const F = G.flags; for (let i = 0; i < L.length; i++) if (L[i].blk.length && !(L[i].on && !F[L[i].on]) && !(L[i].off && F[L[i].off])) { m += 2 ** i; any = 1; } if (!any) return base; const c = this.wc[r]; if (c && c.m === m && c.b === base) return c.o; const o = base.concat(...L.filter((l, i) => Math.floor(m / 2 ** i) % 2).map(l => l.blk)); this.wc[r] = { m, b: base, o }; return o;
  },

  /* ================= what the fever shows (this machine only) ================= */
  sees(sc, x, y, z, m = .1) { const e = sc.eye, t = sc.target, a = [t[0] - e[0], t[1] - e[1], t[2] - e[2]], b = [x - e[0], y - e[1], z - e[2]], c = (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (Math.hypot(...a) * Math.hypot(...b) || 1); return Math.acos(clamp(c, -1, 1)) < Math.atan(Math.tan(sc.fov / 2) * Math.hypot(1, Math.max(innerWidth / innerHeight, 1.5))) + m; },
  /* or is your own back in the way? */
  hid(sc, x, z, p) { const e = sc.eye, a = x - e[0], b = z - e[2], l = hyp(a, b) || 1, u = p.x - e[0], v = p.z - e[2], t = (u * a + v * b) / l; return t > 0 && t < l && Math.abs(u * b - v * a) / l < .27; },
  later(s, f) { this.l.run.push({ t: G.time + s, f }); },
  /* the lights go down for a moment, and at the darkest something is not there any more */
  dip(d = .5, a = .9, f) { this.l.dips.push({ t: 0, d, a, f }); },
  draw(sc, r, dt, time) {
    this.begin(); this.k = this.tk = 1; if (G.mode !== 'play' || Intro.shot || Intro.L) return; const L = this.l, p = G.me, S_ = Stage.get(r); if (L.room !== r) this.enter(r);
    for (let i = L.run.length - 1; i >= 0; i--) if (L.run[i].t <= time) L.run.splice(i, 1)[0].f();
    for (const q of L.dips) { q.t += dt; const u = q.t / q.d, e = Math.min(smooth(0, .10, u), smooth(1, .55, u)) * (q.d > 1.5 ? .86 + .14 * Math.sin(time * 15) * Math.sin(time * 6.1) : 1); this.k *= 1 - q.a * e; if (q.f && u > .2) { q.f(); q.f = null; } } L.dips = L.dips.filter(q => q.t < q.d);
    if (!p || !alive(p)) return; const on = Opt.haunt && !this.off; if (L.path.length === 0 || hyp(p.x - L.path[L.path.length - 1][0], p.z - L.path[L.path.length - 1][1]) > .34) { L.path.push([p.x, p.z]); if (L.path.length > 34) L.path.shift(); }
    L.walk = p.sp > .5 ? L.walk + dt : Math.max(0, L.walk - dt * 3); this.heads(sc, r, S_, p, dt, on); this.figure(sc, r, S_, p, dt, time); this.feet(sc, r, S_, p, dt); this.face(sc, r, S_, dt); this.shade(sc, r, S_, p, dt, time); this.phone(r, dt); if (on && r === CAB_ && G.flags.dr_cable > 1) this.gallery(sc, S_, p, dt, time);
    if (L.torch) { const q = L.torch; q.t += dt; const u = q.t / q.d; this.tk = u > 1 ? 1 : u < .12 ? .4 : u < .22 ? .85 : u < .30 ? .3 : u < .74 ? .015 : u < .80 ? .5 : u < .86 ? .08 : .9; if (u > 1) L.torch = null; }
    if (L.arm && L.was > .5 && p.sp < .12) { L.arm = 0; const k = UNDER[likeRoom(r)] || (ROOMS[r].out || (ROOMS[r].wet || 0) > .6 ? 'stepw' : 'step'), v = (Math.random() - .5) * .8; this.later(.30, () => Snd.play(k, .9, 0, v)); if (Math.random() < .5) this.later(.86, () => Snd.play(k, .55, 0, v * .8)); } L.was = L.walk > 1 ? 1 : p.sp < .12 ? 0 : L.was; if (L.arm && time > L.arm) L.arm = 0;
    if (on) this.mind(sc, r, S_, p, dt, time);
  },
  /* all that light, turned down */
  dim(sc) { const k = this.k; if (k > .995) return; sc.lights = sc.lights.map(l => ({ ...l, c: l.c.map(v => v * k) })); sc.spots[0] = { ...sc.spots[0], c: sc.spots[0].c.map(v => v * k) }; const a = lerp(.5, 1, k); sc.ambT = sc.ambT.map(v => v * a); sc.ambB = sc.ambB.map(v => v * a); for (const w of [Stage.cache[G.view]].filter(Boolean)) { const S = new Set([w.item, ...Object.values(w.walls || {})]); sc.items = sc.items.map(i => S.has(i) || i.live ? { ...i, grow: (i.grow ?? 1) * k } : i); if (k < .6 && w.cones) sc.trans = sc.trans.filter(t => t !== w.cones); } },
  enter(r) { const L = this.l, p = G.me; L.via = p && DOORS[r] ? DOORS[r].slice().sort((a, b) => hyp(a.x - p.x, a.z - p.z) - hyp(b.x - p.x, b.z - p.z))[0] : null; L.room = r; L.path = []; L.fig = null; L.shade = null; L.q = 0; L.arm = 0; this.rattle = 0; if (L.feet) { R3.freeMesh(L.feet.mesh); L.feet = null; } this.own(null); },

  /* the dead do not move while you are looking. But they know where you are */
  heads(sc, r, S_, p, dt, on) {
    const lv = on ? smooth(140, 620, G.t) * .62 + smooth(10, 75, nerve_(p)) * .5 : 0; for (const q of ROOMS[r].dead || []) if (q.f && q.set) this.turn(q, q.f, sc, S_, p, dt, lv, () => { q.set = 0; }); for (const f of G.foes) if (f.room === r && f.ty === 'walker' && (f.st === 'seat' || f.st === 'slump' && f.sleep)) this.turn(f, f, sc, S_, p, dt, lv, null);
  },
  turn(m, f, sc, S_, p, dt, lv, set) {
    const W = f.rig.W[J.head], C = f.rig.W[J.chest]; if (!W || !C) return; const x = W[12], y = W[13], z = W[14]; if (this.sees(sc, x, y, z, .16) && Stage.sight(S_, sc.eye[0], sc.eye[2], x, z)) { m.n_un = 0; return; } m.n_un = (m.n_un || 0) + dt; if (m.n_un < .9) return; m.n_un = .4 - Math.random() * .5; const th = ((f.id * 61 + 17) % 97) / 97, d = hyp(p.x - x, p.z - z); if (th * .9 + .06 > lv || d < 1.5) { if (f.hk && !lv) { f.hk = 0; if (set) set(); } return; }
    this.aim(f, sc); f.hk = clamp((lv - th * .9) * 3, .45, 1); if (set) set();
  },
  /* which way a head has to go to be looking into the lens, as its own chest sees it */
  aim(f, sc) {
    const W = f.rig.W[J.head], C = f.rig.W[J.chest], v = [sc.eye[0] - W[12], sc.eye[1] - W[13], sc.eye[2] - W[14]], l = Math.hypot(...v) || 1, s = Math.hypot(C[0], C[1], C[2]) || 1, L = [0, 4, 8].map(i => (C[i] * v[0] + C[i + 1] * v[1] + C[i + 2] * v[2]) / (l * s)); f.hu = clamp(Math.atan2(L[0], L[2]), -1.28, 1.28); f.hv = clamp(-Math.asin(clamp(L[1], -1, 1)), -.72, .72);
  },

  /* somewhere out of sight, where the light just about reaches, with nothing between you and it */
  place(sc, r, S_, p, near_, far) {
    let best = null, bs = 1e9; const B = Script.blocks(r); for (let i = 0; i < 110; i++) { const x = (Math.random() - .5) * (S_.W - 1), z = (Math.random() - .5) * (S_.D - 1), d = hyp(x - p.x, z - p.z); if (d < near_ || d > far || Stage.blocked(S_, x, z, .36) || B.some(b => x > b[0] - .36 && x < b[2] + .36 && z > b[1] - .36 && z < b[3] + .36) || this.sees(sc, x, 1.2, z, .14) || !Stage.sight(S_, x, z, p.x, p.z) || DOORS[r].some(q => hyp(q.x - x, q.z - z) < .9) || [...G.foes, ...G.party, ...G.npcs].some(o => o !== p && o.room === r && o.st !== 'gone' && hyp(o.x - x, o.z - z) < 1.1)) continue;
      const l = Fx.lum(x, 1.3, z, [1, 1, 1]), v = Math.abs(l[0] + l[1] + l[2] - .78) + Math.random() * .3; if (v < bs) { bs = v; best = [x, z]; } } return best;
  },
  /* who it looks like: somebody you have lost, or you, or one of the others */
  who(p) { const L = G.party.filter(a => a !== p && a.st === 'gone' && People.on('x_' + a.id)).map(a => 'x_' + a.id); if (nerve_(p) > 58 && People.on('x_' + p.id) && Math.random() < .6) return 'x_' + p.id; if (L.length) return pick_(L); const C = (SCN[G.scn].crowd || []).map(c => 'w_' + c).filter(c => People.on(c)); return C.length ? pick_(C) : People.on('x_' + p.id) ? 'x_' + p.id : null; },
  body: (look, x, z, yaw, S_, o) => ({ foe: 1, id: 7 + Math.floor(Math.random() * 90), ty: 'walker', look, st: 'idle', t: 9, sp: 0, ph: Math.random() * 6, lean: 1, x, y: Stage.ht(S_, x, z), z, yaw, rig: new Rig(bodyScale(look), bodyWide(look)), ...o }),
  stand(sc, r, S_, p, near_, far, hop = 0) { const look = this.who(p), at = look && this.place(sc, r, S_, p, near_, far); if (!at) return false; const f = this.body(look, at[0], at[1], Math.atan2(p.x - at[0], p.z - at[1]), S_); this.l.fig = { f, t: 0, sn: 0, T: 0, on: 0, hop, far: hyp(p.x - at[0], p.z - at[1]) }; return true; },
  figure(sc, r, S_, p, dt, time) {
    const L = this.l, q = L.fig; if (!q) return; const f = q.f, d = hyp(p.x - f.x, p.z - f.z), v = this.sees(sc, f.x, f.y + 1.35, f.z, -.06) && !this.hid(sc, f.x, f.z, p) && Stage.sight(S_, sc.eye[0], sc.eye[2], f.x, f.z); q.t += dt;
    if (q.wait > 0) { q.wait -= dt; if (q.wait <= 0) { const at = this.place(sc, r, S_, p, Math.max(2.5, q.far * .48), Math.max(3.6, q.far * .74)); if (!at) { q.wait = .7; if (q.t > 40) L.fig = null; return; } f.x = at[0]; f.z = at[1]; f.y = Stage.ht(S_, f.x, f.z); q.far = hyp(p.x - f.x, p.z - f.z); q.on = q.sn = q.T = q.t = 0; f.hk = 0; f.lean = 1; f.rig.first = true; } return; }
    if (this.awake(r).some(o => hyp(o.x - f.x, o.z - f.z) < 2.2 || o.tg === p)) { L.fig = null; return; }
    if (!q.on) { f.yaw = Math.atan2(p.x - f.x, p.z - f.z); if (v) { q.sn += dt; if (q.sn > .10) { q.on = 1; q.T = 0; Snd.play('swell', clamp(1.15 - d * .05, .5, 1), 0, earPan(f.x, f.z)); } } else if (q.t > 24) { L.fig = null; return; } }
    else { q.T += dt; /* it has been waiting to be looked at, and now it looks up */ const u = smooth(.7, 2.9, q.T); f.lean = 1 - .35 * u; f.hk = u; this.aim(f, sc); const gone = () => { if (L.fig !== q) return; if (q.hop > 0) { q.hop--; q.wait = 1.6 + Math.random() * 3; } else L.fig = null; };
      if (!v && !q.go) { if (q.T > .25 || q.t > 20) gone(); } else if (!q.go && (d < (q.hop ? 2.2 : Math.min(4.2, q.far * .62)) || q.T > (q.hop ? 2.4 : 4.2) || p.aim && Math.abs(angDiff(Cam.yaw, Math.atan2(f.x - p.x, f.z - p.z))) < .09 && q.T > .35)) { q.go = 1; if (Opt.haunt) { Snd.play('sag', .7); this.dip(.62, .97, () => { q.go = 0; gone(); }); } else gone(); } }
    if (L.fig !== q || q.wait > 0) return; { const a = Math.atan2(f.x - sc.eye[0], f.z - sc.eye[2]), k = .9 + .1 * Math.sin(time * 9); sc.lights.unshift({ x: f.x + Math.sin(a + .55) * .8, y: f.y + 2.0, z: f.z + Math.cos(a + .55) * .8, r: 2.3, h: 0, c: [.30 * k, .34 * k, .36 * k] }); } poseFoe(f, dt, time); People.put(sc, f, f.look, { dead: 1, dye: dyeOf(f), far: Game.far(sc, f), noRefl: 0 });
  },

  /* somebody has come along behind you with nothing on their feet, and stopped where you have stopped */
  feet(sc, r, S_, p, dt) {
    const q = this.l.feet; if (!q) return; if (q.wait > 0) { q.wait -= dt; return; } q.t += dt; const v = q.P.some(e => this.sees(sc, e[0], .1, e[1], -.08) && Stage.sight(S_, sc.eye[0], sc.eye[2], e[0], e[1])); if (v) { q.sn += dt; q.un = 0; } else q.un += dt; if (q.un > 2.5 && (q.sn > .7 || q.t > 30)) { R3.freeMesh(q.mesh); this.l.feet = null; return; } sc.trans.push(q.it);
  },
  lay(r) { const P = this.l.path.slice(0, -2); if (P.length < 11 || ROOMS[r].out) return false; const k = fakekit_(r), T = P.slice(-20); RoomKit.prototype.prints.call(k, T, ROOMS[r].pale ? { c: 'water', fade: .999, size: .26, step: .44, a: 1.75, y: .014 } : { c: 'wax', fade: .999, size: .26, step: .44, a: 1.3, y: .014 /* on top of whatever carpet there is */ }); if (!k.t.n || !R3.gl) return false; const mesh = R3.mesh(k.t); this.l.feet = { mesh, it: { mesh }, P: T.filter((e, i) => i % 4 === 0 || i === T.length - 1), t: 0, sn: 0, un: 0, wait: 1.5 }; return true; },

  /* one of them has your face on, until you look again */
  own(q) { const L = this.l, o = L.mine; if (o) { o.q.as = null; o.q.f = null; o.q.set = 0; } L.mine = q ? { q, sn: 0, un: 0, t: 0 } : null; if (q) { q.as = 'x_' + G.me.id; q.f = null; q.set = 0; } },
  face(sc, r, S_, dt) { const o = this.l.mine; if (!o) return; o.t += dt; const v = this.sees(sc, o.q.x, .4, o.q.z, -.02) && Stage.sight(S_, sc.eye[0], sc.eye[2], o.q.x, o.q.z); if (v) { o.sn += dt; o.un = 0; } else o.un += dt; if (o.un > 1.2 && (o.sn > .6 || o.t > 40)) this.own(null); },

  /* how much of the light at the end of your torch is your torch */
  share(b, p) { const sc = Game.lastSc; if (!sc || !sc.spots[1]) return 0; const l = b.d - .15, x = p.x + Math.sin(b.y) * Math.cos(b.v) * l, y = p.y + 1.25 + Math.sin(b.v) * l, z = p.z + Math.cos(b.y) * Math.cos(b.v) * l, s = () => Fx.lum(x, y, z, [1, 1, 1]).reduce((a, v) => a + v, 0), T = sc.spots[1], L = sc.lights, a = s(); sc.spots[1] = null; sc.lights = L.filter(q => q !== b.l); const r = s(); sc.spots[1] = T; sc.lights = L; return (a - r) / (a || 1); },
  /* something walks through the light of your torch, and there is only the shadow of it */
  shade(sc, r, S_, p, dt, time) {
    const q = this.l.shade; if (!q) return; q.t += dt; const u = q.t / q.d; if (u > 1) { this.l.shade = null; return; } const f = q.f, s = lerp(-1.9, 1.9, u) * q.s, c = Math.cos(q.y), n = Math.sin(q.y); f.x = q.x + n * q.e - c * s; f.z = q.z + c * q.e + n * s; f.yaw = q.y - q.s * PI / 2; f.y = p.y; f.sp = 3.8 / q.d; f.ph += f.sp * dt * TAU / 1.25; poseFoe(f, dt, time); People.put(sc, f, f.look, { dead: 1, far: 1, hide: 1, noRefl: 1 });
  },
  /* for as long as it takes the lamps to come back, there is somebody at the other end */
  gallery(sc, S_, p, dt, time) { const L = this.l, t = G.t - G.flags.dr_cable; if (t < 6.3 || t > 6.74) return; if (L.cab === undefined) { const d = Math.cos(Cam.yaw) < 0 ? -1 : 1, look = this.who(p); L.cab = look ? this.body(look, .1, clamp(p.z + d * 6.2, -7.1, 7.1), d > 0 ? PI : 0, S_) : null; if (L.cab) Snd.play('swell', .9); } if (L.cab) { poseFoe(L.cab, dt, time); People.put(sc, L.cab, L.cab.look, { dead: 1, dye: dyeOf(L.cab), far: 1 }); } },
  /* it rings in the next room until you get there */
  phone(r, dt) { const q = this.l.ring; if (!q) return; if (r === q.r) { this.l.ring = null; return; } q.t += dt; if (q.t > q.nx) { if (q.t > 26 || !DOORS[r].some(d => d.to === q.r)) { this.l.ring = null; return; } q.nx = q.t + 3; hearAt('ring', q.r, q.x, q.z, 1); } },

  /* may it show you something now? */
  still(r, p) { const V = G.v, S = SCN[G.scn]; return able(p) && p.st === 'free' && !p.tr && !p.stn && !p.aim && !UI.cur && !UI.bagOn && !ROOMS[r].calm && !(V.clock && V.clock.t > 0 && V.clock.t < 75) && !this.awake(r).length && !(G.npcs || []).some(n => n.room === r && n.st !== 'gone' && hyp(n.x - p.x, n.z - p.z) < 3); },
  mind(sc, r, S_, p, dt, time) {
    if (this.want) { const k = this.want; this.want = ''; this.got = VIS_[k].go(this, { sc, r, S_, p, time }) !== false; return; } /* a picture script has asked for one */
    const L = this.l; if (!this.still(r, p)) { L.q = Math.min(L.q, 2); return; } L.q += dt; L.t += dt; if (L.q < 5 || L.t < L.nx || L.fig || L.feet || L.shade || L.torch || L.dips.length) return; if (!L.nx) { L.nx = 20 + Math.random() * 25; return; }
    const c = { sc, r, S_, p, time }, K = Object.keys(VIS_).filter(k => { const v = VIS_[k]; return nerve_(p) >= v.f && G.t >= v.t && (L.n[k] || 0) < v.n && !L.last.includes(k); }); let w = K.reduce((s, k) => s + VIS_[k].w, 0) * Math.random(), k = K.find(k => (w -= VIS_[k].w) <= 0);
    if (!k || VIS_[k].go(this, c) === false) { L.nx = L.t + 1.2; return; } L.n[k] = (L.n[k] || 0) + 1; L.last.push(k); if (L.last.length > 3) L.last.shift(); L.nx = L.t + lerp(62, 26, clamp(nerve_(p) / 90, 0, 1)) * (.7 + .6 * Math.random());
  },

  /* ================= what you hear, four times a second ================= */
  sound(r, play) {
    this.begin(); const R = ROOMS[r] || {}, p = play && G.me && alive(G.me) ? G.me : null, L = this.l; let d = 0, h = 1; if (p && !R.calm) {
      /* there is something in here with you that you cannot see: that, at least, is never a trick */
      let near_ = 99; for (const f of G.foes) { if (f.st === 'dead' || f.st === 'seat' || f.sleep) continue; const same = f.room === r; if (!same && !(DOORS[r] || []).some(q => q.to === f.room)) continue; const e = same ? hyp(f.x - p.x, f.z - p.z) : 9, out = !same || !R3sc || !this.sees(R3sc, f.x, 1.2, f.z, 0); if (out) near_ = Math.min(near_, e); }
      d = .16 + .10 * (R.dark && !G.flags[R.dark] ? 1 : 0) + .18 * smooth(15, 90, nerve_(p)) + .55 * smooth(10, 2.5, near_); if (L.fig) { d += .3; h = .25; } if (L.feet || L.torch || L.shade) { d += .2; h = .35; } } this.dr = damp(this.dr, d, d > this.dr ? 1.6 : 1, .25); this.hs = damp(this.hs, h, h < this.hs ? 3 : .7, .25);
  }
};
const pick_ = a => a[Math.floor(Math.random() * a.length)];
/* f: from how much fever, t: not before this second of the night, n: how often in a night, w: how likely */
const VIS_ = {
  step: { f: 0, t: 45, n: 3, w: 3, go(D, c) { if (D.l.walk < 1) return false; D.l.arm = c.time + 20; } },
  sag: { f: 0, t: 80, n: 3, w: 2, go(D) { D.dip(2.4, .74); Snd.play('sag', 1); } },
  knock: { f: 0, t: 70, n: 2, w: 2, go(D, c) { const d = D.l.via; if (!d || NOLEAF(d.L) || hyp(d.x - c.p.x, d.z - c.p.z) < 2.6 || D.sees(c.sc, d.x, 1.2, d.z, 0)) return false; for (let i = 0; i < 3; i++) D.later(.05 + i * .42, () => hearAt('knockd', c.r, d.x, d.z, .9 - i * .12)); } },
  latch: { f: 0, t: 100, n: 2, w: 2, go(D, c) { const d = DOORS[c.r].find(d => !NOLEAF(d.L) && !Pass.lifts(d.L) && !(G.doors[d.L.id] || 0).br /* only look: doorSt would make one */ && hyp(d.x - c.p.x, d.z - c.p.z) > 2.2 && hyp(d.x - c.p.x, d.z - c.p.z) < 9); if (!d) return false; for (let i = 0; i < 4; i++) D.later(.1 + i * .27 + (i > 1 ? .5 : 0), () => { D.rattle = d.L.id; hearAt(i % 2 ? 'latch' : 'locked', c.r, d.x, d.z, .7); D.later(.17, () => { D.rattle = 0; }); }); } },
  phone: { f: 0, t: 110, n: 1, w: 2, go(D, c) { const d = DOORS[c.r].find(d => PHONES_[d.to] && !ROOMS[d.to].calm); if (!d) return false; const q = PHONES_[d.to]; D.l.ring = { r: d.to, x: q[0], z: q[1], t: 0, nx: 0 }; } },
  shade: { f: 6, t: 130, n: 2, w: 2, go(D, c) { const b = Game.beam, p = c.p; if (!p.lamp || !b || !(b.d > 2.7 && b.d < 7.5) || D.share(b, p) < .45) return false; const look = D.who(p); if (!look) return false; const y = Cam.yaw, e = Math.min(1.5, b.d * .42); D.l.shade = { t: 0, d: 1.5, s: Math.random() < .5 ? 1 : -1, y, e, x: p.x, z: p.z, f: D.body(look, p.x, p.z, y, c.S_, { lean: 0, st: 'cross' }) }; Snd.play('wet', .5, 0, 0); D.later(.5, () => Snd.play('wet', .45)); D.later(1.0, () => Snd.play('wet', .4)); } },
  figure: { f: 10, t: 150, n: 3, w: 4, go(D, c) { return D.stand(c.sc, c.r, c.S_, c.p, Math.min(4.6, Math.max(c.S_.W, c.S_.D) * .45), 13); } },
  torch: { f: 12, t: 140, n: 2, w: 2, go(D, c) { if (!c.p.lamp) return false; D.l.torch = { t: 0, d: 2.3 }; Snd.play('tick', .8); D.later(.95, () => Snd.play('breath', .8, 0, Math.random() < .5 ? .7 : -.7)); D.later(1.75, () => Snd.play('tick', .7)); } },
  feet: { f: 14, t: 170, n: 2, w: 3, go(D, c) { if (!D.lay(c.r)) return false; for (let i = 0; i < 4; i++) D.later(.15 + i * .36, () => Snd.play('wet', .5 + i * .14, 0, .12)); } },
  breath: { f: 28, t: 120, n: 2, w: 2, go(D) { const s = Math.random() < .5 ? .85 : -.85; Snd.play('breath', .7, 0, s); D.later(2.1, () => Snd.play('breath', 1, 0, s)); } },
  face: { f: 34, t: 200, n: 1, w: 3, go(D, c) { const q = (ROOMS[c.r].dead || []).find((q, i) => q.f && !G.flags['up_' + c.r + '_' + i] && !(q.off && G.flags[q.off]) && !(q.on && !G.flags[q.on]) && hyp(q.x - c.p.x, q.z - c.p.z) > 1.8 && !D.sees(c.sc, q.x, .4, q.z, .2)); if (!q || !People.on('x_' + c.p.id)) return false; D.own(q); } },
  follow: { f: 40, t: 240, n: 1, w: 3, go(D, c) { return D.stand(c.sc, c.r, c.S_, c.p, 5, 13, 2); } },
  whisper: { f: 46, t: 160, n: 3, w: 3, go(D, c) { const L = G.party.filter(a => a !== c.p && a.st === 'gone'), n = L.length && Math.random() < .6 ? pick_(L) : c.p; UI.hear({ c: { short: n.c.short }, far: 1 }, pick_(WHISPER_), 1.8); Snd.play('whisp', 1, 0, Math.random() < .5 ? .8 : -.8); } }
};
Late.lampout = (r, x, z) => { G.flags['dr_lamp_' + r] = 1; sfx('trip', { room: r, x, z }, .5); };
Fx.flick = (room, d) => { Dread.fk[room] = { t: G.time, d }; };
