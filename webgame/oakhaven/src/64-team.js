/* ---------- working together: places to stand, things to call out, people to carry ---------- */
/* what one night leaves behind for the next */
const Story = { get: () => Store.get('story', {}), set(o) { Store.set('story', Object.assign(this.get(), o)); } };
/* a breather: nothing new is sent in for a while */
const quiet = s => { G.v.quiet = Math.max(G.v.quiet || 0, s); };
const val_ = (v, a) => typeof v === 'function' ? v(G.flags, G.v, a) : v;
const low1 = k => k === 'belt' ? 'belt' : k === 'doorbar' ? 'iron bar' : ITEMS[k].n.toLowerCase();
/* anybody can take their belt off. It is not a crowbar, and it will not hold like one */
const beltFor = P => P.slip ? clamp(P.slip * .38, 7, 22) : 16, jamMesh = w => w.k === 'belt' ? Dyn.belt() : itemMesh(w.k), JAM = (p, L) => L.find(k => Bag.find(p, k) >= 0) || 'belt';
/* what partners say about posts, in the order: taking one, letting go of it, finding something, going to look */
const _post = {
  ines: 'I’ve got it. Go.|I have to let go!|There’s something here. Come and look.|I’ll go and see what lights up. Listen for me.', dov: 'Mine. I have arms for this.|I can’t hold it! Letting go!|Hey. Somebody wants this, I think.|I’ll walk. I’ve a loud voice. You’ll hear.', ada: 'I have it. Do what you need to do.|I’m letting go, mind yourselves!|I’ve found something. Over here.|I’ll go and look. Give me a minute to get there.', cal: 'Right, I’m on it. Clock’s running.|That’s me off it! Sorry!|Lost property. Come and see.|I’ll go round and shout. You do the switches.',
  priya: 'I’ve got this end.|Losing it, losing it!|Ooh. Found something.|I’ll spot. One at a time, please.', tom: 'I hold this. You go.|I must let go!|Here. This is a useful thing.|I go and look. You pull, I shout.', june: 'Got it, got it. Go go go!|Nope, can’t, letting go!|Er, is this the thing? I think this is the thing.|I’ll run up! I’m fast! Count to twenty!', walt: 'I’ll mind this post.|I’m obliged to let go!|I have found an item. For the record.|I shall go and observe, and report.'
};
const PSAY = {}; for (const k in _post) PSAY[k] = _post[k].split('|');

