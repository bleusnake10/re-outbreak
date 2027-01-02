/* ---------- act three, the last bus: what hands do, and what follows ----------
   the same form as in act two: d what happens, r x z where, q from how far, ok when, b where somebody stands to do it, bot how long a companion waits before doing it himself */
const queue_ = () => G.foes.filter(f => f.q && f.sleep && !f.on_ && f.room === 'c_square' && !['dead', 'down'].includes(f.st)).sort((a, b) => a.q - b.q), qdoor_ = () => queue_().some(f => hyp(f.x - TWX_, f.z + 7.75) < 1.5);
const kman_ = () => G.foes.find(f => f.seat_ === 2 && ['seat', 'idle'].includes(f.st) && f.sleep), dark_ = () => G.foes.filter(f => f.room === 'c_aud' && f.seat_ && f.st !== 'dead'), cn_ = s => at3_('c_aud', rr(-4, 4), rr(-3, 4), s || 0);
/* what comes off it, each time it is put down: a head, and something to throw it with */
function part_(room, x, z) {
  const V = G.v, F = G.flags, n = V.parts = (V.parts || 0) + 1, D = DF(), k = n === 1 ? 'nhead' : n === 2 ? 'nreel' : n % 2 ? 'shells' : 'heavy'; drop(room, x + .42, z + .30, k, n < 3 ? 1 : n % 2 ? lootN(5, 2) : lootN(2, 1)); if (n < 3) drop(room, x - .40, z + .34, 'shells', lootN(4, 2)); F['v_part' + n] = 1;
  const s = n === 1 ? 'The head has come off its line. It is a foot of good steel, and it has three barbs on it, and they fold.' : n === 2 ? 'Something has come off its arm, with sixty feet of wire on it. You can think of a use for that.' : 'It has dropped what it was carrying. It will want that back.'; for (const q of us_()) if (q.room === room) tell(q, s, 5); void D;
}
/* he said that he would be all right */
function mjoin_(x, z, yaw) { const a = Game.join('mateo', 'c_booth', x, z, yaw); if (a) { const k = a.inv.findIndex(i => i && i.k === 'pistol'); a.eq = k < 0 ? 'own' : k; Bag.add(a, 'rounds', lootN(15, 8)); a.trust = 85; } return a || who_('mateo'); }
/* they stand about, and they have something over their heads. They go by what they can hear */
function cover_ups(n, room, L) { const k0 = G.v.covN || 0; L.slice(0, n).forEach(([x, z], i) => { const f = newFoe('walker', room, x, z, { y: Stage.ht(Stage.get(room), x, z), yaw: PI + rr(-.4, .4), look: ['w_townA', 'w_townE', 'w_townB', 'w_robe'][(k0 + i) % 4], pace: rr(.52, .70), cov: 1 + (k0 + i) % 4, hunt: 0 }); f.hp *= .85; }); G.v.covN = k0 + n; }

