/* ---------- the four who come after you ----------
   Apex-01, the Enforcer, Dr. Thorne and Nemesis-X go by the same rules. What is different about them is in the table: how fast
   they come, how far they see, what they do with their arms, and whether a door means anything to them.
   keep: it cannot be finished yet. Put down, it lies there for a while and leaves something behind; then it gets up.            */
Object.assign(FOE, {
  apex: { hp: 1200, one: .60, two: .82, r: .50, reach: 1.95, dmg: 30, fv: 0, n: 'Apex-01', boss: 1, sc: 1.36 },
  enforcer: { hp: 1050, one: .60, two: .82, r: .46, reach: 1.70, dmg: 27, fv: 0, n: 'the Enforcer', boss: 1, sc: 1.36 },
  thorne: { hp: 900, one: .62, two: .82, r: .42, reach: 1.70, dmg: 24, fv: 0, n: 'Dr. Thorne', boss: 1, sc: 1.34 },
  nemesis: { hp: 1250, one: .60, two: .82, r: .48, reach: 1.80, dmg: 30, fv: 0, n: 'Nemesis-X', boss: 1, sc: 1.40 }
});
Object.assign(TORN, {
  apex: { v: 1.82, wind: .70, reach: 2.05, r: 2.0, arc: 1.30, cool: [1.1, 1.9], leap: .9, slam: .22, size: 1.05 },
  enforcer: { v: 1.92, wind: .63, reach: 1.95, r: 1.85, arc: 1.25, cool: [1.1, 1.9], leap: .9, slam: .10, size: 1.05 },
  thorne: { v: 1.76, wind: .68, reach: 2.00, r: 1.90, arc: 1.25, cool: [1.1, 1.9], leap: .7, slam: .12, size: 1.06 },
  nemesis: { v: 2.05, wind: .58, reach: 2.05, r: 2.0, arc: 1.30, cool: [.9, 1.6], leap: 1.25, slam: .15, size: 1.04 }
});
Object.assign(TORN_SAY, {
  apex: ['The stitches go, one after another, from the throat down. There was a good deal of it folded up in there.', 'Above you something tears, slowly, like a sail.'],
  enforcer: ['The coat splits up the back. It was not for the rain. It was to hold it in.', 'Somewhere something tears, slowly, the way a sail does.'],
  thorne: ['His chest opens like a cupboard. The heart in it is as big as a loaf.', 'Somewhere a man screams, and then something else goes on with it.'],
  nemesis: ['The plates drop off it on to the floor. It does not look down at them. It looks at you.', 'Steel plates, falling on a hard floor. Then nothing. Then feet.']
});
/* v walk, run when it is far off, see half its field of view, know how long it keeps after you once it has lost sight of you, lim how much it takes to stagger it */
const HUNT = {
  apex: { v: 1.48, run: 1.9, see: .85, far: 12, know: 4, lim: 165, slam: .30, charge: .55, rag: 1, rest: 'It stops. One hand goes round to its own back, and feels along the tubes.' },
  enforcer: { v: 1.50, run: 1.5, see: .72, far: 13, know: 5, lim: 175, opens: 1, slam: .15, rag: 2, rest: 'It stops with its head on one side, as if somebody were telling it something.' },
  thorne: { v: 1.34, run: 1.6, see: .80, far: 11, know: 4, lim: 150, thrust: .9, rag: 1, rest: 'He stops, and says something. It might be a name.' },
  nemesis: { v: 1.62, run: 2.5, see: .90, far: 15, know: 6, lim: 195, opens: 1, slam: .12, hook: .38, rag: 2, rest: 'It stops. The handset on its chest hisses, and it listens.' }
};
/* how it strikes. 1 and 3 one arm from either side, 0 both fists, 4 straight at you, 5 the line, 6 a long thrust */
const WIND_H = [.95, .74, 0, .74, 1.05, .98, .72], TURN_H = [2.2, 2.6, 0, 2.6, 2.5, 3.0, 3.0];
const hunter = f => HUNT[f.ty] && !['dead', 'away'].includes(f.st);
const Hunt = {
  begin(f, T, d, dt, S_) {
    if (f.cool > 0 || T.st === 'down') return 0; const H = HUNT[f.ty], D = FOE[f.ty], off = Math.abs(angDiff(f.yaw, Math.atan2(T.x - f.x, T.z - f.z))), far = (p, a, b, w) => p && d > a && d < b && off < w && rnd() < dt * p && Stage.sight(S_, f.x, f.z, T.x, T.z); let m = -1;
    if (d < D.reach && Stage.sight(S_, f.x, f.z, T.x, T.z)) m = H.slam && rnd() < H.slam ? 0 : f.side = f.side === 1 ? 3 : 1; else if (far(H.thrust, 1.7, 3.1, .5)) m = 6; else if (far(H.charge, 3.4, 9, .3)) m = 4; else if (far(H.hook, 2.9, 9.5, .35)) m = 5;
    if (m < 0) return 0; f.atk = m; f.st = 'wind'; f.t = 0; f.did = 0; sfx(m === 4 ? 'roar' : 'rasp', f, m === 4 ? .9 : 1); if (m === 5) sfx('shutter', f, .3); return 1;
  },
  hurt(f, a, k, o) { f.did |= 1 << a.i; if (a.by) { const w = a.by; release(w); w.st = 'stagger'; w.t = 0; w.dur = .8; a.ifr = 0; } hurtPerson(a, FOE[f.ty].dmg * k, 0, f, o); },
  act(f, dt, T) {
    if (f.st !== 'wind' && f.st !== 'strike') return -1; const m = f.atk, S_ = Stage.get(f.room), D = FOE[f.ty], X = Math.sin(f.yaw), Z = Math.cos(f.yaw), can = a => !(f.did >> a.i & 1) && a.room === f.room && able(a) && a.st !== 'hide' && !Stage.apart(a, f) && dist2(a, f) < 12 && Stage.sight(S_, f.x, f.z, a.x, a.z), ang = a => Math.abs(angDiff(f.yaw, Math.atan2(a.x - f.x, a.z - f.z)));
    if (f.st === 'wind') { const w = WIND_H[m] * (DF().more > 2 ? .88 : 1); if (T && f.t < w - .15) f.yaw = turnTo(f.yaw, Math.atan2(T.x - f.x, T.z - f.z), TURN_H[m] * dt); if (f.t > w) { f.st = 'strike'; f.t = 0; f.did = 0; f.len = 0; sfx(m === 5 ? 'coach' : 'swing', f, m === 5 ? .6 : 1.7); if (m === 5) this.line(f, S_, can, ang); } return 0; }
    const end = (t, a, b) => { if (f.t > t) { f.st = 'chase'; f.t = 0; f.cool = rr(a, b) - DF().more * .2; } };
    if (m === 1 || m === 3) { if (f.t > .1 && f.t < .42) for (const a of G.party) if (can(a) && dist2(a, f) < D.reach + .2 && ang(a) < 1.15) this.hurt(f, a, 1, { bleed: .2 }); end(1.12, 1.3, 2.2); return f.t < .32 ? 2.4 : 0; }
    if (m === 0) { if (f.t > .2 && !f.did) { f.did = 255; const x = f.x + X * 1.55, z = f.z + Z * 1.55; sfx('slam', f); Fx.go('quake', f.room, 1); Fx.go('bits', f.room, x, f.y + .1, z, [.3, .28, .25], 16); for (const a of G.party) if (a.room === f.room && able(a) && hyp(a.x - x, a.z - z) < 1.35 && Stage.sight(S_, f.x, f.z, a.x, a.z)) this.hurt(f, a, 1.1, {}); Script.on('slam', f, { room: f.room, x, z }); } end(1.35, 1.5, 2.4); return 0; }
    if (m === 6) { if (f.t > .07 && f.t < .30) for (const a of G.party) if (can(a) && dist2(a, f) < 3.05 && ang(a) < .34) this.hurt(f, a, 1, { bleed: .5 }); end(1.05, 1.4, 2.3); return f.t < .2 ? 1.8 : 0; }
    if (m === 4) { /* straight on. Whatever is in the way is in the way: a wall, a post, a tank full of something */
      for (const a of G.party) if (can(a) && hyp(a.x - f.x - X * .4, a.z - f.z - Z * .4) < .98) this.hurt(f, a, 1.1, { bleed: .2 });
      if (f.t > .18 && Stage.blocked(S_, f.x + X * (D.r + .24), f.z + Z * (D.r + .24), .12)) { const q = { room: f.room, x: f.x + X * .8, z: f.z + Z * .8 }; sfx('slam', f, 1.3); Fx.go('quake', f.room, 1.1); Fx.go('bits', f.room, f.x + X * .6, f.y + 1.2, f.z + Z * .6, [.3, .28, .25], 22); f.st = 'stagger'; f.t = 0; f.dur = 3; f.cool = 1; Script.on('ram', f, q); return 0; }
      end(1.5, 1.6, 2.6); return 6.4 * smooth(0, .22, f.t) * (1 - smooth(1.2, 1.5, f.t)); }
    /* the line has missed, and has to be wound in again */ f.len = Math.max(0, (f.hl || 9) * (1 - smooth(.25, 1.15, f.t))); end(1.25, 2.2, 3.4); return 0;
  },
  /* who the line finds: the first one near enough to it, if there is nothing solid before them */
  line(f, S_, can, ang) {
    const X = Math.sin(f.yaw), Z = Math.cos(f.yaw); f.hl = Stage.ray(S_, f.x, f.y + 1.35, f.z, X, -.02, Z, 10); let b = null; for (const a of G.party) { const d = dist2(a, f); if (can(a) && a.ifr <= 0 && d < f.hl + .3 && ang(a) < .10 + .26 / Math.max(.6, d) && (!b || d < dist2(b, f))) b = a; }
    const e = b ? dist2(b, f) : f.hl; sfx('clank', { room: f.room, x: f.x + X * e, z: f.z + Z * e }, 1.2); if (!b) return Fx.go('bits', f.room, f.x + X * (e - .1), f.y + 1.2, f.z + Z * (e - .1), [1.6, 1.1, .5], 8);
    if (b.by) release(b.by); f.grab = b; Act.set(b, 'held', { by: f, free: 0 }); f.st = 'haul'; f.t = 0; sfx('grab', f); hurtPerson(b, 5, 0, null, { force: 1, quiet: 1, bleed: .3 }); if (b.ctl === 'ai') Talk.say(b, 'held', 1); else Talk.any('playerHeld', b);
  },
  haul(f, dt) {
    const a = f.grab; if (!a || a.st !== 'held') { f.grab = null; f.st = 'stagger'; f.t = 0; f.dur = 1.1; return; } const d = dist2(a, f), w = Math.atan2(a.x - f.x, a.z - f.z); f.yaw = turnTo(f.yaw, w, 7 * dt); f.len = d; a.yaw = turnTo(a.yaw, w + PI, 6 * dt);
    if (d > 1.15) { const v = (2.6 + 1.1 * Math.max(0, Math.sin(f.t * 5))) * dt; a.x -= Math.sin(w) * v; a.z -= Math.cos(w) * v; Stage.resolve(Stage.get(a.room), a, .26, Script.blocks(a.room)); if (f.t > 6) { release(f); f.st = 'stagger'; f.t = 0; f.dur = 1; } return; }
    release(f); a.ifr = 0; this.hurt(f, a, 1.15, { force: 1, bleed: .4 }); a.kx = Math.sin(w) * 5; a.kz = Math.cos(w) * 5; sfx('slam', f, .8); f.st = 'chase'; f.t = 0; f.cool = rr(2, 3);
  },
  step(f, dt) {
    const S_ = Stage.get(f.room), ox = f.x, oz = f.z, H = HUNT[f.ty], D = FOE[f.ty], C = f.torn ? TORN[f.ty] : 0, V = SCN[G.scn], al = G.party.length < 2 && DF().set < 2; let mv = 0;
    if (f.st === 'down') { if (f.t > f.dur) { f.st = 'rise'; f.t = 0; f.hp = f.mhp * (f.back || .6); sfx('roar', f); Script.on('bossUp', f); } return; }
    if (f.st === 'rise') { if (f.t > 2.4) { f.st = 'chase'; f.t = 0; f.cool = .8; f.known = 3; } return; }
    /* somebody he knows. He stands and looks, until somebody hurts him */ if (f.stay > 0) { f.stay -= dt; if (f.hurtT > 0) f.stay = 0; else { if (f.st !== 'chase') { f.st = 'chase'; f.t = 0; } f.swp = .12 * Math.sin(G.t * .7); f.yaw = turnTo(f.yaw, f.stY || f.yaw, 2.4 * dt); f.cool = Math.max(f.cool, .9); return moveFoe(f, 0, dt, S_, ox, oz, 2); } }
    Boss.seek(f, dt); const T = f.tg && f.tg.room === f.room && alive(f.tg) ? f.tg : null, d = T ? dist2(f, T) : 99, sees = T && !(f.lull > 0) && Math.abs(angDiff(f.yaw + (f.swp || 0), Math.atan2(T.x - f.x, T.z - f.z))) < H.see && d < H.far && Stage.sight(S_, f.x, f.z, T.x, T.z);
    if (sees) f.known = H.know; f.known = Math.max(0, (f.known || 0) - dt); if (T && d < 2.4) f.known = Math.max(f.known, 2);
    /* it loses interest. Nobody has worked out why: there are four pages about it in the file. On the hardest setting it does not */
    if (T && f.st === 'chase' && f.known > 0 && !(f.lull > 0) && !f.mad_) { f.pat = (f.pat || 0) + dt; /* it gives up sooner on somebody who is only running for somebody else */ const co = T.ctl === 'ai' && !G.party.some(p => p.ctl !== 'ai' && alive(p) && p.room === f.room); if (f.pat > (co ? 20 : [20, 27, 42, 58][DF().set] * (al ? .66 : 1)) && d > 3 && !f.hurtT) { f.pat = 0; f.known = 0; f.lull = co ? 12 : [14, 10, 6.5, 5][DF().set] * (al ? 1.35 : 1); for (const p of G.party) if (alive(p) && p.ctl !== 'ai' && p.room === f.room && !(p.sawW > G.t)) { p.sawW = G.t + 90; tell(p, C ? 'It stops. It has both hands at its own chest, and it is listening to what is in there.' : H.rest, 3.5); } } }
    if (f.lull > 0) { f.lull -= dt; f.swp = Math.sin(G.t * 1.1) * .8; if (d > 2.4 && !f.hurtT) return moveFoe(f, 0, dt, S_, ox, oz, 2); f.lull = 0; }
    if (f.st === 'stagger') { if (f.t > f.dur) { f.st = 'chase'; f.t = 0; } } else if (f.st === 'haul') this.haul(f, dt); else if (f.st === 'bang') { if (f.t > .5) { f.st = 'chase'; f.t = 0; } }
    else if (C && Boss.claw(f, dt, T, d, S_)) { } else if (!C && f.st !== 'chase' && (mv = this.act(f, dt, T)) >= 0) { }
    else { mv = 0; f.swp = f.known > 0 ? damp(f.swp || 0, 0, 5, dt) : Math.sin(G.t * .9 + f.id) * .75;
      if (T && f.known > 0) { f.trail = null; const g = goTo(f, T.x, T.z, dt); if (C ? Boss.begin(f, T, d, dt, S_) : this.begin(f, T, d, dt, S_)) { } else if (d > 1.1) { const u = C ? C.v : lerp(H.v, H.run, smooth(3.5, 6, d)); mv = u * (al ? .9 : 1) * (G.diff === 'grim' ? 1.15 : 1); f.yaw = turnTo(f.yaw, Math.atan2(g.x, g.z), 2.7 * dt); } else if (T.st === 'down' && f.cool <= 0) nibble(f, T, 0, 1.7); }
      else if (f.trail && f.trail.room === f.room) { const e = f.trail, g = goTo(f, e.x, e.z, dt); if (g.d > .85) { mv = H.v * .95; f.yaw = turnTo(f.yaw, Math.atan2(g.x, g.z), 2.7 * dt); f.dw = H.opens ? 1 : 1.2; } else atDoor(f, dt, e.id); }
      else { f.roam = (f.roam || 0) - dt; if (f.roam <= 0 && !T) { f.roam = rr(8, 14) * [1.7, 1.2, 1, .8][DF().set]; const h = huntRoom(f), L = h && LINKS.find(l => l.id === h.id), no_ = V.noBoss || []; if (h && !no_.includes(doorOf(f.room, L).to)) f.trail = h; } mv = wander(f, dt) ? .9 : 0; } }
    if (mv && Math.floor(f.ph / PI) !== Math.floor((f.ph + f.sp * dt * TAU / 2) / PI)) { sfx('boot', f, 1); if (here(f) && G.me && dist2(f, G.me) < 6) Fx.go('quake', f.room, .10); } moveFoe(f, mv, dt, S_, ox, oz, 2);
  },
  /* what they are for. Somebody who can hardly stand up, and has one of these in the air in front of them, has made a mistake. Gentle is gentle */
  head(f, a) {
    if (!DF().set || a.npc || a.hp > a.mhp * (DF().set > 1 ? .34 : .26) || a.st === 'down') return 0; if (a.ctl === 'ai') return 0; if (a.by) release(a.by); sfx('crack', a, 1.4); sfx('swing', f, 1.6); Fx.go('spray', a.room, a.x, a.y + 1.5, a.z, Math.sin(f.yaw), Math.cos(f.yaw), 18, 1); a.hp = 0; a.sc.downs++; a.cut = 1; G.black = a === G.me ? 1 : G.black; lose_(a); return 1;
  },
  /* a shot carries. It may be two rooms away, and then it is not */
  noise(a, r) { for (const f of G.foes) if (hunter(f) && f.st === 'chase') { if (f.room === a.room) f.known = Math.max(f.known || 0, r > 8 ? 4 : 1.5); else if (r > 8) f.roam = Math.min(f.roam || 0, rr(.5, 2)); } }
};
for (const k in HUNT) Boss[k] = (f, dt) => Hunt.step(f, dt);