const Post = {
  all: () => SCN[G.scn] && SCN[G.scn].posts || {},
  def(id) { return id ? this.all()[id] || null : null; },
  who(id) { return G.party.find(a => a.st === 'man' && a.stn === id) || G.npcs.find(n => n.st === 'man' && n.stn === id) || null; },
  wedged: id => G.v.wedge && G.v.wedge[id] || null,
  held(id) { return !!this.wedged(id) || !!this.who(id); },
  /* is this door being kept shut by somebody at a post, or by what they left in the handles? */
  bars(id) { const A = this.all(); for (const k in A) if (A[k].bar === id && this.held(k)) return this.wedged(k) ? 'wedge' : 'who'; return ''; },
  live(id) { const P = this.def(id); return !!P && (!P.ok || !!P.ok(G.flags, G.v)); },
  take(a, id) {
    const P = this.def(id); if (!P || !this.live(id) || (!P.many && this.who(id)) || !able(a)) return false; if (a.lean) Lean.drop(a);
    Act.set(a, 'man', { stn: id, pose: P.pose || 'use', mx_: P.free ? a.x : P.x, mz_: P.free ? a.z : P.z, readT: .9 }); if (P.yaw !== undefined) a.yaw = P.yaw; if (P.snd !== 0) sfx(P.snd || 'pick', a, .8); if (P.on) P.on(a); return true;
  },
  leave(a) { if (a.st === 'man') { a.st = 'free'; a.t = 0; } if (a.stn) this.gone(a); },
  gone(a) { const P = this.def(a.stn); a.stn = 0; if (P && P.off) P.off(a); },
  /* somebody is at it */
  step(a, I, dt) {
    const P = this.def(a.stn); if (!P || !this.live(a.stn)) return this.leave(a); if (a.t > .3 && hyp(I.mx, I.mz) > .45) return this.leave(a);
    a.x = damp(a.x, a.mx_, 14, dt); a.z = damp(a.z, a.mz_, 14, dt); if (P.yaw !== undefined) a.yaw = turnTo(a.yaw, P.yaw, 8 * dt); if (P.step) P.step(a, dt); if (a.st !== 'man') return;
    if (P.read && (a.readT -= dt) <= 0) { const s = P.read(G.flags, G.v, a); a.readT = s ? P.every || 3.4 : .3; if (s) say(a, s, 1.1); } if (a.ctl === 'ai') this.ai(a, P, dt);
  },
  ai(a, P, dt) {
    const f = nearestFoe(a, P.brave || 1.7, f => !['down', 'seat', 'slump'].includes(f.st) && !f.sleep && !bowed(f)); if (f) { say(a, PSAY[a.id][1], 1); return this.leave(a); }
    if (G.foes.some(f => f.room === a.room && FOE[f.ty].boss && f.ty !== 'mother' && f.tg === a && !['down', 'dead', 'away'].includes(f.st) && dist2(f, a) < 3.3)) { say(a, PSAY[a.id][1], 1); return this.leave(a); }
    /* somebody is down and nobody else is going to them */
    const dn = a.t > 1 && G.party.find(b => b !== a && b.st === 'down' && b.t > 1.2 && routeLen(a.room, b.room) < (G.party.some(c => c !== a && able(c)) ? 4 : 7)); if (dn && !G.party.some(b => b !== a && b !== dn && able(b) && b.st !== 'man' && b.hp > b.mhp * .2 && routeLen(b.room, dn.room) < 3)) { const w = P.thru ? P.thru(dn) : 0; if (w === 1) return; if (w) { a.fetch = dn.i; return this.wedge(a, a.stn, JAM(a, P.wedge)); } say(a, PSAY[a.id][1], 1); a.fetch = dn.i; return this.leave(a); }
    if (!a.duty && P.want && !P.want(G.flags, G.v, a)) return this.leave(a); if (P.ai) P.ai(a, dt);
  },
  /* what is on offer here */
  offer(p, add) {
    const all = this.all(); for (const id in all) { const P = all[id]; if (P.room !== p.room || P.free || !this.live(id) || (P.see && !P.see(p))) continue; const w = this.wedged(id); if (w) add(P.x, P.z, P.r || 1.05, `Take the ${low1(w.k)} back`, q => this.unwedge(q, id)); else if (P.many || !this.who(id)) add(P.x, P.z, P.r || 1.05, val_(P.label, p), q => this.take(q, id)); }
  },
  prompt(p) {
    const P = this.def(p.stn); if (!P || P.panel) return null; const l = P.act && val_(P.actl, p); if (l) return { label: P.many ? l : `${l}. Move to let go`, fn: q => P.act(q) }; const w = P.wedge && JAM(p, P.wedge);
    if (w) return { label: `${val_(P.hold, p) || 'Holding'}. Use: ${w === 'belt' ? 'tie it off with your belt' : `wedge it with the ${low1(w)}`}`, fn: q => this.wedge(q, q.stn, w) }; return { label: `${val_(P.hold, p) || 'Holding'}. Move to let go`, info: 1 };
  },
  /* something of yours in place of a pair of hands */
  wedge(a, id, k) { const P = this.def(id), belt = k === 'belt', i = belt ? 0 : Bag.find(a, k); if (!P || i < 0) return; const it = belt ? { n: 1 } : a.inv[i]; if (!belt) Bag.take(a, i); (G.v.wedge = G.v.wedge || {})[id] = { k, n: it.n, t: belt ? beltFor(P) : P.slip || 0 }; this.leave(a); sfx(belt ? 'shove' : 'clank', a, 1.3); tell(a, belt ? 'It is only a belt. You have seconds, not minutes.' : P.slip ? `The ${low1(k)} takes the strain. It will not take it for ever.` : `The ${low1(k)} holds it.`, 3.5); if (P.onWedge) P.onWedge(a, k); },
  unwedge(a, id) { const w = this.wedged(id); if (!w) return; if (w.k !== 'belt' && !Bag.add(a, w.k, w.n)) return tell(a, 'Your bag is full.'); delete G.v.wedge[id]; sfx('clank', a); },
  /* partners: go and stand there */
  go(a, id) {
    const P = this.def(id); if (!P || !this.live(id) || this.held(id) || G.foes.some(f => f.room === P.room && FOE[f.ty].boss && f.ty !== 'mother' && !['down', 'dead', 'away'].includes(f.st) && hyp(f.x - P.x, f.z - P.z) < 4.6) || G.party.some(b => b !== a && b.ctl === 'ai' && b.goP === id && b.goT > G.t - .5 && able(b))) return null; a.goP = id; a.goT = G.t; return { room: P.room, x: P.x, z: P.z, r: .4, yaw: P.yaw, act: q => { if (this.take(q, id)) say(q, PSAY[q.id][0], 1); } };
  },
  duty(a) { if (!a.duty) return null; if (!this.live(a.duty)) { a.duty = 0; if (a.order === 'wait') a.order = 'follow'; return null; } return this.go(a, a.duty); },
  /* "wait here" beside a post is an order to take it. "Over here" is an order to leave it */
  shout(p, k, near_) {
    if (k === 'come') for (const a of near_) { a.duty = 0; if (a.st === 'man') this.leave(a); } if (k !== 'wait') return false;
    const all = this.all(), L = Object.keys(all).filter(id => { const P = all[id]; return P.room === p.room && !P.free && (!P.panel || P.order) && this.live(id) && !this.wedged(id) && (!this.who(id) || this.who(id) === p) && hyp(P.x - p.x, P.z - p.z) < 3; }).sort((x, y) => hyp(all[x].x - p.x, all[x].z - p.z) - hyp(all[y].x - p.x, all[y].z - p.z)); if (!L.length) return false;
    const a = near_.filter(a => a.room === p.room && !a.duty).sort((x, y) => dist2(x, p) - dist2(y, p))[0]; if (!a) return false; a.duty = L[0]; a.order = 'wait'; return true;
  },
  tick(dt) {
    const V = G.v; for (const a of G.party) if (a.stn && a.st !== 'man') this.gone(a); if (V.quiet > 0) V.quiet -= dt; for (const n of G.npcs) Npc.step(n, dt); Lean.tick();
    for (const id in V.wedge || {}) { const w = V.wedge[id], P = this.def(id), at = P && { room: P.room, x: P.x, z: P.z }, out = () => { delete V.wedge[id]; if (P && w.k !== 'belt' && w.k !== 'doorbar') drop(P.room, P.x, P.z, w.k, w.n); }; if (!P || !this.live(id)) { out(); continue; } if (!w.t) continue; const o = w.t; w.t -= dt; const c_ = w.k === 'belt' ? 5 : 12; if (o > c_ && w.t <= c_) { sfx('clank', at, 1.4); tellAll(`${P.name || 'Something'}: the ${low1(w.k)} is starting to give.`, 4); } if (w.t <= 0) { out(); sfx('snap', at, 1.6); sfx('clank', at, 1.6); tellAll(`${P.name || 'Something'}: the ${low1(w.k)} has sprung out.`, 4); if (P.sprung) P.sprung(); } }
    /* partners call out what they find, and leave it for somebody with room */
    if ((this.ft = (this.ft || 0) - dt) > 0) return; this.ft = .8; for (const a of G.party) if (a.ctl === 'ai' && a.st === 'free') { const i = G.items.find(i => i.room === a.room && !i.hide && !i.told && ITEMS[i.k].type === 'key' && dist2(a, i) < 5 && Stage.sight(Stage.get(a.room), a.x, a.z, i.x, i.z)); if (!i) continue; i.told = 1; if (humans().some(h => h.room === a.room)) continue; say(a, PSAY[a.id][2], 1.4); after(1.6, 'tellAll', `${a.c.short} has found something. ${ROOMS[a.room].name}: ${low1(i.k)}.`, 5); }
  }
};