const CTODO_ = [
  /* --- the street --- */
  { d: 'c_hammer', r: 'c_mill', x: .35, z: -5.85, b: [.35, -5.35], q: 1.45, pri: .6, ok: F => F.tr_over && !F.c_rung, l: 'Hammer on the glass', s: .9, o: { pose: 'push', snd: 'bang' } },
  { d: 'c_trbox', at: (F, V, p) => p.room === 'c_mill' ? F.tr_over ? [-7.95, -3.15] : [0, -1.1] : p.room === 'c_alley' ? F.tr_over ? [9.75, .6] : null : F.tr_in ? [1.05, 3.80] : null, q: 1.5, pri: .36, ok: (F, V, p) => !F.trbox && (F.tr_in || F.tr_over) && ['c_mill', 'c_alley', 'c_lobby'].includes(p.room), l: p => p.room === 'c_mill' ? 'Reach into the back of the truck' : p.room === 'c_alley' ? 'Reach through the gate for the box' : 'Reach in through the windscreen', s: 1.5, o: { snd: 'shove' } },
  { d: 'c_bellr', r: 'c_alley', x: 2.50, z: -3.4, b: [2.50, -2.85], q: 1.4, pri: .55, ok: F => F.tr_in && !F.c_rung && !F.c_in, l: 'Ring the bell', s: .5, o: { pose: 'push', snd: null } },
  /* --- the Regent --- */
  { d: 'c_unchain', at: (F, V, p) => p.room === 'c_lobby' ? [1.6, -4.9] : [0, 9.9], q: 1.5, pri: .55, ok: (F, V, p) => F.chain && (p.room === 'c_lobby' ? holder(p, 'hallkey') || holder(p, 'cutter') : p.room === 'c_aud' && holder(p, 'cutter')), l: p => p.room === 'c_lobby' && holder(p, 'hallkey') ? 'Take the chain off' : 'Cut through the chain', s: 1.6, o: { snd: 'chain' } },
  { d: 'c_cut', r: 'c_stage', x: 6.85, z: 1.55, b: [6.35, 1.55], q: 1.4, ok: F => !F.cutout && !!F.chain, l: 'Take down the bolt cutter', s: .9, o: { snd: 'clank' } },
  { d: 'c_key', r: 'c_aud', at: () => { const f = kman_(); return f ? [f.x - .15, f.z] : null; }, b: [.98, -2.2], q: 1.4, pri: .5, ok: F => !F.g_boothkey && !!kman_(), l: 'Take the key from round his neck', s: 2.4, o: { snd: null } },
  { d: 'c_ack', r: 'c_aud', at: () => [ACK_()[0], ACK_()[1]], q: 1.35, ok: F => !F.ack && !F.c_up, l: 'Lift the corner of the blanket', s: 1.6, o: { snd: null } },
  { d: 'c_odd', r: 'c_aud', at: () => [SEATX_(-1, 7), ROWS_[8]], q: 1.35, pri: .2, ok: F => F.nsit && !F.loose && !F.oddl, l: 'Lift the corner of the blanket', s: 1.8, o: { snd: null } },
  { d: 'c_iron', r: 'c_aud', x: -7.85, z: -8.75, b: [-7.30, -8.70], q: 1.35, pri: .7, ok: (F, V) => F.geared && !V.irD, l: 'Let the iron down', s: .3, o: { pose: 'pull', snd: 'clank' } },
  { d: 'c_press', r: 'c_booth', x: 1.72, z: -2.5, b: [1.72, -2.05], q: 1.3, pri: .6, ok: F => F.c_rung && !F.c_rel, l: 'Press the button for the doors', s: .4, o: { pose: 'push', snd: 'switch' } },
  { d: 'c_splice', r: 'c_booth', x: -1.1, z: -.55, b: [-1.1, -.15], q: 1.3, pri: .5, ok: (F, V) => F.c_call && !F.met && (!F.film || !!V.clock && V.clock.t < 45), l: 'Splice it, and start it again', s: 7, o: { snd: 'clank' } },
  { d: 'c_peep', r: 'c_booth', x: -.3, z: -2.6, b: [-.3, -2.25], q: 1.2, ok: F => !F.met, l: 'Look through the port', s: .8, o: { snd: null } },
  /* --- the square --- */
  { d: 'c_excuse', r: 'c_square', at: (F, V, p) => { let b = null, m = 9; for (const f of queue_()) { const d = hyp(f.x - p.x, f.z - p.z); if (d < m) { m = d; b = f; } } return b && [b.x, b.z]; }, q: 1.75, pri: 0, ok: (F, V) => !F.excuse && !F.c_bdoor && queue_().length > 4, l: 'Say “Excuse me”', go: q => { say(q, 'Excuse me.', 1.6); after(1.5, 'c_manners', q.i); G.flags.excuse = 1; } },
  { d: 'c_vno', r: 'c_square', x: -7.16, z: 1.92, b: [-7.16, 1.42], q: 1.4, pri: .5, ok: F => !F.c_bdoor && !F.c_air && !F.busin, l: 'Turn the tap over the door', s: .5, o: { pose: 'turn', snd: 'valve' } },
  { d: 'c_batt', r: 'c_square', x: 1.05, z: 3.20, b: [1.50, 3.20], q: 1.45, ok: (F, V) => !F.c_air && !(V.airT > 0) && !F.busin, l: 'Put the switch over', s: .8, o: { pose: 'low', snd: 'switch' }, bot: 50 },
  { d: 'c_valve', r: 'c_square', x: -7.16, z: 1.92, b: [-7.16, 1.42], q: 1.4, pri: .5, ok: F => F.c_air && !F.c_bdoor && !F.busin, l: 'Turn the tap over the door', s: .9, o: { pose: 'turn', snd: 'steam' }, bot: 30 },
  /* --- the clock --- */
  { d: 'c_bar', r: 'c_shaft', x: .98, z: 3.62, b: [.85, 3.10], q: 1.3, ok: F => !F.c_barred, l: 'Put the bar across the door', s: 1.2, o: { snd: 'clank' }, bot: 8 },
  { d: 'c_unbar', r: 'c_shaft', x: .98, z: 3.62, b: [.85, 3.10], q: 1.3, ok: F => !!F.c_barred, l: 'Lift the bar', s: .8, o: { snd: 'clank' } },
  { d: 'c_vlog', r: 'c_tower', x: -1.78, z: 3.60, b: [-1.78, 3.15], q: 1.3, pri: .1, ok: F => F.note_log && !F.vlog, l: 'Take the log with you', s: .6, o: { snd: 'pick' } },
  { d: 'c_swing', r: 'c_bell', at: (F, V, p) => [BELL_.at[0], p.z > BELL_.at[1] ? .95 : -1.45], q: 1.55, pri: .3, ok: (F, V, p) => Math.abs(p.x - BELL_.at[0]) < 1.35 && !F.c_heli, l: 'Put your shoulder to the bell', s: .34, o: { pose: 'push', snd: null } }
];

