/* ---------- the station, second half: what hands do, and what follows ----------
   the same form as in act one: d what happens, r x z where, q from how far, ok when, b where somebody stands to do it, bot how long a companion waits before doing it himself */
const FROZE_ = [-2.15, -8.15], HTERM_ = [4.35, 1.66], HSCR_ = [4.35, 2.855], HSLOT_ = [1.30, -7.86], HBELT_ = [3.35, 2.15], HRADIO_ = [-4.3, 4.0];
/* [along, across, up]: the shelf with Venus on it, the Chief's open case; and how the mirror lies in a dead man's lap */
const VSHELF_ = [2.82, -3.02, 1.37], GCASE_ = [2.36, 2.54, .40], FMIR_ = [-2.10, .36, -7.86, .95, .12, 0];
const worldOf_ = p => { const F = G.flags; for (const k of HWR_) if (!F['in_' + k] && holder(p, k)) return k; return null; };
/* or somebody has it who is not here */
const farWorld_ = p => { for (const k of HWR_) if (!G.flags['in_' + k]) { const a = G.party.find(a => a !== p && alive(a) && a.room !== p.room && a.inv.some(i => i && i.k === k)); if (a) return [a, k]; } return null; };
const HTODO_ = [
  /* --- under the planets --- */
  { d: 'h_stand', r: 'p_hall', x: 1.70, z: 2.20, b: [1.70, 2.88], q: 1.4, pri: .15, ok: (F, V, p) => !F.orrgo && !F.below && wIn_(F) < 3 && !worldOf_(p) && (!F.stand || !!farWorld_(p)), l: 'Look at the brass stand', s: .6, o: { snd: null }, bot: 14 },
  { d: 'h_world', r: 'p_hall', x: 1.70, z: 2.20, b: [1.70, 2.88], q: 1.45, pri: 1.0, ok: (F, V, p) => !F.orrgo && !F.below && !!worldOf_(p), l: p => `Put ${ITEMS[worldOf_(p)].n.replace('Small ', '')} in its cup`, s: .8, o: { snd: 'clank' }, bot: 9, mate: F => wIn_(F) !== 1 || F.dome /* the second one is not for her to do */ },
  /* --- the break room, the armoury --- */
  { d: 'h_bolts', r: 'p_break', x: 3.10, z: .70, b: [2.70, .70], q: 1.2, pri: .40, ok: F => !F.open_p_cells2, l: 'Draw the bolts', s: 1.2, o: { pose: 'turn', snd: 'latch' } },
  { d: 'h_rack', r: 'p_arms', x: -.35, z: 3.25, b: [-.35, 2.70], q: 1.35, ok: F => !F.rtaken, l: 'Take the riot gun', s: .9, o: { snd: 'clank' } },
  { d: 'h_cage', r: 'p_arms', x: 2.90, z: -3.10, b: [2.80, -2.25], q: 1.5, ok: F => !F.cageo, need: 'cagekey', no: 'EVIDENCE. A padlock the size of your fist. At the back, on a shelf, there is something small and yellow.', l: p => holder(p, 'cagekey') ? 'Open the evidence cage' : 'Look at the evidence cage', s: 1.0, o: { snd: 'unlock' }, bot: 12 },
  /* --- the cells, when the lady has come in by the front instead --- */
  { d: 'h_sat', r: 'p_cells', x: -2.25, z: -4.75, b: [-1.50, -4.75], q: 1.35, ok: F => F.kfirst && F.cell3 && !F.satgot, l: 'Go through his pockets', s: 1.2, o: { pose: 'low', snd: null }, bot: 8 },
  /* --- the squad room --- */
  { d: 'h_cole', r: 'p_squad', x: 5.55, z: -3.80, b: [4.95, -3.75], q: 1.3, ok: F => !F.cole, l: 'Go through the detective’s pockets', s: 1.5, o: { pose: 'low', snd: null }, bot: 30 },
  { d: 'h_radio', r: 'p_squad', x: HRADIO_[0], z: HRADIO_[1], b: [-4.3, 3.35], q: 1.3, ok: F => F.surge && !F.pf && !F.fuse, l: 'Take the fuse out of the radio', s: 1.6, o: { pose: 'turn', snd: 'tick' }, bot: 14 },
  { d: 'h_gcase', r: 'p_chief', x: GCASE_[0], z: GCASE_[1], b: [2.30, 1.85], q: 1.3, ok: F => !F.gcase, l: 'Look in the open case', s: .8, o: { snd: null } },
  /* --- under the rotunda --- */
  { d: 'h_up', r: 'p_lift', x: 1.05, z: 7.80, b: [1.05, 7.20], q: 1.25, pri: .35, ok: F => F.floor && !F.below, l: 'Bring the floor up', s: .8, o: { snd: 'switch' }, bot: 6 },
  { d: 'h_card', r: 'p_lift', x: 1.45, z: 1.20, b: [.80, 1.35], q: 1.35, ok: F => !F.scgot, l: 'Go through his pockets', s: 1.3, o: { pose: 'low', snd: null }, bot: 10 },
  { d: 'h_call', r: 'p_lift', x: HSLOT_[0], z: HSLOT_[1], b: [1.15, -7.25], q: 1.3, pri: .40, ok: F => !F.called, need: 'scard', no: 'A slot, and a red lamp, and a drawing of a hand putting a card into a slot, in case you had not thought of it.', l: p => holder(p, 'scard') ? 'Call the lift' : 'Look at the slot', s: .8, o: { snd: 'scan' }, bot: 12 },
  /* --- the Undercroft --- */
  { d: 'h_ask', r: 'n_ctrl', at: (F, V, p) => { const k = kira_(); return k && k !== p && k.ctl === 'ai' && k.room === 'n_ctrl' && k.st === 'free' && hyp(k.x - HTERM_[0], k.z - HTERM_[1]) < .8 ? [k.x, k.z] : null; }, q: 1.5, pri: .3, ok: F => F.netpow && !F.kfirst, l: 'Talk to Kira', go: q => Post.take(q, 'kterm') },
  { d: 'h_bmir', r: 'n_spine', x: 2.37, z: -11.72, b: [1.60, -11.72], q: 1.3, pri: 1.0, ok: F => !F.bmir, need: 'smirror', no: 'A black table, a lamp, and little mirrors on pegs. One of the pegs is empty, and there is a clean round place where something has been lifted off it.', l: p => holder(p, 'smirror') ? 'Stand the mirror on its peg' : 'Look at the table of mirrors', s: 1.0, o: { snd: 'switch' }, bot: 9 },
  { d: 'h_mir', r: 'n_cold', x: FROZE_[0], z: FROZE_[1] + .25, b: [FROZE_[0] + .15, FROZE_[1] + .95], q: 1.3, ok: F => !F.mirgot, l: 'Take the mirror out of his hand', s: 1.4, o: { pose: 'low', snd: 'crack' }, bot: 15 },
  ...[0, 1].map(i => ({ d: 'h_cock', a: [i], r: 'n_cold', x: COCK_[i][0], z: COCK_[i][1] + .38, b: [COCK_[i][0], COCK_[i][1] + .95], q: 1.35, ok: (F, V) => !F.hole && G.t - V.nh[i] > NHT + 2.5, l: 'Open the frost cock', s: .45, o: { pose: 'turn', snd: 'steam' } })),
  { d: 'h_drop', r: 'n_cold', x: LEVER_[0], z: LEVER_[1] - .2, b: [LEVER_[0], LEVER_[1] + .45], q: 1.35, pri: .2, ok: F => F.coldboss && !F.hole && !(F.blk0 && F.blk1), l: 'Pull the lever', s: .4, o: { pose: 'pull', snd: null } },
  /* --- the railway --- */
  { d: 'h_air', r: 'p_train', x: HBELT_[0], z: HBELT_[1], b: [2.72, 2.15], q: 1.3, ok: F => !F.airon, l: 'Start the compressor', s: 1.6, o: { pose: 'pull', snd: 'engine' }, bot: 9 },
  { d: 'h_belt', r: 'p_train', x: HBELT_[0], z: HBELT_[1], b: [2.72, 2.15], q: 1.4, pri: 1.0, ok: (F, V) => F.airon && !F.air && V.belt === 1, l: 'Put the belt back on', s: 1.3, o: { pose: 'turn', snd: 'clank' }, bot: 1.2 },
  { d: 'h_board', r: 'p_train', x: -1.55, z: -2.80, b: [-1.0, -2.8], q: 1.5, pri: .5, ok: (F, V) => F.air && F.train && !(V.waitT > 0), l: 'Get on the train', go: q => Script.leave(q) }
];

