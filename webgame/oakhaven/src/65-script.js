/* ---------- what the four nights have in common ---------- */
/* the chapters, in the order they are told */
const NIGHTS = () => Object.keys(SCN).filter(k => SCN[k].ord).sort((a, b) => SCN[a].ord - SCN[b].ord);
const SCN = {};
const NEXT = s => { const L = NIGHTS(), i = L.indexOf(s); return L[i + 1]; };
const _none = [];
const goal = s => { if (G.v.goal === s) return; G.v.goal = s; Net.ev('g', s); UI.goal(s); };
const mark = k => { if (G.flags['ev_' + k]) return; G.flags['ev_' + k] = 1; const e = SCN[G.scn].ev.find(q => q[0] === k); if (e) { Net.ev('k', k); UI.stamp(e[1]); } };
const cut = (L, s) => sfx(s || 'locked', L);
const no = (p, s, t) => { sfx('locked', p); tell(p, s, t || 3); };
/* a free bit of floor in a room, clear of people */
function spot(room, away = 0) { const S_ = Stage.get(room), [W, D] = ROOMS[room].size; for (let i = 0; i < 40; i++) { const x = rr(-W / 2 + .6, W / 2 - .6), z = rr(-D / 2 + .6, D / 2 - .6); if (Stage.blocked(S_, x, z, .34)) continue; const [a, b] = Stage.cell(S_, x, z); if (S_.g[b * S_.nw + a] || Stage.iso(S_)[b * S_.nw + a]) continue; if (away && G.party.some(p => p.room === room && alive(p) && hyp(p.x - x, p.z - z) < away)) continue; return [x, z]; } const d = DOORS[room][0]; return [d.ix, d.iz]; }
function newNpc(id, room, x, z, yaw, st, o) { const n = Object.assign({ npc: 1, id, c: NPC[id], k: {}, i: 10 + G.npcs.length, room, x, y: 0, z, yaw, st, t: 0, sp: 0, ph: 0, hp: 60, mhp: 60, fever: 0, own: { k: 'satchel', n: 0 }, inv: [], eq: 'own', recoil: 0, rig: new Rig(bodyScale(id)) }, o); n.y = Stage.ht(Stage.get(room), x, z); G.npcs.push(n); return n; }
const npc = id => G.npcs.find(n => n.id === id && n.st !== 'gone');
function npcTurns(n) { if (!n || n.st === 'gone') return; n.st = 'gone'; const f = newFoe('walker', n.room, n.x, n.z, { yaw: n.yaw, look: 'x_' + n.id, st: 'slump', wake: 1, pace: .95 }); sfx('moan', f, 1.6); return f; }