Object.assign(DONE, {
  c_hammer(p) { const F = G.flags, V = G.v; if (F.c_rung) return; F.c_rung = 1; V.relT = [5, 6, 6.5, 7][DF().set]; mark('rung'); sfx('bang', p, 1.2); after(.25, 'sfxAt', 'bang', p.i, 1); noiseAt(p, 13); tell(p, 'There is a light going round, a long way up, behind a little window. It stops going round.', 4); pursuitGoal(); },
  c_bellr(p) { const F = G.flags, V = G.v; if (F.c_rung) return; F.c_rung = 1; V.relT = [6, 7, 7.5, 8][DF().set]; mark('rung'); sfx('bell', p, .8); noiseAt(p, 12); tell(p, 'It rings, a long way in. It is the sort of bell that somebody has to get up for.', 4); pursuitGoal(); },
  c_trbox(p) { const F = G.flags; if (F.trbox) return; F.trbox = 1; mark('box'); gift_(p, 'riot', [5, 5, 4, 3][DF().set]); gift_(p, 'shells', lootN(6, 3)); tell(p, 'Old Mr. Teague’s box. It was for rabbits. He must have had a great deal of trouble with them.', 4.5); },
  c_press(p) { const F = G.flags; if (F.c_rel) return; Late.c_released(); tell(p, 'Somewhere under your feet, two bolts go back. You had not been sure that it was joined on to anything.', 4); },
  c_splice(p) { const F = G.flags, V = G.v; if (!F.c_call || F.met) return; Late.c_spliced(); tell(p, 'You lose about a minute of it, in the middle. Nobody has ever complained.', 3.5); },
  c_peep(p) { const F = G.flags, v = vale_(), n = G.foes.filter(f => f.room === 'c_aud' && f.roused && f.st !== 'dead').length; tell(p, n ? `${Num_(n)} of them ${n > 1 ? 'are' : 'is'} up. Somebody has been running.` : v && v.room === 'c_aud' ? 'There is somebody walking about down there. She is doing it very well.' : 'They are all watching it. Denny is on the end, in the third row. He hasn’t moved since yesterday.', 4); void F; },
  /* --- the Regent --- */
  c_unchain(p) {
    const F = G.flags; if (!F.chain) return; const k = p.room === 'c_lobby' && holder(p, 'hallkey') ? 'hallkey' : 'cutter', h = holder(p, k); if (!h) return; spend(h, k); F.chain = 0; unlock('c_hall'); sfx('chain', p, 1.2); sfx(k === 'cutter' ? 'snap' : 'unlock', p, 1);
    tell(p, k === 'cutter' ? p.room === 'c_aud' ? 'You do it through the gap. The cutter stays where it is, with its teeth in the last link.' : 'It goes through at the second try. The cutter stays in it.' : 'You let it down on to the carpet a link at a time.', 3.6); pursuitGoal();
  },
  c_cut(p) { const F = G.flags; if (F.cutout) return; F.cutout = 1; gift_(p, 'cutter'); tell(p, 'IN CASE OF FIRE, it says. It has never said what you were supposed to do with it.', 3.6); pursuitGoal(); },
  c_key(p) { const F = G.flags, f = kman_(); if (F.g_boothkey || !f) return; F.g_boothkey = 1; mark('bkey'); sfx('pick', p, .6); gift_(p, 'boothkey'); say(p, 'Thank you.', 1.8); after(1.6, 'tellP', p.i, 'He doesn’t look round. His lips are moving. He knows all the words as well.', 4); pursuitGoal(); },
  c_ack(p) { const F = G.flags; if (F.ack) return; F.ack = 1; mark('ack'); tm_('ack'); openSheet(p, 'Under the blanket', 'It is Mrs. Ackerley.\n\nShe has got her good coat on, and her case is under the seat. She has brought her knitting. She has done about a foot of it since Thursday. It is a bed jacket, in pink, and it is for Rose.\n\nYou put the blanket back the way that it was.'); },
  c_odd(p) { const F = G.flags; if (F.oddl) return; F.oddl = 1; sfx('breath', p, 1.3); after(.5, 'sfxAt', 'radio', p.i, .5); tell(p, 'It is heavier than the others. It isn’t wool, underneath. Whoever it is, they are breathing in when you do, and out when you do.\n\nYou take your hand away again.', 7); },
  c_iron(p) {
    const F = G.flags, V = G.v; if (V.irD || !F.geared) return; if (!F.loose) return tell(p, 'It comes down once, all in one go, and it doesn’t stop for anything. There is nothing under it at the moment but the front row’s feet.', 4.5);
    const late = G.party.find(a => a !== p && alive(a) && !a.saved && a.room === 'c_aud' && a.z > IRONZ_ - .55); if (late) { if (late.ctl === 'ai' && !(V.ltM > 0)) V.ltM = .01; return tell(p, `${late.c.short} is on the wrong side of it.`, 2.4); } V.irD = 1; V.irI = p.i; V.irV = 0; sfx('chain', p, 1.5); sfx('shutter', at3_('c_aud', 0, IRONZ_, 3), 1.6);
  },
  /* --- the square --- */
  c_vno(p) { tell(p, 'It sighs, and it gives an inch. There is no air in it. Inside, all the lights are on, and the driver has his hat over his face.', 4.5); },
  c_batt(p) { const F = G.flags, V = G.v; if (F.c_air || V.airT > 0) return; V.airT = [5, 6, 6.5, 7][DF().set]; sfx('engine', at3_('c_square', .6, 3.2), .5); tell(p, 'Under the flap there is a switch as long as your hand, and then a thing like a sewing machine that starts to fill something up.', 4.5); },
  c_valve(p) {
    const F = G.flags, V = G.v; if (F.c_bdoor) return; F.c_bdoor = 1; V.bqT = 1.6; mark('queue'); tm_('queue'); sfx('steam', p, 1); sfx('door', p, .9); V.slide = { i: p.i, room: 'c_square', x: -8.35, z: .95, yaw: .9, t: .7 };
    for (const q of us_()) if (q.room === 'c_square') tell(q, 'The doors fold back. In the queue somebody turns round. Then, one after another, they all pick up their bags.', 5); pursuitGoal();
  },
  c_bar(p) { const F = G.flags, V = G.v; if (F.c_barred) return; const late = G.party.find(a => alive(a) && !a.saved && !['c_shaft', 'c_tower', 'c_bell'].includes(a.room)), f = nem_(); if (late) { if (late.ctl === 'ai' && !(V.ltM > 0)) V.ltM = .01; return tell(p, `${late.c.short} is still out there.`, 2.4); } if (f && f.room === 'c_shaft') return tell(p, 'There is not much point. It is on this side.', 2.4); F.c_barred = 1; delete F.open_c_tdoor; sfx('clank', p, 1.2); tell(p, F.c_drop && !F.busin ? 'Two inches of oak. Something comes up to the other side of it, and puts its hand flat on it, and then goes away to think.' : 'Two inches of oak, in two iron hooks. It was put there in 1871, on account of boys.', 4.5); },
  c_unbar(p) { const F = G.flags; if (!F.c_barred) return; F.c_barred = 0; unlock('c_tdoor'); sfx('clank', p, 1); },
  c_vlog(p) { const F = G.flags; if (F.vlog) return; F.vlog = 1; mark('log'); gift_(p, 'vlog'); tell(p, 'You put it in your pocket. There is a space at the bottom for that as well, but he has left it blank.', 4); },
  /* it goes over your head. It doesn’t go over his */
  c_swing(p) {
    const V = G.v, B = V.bl, s = p.z > BELL_.at[1] ? 1 : -1; B.v = clamp(B.v + s * 2.15, -2.7, 2.7); B.by = p.i; sfx('creak', p, 1.3); noiseAt(p, 14); if (!V.bls) { V.bls = 1; mark('bell'); tell(p, 'Two tons, and it goes as easily as a garden gate. It will come back the same way.', 3.5); }
  }
});