Object.assign(DONE, {
  h_stand(p) { const F = G.flags, q = farWorld_(p); if (F.stand && q) return tell(p, `${q[0].c.short} has ${ITEMS[q[1]].n.replace('Small ', '')}. ${q[0].c.short} is not here.`, 3); F.stand = 1; tell(p, 'Three small cups, for three small worlds: VENUS, MARS, SATURN. They are all empty. There is a brass line in the floor, and it runs from under your feet to the middle of the room.', 6); haleGoal(); },
  h_world(p) {
    const F = G.flags, k = worldOf_(p); if (!k) return; const h = holder(p, k); if (h !== p) say(h, 'I have that. Here.', 1.6); if (!spend(h, k)) return; F.stand = F['in_' + k] = 1; const n = wIn_(F); sfx('clank', p, 1.1); sfx('creak', at3_('p_hall', 0, 0, 5), 1.2); haleGoal();
    if (n === 1) return tell(p, `It drops into its cup. High over your head ${k === 'saturn' ? 'something with a ring round it' : 'something the size of a football'} turns a little way, to see who it was.`, 5);
    if (n === 2 && !F.dome) { F.dome_ = 1; return after(.9, 'h_dome'); } if (n > 2) { tell(p, 'All three of them have their weights. The crank takes hold of something.', 3); if (p.ctl !== 'ai' && !F.orrgo && (F.dome || !F.dome_)) after(.2, 'post', p.i, 'p_orr'); }
  },
  h_bolts(p) { const F = G.flags; if (F.open_p_cells2) return; unlock('p_cells2'); sfx('unlock', p, 1.1); tell(p, 'Two bolts, top and bottom. It smells of disinfectant on the other side.', 3); },
  h_picksafe(p) { const s = Bench.own('p_safe'); void s; Late.h_safe(p.i); },
  h_rack(p) { const F = G.flags; if (F.rtaken) return; F.rtaken = 1; sfx('latch', p, 1.1); gift_(p, 'riot', 5); tell(p, 'A riot gun, with five in it. The card beside it wants a name, and a time. You put HALE.', 4.5); haleGoal(); },
  h_cage(p) { const F = G.flags; if (F.cageo || !spend(p, 'cagekey')) return; F.cageo = 1; G.v.cageT = G.t; sfx('chain', p, .8); sfx('creak', p, .9); drop('p_arms', VSHELF_[0], VSHELF_[1], 'venus', 1, { id: 'hk_venus', y: VSHELF_[2] }); tell(p, 'Boxes, with years on them. On the middle shelf there is a brass ball no bigger than an egg, with a ticket on it.', 4); haleGoal(); },
  h_sat(p) { const F = G.flags; if (F.satgot) return; F.satgot = 1; sfx('pick', p); gift_(p, 'saturn'); tell(p, 'He has it in his fist. Somebody gave it to him to hold, and told him that it was worth something.', 4.5); },
  h_cole(p) {
    const F = G.flags, f = G.foes.find(f => f.cole && f.st !== 'dead'); if (F.cole) return; F.cole = 1; sfx('pick', p); gift_(p, 'chiefkey'); tell(p, 'It is not in his pockets. It is in his sock. He had not told anybody, and he had written down that he had not told anybody.', 5.5); if (f && f.st === 'seat') after(DF().set ? 1.5 : 4, 'h_wake', f.id);
  },
  h_radio(p) { const F = G.flags; if (F.pf) return; F.pf = 1; sfx('snap', p, .7); sfx('radio', p, .9); gift_(p, 'pfuse'); after(.8, 'voice', 'The radio', '…four to dispatch. Four to dispatch. They are all just standing in the—', 3.4); },
  h_gcase(p) { const F = G.flags; if (F.gcase) return; F.gcase = 1; const n = Math.max(1, Math.round(2 * DF().loot)); gift_(p, 'heavy', n); tell(p, 'There is only the shape of it, in blue velvet, and it is a large one. He has left some of the rounds.', 4.5); },
  /* --- under the rotunda --- */
  h_up(p) {
    const F = G.flags, V = G.v, late = G.party.find(a => a !== p && alive(a) && a.room !== 'p_lift'); if (F.below) return; if (late) return tell(p, `${late.c.short} is still up there.`, 2.5);
    F.below = 1; F.orrgo = F.floor = 0; V.orgT = undefined; delete F.open_p_down; mark('floorup'); sfx('chain', at3_('p_lift', 0, 7.9), 1.4); sfx('slam', at3_('p_lift', 0, 7.9), 1.1); Fx.go('quake', 'p_lift', .5); for (const a of us_()) tell(a, 'The boards go back up, one after another, and the light goes with them. Somewhere over your head something heavy walks out onto the star, and stops.', 5.5); haleGoal();
  },
  h_card(p) { const F = G.flags; if (F.scgot) return; F.scgot = 1; sfx('pick', p); gift_(p, 'scard'); F.scard = 1; tell(p, 'A black card. No name, and no photograph. Whoever sent him did not expect to be asked about him.', 4.5); const f = G.foes.find(f => f.room === 'p_lift' && f.sleep && f.st === 'slump'); if (f && DF().set) { f.hunt = 1; f.alert = 2.2; } haleGoal(); },
  h_call(p) { const F = G.flags, V = G.v; if (F.called || !spend(p, 'scard')) return; F.called = 1; V.liftT = hLiftT_(); V.liN = 0; V.luN = 0; sfx('bell', p, .8); sfx('engine', at3_('p_lift', 0, -8.6), .8); tellAll('The lamp goes green. A long way down, something takes the weight of a rope.', 4); haleGoal(); },
  /* --- the Undercroft --- */
  h_bmir(p) { const F = G.flags; if (F.bmir || !spend(p, 'smirror')) return; F.bmir = 1; G.v.ligT = G.t; sfx('clank', p, .5); tell(p, 'It stands up on the empty peg as if it had been made for it. It was.', 3); haleGoal(); if (F.blamp && p.ctl !== 'ai') after(.15, 'post', p.i, 'n_light'); },
  h_mir(p) { const F = G.flags; if (F.mirgot) return; F.mirgot = 1; G.v.mirT = G.t; sfx('crack', p, .9); gift_(p, 'smirror'); tell(p, 'His fingers come away with it, two of them. He had carried it in here and sat down with it, so that nobody could leave.', 5); haleGoal(); after(F.enfdead ? 9999 : 2.6, 'h_cold'); },
  h_cock(p, i) { const V = G.v, F = G.flags; if (F.hole || G.t - V.nh[i] < NHT + 2.5) return; V.nh = V.nh.map((v, n) => n === i ? G.t : v); sfx('frost', p, 1.4); if (!F.cocksaid) { F.cocksaid = 1; tell(p, 'It comes out white, and it makes the noise that a kettle would make if it hated you. Nothing that stands in that is going to go on walking.', 4.5); } },
  h_drop(p) {
    const F = G.flags, V = G.v, e = enf_(); V.lvT = G.t; const i = [0, 1].find(i => { const [x, z] = jetAt(i); return !F['blk' + i] && e && e.room === 'n_cold' && e.soft > 1.2 && hyp(e.x - x, e.z - z) < 1.9; }); sfx('clank', p, 1.3); if (i === undefined) return tell(p, 'It moves an inch, and no further. It can tell that there is nothing cold underneath.', 3);
    const [x, z] = jetAt(i); F['blk' + i] = 1; V.bk = V.bk.map((v, n) => n === i ? G.t : v); V.bkI = p.i; Object.assign(e, { x, z, st: 'stagger', t: 0, dur: 6 }); e.soft = Math.max(e.soft, 6); sfx('chain', at3_('n_cold', x, z, 5), 1.6); after(.50, 'h_block', i);
  },
  /* --- the railway --- */
  h_air(p) { const F = G.flags, V = G.v; if (F.airon) return; F.airon = 1; V.airT = 0; V.belt = 0; V.beltT = 0; V.wvT = 4; V.wvN = 0; sfx('engine', at3_('p_train', 3.9, 2.15), 1.6); noiseAt(p, 30); tellAll('It catches, and it bangs, and it does not mind who hears it. The needle comes up off its pin.', 4.5); haleGoal(); },
  h_belt(p) { const V = G.v; if (V.belt !== 1) return; V.belt = 0; V.beltT = 0; sfx('engine', at3_('p_train', 3.9, 2.15), 1.5); V.bkd = (V.bkd || 0) + 1; }
});

