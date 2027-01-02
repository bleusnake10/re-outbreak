/* ---------- act one: what hands can do in Blackwood House, and what happens after they have done it ---------- */
const at3_ = (room, x, z, y = 0) => ({ room, x, z, y }), sees_ = (r, s, t) => { for (const a of us_()) if (a.room === r) tell(a, s, t); }, lootN = (n, lo = 1) => Math.max(lo, Math.round(n * DF().loot)), alone_ = () => sides_() < 2 || G.party.filter(alive).length < 2;
/* where the helicopter is boarded, how much cable there is on the drum, and how long she takes to come down */
const HDOOR_ = [-4.55, -.95], HBOX_ = [-9, -.42, -1.75, 1.64], CABL = 12.5, LANDT = 8.5;
const tags_ = p => { const n = tagN(G.flags); if (n > 3) mark('tags'); after(2.4, 'tellP', p.i, n > 3 ? 'That is all four of them. They hardly weigh anything.' : n > 1 ? `That is ${num_(n)} of the four names.` : 'A name, a number, and a blood group. There are three more somewhere.', 3.5); };
/* the plates that somebody here could put in the door */
const platesIn = p => CR_.filter(k => !G.flags['in_' + k] && holder(p, k)), leftPl = F => CR_.filter(k => !F['in_' + k]).length;

/* ---------- everything there is to do that is not a door, a bench or something lying about ----------
   d: what is done (DONE), a: with what. r, x, z or at(): where. q: how near. ok: whether. l: what it says. s: how long. need: what has to be in the room with you,
   no: what it says when it is not. b: where a companion stands for it, and bot: how many seconds one of them waits before doing it for you                        */