/* ---------- the ones who are not in your party ---------- */
const Npc = {
  send(n, room, x, z, yaw, then) { n.to = [room, x, z, yaw, then || 0]; n.stn = 0; n.st = 'free'; n.t = 0; },
  step(n, dt) {
    if (n.tr) { if (!['free', 'cross'].includes(n.st)) Pass.end(n, 1); else { const mv = Pass.step(n, dt, (n.pace || 1.15) * 1.3, 1); n.sp = damp(n.sp, mv, 10, dt); n.ph += n.sp * dt * TAU / 1.42; n.y = n.tr && n.tr.y !== undefined ? n.tr.y : Stage.ht(Stage.get(n.room), n.x, n.z); if (!n.tr) n.path = null; return; } }
    if (!n.to || n.st === 'gone' || n.st === 'lean') return; const [room, x, z, yaw, then] = n.to; let tx = x, tz = z, d = null; if (n.room !== room) { d = routeTo(n.room, room, isOpen); if (!d) return; tx = d.ix; tz = d.iz; } const ox = n.x, oz = n.z, S_ = Stage.get(n.room), g = goTo(n, tx, tz, dt), v = n.pace || 1.15;
    if (g.d < .34) { if (d) { n.sp = damp(n.sp, 0, 8, dt); if (!Pass.foe(d.L)) Pass.begin(n, d); return; } n.to = null; n.sp = 0; n.x = x; n.z = z; n.yaw = yaw; if (then && Late[then]) Late[then](n.id); return; }
    n.yaw = turnTo(n.yaw, Math.atan2(g.x, g.z), 6 * dt); n.x += Math.sin(n.yaw) * v * dt; n.z += Math.cos(n.yaw) * v * dt; n.sp = damp(n.sp, v, 8, dt); n.ph += n.sp * dt * TAU / 1.42; Stage.resolve(S_, n, .26, Script.blocks(n.room)); if (hyp(n.x - ox, n.z - oz) < v * dt * .2) { n.jam = (n.jam || 0) + dt; if (n.jam > 2.5) { n.jam = 0; n.x = tx; n.z = tz; } } else n.jam = 0; n.y = S_.R.ht ? damp(n.y, Stage.ht(S_, n.x, n.z), 18, dt) : 0;
  }
};