/* the wheel in the cells has been turned with these bars out: bit 0 and 1 the first two doors, 2 the lady's, 3 the tank */
function cellsGo_(p, x) {
  const F = G.flags, V = G.v; let n = 0; for (const i of [0, 1, 3]) if (x & 1 << i && !F['gate' + i]) { F['gate' + i] = 1; n += cellOut_(i, .2); }
  if (x & 4) F.gate2 = 1; sfx('unlock', at3_('p_cells', -1.5, 1.4), 1.3); if (!n) return; V.cdw = 1; sfx('slam', at3_('p_cells', 0, -2), 1.3); Fx.go('quake', 'p_cells', .5); if (p.stn) Post.leave(p); const k = npc('kira'); tell(p, x & 4 ? 'The third one opens. It is not the only one.' : n > 2 ? 'That was the tank.' : 'That was not the third one.', 3); if (k) after(1.1, 'npcSay', 'kira', x & 4 ? 'Thank you. Oh.' : 'No. The other one.');
}
/* whoever was behind it is not behind it any more */
function cellOut_(i, d = 0) { let n = 0; for (const f of G.foes) if (f.pen && f.cell === i && f.st !== 'dead') { f.pen = f.push = 0; f.sleep = 0; f.hunt = 1; f.st = 'idle'; f.t = 0; f.alert = 0; f.cool = 1; n++; after(d + .3 * n, 'h_wake', f.id); } return n; }