const TODO_ = [
  /* --- the drive --- */
  { d: 'truck', r: 'e_drive', x: 2.0, z: 4.75, q: 1.5, ok: F => !F.truck, l: 'Look in Kane’s truck', s: 1.3, o: { snd: 'door' } },
  { d: 'tag', a: ['moss'], r: 'e_drive', x: -5.3, z: 2.45, ok: F => F.mossgone && !F.t_moss, l: 'Take Moss’s tag', s: .8, o: { pose: 'low' } },
  /* --- the hall --- */
  { d: 'tag', a: ['orr'], r: 'e_hall', at: (F, V) => V.orrP, ok: F => F.orrdead && !F.t_orr, l: 'Take Orr’s tag', s: 1.0, o: { pose: 'low' } },
  { d: 'plates', r: 'e_hall', x: 6.2, z: -6.5, b: [6.2, -6.12], q: 1.35, pri: 1.0, ok: (F, V, p) => !F.crests && leftPl(F) > 0 && crN(F) > 4 - leftPl(F) && (leftPl(F) > 3 || platesIn(p).length > 0), l: p => { const k = platesIn(p); return k.length > 1 ? 'Put the plates in the door' : k.length ? `Put the ${CRW_[CR_.indexOf(k[0])]} in the door` : 'Look at the four beds'; }, go(q, T) { if (!platesIn(q).length) return no(q, 'Four round beds, one above another. You have the plates for some of them, but not on you.', 4); q.yaw = PI; Act.work(q, 1.0, 'plates', [], { snd: 'clank' }); }, bot: 26, can: a => platesIn(a).length },
  { d: 'rope', r: 'e_hall', x: 1.45, z: -6.85, q: 1.0, ok: (F, V, p) => F.hall && !F.chandcut && p.y > 2, l: 'Cut the big light loose', go: q => Late.ropeCut(q.i) },
  /* --- dinner --- */
  { d: 'craned', r: 'e_dine', x: -4.5, z: .34, b: [-4.72, .80], q: 1.15, ok: F => !F.craned, l: 'Take the key off Mr. Crane', s: 1.5, o: { snd: 'dry' }, bot: 60 },
  { d: 'gunfree', r: 'e_dine', x: 3.3, z: .22, b: [3.75, .85], q: 1.25, ok: F => !F.gun && (F.gunfree || G.foes.some(f => f.seat === PELL_)), l: 'Take the gun off Mr. Pell', s: .9, go(q, T) { const V = G.v; if (G.flags.gunfree) return Act.work(q, .9, 'gunfree', [], { snd: 'dry' }); if (V.ask) return; V.kpI = q.i; q.yaw = Math.atan2(3.22 - q.x, -q.z); sfx('growl', { room: 'e_dine', x: 3.2, z: 0 }, .6); const t = G.party.find(b => b !== q && b.ctl === 'ai' && able(b) && b.room === 'e_dine'); Choice.ask('keeper', 'He has hold of it. He is looking at you.', [['pull', 'Pull it free'], ...(t ? [['hold', `${t.c.short}, hold him`]] : []), ['let', 'Let go']], 3.5, 'let'); } },
  { d: 'wgt', r: 'e_dine', x: 3.95, z: -3.2, b: [3.98, -2.82], q: 1.25, ok: F => !F.wgt, need: 'clockwt', l: p => holder(p, 'clockwt') ? 'Put the last weight with the others' : 'Look at the long clock', no: 'It has stopped at seven minutes past eight. It has three chains, and some of what ought to be hanging on them is on the table beside it. There is one short.', s: .8, o: { snd: 'clank' }, bot: 24 },
  /* --- under glass --- */
  ...[0, 1, 2, 3].map(i => ({ d: 'mir', a: [i], r: 'e_cons', x: CMIR_[i][0], z: CMIR_[i][1], q: 1.35, ok: F => !F.mothopen, l: 'Turn the looking-glass', s: .5, o: { pose: 'turn', snd: 'drag' } })),
  { d: 'pot', r: 'e_cons', x: 5.05, z: -2.4, b: [4.4, -2.4], q: 1.2, ok: F => !F.pot, l: 'Lift the flower pot', s: .8, o: { snd: 'drag' }, bot: 50 },
  { d: 'gkey', r: 'e_cons', at: () => { const g = G.foes.find(f => f.gard && f.st === 'slump'); return g && [g.x, g.z]; }, ok: F => !F.gkey, l: 'Take the key out of his apron', s: 1.5, o: { pose: 'low' } },
  { d: 'cmoth', r: 'e_cons', x: 5.3, z: 2.8, b: [4.85, 2.8], q: 1.2, ok: (F, V) => F.mothopen && !F.mothgot && G.t - V.mothT > 2.2, l: 'Take the plate out of the moth', s: .9, o: { snd: 'dry' }, bot: 16 },
  /* --- the rest of the house --- */
  { d: 'owh', r: 'e_smoke', x: 1.4, z: -2.5, b: [1.4, -2.18], q: 1.2, ok: F => !F.owh, need: 'owheel', l: p => holder(p, 'owheel') ? 'Give the machine its wheel back' : 'Look at the music machine', no: 'A crank, a barrel full of pins, and a nest of wheels with a hole in the middle of it. There is a card.', s: 1.0, o: { snd: 'clank' }, bot: 24 },
  { d: 'keyed', r: 'e_bath', x: 9.72, z: .2, b: [9.60, .6], q: 1.3, ok: F => !F.keyed, need: 'drainkey', yaw: -PI / 2, l: p => holder(p, 'drainkey') ? 'Put the drain key on its square' : 'Look at the drain', no: 'A square end of steel, and a dial, and a glass with a float in it. Whatever turns it has been taken away.', s: 1.2, o: { pose: 'turn', snd: 'clank' }, bot: 24 },
  /* --- the cellar --- */
  { d: 'power', r: 'e_cellar', x: -.72, z: -3.55, b: [-.72, -3.05], q: 1.2, pri: .2, ok: F => !F.power, l: 'Pull the main switch', s: .8, o: { snd: 'dry' }, bot: 22 },
  /* --- the guard post --- */
  { d: 'lisk', r: 'e_gate', x: -1.5, z: -2.8, b: [-1.4, -2.2], q: 1.2, ok: F => !F.lisk, l: 'Search Lisk', s: 1.6, o: { pose: 'low' }, bot: 26 },
  { d: 'disc3', r: 'e_gate', x: 1.6, z: -3.2, b: [1.5, -2.72], q: 1.1, pri: .25, ok: F => !F.disc3, need: 'edisc', l: p => holder(p, 'edisc') ? 'Put the third disc on its spindle' : 'Look at the brass plate', no: 'Three spindles, and two brass discs. They have each got a piece cut out of them. The third has gone.', s: 1.0, o: { snd: 'clank' }, bot: 18 },
  { d: 'cab', r: 'e_gate', x: -3.7, z: -1.2, b: [-3.2, -1.2], q: 1.15, ok: F => !F.cab, need: 'crowbar', l: p => holder(p, 'crowbar') ? 'Lever the steel cabinet open' : 'Try the steel cabinet', no: 'A steel cabinet, with a lock that somebody has glued up. It wants a bar.', s: 2.2, o: { pose: 'turn', snd: 'snap' } },
  /* --- cultures --- */
  { d: 'amp', r: 'e_lab', x: -3.1, z: 2.42, b: [-2.5, 2.1], q: 1.25, ok: F => !F.amp, l: 'Open Dr. Hauser’s hand', s: 1.6, o: { pose: 'low', snd: 'dry' }, bot: 26 },
  /* --- the animal house --- */
  { d: 'pass', r: 'e_kennel', x: -.7, z: 1.85, b: [-.7, 1.45], q: 1.2, ok: F => !F.pass, l: 'Reach through for his pass', s: 1.3, o: { snd: 'dry' }, bot: 40 },
  /* --- the big hall --- */
  { d: 'lift', r: 'e_tank', x: 4.6, z: -5.3, b: [4.6, -4.75], q: 1.35, pri: .45, ok: F => F.alarm && !F.called, l: 'Call the lift', s: .6, o: { snd: 'switch' }, bot: 9 },
  { d: 'watch', r: 'e_tank', x: 1.7, z: 1.1, q: 1.15, ok: F => F.tankgone && !F.watch, l: 'Pick up his watch', s: .6, o: { pose: 'low' } },
  /* --- the roof --- */
  { d: 'cab_', r: 'e_roof', x: MAST_[0] + .5, z: MAST_[1] + .5, b: [4.5, -3.45], q: 1.5, ok: (F, V) => F.apexup && !F.apexdead && !V.cabP && !F.hooked, l: 'Take the loose end of the cable', s: .55, o: { snd: 'chain' } },
  { d: 'hook', r: 'e_roof', at: () => { const A = apx_(); return A && A.st !== 'away' && [A.x, A.z]; }, q: 2.0, pri: .6, ok: (F, V, p) => V.cabP === p.i + 1 && !F.hooked && apx_() && apx_().room === p.room && ['stagger', 'down', 'rise'].includes(apx_().st), l: 'Hook it to its collar', s: .6, o: { snd: 'clank' } },
  { d: 'heli', r: 'e_roof', x: HDOOR_[0], z: HDOOR_[1], q: 1.7, pri: .5, ok: F => F.landed, l: 'Get in', go: q => Script.leave(q) },
  /* --- anywhere --- */
  { d: 'cure', at: (F, V, p) => { const t = theo_(); return t && t.room === p.room ? [t.x, t.z] : null; }, q: 1.5, pri: .2, ok: (F, V, p) => F.bit && !F.cured && !!theo_() && !!holder(p, 'ampc'), l: p => p.id === 'theo' ? 'Put the clear tube in your own arm' : 'Give Theo the clear tube', go: q => Act.work(q, 1.5, 'cure', [theo_().i], { snd: 'dry' }) }
];
function doIt_(q, T) {
  const P = T.at ? T.at(G.flags, G.v, q) : [T.x, T.z]; if (T.yaw !== undefined) q.yaw = T.yaw; else if (P && hyp(P[0] - q.x, P[1] - q.z) > .2) q.yaw = Math.atan2(P[0] - q.x, P[1] - q.z); if (T.go) return T.go(q, T);
  if (T.need) { const h = holder(q, T.need); if (!h) return no(q, T.no, 5); if (h !== q) say(h, 'I have that. Here.', 1.6); } Act.work(q, T.s || 1, T.d, T.a || [], { pose: 'use', snd: null, ...(T.o || {}) });
}