const Script = {
  /* moving colliders, rebuilt when something changes */
  blocks(room) { const b = SCN[G.scn].blocks; return Dread.walls(room, b ? b(room, G.flags) || _none : _none); },
  /* are they leaning on this door from the other side? */
  pushing(id, room) { const q = G.doors[id]; if (q && q.op) return !q.br && !!G.flags.siege; return G.foes.some(f => f.trail && f.trail.id === id && f.room !== room && hyp(f.x - f.trail.x, f.z - f.trail.z) < 1.1 && !['dead', 'down'].includes(f.st)); },
  opens: room => Object.keys(G.doors).filter(k => G.doors[k].op && G.doors[k].room === room).map(k => ({ id: k, ...G.doors[k] })),
  boardable(a) { let b = null, bd = 1.7; for (const w of this.opens(a.room)) { const d = Math.max(0, Math.abs(a.x - w.x) - w.w / 2) + Math.abs(a.z - w.z) * .8; if (d < bd && !w.br && w.bd < 3) { bd = d; b = { id: w.id }; } } for (const d of DOORS[a.room]) { const q = doorSt(d.L), e = dist2(a, d); if (e < bd && !NOLEAF(d.L) && !q.br && q.bd < 3 && d.L.style !== 'gate') { bd = e; b = { id: d.L.id }; } } return b; },
  useKey(a, k) { const d = DOORS[a.room].find(d => dist2(a, d) < 1.7 && !isOpen(d.L) && (SCN[G.scn].locks[d.L.lock] || {}).key === k); if (d) { this.tryDoor(a, d); return true; } return false; },
  job(a) { const d = Post.duty(a); if (d) return d; const f = SCN[G.scn].job; return f ? f(a) : null; },

  /* everything a person could do from where they stand */
  objs(p) {
    const o = [], S = SCN[G.scn], F = G.flags, r = p.room, add = (x, z, R_, label, fn, f) => o.push({ x, z, r: R_, label, fn, f });
    for (const h of S.hides[r] || []) if (!G.party.some(a => a.st === 'hide' && a.hx === h[0] && a.hz === h[1])) add(h[0], h[1], .85, `Hide ${h[2]}`, q => { const w = G.foes.find(f => f.room === r && UPRIGHT(f) && ['chase', 'wind', 'strike'].includes(f.st) && Stage.sight(Stage.get(r), f.x, f.z, q.x, q.z) && dist2(f, q) < 5); Act.set(q, 'hide', { hx: h[0], hz: h[1], hideFrom: w ? w.id : 0 }); q.x = h[0]; q.z = h[1]; if (h[3] !== undefined) q.yaw = h[3]; sfx('door', q, .4); if (w) tell(q, 'It saw you get in.', 2.5); else if (G.foes.some(f => f.room === r && f.st === 'chase')) mark('hide'); });
    for (const w of this.opens(r)) if (!w.br) { const has = Bag.find(p, 'planks') >= 0, need = F.siege && !G.party.some(a => a.st === 'hold' && a.holdId === w.id); if (Math.abs(p.x - w.x) < w.w / 2 + .5 && Math.abs(p.z - w.z) < 1.5) { if (has && w.bd < 3) add(p.x, w.z - .3, 1.8, `Board up the ${w.n} (${w.bd} of 3)`, q => Bag.use(q, Bag.find(q, 'planks'))); else if (need) add(p.x, w.z - .3, 1.8, `Hold the ${w.n}`, q => { q.yaw = 0; Act.set(q, 'hold', { holdId: w.id }); }); } }
    for (const n of G.npcs) if (n.room === r && !['gone', 'lean'].includes(n.st) && n.talk !== 0) add(n.x, n.z, 1.5, `Talk to ${n.c.short}`, q => S.talk(q, n));
    for (const k in S.notes) { const n = S.notes[k]; if (n.at[0] === r && (!n.when || n.when(F))) add(n.at[1], n.at[2], 1.15, `Read: ${n.t}`, q => { sfx('ui', q); F['note_' + k] = 1; openNote(q, k); if (Object.keys(S.notes).every(k => F['note_' + k] || S.notes[k].opt)) mark('notes'); }, F['note_' + k] ? -.4 : .1); }
    const M = S.mine && S.mine[p.id]; if (M && M.at[0] === r && !F['mine_' + p.id]) add(M.at[1], M.at[2], 1.15, M.l, q => Act.work(q, 1, 'mine', [], { pose: M.low ? 'low' : 'use' }));
    Post.offer(p, add); Chest.objs(p, add); S.objs(p, add, F, r); return o;
  },
  tryDoor(p, d) {
    const L = d.L, q = doorSt(L), bar = Post.bars(L.id); if (bar) { const P = Object.values(Post.all()).find(P => P.bar === L.id); if (P.room === p.room) return no(p, bar === 'wedge' ? 'There is something through the handles.' : `${Post.who(Object.keys(Post.all()).find(k => Post.all()[k] === P)).c.short} is holding it shut.`, 2); if (bar === 'wedge') return Act.work(p, 2.6 / (p.k.strong || 1), 'burst', [L.id], { pose: 'push', snd: 'bang' }); /* whoever is on the other side of it lets you out */ } if (q.bd > 0) return Act.work(p, 1.6 / (p.k.strong || 1), 'unboard', [L.id], { pose: 'turn', snd: 'snap' }); if (isOpen(L)) { if (Pass.foe(L)) return no(p, 'Not that way. Something is coming through it.', 2); return Pass.begin(p, d, p.lean ? -.2 : 0); }
    const K = SCN[G.scn].locks[L.lock] || { msg: 'It will not move.' }; if (K.when && K.when()) { unlock(L.id); return this.tryDoor(p, d); } const face = () => p.yaw = Math.atan2(-d.n[0], -d.n[1]); if (K.key) { const h = holder(p, K.key); if (h) { face(); if (h !== p) say(h, 'I have the key.'); return Act.work(p, .7, 'unlock', [L.id, K.key], {}); } } if (K.pick && p.own.k === 'picks') { face(); return Act.work(p, K.pick, 'unlock', [L.id, 0], { pose: 'low', snd: 'pickl' }); } if (K.pry && Bag.find(p, 'crowbar') >= 0) { face(); return Act.work(p, 3.5 / (p.k.strong || 1), 'unlock', [L.id, 0, 1], { pose: 'turn', snd: 'snap' }); } no(p, typeof K.msg === 'function' ? K.msg() : K.msg, 3.5);
  },

  on(ev, a, b, c) {
    const F = G.flags, S = SCN[G.scn];
    if (ev === 'enter' && a.ctl !== 'ai') F['seen_' + a.room] = 1;
    if (ev === 'land' && ITEMS[b.k].fire === 2) mark('reel'); if (ev === 'mix') mark('mix'); if (ev === 'help' && a.ctl !== 'ai') mark('help'); if (ev === 'douse') mark('douse');
    if (ev === 'npcHit' && a.st !== 'gone') { a.hp -= 25; sfx(a.c.fem ? 'hurtf' : 'hurtm', a); if (a.hp <= 0) npcTurns(a); }
    if (S.on) S.on(ev, a, b, c);
    if (ev === 'enter' && a.ctl !== 'ai') Save.write(); /* last: what walking in here set off has to be in it */
  },
  /* keeps the empty rooms from staying empty */
  direct(dt) {
    const D = DF(), S = SCN[G.scn], V = G.v; V.dir = (V.dir === undefined ? 40 : V.dir) - dt; if (V.dir > 0) return; V.dir = rr(38, 66) / Math.max(.6, D.pop) * [2, 2.2, 1.45, 1.15, 1][Math.min(4, G.party.filter(alive).length)] * clamp(1 + (G.kills - ([16, 9, 13][G.party.length] || 16)) * [.05, .035, .02, .01][D.set], 1, 2.6); if (V.quiet > 0 || (S.calm && S.calm())) return; const live = G.foes.filter(f => f.st !== 'dead' && !f.tied); const m = mob(); if (live.length > 11 + m * 3) return;
    const H = humans(), occ = new Set(H.map(a => a.room)), cand = Object.keys(ROOMS).filter(r => inScn(r, G.scn) && !occ.has(r) && !ROOMS[r].calm && !(S.noSpawn || []).includes(r) && !(G.party.length < 2 && r === S.lone) && live.filter(f => f.room === r).length < 2 + m && H.some(h => routeLen(r, h.room) < 3)); if (!cand.length) return; const r = pick(cand), ty = pick(S.mix(D.set)), [x, z] = spot(r); if (ty === 'walker' && Dread.stands(cand)) return; const o = ty === 'lurcher' && rnd() < .5 ? { st: 'slump', sleep: 1 } : { hunt: rnd() < .35 + m * .1 && !full_() ? 1 : 0 }; if (ty === 'walker' && V.nxl) { o.look = V.nxl; V.nxl = 0; } newFoe(ty, r, x, z, o);
  },
  /* what comes over the wall: now and then something on four legs, and never more than a pair of dogs at a time */
  beast(room, p) { return rnd() >= p ? 'walker' : DF().set && rnd() < .45 || G.foes.filter(f => f.ty === 'lurcher' && f.room === room && f.st !== 'dead').length > 1 ? (DF().set ? 'loper' : 'walker') : 'lurcher'; },
  /* openings with a crowd behind them */
  siege(dt) {
    const F = G.flags, D = DF(), V = G.v, m = mob() * ((SCN[G.scn].crush || [])[D.set] ?? 1); for (const k in G.doors) { const w = G.doors[k]; if (!w.op || w.br) continue; w.bt = (w.bt === undefined ? rr(2, 6) : w.bt) - dt; if (w.bt > 0) continue; const held = G.party.some(a => a.st === 'hold' && a.holdId === k) || G.npcs.some(n => n.st === 'hold' && n.holdId === k); w.bt = rr(1.1, 2.6) / (.8 + m * .12); w.hp -= (w.bd ? 5 : 8) * (held ? .2 : 1) * (.7 + m * .2); w.shake = 1; const at = { room: w.room, x: w.x, z: w.z }; sfx('bang', at, .7); Fx.go('quake', w.room, .12); if (w.bd && w.hp < w.bd * 70) { w.bd--; sfx('snap', at); Fx.go('bits', w.room, w.x, 1.3, w.z - .2, [.4, .3, .18], 10); }
      if (w.hp <= 0) { w.br = 1; w.bd = 0; sfx('glass', at); sfx('smash', at); Fx.go('bits', w.room, w.x, 1.3, w.z - .3, [.5, .55, .5], 26); Fx.go('quake', w.room, .8); tellAll(`The ${w.n} ${w.w > 2.5 ? 'are' : 'is'} gone.`, 3); for (const a of G.party) if (a.st === 'hold' && a.holdId === k) hurtPerson(a, 8, 1, at, { bleed: .4 }); for (let i = 0; i < 2 + (m >= 2); i++) after(.4 + i * 1.4, 'climb', k); w.tr = rr(9, 14); Script.on('breach', w); } }
    for (const k in G.doors) { const w = G.doors[k]; if (!w.op || !w.br || F.signdown) continue; w.tr -= dt; if (w.tr > 0) continue; const inside = G.party.some(a => alive(a) && a.room === w.room); if (full_(m) || G.foes.filter(f => f.came && f.st !== 'dead').length > HUNT_[Math.min(4, G.party.filter(alive).length)] + 1 + m * 2) { w.tr = 4; continue; } w.tr = (inside ? rr(13, 20) : rr(26, 42)) / (.7 + m * .2) * [1.6, 2.1, 1.45, 1.1, 1][Math.min(4, G.party.filter(alive).length)] * Math.min(3.4, 1 + (w.in_ || 0) * [.22, .16, .10, .06][D.set]); if (G.foes.filter(f => f.room === w.room && f.st !== 'dead').length < (inside ? 3 : 2) + m) { w.in_ = (w.in_ || 0) + 1; Late.climb(k); } }
  },
  /* has everybody finished, one way or another? */
  over(dt) {
    const V = G.v, H = G.party.filter(a => a.ctl !== 'ai'), left = H.filter(a => alive(a)), walking = H.some(a => a.fi && G.foes.some(f => f.pc === a.i)), S = SCN[G.scn]; if (S.waits && G.party.some(a => a.saved) && !left.length && !walking && S.waits(G.flags, V)) { V.wait = 0; return; } if (G.party.some(a => a.saved) && !left.length && !walking) { const waiting = G.party.some(a => a.ctl === 'ai' && able(a) && a.room === V.exit && !(V.clock && V.clock.t <= 0)); V.wait = (V.wait || 0) + dt; if (!waiting && V.wait > 1.5 || V.wait > 9) return Game.finish(true); return; } V.wait = 0;
    if (!left.length && !walking) { V.fail = (V.fail || 0) + dt; if (V.fail > 2.5) Game.finish(false, H.some(a => a.left) ? 'left' : H.every(a => a.put) ? 'kept' : 'turned'); return; }
    const up = G.party.some(a => able(a)), self = left.some(a => a.inv.some(i => i && ITEMS[i.k].hp) || grit(a)); V.fail = !up && !self ? (V.fail || 0) + dt : 0; if (V.fail > 7) Game.finish(G.party.some(a => a.saved), 'down');
  },
  step(dt) {
    const S = SCN[G.scn], V = G.v; for (const n of G.npcs) n.t += dt; Post.tick(dt); this.direct(dt); Dread.step(dt); if (G.flags.siege) this.siege(dt); if (S.step) S.step(dt, G.flags, V); if (V.clock) { const o = V.clock.t; V.clock.t -= dt; for (const m of [60, 30, 10]) if (o > m && V.clock.t <= m) Script.on('clock', m); if (o > 0 && V.clock.t <= 0) S.zero && S.zero(); } this.over(dt);
  },
  /* out through the last door */
  leave(a) { if (a.st === 'out') return; a.saved = 1; Act.set(a, 'out'); a.tr = null; tellAll(`${a.c.short} is out.`, 2.5); sfx('step', a); if (a === G.me) UI.away(); }
};
Late.climb = k => { const w = G.doors[k]; if (!w) return; const f = newFoe('walker', w.room, w.x + rr(-.6, .6) * w.w / 2, w.z - .5, { st: 'rise', yaw: PI, hunt: 1, came: 1 }); sfx('moan', f, 1.2); };
Late.say = (i, s) => { const a = G.party[i]; if (a) say(a, s); }; Late.tellAll = (s, t) => tellAll(s, t); Late.voice = (w, s, t) => voice(w, s, t); Late.sfx = (k, r, x, z, v) => sfx(k, { room: r, x, z }, v);
Object.assign(DONE, {
  pick(p, id) { const it = G.items.find(i => i.id === id); if (!it) return; if (!Bag.pick(p, it)) { sfx('locked', p, .5); tell(p, 'Your bag is full.'); } },
  board(p, id) { const q = G.doors[id] || doorSt(LINKS.find(l => l.id === id)); if (q.br) return; q.bd++; q.hp += q.op ? 85 : 90; sfx('hammer', p); mark('board'); Script.on('board', p, id); },
  unboard(p, id) { const q = G.doors[id]; if (!q || !q.bd) return; q.bd--; q.hp = Math.max(40, q.hp - 60); if (!Bag.add(p, 'planks', 1)) drop(p.room, p.x, p.z, 'planks', 1); },
  burst(p, id) { const A = Post.all(); for (const k in A) if (A[k].bar === id) { const w = Post.wedged(k); if (w) { if (w.k !== 'doorbar') drop(A[k].room, A[k].x, A[k].z, w.k, w.n); delete G.v.wedge[k]; sfx('clank', p, 1.4); } } },
  unlock(p, id, key, pry) { if (key && !(SCN[G.scn].locks[LINKS.find(l => l.id === id).lock] || {}).keep && !spend(p, key)) return; unlock(id); sfx(pry ? 'crack' : 'unlock', p); if (pry) noiseAt(p, 8); tell(p, pry ? 'It gives.' : 'Unlocked.', 2); if (!key && !pry) mark('picked'); Script.on('unlock', p, id); }
});
/* a sheet of paper belongs to whoever is holding it */
const openNote = (p, k) => p === G.me ? UI.note(SCN[G.scn].notes[k].t, noteText(k)) : p.ctl === 'net' && Net.ev('n', p.i, k, noteText(k));
const noteText = k => { const b = SCN[G.scn].notes[k].b; return typeof b === 'function' ? b() : b; };