Object.assign(Late, {
  /* ten past five. There is somebody in the road */
  c_road() { const F = G.flags, v = vale_(); if (F.tr_in || F.tr_over || !v) return; Choice.ask('road', 'It is standing in the road. It isn’t going to move.', [['drive', 'Drive at it'], ['out', 'Get out by the other door']], 4.6, 'out'); },
  c_go(k) {
    const F = G.flags, V = G.v, v = vale_() || us_()[0], s = DF().set; if (F.tr_in || F.tr_over) return; mark('road'); V.road = k; nemOff_(); V.nhp = 1;
    if (k === 'drive') Scene.play('drive', () => {
      F.tr_in = 1; V.nhp = .8; V.nUp = [90, 75, 60, 48][s]; for (const f of [...G.foes]) if (f.room === 'c_mill' && Math.abs(f.x) < 1.6 && f.z < -.6) { f.x = f.x < 0 ? -2.3 : 2.9; f.z = Math.max(f.z, -2.9); } bring_(v, 'c_mill', 2.5, -2.2, 2.2); v.hp = Math.max(v.mhp * .5, v.hp - 9); v.ifr = 1.6; unlock('c_gate'); Stage.get('c_mill').dl = null; sfx('steam', at3_('c_mill', 0, -3), .8);
      tell(v, 'The engine is in the foyer of the Regent. The rest of it is in the street, and some of it is on top of somebody.', 5); pursuitGoal();
    });
    else Scene.play('out', () => {
      F.tr_over = 1; for (const f of [...G.foes]) if (f.room === 'c_mill' && f.x < -6.8 && f.z < -2.8) { f.x = -6.2; f.z = -2.4; } bring_(v, 'c_mill', 4.6, 2.3, -2.2); v.ifr = 1.6; const f = nemOn_('c_mill', -7.7, -1.5, { yaw: -2.5, stay: [13, 10, 8, 6][s] * (alone_() ? 1.15 : 1), stY: -2.5 }); f.cool = 2; V.nr = ['c_mill'];
      tell(v, 'It is looking for you in the truck. You have about as long as that takes.', 4.5); pursuitGoal();
    });
  },
  /* it has put itself straight */
  c_nup() {
    const F = G.flags, V = G.v; if (F.c_in || nem_()) return; V.nr = ['c_mill', 'c_alley']; const f = nemOn_('c_mill', 1.75, -2.5, { yaw: .9, lull: 2.5 }); f.cool = 1.5; sfx('smash', f, 1.4); sfx('roar', f, 1.2); Fx.go('quake', 'c_mill', 1); for (const q of us_()) if (q.room === 'c_mill') tell(q, 'The back of the truck goes up, and comes down again a yard to the left. It has got out from under.', 4); else if (q.room === 'c_alley') tell(q, 'In the street something heavy is picked up, and is put down again.', 4);
  },
  /* somebody up there has pressed something */
  c_released() {
    const F = G.flags, V = G.v; if (F.c_rel) return; F.c_rel = 1; V.relT = 0; tm_('rel'); if (F.tr_over) { unlock('c_front'); sfx('unlock', at3_('c_mill', 0, -5.9), 1.5); sfx('latch', at3_('c_mill', 0, -5.9), 1.4); } else { unlock('c_sdoor'); sfx('unlock', at3_('c_alley', 4, -3.4), 1.5); } for (const q of us_()) if (['c_mill', 'c_alley'].includes(q.room)) tell(q, F.tr_over ? 'A buzz, like a wasp in a tin. The bolts go back by themselves.' : 'A buzz, and the door comes open by about an inch.', 3); pursuitGoal();
  },
  /* two hundred bulbs, and it was made to look at whatever there is */
  c_marq() {
    const F = G.flags, V = G.v, f = nem_(), s = DF().set; if (F.c_mq || !f) return; F.c_mq = 1; if (f.grab) release(f); f.stay = [7, 6, 5, 4][s]; f.stY = Math.atan2(-f.x, -3.4 - f.z); f.cool = Math.max(f.cool, 1); V.mqL = f.stay + .6; sfx('switch', at3_('c_mill', 0, -3.6, 3.4), 1.6); sfx('power', at3_('c_mill', 0, -3.6, 3.4), 1.2); for (const q of us_()) if (q.room === 'c_mill') tell(q, 'Every bulb on the front of the Regent comes on at once. It stops, and looks up, and begins to count them.', 4.5);
  },
  /* in at the front */
  c_sign(i) {
    const F = G.flags, V = G.v, w = G.party[i] || vale_(); if (F.c_in) return; F.c_in = F.in1_c_lobby = 1; tm_('in'); V.mw = w.i; if (w.tr) Pass.end(w, 1); F.c_shut = 1; delete F.open_c_front; const was = nem_() && nem_().st !== 'down'; if (w.by) release(w.by); nemOff_(); V.nr = []; V.telT = 8; G.foes = G.foes.filter(f => !(f.room === 'c_lobby' && dist2(f, w) < 2.4 && f.hunt));
    const end = () => { sfx('latch', w, 1.3); tell(w, 'The bolts go home again behind you. It is warm in here, and somebody has made tea.', 4.5); pursuitGoal(); }; if (was) Scene.play('sign', end); else end();
  },
  /* or in at the back */
  c_back(i) { const F = G.flags, V = G.v, w = G.party[i] || vale_(); if (F.c_in) return; F.c_in = F.in1_c_stage = 1; tm_('in'); V.mw = w.i; V.nUp = 0; V.telT = 7; const f = nem_(); if (f) { nemOff_(); after(1.4, 'sfx', 'boot', 'c_stage', 6.9, -.4, 1.2); after(2.3, 'sfx', 'radio', 'c_stage', 6.9, -.4, .9); } V.nr = []; tell(w, f ? 'The door shuts itself. Somebody comes up to the other side of it, and stands there, and is told something, and goes away.' : 'The door shuts itself behind you. On this side of it somebody has written NO.', 5); pursuitGoal(); },
  c_hung() { const F = G.flags, V = G.v; if (F.met) return; if (!F.c_call) { voice('Mateo', 'I need another reel. It’s in the iron cupboard, on the stage. And the key’s round Denny’s neck. Row C.', 5.5); Late.c_called(); } V.telOn = 2; pursuitGoal(); },
  c_called() { const F = G.flags, V = G.v; if (F.c_call) return; F.c_call = 1; V.telOn = 2; mark('call'); V.clock = { t: [360, 300, 255, 215][DF().set] * (alone_() ? 1.1 : 1), l: 'left on the reel' }; pursuitGoal(); },
  /* the end of the reel */
  c_zero() {
    const F = G.flags, V = G.v; if (F.c_final && !F.c_done) return Late.c_line('late'); if (F.faces && !V.over) return Late.c_above(); if (F.met || !F.c_call) return;
    V.clock = null; F.film = 0; V.gapT = [34, 42, 50, 58][DF().set]; V.gapN = (V.gapN || 0) + 1; sfx('reelrun', at3_('c_aud', 0, 9), .6); for (const q of us_()) tell(q, q.room === 'c_aud' ? 'The screen goes white. Nobody says anything. All along the rows, seats go up.' : q.room === 'c_booth' ? 'It has run out. Down in the hall the seats are going up, one after another.' : 'The music has stopped. Then there is a sound like a great many books being shut. It is the seats.', 4.5); pursuitGoal();
  },
  c_spliced() { const F = G.flags, V = G.v; if (F.met) return; F.film = 1; V.gapT = 0; V.clock = { t: [170, 150, 130, 115][DF().set], l: 'left on the reel' }; sfx('reelrun', at3_('c_aud', 0, 9), .8); for (const q of us_()) tell(q, 'The picture comes on again. He has joined it up from somewhere in the middle.', 3.5); pursuitGoal(); },
  /* somebody comes in late */
  c_sits() { const F = G.flags; if (F.nsit || F.loose) return; F.nsit = 1; const at = at3_('c_aud', -2.2, 5); sfx('door', at3_('c_aud', 0, 9.6), 1); after(1.3, 'sfx', 'creak', 'c_aud', -2.2, 5, 1.5); void at; for (const q of us_()) if (['c_stage', 'c_lobby'].includes(q.room)) tell(q, 'In the hall somebody comes in late, and finds a seat, and sits down.', 4); },
  c_gearsIn(i) { const F = G.flags, p = G.party[i]; F.geared = 1; G.v.irW = 2.2; mark('gear'); sfx('chain', at3_('c_stage', 0, -2.3), 1.4); for (const a of G.party) if (a.stn === 'c_gears') Post.leave(a); if (p) tell(p, 'It takes up the slack, and then it stops, and it ticks. There are seven tons on the end of that. The lever is in the hall, by the side door.', 5); pursuitGoal(); },

  /* ---- at the top of the stair ---- */
  c_meet(i) {
    const F = G.flags, V = G.v, w = G.party[i] || vale_(); if (F.met || !w) return; F.met = F.in1_c_booth = 1; V.mw = w.i; if (w.tr) Pass.end(w, 1); V.clock = null; V.gapT = 0; V.telOn = 0; F.film = 1; F.nsit = 1; for (const a of G.party) if (a.stn) Post.leave(a); const h = G.party.find(a => Bag.find(a, 'creel') >= 0); if (h) spend(h, 'creel');
    for (const f of G.foes) if (f.room === 'c_aud' && f.seat_ && f.st !== 'dead') { f.roused = 0; f.calm = 0; } Scene.play('mateo', () => {
      F.c_reel = 1; const n = npc('mateo'); if (n && n.st !== 'gone') Object.assign(n, { room: 'c_booth', x: -1.12, z: -.02, y: 0, yaw: PI, st: 'free', t: 0, to: null, path: null, talk: undefined }); gather_('c_booth', [[1.15, 1.15, -2.3], [-.95, .55, PI]], a => a.room === 'c_booth'); tell(w, 'He lets you have the other machine. “You’ve got hands,” he says. “I’ve only got two.”', 4.5); pursuitGoal();
    });
  },
  /* what was on it */
  c_shown(i) {
    const F = G.flags, V = G.v, w = G.party[i] || vale_(); if (F.c_burn || !F.met) return; F.c_laced = 1; V.trT = 1; mark('lace'); V.mw = w.i; for (const a of G.party) if (a.stn) Post.leave(a); tm_('burn'); Scene.play('film', () => {
      const s = DF().set; Object.assign(F, { loose: 1, c_burn: 1, film: 0, c_up: 1, c_cov: 1, keys: 1 }); if (F.dr_stood1) F.dr_stood2 = 1; V.trT = 0; V.shade = 0; gather_('c_booth', [[.25, 1.25, -1.9], [-.95, 1.05, -2.2]], a => a.room === 'c_booth'); mjoin_(-.95, 1.05, -2.2); const L = SEATS_().filter((q, j) => j % 13 === 4).map(([x, z]) => [x, z - .55]); cover_ups([3, 4, 5, 6][s] - (G.party.length < 3 ? 1 : 0), 'c_aud', L);
      /* not all of them, if there are only two of you: the rest go on sitting there, until somebody comes too near */ dark_().sort((a, b) => b.seat_ - a.seat_).forEach((f, i) => { f.sleep = 0; f.roused = 1; if (G.party.length < 3 && i >= [3, 4, 5, 7][s]) f.seat_ = 0; else wakeFoe(f); }); zone('fire', 'c_booth', 1.9, -1.6, .8, 999); zone('fire', 'c_booth', 2.7, -.9, .6, 999); V.nhp = Math.max(.72, V.nhp || 1); V.buT = 0; sfx('flame', at3_('c_booth', 1.8, -1.5), 1.2); pursuitGoal();
      Choice.ask('port', 'It has gone round to the stairs. It isn’t in any hurry.', [['up', 'Up, by the hatch'], ['down', 'Down, and past it']], 5, 'down');
    });
  },
  c_port(k) {
    const F = G.flags, V = G.v, s = DF().set, al = alone_(); if (F.port) return; F.port = k; V.exT = 0; const m = who_('mateo');
    if (k === 'up') { unlock('c_hatch'); delete F.open_c_box; nemOff_(); V.nr = []; zone('fire', 'c_booth', 1.4, 2.0, .8, 999); sfx('smash', at3_('c_booth', 1.4, 2.4), 1.2); if (m) say(m, 'It wants two. On three.', 2.4); sees_('c_booth', 'The stairs have caught. The hatch weighs what two people weigh, and there are two of you.', 4.5); }
    else { nemOn_('c_aud', 0, -.3, { stay: [9, 7.5, 6, 5][s] * (al ? 1.2 : 1), stY: 0, yaw: 0 }); V.nr = ['c_aud', 'c_stage']; cover_ups(1 + (s > 1 ? 1 : 0), 'c_lobby', [[2.4, -3.2], [-2.6, -2.2]]); if (m) say(m, 'They’ll be all right if we don’t run. I think that they’ll be all right.', 3.4); sees_('c_booth', 'It is standing in the middle of the hall, with the whole of the audience round it, and it is waiting for you to come down.', 5); }
    pursuitGoal();
  },
  /* it has landed */
  c_ironland() {
    const F = G.flags, V = G.v, p = G.party[V.irI] || vale_(), f = nem_(), at = at3_('c_aud', 0, IRONZ_); sfx('slam', at, 2); sfx('smash', at, 1); Fx.go('quake', 'c_aud', 1.5); Fx.go('bits', 'c_aud', 0, .2, IRONZ_ - .3, [.34, .30, .26], 26); tm_('iron'); for (const o of G.foes) if (o !== f && o.room === 'c_aud' && Math.abs(o.z - IRONZ_) < .55 && o.st !== 'dead') killFoe(o, p, true); for (const a of G.party) if (a.room === 'c_aud' && Math.abs(a.z - IRONZ_) < .42 && alive(a)) { a.z = IRONZ_ - .75; hurtPerson(a, 30, 0, at, { force: 1 }); }
    const near_ = f && f.room === 'c_aud' && !['away', 'down'].includes(f.st) ? f.z - IRONZ_ : 99;
    if (near_ < 1.15 && near_ > -1.05) {
      if (f.grab) release(f); F.pinned = 1; mark('iron'); Object.assign(f, { st: 'down', t: 0, dur: 1e9, z: IRONZ_ - .30, yaw: PI, fall: -1, path: null, trail: null, pinz: 1, poise: 0 }); f.hp = f.mhp * .5; sfx('crunch', f, 1.8); sfx('roar', f, 1.3); Fx.go('splash', 'c_aud', f.x, .3, IRONZ_ - .4, [.24, .02, .012], 30); part_('c_aud', clamp(f.x, -6.6, 6.6), IRONZ_ - 1.35); for (const q of us_()) if (q.room === 'c_aud') after(2.6, 'tellP', q.i, 'It tries to get up with it. It nearly does.', 3.5); pursuitGoal(); return;
    }
    V.irS = near_ < 90 ? near_ > 0 ? 1 : 2 : 0; V.irB = [13, 11, 9, 7][DF().set]; if (p) tell(p, V.irS === 1 ? 'Seven tons of advertisements, between you and it. It knocks.' : V.irS === 2 ? 'It comes down behind it. Now you have both got the same way out.' : 'It comes down in front of the screen, for the last time. Nobody claps.', 4);
  },
  /* seven tons, and it has got its fingers under the edge */
  c_bent() { const V = G.v, f = nem_(); V.irS = 0; V.irX = 1; sfx('creak', at3_('c_aud', 0, IRONZ_), 2); sfx('smash', at3_('c_aud', 0, IRONZ_), 1); Fx.go('quake', 'c_aud', 1); if (f && f.room === 'c_aud') Object.assign(f, { z: IRONZ_ - 1.05, x: clamp(f.x, -5.5, 6), path: null, trail: null, known: 3, lull: 0, st: 'chase', t: 0, cool: 1.2 }); sees_('c_aud', 'It bends. It comes up off the floor like the lid of a tin, and it comes in underneath.', 3.5); },

  /* ---- and a line ---- */
  c_ropeat(i) {
    const F = G.flags, V = G.v, w = vale_() || G.party[i], m = who_('mateo'); if (F.c_rope || V.rpQ || !m || !w) return; V.rpQ = 1; nemOff_(); V.ropeR = w.room; V.mw = w.i; for (const a of G.party) { if (a.stn) Post.leave(a); if (a.by) release(a.by); if (a.tr) Pass.end(a, 1); } if (m.st === 'down') { Act.set(m, 'free'); m.hp = Math.max(m.hp, m.mhp * .35); }
    Scene.play('rope', () => {
      const R = V.ropeR === 'c_roof'; gather_(V.ropeR, R ? [[-2.9, 1.0, PI / 2 - .1], [-1.0, 1.25, -PI / 2]] : [[3.9, .35, -1.9], [2.6, -.35, .5]]); for (const f of G.foes) if (f.room === V.ropeR && f.st !== 'dead' && f.ty !== 'nemesis' && G.party.some(a => dist2(a, f) < 2)) { f.x += f.x > w.x ? 1.5 : -1.5; Stage.resolve(Stage.get(f.room), f, .3, null); }
      if (R) nemOn_('c_roof', 3.6, 2.3, { yaw: -PI / 2, stay: 9 }); Act.set(m, 'held', { by: null, free: 0 }); Choice.ask('rope', R ? 'It has got him by the pack, and it is winding.' : 'It has got him by the pack, and his feet are off the ground.', [['cut', 'Cut the line'], ['hold', 'Hold on to him']], 4.2, 'hold');
    });
  },
  c_roped(k) {
    const F = G.flags, V = G.v, s = DF().set, w = vale_() || us_()[0], m = who_('mateo'), R = V.ropeR === 'c_roof'; if (F.c_rope) return; F.c_rope = k; mark('rope'); tm_('rope'); F.v_mateo = k === 'cut' ? 'cut' : 'held'; if (m && m.st === 'held') Act.set(m, 'free');
    if (k === 'cut') {
      sfx('snap', w, 1.4); if (m) { m.hp = Math.min(m.hp, m.mhp * .36); m.bleed = 0; if (R) { bring_(m, 'c_alley', 1.0, 1.35, PI); sfx('smash', at3_('c_alley', 1, 2.6), 1.3); } else sfx('fall', m, 1.3); Act.set(m, 'hurt', { dur: 1.1 }); m.ifr = 2.5; } say(w, R ? 'Mateo?' : 'Are you hurt?', 1.6); after(1.9, 'voice', 'Mateo', R ? 'I’m in the bins. You cut it.' : 'You cut it.', 2.6); after(4.7, 'say', w.i, 'Yes.', 1.2); after(6.1, 'voice', 'Mateo', 'Good.', 1.6);
    } else { const d = 25 * [.6, .85, 1, 1.15][s]; w.hp = Math.max(12, w.hp - d); w.blowT = G.t; w.show = 5; if (w === G.me) G.hurt = 1; sfx('hurtf', w); sfx('snap', w, 1.2); Act.set(w, 'hurt', { dur: .7 }); w.ifr = 2.2; if (m) m.ifr = 2.2; tell(w, 'It runs out through your hands, and takes some of them with it. Then the pack gives, and he doesn’t.', 4.5); if (m) after(3.2, 'say', m.i, 'There were two hundred labels in that.'); }
    const o = { lull: [4, 3, 2.2, 1.4][s] * (alone_() ? 1.2 : 1), stay: 0 }; if (R) { const f = nem_(); if (f) Object.assign(f, o); else nemOn_('c_roof', 3.6, 2.3, { yaw: -PI / 2, ...o }); V.nr = ['c_roof', 'c_alley']; } else { const f = nemOn_('c_alley', 2.2, -2.35, { yaw: .2, ...o }); V.nr = ['c_alley']; sfx('slam', f, 1.7); Fx.go('quake', 'c_alley', 1); } pursuitGoal();
  },

  /* ---- the square ---- */
  c_sq(i) {
    const F = G.flags, V = G.v, w = G.party[i] || vale_(); if (F.in1_c_square) return; F.in1_c_square = 1; tm_('sq'); nemOff_(); V.nr = []; V.mw = w.i; V.cdT = 9; V.nhp = Math.min(1, (V.nhp || 1) + .12); if (w.tr) Pass.end(w, 1);
    Scene.play('sable', () => { tell(w, 'There is a clock at the far end, and there is a light on in it. There is a queue at the door.', 5); pursuitGoal(); });
  },
  c_manners(i) { const p = G.party[i]; if (p) tell(p, 'Nobody moves. A lady with a hat-box shows you, with her hand, where the end of it is.', 4.5); },
  /* one of them has lost her place */
  c_dropin() {
    const F = G.flags, V = G.v, s = DF().set; if (F.c_drop) return; F.c_drop = 1; const w = vale_() || us_()[0], f = nemOn_('c_square', 5.2, 3.4, { yaw: -PI / 2, stay: 6, stY: -PI / 2, fall: 0 }); V.nr = ['c_square', 'c_shaft']; sfx('smash', f, 1.5); sfx('roar', f, 1.2); Fx.go('quake', 'c_square', 1.3); Fx.go('bits', 'c_square', f.x, .2, f.z, [.3, .28, .26], 22); f.cool = 2;
    for (const q of us_()) if (q.room === 'c_square') tell(q, 'It comes down off the roof of the Courier, and lands on its feet, and the road doesn’t.', 3.5); V.bsI = w.i; if (F.c_air && !F.busin) after(.9, 'c_busask'); else f.stay = [4, 3, 2.2, 1.5][s]; pursuitGoal();
  },
  c_busask() { const F = G.flags, V = G.v, f = nem_(); if (F.busin || V.busQ || !f) return; V.busQ = 1; Choice.ask('bus', 'It is standing behind the bus, and the road goes downhill from there.', [['brake', 'Let the brake off'], ['tower', 'Run for the clock']], 4.4, 'tower'); },
  c_bus(k) {
    const F = G.flags, V = G.v, s = DF().set, w = vale_() || us_()[0], f = nem_(); if (F.busin) return; F.v_bus = k; if (k !== 'brake') { if (f) { f.stay = 0; f.lull = [2.6, 1.8, 1.2, .6][s]; } return tell(w, 'You run.', 1.2); }
    for (const a of G.party) { if (a.by) release(a.by); if (a.stn) Post.leave(a); } mark('bus'); tm_('bus'); Scene.play('bus', () => {
      F.busin = 1; nemOff_(); V.nhp = .55; V.nr = []; for (const a of G.party) if (a.room === 'c_square' && alive(a)) { if (a.z > .9 && a.z < 5.2) bring_(a, 'c_square', a === w ? -5.2 : -4.2, .35, PI / 2); } for (const o of G.foes) if (o.room === 'c_square' && o.in_) o.x = BUSQ_ + (o.x - BUSP_[0]); else if (o.room === 'c_square' && o.st !== 'dead' && o.x > .5 && o.z > 1.9 && o.z < 4.6) killFoe(o, w, true); sfx('glass', at3_('c_square', 10, 3.2), 1.4); part_('c_square', 3.6, 3.2); pursuitGoal();
    });
  },

  /* ---- the clock ---- */
  c_ruth(i) {
    const F = G.flags, V = G.v, w = G.party[i] || vale_(); if (F.c_rut) return; F.c_rut = F.c_tuned = 1; V.mw = w.i; mark('radio'); for (const a of G.party) if (a.stn === 'c_tune') Post.leave(a); let t = .5; const v = (s, d, me) => { if (me) after(t, 'say', w.i, s); else after(t, 'voice', 'Ruth', s, d); t += d + .25; };
    v('…on the half hour. This is Hollis. Is there anybody on this?', 3.6); v('Ruth. It’s Valerie.', 2, 1); v('Well, I’m damned.', 1.9); v('Where are you? I can see eleven fires. Which one are you?', 3.8); v('I’m in the clock.', 1.8, 1); v('I can see the clock. It’s lit. Put the arms straight out for me, both of them. I’ll come to that.', 5); after(t, 'tellP', w.i, 'Straight out, both of them: that is a quarter to three. All four faces have to say so. She could be coming from anywhere.', 6); pursuitGoal();
  },
  c_level(i) {
    const F = G.flags, V = G.v, s = DF().set, al = alone_(); if (F.c_lev) return; F.c_lev = F.faces = 1; V.mw = i; mark('arms'); for (const a of G.party) if (a.stn === 'c_faces') Post.leave(a); V.clock = { t: [95, 108, 120, 135][s], l: 'until she is over the clock' }; V.glT = V.clock.t * .60; V.wvT = F.c_barred ? 34 : 7; V.wvN = 0; V.shade = Math.max(V.shade || 0, .35); sfx('strike8', at3_('c_tower', 0, 0, 2), .8); after(.7, 'voice', 'Ruth', 'Quarter to three. I have you. Two minutes, and don’t go anywhere.', 4.2); after(6, 'tellAll', 'Everybody else in Oakhaven can see it as well.', 3); void al; pursuitGoal();
  },
  c_glass() {
    const F = G.flags, V = G.v, s = DF().set, in_ = here_('c_tower'); if (F.ndial) return; for (const a of G.party) { if (a.stn) Post.leave(a); } const go = () => {
      F.ndial = 1; V.shade = 0; for (const a of G.party) if (a.room === 'c_tower' && a.z < -2.2 && Math.abs(a.x) < 2.2) bring_(a, 'c_tower', a.x < 0 ? -2.4 : 2.4, -1.4, PI); const f = nemOn_('c_tower', 0, -3.1, { yaw: .15, lull: [3, 2.2, 1.5, .8][s] * (alone_() ? 1.25 : 1) }); f.hp = f.mhp * clamp(Math.max(V.nhp || 1, .55), .5, 1); V.nr = ['c_tower', 'c_shaft']; sfx('glass', f, 1.8); sfx('smash', f, 1.2); Fx.go('bits', 'c_tower', 0, 1.6, -4.1, [.9, .88, .78], 40); Fx.go('quake', 'c_tower', 1.2); pursuitGoal();
    }; if (in_) Scene.play('glass', go); else go();
  },
  c_above() { const F = G.flags, V = G.v; if (V.over) return; V.over = 1; V.clock = null; unlock('c_trap'); sfx('rotor', at3_('c_tower', 0, 0, 6), 1.2); voice('Ruth', 'I’m over you. Come up.', 2.6); after(2.8, 'tellAll', 'The trap is at the top of the iron ladder. All the glass has begun to hum.', 4); void F; pursuitGoal(); },
  c_top(i) {
    const F = G.flags, V = G.v, s = DF().set, w = G.party[i] || vale_(); if (F.c_final) return; F.c_final = F.in1_c_bell = 1; V.mw = w.i; if (w.tr) Pass.end(w, 1); const f0 = nem_(); if (f0) { if (f0.grab) release(f0); G.v.nhp = f0.st === 'down' ? .5 : clamp(f0.hp / f0.mhp, .4, 1); G.foes = G.foes.filter(o => o !== f0); } Scene.play('bell', () => {
      gather_('c_bell', [[2.6, 2.7, -2.4], [-1.4, 3.0, 2.6]]); const f = nemOn_('c_bell', 2.9, -2.4, { yaw: -.6, lull: [3, 2.2, 1.6, 1][s] }); f.hp = f.mhp * clamp(V.nhp || .7, .45, [.62, .72, .84, .95][s]); V.nr = ['c_bell']; V.heli = [-12.6, 3.2, -3.4, 1.25]; V.clock = { t: [130, 110, 100, 92][s] * (alone_() ? 1.1 : 1), l: 'Ruth can hold it for' }; tellAll('It weighs what it weighs, and there is only the wall round you. There is a great deal of bell in the middle.', 5); pursuitGoal();
    });
  },
  /* it is down, for the moment. She can come in */
  c_helin(i) {
    const F = G.flags, V = G.v, w = vale_() || G.party[i] || us_()[0], m = who_('mateo'); if (F.c_heli || F.c_done) return; F.c_heli = 1; V.clock = null; V.mw = w.i; for (const a of G.party) { if (a.stn) Post.leave(a); if (a.by) release(a.by); } if (m && m.st === 'down') { Act.set(m, 'free'); m.hp = Math.max(m.hp, m.mhp * .3); } if (w.st === 'down') { Act.set(w, 'free'); w.hp = Math.max(w.hp, w.mhp * .3); }
    Scene.play('heli', () => { V.heli = [-7.6, 1.5, -1.3, 0]; gather_('c_bell', [[-1.7, -.5, -PI / 2], [-2.5, 1.0, -1.9]]); Choice.ask('line', 'It has put a line through her tail, and it is holding on.', [['cut', 'Cut it'], ['jump', 'Jump']], 4, 'cut'); });
  },
  c_line(k) {
    const F = G.flags, V = G.v, w = vale_() || us_()[0]; if (F.c_done) return; F.c_done = 1; V.clock = null; V.ln = k; F.v_line = k; if (k !== 'late') mark('line'); nemOff_(); V.nr = []; for (const a of G.party) { if (a.stn) Post.leave(a); if (a.by) release(a.by); if (alive(a) && a.st === 'down') { Act.set(a, 'free'); a.hp = Math.max(a.hp, a.mhp * .2); } } V.exit = 'c_bell'; pursuitGoal();
    Scene.play('barb', () => { V.heli = null; G.foes = G.foes.filter(f => f.room !== 'c_bell'); for (const a of G.party) if (alive(a) && !a.saved) { if (a.room !== 'c_bell') bring_(a, 'c_bell', -1.6, 1.4, 0); Script.leave(a); } void w; });
  }
});