Object.assign(DONE, {
  truck(p) { const F = G.flags; if (F.truck) return; F.truck = 1; gift_(p, 'rounds', lootN(8, 4)); gift_(p, 'bandage', 1); tell(p, 'Half a box of rounds, and a dressing. Somebody has had the cover off the engine, and has wiped his hands afterwards.', 5); },
  tag(p, k) { const F = G.flags; if (F['t_' + k]) return; F['t_' + k] = 1; sfx('pick', p, .8); if (k === 'moss') mark('moss'); tell(p, { moss: 'MOSS, D. It is still warm.', orr: 'ORR, J. He had tucked it inside his collar, so that it should not rattle.' }[k] || '', 2.4); if (k === 'orr') gift_(p, 'rounds', lootN(7, 3)); tags_(p); },
  plates(p) {
    const F = G.flags, K = platesIn(p); if (!K.length || F.crests) return; const L = Bench.lay('e_vine'), s = Bench.own('e_vine'); for (const k of K) { const j = CR_.indexOf(k); if (!spend(p, k)) continue; F['in_' + k] = 1; const bed = L.easy ? VORD.indexOf(j) : [0, 1, 2, 3].find(b => !s.slice(0, 4).includes(b)), o = s.slice(0, 4).indexOf(bed); if (o >= 0) s[o] = [0, 1, 2, 3].find(b => !s.slice(0, 4).includes(b)); s[j] = bed; }
    F.cdoor = 1; sfx('clank', p, 1.2); const n = 4 - leftPl(F); G.v.vineT = G.t; tell(p, n > 3 ? 'That is all four beds filled. The vine still does not join.' : `${Num_(n)} in, and ${num_(4 - n)} to find.`, 3.5); estGoal(); if (n > 3 && p.ctl !== 'ai') after(.15, 'post', p.i, 'e_vine');
  },
  craned(p) { const F = G.flags, f = G.foes.find(f => f.seat === CRANE_); if (F.craned) return; F.craned = 1; if (f && f.st !== 'dead') { f.hot = G.t + 4; sfx('moan', f, .5); } gift_(p, 'bathkey'); tell(p, f && f.st !== 'dead' ? 'It is on a ring at his belt. He lets you have it. Then he turns his head and looks at the clock, and not at you.' : 'It is on a ring at his belt. BATHS, on a bone label.', 5); },
  gunfree(p) { const F = G.flags; if (F.gun) return; F.gun = 1; gift_(p, 'coach', 2); mark('gun'); tell(p, 'He does not mind now.', 3); },
  wgt(p) { const F = G.flags; if (F.wgt || !spend(p, 'clockwt')) return; F.wgt = 1; G.v.wgtT = G.t; sfx('clank', p); tell(p, 'Now they are all here. Each of them has rings cut in it: so many rings, so heavy.', 4); if (p.ctl !== 'ai') after(.15, 'post', p.i, 'e_clock'); },
  mir(p, i) { const V = G.v; if (G.flags.mothopen || !(i >= 0 && i < 4)) return; V.mir = V.mir.map((k, n) => n === i ? (k + 1) % 8 : k); sfx('tick', p, .8); },
  pot(p) { const F = G.flags; if (F.pot) return; F.pot = 1; gift_(p, 'owheel'); },
  gkey(p) { const F = G.flags, g = G.foes.find(f => f.gard); if (F.gkey) return; F.gkey = 1; gift_(p, 'smokekey'); if (g && g.st === 'slump') { g.hunt = 1; g.sleep = 0; after(1.1, 'gardUp'); } tell(p, 'A key, with a small pipe stamped on it. He had his hand over the pocket. He has his hand over yours now.', 4.5); },
  cmoth(p) { const F = G.flags; if (F.mothgot) return; F.mothgot = 1; sfx('clank', p, .7); gift_(p, 'cmoth'); },
  owh(p) { const F = G.flags; if (F.owh || !spend(p, 'owheel')) return; F.owh = 1; G.v.owhT = G.t; sfx('clank', p); tell(p, 'That is all of its wheels. Now they have to meet.', 3); if (p.ctl !== 'ai') after(.15, 'post', p.i, 'e_orch'); },
  keyed(p) { const F = G.flags; if (F.keyed || !spend(p, 'drainkey')) return; F.keyed = 1; G.v.keyT = G.t; sfx('clank', p, 1.2); tell(p, 'It fits. It was made by somebody with a lot of time.', 3); if (p.ctl !== 'ai') after(.15, 'post', p.i, 'e_drain'); },
  power(p) {
    const F = G.flags, V = G.v; if (F.power) return; F.power = 1; V.powT = G.t; sfx('power', p, 1.3); Fx.go('flick', 'e_cellar', 1.1); estGoal(); sees_('e_cellar', 'The lights come on, one after another, and each of them has somebody under it.', 4);
    let n = 0; for (const f of G.foes) if (f.room === 'e_cellar' && f.sleep && f.st !== 'dead') { f.alert = .8 + n * 1.5; f.hunt = 1; n++; }
  },
  lisk(p) { const F = G.flags; if (F.lisk) return; F.lisk = F.t_lisk = 1; sfx('pick', p); gift_(p, 'edisc'); tell(p, 'A brass disc, flat against his ribs, and his tag next to it. He had done up his own hands with a bootlace.', 4.5); tags_(p); },
  disc3(p) { const F = G.flags; if (F.disc3 || !spend(p, 'edisc')) return; F.disc3 = 1; G.v.disT = G.t; sfx('clank', p); estGoal(); if (p.ctl !== 'ai') after(.15, 'post', p.i, 'e_discs'); },
  cab(p) { const F = G.flags; if (F.cab) return; F.cab = 1; noiseAt(p, 7); sfx('snap', p, 1.2); gift_(p, 'magnum', 6); const n = lootN(3, 0); if (n) gift_(p, 'heavy', n); tell(p, 'Whoever glued the lock did not want Lisk to have this. It is heavier than it looks, and it looks heavy.', 4.5); },
  amp(p) { const F = G.flags, V = G.v; if (F.amp) return; F.amp = 1; V.ampT = G.t; V.labT = Math.min(V.labT || G.t, G.t); sfx('pick', p); gift_(p, 'amp'); tell(p, 'A glass tube, gone cloudy, with a name written on the label. It is a woman’s name.', 4.5); estGoal(); },
  pass(p) {
    const F = G.flags, f = G.foes.find(f => f.pen && f.st !== 'dead'); if (F.pass) return; F.pass = 1; if (f) { f.x = -.7; f.z = 2.2; sfx('grab', p, 1.2); hurtPerson(p, 11, 0, f, { force: 1 }); tell(p, 'He lets you get your fingers on it before he gets his on you. You have it. You have most of your sleeve.', 4.5); } else tell(p, 'It is on a clip at his belt. LEVEL FOUR, and a photograph of somebody who was pleased to have been given it.', 4.5);
    gift_(p, 'labpass'); estGoal(); let n = 0; for (const o of G.foes) if (o.room === 'e_kennel' && o.ty === 'lurcher' && o.st !== 'dead') { o.alert = 1.6 + n++ * 1.3; o.hunt = 1; }
  },
  lift(p) { const F = G.flags, V = G.v; if (F.called || !F.alarm) return; F.called = 1; V.liftT = liftT_(); V.liN = 0; sfx('bell', p, .8); sfx('engine', at3_('e_tank', 4.6, -5.8), .6); tellAll('A long way up, a motor starts. It has to come all the way down first.', 4); estGoal(); },
  watch(p) { const F = G.flags; if (F.watch) return; F.watch = 1; sfx('tick', p, 1.2); tell(p, 'A stopwatch. It is still going. He started it when you came in by the front door.', 4); },
  cab_(p) { const F = G.flags, V = G.v; if (V.cabP || F.hooked || F.apexdead) return; V.cabP = p.i + 1; sfx('chain', p, .9); tell(p, F.cabsaid ? 'You have it.' : 'A copper cable, as thick as your thumb, with a hook on the end for hanging it up by. It wants to go on a steel collar. Wait until the light stops it.', F.cabsaid ? 1.5 : 5); F.cabsaid = 1; },
  hook(p) { const F = G.flags, V = G.v, A = apx_(); if (F.hooked || V.cabP !== p.i + 1 || !A || A.room !== p.room || dist2(A, p) > 2.9) return; F.hooked = 1; V.cabP = 0; V.hookT = G.t; V.hookI = p.i; V.hookD = rr(2.6, 3.8); mark('cable'); sfx('clank', p, 1.5); sfx('latch', p, 1.2); p.ifr = Math.max(p.ifr || 0, 1.1); tell(p, 'It is on. Now get away from it.', 2.5); },
  cure(p, i) { const F = G.flags, t = G.party[i]; if (F.cured || !t || !alive(t) || t.room !== p.room || !spend(p, 'ampc')) return; F.cured = 1; if (t.mhp0) t.mhp = t.mhp0; t.hp = Math.min(t.mhp, t.hp + 45); t.tox = 0; t.show = 4; mark('cured'); sfx('use', t); if (t.st === 'down') { Act.set(t, 'free'); t.ifr = 1.6; } if (p !== t && p.sc) p.sc.helped = (p.sc.helped || 0) + 1; say(t, p === t ? 'It is cold. All the way up.' : 'That is cold. That is… thank you.', 3); after(3.4, 'sayP', i, 'I ought to have been the last person you gave that to.', 3.5); }
});