/* ---------- what is in reach of somebody: worked out by whoever runs the world ---------- */
/* alone, there is nobody to help you up. So you do it yourself, once or twice in a night */
const grit = p => G.party.length === 1 && p.st === 'down' && (p.grit || 0) < [3, 2, 1, 0][DF().set];
const getUp = p => { if (!grit(p) || p.t < 1.2) return; p.grit = (p.grit || 0) + 1; p.hp = Math.max(p.hp, p.mhp * .42); p.bleed = 0; Act.set(p, 'free'); p.ifr = 2.6; p.unseen = [3.4, 2.6, 1.4, 1.4][DF().set]; for (const f of G.foes) if (f.room === p.room && ['chase', 'wind', 'strike', 'grab'].includes(f.st) && dist2(f, p) < 1.9) { if (f.grab) release(f); if (!FOE[f.ty].boss) { f.st = 'stagger'; f.t = 0; f.dur = 1.6; } f.cool = 2.4; } sfx(p.c.fem ? 'hurtf' : 'hurtm', p); tell(p, p.grit > 1 ? 'Again. There will not be another one.' : 'Nobody is coming. You get up.', 4); };
function promptFor(p) {
  if (p.st === 'held') return { label: 'Break its grip', spam: 1 }; if (p.st === 'down') { const h = p.inv.some(i => i && ITEMS[i.k].hp); return !h && grit(p) ? { label: 'Get up. There is nobody else', fn: getUp } : { label: h ? 'Use a dressing to get up' : 'Crawl. Somebody has to reach you', info: 1, fn: q => Cmd.heal(q) }; } if (p.st === 'hide') return { label: 'Come out', fn: q => Act.set(q, 'free') }; if (p.st === 'hold') return { label: 'Holding. Move to let go', info: 1 }; if (p.st === 'man') return Post.prompt(p); if (p.st !== 'free' || p.aim) return null;
  /* what you are looking at, before what you are nearest to. Somebody with no eye on a picture goes by the way they are facing */
  const V = p.I && p.I.vy, hv = V === undefined ? p.yaw : V; let best = null, bs = 1e9; const add = (x, z, r, w, label, fn, f = 0) => { const d = hyp(x - p.x, z - p.z); if (d > r) return; const a = d < .35 ? 0 : Math.abs(angDiff(hv, Math.atan2(x - p.x, z - p.z))), q = d * w + a * (V === undefined ? .28 : .52) - f; if (a < (V === undefined || d < .6 ? 2.1 : 1.4) && q < bs) { bs = q; best = { label, fn }; } };
  for (const b of G.party) if (b !== p && b.room === p.room && b.st === 'down' && !Stage.apart(p, b)) add(b.x, b.z, 1.5, .3, `Help ${b.c.short} up`, q => Act.help(q, b), .6);
  for (const i of G.items) if (i.room === p.room && !i.hide && !Stage.apart(p, i)) add(i.x, i.z, i.y > .5 ? 1.25 : 1.05, .7, `Take the ${ITEMS[i.k].n.toLowerCase()}${ITEMS[i.k].stack && i.n > 1 ? ` (${i.n})` : ''}`, q => { if (!Bag.room(q, i.k)) { sfx('locked', q, .5); return tell(q, 'Your bag is full. Drop something, use something, or give something away.', 3); } Act.work(q, .34, 'pick', [i.id], { pose: i.y > .5 ? 'use' : 'low' }); }, !Bag.room(p, i.k) ? -1 : ITEMS[i.k].type === 'key' ? .3 : i.t < 0 && i.t > -900 ? -.7 : 0);
  for (const o of Script.objs(p)) add(o.x, o.z, o.r, .9, o.label, o.fn, o.f ?? .1);
  for (const d of DOORS[p.room]) { if (d.L.hid && !G.flags[d.L.hid]) continue; /* nobody knows yet that there is one */ const q = doorSt(d.L), open = isOpen(d.L), push_ = !q.br && !NOLEAF(d.L) && Script.pushing(d.L.id, p.room), nm = G.flags['seen_' + d.to] || d.L.sa ? ROOMS[d.to].name : 'Door', dx = d.x + d.n[0] * .3, dz = d.z + d.n[1] * .3, away = !push_ && hyp(dx - p.x, dz - p.z) < .35 ? Math.abs(angDiff(hv, Math.atan2(-d.n[0], -d.n[1]))) : 0; /* in the doorway with your back to it, whatever you are looking at comes first */ add(dx, dz, 1.15 + Math.max(0, (d.s0 || .62) - .62) * .8, 1, push_ ? 'Hold the door' : q.bd ? `${nm}: pull the planks off` : `${nm}${open ? '' : ': locked'}`, push_ ? w => { w.yaw = Math.atan2(-d.n[0], -d.n[1]); w.x = d.ix; w.z = d.iz; Act.set(w, 'hold', { holdId: d.L.id }); mark('hold'); } : w => Script.tryDoor(w, d), -away * .28); }
  if (!best && p.lean) { const n = Lean.of(p); if (n) best = { label: `Set ${n.c.short} down`, fn: q => Lean.drop(q) }; } return best;
}
/* ---------- one-off commands. A visiting player's machine sends these by name ---------- */
const Cmd = {
  stow: (p, i) => Chest.stow(p, i | 0), fetch: (p, i) => Chest.fetch(p, i | 0), choose: (p, i) => Choice.pick(p, i | 0),
  act(p) { if (p.st === 'held') return Cmd.struggle(p); const t = promptFor(p); if (t && t.fn) t.fn(p); },
  struggle(p) { if (p.st !== 'held') return; p.free = (p.free || 0) + .15 * (p.k.strong || 1); if (p === G.me) G.hurt = Math.max(G.hurt, .15); },
  atk(p) { if (p.fi) { if (p.I2) p.I2.hit = 1; return; } if (p.st === 'held') return Cmd.struggle(p); if (p.st === 'hide') return Act.set(p, 'free'); if (p.lean) return Lean.drop(p); if (p.aim) { if (p.cool <= 0) Act.fire(p, p.aimT); } else Act.strike(p); },
  fire(p) { if (p.aim && p.cool <= 0) Act.fire(p, p.aimT); }, reload: p => Act.reload(p), special: p => Act.special(p), next(p) { p.nextT = 1; },
  /* the next thing in the bag that could be used on somebody */
  swap(p, d) { if (p.st !== 'free') return; const L = [...(WEAPON[ITEMS[p.own.k].type] ? ['own'] : []), ...p.inv.map((i, n) => i && WEAPON[ITEMS[i.k].type] ? n : -1).filter(n => n >= 0)], i = L.indexOf(p.eq), n = L[((i < 0 ? d > 0 ? -1 : 0 : i) + (d > 0 ? 1 : L.length - 1)) % L.length]; if (n === undefined || n === p.eq) return; p.eq = n; p.steady = 0; sfx('ui', p); }, lamp(p) { p.lamp = p.lamp ? 0 : 1; sfx('ui', p, .6); }, shout: (p, n) => Talk.shout(p, clamp(n | 0, 0, 9)),
  use: (p, i) => Bag.use(p, i), comb(p, i, j) { if (!Bag.combine(p, i, j)) { sfx('locked', p, .5); tell(p, 'Those do nothing for each other.'); } },
  drop(p, i) { const it = p.inv[i]; if (!it || !alive(p)) return; Bag.take(p, i); drop(p.room, p.x + Math.sin(p.yaw) * .4, p.z + Math.cos(p.yaw) * .4, it.k, it.n).t = -30; sfx('ui', p); },
  give(p, i, b) { Bag.give(p, i, G.party[b]); }, ask(p, b, i) { const o = G.party[b]; if (o) Bag.ask(p, o, i); }, treat(p, i, b) { const it = p.inv[i], o = G.party[b]; if (!it || !o || o.room !== p.room || dist2(p, o) > 2.2 || ITEMS[it.k].type !== 'heal') return tell(p, 'Get closer.'); Bag.heal(p, o, it); Bag.take(p, i); if (o.ctl === 'ai') Talk.say(o, 'thanks', 1); },
  heal(p) { if (!['free', 'down'].includes(p.st)) return; const need = p.mhp - p.hp, fv = p.fever > 45 && p.hold <= 0; let b = -1, bs = -1; p.inv.forEach((i, n) => { if (!i || ITEMS[i.k].type !== 'heal') return; const D = ITEMS[i.k]; let s = -1; if (D.hp && (need > 12 || p.bleed || p.st === 'down')) s = 100 - Math.abs(D.hp - need) + (p.bleed && D.blood ? 40 : 0); if (fv && (D.fv || D.hold) && need < 40 && !p.bleed) s = Math.max(s, 60); if (p.tox && D.tox) s = Math.max(s, 90); if (s > bs) { bs = s; b = n; } }); if (b < 0) return tell(p, need > 12 || p.bleed ? 'Nothing in your bag for that.' : 'You do not need it yet.', 2); Bag.use(p, b); },
};