/* ---------- somebody's arm across your shoulders. You cannot fight like that ---------- */
const Lean = {
  of: a => a.lean ? G.npcs.find(n => n.id === a.lean && n.st === 'lean') || null : null,
  take(a, n) { if (!able(a) || !n || n.st === 'gone' || n.st === 'lean') return; if (a.stn) Post.leave(a); a.lean = n.id; n.st = 'lean'; n.t = 0; n.to = null; n.stn = 0; sfx('shove', a, .5); tell(a, `${n.c.short} is leaning on you. You cannot fight or run like this. The others will have to.`, 4.5); },
  drop(a) { const n = this.of(a); a.lean = 0; if (!n) return; n.st = n.rest || 'slumped'; n.t = 0; n.sp = 0; const S_ = Stage.get(n.room); if (Stage.blocked(S_, n.x, n.z, .28)) { n.x = a.x; n.z = a.z; } n.y = Stage.ht(S_, n.x, n.z); sfx('shove', a, .4); },
  tick() { for (const a of G.party) if (a.lean) { const n = this.of(a); if (!n) { a.lean = 0; continue; } if (!['free', 'cross', 'work'].includes(a.st)) { this.drop(a); continue; } n.room = a.room; n.yaw = a.yaw; n.x = a.x + Math.cos(a.yaw) * .40; n.z = a.z - Math.sin(a.yaw) * .40; n.y = a.y; n.sp = a.sp; n.ph = a.ph + 2.9; } }
};

/* ---------- a few seconds of somebody else's eyes, in the middle of it all ---------- */
const Scene = {
  shots(id) { const s = (SCN[G.scn].scenes || {})[id]; return typeof s === 'function' ? s(G.flags, G.v) : s; },
  play(id, then) { const L = this.shots(id), done = () => { G.black = 1; In.flush(); if (then) then(); }; if (!L || Game.auto) return then && then(); UI.bag(false); UI.call(false); if (Net.role === 'host') { Net.show(1); Net.all(['scene', id]); } Intro.play(L, () => { Net.all(['cut']); done(); }); }
};
const openSheet = (p, t, b) => p === G.me ? UI.note(t, b) : p.ctl === 'net' && Net.ev('w', p.i, t, b);
/* a light of his, burning where nobody is looking after it */
function setCandle(room, x, z, y, t) { G.v.cand = { room, x, z, y, t, t0: t }; sfx('flame', { room, x, z }, .4); }
Late.post = (i, id) => { const a = G.party[i]; if (a) Post.take(a, id); };
Object.assign(DONE, {
  lure(p, k) { const i = Bag.find(p, k); if (i < 0) return; Bag.take(p, i); const x = p.x + Math.sin(p.yaw) * .55, z = p.z + Math.cos(p.yaw) * .55, S_ = Stage.get(p.room), b = Stage.blocked(S_, x, z, .1); setCandle(p.room, b ? p.x : x, b ? p.z : z, Stage.ht(S_, b ? p.x : x, b ? p.z : z), 34); tell(p, 'It takes at once, and burns very straight. You would not want to be standing by it.', 3.5); },
  /* the thing in each place that only one of them would notice */
  mine(p) { const M = (SCN[G.scn].mine || {})[p.id]; if (!M || G.flags['mine_' + p.id]) return; G.flags['mine_' + p.id] = 1; mark('mine'); if (M.give && !Bag.add(p, M.give[0], M.give[1] || 1)) drop(p.room, p.x, p.z, M.give[0], M.give[1] || 1); if (M.give) { sfx('pick', p); } openSheet(p, M.t, M.b + (M.give ? `\n\n(${ITEMS[M.give[0]].n})` : '')); }
});