/* ---------- what follows ---------- */
Object.assign(Late, {
  goal_: () => (SCN[G.scn].aim || estGoal)(), tellP(i, s, t) { const p = G.party[i]; if (p && alive(p)) tell(p, s, t); }, sayP(i, s, t) { const p = G.party[i]; if (p && able(p)) say(p, s, t || 3); },
  gardUp() { const g = G.foes.find(f => f.gard && f.st === 'slump'); if (g) wakeFoe(g); },
  /* --- the drive --- */
  mossEnd() {
    const F = G.flags, V = G.v; if (F.moss) return; F.moss = 1; Scene.play('moss', () => {
      F.mossgone = 1; const n = npc('moss'); if (n) n.st = 'gone'; sfx('snarl', at3_('e_drive', -5.3, 2.6), 1.3); for (const [x, z, q] of [[-5.45, 2.5, .62], [-5.9, 2.2, .45], [-6.4, 1.9, .34]]) Fx.go('mark', 'e_drive', x, z, q, 0); const k = [1, 2, 2, 3][DF().set] + Math.min(1, mob()); [[-6.2, 1.6], [-6.3, 4.6], [6.3, -1.2], [6.2, 2.4]].slice(0, k).forEach(([x, z], i) => newFoe('lurcher', 'e_drive', x, z, { yaw: x < 0 ? PI / 2 : -PI / 2, hunt: 1, hp: 44, mhp: 44 }));
      after(1.0, 'voice', 'Vance', 'Inside! Now!', 2); const v = npc('vance'); if (v && v.st !== 'gone') { v.pace = 2.4; Npc.send(v, 'e_hall', 4.7, 3.05, 0, 'vanceIn'); } estGoal();
    });
  },
  vanceIn() { const v = npc('vance'); if (v) v.pace = 1.3; },
  arrive() {
    const F = G.flags, V = G.v; if (F.hall) return; F.hall = F.moss = 1; V.inT = G.t; if (!F.mossgone) { F.mossgone = 1; const m = npc('moss'); if (m) m.st = 'gone'; }
    const put_ = (y = 0) => { let n = 0; for (const a of G.party) if (alive(a)) { bring_(a, 'e_hall', [.45, -.6, 1.3, -1.4][n], [4.9, 4.6, 4.4, 4.9][n], y); n++; } }; put_(0); G.foes = G.foes.filter(f => f.room !== 'e_drive' && f.ty !== 'lurcher' || f.room !== 'e_drive' && f.room !== 'e_hall'); for (const a of G.party) a.by = null; delete F.open_e_front; const v = npc('vance'); if (v) Object.assign(v, { room: 'e_hall', x: 4.7, z: 3.05, yaw: 0, y: 0, to: null, tr: null, st: 'free', sp: 0, pace: 1.3, path: null }); G.view = 'e_hall';
    Scene.play('hall', () => { put_(PI); for (const a of G.party) if (a.st === 'down') { Act.set(a, 'free'); a.hp = Math.max(a.hp, a.mhp * .3); } sfx('bang', at3_('e_hall', 0, 6.9), 1.4); const q = G.me || G.party[0]; gift_(q, 'card', [5, 4, 3, 2][DF().set]); estGoal(); after(5.5, 'tellP', q.i, 'The time clock is in the study, across the hall. So is a trunk.', 4.5); });
  },
  orrFall() { const f = newFoe('walker', 'e_hall', -5.75, 1.5, { look: 'w_scoutA', st: 'down', dur: 2.2, yaw: PI / 2, y: 3.2, hunt: 1, drops: 1, pace: .8 }); f.fall = 1; sfx('creak', f, 1.4); sees_('e_hall', 'Somebody comes over the rail of the gallery.', 2.5); after(1.5, 'orrSay'); },
  orrSay() { const q = us_().find(a => a.room === 'e_hall'); if (q) { const v = G.party.find(a => a.id === 'valerie' && able(a) && a.room === 'e_hall') || q; say(v, v.id === 'valerie' ? 'Orr. Orr, it’s Marsh. Jim—' : 'That is Orr. That was Orr.', 2.6); } },
  /* --- what they stand under --- */
  chandAsk() { const V = G.v, q = G.party[V.chI]; if (!q || q.room !== 'e_hall' || !able(q) || q.y < 2 || G.flags.chandcut) return; Choice.ask('chand', 'They are all standing under the big light, looking up.', [['cut', 'Cut it loose'], ['down', 'Go down through them'], ['back', 'Back through the door']], 5, 'back'); },
  ropeCut(i) {
    const F = G.flags, V = G.v, q = G.party[i]; if (F.chandcut || !q) return; F.chandcut = 1; V.chandI = i; V.chandT = G.t; q.yaw = Math.atan2(1.35 - q.x, -6.93 - q.z); Act.set(q, 'work', { dur: .45, done: 'nothing_', args: [], pose: 'use', snd: null }); sfx('snap', q, 1.5); sfx('chain', at3_('e_hall', 0, 1.6), 1.3);
    if (G.foes.some(f => f.room === 'e_hall' && f.st !== 'dead' && hyp(f.x, f.z - 1.6) < 2.5) && here_('e_hall')) Scene.play('light', () => { V.chandT = G.t - 1.1; });
  },
  chandHit() {
    const F = G.flags, V = G.v, c = at3_('e_hall', 0, 1.6), by = G.party[V.chandI] || null; if (F.chandown) return; F.chandown = 1; let n = 0; sfx('smash', c, 2); sfx('glass', c, 1.6); sfx('slam', c, 1.8); Fx.go('quake', 'e_hall', 2); Fx.go('bits', 'e_hall', 0, .6, 1.6, [1.5, 1.2, .6], 46); Fx.go('mist', 'e_hall', 0, .4, 1.6, [.30, .27, .22], 26, .5);
    for (const f of [...G.foes]) if (f.room === 'e_hall' && f.st !== 'dead' && f.y < 1) { const d = hyp(f.x, f.z - 1.6); f.crowd = 0; f.sleep = 0; if (d < 2.25) { killFoe(f, by, 1); n++; } else { f.hunt = 1; f.alert = .3 + rnd(); f.hk = 0; } } for (const a of G.party) if (a.room === 'e_hall' && alive(a) && a.y < 1) { const d = hyp(a.x, a.z - 1.6); if (d < 1.9) hurtPerson(a, d < 1.1 ? 48 : 24, 0, c, { force: 1, bleed: .4 }); }
    barred_('e_hall', 1, (x, z) => hyp(x, z - 1.6) < 1.02); for (const a of [...G.party, ...G.foes]) if (a.room === 'e_hall' && a.y < 1) { const d = hyp(a.x, a.z - 1.6); if (d < 1.35) { const q = d > .05 ? Math.atan2(a.x, a.z - 1.6) : 0; a.x = Math.sin(q) * 1.45; a.z = 1.6 + Math.cos(q) * 1.45; } } if (n) { mark('chand'); if (by) after(1.4, 'tellP', by.i, n > 3 ? `That was ${num_(n)} of them. They never stopped looking at it.` : 'They never stopped looking at it.', 3.5); } else if (by) after(1.2, 'tellP', by.i, 'It has missed everybody. It has made a good deal of noise about it.', 3.5);
  },
  /* --- it strikes eight --- */
  clockGoes(i) { const F = G.flags, V = G.v; if (F.clocked) return; F.clocked = 1; V.clkT = G.t; for (let n = 0; n < 8; n++) after(.25 + n * 1.15, 'sfx', 'strike8', 'e_dine', 3.9, -3.6, 1.7); after(1.9, 'eight'); after(6.4, 'clockOpen'); after(9.9, 'loose'); },
  eight() { for (const f of G.foes) if (f.tied && f.st !== 'dead') { f.hk = 1; f.hu = clamp(angDiff(f.yaw, Math.atan2(3.4 - f.x, -2.9 - f.z)), -1.15, 1.15); f.hv = -.1; f.hot = G.t + 3; } if (here_('e_dine')) Scene.play('eight', () => { }); },
  clockOpen() { const F = G.flags; if (F.clockopen) return; F.clockopen = 1; sfx('latch', at3_('e_dine', 3.9, -3.6), 1.4); drop('e_dine', 3.9, -3.5, 'cstag', 1, { id: 'ek_stag', y: .16 }); sees_('e_dine', 'A small door has come open at the foot of the clock.', 4); },
  loose() {
    const k = Math.max(1, [1, 2, 3, 4][DF().set] - (G.party.length < 2 ? 1 : 0)), L = G.foes.filter(f => f.tied && f.st !== 'dead' && f.seat !== CRANE_ && f.seat !== PELL_); for (let n = 0; n < k && L.length; n++) { const f = L.splice(Math.floor(rnd() * L.length), 1)[0]; after(.1 + n * 1.6, 'untie', f.id); }
  },
  untie(id) { const f = G.foes.find(f => f.id === id); if (!f || !f.tied || f.st === 'dead') return; f.tied = 0; f.hunt = 1; f.hk = 0; wakeFoe(f); sfx('snap', f, 1.5); if (!G.flags.untied) { G.flags.untied = 1; sees_('e_dine', 'One of the ropes has gone.', 2.5); } },
  glassdogs() { const k = [0, 1, 1, 2][DF().set] + (mob() > 1 ? 1 : 0); for (let i = 0; i < k; i++) newFoe('lurcher', 'e_cons', -4.7, 3.35 - i * 5.9, { yaw: PI / 2, hunt: 1 }); if (k) { const at = at3_('e_cons', -5.2, 3.3); sfx('glass', at, 1.7); Fx.go('bits', 'e_cons', -5.1, 1.1, 3.3, [.7, .8, .85], 30); sees_('e_cons', 'Something has come through the glass.', 3); } },
  /* --- the bath --- */
  drainOn(i) { const at = at3_('e_bath', 9.5, .6); sfx('pipe', at, 1.2); after(.8, 'sfx', 'drain', 'e_bath', 6.4, .2, 1); for (const a of us_()) if (a.room === 'e_bath') tell(a, 'Under the floor a pump clears its throat. The water has begun to turn.', 3.5); },
  dry() { const F = G.flags; if (F.drained) return; F.drained = 1; G.v.sk = 0; sfx('drain', at3_('e_bath', 6.4, .2), 1.5); drop('e_bath', 6.3, .25, 'cheron', 1, { id: 'ek_heron' }); sees_('e_bath', 'That is the last of it. There is something round, and bright, down by the grating.', 4.5); estGoal(); },
  /* --- behind the stairs --- */
  vineRuns(i) { const F = G.flags; if (F.crests) return; F.crests = 1; unlock('e_crest'); mark('crests'); const at = at3_('e_hall', 6.2, -6.9); sfx('chain', at, 1); sfx('unlock', at, 1.4); after(.6, 'sfx', 'slide', 'e_hall', 6.2, -6.9, 1); sees_('e_hall', 'The vine goes up, all the way, and opens a flower at the top. The door lets go of the wall.', 4.5); estGoal(); },
  orchGeared(i) { const F = G.flags, V = G.v, at = at3_('e_smoke', 1.4, -2.6); if (F.played) return; F.played = 1; V.orT = 78; V.orN = 0; sfx('steam', at, .7); drop('e_smoke', 1.05, -2.28, 'cwolf', 1, { id: 'ek_wolf' }); sees_('e_smoke', 'It takes a breath, and then it plays. A drawer comes open under the keys, and something rolls out of it.', 5); after(11, 'orchCome'); estGoal(); },
  orchCome() { const k = [0, 1, 1, 2][DF().set] + Math.min(1, mob()); for (let i = 0; i < k; i++) { const [x, z] = spot('e_smoke', 3.2); newFoe('walker', 'e_smoke', -5.7 + i * .5, -1.9 + i * 2.6, { yaw: PI / 2, pace: .62 + rnd() * .2, look: i ? 'w_inmate' : 'w_robe', hunt: 1 }); void x; void z; } if (k) sees_('e_smoke', 'Somebody has come in by the service door to listen.', 3); },
  studySafe(i) { const F = G.flags; if (F.safe) return; F.safe = 1; const at = at3_('e_study', 1.9, -1.6); sfx('creak', at, .8); drop('e_study', 1.75, -1.35, 'drainkey', 1, { id: 'ek_drain' }); drop('e_study', 1.7, -1.8, 'pouch', 1, { id: 'ek_pouch' }); drop('e_study', 1.42, -1.5, 'rounds', lootN(8, 4), { id: 'ek_r' }); sees_('e_study', 'A long steel key, and somebody’s belt pouch with a name on it that has been cut off. And a letter.', 5); },
  /* --- the board --- */
  fed(k, on, i) {
    const F = G.flags, V = G.v, p = G.party[i]; if ((F[k] || 0) === on) return; F[k] = on; const t = s => p && tell(p, s, 3.5); if (!on) return;
    if (k === 'proj') { sfx('engine', at3_('e_cellar', -3.1, 3.6), .8); t('Across the room a motor takes up the slack on the steel door.'); }
    if (k === 'winch') { sfx('power', p, .8); t('A line of light comes on along the bottom of the steel door.'); }
    if (k === 'hatch') { sfx('chain', p, .6); t('A long way off, something heavy settles on its rope.'); }
    if (k === 'house') { sfx('power', p, .5); t('Over your head, in the hall, somebody says “Oh.” Several of them do.'); }
    if (k === 'neon') { if (F.played) { V.orT = Math.max(V.orT || 0, 9); V.orN = 0; } sfx('pipe', p, .6); t('Upstairs the machine plays four bars of something, and stops to think.'); }
    if (k === 'bell') { sfx('bell', at3_('e_cellar', 1, -2), 1.6); t('A bell, right over your head. Everybody in the cellar has been waiting for it.'); for (const f of G.foes) if (f.room === 'e_cellar' && f.st !== 'dead') { f.hunt = 1; if (f.sleep) f.alert = .3 + rnd(); } }
  },
  boardDone(i) { const F = G.flags; if (F.mains) return; F.mains = 1; G.v.mainT = G.t; unlock('e_gate'); const at = at3_('e_cellar', -3.1, 3.7); sfx('unlock', at, 1.4); sfx('slide', at, 1); sees_('e_cellar', 'The steel door draws its own bolts, one after another, and opens the width of a hand.', 4); estGoal(); },
  gateOpen(i) { const F = G.flags; if (F.discs) return; F.discs = 1; unlock('e_lab'); mark('discs'); const at = at3_('e_gate', 0, -3.3); sfx('unlock', at, 1.4); sfx('steam', at, .6); sees_('e_gate', 'The three gaps come round in front of the lamp, and the door lets its breath out.', 4); estGoal(); },
  /* --- lot seven --- */
  ampSpin(i) { const V = G.v; if (V.spin || G.flags.clear) return; V.spin = G.t; sfx('engine', at3_('e_lab', -5.2, .1), 1); for (const t of [.9, 2.0, 3.1]) after(t, 'sfx', 'engine', 'e_lab', -5.2, .1, 1.1); after(5.0, 'ampClear'); },
  ampClear() {
    const F = G.flags, V = G.v; if (F.clear) return; F.clear = 1; for (const a of G.party) a.inv.forEach((o, i) => { if (o && o.k === 'amp') a.inv[i] = { k: 'ampc', n: 1 }; }); for (const o of V.chest || []) if (o && o.k === 'amp') o.k = 'ampc'; for (const o of G.items) if (o.k === 'amp') o.k = 'ampc';
    mark('amp'); sfx('cue', at3_('e_lab', -5.2, .1), 1); sees_('e_lab', 'It runs down, and ticks, and stops. The tube is as clear as water, with a grey crumb at the bottom of it.', 4.5); estGoal(); if (!F.lurked) after(3.2, 'lurk');
  },
  lurk() { const F = G.flags; if (F.lurked) return; F.lurked = 1; for (const a of G.party) if (a.stn === 'e_spin') Post.leave(a); Fx.go('flick', 'e_lab', 2.0); sfx('bang', at3_('e_lab', -4.7, 3.9), 1.6); after(1.0, 'sfx', 'bang', 'e_lab', -4.7, 3.9, 1.9); after(1.0, 'quake_', 'e_lab', .7); after(2.0, 'lurkIn'); },
  quake_(r, s) { Fx.go('quake', r, s); },
  lurkIn() {
    const F = G.flags, V = G.v, t = theo_(), inn = t && t.room === 'e_lab' && able(t) && !alone_() && !F.bit; F.kopen = 1; unlock('e_kennel'); doorSt(LINKS.find(l => l.id === 'e_kennel')).br = 1; const go = () => {
      const at = at3_('e_lab', -4.7, 3.8); sfx('smash', at, 1.7); Fx.go('bits', 'e_lab', -4.7, 1.2, 3.6, [.35, .4, .4], 26); Fx.go('quake', 'e_lab', 1.2);
      newFoe('loper', 'e_lab', -4.6, 2.95, { yaw: PI, hunt: 1, hp: FOE.loper.hp * (inn ? .8 : 1) });
      if (inn) { F.bit = 1; if (t.stn) Post.leave(t); t.mhp0 = t.mhp; t.mhp = Math.round(t.mhp * .7); t.hp = Math.min(t.hp, t.mhp * .62); t.bleed = Math.max(t.bleed || 0, .3); t.show = 5; t.ifr = 2; Fx.go('splash', 'e_lab', t.x, t.y + 1.2, t.z, [.24, .02, .012], 16); if (holder(t, 'ampc')) after(.7, 'ampAsk'); } else sees_('e_lab', 'Something had been leaning on the other side of that.', 3);
      estGoal();
    }; if (inn) Scene.play('bite', go); else go();
  },
  ampAsk() { const t = theo_(); if (!t || G.flags.cured || !holder(t, 'ampc')) return; Choice.ask('amp', 'It is in him now. You have one tube.', [['now', 'Put it in him now'], ['keep', 'Keep it, and shoot']], 5, 'keep'); },
  /* --- the Director --- */
  vanceScene() {
    const F = G.flags, V = G.v; Scene.play('vance', () => {
      F.tankgone = F.boom = F.alarm = 1; V.alT = G.t; V.clock = { t: alrmT_(), l: 'The charges go' }; V.quiet = 0; const f = apx_(), s = DF().set; if (f) Object.assign(f, { room: 'e_tank', x: 0, z: -.45, y: 0, yaw: 0, st: 'chase', t: 0, lull: [7, 5, 3.5, 2.5][s] * (alone_() ? 1.3 : 1), known: 0, think: 0, tr: null, trail: null });
      sfx('alarm', null, 1.2); sfx('glass', at3_('e_tank', 0, -1.4), 1.5); sfx('roar', at3_('e_tank', 0, -.5), 1.2); Fx.go('splash', 'e_tank', 0, .6, -1.0, [.30, .5, .44], 40); Fx.go('quake', 'e_tank', 1.2); tellAll('Under the floor, something has started to count.', 4); estGoal();
    });
  },
  liftIn() { const F = G.flags; if (F.liftin) return; F.liftin = 1; unlock('e_lift'); const at = at3_('e_tank', 4.6, -5.7); sfx('bell', at, 1.6); sfx('slide', at, 1.3); tellAll('The cage is here.', 3); estGoal(); },
  /* --- the roof --- */
  apexUp() {
    const F = G.flags, V = G.v, f = apx_(); if (F.apexup || !f) return; F.apexup = 1; if (f.grab) release(f); Scene.play('up', () => {
      F.skyl = 1; Object.assign(f, { room: 'e_roof', x: 2.6, z: 3.1, y: 0, yaw: PI, tr: null, trail: null, path: null, lull: 0, keep: 0, poise: 0, burn: 0, known: 0, think: 0 }); if (!f.torn) Boss.burst(f); f.st = 'rise'; f.t = .6; f.hp = Math.max(f.hp, f.mhp * (alone_() ? .52 : .66)); const at = at3_('e_roof', 2.6, 4.2); sfx('glass', at, 1.8); sfx('smash', at, 1.5); Fx.go('bits', 'e_roof', 2.6, 1.0, 4.4, [1.4, 1.0, .5], 44); Fx.go('quake', 'e_roof', 1.5); V.ruT = G.t; V.slT = 7; V.slOn = 0; after(4.2, 'voice', 'Ruth', 'I can see you. I can see it, as well. I will put the light on it. It does not like the light.', 5.5); estGoal();
    });
  },
  strike() {
    const F = G.flags, V = G.v, A = apx_(), R = 'e_roof'; if (!F.hooked || V.stk || !A) return; V.stk = 1; const go = () => {
      V.stk = 0; F.hooked = 0; V.boltT = G.t; V.boltN = (V.boltN || 0) + 1; const by = G.party[V.hookI] || null; sfx('thunder', null, 2); sfx('crack', A, 1.6); Fx.go('quake', R, 2); Fx.go('bits', R, A.x, 1.5, A.z, [2.6, 2.8, 3.4], 46); Fx.go('mist', R, A.x, 1.2, A.z, [.20, .20, .22], 18, .4); for (const a of G.party) if (a.room === R && alive(a) && dist2(a, A) < 1.8) hurtPerson(a, 17, 0, A, { force: 1, burn: 1 });
      if (A.grab) release(A); if (A.hp < A.mhp * .5 || V.boltN > 1) { A.keep = 0; A.torn = 1; A.hp = 0; Boss.fall(A, by); } else { A.hp -= A.mhp * .44; A.st = 'stagger'; A.t = 0; A.dur = 5.5; A.poise = 0; tellAll('It is on one knee, and it is smoking. It is still looking at you.', 4); }
    }; if (here_(R) && !F.struck1) { F.struck1 = 1; Scene.play('mast', go); } else go();
  },
  apexDead(f) { const F = G.flags, V = G.v; if (F.apexdead) return; F.apexdead = 1; V.cabP = 0; F.hooked = 0; mark('apex'); tellAll('It lies down, all at once, like something that has been switched off.', 4); if (V.landT === undefined) { V.landT = G.t + 2.2; if (V.ruT === undefined) V.ruT = G.t - 8; after(2.0, 'voice', 'Ruth', 'It’s down. Keep off the circle. I’m coming in.', 3.5); } estGoal(); }
});
DONE.nothing_ = () => { };