/* ---------- the sergeant ---------- */
function hTanner_(k, q) {
  const F = G.flags, V = G.v; if (F.tal) return; const f = G.foes.find(f => f.tann && f.st !== 'dead'), n = npc('tanner'); if (k === 'shoot') { const g = q && q.inv.find(i => i && ITEMS[i.k].type === 'gun' && ITEMS[i.k].ammo === 'rounds' && i.n > 2); if (g) g.n = Math.max(0, g.n - 3); for (const t of [0, .16, .33]) after(t, 'sfxAt', 'shot', q.i, 1); if (f) killFoe(f, q, 1); }
  if (k === 'pull' && q) hurtPerson(q, 10, 0, f || q, { force: 1, quiet: 1 }); F.tal = k === 'shut' ? 'out' : 'in'; if (F.tal === 'in') mark('tanner'); after(k === 'shoot' ? .7 : .15, 'h_inside', q ? q.i : 0, k);
}
/* the hand, or the case */
function hFell_(k, q) {
  const F = G.flags; if (F.fell) return; F.fell = k === 'case' ? 'case' : 'hand'; const go = () => {
    if (q && q.st === 'work') Act.set(q, 'free');
    const a = kira_(); F.coldend = 1; if (a) { for (const i of a.inv) if (i) drop('n_cold', rr(-.9, .9), -1.9 + rr(-.3, .5), i.k, i.n); a.inv = a.inv.map(() => null); a.by = null; a.stn = 0; a.tr = null; Act.set(a, 'gone'); a.left = 1; a.fell = 1; }
    if (F.fell === 'case' && q) gift_(q, 'gcase'); sfx('splash', at3_('n_cold', 0, -3.5), .6); haleGoal(); after(2.2, 'tellP', q ? q.i : 0, F.fell === 'case' ? 'It is a steel case, about the size of a lunch box. GENESIS-G, 1 OF 2. It is very cold, and it does not rattle.' : 'You cannot see the bottom. After a while there is a splash, and it is a long way down, and a long way off.', 5.5);
  }; Scene.play(F.fell, go);
}

