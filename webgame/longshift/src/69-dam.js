/* ---------- three: High Water. Harrow Dam, 05:10 ---------- */
const mama_ = () => G.foes.find(f => f.ty === 'mother' && f.st !== 'dead'), HALL_ = (x, z) => ({ room: 'd_turb', x, z }), link_ = id => LINKS.find(l => l.id === id);
const shout_ = (room, a, b, t = 5) => { for (const p of G.party) if (alive(p) && p.ctl !== 'ai') tell(p, p.room === room ? a : b, t); };
/* --- number one. The wheel says how much water she gets, the needle says whether she is in step with the county, and the switch puts her on the bars. All three are on the stand in the hall, and so, asleep behind whoever is standing there, is the other thing --- */
const SPR = .033, SPIN = .06, rpm_ = V => 300 + (V.slip || 0) / SPR, topOff = V => ((V.ph + .5) % 1 + 1) % 1 - .5, syncW = () => Bench.lay('gov').w * (G.flags.mine_ines ? 1.4 : 1);
function syncStep(dt) {
  const F = G.flags, V = G.v; if (!F.brk) return; if (F.power3) { V.slip = 0; V.ph = 0; return; } const L = Bench.lay('gov'); if ((V.drf -= dt) <= 0) { V.drf = rr(6, 9); V.dr = rr(-L.dr, L.dr); }
  const t = clamp((Bench.st('gov')[0] - L.z) * SPIN + (V.dr || 0), -.9, .9); V.slipT = Math.abs(t) < .05 ? t < 0 ? -.05 : .05 : t; V.slip = damp(V.slip, V.slipT, .9, dt); V.ph = (V.ph + V.slip * dt + 10) % 1;
}
function stir_() {
  const V = G.v, M = mama_(); noiseAt(HALL_(-3.4, -2), 12); if (!M || !M.sleep) return; sfx('groan', M, 1.6); Fx.go('quake', 'd_turb', .8); const f = newFoe('walker', 'd_turb', 3.1, .5, { st: 'rise', yaw: -.6, hunt: 1 }); sfx('split', f);
  if (V.trips > 2 && DF().set > 2) return after(1.2, 'mumWakes'); shout_('d_turb', 'Behind you she turns over, the way people do in bed. Something comes off her, and gets up.', 'Through the floor, something turns over.');
}
function throwIn(p) {
  const F = G.flags, V = G.v, s = V.slip, d = Math.abs(topOff(V)); if (F.power3 || !F.brk || V.knT > G.t) return; V.knT = G.t + 1.3; sfx('clank', p, 1.5); if (Math.abs(s) <= .16 && d <= syncW()) return inStep(p);
  V.trips = (V.trips || 0) + 1; V.dr = rnd() < .5 ? -.13 : .13; V.drf = rr(4, 6); sfx('trip', p, 1.5); sfx('slam', HALL_(-3.4, -2), 1.2); Fx.go('flash', 'd_turb', -2.6, .95, .08, 3); Fx.go('quake', 'd_turb', .8); hurtPerson(p, 5, 0, null, { quiet: 1, burn: 1 });
  tellAll(Math.abs(s) > .16 ? 'She was going round too fast. The switch comes back out in your hand with a blue bang, and the floor jumps.' : 'Not at the top. The switch comes back out with a blue bang, and the floor jumps.', 4.5); after(.8, 'stir');
}
Late.stir = stir_;
function inStep(p) {
  const F = G.flags, V = G.v; F.power3 = 1; V.slipT = 0; mark('sync'); unlock('d_turb'); unlock('d_crest'); { const a = Post.who('gov'); if (a) Post.leave(a); } sfx('power', p, 1.6); quiet(16);
  Scene.play('wake', () => { sfx('shutter', HALL_(-6, 5.8), 1.4); F.motherAt = G.t + 2.2; goal('It is awake. Kill the thing on number two. It is soft where it opens'); after(8.5, 'voice', 'A loudspeaker in the wall', 'Control to Harrow. We are showing your number one back in step. There should be nobody there. Who is that?', 6); after(16, 'ringHint'); });
}
Late.ringHint = () => { if (!G.flags.relief && !G.v.call) tellAll('There is an army telephone on the table in the control room, and somebody at the other end of it.', 5); };
Late.mumWakes = () => {
  const F = G.flags, M = mama_(); F.motherAt = 0; if (!M || !M.sleep) return; M.sleep = 0; M.st = 'chase'; F.awake = 1; M.shed = 16; for (const [i, l] of (M.limbs || []).entries()) l.wait = 3.5 + i * 1.4; sfx('roar', M, 1.8); sfx('split', M); Fx.go('quake', 'd_turb', 1.2); shout_('d_turb', 'All the faces open their eyes. Not at once. From the top down.', 'Below you, a great many people breathe in.');
  if (!F.power3) goal('It is awake, and the hall is dark. Get number one into step'); else goal('Kill the thing on number two. It is soft where it opens, and there is a crane');
};
/* --- the crane. It goes along to where you drag it, and it lets go when you tell it to. She does not keep still for it: she leans at whoever is nearest, and if there is nobody, she rocks --- */
function craneStep(dt) {
  const V = G.v, M = mama_(), want = CRX(Bench.st('crane')[0]); if (V.cx === undefined) V.cx = CRANE[0]; if (craneT(V) > 2.2) { const d = want - V.cx, a = Math.abs(d); V.cx = a < .012 ? want : V.cx + Math.sign(d) * Math.min(a, Math.min(3.2, a * 3.6 + .12) * dt); }
  if (V.drop && G.t > V.drop.t) { const q = V.drop; V.drop = 0; craneHit(V.crH, q.by); } if (!M || M.sleep) return;
  let n = null, d = 5.6; for (const a of G.party) if (a.room === 'd_turb' && alive(a) && a.st !== 'hide') { const q = dist2(a, M); if (q < d) { d = q; n = a; } } V.lxN = n ? n.i : -1; V.lxW = n ? clamp((n.x - M.x) / 2.2, -1, 1) : Math.sin(G.t * TAU / 9.5) * .95; V.lx = damp(V.lx || 0, V.lxW, 1.9, dt); M.lean = V.lx;
}
/* where it will come down is settled as it is let go: the crown of her, a shoulder, the bulk of her, or the floor */
function dropHook(p) {
  const V = G.v, M = mama_(); if (craneBusy(V)) return 0; const x = V.cx ?? CRANE[0], c = M ? crown_(M) + clamp(((V.lxW || 0) - (V.lx || 0)) * 1.9 * .42, -.5, .5) * .78 : 99, o = Math.abs(x - c);
  V.crT = G.t; V.crH = o < .58 ? 3 : o < 1.15 ? 2 : M && Math.abs(x - M.x) < 1.95 ? 1 : 0; V.drop = { t: G.t + .42, by: p.i }; sfx('shutter', p, 1.1); return 1;
}
function craneHit(h, by) {
  const V = G.v, M = mama_(), ok = h === 3, x = V.cx, z = craneZ(x), at = HALL_(x, z), p = G.party[by]; sfx('slam', at, 2); sfx('smash', at, 1.2); Fx.go('quake', 'd_turb', ok ? 1.7 : 1.1); if (h) Fx.go('splash', 'd_turb', x, h > 2 ? 2.4 : 1.6, z + .35, [.5, .42, .24], ok ? 46 : 16); else Fx.go('bits', 'd_turb', x, .2, z, [.5, .45, .38], 26);
  for (const a of G.party) if (a.room === 'd_turb' && able(a) && hyp(a.x - x, a.z - z) < 1.0) hurtPerson(a, 14, 0, at); if (!M) return; if (M.sleep) Late.mumWakes(); if (ok) { mark('crane'); if (V.lxN >= 0 && V.lxN !== by) mark('steer'); } M.hp -= M.mhp * [0, .015, .04, .12][h]; if (M.hp <= 0) return Boss.fall(M, p);
  if (h) { M.scream = ok ? 1.6 : .5; Boss.open(M, ok ? 7 : h > 1 ? 1.5 : 0); sfx('roar', M, ok ? 1.5 : 1); } if (h > 1) for (const l of M.limbs || []) if (l.st !== 'rest') { l.st = 'back'; l.t = 0; }
  tellAll(['It goes into the floor, a long yard to one side of her.', 'It comes down on the bulk of her, and she takes no notice at all.', 'It takes her across the shoulder. She has felt it, and that is all.', 'Nine tons, straight down through the crown of her. She splits. Now, while she is open.'][h], 3.5);
}
/* --- bulkhead three: hung level, it goes up by itself and it stays there. It does not stay for ever --- */
const LEAF_ = [-.88, BULK - .06, .88, BULK + .30], inPit = a => a.room === 'd_drain' && a.z < BULK + .1, under_ = a => a.room === 'd_drain' && a.z < BULK + .62, gateUp = () => (G.v.gate || 0) > .72, BAR_ = { room: 'd_drain', x: .6, z: BULK + .2 }, level_ = () => Bench.won('beam'), SINK = [18, 15, 13, 11];
/* it has been hung: this is how it was done, in case somebody has to do it again in a hurry */
function doorFree(p) {
  const F = G.flags, V = G.v; V.bk = Bench.st('beam').slice(); V.bmT = G.t + 1.5; V.bm0 = G.t; if (F.burst) { if (G.party.some(a => a !== p && alive(a) && under_(a))) mark('bar'); if (V.gate > .3) tell(p, 'It catches itself, and starts back up.', 2.6); return; }
  tell(p, 'It lies level. Behind the wall something lets go, and the door starts up by itself, no faster than a lift.', 4); goal('Under the flood door. Pollard went in there with the red key on');
}
function bulkStep(dt) {
  const F = G.flags, V = G.v, S_ = Stage.get('d_drain'), h = level_() || V.give > 0, o = V.gate || 0, slow = !h && F.burst && o > .72; if (V.give > 0) V.give -= dt; V.gate = clamp(o + (h ? dt / 2.2 : slow ? -dt * .28 / SINK[DF().set] : -dt / .5), 0, 1); V.sk = slow ? 1 : 0; if (h && !V.gm && o < 1) { V.gm = 1; sfx('shutter', BAR_, 1.1); } if (!h) V.gm = 0;
  if (slow && (V.ck = (V.ck || 0) - dt) <= 0) { V.ck = 1.5; sfx('groan', BAR_, .3); } if (!h && o > .12 && V.gate <= .12) { sfx('slam', BAR_, 1.8); Fx.go('quake', 'd_drain', .9); Fx.go('splash', 'd_drain', 0, .2, BULK + .3, [.35, .42, .38], 20); }
  if (V.gate < .72 && !S_.bar) {
    /* nobody is left standing inside a door: out if they were on the way out */
    for (const a of G.party) if (a.room === 'd_drain' && alive(a) && Math.abs(a.x) < 1.2 && a.z > BULK - .36 && a.z < BULK + .6) { a.z = a.z > BULK - .12 ? BULK + .6 : BULK - .36; a.path = null; }
    S_.bar = 1; S_.leaf = BULK + .12; for (let j = 0; j < S_.nh; j++) for (let i = 0; i < S_.nw; i++) { const x = -S_.W / 2 + (i + .5) * .25, z = -S_.D / 2 + (j + .5) * .25; if (Math.abs(x) < 1.0 && z > BULK - .30 && z < BULK + .55) S_.g[j * S_.nw + i] = 1; }
    for (const a of [...G.party, ...G.foes]) if (a.room === 'd_drain') { a.path = null; if (Math.abs(a.x) < 1.0 && a.z > BULK - .34 && a.z < BULK + .58) { a.z = a.z < BULK + .12 ? BULK - .40 : BULK + .62; if (o > .15 && a.ctl && alive(a)) { hurtPerson(a, 8, 0, BAR_, { quiet: 1 }); if (a.ctl !== 'ai') tell(a, 'It comes down on your shoulder. You go the way you were falling.', 3); } } }
  } else if (V.gate >= .72 && S_.bar) { S_.bar = 0; S_.leaf = 0; Stage.nav(S_); for (const a of [...G.party, ...G.foes]) if (a.room === 'd_drain') a.path = null; }
  /* what was behind the wall */
  if (F.burst) { V.fl2 = F.open3 ? Math.max(.12, V.fl2 - dt / 20) : Math.min(1.25, V.fl2 + dt * (V.gate > .3 ? .016 : .029)); V.flood = V.gate > .3 && V.fl2 > V.flood + .05 ? Math.min(.62, V.flood + dt / 95) : Math.max(.12, V.flood - dt / 120); }
  if (V.fl2 > .98) { V.dk = (V.dk || 0) - dt; if (V.dk <= 0) { V.dk = .8; for (const a of G.party) if (inPit(a) && alive(a) && a.st !== 'cross') { hurtPerson(a, 6, 0, null, { force: 1, quiet: 1 }); if (a.ctl !== 'ai' && !(a.gsT > G.t)) { a.gsT = G.t + 6; tell(a, 'It is over your mouth. Get out.', 3); } } } }
}
/* shut in behind it. With water on both sides it weighs half of what it did: enough for somebody who has nobody to shout for, and for anybody with it over their mouth */
const shutIn = p => inPit(p) && !!G.flags.burst && !level_() && !(G.v.give > 0) && !gateUp(), onOwn = p => !G.party.some(b => b !== p && able(b) && !inPit(b)), afloat = p => G.v.fl2 > (onOwn(p) ? .62 : .98);
const heave_ = p => Act.work(p, 2.6 / (p.k.strong || 1), 'heave', [], { pose: 'low', snd: 'clank' });
DONE.heave = p => { if (!shutIn(p)) return; G.v.give = 5; sfx('shutter', BAR_, 1.2); Fx.go('splash', 'd_drain', p.x, .3, BULK - .1, [.35, .42, .38], 16); tell(p, 'It comes. There is as much water under it now as there is against it. Go.', 3); };
/* the wall goes when he is moved, and the shock of it has a weight off its hook */
function burst_(p) {
  const F = G.flags, V = G.v; if (F.burst) return; F.burst = 1; mark('red'); if (level_()) { const L = Bench.lay('beam'), s = Bench.own('beam'); let j = -1; s.forEach((h, i) => { if (h && (j < 0 || L.w[i] < L.w[j])) j = i; }); if (j >= 0) s[j] = 0; sfx('clank', BAR_, 1.4); sfx('drop', BAR_, 1); }
  for (const [x, z] of [[1.3, -7.4], ...(mob() > 1 ? [[-1.4, -4.6]] : [])]) newFoe('walker', 'd_drain', x, z, { st: 'rise', hunt: 1, look: 'w_fitter' }); after(.2, 'burst');
}
Late.burst = () => { sfx('smash', { room: 'd_drain', x: 2, z: -4.4 }, 1.5); sfx('splash', { room: 'd_drain', x: 2, z: -4.4 }, 1.8); Fx.go('quake', 'd_drain', 1.1); Scene.play('burst', () => { for (const p of humans()) tell(p, inPit(p) ? 'Something has come off the beam, out there, and the door is on its way down. Not fast. Go.' : p.room === 'd_drain' ? 'A weight jumps off the beam, and the door begins to sink. Hang it back.' : 'Under the floor, something lets go.', 4.5); }); };
/* --- the telephone. He has an answer for anything that you could say to him. He has none for what you can show him --- */
const EVK = ['film', 'book', 'letter', 'cab', 'order', 'list', 'lund', 'pollard', 'photo', 'env', 'ledger'];
/* s: what you tell him while the light goes across it. r: what he says */
const EVID = {
  film: { has: (F, S) => S.reel, s: 'There’s a film. The third of November, on Tenter Hill. You can read the number on the lorry.', r: '“That reel was destroyed,” he says. Then you hear him hear himself say it.' },
  book: { has: (F, S) => S.book, s: 'This is the register from Alder Street. The first name in it was brought in on the fourth.', r: '“Registers are often wrong,” he says. He does not say it to you.' },
  letter: { has: F => F.note_letter, s: 'You wrote to this dam on the fifth. “It is of no importance.” That’s your name at the bottom.', r: 'He does not say anything for so long that you think the line has gone. “Dates,” he says.' },
  cab: { has: F => F.mine_cal, s: 'You came up here on the fifth, in a taxi. Eighteen pounds forty, and no tip.', r: '“I had a receipt for that,” he says.' },
  order: { has: F => F.note_order, s: 'Your own sapper counted the lit windows in Cooper’s Row at two this morning. Thirty-one.', r: 'You hear him put his hand over the receiver. You hear him take it off again. “It says here that it is empty,” he says.' },
  list: { has: (F, S) => S.list, s: () => Story.get().baths === 2 ? 'Twelve names, and the nurse’s. They’re in Alder Street now, and they are breathing.' : 'Twelve names, and the nurse’s. They were in Alder Street at half past three, when you lit it.', r: '“Nobody sent me any names,” he says.' },
  lund: { has: F => F.lun_low, s: 'Your night engineer has been counting their lights, all week. Thursday is still bin day.', r: '“They were told to go,” he says. “It was in the newspaper.”' },
  pollard: { has: F => F.note_pollard, s: 'Water’s what it grows in. Pollard drew it. It was the size of a football, and then it was the size of a van.', r: '“No,” he says. Then he says it again, and it is not to you.' },
  photo: { has: F => F.mine_walt, s: 'March 1953. They opened the relief channel, and the water went round them, and out by the docks. It only took a quarter.', r: '“That channel is closed.” “Who closed it?” says somebody else in the room with him, quite quietly.' },
  env: { has: F => F.mine_june, n: 2, s: 'This one isn’t for you. It’s for Miss Arkwright, at the Exchange.', r: '“Oh,” says another voice altogether. “That’s mine. He sends them down with the girl on the bicycle.” You hear her pull her chair in. He has not noticed.' },
  ledger: { has: (F, S) => S.ledger, s: 'This is the army’s own book, from under the ice works. Forty-one names, in January of 1957. There is a column for when they went home, and it’s empty.', r: '“That establishment does not exist,” he says. There is a pause. “Is there a Davy in it?” says somebody behind him. “Davy Marsh?”' }
};
const VANE = [
  '“This is Control.” A man, tired, in a good coat by the sound of him. “That station is closed. It is very regrettable. It began on the nineteenth, and in seven days nobody could have done more than we have. The release goes at six.”',
  '“It makes no odds. The low town was cleared on Tuesday. I have it in writing. You would be drowning furniture.”',
  '“Then they should have left. Listen to me. It is in the streets. The water will wash it out. It is the only thing that will. That is what the water is for.”'
], ARKW = '“I’m sorry, caller. I’ve been listening. I’m not supposed to.” It is not him. It is the exchange. “My mother’s in Cooper’s Row. Third floor back. She won’t have left. She’s got the cat.”';
const wire_ = (who, s, t = 2.6) => { s = s.replace(/[“”]/g, ''); Net.ev('y', who, s, t); if (G.me && G.me.stn !== 'phone') UI.hear({ c: { short: who }, far: 1 }, s, t); }, slow_ = s => clamp(s.length / 19, 2.6, 8.5), callOn = V => !!V.call && V.call.s !== 9, evLeft = V => (V.ev3 || []).some(i => !Bench.st('papers')[i]);
/* whatever anybody has found goes down on the table, in the order that it was found */
function evStep() { const F = G.flags, V = G.v, H = V.ev3 || (V.ev3 = []); if (G.t < (V.evT || 0)) return; V.evT = G.t + .35; const S = Story.get(); EVK.forEach((k, i) => { if (!H.includes(i) && EVID[k].has(F, S)) H.push(i); }); }
const callHint = F => !F.note_letter ? 'There is a tray of letters on the desk by the window that nobody has been through.' : !F.note_order ? 'The soldier on the floor has something in his breast pocket.' : !F.note_pollard ? 'Pollard wrote things down. His notebook will be where he was working, in the drainage gallery.' : !F.lun_low ? 'The man out on the crest has been counting something.' : 'Somebody must have written something down.';
function callNext(p) {
  const F = G.flags, V = G.v, C = V.call, you = (s, t) => { say(p, s, t); C.t = `“${s}”`; C.w = t; }, they = (who, s, t) => { C.t = s; C.w = t || slow_(s); wire_(who, s); };
  switch (C.s) {
    case 1: C.s = 10; return you('Harrow Dam. Put me through to Control.', 2.2);
    case 10: C.s = 2; mark('call'); sfx('switch', p, .8); return they('Control', VANE[0]);
    case 2: {
      if (C.k < 0) { if (evLeft(V) || C.w > -2.5) return; C.ask = 1; C.w = 0; Post.leave(p); wire_('Control', 'Is that all? I have a great many calls.'); return tell(p, `He has not put it down. He would listen, if you had something else to show him. ${callHint(F)}`, 7); }
      const E = EVID[EVK[C.k]]; C.k = -1; C.n += E.n || 1; C.v++; if (C.n < 3) return they(E.n ? 'Exchange' : 'Control', `${E.r} ${VANE[Math.min(2, C.v)]}`); C.s = 3; return they('Exchange', `${E.r} Then a click. ${ARKW}`);
    }
    case 3: if (F.lund) { C.s = 30; return you('Mr. Lund’s alive. He’s up on the crest.', 2.4); }
    case 31: C.s = 4; return you('There’s a relief channel. It goes out by the docks.', 2.6);
    case 30: C.s = 31; F.arkw = 1; return they('Exchange', '“Is he?” she says. “Is he really?” And then, when you had stopped waiting for it: “He writes a lovely letter.”');
    case 4: C.s = 5; return they('Exchange', '“They shut that on the fourteenth. I put the call through. I can ring the lock-keeper. He’ll open it, if I tell him it’s the Board. But it’ll only carry a quarter. Not a drop over. Can you hold it at a quarter?”');
    case 5: C.s = 6; return you('Yes.', 1.4);
    case 6: C.s = 9; F.relief = 1; mark('relief'); V.doorT = 0; Post.leave(p); sfx('bell', p, .5); they('Exchange', F.siren ? '“Then I’ll ring him now. Mind how you go, caller.”' : '“Then I’ll ring him now. And you might sound that siren. They’ll want to watch.”'); quiet(12); after(6.2, 'tellAll', 'A long way below, by the docks, something that has been shut for twelve days is being opened by hand.', 5); keyGoal();
  }
}
/* a thing on the glass: the light goes over it, and you tell him what it is */
function layOn(p, i) { const V = G.v, C = V.call, E = EVID[EVK[i]], s = typeof E.s === 'function' ? E.s() : E.s; C.k = i; C.sc = G.t + 2.2; C.w = Math.max(2.5, slow_(s) * .82); C.t = `“${s}”`; say(p, s, slow_(s) * .8); sfx('scan', p); mark('told'); }
function callStep(dt) {
  const F = G.flags, V = G.v; if (!F.power3 || F.relief) return; evStep(); const p = Post.who('phone');
  if (p && !V.call) { V.call = { s: 1, k: -1, n: 0, v: 0, w: 4.4, sc: 0, t: '“Exchange.” A woman’s voice, and a very long way behind it, a great many others. “That’s a Board line. Who is this, please?”' }; wire_('Exchange', 'Exchange. That’s a Board line. Who is this, please?'); quiet(24); V.doorT = G.t + 12; }
  const C = V.call; if (p && C) { if (C.ask) { C.ask = 0; if (evLeft(V)) { C.t = '“Well?” he says.'; C.w = 1.2; } else { C.t = '“Is that all?” he says. “I have a great many calls.”'; C.w = 1.5; } } C.w -= dt; if (C.w <= 0) callNext(p); }
  /* they can hear a bell from anywhere in the building */
  if (callOn(V) && !C.ask && V.doorT && G.t > V.doorT) {
    V.doorT = G.t + rr(15, 20) * [2, 1.6, 1.3, 1.1, 1][Math.min(4, G.party.filter(alive).length)] / (.8 + mob() * .12); const R_ = ['d_lift', 'd_crest', 'd_cable'].sort(() => rnd() - .5), r = R_.find(r => !G.foes.some(f => f.room === r && f.hunt && f.st !== 'dead'));
    if (r && G.foes.filter(f => f.st !== 'dead' && ['d_ctrl', 'd_lift', 'd_crest', 'd_cable'].includes(f.room)).length < 3 + mob()) { const d = DOORS[r].find(d => d.to === 'd_ctrl'), a = rr(-1, 1), S_ = Stage.get(r); let x = d.ix + d.n[0] * 2.4 + d.n[1] * a, z = d.iz + d.n[1] * 2.4 + d.n[0] * a; if (Stage.blocked(S_, x, z, .3)) [x, z] = spot(r, 2.4); newFoe('walker', r, x, z, { hunt: 1 }); }
  }
}
Late.lineUp = i => { const F = G.flags, p = G.party[i]; if (F.wired) return; F.wired = 1; mark('line'); if (p && p.stn === 'line') Post.leave(p); shout_('d_ctrl', 'The lamp burns green, and the little bell gives half a ring. There is somebody there.', 'Somewhere above you, half a ring of a bell.', 4); if (p && p.ctl !== 'ai' && able(p)) after(.45, 'post', i, 'phone'); };
/* --- two keys, and a wall that will take one of three answers --- */
/* how long it has been since one of the players had their hands on it, or stood within an arm's length of it. Partners do not take a thing out of anybody's hands */
const left_ = (id, from) => { const V = G.v, L = V.lf || (V.lf = {}), P = Post.def(id); if (L[id] === undefined) L[id] = Math.floor(from || G.t); if (humans().some(h => h.stn === id || h.room === P.room && hyp(h.x - P.x, h.z - P.z) < 1.9)) L[id] = Math.floor(G.t); return G.t - L[id]; };
const KNAME = ['red', 'blue'], KP = [{ x: -5.35, z: 1.55, yaw: 0 }, { x: 4.95, z: -1.4, yaw: PI / 2 }], keyHold = () => [14, 12, 11, 10][DF().set], keyLive = i => { const k = G.v.kt && G.v.kt[i]; return k && k.t > G.t ? k : null; };
function keyGoal() {
  const F = G.flags, has = k => F['in_' + k] || G.party.some(a => able(a) && Bag.find(a, k) >= 0), r = has('keyred'), b = has('keyblue'), M = mama_(); if (F.open3 || F.quarter) return;
  goal(F.power3 && M ? 'Kill the thing on number two. It is soft where it opens, and there is a crane' : !F.power3 ? F.brk ? 'Bring number one into step, at the governor in the hall' : 'Get into the turbine hall. The shutter is dead' : r && b ? F.relief ? 'Both keys to QUARTER, one straight after the other' : 'Turn both keys, one straight after the other. Or ring Control first, and find out what a quarter would take' : r ? 'Find the blue key. It is kept in the crew safe' : b ? 'Find the red key. Pollard has it, behind the flood door' : 'Find the two release keys: red behind the flood door, blue in the crew safe');
}
/* round one notch, or back one. Whatever it is left at, it stays for a little while and then springs back */
function keyTo(p, i, b) {
  const F = G.flags, V = G.v, k = keyLive(i), v = k ? k.v === 'full' ? 2 : 1 : 0, q = F.relief && !mama_(); let n = clamp(v + (b > 0 ? 1 : -1), 0, 2); if (n === 1 && !q) n = b > 0 ? 2 : 0; if (F.open3 || F.quarter || n === v) return 0;
  if (n === 2 && mama_() && !V.sure) { V.sure = 1; sfx('locked', p); tell(p, 'The red lamp says No. 2 OBSTRUCTED. Lift the gates against that, and the wall goes with them. Turn it again if you mean it.', 6); return 0; }
  V.kt[i] = n ? { v: n === 2 ? 'full' : 'qtr', t: G.t + keyHold() } : 0; V.kq = 0; sfx(n ? 'clank' : 'tick', p, 1.3); if (n && !keyLive(1 - i) && !V.ksd) { V.ksd = 1; tell(p, 'It is over, and it wants to come back. The other one, before it does.', 3.5); } return 1;
}
function keyStep(dt) {
  const F = G.flags, V = G.v, a = keyLive(0), b = keyLive(1); if (F.open3 || F.quarter) return; for (const i of [0, 1]) if (V.kt[i] && V.kt[i].t <= G.t) { V.kt[i] = 0; sfx('trip', { room: 'd_ctrl', ...KP[i] }, .8); }
  if (a && b && a.v === b.v) { if ((V.kq = (V.kq || 0) + dt) > .4) release3(a.v); } else V.kq = 0;
}
function release3(v) {
  const F = G.flags, V = G.v, at = { room: 'd_ctrl', x: 0, z: 0 }; mark('keys'); for (const k of ['ka', 'kb', 'phone', 'line']) { const a = Post.who(k); if (a) Post.leave(a); } sfx('horn'); sfx('drain', null, 2); Fx.go('quake', 'd_ctrl', 1.4);
  if (v === 'qtr') { F.quarter = 1; V.mot = [0, 0, 0]; V.jam = [0, 0, 0]; const n = G.party.filter(alive).length; V.jn = [0, 1, 2].map(i => n < 2 ? [.30 + i * .16] : [.16 + i * .10 + rnd() * .06, .56 + i * .11 + rnd() * .06]); V.clock = { t: [165, 150, 140, 130][DF().set] + (n < 2 ? 25 : 0), l: 'The clutches let go', n: '' }; V.quiet = 0; V.comeT = 4; const L = npc('lund'); if (L && F.lundfix && L.st !== 'lean') after(2.5, 'lundGo');
    return Scene.play('quarter0', () => { goal('Out onto the crest. The motors wind the gates to a quarter, and a motor that jams must be cranked by hand'); tellAll('Three gates, three motors. They have not been asked to do this since 1953.', 4.5); }); }
  F.open3 = 1; if (mama_()) F.broke = 1; V.clock = { t: F.broke ? 50 : F.siren ? 100 : 82, l: F.broke ? 'The wall goes' : 'The crest goes' }; V.comeT = 1; Scene.play('gates', () => { tellAll(F.broke ? 'That noise is not the water. That noise is the wall.' : 'Under your feet, something the size of a street has begun to move.', 5); goal('Out by the crest door, and west to the road'); });
}
/* --- a quarter: three motors that have not turned in years, and everything that lives in the lake --- */
function gatesStep(dt) {
  const F = G.flags, V = G.v; if (!F.quarter || F.qdone || F.late) return; const T = [], L = npc('lund'); if (L && L.stn === 'mot0') L.pose = V.jam[0] > 0 ? 'crank' : 'talk';
  for (let i = 0; i < 3; i++) {
    const at = { room: 'd_crest', x: GMOT[i], z: 1.9 }, h = Post.who('mot' + i); if (V.jam[i] > 0) { if (h) { V.jam[i] -= dt * (h.npc ? .7 : h.k.strong || 1); if ((V.ck = (V.ck || 0) - dt) <= 0) { V.ck = .4; sfx('clank', at, .8); } if (V.jam[i] <= 0) { V.jam[i] = 0; mark('wind'); sfx('unlock', at, 1.4); if (!h.npc) Post.leave(h); tellAll(`Number ${i + 1} is winding again.`, 2.2); } } }
    else if (V.mot[i] < 1) { V.mot[i] = Math.min(1, V.mot[i] + dt / 48); if (V.jn[i].length && V.mot[i] >= V.jn[i][0]) { V.jn[i].shift(); V.jam[i] = 4.4; sfx('slam', at, 1.6); sfx('clank', at, 1.8); Fx.go('quake', 'd_crest', .5); Fx.go('bits', 'd_crest', at.x, 1.4, 1.9, [2.4, 1.3, .4], 16); tellAll(`Number ${i + 1} has jammed. Somebody crank it.`, 3); } if (V.mot[i] >= 1) { sfx('bell', at, .8); tellAll(`Number ${i + 1} is at a quarter.`, 2.4); } }
    T.push(`${i + 1}: ${V.jam[i] > 0 ? 'jammed' : V.mot[i] >= 1 ? 'a quarter' : Math.floor(V.mot[i] * 25) + ' in the hundred'}`);
  }
  if (V.clock) V.clock.n = T.join('   '); if (V.mot.every(m => m >= 1)) { F.qdone = 1; V.clock = null; after(.9, 'quarterDone'); }
}
Late.quarterDone = () => {
  const F = G.flags; mark('quarter'); sfx('horn'); for (const f of G.foes) if (f.room === 'd_crest' && f.st !== 'dead') killFoe(f, null, true);
  Scene.play('quarter', () => { for (const p of G.party) if (alive(p)) { if (p.by) release(p.by); if (p.lean) Lean.drop(p); p.stn = 0; p.saved = 1; p.tr = null; p.hp = Math.max(p.hp, 1); Act.set(p, 'out'); } const n = npc('lund'); if (n) F.lundOn = 1; });
};
/* out of the lake on one side, and up the face of the wall on the other */
function crestStep(dt) {
  const F = G.flags, V = G.v; if (!(F.open3 || F.quarter) || F.gone || F.qdone) return; const n = G.party.filter(alive).length, m = mob();
  V.comeT = (V.comeT || 1) - dt; if (V.comeT <= 0) {
    V.comeT = (F.siren ? rr(3.0, 5.0) : rr(4.6, 7)) / ([.45, .52, .68, .84, .95][n] + m * .12); if (G.foes.filter(f => f.room === 'd_crest' && f.st !== 'dead').length < [2, 2, 3, 5, 6][n] + m) { const S_ = Stage.get('d_crest'); let x, z, k = 0; do { x = rr(-8.2, 7.6); z = rnd() < .55 ? 2.42 : -2.42; } while (k++ < 20 && Stage.blocked(S_, x, z, .3)); const f = newFoe(Script.beast('d_crest', .24), 'd_crest', x, z, { st: 'rise', hunt: 1, yaw: z > 0 ? PI : 0, pace: rr(.8, 1.12) }); if (z > 0) { sfx('splash', f, .8); Fx.go('splash', 'd_crest', x, .9, z + .3, [.3, .36, .38], 14); } }
  }
  if ((V.rm = (V.rm || 0) - dt) <= 0) { V.rm = rr(1.5, 3.5); Fx.go('quake', G.view, F.open3 ? .25 + .5 * (1 - clamp(V.clock ? V.clock.t / 90 : 0, 0, 1)) : .16); sfx('slam', null, F.open3 ? .25 : .12); }
}
/* --- Lund, night engineer --- */
Late.lundGo = () => { const n = npc('lund'), F = G.flags; if (!n || F.open3 || n.st === 'lean') return; n.pace = 1.0; n.rest = 0; say(n, 'Number one’s mine. Shift over.', 2.4); Npc.send(n, 'd_crest', GMOT[0], 1.45, 0, 'lundMot'); };
Late.lundMot = () => { const n = npc('lund'); if (!n || G.flags.open3) return; n.st = 'man'; n.stn = 'mot0'; n.pose = 'crank'; };
/* --- off the dam, one way or another --- */
function walkOff(p) { const F = G.flags, n = Lean.of(p); if (n) { p.lean = 0; n.st = 'gone'; F.lundOn = 1; mark('lundoff'); } Script.leave(p); }
SCN.dam = {
  n: 'High Water', time: '05:10', place: 'Harrow Dam', start: 'd_gate', at: [[1.6, -1.2, 2.6], [-.9, .6, 2.9], [2.4, .2, -2.4], [-.6, -1.4, 1.2]], exit: 'd_crest', d: 'At six the city opens the sluices. Somebody has to be there to turn the keys.',
  crowd: ['guard', 'fitter', 'soldier', 'fitter', 'evacB', 'guard'], fev: [1, 1.1, 1, 1], dmg: [1, 1.12, 1, .94], noBoss: [], noSpawn: ['d_gate', 'd_crest', 'd_turb', 'd_drain'], noRoam: ['d_crest', 'd_drain', 'd_turb'],
  intro: [
    { r: 'd_crest', e: [-9.4, 3.8, 2.3], e2: [-8.4, 3.5, 2.4], t: [6, .8, -1.6], f: 50, d: 4.6, s: 'Harrow Dam holds back nine miles of black water.' },
    { r: 'd_crest', e: [-2.6, 2.9, -2.1], e2: [-3.3, 3.0, -2.4], t: [1.2, -13.5, -44], f: 44, d: 4.6, s: 'Below it is the low town.' },
    { r: 'd_ctrl', e: [-3.9, 1.72, .75], e2: [-4.2, 1.60, .95], t: [-5.38, 1.02, 2.1], f: 36, d: 6, s: 'Two keys. Turned together, they drown it.\nThe order says six o’clock.' },
    { r: 'd_turb', e: [-1.2, 1.0, 2.2], e2: [-.4, 1.1, 1.7], t: [4.8, 1.7, -2.6], f: 44, d: 6.5, s: 'The crew stopped answering at four.\nThe turbines stopped at ten past.' },
    { r: 'd_gate', e: [2.55, 1.62, 3.2], e2: [2.1, 1.56, 2.9], t: [-.45, 1.1, -1.2], f: 52, d: 6.5, s: 'Nobody sent for you.\nYou came because it was the only light on.', party: 1 }
  ],
  scenes: {
    wake: [
      { r: 'd_ctrl', e: [2.86, 1.42, -2.10], e2: [3.0, 1.46, -2.25], t: [3.6, 1.48, -3.3], f: 40, d: 3.6, dl: .5, snd: 'power', fl: { power3: 1 }, s: 'Number one falls into step with the rest of the county.' },
      { r: 'd_turb', e: [-1.4, 1.2, 3.4], e2: [-.5, 1.15, 2.6], t: [4.8, 1.8, -2.6], f: 46, d: 5.4, dl: .6, snd: 'groan', fl: { power3: 1 }, s: 'The hall comes on, bank by bank.\nThe last bank is over her.' }
    ],
    burst: [{ r: 'd_drain', e: [-1.7, 1.55, -7.9], e2: [-1.5, 1.45, -7.4], t: [1.8, .9, -4.3], f: 54, d: 4.4, dl: .5, snd: 'splash', fl: { burst: 1 }, s: 'He had his back to the crack.\nHe had had his back to it for two hours.' }],
    lamps: [{ r: 'd_crest', e: [-3.4, 2.9, -1.9], e2: [-2.8, 3.0, -2.5], t: [1.2, -14.5, -44], f: 42, d: 6.4, dl: .7, snd: 'siren', fl: { siren: 1 }, s: 'It goes out over the roofs, and the roofs answer.\nOne window. Four. All of Cooper’s Row.' }],
    gates: [{ r: 'd_crest', e: [-13.5, -.6, -17.5], e2: [-14.5, -2.2, -19.0], t: [1.5, -4.6, -3.2], f: 56, d: 5.2, dl: .6, snd: 'drain', fl: { open3: 1 }, s: 'It goes over like a street standing up.' }],
    quarter0: [{ r: 'd_crest', e: [2.2, 1.7, .9], e2: [2.5, 1.62, 1.1], t: [4.6, 1.15, 2.15], f: 40, d: 4.4, dl: .5, snd: 'engine', fl: { quarter: 1 }, s: 'A quarter. No more than that.\nThe motors take it up, one, two, three, complaining.' }],
    quarter: [
      { r: 'd_crest', e: [5.35, 1.44, .92], e2: [5.18, 1.38, 1.06], t: [4.50, 1.15, 1.95], f: 36, d: 4, dl: .5, snd: 'bell', fl: { quarter: 1, qdone: 1 }, s: 'Three needles, on three green marks.' },
      { r: 'd_crest', e: [-4.0, 3.5, -2.3], e2: [-3.0, 3.8, -2.7], t: [15.5, -18.5, -34], f: 54, d: 6.6, dl: .7, snd: 'drain', fl: { quarter: 1, qdone: 1, siren: 1 }, s: 'It goes down the relief channel, round the back of everybody,\nand out by the docks.' }
    ]
  },
  notes: {
    log: { t: 'Gate log', at: ['d_gate', 3.2, 1.1], b: '01:15 Night crew in, nine.\n02:40 Two army. No papers. Let through on the telephone’s say-so.\n03:20 Crew down to the drainage gallery about a smell.\n03:55 Six back up. Asked them who was missing. They said nobody was.\n04:02 They are all standing in the turbine hall. They are standing very close together.\n04:10 I am going to lock the lift gate and keep my pass on me.' },
    sluice: { t: 'Release card', at: ['d_ctrl', -.6, -.35], b: 'EMERGENCY RELEASE\n\n1. SOUND THE SIREN. The low town must have warning. This is not optional.\n2. No. 2 rotor must be clear before any gate is lifted. The wall will not take it otherwise.\n3. Red key and blue key, both stands, one straight after the other. Neither will stay over alone.\n4. FULL: leave by the crest and go west. You have about a minute and a half.\n    QUARTER: the gates wind by motor, and the motors must be watched. The relief channel is to be opened first. Ring Control.\n\nPencilled beside 4: Channel’s shut. Ask them why.' },
    sync: { t: 'Card on the switchboard', at: ['d_ctrl', 2.45, -2.95], b: 'PUTTING A MACHINE INTO STEP\n\nIt used to take two of us, one on the wheel and one up here at the needle, and a good deal of shouting. There is a mark on the ceiling.\n\nSo they have put a small needle and a switch on a stand beside the wheel, down in the hall, and now one man can do it. The big one up here only shows you what he is up to.\n\nTurn the wheel until the needle creeps. When it comes up to the top, creeping, throw the switch. Not before. Not after.' },
    crew: { t: 'Note on the kettle', at: ['d_crew', .6, .65], b: 'Whoever has lost the number for the safe:\n\nDo not guess any more. I have had the plate off the front. Slide the bars out of the road until the brass one will come out at the side. It takes me two minutes, and I am not clever.\n\nPut them back anyhow when you have done. It keeps the army out.\n\nBlue key lives in there. Red key lives on Pollard, because Pollard won’t take it off, not even for a bath.\n\nLund' },
    pollard: { t: 'Pollard’s notebook', at: ['d_drain', -1.85, -.7], b: 'Seepage in block 9. Not water. It came out soft, and it set while I looked at it.\n\nThe tunnel lads let that vault drain into the river, and the river comes here. Four hundred of them, in tallow. It has all come down and it has all collected. On the fourth it was the size of a football. It is the size of a van.\n\nThey say wash it out. Water does not shift it. Water is what it grows in.\n\nI am going through to look behind number three. I have hung the weights, and it is up, and it is staying up. I have the red key on. Would somebody please leave the weights alone.' },
    breaker: { t: 'Permit to work', at: ['d_cable', 1.7, .2], b: 'NO. 2 TURBINE: STOPPED FOR OBSTRUCTION\n\nBreaker withdrawn, and left on this level so that no fool can run anything up in the dark. Refit in the cabinet by the west door of the hall.\n\nThat gives you number one’s governor, and nothing else. Put number one into step and you get the lot: lights, shutter, crest door, crane, siren, telephone.\n\nObstruction described as: “sitting on it”.' },
    crane: { t: 'Card by the crane box', at: ['d_turb', -4.45, 5.2], b: 'OVERHEAD CRANE. NINE TONS, SAFE.\n\nRun the hook along to where it is wanted, and press the red button. It lets go, all at once. Do not be under it.\n\nIt takes its time winding back.\n\nIn chalk, underneath: She leans. She leans at whoever is nearest, and if there is nobody she rocks. Don’t ask me how I know.' },
    letter: { t: 'Letter in the superintendent’s tray', at: ['d_ctrl', -3.9, 1.75], b: 'HALLOWAY HEALTH BOARD\n5th November\n\nTo the Superintendent, Harrow Dam. Private.\n\nYou will have seen some waxy matter at your intakes. It is of no importance. It comes from old works at Tenter Hill and is quite harmless. Do not put it in the day book.\n\nIf any of your men has handled it and feels warm, send him to me, and not to his own doctor.\n\nH. Vane, Medical Officer\n\nUnder that, in biro: Sent Reece on the 6th. Sent Pollard’s lad on the 9th. Rang on the 12th to ask after them. Nobody there had heard of either.' },
    order: { t: 'In the soldier’s pocket', at: ['d_ctrl', .75, .95], b: 'MOST IMMEDIATE\nTo: Sapper detachment, Harrow\n\n1. Full release at 0600.\n2. Station staff to turn the keys. If they will not, you will.\n3. Low town is clear. We have this in writing.\n\nOn the back, in pencil: Drove up through the low town at two. Lit windows, both sides of Cooper’s Row only: 31. Waved at one. It waved back.' },
    relief: { t: 'The valley plan', at: ['d_ctrl', 5.3, -2.72], b: 'A varnished plan of the whole valley, in four colours. From the three gates a blue line runs round the back of the low town and out at the docks.\n\nRELIEF CHANNEL, 1953. WILL CARRY ONE QUARTER.\n\nAcross it, in red, with a date stamp: CLOSED 14 NOV. TO SAVE DREDGING.\n\nSo there was a way to let the water down without touching a doorstep. It was open until twelve days ago.' }
  },
  mine: {
    ines: { at: ['d_turb', -4.9, .2], l: 'Look at the stripes on the shaft', t: 'Stripes on the shaft', b: 'Somebody has painted black and white stripes round the shaft, just under the lamp. When she turns at the right speed the flicker of the lamp catches them in the same place each time, and they stand still.\n\nInes knows it as the wagon wheel that goes backwards. For twenty years she has watched it from the booth, and nobody she told ever believed her. You do not need the needle, if you know what to look at.', give: ['tape', 1] },
    dov: { at: ['d_crew', -.3, -1.95], l: 'Look in the bread bin', t: 'The bread bin', b: 'Nine names on a strip of tape, and nine paper bags with the ends rolled down twice.\n\nHe knows the roll before he smells it. The small white, the ones he sells off the back step at four in the morning, to whoever is up. So this is who was up. The bag marked Pollard has been opened, and one bite taken, and closed again to keep.', give: ['tonic', 1] },
    ada: { at: ['d_lift', -1.55, -2.5], low: 1, l: 'Look at the numbers on his cuff', t: 'Numbers on a cuff', b: 'He has been taking his own temperature, every quarter of an hour, and writing it on his cuff. 37.4. 37.9. 38.8. He had a nice clear hand, to begin with.\n\nAt 40.6 he stops writing numbers and starts to draw a house. It has a path, and a tree. Adaeze has sat with a good many people while they drew that house. She buttons the cuff.', give: ['quinine', 1] },
    cal: { at: ['d_gate', 3.65, .15], l: 'Look in the visitors’ book', t: 'Visitors’ book', b: '5 November. Dr. H. Vane, Health Board. To see: Superintendent. Arrived by: taxi, waiting.\n\nCal was the taxi. Eighteen pounds forty, and no tip. The man did not say one word on the way up. On the way down he leaned forward and asked whether Cal had anybody in the low town. Cal said why, and he said no reason.', give: ['bandage', 1] },
    priya: { at: ['d_lift', 1.45, 7.1], l: 'Look at the sticker on the gate', t: 'A sticker on the lock', b: 'RAMAN & DAUGHTER, LOCKS AND SAFES. From 1989, by the look of the paint. She was nineteen, and had just told him that she was going to read geography.\n\nHe never said he had had them printed. There must be a whole box of them somewhere.\n\nHe set every safe the same way, with the lowest bar a hair short, so that he could get a wire past it in the dark. She will be able to get past it too.' },
    tom: { at: ['d_drain', -1.4, 2.5], low: 1, l: 'Look at what is on the grating', t: 'What is on the grating', b: 'Fat. He does not have to touch it. It is in every drain under every yard he has cleaned, and it only ever wants to be warm and left alone.\n\nBut it has always come down with the water. This has come up against it, and it has gone round the bars, not through them. Tomasz takes off his hat, for something to do. Then he puts down lime, because that is what you put down.', give: ['lime', 1] },
    june: { at: ['d_gate', -3.2, .55], l: 'Look in the pigeonholes', t: 'Pigeonholes', b: 'There is a letter in the one marked OUT. Miss R. Arkwright, the Telephone Exchange, BY HAND. June has taken one like it up those stairs every Thursday since Easter. They are from the night engineer, who is too shy to telephone a telephonist.\n\nShe always gives June a biscuit. She always has it open before June gets to the bottom step.', give: ['battery', 1] },
    walt: { at: ['d_ctrl', -5.3, -2.6], l: 'Look at the photograph by the map', t: 'The flood, 1953', b: 'THE LOW TOWN, MARCH 1953. Rooftops, and a great deal of sky, and on the roof of the gasworks, if you know where to look, eleven people and a dog.\n\nWalter is the one holding the dog. He was seventeen. They had been up there for nine hours when somebody opened the new channel, and the water went round them and out by the docks as if it had been asked nicely. It only took a quarter.', give: ['rounds', 8] }
  },
  ev: [['breaker', 'Put the breaker back'], ['sync', 'Brought number one into step'], ['crane', 'Dropped the hook on her'], ['steer', 'Kept her leaning the right way for the crane'], ['mother', 'Killed Mother Tallow'], ['safe', 'Opened the crew safe'], ['beam', 'Balanced the flood door'], ['bar', 'Kept the flood door up for somebody'], ['red', 'Got the red key off Pollard'], ['hatch', 'Came up through the drain hatch'], ['lund', 'Heard what Lund had to say'], ['lundfix', 'Saw to Lund’s leg'], ['siren', 'Sounded the siren'], ['line', 'Cleared the telephone line'], ['call', 'Got through to Control'], ['told', 'Told him something he could not answer'], ['relief', 'Talked the channel open'], ['keys', 'Turned both keys'], ['wind', 'Wound a gate by hand'], ['quarter', 'Held it to a quarter'], ['stay', 'Stayed on the siren'], ['lundoff', 'Carried Lund off the dam'], ['mine', 'Found something only you would notice'], ['hold', 'Held a door against them'], ['hide', 'Hid with something in the room'], ['mix', 'Made something out of two things'], ['help', 'Lifted somebody off the floor'], ['notes', 'Read everything'], ['all', 'Everybody off the dam']],
  hides: { d_gate: [[4.0, -2.6, 'behind the shelves', PI]], d_ctrl: [[-5.3, -3.3, 'behind the cabinet', PI / 2]], d_cable: [[1.9, -1.6, 'between the cabinets', -PI / 2]], d_turb: [[8.0, 4.4, 'behind the drums', PI], [-9.0, 4.2, 'behind the crates', 0]], d_lift: [[-2.4, -5.0, 'behind the drums', PI / 2]] },
  locks: {
    pass: { key: 'passA', keep: 1, pick: 9, msg: 'A card reader with a green eye. The guard would have had a pass.' }, turbshut: { when: () => G.flags.power3, msg: 'The shutter is on the hall circuit, and the hall circuit is dead. There must be another way in.' },
    crest: { when: () => G.flags.power3 || G.flags.crestopen, msg: 'Magnetic bolts, and no power on this side of them.' }, drainhatch: { key: 'winch', keep: 1, msg: 'A hatch, with a square drive where the handle should be.' }
  },
 
  posts: {
    /* number one: the wheel, the needle and the switch, all on the stand in the hall */
    gov: benchPost('gov', { room: 'd_turb', x: -3.12, z: .38, yaw: PI, name: 'Number one', pose: 'turn', r: 1.1, brave: 1.2, snd: 'clank', ok: F => F.brk && !F.power3, label: 'Take the governor wheel', on() { if (!G.flags.gv) { G.flags.gv = 1; quiet(35); } }, ai(a, dt) { if (Bench.auto(a, dt, 2.4) === null) a.bnT = .1; } }),
    /* the crew safe, with the front off it */
    safe: benchPost('bolts', { room: 'd_crew', x: 2.36, z: -1.25, yaw: PI / 2, name: 'The crew safe', pose: 'low', r: 1.1, snd: 'latch', ok: F => !F.safe, label: 'Kneel down to the crew safe', alt: (F, V, p) => [p.own.k === 'picks' && ['picks', 'Slip a wire past the bars']], use(p, k) { if (k !== 'picks' || p.own.k !== 'picks') return; Post.leave(p); Act.work(p, G.flags.mine_priya ? 6 : 13, 'crewsafe', [], { pose: 'low', snd: 'pickl' }); } }),
    /* the beam that bulkhead three hangs from */
    beam: benchPost('beam', { room: 'd_drain', x: 1.52, z: -2.2, yaw: PI, name: 'The flood door', r: 1.15, brave: 1.1, snd: 'clank', ok: (F, V) => !level_() || V.bmT > G.t, label: F => F.burst ? 'Hang the weight back on the beam' : 'Hang the weights for the flood door' }),
    /* the overhead crane */
    crane: benchPost('crane', { room: 'd_turb', x: -3.5, z: 5.02, yaw: 0, name: 'The crane', pose: 'gauge', r: 1.1, brave: 1.5, snd: 'switch', ok: F => F.power3 && !F.motherdead, label: 'Take the crane box', want: () => { const M = mama_(); return !!M && !M.sleep; },
      ai(a, dt) { const V = G.v, t = V.crT; if (Bench.auto(a, dt, .45) === null) a.bnT = .1; if (V.crT !== t) say(a, pick(['Stand clear!', 'Letting go! Mind yourselves!', 'Coming down!']), 1.5); } }),
    /* the army's wire, and then whoever is at the other end of it */
    line: benchPost('wires', { room: 'd_ctrl', x: -1.12, z: .04, yaw: PI, name: 'The field wire', r: .95, brave: 1.3, snd: 'switch', ok: F => F.power3 && !F.wired, label: 'See to the telephone wire' }),
    phone: benchPost('papers', { room: 'd_ctrl', x: -1.12, z: .04, yaw: PI, name: 'The telephone', pose: 'phone', r: .95, brave: 1.3, snd: 'pick', ok: F => F.power3 && F.wired && !F.relief, label: (F, V) => V.call ? 'Pick up the telephone again' : 'Pick up the telephone',
      alt: (F, V) => { const C = V.call; return [C && C.w > .8 && !(C.s === 2 && C.k < 0) && ['go', 'Go on']]; }, use(p, k) { const C = G.v.call; if (k === 'go' && C && C.w > .2) C.w = .2; }, want: (F, V) => !V.call || !V.call.ask || evLeft(V), ai(a, dt) { if (Bench.auto(a, dt, 1.2) === null) a.bnT = .4; } }),
    /* a key each, as far apart as the room allows */
    ...Object.fromEntries([0, 1].map(i => ['k' + 'ab'[i], benchPost('k' + 'ab'[i], { room: 'd_ctrl', x: KP[i].x, z: KP[i].z, yaw: KP[i].yaw, name: `The ${KNAME[i]} key`, pose: 'key', tap: [-.01, 1.085, .43, 1], r: 1.0, brave: 1.3, snd: 0, ok: F => F['in_' + KEYS_[i][3]] && !F.open3 && !F.quarter, label: `Put your hand on the ${KNAME[i]} key`, want: () => humans().some(h => h.room === 'd_ctrl'),
      ai(a, dt) { if (keyLive(1 - i)) { if (Bench.auto(a, dt, .5) === null) a.bnT = .1; return; } if (!a.saidV) { a.saidV = 1; say(a, 'On your word. I’ll put it wherever you put yours.', 3); } } })])),
    /* the siren, after it no longer matters to whoever is winding it */
    horn: { room: 'd_ctrl', x: 0, z: 3.05, yaw: 0, name: 'The siren', panel: 'ask', pose: 'crank', crk: [.31, .80, .44, 1, .11], r: 1.0, ok: F => F.open3 && !F.gone, label: 'Go to the siren', cam: { p: [1.35, 1.55, 2.15], t: [-.05, 1.12, 3.4], f: 44, r: 3 },
      view(F, V) { return { t: 'The siren', b: 'While it sounds, they climb. It will not sound by itself. You would have to stay and wind it.', m: { v: V.clock ? V.clock.t / 100 : 0, z: [], l: V.clock ? `${Math.ceil(V.clock.t)} seconds of crest left` : '' }, o: [['leave', 'Let go, and run for it']] }; }, step(a, dt) { if ((a.ck_ = (a.ck_ || 0) - dt) <= 0) { a.ck_ = 5; sfx('siren', null, 1); } } },
    /* the gate motors, when one of them sticks */
    ...Object.fromEntries([0, 1, 2].map(i => ['mot' + i, { room: 'd_crest', x: GMOT[i] + .14, z: 1.44, yaw: 0, name: `Gate motor ${i + 1}`, pose: 'crank', crk: [-.14, .84, .41, 0, .13], r: 1.2, brave: .95, snd: 'clank', ok: (F, V) => F.quarter && !F.qdone && !F.late && V.jam[i] > 0, label: `Crank number ${i + 1}`, hold: (F, V) => `Wind it: ${Math.ceil(V.jam[i])}`, cam: { p: [GMOT[i] + 1.55, 1.72, .10], t: [GMOT[i] - .10, 1.0, 1.75], f: 50, r: -4 } }])),
    /* Lund */
    lund: { room: 'd_crest', free: 1, panel: 'ask', pose: 'talk', snd: 0,
      view(F, V, p) {
        const o = [], d = ['bandage', 'clean', 'tin', 'salve'].find(k => Bag.find(p, k) >= 0), M = mama_(); if (!F.lundfix && d) o.push(['leg', `Dress his leg with the ${low1(d)}`]); if (F.lundfix && F.open3) o.push(['lean', '“Lean on me. We’re going.”', 0, 'slow, and no weapon']);
        if (!F.power3 && !F.crestopen && !F.lun_box) o.push(['box', '“Is there a way in from out here?”']); if (M && !F.lun_mum) o.push(['mum', '“What is that on number two?”']); if (!F.lun_key && !F.safe) o.push(['key', '“Where are the keys?”']); if (!F.lun_low) o.push(['low', '“Is the low town empty?”']); if (!F.lun_q) o.push(['q', '“What would a quarter do?”']); if (F.arkw && !F.lun_ark) o.push(['ark', '“Miss Arkwright asked after you.”']); o.push(['leave', 'Leave him be']);
        return { t: 'Lund, night engineer', b: V.lunSay || '“You’re real, then. I’ve been talking to the lamp.”', o };
      },
      hand(p, k) {
        const F = G.flags, V = G.v, n = npc('lund'); if (!n) return Post.leave(p); const s = t => { V.lunSay = t; say(n, t.replace(/[“”]/g, ''), 3); };
        if (k === 'leg') { const d = ['bandage', 'clean', 'tin', 'salve'].find(k => Bag.find(p, k) >= 0); if (!d) return; Bag.take(p, Bag.find(p, d)); F.lundfix = 1; mark('lundfix'); p.sc.shared++; sfx('use', p); n.hp = n.mhp; return s('“Tighter than that. Go on.” He looks at it for a bit. “I can’t run on that. I could stand on it, if there was something to hold on to.”'); }
        if (k === 'lean') { n.prey = 1; n.to = null; Post.leave(p); say(n, 'West. The road end. Mind my good one.', 2.4); return Lean.take(p, n); }
        if (k === 'box') { F.lun_box = 1; return s('“Green box by the door. Pull the handle. It’s for when the lights go.”'); } if (k === 'mum') { F.lun_mum = 1; return s('“It came up out of the sump at ten to four. It was singing. You can’t lift the gates with that sat on the rotor. It’d take the wall. Shift it first. She’s soft where she opens, and there’s a crane.”'); }
        if (k === 'key') { F.lun_key = 1; return s('“Pollard had the red round his neck, and Pollard’s behind the flood door, in the drainage gallery. Blue’s in the crew safe. There’s no number. You just shift the bars.”'); } if (k === 'low') { F.lun_low = 1; return s('“Empty? I’ve watched their lights go on and off all week. Thursday’s still bin day.”'); }
        if (k === 'q') { F.lun_q = 1; return s('“It’d do it. It’d go down the relief channel and round and out by the docks, and never touch a doorstep. They shut it on the fourteenth, to save dredging. It’d take one telephone call.” He thinks about that. “I don’t like the telephone.”'); } if (k === 'ark') { F.lun_ark = 1; return s('“Did she?” He looks at the lake for some time. “I’ll have to get a clean shirt.”'); }
      } }
  },
  mix: s => ['walker', 'walker', 'walker', 'loper', 'lurcher', 'lurcher', s > 1 ? 'wick' : 'walker'],
  setup(D, rg) {
    const V = G.v, alt = a => a[Math.floor(rg() * a.length)], am = n => Math.max(1, Math.round(n * D.loot)), W = (ty, r, x, z, o) => newFoe(ty, r, x, z, o), m = mob(), S_ = Stage.get('d_drain'); S_.leaf = 0; if (S_.bar) { S_.bar = 0; Stage.nav(S_); }
    for (let i = 0; i < 3; i++) rg(); Object.assign(V, { exit: 'd_crest', flood: .12, fl2: .12, gate: 0, slip: -.55, slipT: -.55, ph: .3, dr: 0, drf: 7, kt: [0, 0], mot: [0, 0, 0], jam: [0, 0, 0], jn: [[], [], []], ev3: [], cx: CRANE[0], lx: 0 });
    newNpc('lund', 'd_crest', 7.7, -2.2, .15, 'slumped', { rest: 'slumped' });
    put('d_gate', -2.5, 1.85, 'rounds', am(10), .75); put('d_gate', 3.2, -3.0, 'crowbar', 60, .87); put('d_gate', 3.6, 1.7, 'aspirin', 1, .78); put('d_gate', -2.0, -2.85, 'bandage', 1, .46); put('d_gate', -3.4, 2.6, 'planks', 2); if (D.set < 2) put('d_gate', 2.4, -3.0, 'tonic', 1, .87);
    put('d_lift', -2.2, 3.7, 'pipe', 26); put('d_lift', 2.2, 5.6, 'shells', am(4)); put('d_lift', -2.0, -1.9, 'bottle'); put('d_lift', .3, -6.2, 'bandage'); put('d_lift', 2.3, -2.4, 'battery');
    put('d_crew', .9, -.05, 'tonic', 1, .75); put('d_crew', 1.0, -2.55, 'tin', 1, .92); put('d_crew', .3, -2.6, 'alcohol', 1, .92); put('d_crew', -2.5, 2.35, 'tape', 1, .75); put('d_crew', -.9, 2.2, 'mop', 14);
    put('d_ctrl', -.75, -1.05, 'clean', 1, .75); put('d_ctrl', -5.5, -1.9, 'axe', 20); put('d_ctrl', 1.7, -2.2, 'rounds', am(9)); put('d_ctrl', 4.3, 2.4, 'quinine', 1, .75); put('d_ctrl', 2.7, 2.35, 'aspirin', 1, .75); if (D.set < 3) put('d_ctrl', .6, 2.9, 'pistol', am(8));
    put('d_cable', 1.6, 6.8, 'bandage'); put('d_cable', -1.3, 2.6, 'shells', am(4)); put('d_cable', 1.3, -7.2, 'can', 26); put('d_cable', -1.2, -4.4, 'lime');
    put('d_turb', 1.8, 5.35, 'nailgun', am(30), .87); put('d_turb', 2.5, 5.35, 'nails', am(30), .87); put('d_turb', 3.2, 5.35, 'winch', 1, .87); put('d_turb', -.7, 4.95, 'wrench', 1, .76); put('d_turb', -1.9, 5.0, 'alcohol', 1, .76); put('d_turb', -1.3, 4.8, 'bottle', 1, .76); put('d_turb', 6.8, 4.3, 'shells', am(6)); put('d_turb', -8.6, 4.4, 'clean'); put('d_turb', -6.6, -4.6, 'quinine'); put('d_turb', -.9, -4.9, 'lime'); put('d_turb', 9.0, 3.6, 'rounds', am(12)); put('d_turb', -1.0, 3.9, 'firebottle');
    put('d_drain', 1.8, 7.3, 'bandage'); put('d_drain', 1.9, .6, 'stanchion', 20); put('d_drain', -1.5, 2.4, 'rounds', am(8)); put('d_drain', 1.5, -6.9, 'lime'); put('d_drain', .2, -8.0, 'serum'); put('d_drain', -1.0, -6.2, 'keyred', 1);
    put('d_crest', 9.6, -1.4, 'tonic'); put('d_crest', 3.4, .3, 'rounds', am(12)); put('d_crest', 1.0, -1.7, 'brick'); put('d_crest', -2.4, 1.2, 'shells', am(5)); put('d_crest', -7.4, -1.8, 'bandage');
    const b = alt([['d_cable', 1.5, 1.6], ['d_cable', -1.3, -6.4], ['d_cable', 1.6, -3.3]]); put(b[0], b[1], b[2], 'breaker', 1); const c = alt([['d_lift', 1.2, -6.9], ['d_ctrl', 5.3, .4], ['d_cable', -1.2, 5.0]]); put(c[0], c[1], c[2], 'coach', 2);
    W('walker', 'd_lift', -.6, 3.4, { yaw: 0 }); W('walker', 'd_lift', 1.0, -2.0, { yaw: 1 }); if (m) W('walker', 'd_lift', -1.8, -7.0, { st: 'slump', yaw: 1 }); W('walker', 'd_ctrl', 3.6, .2, { yaw: 2.6 }); W('walker', 'd_ctrl', -3.0, -2.0, { st: 'slump', yaw: .5 }); if (m > 1) W('loper', 'd_ctrl', -4.6, 1.2, {}); W(D.set > 0 ? 'loper' : 'walker', 'd_cable', .4, -4.6, { yaw: 0 }); W('walker', 'd_cable', .6, 3.4, { yaw: PI }); if (D.set && G.party.length > 1) for (const R_ of ['d_lift', 'd_crew', 'd_ctrl', 'd_cable'].slice(0, 2 + D.set)) { const [x, z] = spot(R_, 2.6); W('walker', R_, x, z, { yaw: rg() * TAU, pace: .7 + rg() * .3 }); } if (m > 1) W('walker', 'd_cable', -.6, 6.0, { yaw: PI });
    const M = W('mother', 'd_turb', 4.8, -2.6, { yaw: 0, sleep: 1, st: 'idle' }); M.y = 0; W('walker', 'd_turb', 2.8, 2.3, { yaw: 2.4 }); W('walker', 'd_turb', 7.8, 1.2, { yaw: -2.2 }); if (m) W('walker', 'd_turb', -6.2, 3.0, { st: 'slump', yaw: 1 });
    W('walker', 'd_drain', .8, 3.2, { yaw: 0 }); W('walker', 'd_drain', -.4, -5.0, { yaw: 0, look: 'w_fitter' }); W('lurcher', 'd_drain', .8, -.6, { yaw: 2.8 }); if (m > 1) W('lurcher', 'd_drain', 1.0, -7.4, { st: 'slump', yaw: .5 }); W('walker', 'd_crest', 1.6, .8, { yaw: 1.4 }); W('walker', 'd_crest', -4.4, -.8, { yaw: 1.4 }); if (D.set > 0) W('wick', 'd_crest', -8.0, .6, { yaw: 1.5 });
    goal('The lift gate wants a pass. The guard will have one'); after(1.8, 'reelTalk', 0); after(9, 'voice', 'A radio, somewhere', 'All stations. Release at oh six hundred. Release at oh six hundred. God forgive us.', 5);
  },
  talk(p, n) {
    const F = G.flags, V = G.v; mark('lund'); if (!F.lund) { F.lund = 1; V.lunSay = F.power3 ? '“You got number one to run on her own? With that sat next to her?” He looks at you properly for the first time.' : '“You’re real, then. I’ve been talking to the lamp.”'; } else if (F.open3) V.lunSay = F.lundfix ? '“You’ve got about a minute. I’ve got one leg. You do the sum.”' : '“Go on. I’ve seen it dry and I’ve seen it full. I’ll see this too.”'; else if (F.quarter) V.lunSay = '“Don’t look at me. Look at the needles.”'; Post.take(p, 'lund');
  },
  step(dt, F, V) {
    const M = mama_(); if (M && M.sleep && (M.hp < M.mhp - 1 || F.motherAt && G.t > F.motherAt)) Late.mumWakes();
    syncStep(dt); craneStep(dt); bulkStep(dt); callStep(dt); keyStep(dt); gatesStep(dt); crestStep(dt);
    /* the wheel, and nobody at it */
    if (F.brk && !F.power3 && !F.syHint && G.t - V.syT > 40) { F.syHint = 1; if (!Post.who('gov')) tellAll('Number one is turning over by herself in there, slow and out of step.', 4); }
  },
  on(ev, a, b) {
    const F = G.flags, V = G.v;
    if (ev === 'enter' && a.ctl !== 'ai') {
      const r = a.room; if (r === 'd_lift' && !F.lift) { F.lift = 1; goal('Get into the turbine hall. The shutter is dead'); }
      if (r === 'd_ctrl') { if (!F.power3 && !F.ctl) { F.ctl = 1; if (!F.brk) goal('There is a ladder down to the cables. The cable gallery runs under the hall'); } else if (F.power3 && !F.ctl2 && !V.call && !F.relief) { F.ctl2 = 1; tell(a, 'The small brass bell on the army telephone keeps twitching, as if somebody was trying to get through.', 4); } }
      if (r === 'd_cable' && !F.brk && !holder(a, 'breaker')) goal('Find the turbine breaker. It was left on this level');
      if (r === 'd_turb') { if (!F.brk) goal(holder(a, 'breaker') ? 'Fit the breaker in the cabinet by the west door' : 'Find the turbine breaker, in the cable gallery'); if (!F.hall) { F.hall = 1; if (!F.awake) tell(a, 'It is sitting on number two. It is asleep. Do not run.', 5); } }
      if (r === 'd_drain' && !F.drainseen) { F.drainseen = 1; tell(a, 'There is a steel door across the gallery, down to the floor. Beside it is an iron beam with hooks on it, and a row of weights.', 5); }
      if (r === 'd_crest') { if (b === 'd_drain') mark('hatch'); if (F.open3) goal('West along the crest, to the road'); else if (!F.lund && !F.cresthint) { F.cresthint = 1; after(1.6, 'npcSay', 'lund', 'Hello? Is that somebody, or is it only the wind?'); } }
    }
    if (ev === 'pick') {
      if (b.k === 'breaker') goal('Fit the breaker in the cabinet by the west door of the turbine hall'); if (b.k === 'passA') goal('Take the lift tunnel into the dam');
      if (b.k === 'keyred') { burst_(a); keyGoal(); } if (b.k === 'keyblue') keyGoal(); if (b.k === 'winch' && a.ctl !== 'ai' && !F.winchsaid) { F.winchsaid = 1; tell(a, 'A cranked handle with a square end. DRAIN HATCH is stamped on it.', 3.5); }
    }
    if (ev === 'bossDead') { F.motherdead = 1; mark('mother'); V.drop = 0; quiet(25); G.foes.forEach(f => { if (f.room === 'd_turb' && f.ty !== 'mother' && f.st !== 'dead') killFoe(f, null, true); }); sfx('power', HALL_(4, 0), 1.6); tellAll('She comes apart into people. None of them get up. Under her, number two begins to turn, very slowly, by itself.', 6); keyGoal(); const n = npc('lund'); if (n && F.lund) after(6.5, 'npcSay', 'lund', 'That’s number two. That’s her free. I can feel it in the wall.'); }
    if (ev === 'clock' && b === undefined) { const n = npc('lund'); if (F.open3) { if (a === 60 && n && n.st !== 'gone') say(n, 'She’s going. Don’t stop to look.', 3); if (a === 30) tellAll('The rail along the crest begins to hum.', 3); } if (F.quarter && !F.late && a === 30) tellAll('The clutches are slipping. Half a minute.', 3); }
  },
  zero() {
    const F = G.flags, V = G.v; if (F.quarter && !F.qdone && !F.late) {
      F.late = 1; F.open3 = 1; V.clock = { t: 45, l: 'The crest goes' }; V.jam = [0, 0, 0]; for (let i = 0; i < 3; i++) { const h = Post.who('mot' + i); if (h) { Post.leave(h); if (h.npc) h.st = h.rest || 'slumped'; } } sfx('slam', null, 2); sfx('drain', null, 2); Fx.go('quake', G.view, 1.6);
      tellAll('The clutches let go, one after another, and the gates run all the way up by themselves. Get off the crest.', 5); return goal('West along the crest, to the road. Run');
    }
    F.gone = 1; V.clock = null; sfx('drain', null, 2); for (const p of G.party) if (alive(p)) { const h = p.stn === 'horn'; if (p.by) release(p.by); if (p.lean) Lean.drop(p); p.stn = 0; p.tr = null; if (h) { p.saved = p.stayed = 1; mark('stay'); Act.set(p, 'out'); tellAll(`Behind you, ${p.c.short} is still winding.`, 4); continue; } p.left = 1; Act.set(p, 'gone'); }
  },
  /* they are on the crest already, and there is time */
  waits: (F, V) => !!F.open3 && !!V.clock && V.clock.t > 0 && G.party.some(a => a.ctl === 'ai' && able(a) && ['d_crest', 'd_ctrl', 'd_drain'].includes(a.room)),
  map: { d_gate: [7.2, 8.4, 4.6, 3], d_lift: [8.2, 1.6, 2.8, 6.4], d_crew: [11.4, 4.6, 3.8, 3.2], d_ctrl: [2, 3, 5.8, 4], d_crest: [-8, 3, 9.6, 2.6], d_turb: [4.6, -4.4, 9.4, 5.4], d_cable: [1.4, -4.4, 2.6, 7], d_drain: [14.6, -6.8, 2.6, 7.6] },
  ways: [['d_gate', 'd_lift'], ['d_lift', 'd_crew'], ['d_lift', 'd_ctrl'], ['d_lift', 'd_turb'], ['d_turb', 'd_cable'], ['d_turb', 'd_drain'], ['d_cable', 'd_ctrl'], ['d_ctrl', 'd_crest'], ['d_drain', 'd_crest']],
  looks: ['w_guard', 'w_fitter', 'w_soldier', 'w_evacB', 'loper', 'wick', 'lund', 'x_lund'], also: ['usherB'], lost: 'The crest goes the way a biscuit goes in tea. The sound comes afterwards, and by then it is everywhere.',
  /* first what became of the town, then the faces of whoever was looking at it */
  outro: F => { const C = 'd_crest'; if (F.walked) return { r: C, e: [-13.4, 1.55, .9], e2: [-14.6, 1.7, 1.1], t: [-8.4, 1.15, -.2], f: 42, d: 9, dof: 4.4 };
    if (F.qdone) return [{ r: C, e: [-6.4, 2.35, .7], e2: [-5.2, 2.7, .1], t: [2.4, -7.6, -34], f: 54, d: 9.5, dof: 9, dk: .10, snd: 'drain' }, { r: C, e: [-5.3, 1.62, -6.1], e2: [-4.9, 1.74, -6.9], t: [-4.2, 1.22, -2.4], f: 42, d: 5.5, dof: 3.9 }];
    return [{ r: C, e: [-9.6, 2.7, .3], e2: [-8.2, 3.3, -.8], t: [.5, -12.4, -46], f: 52, d: 11, dof: 14, dk: .10, snd: 'drain' }, { r: C, e: [-9.3, 1.62, -6.0], e2: [-8.9, 1.74, -6.7], t: [-8.0, 1.22, -2.4], f: 42, d: 5.5, dof: 3.8 }]; },
  calm: () => G.flags.open3 || G.flags.quarter,
  ending(n, F) {
    const V = G.v; if (F.qdone) return ['A quarter', n > 1 ? 'It goes round the back of everybody and out by the docks, the way it was always meant to. By seven the low town is wet as far as the doorstep, and no further. Somebody down there puts a kettle on. You can see the light.' : 'You stand on the wall by yourself and listen to it go by. Nobody in the low town will ever know what that noise was, and you do not think that you could explain it.'];
    if (F.walked) return ['Somebody else’s hand', 'Harrow opened at six, on time. You heard it from the ridge road. You did not turn round, so you could not say whether there were lamps.'];
    if (F.broke) return ['The wall', 'They will write that the dam failed. It had stood since 1931, and it went in under a minute, with the thing still sitting on it. It took the low town, and the docks, and both bridges. You had your hand on the key at the time.'];
    if (F.late) { const q = Math.round(V.mot.reduce((s, v) => s + v, 0) / 3 * 25); return ['Nearly', `You had them at ${q} in the hundred, and they wanted twenty-five. It is surprising how little difference nearly makes. ${F.siren ? 'But the siren had been going for some time by then, and the roofs were full.' : 'By ten past six it is looking in at the upstairs windows.'}`]; }
    return F.siren ? n > 1 ? ['06:00', 'The siren is still going when the water gets there. All along the ridge, on roofs, on the church, on the gasworks, people are standing up and waving. You had not known there were so many.'] : ['06:00', 'You sit on the ridge road and count the lamps on the rooftops until you run out of numbers. The siren did that. You did that.'] : n > 1 ? ['06:00', 'It takes the low town in four minutes. Lamps go out street by street. You had thought it was empty. Nobody says so.'] : ['06:00', 'You watch the lamps go out, street by street, and tell yourself they were street lamps.'];
  },
  coda(F, V, won) {
    const o = [], S = Story.get(); if (!won) return o; const st = G.done.rows.filter(r => r.how === 'stay').map(r => CAST[r.id].short), q = F.qdone;
    if (F.relief) o.push(q ? 'Miss Arkwright came off shift at nine, a day and a half late, and walked home along Cooper’s Row. The cat was in the window. So was her mother.' : 'Miss Arkwright rang the dam until ten past six. Then she rang Cooper’s Row, and let it ring.'); else if (V.call) o.push('Control logged one call from Harrow that morning. “Caller distressed. No action.”');
    if (st.length) o.push(`${st.length > 1 ? st.slice(0, -1).join(', ') + ' and ' + st[st.length - 1] : st[0]} stayed on the siren. It was heard in four parishes. It went on for some time after anybody could have been winding it.`);
    if (q && F.lund) o.push(F.lundfix ? 'Lund would not get down off number one until somebody had signed for it. Then he asked what day it was. It was Saturday. “Then she never got it,” he said.' : 'Lund watched the needles from where he was sitting, and told you afterwards which of you had been slow.'); else if (F.lundOn) o.push('Lund sat on the milestone with his leg out in front of him and said what each noise was. He did not need to look.'); else if (F.lund && !F.walked) o.push('Lund had the best view of anybody.');
    if (F.mine_june && q) o.push('June had one more letter to deliver. She waited on the bottom step until she heard it being opened.');
    if (q && (S.tully || S.oduya)) o.push(S.tully ? 'There is a coal boat tied up below the relief outfall. Mr. Tully, who had the tiller, says it was the best wave of his life.' : 'There is a coal boat tied up below the relief outfall, with the kettle on.'); if (F.relief && S.reel) o.push('There is a tin of film under the stairs at the telephone exchange. Miss Arkwright has not told anybody. She is waiting to be asked by the right sort of person.'); return o;
  },
  tale: (F, V, won) => won ? { dam: F.qdone ? 3 : F.siren ? 2 : 1 } : {},
  blocks: (r, F) => r === 'd_drain' && !gateUp() ? [LEAF_] : null,
  objs(p, add, F, r) {
    const V = G.v;
    if (r === 'd_gate' && !F.guard) add(.5, .1, 1.2, 'Search the guard', q => Act.work(q, 1.6, 'guard', [], { pose: 'low' }));
    if (r === 'd_turb' && !F.brk) add(-9.0, 2.6, 1.15, holder(p, 'breaker') ? 'Fit the breaker' : 'Look in the cabinet', q => { if (!holder(q, 'breaker')) return no(q, 'An empty bay the size of a loaf, with a tag: WITHDRAWN. SEE PERMIT.', 4); Act.work(q, 2.2 / (q.k.strong || 1), 'breaker', [], { snd: 'clank' }); });
    if (r === 'd_turb' && !F.brk) add(-3.4, .35, 1.0, 'Look at the wheel', q => no(q, 'Number one’s governor, with a needle and a switch beside it. The wheel turns, and nothing else does.', 3.5));
    if (r === 'd_drain' && shutIn(p) && V.gate < .3) add(0, BULK - .3, 1.5, afloat(p) ? 'Lift the door from below' : 'Try the door', q => afloat(q) ? heave_(q) : no(q, onOwn(q) ? 'A ton of steel, sitting on its sill. When the water is under it as well, it will weigh less. That is not long now.' : 'It will not move for one. Shout. Somebody out there has to hang that weight back.', 4));
    if (r === 'd_ctrl') {
      if (!F.power3) add(3.6, -2.75, 1.0, 'Look at the needle', q => no(q, F.brk ? 'It is going round, and round. This one only shows you what she is up to. The wheel is down in the hall, with a small needle beside it, and the switch.' : 'A dial with SLOW on one side and FAST on the other. The needle hangs straight down.', F.brk ? 5 : 3.5)); add(1.30, -2.92, .8, 'Look at the level gauge', q => no(q, 'Three little dials that stopped in the spring. Nobody is ever going to mend it.', 3.5), -1); if (!F.power3) add(-1.62, .04, .95, 'Look at the telephone', q => no(q, 'An army field set. You turn the handle, and it turns. Nothing comes of it.', 3.5));
      if (!F.siren && !F.open3) add(0, 3.05, 1.0, 'Sound the siren', q => { if (!F.power3) return no(q, 'You lean on the handle. It is geared to a motor, and the motor is dead.', 3); if (!F.sirenAsk) { F.sirenAsk = 1; return tell(q, 'It will warn the low town. It will also bring every one of them up here. Again, to be sure.', 5); } Act.work(q, 1.2, 'siren', [], { pose: 'turn', snd: 'clank' }); });
      if (!F.open3 && !F.quarter) KEYS_.forEach(([, , , k], i) => { const n = KNAME[i], inn = F['in_' + k]; if (!inn) add(KP[i].x, KP[i].z, 1.0, holder(p, k) ? `Put the ${n} key in` : `Look at the ${n} stand`, q => { if (!holder(q, k)) { keyGoal(); return no(q, `RELEASE ${i ? 'B' : 'A'}. A ${n} collar, and no key in it.`, 3); } Act.work(q, .7, 'keyin', [i], {}); }); });
    }
    if (r === 'd_crest') {
      if (!F.power3 && !F.crestopen) add(10.5, .15, .95, F.lun_box ? 'Pull the release handle' : 'Look at the green box', q => { F.lun_box = 1; Act.work(q, 1.0, 'box', [], { snd: 'clank' }); });
      if (!F.gone && !F.quarter || F.late) add(-10.6, .2, 1.7, F.open3 ? 'Off the dam' : 'Walk away along the road', q => { if (F.open3) return walkOff(q); if (!F.walkAsk) { F.walkAsk = 1; return tell(q, 'Six o’clock will come whether you are here or not, and somebody will turn the keys. Again, if you mean it.', 5); } F.walked = 1; walkOff(q); });
    }
  },
  job(a) {
    const F = G.flags, V = G.v, H = humans(), near_ = r => H.some(h => h.room === r), bots = G.party.filter(b => b.ctl === 'ai' && able(b) && (b.order === 'follow' || b.order === 'assist' || b === a && F.open3)).sort((x, y) => (y.k.strong || 1) - (x.k.strong || 1) || x.i - y.i), nth = bots.indexOf(a), last = bots.length - 1, M = mama_(), L = npc('lund'), post = (id, now) => { const j = Post.go(a, id); return j && now ? { ...j, now: 1 } : j; }, at = (h, x, z, r) => hyp(h.x - x, h.z - z) < r, due = (id, from, s) => nth === 0 && !Post.who(id) && left_(id, from) > (H.length ? s : 4);
    const fetch = it => ({ room: it.room, x: it.x, z: it.z, r: .45, act: q => { if (!G.items.includes(it)) return; if (Bag.free(q) < 0) { const i = q.inv.findIndex(o => o && ITEMS[o.k].type !== 'key'); if (i < 0) return; drop(q.room, q.x + .3, q.z + .3, q.inv[i].k, q.inv[i].n); q.inv[i] = null; } Act.set(q, 'work', { dur: .5, done: 'pick', args: [it.id], pose: 'low', snd: null }); } });
    /* west, and off it. One of them takes Lund, if there is time and he can stand */
    if ((F.open3 || F.walked) && !F.gone) {
      if (F.open3 && F.lundfix && !a.lean && L && L.st !== 'lean' && L.st !== 'gone' && L.room === 'd_crest' && V.clock && V.clock.t > 34 && nth === 0 && !H.some(h => h.room === 'd_crest' && dist2(h, L) < 1.6)) return { room: 'd_crest', x: L.x - .1, z: L.z + .7, r: .7, now: 1, act: q => { L.prey = 1; L.to = null; say(q, 'Up you come. Lean on me.', 1.8); Lean.take(q, L); } };
      const ok = F.walked || a.lean || !H.length || G.party.some(p => p.saved) || H.every(h => h.room === 'd_crest' || h.stn === 'horn') || V.clock && V.clock.t < 45; return ok ? { room: 'd_crest', x: -10.4, z: .2, r: .9, now: 1, act: q => walkOff(q) } : null;
    }
    /* shut in: whoever it is, and whatever they have been told */
    if (shutIn(a) && afloat(a) && V.gate < .3) return { room: 'd_drain', x: .1, z: BULK - .45, r: .6, now: 1, act: q => heave_(q) };
    if (nth < 0) return null;
    /* the motors: whoever is nearest to one that has stuck */
    if (F.quarter && !F.qdone) {
      if (a.room !== 'd_crest') return { room: 'd_crest', x: GMOT[nth % 3], z: .5, r: 1 }; const free = bots.filter(b => b.room === 'd_crest' && (b === a || b.st === 'free')), J = [0, 1, 2].filter(i => V.jam[i] > 0 && !Post.who('mot' + i) && !(H.some(h => h.room === 'd_crest' && at(h, GMOT[i], 1.42, 1.5))));
      for (const i of J) { free.sort((x, y) => hyp(x.x - GMOT[i], x.z - 1.42) - hyp(y.x - GMOT[i], y.z - 1.42)); if (free.shift() === a) return post('mot' + i, 1); } return null;
    }
    /* bulkhead three: whoever is outside hangs the weight back, and whoever is inside gets out */
    { const kr = G.items.find(i => i.k === 'keyred' && i.room === 'd_drain'), in_ = G.party.some(b => b !== a && alive(b) && under_(b)), hd = H.some(h => h.room === 'd_drain' && !inPit(h)), hi = H.some(inPit);
      if (under_(a)) { if (kr && level_() && !F.burst && !hi) return fetch(kr); if (gateUp() && (F.burst || !hi)) return { room: 'd_drain', x: .2, z: -1.1, r: .5, now: 1 }; }
      /* and nobody stands about in the doorway afterwards */
      else if (F.burst && !F.open3 && a.room === 'd_drain' && a.z < BULK + 1.1 && Math.abs(a.x) < 1.1) return { room: 'd_drain', x: .2, z: -1.1, r: .5, now: 1 };
      else if (F.burst && !level_()) { if (in_ && routeLen(a.room, 'd_drain') < 3) { const j = post('beam', 1); if (j) return j; } }
      else if (kr && nth === 0 && (hd || !H.length) && !hi) { if (!level_()) { if (due('beam', 0, 30)) { const j = post('beam'); if (j) return j; } } else if (G.t - (V.bm0 || 0) > (H.length ? 16 : 2)) return fetch(kr); } }
    /* number one */
    if (F.brk && !F.power3 && due('gov', V.syT, 36)) { const j = post('gov'); if (j) { if (!a.toldG && a.room !== 'd_turb') { a.toldG = 1; say(a, 'I’ll see to that wheel.', 2); } return j; } }
    /* the crew safe, if it has been left */
    if (!F.safe && (near_('d_crew') || !H.length) && due('safe', 0, 34)) { const j = post('safe'); if (j) return j; }
    { const kb = G.items.find(i => i.k === 'keyblue'); if (kb && a.room === kb.room && !near_(kb.room)) return fetch(kb); }
    /* nine tons */
    if (F.power3 && M && !M.sleep && a.room === 'd_turb' && nth === last && near_('d_turb') && craneT(V) > RE_[DF().set] - 4 && !H.some(h => h.stn === 'crane' || h.room === 'd_turb' && at(h, -3.5, 5.02, 1.5))) { const j = post('crane'); if (j) return j; }
    /* the telephone: its wire first, and then the man */
    if (F.power3 && !F.relief && (near_('d_ctrl') || !H.length)) { const id = F.wired ? 'phone' : 'line'; if ((!F.wired || !V.call || !V.call.ask || evLeft(V)) && due(id, 0, F.wired ? 45 : 32)) { const j = post(id); if (j) return j; } }
    /* the keys: one person can do it, but it is easier on the nerves with two */
    if (near_('d_ctrl') && !F.open3) {
      const mine = [0, 1].find(i => !F['in_' + KEYS_[i][3]] && Bag.find(a, KEYS_[i][3]) >= 0); if (mine !== undefined) return { room: 'd_ctrl', ...KP[mine], r: .35, act: q => Act.work(q, .7, 'keyin', [mine], {}) };
      if (F.in_keyred && F.in_keyblue && nth === 0) { const l = [0, 1].find(i => keyLive(i)), h = H.find(h => h.stn === 'ka' || h.stn === 'kb') || H.find(h => h.room === 'd_ctrl' && [0, 1].some(i => at(h, KP[i].x, KP[i].z, 1.3))), i = h ? h.stn ? h.stn === 'ka' ? 1 : 0 : h.x < 0 ? 1 : 0 : l !== undefined ? 1 - l : -1; if (i >= 0) { const j = post('k' + 'ab'[i]); if (j) return j; } }
    } return null;
  }
};
Object.assign(DONE, {
  guard(p) { const F = G.flags; if (F.guard) return; F.guard = 1; drop('d_gate', .2, .55, 'passA', 1, { id: 'gd_p' }); drop('d_gate', .9, .5, 'rounds', Math.max(3, Math.round(6 * DF().loot)), { id: 'gd_r' }); tell(p, 'His pass is on a cord round his neck. The photograph has been scratched out, from the inside.', 5); after(mob() > 1 ? 1.2 : 3.2, 'guardUp'); },
  breaker(p) { const F = G.flags; if (F.brk || !spend(p, 'breaker')) return; F.brk = 1; G.v.syT = G.t; mark('breaker'); sfx('power', p, .9); after(.8, 'sfx', 'engine', 'd_turb', -3.4, -2.6, .7); quiet(30); tellAll('One lamp comes on, over number one, and she begins to turn. The rest of the hall stays dark, and so does what is in it.', 5); goal('Bring number one into step, at the governor in the hall'); },
  crewsafe(p) { const F = G.flags, D = DF(); if (F.safe) return; F.safe = 1; mark('safe'); sfx('unlock', p); drop('d_crew', 2.5, -1.0, 'keyblue', 1, { id: 'cs_k' }); drop('d_crew', 2.45, -1.6, D.set < 3 ? 'serum' : 'clean', 1, { id: 'cs_s' }); drop('d_crew', 2.1, -1.3, 'shells', Math.max(2, Math.round(6 * D.loot)), { id: 'cs_a' }); tell(p, 'A blue key on a brass collar, a bottle somebody was saving, and a cash tin with nothing in it.', 4.5); if (p.ctl === 'ai') say(p, 'It’s open. There’s a blue one in here.', 2); },
  siren(p) { const F = G.flags; if (F.siren) return; F.siren = 1; mark('siren'); sfx('siren', null, 1.6); after(4.5, 'sfx', 'siren', 'd_ctrl', 0, 3, 1.2); after(9, 'sfx', 'siren', 'd_ctrl', 0, 3, .9); Scene.play('lamps', () => { tellAll('Down there, windows light. Out on the crest, heads turn.', 5); const n = G.party.filter(alive).length; for (const r of ['d_crest', 'd_lift']) for (let i = 0; i < (n > 2 ? 2 : 1) + mob(); i++) { const [x, z] = spot(r, 3); newFoe('walker', r, x, z, { hunt: 1 }); } }); },
  keyin(p, i) { const F = G.flags, k = KEYS_[i][3]; if (F['in_' + k] || !spend(p, k)) return; F['in_' + k] = 1; sfx('unlock', p); tell(p, `The ${KNAME[i]} key is in.`, 2.5); keyGoal(); if (p.ctl !== 'ai' && F.power3 && !mama_()) after(.1, 'post', p.i, 'k' + 'ab'[i]); },
  box(p) { const F = G.flags; if (F.crestopen || F.power3) return; F.crestopen = 1; unlock('d_crest'); sfx('unlock', p, 1.4); tell(p, 'Four bolts let go, one after another, and the hut door comes off its catch.', 3.5); }
});
Late.guardUp = () => { G.flags.guardup = 1; const f = newFoe('walker', 'd_gate', .5, .1, { look: 'w_guard', st: 'rise', hunt: 1, yaw: 2.5 }); sfx('moan', f, 1.8); };
/* ---------- what moves ---------- */
const CRANE = [-1.6], COPPER_ = S(0xb4683c, P.smooth, .26, { m: .9 }), BAKE_ = S(0x15130f, P.smooth, .30), RED_ = S(0x96271c, P.smooth, .32);
/* a length of wire from here to there */
const span_ = (p, q) => { const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d) || 1e-4, y = d.map(v => v / l), a = Math.abs(y[1]) > .95 ? [1, 0, 0] : [0, 1, 0]; let x = [a[1] * y[2] - a[2] * y[1], a[2] * y[0] - a[0] * y[2], a[0] * y[1] - a[1] * y[0]]; const n = Math.hypot(...x); x = x.map(v => v / n); const z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; return new Float32Array([...x, 0, ...d, 0, ...z, 0, ...p, 1]); };
/* white water. A path is [{p, w: half its width, a: how much of it there is, r: which way is across}] */
const v3_ = { s: (a, b) => a.map((v, i) => v - b[i]), n: a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, x: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]] };
const sheet_ = (b, path, n, c, lift = 0, ph = 0) => { for (const f of [1, -1]) { let d = ph, was = 0; path.forEach((q, i) => { const A = path[Math.max(0, i - 1)].p, B = path[Math.min(path.length - 1, i + 1)].p, r = q.r || [1, 0, 0], N = v3_.n(v3_.x(r, v3_.s(B, A))).map(v => v * f), at = b.n; if (i) d += Math.hypot(...v3_.s(q.p, path[i - 1].p)); for (let j = 0; j <= n; j++) { const s = j / n * 2 - 1, k = 1 - Math.pow(Math.abs(s), 5), u = lift * (.6 + .4 * Math.sin(j * 1.7 + i * .9)) * Math.min(1, i / 3); b.vert([q.p[0] + r[0] * s * q.w + N[0] * f * u, q.p[1] + r[1] * s * q.w + N[1] * f * u, q.p[2] + r[2] * s * q.w + N[2] * f * u], N, S(c, P.falls, .4, { a: q.a * k }), s * q.w, d); } if (i) for (let j = 0; j < n; j++) b.quad(was + j, was + j + 1, at + j + 1, at + j); was = at; }); } };
const spout_ = (b, path, seg, c) => { let d = 0, was = 0; path.forEach((q, i) => { const T = v3_.n(v3_.s(path[Math.min(path.length - 1, i + 1)].p, path[Math.max(0, i - 1)].p)), U = v3_.n(v3_.x(T, Math.abs(T[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), W = v3_.x(T, U), at = b.n; if (i) d += Math.hypot(...v3_.s(q.p, path[i - 1].p)); for (let j = 0; j <= seg; j++) { const a = j * TAU / seg, N = U.map((v, k) => v * Math.cos(a) + W[k] * Math.sin(a)); b.vert(q.p.map((v, k) => v + N[k] * q.w), N, S(c, P.falls, .4, { m: 1, a: q.a }), j / seg * 1.4, d); } if (i) for (let j = 0; j < seg; j++) b.quad(was + j, was + j + 1, at + j + 1, at + j); was = at; }); };
const arc_ = (v, up, T, n, w0, w1, a0, a1) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, t = u * T; return { p: [0, up * t - 4.9 * t * t, v * t], w: lerp(w0, w1, u), a: lerp(a0, a1, u * u) * smooth(0, .06, u + .01) }; });
Object.assign(Dyn, {
  bridge: () => mesh('d_bridge', () => { const b = new MB(); b.box(0, 6.8, 0, 1.0, .7, 11.4, DM.orange, .04); for (const s of [-1, 1]) { b.box(s * .52, 6.72, 0, .06, .86, 11.4, DM.orange, .01); b.box(0, 6.55, s * 5.4, 1.5, .5, .5, mats.dark, .03); } for (let i = 0; i < 11; i++) b.box(0, 7.52, -5 + i, .9, .03, .06, mats.dark, .006); return b; }),
  trolley: () => mesh('d_trolley', () => { const b = new MB(); b.box(0, 6.02, 0, 1.2, .72, 1.1, mats.dark, .04); b.box(0, 6.1, 0, 1.26, .30, 1.16, S(0xb08a26, P.metal, .5, { m: .2 }), .02); return b; }),
  hook: () => mesh('d_hook', () => { const b = new MB(), y = S(0xb08a26, P.metal, .45, { m: .25 }); b.box(0, 0, 0, .74, .62, .50, y, .05); for (const s of [-1, 1]) { b.box(s * .385, .02, 0, .03, .58, .44, mats.dark, .01); b.rod([s * .2, .62, 0], [s * .2, .70, 0], .06, .06, mats.steel, 12); } b.box(0, -.46, 0, .60, .46, .60, mats.rust, .04); b.box(0, -.90, 0, .92, .44, .92, S(0x3a3c3a, P.metal, .55, { m: .5 }), .06); b.rect([-.36, -.58, .467], [.72, 0, 0], [0, -.2, 0], [0, 0, 1], S(0xffffff, P.atlas, .6), AT.hazard); return b; }),
  hcable: () => mesh('d_hcable', () => { const b = new MB(); for (const x of [-.2, .2]) b.rod([x, 0, 0], [x, 1, 0], .014, .014, mats.steel, 7); return b; }),
  strand: () => mesh('d_strand', () => { const b = new MB(); b.rod([0, 0, 0], [0, 1, 0], .009, .009, mats.steel, 8); return b; }),
  cord: () => mesh('d_cord', () => { const b = new MB(), p = []; for (let i = 0; i <= 220; i++) { const a = i * TAU / 10; p.push([Math.cos(a) * .0085, i / 220, Math.sin(a) * .0085]); } b.pipe(p, .0030, S(0x14130f, P.rubber, .55), 5); return b; }),
  breaker: () => mesh('d_brk', () => { const b = new MB(), c = S(0x1c1c1a, P.smooth, .42); b.box(0, 0, 0, .30, .40, .16, c, .02); b.box(0, .03, .075, .25, .34, .03, S(0x262622, P.smooth, .36), .012); b.box(0, .13, .10, .10, .16, .07, RED_, .018); b.box(0, .20, .135, .060, .030, .06, RED_, .010); for (const s of [-1, 1]) for (const y of [.055, .345]) b.rod([s * .105, y, .088], [s * .105, y, .096], .008, .007, mats.steel, 10); return b; }),
  /* the synchroscope's needle, a dial hand, and the thin red one on a voltmeter */
  sneedle: () => mesh('d_sneedle', () => { const b = new MB(), k = S(0x16120e, P.smooth, .32); b.loft([[-.070, .013], [-.030, .010], [.0, .013], [.120, .0085], [.150, .015], [.196, .001]].map(([y, w]) => ({ p: [0, y, 0], r: [w, .0032], u: [1, 0, 0], v: [0, 0, 1], st: k })), 10, 3); b.ball(0, -.075, 0, .018, k, 14, 10, 1, .3); b.rod([0, 0, -.004], [0, 0, .012], .020, .016, BRASS_, 22); return b; }),
  ghand: () => mesh('d_ghand', () => { const b = new MB(), k = S(0x16120e, P.smooth, .32); b.loft([[-.026, .0055], [.0, .0050], [.048, .0040], [.062, .0060], [.078, .0004]].map(([y, w]) => ({ p: [0, y, 0], r: [w, .0014], u: [1, 0, 0], v: [0, 0, 1], st: k })), 8, 3); b.rod([0, 0, -.002], [0, 0, .005], .0088, .0072, BRASS_, 18); return b; }),
  vhand: () => mesh('d_vhand', () => { const b = new MB(); b.loft([[-.010, .0022], [.0, .0024], [.062, .0010]].map(([y, w]) => ({ p: [0, y, 0], r: [w, .0010], u: [1, 0, 0], v: [0, 0, 1], st: S(0x16120e, P.smooth, .3) })), 6, 3); b.rod([0, 0, -.002], [0, 0, .005], .007, .006, mats.dark, 14); return b; }),
  /* two copper blades on a hinge, a bar across them, and something to hold that is not copper */
  knife: () => mesh('d_knife', () => { const b = new MB(); for (const s of [-1, 1]) { b.box(s * .062, -.012, 0, .0075, .300, .026, COPPER_, .0015); b.rod([s * .062 - .012, 0, 0], [s * .062 + .012, 0, 0], .008, .008, BRASS_, 12); } b.box(0, .262, 0, .170, .036, .030, BAKE_, .007); b.rod([0, .280, 0], [0, .318, .006], .0095, .0090, mats.steel, 12); b.loft([[.312, .012], [.322, .017], [.372, .0195], [.412, .0165], [.424, .008]].map(([y, r]) => ({ p: [0, y, .006 + (y - .312) * .10], r: [r, r], u: [1, 0, 0], v: [0, 0, 1], st: BAKE_ })), 18, 3); return b; }),
  /* a handle on an arm: goes round the axis it faces along */
  crankh: (R, g, k) => mesh(`d_crankh${R}`, () => { const b = new MB(), m = k || mats.steel; b.rod([0, 0, -.030], [0, 0, .026], R * .16 + .008, R * .15 + .007, m, 18); b.loft([[0, .016], [R * .5, .012], [R, .013]].map(([y, w]) => ({ p: [0, y * 1, .012], r: [w * (R > .08 ? 1 : .6), .0065 * (R > .08 ? 1.2 : .8)], u: [1, 0, 0], v: [0, 0, 1], st: m })), 12, 3); b.rod([0, R, .006], [0, R, g + .022], .006, .006, m, 10); b.loft([[.020, .010], [.028, .015], [.020 + g * .5, .0175], [.012 + g, .0145], [.020 + g, .008]].map(([z, r]) => ({ p: [0, R, z], r: [r * (R > .08 ? 1.15 : .8), r * (R > .08 ? 1.15 : .8)], u: [1, 0, 0], v: [0, 1, 0], st: R > .08 ? S(0x4a3420, P.wood, .42) : BAKE_ })), 16, 3); return b; }),
  /* the receiver of an army telephone: along x, both cups facing down */
  handset: () => mesh('d_handset', () => { const b = new MB(), k = BAKE_; b.loft([[-.088, .004, .013], [-.066, .024, .0125], [-.030, .034, .0135], [.030, .034, .0135], [.066, .024, .0125], [.088, .004, .013]].map(([x, y, r]) => ({ p: [x, y, 0], r: [r * .8, r], u: [0, 1, 0], v: [0, 0, 1], st: k })), 14, 3); for (const s of [-1, 1]) { b.lathe(s * .088, 0, [[.0005, -.024], [.024, -.024], [.0275, -.018], [.0265, -.006], [.018, .006], [.0005, .010]], k, 26, 0); b.lathe(s * .088, 0, [[.0255, -.012], [.0282, -.012], [.0282, -.008], [.0255, -.008]], mats.steel, 26, 0); } b.box(0, .012, 0, .040, .012, .012, k, .004); b.rod([.088, -.004, .026], [.088, -.004, .044], .0048, .0042, mats.dark, 10); return b; }),
  /* two iron balls that would rather be further apart */
  flytop: () => mesh('d_flytop', () => { const b = new MB(); b.rod([0, 0, 0], [0, .20, 0], .010, .010, mats.steel, 14); b.lathe(0, 0, [[.020, .015], [.024, .025], [.024, .045], [.018, .055]], BRASS_, 22, 0); b.lathe(0, 0, [[.016, .165], [.026, .175], [.026, .195], [.012, .212], [.0005, .216]], BRASS_, 22, 0); return b; }),
  flyarm: () => mesh('d_flyarm', () => { const b = new MB(); b.rod([.014, 0, 0], [.014, -.125, 0], .0048, .0048, mats.steel, 10); b.ball(.014, -.142, 0, .029, S(0x2c2e2c, P.smooth, .28, { m: .8 }), 20, 14); return b; }),
  /* the bit of the shaft that you can see, striped so that a lamp can catch it out */
  shaft: () => mesh('d_shaft', () => { const b = new MB(), N = 48, R = .186, y0 = 2.62, y1 = 3.12; for (let i = 0; i < N; i++) { const st = S((i / 6 | 0) % 2 ? 0xd8d2bd : 0x14130f, P.smooth, .30), a = i * TAU / N, c = (i + 1) * TAU / N, q = (t, y) => b.vert([Math.cos(t) * R, y, Math.sin(t) * R], [Math.cos(t), 0, Math.sin(t)], st); b.quad(q(c, y0), q(a, y0), q(a, y1), q(c, y1)); } b.lathe(0, 0, [[R, 3.12], [.27, 3.12], [.28, 3.13], [.28, 3.18], [.27, 3.19], [.20, 3.20], [.18, 3.24], [.0005, 3.26]], S(0x4d5a52, P.smooth, .34), 40, 0); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; b.cyl(Math.cos(a) * .235, 3.185, Math.sin(a) * .235, .016, .018, mats.steel, 6); } return b; }),
  /* a flood door: plate, ribs, rivets, and two lugs to hang it by */
  leaf: () => mesh('d_leaf', () => { const b = new MB(), k = S(0x4a4f49, P.metal, .50, { m: .45 }), r = S(0x3a403c, P.metal, .46, { m: .5 }), c = S(0x2a2e2a, P.rubber, .8); b.box(0, 0, 0, 1.80, 2.15, .050, k, .008); b.box(0, 0, .004, 1.80, .055, .070, c, .012); for (const y of [.16, .72, 1.30, 1.92]) b.box(0, y, .036, 1.70, .075, .036, r, .008); for (const s of [-1, 1]) { b.box(s * .815, .06, .036, .07, 2.06, .036, r, .008); b.box(s * .30, .06, .032, .055, 2.06, .026, r, .006); b.box(s * .62, 2.13, .02, .10, .10, .045, r, .010); b.rod([s * .62, 2.19, -.012], [s * .62, 2.19, .052], .016, .016, mats.steel, 14); } for (const y of [.20, .76, 1.34, 1.96]) for (let i = 0; i < 12; i++) b.ball(-.78 + i * .142, y - .004, .054, .012, r, 10, 6, 1, .6); b.rect([-.42, .92, .0555], [.84, 0, 0], [0, .11, 0], [0, 0, 1], S(0xffffff, P.atlas, .55), AT.hazard); return b; }),
  mscrew: () => mesh('d_mscrew', () => { const b = new MB(), st = S(0x8a8e90, P.metal, .30, { m: .9 }), p = []; b.rod([0, 0, 0], [0, 1.25, 0], .036, .036, st, 20); for (let i = 0; i <= 420; i++) { const a = i * TAU / 14; p.push([Math.cos(a) * .040, i / 420 * 1.22 + .01, Math.sin(a) * .040]); } b.pipe(p, .0085, st, 5); b.rod([0, 1.25, 0], [0, 1.27, 0], .030, .022, st, 18); return b; }),
  /* what comes through a crack with a lake behind it: out along +z from nothing, and down */
  jet: () => mesh('d_jet', () => { const b = new MB(); spout_(b, arc_(3.5, .2, .66, 26, .050, .19, 1, .80), 16, 0xc4d2d6); spout_(b, arc_(3.3, .5, .70, 26, .085, .34, .62, .40), 16, 0xb4c4ca); spout_(b, arc_(3.8, -.1, .60, 22, .060, .27, .62, .36), 14, 0xb4c4ca); return b; }),
  /* over the sill of the flood door, one metre high: stretch it to fit */
  oversill: () => mesh('d_oversill', () => { const b = new MB(), K = [[1.02, -.70, .84, 0], [1.0, -.35, .84, .7], [.97, -.05, .84, 1], [.80, .22, .84, 1], [.48, .45, .86, 1], [.16, .64, .89, .95], [.05, .90, .94, .80], [.03, 1.35, 1.02, .5], [.02, 2.0, 1.12, 0]].map(([y, z, w, a]) => ({ p: [0, y, z], w, a })); sheet_(b, K, 14, 0xb8c6ca, 0); sheet_(b, K.map(q => ({ ...q, a: q.a * .7 })), 14, 0xc8d6da, .05, 3.3); return b; }),
  /* the gates: k 0, all the way up and all the way across; k 1, one gate at a quarter */
  spill: k => mesh('d_spill' + k, () => { const b = new MB(), w = k ? .95 : 13.6, n = k ? 10 : 46, fl = p => p.map(q => ({ ...q, p: [0, q.p[1], -q.p[2]] })); sheet_(b, fl(arc_(k ? 3.4 : 5.6, k ? 0 : .7, 2.7, 34, w, w * 1.10, 1, .75)), n, 0xb4c4ca, .10); sheet_(b, fl(arc_(k ? 3.9 : 6.3, k ? .3 : 1.5, 2.6, 34, w * .98, w * 1.16, .72, .52)), n, 0xc6d4d8, .35, 5.1); if (!k) sheet_(b, fl(arc_(7.0, 2.2, 2.6, 30, w * .95, w * 1.2, .46, .34)), n, 0xcfdce0, .6, 9.7); for (let i = 0; i < b.n; i++) { b.v[i * VS + 9] = k ? .22 : .17; b.v[i * VS + 11] = k ? .22 : .13; } return b; }),
  /* where falling water lands: it boils up and runs away on all sides. One metre across: stretch it to fit */
  foam: k => mesh('d_foam' + k, () => { const b = new MB(), R = 9, N = 44, rg = mulberry(5 + k), w = Array.from({ length: N }, () => .72 + rg() * .5), c = S(0xaebcc0, P.falls, .5), at = b.n; for (let i = 0; i <= R; i++) for (let j = 0; j <= N; j++) { const u = i / R, a = j * TAU / N, q = (w[j % N] + w[(j + 1) % N] + w[(j + N - 1) % N]) / 3, r = u * q; b.vert([Math.cos(a) * r, 0, Math.sin(a) * r], [0, 1, 0], { ...c, a: .80 * (1 - smooth(.16, .96, u)) * smooth(-.25, .12, u) }, j / N * 3.1 + Math.sin(u * 5 + k) * .22, u * 6.8 + k * 5); } for (let i = 0; i < R; i++) for (let j = 0; j < N; j++) { const q = at + i * (N + 1) + j; b.quad(q, q + 1, q + N + 2, q + N + 1); } return b; }),
  /* water going down a hole: froth drawn round and in. One metre across; turn it as it goes */
  gyre: () => mesh('d_gyre', () => { const b = new MB(), R = 12, N = 48, c = S(0xa2b0b0, P.falls, .5), at = b.n; for (let i = 0; i <= R; i++) for (let j = 0; j <= N; j++) { const u = .06 + .94 * i / R, a = j * TAU / N + 2.5 * Math.pow(1 - u, 1.4) + .5 / (u + .25); b.vert([Math.cos(a) * u, 0, Math.sin(a) * u], [0, 1, 0], { ...c, a: .62 * (1 - smooth(.30, .98, u)) * smooth(.05, .20, u) }, j / N * 2.6, (1 - u) * 4.2 + 3); } for (let i = 0; i < R; i++) for (let j = 0; j < N; j++) { const q = at + i * (N + 1) + j; b.quad(q, q + 1, q + N + 2, q + N + 1); } return b; }),
  wins: i => mesh('d_wins' + i, () => { const b = new MB(); for (const w of TOWN_.g[i]) b.rect([w.x - .45, w.y + .01, w.z + .035], [.90, 0, 0], [0, 1.40, 0], [0, 0, 1], S(0xffffff, P.atlas, .7, { e: 1.5 + w.q * 3.4 }), AT['win' + w.p]); return b; }),
  rise: () => mesh('d_rise', () => { const b = new MB(); b.rect([-95, 0, -7], [190, 0, 0], [0, 0, -106], [0, 1, 0], S(0x121a1f, P.sea, .1)); return b; }),
  chan: () => mesh('d_chan', () => { const b = new MB(), K = CHAN_.map(([x, z], i) => { const A = CHAN_[Math.max(0, i - 1)], B = CHAN_[Math.min(CHAN_.length - 1, i + 1)], l = Math.hypot(B[0] - A[0], B[1] - A[1]); return { p: [x, -37.55, z], w: 3.6, a: .92, r: [-(B[1] - A[1]) / l, 0, (B[0] - A[0]) / l] }; }), L = []; for (let i = 1; i < K.length; i++) for (let j = 0; j < 8; j++) { const t = j / 8, q = K[i - 1], s = K[i]; L.push({ p: q.p.map((v, k) => lerp(v, s.p[k], t)), w: 3.6, a: lerp(.95, .72, (i - 1 + t) / 5), r: q.r.map((v, k) => lerp(v, s.r[k], t)) }); } sheet_(b, L, 8, 0xa4b6be, .12); for (let i = 0; i < b.n; i++) { b.v[i * VS + 9] = .34; b.v[i * VS + 11] = .17; } return b; }),
  desklamp: on => mesh('d_desk' + on, () => { const b = new MB(), k = S(0x2c4438, P.smooth, .28), B = BRASS_, H = [.10, .37, .13]; b.lathe(0, 0, [[.0005, 0], [.078, 0], [.080, .010], [.062, .020], [.018, .028], [.014, .040], [.0005, .040]], k, 34, 0); b.pipe([[0, .035, 0], [-.012, .16, -.02], [.004, .30, -.01], [.05, .385, .05], H], .0072, B, 10); b.at(...H, .65, m => { m.lathe(0, 0, [[.018, .030], [.030, .022], [.052, -.020], [.082, -.074], [.085, -.078], [.080, -.078], [.050, -.022], [.026, .012]], k, 34, 0); m.ball(0, -.040, 0, .030, S(on ? 0xffe2b0 : 0x8a8678, P.smooth, .15, { e: on ? 9 : .02 }), 18, 12); }, .62); return b; }),
  beacon: on => mesh('d_beacon' + on, () => { const b = new MB(); b.lathe(0, 0, [[.036, 0], [.036, .055], [.030, .072], [.016, .084], [.0005, .088]], S(on ? 0xffa030 : 0x5a3408, P.smooth, .10, { e: on ? 6 : .03 }), 26, 0); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .4; b.pipe([[Math.cos(a) * .041, 0, Math.sin(a) * .041], [Math.cos(a) * .041, .060, Math.sin(a) * .041], [Math.cos(a) * .022, .092, Math.sin(a) * .022], [0, .098, 0]], .0028, mats.steel, 6); } return b; })
});
/* where each of her arms has to bend for its hand to land that far away: worked out once */
const ARMS = (() => { const T = [], reachAt = (b, c) => { let y = .35, z = 0, a = b; for (let j = 0; j < 9; j++) { y += Math.cos(a) * .5; z += Math.sin(a) * .5; a += c / 8; } return [y, z]; }; for (let c = 0; c <= 3.4; c += .1) { let lo = -.6, hi = 1.75; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (reachAt(m, c)[0] > .12) lo = m; else hi = m; } T.push([reachAt(lo, c)[1], lo, c]); } return d => T.reduce((b, q) => Math.abs(q[0] - d) < Math.abs(b[0] - d) ? q : b); })();
SCN.dam.mother = (sc, f, dt, time, add) => {
  const T = this_, M = T.mum = T.mum || { B: new Float32Array(32 * 16), look: 0, jaw: 0, wk: 0, o: 0, g: 0, d: 0, y: 0, cn: 0, s: f.sleep ? 1 : 0, A: null, L: [0, 1, 2].map(i => ({ rig: new LimbRig(), p: [-.2 + i * .1, 1.5], y: 0, r: [0, 0] })) }, dead = f.st === 'dead', br = Math.sin(time * (f.sleep ? .7 : 1.5)), V = G.v; M.d = damp(M.d, dead ? 1 : 0, .7, dt); if (M.d > .985) { M.cn = 0; return; } const D = M.d * M.d;
  /* her hands get there first, and then they pull */
  const op = dead || f.open > 0; M.g = damp(M.g, op || M.o > .2 ? 1 : 0, 12, dt); M.o = damp(M.o, op && M.g > .7 ? 1 : 0, op ? 8 : 5, dt); M.s = damp(M.s, f.sleep ? 1 : 0, 1.5, dt); M.y = damp(M.y, f.scream > 0 ? 1 : 0, 9, dt); M.ln = damp(M.ln || 0, dead || f.sleep ? 0 : f.lean || 0, 10, dt); M.cn = f.sleep || dead ? damp(M.cn, 0, 3, dt) : Math.min(99, M.cn + dt * 11);
  const sag = 1 - .78 * D, sh = f.scream > 0 ? Math.sin(time * 44) * .03 : 0, hurt = f.hurtT > 0 ? .02 * Math.sin(time * 90) : 0, ct = craneT(V), kn = V.crH > 1 && ct > .42 && ct < 3 ? Math.exp(-(ct - .42) * 2) * (V.crH > 2 ? 1 : .5) : 0, aw = 1 - M.s;
  const base = M4.mul(M4.trs(f.x, .22 - M.d * .3, f.z, 0, f.yaw, 0), (() => { const s = M4.id(); s[0] = s[10] = 1 + .012 * br + .28 * M.d; s[5] = sag * (1 + .016 * br); return s; })()), top = M4.mul(M4.trs(f.x, .22 - M.d * .3 - 2.8 * D, f.z, 0, f.yaw, 0), M4.trs(sh + hurt, .014 * br - .10 * kn, 0, .018 * br + .13 * M.s - .05 * M.o + .14 * kn - .06 * M.y + .5 * D, sh * .8 + .06 * Math.sin(time * .6) * aw, .035 * Math.sin(time * .8) * aw + sh - .27 * M.ln));
  { let n = null, d = 99; for (const a of G.party) if (a.room === f.room && a.st !== 'gone') { const q = dist2(a, f); if (q < d) { d = q; n = a; } } const lk = n && !f.sleep && !dead ? clamp(angDiff(f.yaw, Math.atan2(n.x - f.x, n.z - f.z)), -.95, .95) : 0; M.look = damp(M.look, lk, 1.9, dt); M.jaw = damp(M.jaw, f.scream > 0 ? .62 : dead ? .5 : M.o > .5 ? .44 : f.sleep ? .03 : .12 + .06 * Math.sin(time * 1.3), 7, dt); M.wk = damp(M.wk, dead ? .1 : f.sleep ? .25 : f.scream > 0 ? 1.6 : 1, 2, dt); }
  const arm = [0, 1].map(i => {
    const s = i ? -1 : 1, q = Math.sin(time * .7 + i * 1.7), q2 = Math.sin(time * .9 + i * 2.3), mix = (a, b, k) => a.map((v, e) => lerp(v, b[e], k)); let w = [s * (1.86 + .10 * q), 2.14 + .16 * q2, 1.02 + .12 * q, .5, -1, -.45, .35 + .15 * q, -.25 + .12 * q2];
    w = mix(w, [-s * .40, 2.02 + i * .16, .98 + i * .10, .9, -1, .25, 1.1, .25], M.s); w = mix(w, [s * 1.72, 3.18 + .05 * Math.sin(time * 31 + i), .62, 1, -.5, -.35, -.3, -.5], M.y * (1 - M.o)); w = mix(w, [s * (.70 + .74 * M.o), 1.84 + .04 * Math.sin(time * 23 + i) * M.o, 1.06, 1, -.6, -.15, -1.2, .22], M.g); w = mix(w, [s * 1.3, .9, 1.1, 1, -.2, -.5, .4, 0], M.d);
    const A = M.A = M.A || [w.slice(), w.slice()]; A[i] = A[i].map((v, e) => damp(v, w[e], f.sleep ? 2 : 7, dt)); const a = A[i]; return { to: a.slice(0, 3), pole: [s * a[3], a[4], a[5]], roll: a[6], flex: a[7], up: [0, .05 * q2 + .10 * M.y, 0] };
  });
  Mother.move(M.B, base, top, { t: time, look: M.look, nod: .50 * M.s - .30 * M.y * aw + .75 * kn + .04 * Math.sin(time * .9) - .10 * M.o, tilt: .10 * Math.sin(time * .43) * aw + .14 * M.s, jaw: M.jaw, wake: M.wk, open: M.o * .96 + .04 * Math.max(0, br) * aw, arm });
  const tint = f.hurtT > 0 ? [.40, .24, .15, .16 * f.hurtT / .12] : null, P_ = (m, B) => sc.items.push({ mesh: m, bones: B, char: 1, dead: 1, tint }), mo = Mother.mesh(), li = Mother.limb(), bt = Game.beat(f, dt); if (mo) P_(mo, M.B);
  if (mo && Mother.M0) { const k = (.30 + .85 * M.o) * (1 - M.d); sc.items.push({ mesh: Giant.heart('mother'), m: M4.mul(top, M4.mul(Mother.M0, M4.trs(...Mother.HEART, .1, .2, -.15, 1.36 + .12 * bt))), char: 1, hrt: 1, grow: k * (.25 + 1.0 * bt) }); const at = (x, y, z) => M4.pt(top, x, y, z), h = at(0, 1.86, 1.15 + .5 * M.o), c = at(0, 3.75, .9); if (!dead) sc.lights.unshift({ x: h[0], y: h[1], z: h[2], r: 5.5, c: [3.4, .95, .24].map(v => v * (.10 + M.o * 1.5) * (.35 + .75 * bt)) }); if (M.cn > 1) { const fl = Math.min(1, M.cn / 22) * (.9 + .1 * Math.sin(time * 9) * Math.sin(time * 5.3)); sc.lights.unshift({ x: c[0], y: c[1], z: c[2], r: 7.5, c: [2.5, 1.22, .40].map(v => v * fl) }); } }
  M.L.forEach((q, i) => {
    const l = (f.limbs || [])[i] || { st: 'idle', t: 0 }, sd = [-1.28, .98, 1.72][i], a0 = f.yaw + sd, bx = f.x + Math.sin(a0) * 1.55, bz = f.z + Math.cos(a0) * 1.25; if (!q.set) { q.y = a0; q.set = 1; } let want = [.02 + .10 * Math.sin(time * .9 + i * 2), 1.9 + .25 * Math.sin(time * .7 + i)], sp = 3, y = a0 + Math.sign(sd) * (.16 + .30 * M.o), curl = 1; if (f.sleep) { want = [.75 + i * .06, 1.75]; curl = .4; } if (dead) { want = [1.5, .16]; sp = 2.2; curl = .1; }
    else if (['aim', 'slam', 'rest'].includes(l.st)) { y = Math.atan2(l.x - bx, l.z - bz); const d = clamp(hyp(l.x - bx, l.z - bz), .6, 4.4); if (l.st === 'aim') { const u = smooth(.2, 1.2, l.t); want = [-.18 - .42 * u, .35 - .75 * u]; sp = 6; curl = .5; } else { const t = ARMS(d); want = [t[1], t[2]]; sp = l.st === 'slam' ? 30 : 16; curl = .12; } } else if (l.st === 'back') sp = 5;
    q.y += angDiff(q.y, y) * (1 - Math.exp(-(l.st === 'slam' ? 25 : 6) * dt)); q.p = q.p.map((v, k) => damp(v, want[k], sp, dt)); q.c = damp(q.c ?? 1, curl, 5, dt); q.rig.solve(bx, .30 - M.d * .2, bz, q.y, q.p, q.c, time + i * 3); if (li) P_(li, q.rig.B);
  });
};
/* where she can be hit: the mound, her trunk, her shoulders and her head, and what she keeps behind her ribs when they are open. All of it leans when she does */
FOE.mother.shape = f => { const a = Math.sin(f.yaw), b = Math.cos(f.yaw), l = (f.lean || 0) * .27, P = (x, y, z) => { const u = x + y * l; return [f.x + b * u + a * z, y + .22, f.z - a * u + b * z]; }, o = [[P(0, .45, 0), P(0, .85, 0), 1.5, 0], [P(0, 1.5, .1), P(0, 2.15, .25), .60, 0], [P(-.85, 2.35, .2), P(.85, 2.35, .2), .34, 0], [P(0, 2.95, .55), P(0, 3.2, .5), .36, 1]], c = P(0, 1.84, .52); if (f.open > 0) o.push([c, c, .50, 3]); return o; };
ROOMS.d_turb.scr = (put, sc, time) => { const M = G.foes.find(f => f.ty === 'mother'); if (!M || !M.limbs || M.st === 'dead') return; { const q = this_.mum; if (q && q.cn > 1) candleFire(put, q.B, (TIPS.mother || []).slice(0, q.cn | 0), time, 3, 2.5); } for (const l of M.limbs) if (l.st === 'aim' || l.st === 'slam') { const k = clamp(l.t / .8, 0, 1); put(l.x, .02, l.z, .35 + .75 * k, [.02, .014, .008], .55 * k, 0, 0, 0, 4); } if (M.open > 0) for (let i = 0; i < 18; i++) { const t = (time * .8 + i / 18) % 1; put(M.x + Math.sin(i * 7 + time) * .4, 1.8 + t * 1.2, M.z + 1.0 + t * .6, .05 + t * .3, [.5, .3, .16], .2 * (1 - t), i, 0, 0, 2); } };
{
  const h = v => { const q = Math.sin(v * 12.9898) * 43758.5453; return q - Math.floor(q); };
  /* a drop, on its way from p at speed v, t seconds in */
  const drop_ = (put, p, v, t, r, c, a, k = .022) => { const y = v[1] - 9.8 * t; put(p[0] + v[0] * t, p[1] + v[1] * t - 4.9 * t * t, p[2] + v[2] * t, r, c, a, v[0] * k, y * k, v[2] * k, 1); };
  ROOMS.d_drain.scr = (put, sc, time) => {
    const V = G.v, F = G.flags; if (!F.burst) return; const on = F.open3 ? .35 : 1, C = [.20, .23, .235], M = [.050, .056, .054], fi = V.fl2, lx = .15;
    for (let i = 0; i < 70 * on; i++) { const t = (time * 1.5 + h(i)) % 1 * .62; drop_(put, [2.28, 1.9, -4.4], [-3.4 - h(i + 3) * .9, .2 + h(i + 5) * .9, (h(i + 7) - .5) * 1.5], t, .006 + h(i) * .006, C, .55); }
    for (let i = 0; i < 46 * on; i++) { const t = (time * 1.9 + h(i + 40)) % 1 * .42, a = h(i + 41) * TAU, s = .5 + h(i + 42) * 1.5; drop_(put, [lx + (h(i + 44) - .5) * .5, fi, -4.4 + (h(i + 45) - .5) * .4], [Math.cos(a) * s - .5, 1.2 + h(i + 43) * 1.5, Math.sin(a) * s], t, .007, C, .5); }
    for (let i = 0; i < 9 * on; i++) { const t = (time * .8 + i / 9) % 1; put(lx + (h(i) - .5) * .8, fi + .2 + t * .8, -4.4 + (h(i + 9) - .5) * .8, .35 + t * .7, M, .30 * Math.sin(t * PI), i, 0, 0, 2); }
    if (V.gate > .1 && fi > V.flood + .05) { const H = fi - V.flood; for (let i = 0; i < 44; i++) { const t = (time * 1.6 + h(i + 80)) % 1 * .34; drop_(put, [(h(i + 81) - .5) * 1.6, V.flood + .04, BULK + .55 + h(i + 82) * .5], [(h(i + 83) - .5) * 1.2, .5 + h(i + 84) * 1.6 * Math.min(1, H * 1.6), .5 + h(i + 85) * 1.6], t, .007, C, .5); } }
    else if (fi > .4) for (let i = 0; i < 26; i++) { const t = (time * 1.7 + h(i + 60)) % 1 * .4, s = i % 2 ? 1 : -1; drop_(put, [s * .87, .18 + h(i + 61) * fi * .8, BULK + .27], [s * .4 + (h(i + 62) - .5) * .5, .3, 1.2 + h(i + 63) * 1.6], t, .005, C, .5, .016); }
  };
  /* the gates, and below them whoever is awake */
  ROOMS.d_crest.scr = (put, sc, time) => {
    const F = G.flags, V = G.v, E = G.mode === 'end', wl = this_.wl || -60, M = [.074, .086, .098], C = [.17, .20, .215];
    TOWN_.lamps.forEach(([x, y, z], i) => { if (y < wl + .4) return; put(x, y, z, .42, [2.0, 1.15, .42], .75, 0, 0, 0, 0); put(x, y - .3, z, 3.2, [1.0, .50, .15], .085, 0, 0, 0, 0); });
    if (wl < -34) { for (let i = 0; i < 9; i++) { const [x, y, z] = TOWN_.roofs[(i * 5 + 2) % TOWN_.roofs.length]; for (let j = 0; j < 4; j++) { const t = (time * .055 + j / 4 + h(i)) % 1; put(x + t * t * 5, y + 1.4 + t * 5, z, .35 + t * 2.0, [.060, .068, .080], .34 * smooth(0, .12, t) * (1 - t), i + j, 0, 0, 2); } } for (let i = 0; i < 12; i++) put(-36 + i * 6.6 + Math.sin(time * .05 + i) * 2, -37.6 + h(i) * 1.6, -30 - h(i + 4) * 7, 5 + h(i + 8) * 3, [.050, .060, .072], .20, i, 0, 0, 2); }
    if (wl < -10) put(26, -6.9, -67.6, .9, [1.7, .10, .05], .5 + .5 * Math.sin(time * 1.6), 0, 0, 0, 0);
    /* on the roofs, waving whatever they had */
    if (F.siren && F.open3 && E) TOWN_.roofs.forEach(([x, y, z], i) => { const on = smooth(1 + h(i) * 5, 2 + h(i) * 5, G.endT); if (!on || y < wl + .6) return; const s = Math.sin(time * (2 + h(i + 3) * 2) + i); put(x + s * .5, y + 1.2 + Math.abs(s) * .3, z, .55, [1.5, 1.35, 1.0], on * .9, 0, 0, 0, 0); });
    if (F.open3) { for (let i = 0; i < 90; i++) { const t = (time * (.16 + h(i) * .14) + h(i + 7)) % 1; put(-13 + h(i + 90) * 27, -3.4 + t * 5.6 * h(i + 2), -5 - h(i + 3) * 6 - t * 2, 1.2 + t * 2.6, M, .17 * Math.sin(t * PI), i, 0, 0, 2); } for (let i = 0; i < 170; i++) { const t = (time * .8 + h(i + 20)) % 1 * 1.1; drop_(put, [-13 + h(i + 21) * 27, -.9, -3.3], [(h(i + 22) - .5) * 1.4, 2.4 + h(i + 23) * 2.6, -4.6 - h(i + 24) * 3], t, .010 + h(i) * .012, C, .5, .028); } }
    else if (F.quarter && V.mot) for (let g = 0; g < 3; g++) { const m = F.qdone ? 1 : V.mot[g]; if (m < .03) continue; for (let i = 0; i < 26; i++) { const t = (time * (.2 + h(i) * .16) + h(i + 7)) % 1; put(GMOT[g] + (h(i + 90) - .5) * 2.4, -4.6 + t * 4.6 * h(i + 2), -4.6 - h(i + 3) * 3.4, .6 + t * 1.5, M, .15 * m * Math.sin(t * PI), i, 0, 0, 2); } for (let i = 0; i < 34 * m; i++) { const t = (time * .9 + h(i + 20)) % 1 * .9; drop_(put, [GMOT[g] + (h(i + 21) - .5) * 1.7, -.7, -3.2], [(h(i + 22) - .5) * 1.2, 1.2 + h(i + 23) * 1.8, -3 - h(i + 24) * 2], t, .009, C, .5, .028); } }
  };
}
SCN.dam.draw = (r, sc, add, dt, time) => {
  const F = G.flags, V = G.v, T = this_; if (V.gate === undefined) return; const deg = PI / 180, stand = (i, M) => M4.mul(M4.trs(KEYS_[i][0], 0, KEYS_[i][1], 0, KEYS_[i][2], 0), M4.mul(M4.trs(0, .98, 0, .40, 0, 0), M)); T.cx = T.cx === undefined || Math.abs(V.cx - T.cx) > 1.5 ? V.cx : damp(T.cx, V.cx, 16, dt);
  if (F.siren) T.lm = (T.lm || 0) + dt; else T.lm = 0;
  if (r === 'd_ctrl') {
    /* number one's needle, going by what somebody is doing down in the hall, the two lamps that go dark when she is in step, and the switch nobody uses now */
    const on = F.brk && !F.power3, [sx, sy, sz] = SYNC, k = on ? Math.abs(Math.sin(PI * V.ph)) : 0, vl = F.brk ? 1 : 0; add(Dyn.sneedle(), M4.trs(sx, sy, sz + .004, 0, 0, F.power3 ? Math.sin(time * 3.1) * .012 : F.brk ? -V.ph * TAU : PI)); T.vl = damp(T.vl || 0, vl, 2.4, dt);
    for (const s of [-1, 1]) { add(Dyn.lens(k > .5 ? 'a' : 'o'), M4.trs(sx + s * .425, 1.78, -3.314, 0, 0, 0, 1.36)); add(Dyn.vhand(), M4.trs(sx + s * .425, 1.47 - .0232, -3.324, 0, 0, lerp(1.04, -.269 + (s < 0 && on ? clamp((300 - rpm_(V)) / 60, -.6, .9) : 0), T.vl) + Math.sin(time * 9 + s) * .01 * T.vl)); } if (k > .05) sc.lights.unshift({ x: sx, y: 1.80, z: -2.95, r: 2.4, h: 0, c: [1.7 * k, .95 * k, .36 * k] });
    T.kn = damp(T.kn ?? (F.power3 ? 0 : 1), F.power3 ? 0 : 1, 20, dt); add(Dyn.knife(), M4.trs(sx, .90, -3.300, T.kn * .98, 0, 0));
    /* three little dials that stopped in the spring */
    { const v = 417.35; [[-.235, v / 1000, -1], [0, v / 100, 1], [.235, v / 10, -1]].forEach(([x, f, s]) => add(Dyn.ghand(), M4.trs(LVL[0] + x, LVL[1], LVL[2] + .004, 0, 0, s * (f % 1) * TAU))); }
    /* the telephone, and the one warm lamp in the room */
    add(Dyn.desklamp(F.power3 ? 1 : 0), M4.trs(-.62, .745, -1.02, 0, .55, 0));
    { const t = Post.who('phone'), box = [TEL[0] + .10, TEL[1] + .14, TEL[2] + .06]; add(Dyn.crankh(.055, .036), M4.mul(M4.trs(TEL[0] - .176, TEL[1] + .085, TEL[2], 0, -PI / 2, 0), M4.trs(0, 0, 0, 0, 0, .7)));
      if (t && Bench.hides(t)) { /* it is at your own ear */ } else if (t && t.room === r && t.rig && t.t > .35) { const M = M4.mul(t.rig.W[J.head], HSET_), q = M4.pt(M, .088, -.004, .040); add(Dyn.handset(), M); const m = [lerp(box[0], q[0], .5) + .05, Math.min(box[1], q[1]) + .02, lerp(box[2], q[2], .5) + .03]; add(Dyn.cord(), span_(box, m)); add(Dyn.cord(), span_(m, q)); } else { add(Dyn.handset(), M4.trs(TEL[0] + .02, TEL[1] + .212, TEL[2] + .012)); add(Dyn.cord(), span_(box, [TEL[0] + .108, TEL[1] + .200, TEL[2] + .054])); } }
    /* the two lamps on each key stand: red while she is in the way, green when it would work */
    for (const i of [0, 1]) { const cx = [-.165, .165], bad = F.power3 && !F.motherdead, ok = F.power3 && F.motherdead && F['in_' + KEYS_[i][3]]; add(Dyn.lens(bad ? 'r' : 'o'), stand(i, M4.trs(cx[0], .096, -.165, 0, 0, 0, .74))); add(Dyn.lens(ok ? 'g' : 'o'), stand(i, M4.trs(cx[1], .096, -.165, 0, 0, 0, .74))); if (bad || ok) sc.lights.push({ x: KEYS_[i][0] + (i ? -.25 : 0), y: 1.32, z: KEYS_[i][1] - (i ? 0 : .25), r: 1.3, h: 0, c: bad ? [.46, .07, .035] : [.05, .30, .11] }); }
    /* the siren */
    { const w = Post.who('horn'), hot = F.siren || w; if (w) T.hc = time * CRKV; else if (F.siren) T.hc = (T.hc || 0) + dt * 1.1; add(Dyn.crankh(.11, .075), M4.mul(M4.trs(.250, .80, 3.49, 0, PI / 2, 0), M4.trs(0, 0, 0, 0, 0, T.hc || .4))); if (hot) sc.lights.push({ x: 0, y: 2.6, z: 3.1, r: 5, h: 0, c: [1.8, .3, .12].map(v => v * Math.max(0, Math.sin(time * 5))) }); }
  }
  if (r === 'd_turb') {
    /* the governor */
    const n = F.power3 ? 300 : F.brk ? rpm_(V) : 200, sp = F.brk ? n / 300 : 0; T.rp = damp(T.rp ?? n, n, 6, dt); T.fb = ((T.fb || 0) + dt * sp * 11) % TAU; add(Dyn.hand(), M4.mul(M4.trs(-3.26, 1.52, -.352, -.10, 0, 0), M4.trs(0, 0, .010, 0, 0, (225 - (T.rp - 200) / 200 * 270) * deg + (F.brk ? Math.sin(time * 21) * .008 : 0), .53)));
    { const B = M4.trs(-3.69, 1.445, -.40), a = F.brk ? .42 + clamp((T.rp - 250) / 100, 0, 1) * .62 : .16; add(Dyn.flytop(), B); for (const s of [0, PI]) add(Dyn.flyarm(), M4.mul(B, M4.mul(M4.trs(0, .185, 0, 0, T.fb + s, 0), M4.trs(0, 0, 0, 0, 0, a)))); } add(Dyn.shaft(), M4.trs(-3.4, 0, -2.6, 0, F.brk ? -V.ph * TAU / 4 : .2, 0));
    if (F.brk) add(Dyn.breaker(), M4.trs(-9.24, 1.08, 2.18, 0, PI / 2, 0)); if (G.mode === 'intro' && !G.foes.some(f => f.ty === 'mother' && f.room === r)) return;
    /* the crane: along to wherever it has been sent, and down all at once. The hook itself is a piece of the bench */
    const x = T.cx, z = craneZ(x), y = craneY(V); add(Dyn.bridge(), M4.trs(x, 0, 0)); add(Dyn.trolley(), M4.trs(x, 0, z)); { const m = M4.trs(x, y + .66, z), L = 6.0 - y - .66; m[4] *= L; m[5] *= L; m[6] *= L; add(Dyn.hcable(), m); }
  }
  if (r === 'd_drain') {
    /* two floors of water, and the door between them */
    const w = Math.sin(time * 1.4) * .006, yo = V.flood + w, yi = V.fl2 + w; add(Dyn.water(5, 12.2, 'dr_o', 0x18211d), M4.trs(0, yo, 2.9)); add(Dyn.water(5, 5.8, 'dr_i', 0x18211d), M4.trs(0, yi, -6.1)); sc.reflY = sc.eye[2] < BULK ? yi : yo; sc.pk += Math.round(V.fl2 * 6);
    if (F.burst) { const J = (x, y, z, ry, s, rx) => sc.trans.push({ mesh: Dyn.jet(), m: M4.trs(x, y, z, rx || 0, ry, 0, s) }); J(2.36, 1.9, -4.4, -PI / 2, F.open3 ? .45 : 1); const fm = (k, x, y, z, w, d) => { const m = M4.trs(x, y, z); m[0] = w; m[10] = d; sc.trans.push({ mesh: Dyn.foam(k), m }); }, o3 = F.open3 ? .5 : 1; fm(0, .02, V.fl2 + .016, -4.4, 1.5 * o3, 1.05 * o3); fm(1, -.14, V.fl2 + .022, -4.42, .80 * o3, .62 * o3); if (V.gate > .1 && V.fl2 > V.flood + .05) { const m = M4.trs(0, V.flood, BULK + .1); m[5] = V.fl2 - V.flood; sc.trans.push({ mesh: Dyn.oversill(), m }); fm(2, 0, V.flood + .012, BULK + 1.15, 1.5, 1.3); } else if (V.fl2 > .35) { J(-.88, V.fl2 * .62, BULK + .24, -.30, .26); J(.88, V.fl2 * .40, BULK + .24, .34, .22); J(.88, V.fl2 * .80, BULK + .24, .22, .16); } }
    const held = level_() || V.give > 0 ? 1 : 0, zl = BULK + .235, by = .02 + V.gate * 2.15, top = by + 2.19, jt = held && V.gate < 1 || V.sk ? Math.sin(time * 41) * .002 : 0; add(Dyn.leaf(), M4.trs(jt, by, zl)); for (const s of [-1, 1]) if (top < 2.80) add(Dyn.strand(), span_([s * .62, top, zl + .03], [s * .62, 2.86, BULK + .33]));
  }
  if (r === 'd_crest') {
    sc.air = .0208; const Q = F.quarter && !F.late, E = G.mode === 'end'; T.gp = T.gp || [0, 0, 0]; GMOT.forEach((x, i) => {
      const v = F.open3 ? 1 : F.qdone ? .25 : Q ? V.mot[i] * .25 : 0, jam = Q && V.jam[i] > 0, run = Q && !jam && V.mot[i] < 1, who = Post.who('mot' + i), q = 'mc' + i; T.gp[i] = damp(T.gp[i], v, F.open3 ? .5 : 3, dt); add(Dyn.hand(), M4.mul(M4.trs(x, 1.16, 1.948, 0, PI, 0), M4.trs(0, 0, .004, 0, 0, (225 - T.gp[i] * 270) * deg + (jam ? Math.sin(time * 33) * .02 : 0), .34)));
      add(Dyn.mscrew(), M4.trs(x + (run ? Math.sin(time * 50) * .002 : 0), .30 + Math.min(1, T.gp[i] * 3.3) * .86, 2.5, 0, T.gp[i] * 60, 0)); if (who) T[q] = time * CRKV; add(Dyn.crankh(.13, .085), M4.mul(M4.trs(x, .84, 1.912, 0, PI, 0), M4.trs(0, 0, 0, 0, 0, T[q] || .5 + i)));
      const bl = jam && Math.sin(time * 9 + i) > -.2; add(Dyn.beacon(bl ? 1 : 0), M4.trs(x - .24, 1.374, 2.15)); if (bl) sc.lights.unshift({ x: x - .24, y: 1.75, z: 1.7, r: 4.2, h: 0, c: [3.4, 1.7, .35] });
    });
    /* the low town: who is up, and how high the water has got */
    { const N_ = { noShadow: 1, noRefl: 1 }, on = 1 + (F.siren ? Math.min(15, Math.floor(T.lm / .85)) : 0), of = F.open3 && E && !F.siren ? Math.floor(smooth(1.5, 11, G.endT) * 16.5) : 0; TOWN_.on.forEach((g, i) => { if ((i < on || g === 14) && !(TOWN_.off.indexOf(g) < of)) add(Dyn.wins(g), undefined, N_); });
      if (F.open3) { T.wl = Math.min(-26.6, (T.wl || -40.6) + dt * (E ? 1.05 : .035)); add(Dyn.rise(), M4.trs(0, T.wl + Math.sin(time * .9) * .05, 0), N_); sc.trans.push({ mesh: Dyn.spill(0), m: M4.trs(.4, -1.0, -3.12) }); } else T.wl = 0;
      if (F.quarter && !F.open3) GMOT.forEach((x, i) => { const v = F.qdone ? 1 : V.mot[i]; if (v < .03) return; const m = M4.trs(x, -.85, -3.12); m[0] = .35 + .65 * v; sc.trans.push({ mesh: Dyn.spill(1), m }); }); if (F.qdone) { add(Dyn.rise(), (() => { const m = M4.trs(8, -39.34, -2.2); m[0] = .72; m[10] = .175; return m; })(), N_); sc.trans.push({ mesh: Dyn.chan() }); } }
    if (F.open3) { const n = Math.min(1, (T.sp3 = (T.sp3 || 0) + dt * .25)); sc.fog[3] = .0085 + .0045 * n; sc.lights.push({ x: 0, y: -.4, z: -6.5, r: 15, h: 0, c: [.9, 1.05, 1.2] }); } if (F.qdone && E) { const k = sc.dawn = smooth(0, 8, G.endT) * .85; sc.ambT = sc.ambT.map((v, i) => v + [.110, .115, .130][i] * k); sc.ambB = sc.ambB.map((v, i) => v + [.040, .036, .034][i] * k); sc.fog = sc.fog.map((v, i) => i < 3 ? v + [.085, .080, .082][i] * k : v); }
    /* whoever got off it, or stood on it until it was light */
    if (E) {
      const W_ = [[-5.0, -2.36, 3.02], [-4.2, -2.33, 3.28], [-3.25, -2.36, 3.08], [-6.0, -2.32, 2.92]], S_ = F.qdone ? W_ : F.walked ? [[-9.3, -.3, -1.45], [-8.5, .7, -1.62], [-10.0, .75, -1.7], [-8.9, -1.3, -1.4]] : [[-8.3, -2.34, 3.0], [-7.45, -2.36, 3.25], [-9.2, -2.33, 2.95], [-6.6, -2.32, 3.1]], L = G.npcs.find(n => n.id === 'lund'); let n = 0;
      for (const a of G.party) if (a.saved && !a.stayed) { const s = S_[n++ % 4]; Object.assign(a, { room: r, x: s[0], z: s[1], y: 0, yaw: s[2], st: 'free', sp: 0, stn: 0, by: null, eq: 'own', aim: 0, lean: 0, look: null }); }
      if (L && F.lundOn) Object.assign(L, F.qdone ? { room: r, x: -1.7, z: -2.36, y: 0, yaw: .15, st: 'slumped', sp: 0, stn: 0 } : { room: r, x: -10.4, z: -2.0, y: 0, yaw: 1.2, st: 'slumped', sp: 0, stn: 0 });
      if (!F.walked) sc.lights.push({ x: F.qdone ? -3 : -8, y: 2.4, z: -11, r: 60, h: 0, c: F.qdone ? [30, 27, 26].map(v => v * smooth(2, 9, G.endT)) : [9, 7, 5] });
    }
  }
};