/* where she is: round and round over the house with the light on, and then down */
function heliPos_(V) {
  if (V.ruT === undefined) return null; const t = Math.max(0, G.t - V.ruT), u = V.landT === undefined ? -1 : G.t - V.landT, q = u > 0 ? V.landT - V.ruT : t, f = 2.2 + q * .17, R = 13 + 60 * (1 - smooth(0, 7, q)), o = { x: Math.sin(f) * R, y: 13 + .4 * Math.sin(t * .8), z: Math.cos(f) * R, yaw: f + PI / 2, roll: -.17, pitch: .09 }; if (u <= 0) return o;
  const a = smooth(0, 3.8, u), b = smooth(2.6, LANDT, u); return { x: lerp(o.x, PAD_[0], a), y: lerp(lerp(o.y, 8.5, a), 0, b), z: lerp(o.z, PAD_[1], a), yaw: o.yaw + angDiff(o.yaw, PI / 2) * a, roll: o.roll * (1 - a), pitch: lerp(.09, -.05, a) * (1 - b) };
}
/* where her light falls: on it, or looking for it */
const spotAt_ = V => { const A = apx_(); return V.slOn > 0 && A && A.room === 'e_roof' ? [A.x, A.z] : [Math.sin(G.t * .43) * 6.4, Math.sin(G.t * .29 + 1) * 4.6]; };