/* ---------- what follows ---------- */
Object.assign(Late, {
  h_wake(id) { const f = G.foes.find(f => f.id === id); if (!f || f.st === 'dead') return; f.sleep = 0; f.hunt = 1; wakeFoe(f); sfx(pick(['moan', 'hiss']), f, 1); },
  /* --- the yard --- */
  h_van() {
    const F = G.flags, V = G.v, s = DF().set; if (F.vanopen) return; F.vanopen = 1; V.yd = 0; V.vr = 0; const at = at3_('p_yard', -5, 1.5); sfx('slam', at, 1.7); sfx('snarl', at, 1.5); Fx.go('quake', 'p_yard', .7);
    const k = Math.max(1, [1, 2, 2, 3][s] + Math.min(0, mob())); for (let i = 0; i < k; i++) newFoe('lurcher', 'p_yard', -5.3 + i * .55, 1.75 + i * .2, { yaw: .6 - i * .5, hunt: 1, hp: [38, 44, 48, 52][s], mhp: 52 }); sees_('p_yard', 'The back of the dog van comes open from the inside.', 2.5); haleGoal();
  },
  h_ydoor() { const F = G.flags, V = G.v, n = npc('tanner'); if (F.ydoor) return; F.ydoor = 1; V.tdT = 0; sfx('slam', at3_('p_yard', -6, 5.4), 1.4); if (n) { Object.assign(n, { st: 'free', t: 0, yaw: PI - .5, x: -5.5, z: 4.72, hail: 1, dl: 'p_yard' }); } after(.2, 'voice', 'Tanner', 'That’s it! That’s got it! Inside, son, come on!', 3); haleGoal(); },
  h_tanner(i) {
    const F = G.flags, V = G.v; if (F.tnS || F.tal) return; F.tnS = 1; V.tnI = i; Scene.play('tanner', () => {
      const q = G.party[i], n = npc('tanner'); if (!q || !n) return; G.foes = G.foes.filter(f => f.room !== 'p_yard' || f.pen || f.ty !== 'lurcher' || hyp(f.x + 5.5, f.z - 4.6) > 2.6); Object.assign(n, { x: -5.55, z: 4.75, yaw: PI - .5 });
      const f = newFoe('lurcher', 'p_yard', -5.2, 4.05, { yaw: -.5, st: 'grab', hp: 60, mhp: 60, tann: 1 }); f.grab = n; Object.assign(n, { st: 'held', by: f, t: 0 }); if (q.room === 'p_yard') { Object.assign(q, { x: -4.35, z: 3.7, yaw: Math.atan2(-1.1, .9) }); if (q === G.me) Cam.room = ''; } for (const a of G.party) if (a.by) release(a.by);
      const g = q.inv.find(i => i && ITEMS[i.k].type === 'gun' && ITEMS[i.k].ammo === 'rounds' && i.n > 2); Choice.ask('tanner', 'It has him by the sleeve.', [['pull', 'Pull him in'], ...(g ? [['shoot', 'Shoot it']] : []), ['shut', 'Shut the door']], 4.5, 'shut');
    });
  },
  /* nobody came. He held it open for as long as he could */
  h_tlost() { const F = G.flags, n = npc('tanner'); if (F.tal) return; F.tal = 'out'; if (n) { sfx('hurtm', n, 1.4); sfx('snarl', n, 1.4); Fx.go('splash', 'p_yard', n.x, 1, n.z, [.24, .02, .012], 20); Fx.go('mark', 'p_yard', n.x, n.z, .6); n.st = 'gone'; } sees_('p_yard', 'He stops calling. The door is still open.', 3.5); haleGoal(); },
  h_inside(i, k) {
    const F = G.flags, V = G.v; if (F.inside) return; F.inside = 1; const q = G.party[i] || us_()[0]; let j = 0; for (const a of G.party) if (alive(a)) { a.by = null; bring_(a, 'p_lock', [-1.0, -.2, -1.9, .4][j], [-1.9, -1.6, -1.5, -1.2][j], 0); if (a.st === 'down') { Act.set(a, 'free'); a.hp = Math.max(a.hp, a.mhp * .3); } j++; } G.foes = G.foes.filter(f => f.room !== 'p_yard'); delete F.open_p_yard; F.in1_p_lock = 1; G.view = 'p_lock'; const at = at3_('p_lock', -1, -3.4); sfx('slam', at, 1.8); after(.5, 'sfx', 'bang', 'p_lock', -1, -3.4, 1.4); Fx.go('quake', 'p_lock', .6); const n = npc('tanner'); { const q = G.npcs.find(q => q.id === 'tanner'); if (q) q.dl = 0; }
    if (F.tal === 'in' && n) { Object.assign(n, { room: 'p_lock', x: -2.55, z: -2.98, yaw: .15, y: 0, st: 'slumped', rest: 'slumped', t: 0, by: null, to: null, tr: null, path: null, sp: 0 }); Fx.go('mark', 'p_lock', -2.4, -2.6, .4); if (k === 'pull') { const f = newFoe('lurcher', 'p_lock', .9, -2.3, { yaw: PI, hunt: 1, hp: 40, mhp: 52, st: 'idle' }); f.cool = 1.4; tell(q, 'You have him, and you have the door. You also have one of the dogs.', 3.5); } else tell(q, 'You get him in by the collar. The door goes home behind you, and stays there.', 3.5); after(3.8, 'npcSay', 'tanner', 'I’m all right. I’m only sitting down.'); }
    else { if (n) n.st = 'gone'; sfx('scrab', at, 1.2); after(1.6, 'sfx', 'scrab', 'p_lock', -1, -3.4, 1); tell(q, k === 'late' ? 'You shut it behind you. It sticks. His keys are in your side of it.' : 'It goes on for a little while, on the other side. Then it does not. His keys are in your side of the door.', 5); F.akey = 1; after(1.2, 'h_keys', q.i); }
    haleGoal(); after(.1, 'goal_');
  },
  h_keys(i) { const q = G.party[i]; if (q) { sfx('chain', q, .7); gift_(q, 'armkey'); haleGoal(); } },
  npcSayT(id, s, t) { const n = npc(id); if (n) say(n, s, t); },
  /* --- the big hall --- */
  h_hall() { const F = G.flags; if (F.hall) return; F.hall = 1; F.in1_p_hall = 1; Scene.play('hall', () => { haleGoal(); for (const a of us_()) if (a.room === 'p_hall') tell(a, 'Doors on every side. Under the planets there is a brass stand, and a brass line in the floor.', 4.5); }); },
  /* --- the break room --- */
  h_safe(i) { const F = G.flags; if (F.safe) return; F.safe = 1; mark('safe'); const at = at3_('p_break', 2.8, -1.25); sfx('unlock', at, 1.2); sfx('creak', at, .8); drop('p_break', 2.46, -1.0, 'cagekey', 1, { id: 'hk_cage' }); drop('p_break', 2.38, -1.62, 'rounds', lootN(8, 4), { id: 'hk_r' }); if (DF().set < 3) drop('p_break', 2.10, -1.32, 'card', 1, { id: 'hk_c' }); sees_('p_break', 'A key with EVIDENCE on it, half a box of rounds, and somebody’s lunch.', 4); haleGoal(); },
  /* --- the cells --- */
  h_cell3(i) {
    const F = G.flags, V = G.v; if (F.cell3) return; F.cell3 = F.gate2 = 1; const p = G.party[i] || us_()[0]; if (p && p.stn) Post.leave(p); if (!V.cdw) mark('clean'); sfx('slide', at3_('p_cells', -.5, -4.5), 1.4); sfx('clank', at3_('p_cells', -.5, -5), 1.5);
    if (F.kfirst) { haleGoal(); return p && tell(p, 'The third one. Nobody comes out of it.', 3); }
    const loud = G.foes.some(f => f.room === 'p_cells' && f.hunt && f.st !== 'dead'), go = () => {
      const q = G.party[i] || us_()[0], a = Game.join('kira', 'p_cells', .15, -3.7, .2); if (a) { const i = a.inv.findIndex(i => i && i.k === 'revolver'); a.eq = i < 0 ? 'own' : i; } else { const n = npc('kira'); if (n) n.st = 'gone'; } F.kira = 1; mark('kira'); if (q) { gift_(q, 'saturn'); say(a || q, 'Somebody has been taking the planets off that machine. I thought that I would take one too, in case it mattered.', 5.5); } haleGoal();
    }; if (loud) go(); else Scene.play('kira', go);
  },
  /* --- through the roof --- */
  h_dome() {
    const F = G.flags, V = G.v; if (F.dome) return; if (!here_('p_hall')) return after(1, 'h_dome'); Scene.play('dome', () => {
      F.dome = 1; V.knock = 0; const s = DF().set; for (const a of G.party) if (a.st === 'man') Post.leave(a); let n = 0; for (const a of G.party) if (alive(a) && a.room === 'p_hall') { bring_(a, 'p_hall', [-.3, .8, -1.4, 1.9][n], [5.5, 5.7, 5.3, 5.2][n], PI); n++; } for (const f of G.foes) if (f.room === 'p_hall' && f.st !== 'dead' && hyp(f.x, f.z) < 2.6) killFoe(f, null, 1);
      const f = newFoe('enforcer', 'p_hall', 0, -.2, { yaw: 0, keep: 1, back: .62, downT: 42, st: 'chase' }); Object.assign(f, { lull: [7, 5, 3.5, 2.5][s] * (alone_() ? 1.25 : 1), known: 0, think: 0 }); sfx('glass', at3_('p_hall', 0, 0), 1.8); Fx.go('quake', 'p_hall', 1.4); Fx.go('bits', 'p_hall', 0, 1.2, 0, [.6, .7, .8], 40); V.orl = 1; tellAll('The way out is under it.', 2.5); after(6, 'h_surge'); haleGoal();
    });
  },
  h_surge() { const F = G.flags, V = G.v; if (F.surge) return; F.surge = 1; V.sgT = 0; for (const r of ['p_hall', 'p_squad', 'p_arms', 'p_break', 'p_cells', 'p_chief', 'p_lock']) Fx.go('flick', r, 2.4); sfx('power', null, 1.3); sfx('switch', null, 1); tellAll('Every light in the building goes out, and about half of them think better of it.', 4.5); after(5.2, 'h_surge2'); },
  h_surge2() { if (G.flags.fuse || G.flags.floor) return; sfx('creak', null, 1.3); tellAll('Somewhere at the back a steel shutter drops an inch, and holds. The fuses are in the break room.', 5); },
  /* --- what had no current --- */
  h_shut() { const F = G.flags; if (F.shutgone) return; F.shutgone = 1; const k = [3, 4, 5, 6][DF().set] + Math.min(1, Math.max(-1, mob())); sfx('shutter', at3_('p_squad', -1, -4.4), 1.9); sfx('smash', at3_('p_squad', -1, -4.4), 1.6); Fx.go('quake', 'p_squad', 1); for (let i = 0; i < k; i++) newFoe('walker', 'p_squad', [-3.9, -1.3, 1.3, -2.6, .1, 2.6][i], -3.9 + (i > 2 ? .5 : 0), { yaw: rr(-.5, .5), hunt: 1, pace: rr(.62, .85), st: 'idle' }); tellAll(here_('p_squad') ? 'The shutters come down all at once, outwards, and take the glass with them.' : 'A long crash, from the back of the building, and then a good many feet.', 4); },
  h_tank() { const F = G.flags, V = G.v; if (F.tankout) return; F.tankout = 1; for (const i of [0, 1, 3]) if (!F['gate' + i]) { F['gate' + i] = 1; cellOut_(i, .4 + i * .3); } sfx('slam', at3_('p_cells', 1, -1), 1.8); tellAll(here_('p_cells') ? 'The bars slide back, all of them, very smoothly, by themselves.' : 'Under the floor, one after another, the cell doors open. It is a smooth sound. They have been looked after.', 4.5); },
  /* --- three worlds in a line --- */
  h_line(i) {
    const F = G.flags, V = G.v; if (F.orrgo) return; for (const a of G.party) if (a.stn === 'p_orr') Post.leave(a); F.orrgo = 1; V.orgT = G.t; mark('line'); let n = 0; for (const a of G.party) if (a.room === 'p_hall' && alive(a) && hyp(a.x, a.z) < 2.0) { bring_(a, 'p_hall', [.2, 1.2, -1][n % 3], 2.9, PI); n++; } for (const f of G.foes) if (f.room === 'p_hall' && f.st !== 'dead' && hyp(f.x, f.z) < 2.1) { const q = Math.atan2(f.x, f.z); f.x = Math.sin(q) * 2.3; f.z = Math.cos(q) * 2.3; f.path = null; } const e = enf_(); if (e && e.room === 'p_hall' && !['down', 'rise'].includes(e.st)) { e.st = 'stagger'; e.t = 0; e.dur = 3.2; }
    sfx('chain', at3_('p_hall', 0, 0), 1.6); Scene.play('line', () => { V.orgT = G.t - 9; F.floor = 1; unlock('p_down'); sfx('clank', at3_('p_hall', 0, 0), 1.3); haleGoal(); });
  },
  h_liftin() { const F = G.flags; if (F.liftin) return; F.liftin = 1; unlock('p_cage1'); const at = at3_('p_lift', 0, -7.9); sfx('bell', at, 1.6); sfx('slide', at, 1.3); tellAll('The lift is here. It has been somewhere wet.', 3); haleGoal(); },
  h_ride() {
    const F = G.flags, V = G.v; if (F.ridden) return; F.ridden = 1; if (!F.rtaken) mark('rack'); F.open_p_cage1 = 0; delete F.open_p_cage1; for (const a of G.party) if (a.stn === 'lever') Post.leave(a); unlock('p_cage2'); sfx('bell', at3_('p_cage', 0, -2.4), 1.4); sfx('slide', at3_('p_cage', 0, -2.4), 1.2); Fx.go('quake', 'p_cage', .5); tellAll('It stops so gently that you go on holding the lever.', 3.5);
    const e = enf_(); if (e) { if (e.grab) release(e); Object.assign(e, { room: 'p_hall', x: 0, z: -4.9, y: 0, st: 'away', tr: null, trail: null, path: null, tg: null }); } F.orrgo = F.floor = 0; F.below = 1; delete F.open_p_down; haleGoal();
  },
  /* --- the current comes back --- */
  h_net(i) { const F = G.flags, V = G.v; if (F.netpow) return; F.wired = F.netpow = F.blamp = 1; V.npT = V.ligT = G.t; mark('wires'); sfx('power', null, 1.4); [5, 4, 2, 1].forEach((n, j) => after(.5 + j * .7, 'h_lamp', n)); tellAll('It comes back from the far end, one lamp after another, like somebody walking towards you and switching them on.', 5); for (const f of G.foes) if (f.room === 'n_spine' && f.sleep && f.st !== 'dead') { f.alert = 3 + rnd() * 5; f.hunt = 1; } haleGoal(); },
  h_lamp(n) { delete G.flags['dark' + n]; sfx('switch', at3_('n_spine', 0, 10.4 - (n - 1) * 5.2), 1); },
  h_blast(i) { const F = G.flags; if (F.light) return; F.light = 1; unlock('n_train'); mark('light'); const at = at3_('n_spine', 0, -12.8); sfx('unlock', at, 1.5); sfx('engine', at, .9); sees_('n_spine', 'The light goes in at a hole in the door, and the door thinks about it, and goes up.', 4); haleGoal(); },
  /* --- it has come down --- */
  h_cold() {
    const F = G.flags, V = G.v; if (F.coldboss || F.coldend || F.cold_ || !here_('n_cold')) return; F.cold_ = 1; let f = enf_(); Scene.play('cold', () => {
      F.coldboss = 1; V.coldT = undefined; const s = DF().set; f = enf_() || newFoe('enforcer', 'n_cold', 0, 7.6, {}); if (f.grab) release(f); Object.assign(f, { room: 'n_cold', x: 0, z: 7.6, y: 0, yaw: PI, tr: null, trail: null, path: null, keep: 0, poise: 0, burn: 0, known: 0, think: 0, st: 'chase', t: 0 }); if (!f.torn) Boss.burst(f); f.hp = Math.max(f.hp, f.mhp * (alone_() ? .82 : .95)); f.st = 'chase'; f.t = 0; f.lull = [5, 3.4, 2.4, 1.6][s];
      for (const o of G.foes) if (o.room === 'n_cold' && o !== f && o.st !== 'dead' && o.sleep) o.cold = 1; sfx('roar', f, 1.5); Fx.go('quake', 'n_cold', 1); haleGoal(); const k = kira_(); if (k && k.ctl === 'ai' && k.room === 'n_cold') after(1.3, 'sayP', k.i, 'The cold. Get it into one of those rings. I’ll take the lever.', 3.5); else tellAll('Two rings in the floor, and a brass cock on each of the pillars.', 4);
    });
  },
  h_block(i) {
    const F = G.flags, V = G.v, e = enf_(), [x, z] = jetAt(i), at = at3_('n_cold', x, z), by = G.party[V.bkI] || us_()[0]; sfx('slam', at, 2); sfx('smash', at, 1.5); sfx('crunch', at, 1.6); Fx.go('quake', 'n_cold', 2); Fx.go('bits', 'n_cold', x, .7, z, [.5, .52, .52], 46); Fx.go('mist', 'n_cold', x, .5, z, [.34, .36, .38], 26, .5); mark('cold');
    for (const a of G.party) if (a.room === 'n_cold' && able(a) && hyp(a.x - x, a.z - z) < 1.5) hurtPerson(a, 30, 0, at, { force: 1 }); for (const f of [...G.foes]) if (f.room === 'n_cold' && f.st !== 'dead' && !FOE[f.ty].boss && hyp(f.x - x, f.z - z) < 1.3) killFoe(f, by, 1);
    if (e && hyp(e.x - x, e.z - z) < 1.9) { const q = { room: 'n_cold', x, z: z + .1 }; e.keep = 0; if (!(F.blk0 && F.blk1)) e.hp = Math.max(e.hp, e.mhp * .46); hurtFoe(e, e.mhp * .45 / 1, q, { heavy: 1, crit: 0 }); e.x = x + (x < 0 ? 1 : -1) * 1.25; e.z = z + .5; e.soft = .5; e.path = null; if (e.st !== 'dead') { e.st = 'stagger'; e.t = 0; e.dur = 3.4; } Fx.go('splash', 'n_cold', x, .6, z, [.10, .02, .02], 24); }
    if (F.blk0 && F.blk1) V.coldT = G.t; else after(1.5, 'tellP', by.i, 'The floor goes down with it, by about an inch, and a crack runs from one ring to the other.', 4.5);
  },
  h_fall() {
    const F = G.flags, V = G.v, k = kira_(), q = marc_() && marc_().room === 'n_cold' && able(marc_()) ? marc_() : us_().find(a => a.room === 'n_cold') || us_()[0], two = !F.kfirst && k && k.room === 'n_cold' && k.ctl === 'ai' && q && q !== k; if (F.hole) return; const e = enf_();
    const go = () => {
      F.hole = 1; F.hcase = two ? 1 : 0; sfx('smash', at3_('n_cold', 0, -3.5), 1.7); Fx.go('quake', 'n_cold', 1.6); if (e) killFoe(e, q, 1); F.enfdead = 1; G.foes = G.foes.filter(f => f !== e); for (const a of G.party) if (a.room === 'n_cold' && alive(a)) { a.by = null; if (Math.abs(a.x - HOLE_[0]) < 1.6 && Math.abs(a.z - HOLE_[1]) < 1.4) bring_(a, 'n_cold', a.x < 0 ? -1.9 : 1.9, -1.6, PI); if (a.st === 'down') { Act.set(a, 'free'); a.hp = Math.max(a.hp, a.mhp * .3); } }
      if (!two) { F.coldend = 1; haleGoal(); return sees_('n_cold', 'The floor between the rings goes, and it goes with it. It is a long time before you hear it arrive.', 4.5); }
      bring_(q, 'n_cold', 0, -2.02, PI); bring_(k, 'n_cold', .02, -2.98, 0); Act.set(q, 'work', { dur: 90, done: 'nothing_', args: [], pose: 'grip', snd: null }); V.hang = k.i; Act.set(k, 'hang'); Choice.ask('fall', 'The floor is still going.', [['hand', 'Take her hand'], ['case', 'Take the case']], 5, 'hand'); V.hang_ = 1;
    }; if (two) Scene.play('fall', go); else go();
  },
  /* --- the brakes are full --- */
  h_full() { const F = G.flags, V = G.v; if (F.air) return; F.air = 1; V.belt = 0; sfx('steam', at3_('p_train', -1, -9), 1.5); sfx('bell', at3_('p_train', 3.9, 2.1), 1); tellAll('Seventy. All along the train the brakes let go of the wheels, one after another, with a sigh.', 4); haleGoal(); after(3.6, 'voice', 'Elena', 'Is anybody on this thing? It’s Elena. From the front door.', 4); after(7.6, 'voice', 'Elena', 'I’ve got a little girl with me, and we’re somewhere underneath you. I can hear an engine. Is that you?', 5); after(12.2, 'h_wait'); },
  h_wait() { const F = G.flags; if (F.train) return; if (!here_('p_train')) return after(1, 'h_wait'); Choice.ask('wait', 'The needle is on seventy. She is still a long way off.', [['wait', '“We’ll wait.”'], ['go', 'Let the brakes off']], 6, 'wait'); }
});