function roofStep_(dt, F, V, L) {
  const R = 'e_roof', A = apx_(), on = G.party.filter(a => alive(a) && a.room === R), set = DF().set; if (F.gone) return;
  /* it comes up after you. Not before you are clear of the lift, if that can be helped */
  if (!F.apexup && A && on.length) { const t = G.t - V.roofT, ok = on.every(a => hyp(a.x - 8.4, a.z - 3.2) > 3.2) && !any_('e_tank'); if (ok && t > 3.5 || t > 10) Late.apexUp(); }
  const H = heliPos_(V); if (H && !F.gone) { V.rtN = (V.rtN || 0) - dt; if (V.rtN <= 0) { V.rtN = 1.15; sfx('rotor', at3_(R, clamp(H.x, -9, 9), clamp(H.z, -7, 7)), clamp(1.5 - H.y * .07, .35, 1.4)); } if (H.y < 4 && V.landT !== undefined && rnd() < dt * 7) { const a = rnd() * TAU; Fx.go('mist', R, H.x + Math.sin(a) * 2.6, .15, H.z + Math.cos(a) * 2.6, [.16, .18, .20], 3, .35); } }
  if (V.landT === undefined && V.ruT !== undefined && V.clock && V.clock.t < [100, 88, 80, 74][set]) { V.landT = G.t; voice('Ruth', 'I can’t wait for you. I’m putting down now. Get round it, and run.', 4.5); }
  if (V.landT !== undefined && !F.landed && G.t - V.landT > LANDT) { F.landed = 1; sfx('slam', at3_(R, ...PAD_), .8); Fx.go('quake', R, .5); estGoal(); }
  if (barred_(R, V.landT !== undefined && G.t - V.landT > 5.2, (x, z) => x > HBOX_[0] && x < HBOX_[2] && z > HBOX_[1] && z < HBOX_[3]) > 0) for (const o of [...G.party, ...G.foes]) if (o.room === R && o.x < HBOX_[2] + .3 && o.z > HBOX_[1] - .3 && o.z < HBOX_[3] + .3) { o.z = o.z < .6 ? HBOX_[1] - .42 : HBOX_[3] + .42; o.path = null; }
  if (!A || !F.apexup || F.apexdead) { V.cabP = 0; return; }
  /* the light */
  if (V.ruT !== undefined && V.landT === undefined) {
    V.slT -= dt; if (V.slT <= 0) { V.slT = [20, 24, 27, 30][set]; V.slOn = 4.6; V.slHit = 0; } if (V.slOn > 0) { V.slOn -= dt; if (!V.slHit && V.slOn < 3.9 && !['down', 'rise', 'tear'].includes(A.st)) { V.slHit = 1; if (A.grab) release(A); A.st = 'stagger'; A.t = 0; A.dur = 3.7; A.poise = 0; sfx('roar', A, .9); if (!F.litsaid) { F.litsaid = 1; sees_(R, 'The light finds it. It stops, and puts an arm across its face.', 3.5); } } }
  }
  /* the cable */
  const c = V.cabP ? G.party[V.cabP - 1] : null; if (c && (!alive(c) || c.room !== R || ['down', 'held', 'gone', 'out', 'hide'].includes(c.st))) { V.cabP = 0; sfx('chain', at3_(R, ...MAST_), .8); tell(c, 'The cable has gone back to the mast.', 2.5); } else if (c && hyp(c.x - MAST_[0], c.z - MAST_[1]) > CABL) { V.cabP = 0; sfx('chain', c, 1); tell(c, 'That is all the cable there is. It pulls itself out of your hand.', 3); }
  if (c && V.cabP && !F.cabAsk && ['stagger', 'down'].includes(A.st) && A.t < (A.dur || 3) - .8 && dist2(c, A) < 2.0) { F.cabAsk = 1; Choice.ask('cable', 'Its collar is right in front of you.', [['hook', 'Hook it on'], ['clear', 'Get clear']], 2.4, 'clear'); }
  if (F.hooked && G.t - V.hookT > V.hookD) Late.strike();
}

/* ---------- what the one who is with you does about all this, if you do not ---------- */
function estJob_(a) {
  const F = G.flags, V = G.v, H = humans(), none = !H.length, near_ = r => H.some(h => h.room === r), bots = G.party.filter(b => b.ctl === 'ai' && able(b) && (b.order === 'follow' || b.order === 'assist' || b === a && F.alarm)).sort((x, y) => (y.k.strong || 1) - (x.k.strong || 1) || x.i - y.i), nth = bots.indexOf(a), at = (x, z, r, rm) => H.some(h => h.room === rm && hyp(h.x - x, h.z - z) < r), post = id => Post.go(a, id), due = (id, from, s) => nth === 0 && !Post.who(id) && left_(id, from) > (none ? 3 : s);
  const fetch = it => ({ room: it.room, x: it.x, z: it.z, r: .55, act: q => { if (!G.items.includes(it)) return; if (Bag.free(q) < 0) { const i = q.inv.findIndex(o => o && ITEMS[o.k].type !== 'key'); if (i < 0) return; drop(q.room, q.x + .3, q.z + .3, q.inv[i].k, q.inv[i].n); q.inv[i] = null; } Act.set(q, 'work', { dur: .5, done: 'pick', args: [it.id], pose: it.y > .5 ? 'use' : 'low', snd: null }); } }), loose = k => G.items.find(i => i.k === k && !i.hide), late = (k, s) => { const t = V['j_' + k] ?? (V['j_' + k] = G.t); return G.t - t > (none ? 2 : s); };
  const todo = (T, now) => { const q = T.b || (T.at ? T.at(F, V, a) : [T.x, T.z]); return q && { room: T.r || a.room, x: q[0], z: q[1], r: .45, now, act: w => { if (w.st === 'free') doIt_(w, T); } }; }, T_ = d => TODO_.find(T => T.d === d);
  if (F.gone || a.st !== 'free' && a.st !== 'man') return null;
  /* --- with a clock running --- */
  if (F.alarm) {
    if (F.landed) { if (none || G.party.some(p => p.saved) || H.every(h => h.room === 'e_roof' && hyp(h.x - HDOOR_[0], h.z - HDOOR_[1]) < 5) || V.clock && V.clock.t < 40) return { room: 'e_roof', x: HDOOR_[0], z: HDOOR_[1] - .15, r: .8, now: 1, act: q => Script.leave(q) }; return null; }
    if (F.bit && !F.cured && holder(a, 'ampc') && theo_() && theo_().room === a.room && late('cure', 14) && nth === 0) { const t = theo_(); return { room: a.room, x: t.x, z: t.z, r: t === a ? 9 : 1.1, now: 1, act: w => { if (w.st === 'free') doIt_(w, T_('cure')); } }; }
    if (!F.called && nth === 0 && (near_('e_tank') || none) && late('lift', 9) && Boss.room(a, 4.6, -4.75, 1.2)) return todo(T_('lift'), 1);
    if (F.liftin && a.room !== 'e_roof' && (none || near_('e_roof') || V.clock && V.clock.t < 120)) return { room: 'e_roof', x: 5.4, z: .6, r: 1.6, now: 1 };
    if (a.room === 'e_roof' && F.apexup && !F.apexdead) {
      const A = apx_(), mine = V.cabP === a.i + 1; if (A && mine) { if (['stagger', 'down'].includes(A.st) && A.t < (A.dur || 3) - .7) return { room: 'e_roof', x: A.x, z: A.z, r: 1.55, now: 1, act: w => { if (w.st === 'free' && V.cabP === w.i + 1) Act.work(w, .6, 'hook', [], { snd: 'clank' }); } }; if (V.slT < 2.2 && dist2(a, A) > 5) return { room: 'e_roof', x: A.x + (a.x - A.x) * .6, z: A.z + (a.z - A.z) * .6, r: .9, now: 1 }; return null; }
      if (A && !V.cabP && !F.hooked && nth === 0 && late('cab', 22) && Boss.room(a, 4.5, -3.45, .8)) return todo(T_('cab_'), 1);
    }
    return null;
  }
  if (nth < 0) return null;
  /* --- the benches, when nobody has touched them for a while --- */
  for (const [id, t] of [['e_clock', V.wgtT], ['e_orch', V.owhT], ['e_drain', V.keyT], ['e_vine', V.vineT], ['e_board', V.powT], ['e_discs', V.disT], ['e_spin', V.ampT], ['e_safe', 0]]) { const P = Post.def(id); if (!P || P.ok && !P.ok(F, V) || id === 'e_vine' && leftPl(F)) continue; if ((near_(P.room) || none) && due(id, t, id === 'e_drain' ? 30 : id === 'e_safe' ? 75 : 40)) { const j = post(id); if (j) return j; } }
  if (nth) return null;
  /* --- things that have to be picked up --- */
  for (const k of ['clockwt', 'cstag', 'owheel', 'cwolf', 'drainkey', 'cheron', 'cmoth', 'smokekey', 'bathkey', 'edisc', 'amp', 'ampc', 'labpass']) { const it = loose(k); if (it && (a.room === it.room || none) && (none || near_(it.room)) && !at(it.x, it.z, 2.0, it.room) && late('i' + k, k === 'clockwt' ? 40 : 12)) return fetch(it); }
  /* --- and things that have to be done --- */
  for (const T of TODO_) { if (!T.bot || !T.r || !(near_(T.r) || none) || !T.ok(F, V, a) || T.need && !holder(a, T.need) || T.can && !T.can(a)) continue; if (at(T.x, T.z, 1.5, T.r)) { V['j_' + T.d] = G.t; continue; } if (late(T.d, T.bot)) { const j = todo(T); if (j) return j; } }
  return null;
}
