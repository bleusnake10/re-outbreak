/* ---------- act one: Blackwood House ---------- */
const CR_ = ['cstag', 'cmoth', 'cwolf', 'cheron'], CRW_ = ['stag', 'moth', 'wolf', 'heron'], TAGS_ = ['moss', 'orr', 'lisk', 'kane'], crN = F => CR_.filter(k => F['g_' + k]).length, tagN = F => TAGS_.filter(k => F['t_' + k]).length;
const WORDS_ = 'no one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), TENS_ = ',,twenty,thirty,forty,fifty,sixty,seventy,eighty,ninety'.split(','), num_ = n => n < 20 ? WORDS_[n] : n < 100 ? TENS_[n / 10 | 0] + (n % 10 ? '-' + WORDS_[n % 10] : '') : String(n), Num_ = n => { const s = num_(n); return s[0].toUpperCase() + s.slice(1); };
const who_ = id => G.party.find(a => a.id === id) || null, theo_ = () => { const t = who_('theo'); return t && alive(t) ? t : null; };
/* is there one of these anywhere that we could still lay hands on? */
const have_e = k => G.party.some(a => a.inv.some(i => i && i.k === k)) || (G.v.chest || []).some(i => i && i.k === k), apx_ = () => G.foes.find(f => f.ty === 'apex' && f.st !== 'dead');
/* straight into the bag, and if there is no room in it then on the floor at your feet */
/* into your bag. If that is full, whoever is with you takes it, and if nobody can, it is on the floor and you are told so after whatever else there is to say */
const gift_ = (p, k, n = 1) => {
  if (!Bag.room(p, k)) { const t = G.party.find(b => b !== p && b.ctl === 'ai' && able(b) && b.room === p.room && Bag.room(b, k)); if (t) { const it = drop(t.room, t.x, t.z, k, n); if (Bag.pick(t, it)) { after(1.0, 'sayP', t.i, 'Your bag is full. I’ll carry that.', 2.6); return true; } } }
  const it = drop(p.room, p.x + Math.sin(p.yaw) * .2, p.z + Math.cos(p.yaw) * .2, k, n); if (Bag.pick(p, it)) return true; const s = `Your bag is full. ${ITEMS[k].n}: on the floor in front of you.`; tell(p, s, 4); after(4.9, 'tellP', p.i, s, 4); return false;
};
/* somebody is to be somewhere else, now */
const bring_ = (a, room, x, z, yaw) => { if (a.st === 'gone' || a.st === 'out') return; if (a.stn) Post.leave(a); if (a.tr) Pass.end(a, 1); if (a.by) release(a.by); if (a.lean) Lean.drop(a); Object.assign(a, { room, x, z, yaw, y: Stage.ht(Stage.get(room), x, z), path: null, sp: 0 }); if (a.st !== 'down') Act.set(a, 'free'); if (a === G.me) Cam.room = ''; };
/* a step to one side, without having to be told */
const slide_ = (dt, V) => { const q = V.slide; if (!q) return; const a = G.party[q.i]; q.t -= dt; if (!a || q.t <= 0 || a.room !== q.room) { V.slide = null; return; } a.x = damp(a.x, q.x, 9, dt); a.z = damp(a.z, q.z, 9, dt); a.yaw = turnTo(a.yaw, q.yaw, 9 * dt); a.sp = .8; };
/* part of a floor that nobody can walk on for the time being. 1 when it has just been shut, -1 when it has just been opened again */
const barred_ = (room, on, f) => { const S = Stage.get(room); if (!!on === !!S.bar) return 0; if (on) { S.bar = []; for (let j = 0; j < S.nh; j++) for (let i = 0; i < S.nw; i++) { const c = j * S.nw + i; if (!S.g[c] && f(-S.W / 2 + (i + .5) * .25, -S.D / 2 + (j + .5) * .25)) { S.g[c] = 1; S.bar.push(c); } } } else { for (const c of S.bar) S.g[c] = 0; S.bar = null; } for (const o of [...G.party, ...G.foes, ...G.npcs]) if (o.room === room) o.path = null; return on ? 1 : -1; };
/* whoever is looking at it: the people who are playing or, when nobody is, all of us */
const us_ = () => { const H = humans(); return H.length ? H : G.party.filter(alive); }, here_ = r => us_().some(a => a.room === r), any_ = r => G.party.some(a => a.room === r && alive(a)) || G.party.some(a => a.tr && a.tr.to === r);

/* --- the glasshouse: four mirrors, each with eight places to stand in, and a bronze moth that wants the moon on it ---
   0 south, 2 east, 4 north, 6 west */
const MIRK_ = [4, 2, 0, 2], mdir_ = k => [Math.sin(k * PI / 4), Math.cos(k * PI / 4)], MIRY = 1.25;
function beamPath_(V) {
  const P = [[CMIR_[0][0] - 1.6, 5.6, CMIR_[0][1] + 1.9], [CMIR_[0][0], MIRY, CMIR_[0][1]]], seen = [0]; let i = 0, moth = 0;
  for (let n = 0; n < 5; n++) {
    const [x, z] = CMIR_[i], [dx, dz] = mdir_(V.mir[i]); let b = -1, bd = 99; CMIR_.forEach(([a, c], j) => { if (seen.includes(j)) return; const t = (a - x) * dx + (c - z) * dz, q = Math.abs((a - x) * dz - (c - z) * dx); if (t > .3 && q < .25 && t < bd) { bd = t; b = j; } });
    const w = Math.min(dx > .01 ? (5.42 - x) / dx : dx < -.01 ? (-5.42 - x) / dx : 99, dz > .01 ? (4.92 - z) / dz : dz < -.01 ? (-4.92 - z) / dz : 99); if (b >= 0 && bd < w) { P.push([CMIR_[b][0], MIRY, CMIR_[b][1]]); seen.push(b); i = b; continue; }
    const ex = x + dx * w, ez = z + dz * w; moth = seen.length === 4 && hyp(ex - MOTH_[0], ez - MOTH_[2]) < .4 ? 1 : 0; P.push([ex, moth ? 1.44 : MIRY, ez]); break;
  }
  return { P, n: seen.length, moth };
}

/* --- what there is to do next. One place that knows, so that it cannot say two things --- */
function estGoal() {
  const F = G.flags, n = crN(F); let s;
  if (F.landed) s = 'Get into the helicopter';
  else if (F.apexdead) s = 'Keep off the circle. Ruth is coming down';
  else if (F.roof) s = F.apexup ? 'It lay down in the storm in June. Get the loose cable off the mast and into its collar' : 'Keep clear of the lift, and watch the doors';
  else if (F.liftin) s = 'Into the lift';
  else if (F.alarm) s = F.called ? 'Stay alive until the lift comes' : 'Call the lift. It is at the far end, behind the big tank';
  else if (F.pass) s = 'Find the Director. The pass opens the last door in the animal house';
  else if (F.kopen) s = 'The man in pen three has a pass on his belt';
  else if (F.clear) s = 'The door to the animal house is open';
  else if (F.amp) s = 'Lot seven has to be spun until it is clear. The spinner is at the end of the benches';
  else if (F.discs) s = 'Find out what they were making down here, and whether anything stops it';
  else if (F.disc3) s = 'Turn the three discs until the light comes through';
  else if (F.mains) s = 'Lisk came down this way. So did whatever he took out of the lock';
  else if (F.power) s = 'At the board: give the steel door, the lamps and the lift their plugs';
  else if (F.crests) s = 'Down behind the stairs. Find the lights';
  else if (F.cdoor || n) s = n > 3 ? 'You have all four plates. The door is behind the stairs' : `The door behind the stairs wants four plates. You have ${n ? num_(n) : 'none'}`;
  else if (F.hall) s = 'Find Iris Kane. The doors off the hall are open on both sides';
  else if (F.moss) s = 'Run for the door';
  else s = 'Go up to the house. The Director is waiting on the steps';
  goal(s);
}
/* minutes in the house, so far */
const vTime_ = () => Math.max(1, Math.round((G.t - (G.v.inT || 0)) / 60));
const alrmT_ = () => [420, 330, 300, 270][DF().set] + (G.party.length < 2 ? 30 : 0), liftT_ = () => [38, 46, 54, 60][DF().set];
/* how they sat down to it. Two of the chairs are empty */
const SEAT_ = ['w_maid', 'w_cook', 'w_robe', 0, 'w_maid', 'w_robe', 'w_cook', 'w_inmate', 0, 'w_maid', 'w_butler', 'w_keeper'], CRANE_ = 10, PELL_ = 11;
/* where the last of it happens: the mast, the circle, and the glass that it comes up through */
const MAST_ = [4.4, -4.4], PAD_ = [-4.3, .6], SKYL_ = [2.6, 4.6], DEEP_ = [[5.2, -1.5, .40], [2.4, 1.3, .34], [-.8, -1.6, .27], [-3.9, 1.1, .19]];

SCN.estate = {
  n: 'The Isolated Estate', ord: 1, act: 'Act I', page: 1, nofev: 1, time: '22:40', place: 'Blackwood House', start: 'e_drive', exit: 'e_roof', d: 'Three days ago a scout team drove up to Blackwood House and stopped answering. You are the people who go and look.',
  cast: ['valerie', 'theo'], keep: ['theo'], cover: ['e_hall', 0, 3.0, 0], carry: { valerie: [['pistol', 12], ['bandage', 1]], theo: [['revolver', 6], ['bandage', 1]] },
  crowd: ['w_maid', 'w_robe', 'w_cook', 'w_inmate', 'w_robe'], at: [[.6, 10.5, PI], [-.6, 10.9, PI]], fev: [0, 0, 0, 0], dmg: [.7, .9, 1, 1.15], noBoss: ['e_gate', 'e_study', 'e_hot', 'e_kennel'], noSpawn: ['e_drive', 'e_study', 'e_gate', 'e_lab', 'e_kennel', 'e_tank', 'e_roof', 'e_hot'], noRoam: ['e_drive', 'e_roof', 'e_tank'],
  looks: ['vance', 'moss', 'kane', 'ruth', 'w_scoutA', 'w_scoutB', 'w_maid', 'w_cook', 'w_robe', 'w_inmate', 'w_butler', 'w_keeper', 'w_fitter', 'w_docA', 'w_docB', 'loper'], also: ['apex'],
  lost: 'You hear the rotors over the trees, going the wrong way, and then you do not hear them. After that the house goes off like a clock that has been wound for fifty years.',

  intro: [
    { r: 'e_drive', e: [.9, 1.55, 10.7], e2: [.7, 1.6, 9.5], t: [-.5, 4.4, -13], f: 52, d: 6.4, dl: 1.3, snd: 'thunder', fl: { flash: 1 }, none: 1, s: 'Blackwood House. In the mountains, forty miles from the nearest neighbour.\nPeople used to come here to get better.' },
    { r: 'e_drive', e: [-.9, 1.35, 6.9], e2: [-.5, 1.3, 6.5], t: [3.1, 1.0, 5.4], f: 46, d: 5.8, none: 1, s: 'Three days ago Iris Kane drove two people up this road,\nand called in from the gate. That was the last of it.' },
    { r: 'e_drive', e: [.1, 1.6, 8.5], e2: [.1, 1.6, 8.9], t: [0, 1.4, 10.9], f: 40, d: 5.4, party: 1, s: 'The Director came himself this time.\nHe had us sign for the cameras on our vests.' },
    { r: 'e_drive', e: [-2.3, 1.25, -4.9], e2: [-1.9, 1.3, -5.6], t: [.8, 1.75, -11.4], f: 40, d: 5.6, s: 'Ruth put us down on the road. She is on the other side\nof the valley, with the engine warm.' },
    { r: 'e_drive', e: [-4.9, .42, 1.9], e2: [-4.7, .42, 2.5], t: [.4, 1.25, 9.6], f: 40, roll: 3, d: 4.6, snd: 'growl', party: 1, s: 'There are no birds.' }
  ],
  scenes: {
    moss: [
      { r: 'e_drive', e: [-2.9, 1.42, 1.9], e2: [-3.15, 1.38, 2.0], t: [-6.1, .95, 2.75], f: 38, d: 3.4, dl: .4, cast: [['d_lurcher', 'chase', -7.0, .7, .12, 'lurcher', .55]], s: 'Moss had gone to look at the ditch.' },
      { r: 'e_drive', e: [-3.7, .55, 3.7], e2: [-3.9, .5, 3.5], t: [-5.3, .08, 2.6], f: 42, d: 4.2, dl: .8, none: 1, snd: 'snarl', fl: { mossgone: 1 }, s: 'He did not have time to say so.' }
    ],
    hall: [
      { r: 'e_hall', e: [2.2, 1.5, 2.0], e2: [1.8, 1.5, 2.5], t: [0, 1.25, 6.8], f: 44, d: 4.4, dl: .5, snd: 'slam', who: [['valerie', .34, 6.30, 0, 'hold'], ['theo', -.42, 6.28, 0, 'hold']], s: 'The doors were oak, and four inches thick.\nThey held.' },
      { r: 'e_hall', e: [3.3, 1.55, 5.7], e2: [3.5, 1.52, 5.4], t: [4.7, 1.42, 3.1], f: 36, d: 6, who: [['vance', 4.7, 3.05, -.72, 'free', { talkT: 9 }]], s: '“Kane’s team came in by this door on Wednesday. Find her.\nI shall be here, by the telephone.”' },
      { r: 'e_hall', e: [5.2, 1.35, 5.0], e2: [5.1, 1.3, 4.8], t: [4.55, .8, 3.8], f: 32, d: 5.6, snd: 'stamp', s: '“There is a time clock in this part of the house. Stamp these\nas you go. I want to know where you were, and when.”' }
    ],
    eight: [{ r: 'e_dine', e: [3.7, 1.95, -3.0], e2: [3.2, 1.85, -2.6], t: [-.9, .95, .1], f: 52, d: 5.2, dl: .9, seats: 1, none: 1, s: 'It struck eight.\nThey had been waiting for it.' }],
    light: () => { const C = G.foes.filter(f => f.room === 'e_hall' && f.st !== 'dead' && hyp(f.x, f.z - 1.6) < 2.7), as = st => C.map((f, i) => [f.look, st, f.x, f.z, f.yaw, 'walker', 0, 0, st === 'dead' ? { fall: [1, -1, 2][i % 3], t: 2 } : { hk: 1, hv: -.85 }]); return [
      { r: 'e_hall', e: [-4.3, .55, 5.3], e2: [-4.2, .55, 5.2], t: [0, 2.5, 1.6], f: 56, d: 1.12, dl: -2, seats: 1, snd: 'snap', fl: { chandcut: 1 }, cast: as('idle'), s: '' },
      { r: 'e_hall', e: [1.5, 4.5, -5.3], e2: [1.3, 4.4, -5.1], t: [0, .4, 1.7], f: 50, d: 2.6, dl: -2, seats: 1, snd: 'smash', fl: { chandcut: 1, chandown: 1 }, cast: as('dead'), s: '' }
    ]; },
    bite: [
      { r: 'e_lab', e: [-3.1, .62, .9], e2: [-3.2, .58, 1.1], t: [-4.7, .95, 3.9], f: 44, d: 3.6, dl: .5, none: 1, seats: 1, snd: 'smash', cast: [['loper', 'chase', -4.72, 3.75, PI - .25, 'loper', .5]], s: 'Something had been leaning on the other side of it.' },
      { r: 'e_lab', e: [-5.3, .85, 1.5], e2: [-5.2, .9, 1.35], t: [-3.7, 1.15, 2.1], f: 42, d: 3.6, dl: .4, none: 1, seats: 1, snd: 'hiss', who: [['theo', -3.35, 1.72, -.72, 'held', { by: { ty: 'lurcher' } }]], cast: [['loper', 'strike', -4.05, 2.5, 2.42, 'loper', 0, 0, { t: .17, slow: .022 }]], s: 'It went for the nearest throat in the room.\nTheo put his arm in the way.' },
      { r: 'e_lab', black: 1, d: 4.2, dl: .7, snd: 'bite', s: '“It’s all right,” said Theo.\n“It’s only my arm.”' }
    ],
    vance: (F, V) => { const n = vTime_(), t = theo_() && G.party.filter(alive).length > 1; return [
      { r: 'e_tank', e: [-3.3, 1.65, 4.0], e2: [-2.8, 1.6, 3.2], t: [0, 2.0, -2.4], f: 50, d: 6, dl: .8, none: 1, who: [['vance', .55, .45, PI]], s: 'He had his back to us. He was standing in front of it\nthe way that people stand in front of paintings.' },
      { r: 'e_tank', e: [-.55, 1.62, -.25], e2: [-.45, 1.62, -.10], t: [.62, 1.55, 1.2], f: 34, d: 7, dl: .5, none: 1, snd: 'tick', who: [['vance', .6, 1.1, -2.42, 'free', { talkT: 9 }]], s: `“${Num_(n)} ${n === 1 ? 'minute' : 'minutes'}, from the front door. I would have said ${n < 75 ? 'ninety' : 'sixty'}.\nYou have been very good${t ? ', both of you' : ''}. I do mean that.”` },
      { r: 'e_tank', e: [1.5, 1.4, .9], e2: [1.25, 1.55, .5], t: [0, 2.5, -2.4], f: 42, d: 6.4, dl: .5, none: 1, who: [['vance', .55, .2, PI - .1, 'free', { talkT: 9 }]], s: '“It has never met anybody who was any use. You see that\nit could not be told from a table. It had to be people like you.”' },
      { r: 'e_tank', e: [.15, 1.5, 2.6], e2: [.1, 1.5, 2.3], t: [.3, 1.75, -2.4], f: 40, d: 4.6, dl: 1.6, none: 1, snd: 'crack', who: [['vance', .5, .1, PI]], s: '“No. Not yet. You have not—”' },
      { r: 'e_tank', black: 1, d: 2.2, dl: -2, snd: 'glass', s: '' },
      { r: 'e_tank', e: [2.3, .34, 1.9], e2: [2.25, .30, 1.75], t: [1.7, .03, 1.1], f: 30, d: 5, dl: .8, none: 1, seats: 1, snd: 'crunch', fl: { tankgone: 1, watchdown: 1 }, s: 'It was still going when it stopped rolling.' }
    ]; },
    up: [{ r: 'e_roof', e: [-.9, 1.3, 1.7], e2: [-.7, 1.35, 1.9], t: [2.6, 1.7, 4.2], f: 46, d: 3.8, dl: .7, snd: 'smash', seats: 1, fl: { skyl: 1, flash: 1 }, cast: [['apex', 'idle', 2.6, 3.1, PI + .35, 'apex']], s: 'It had gone up through the house.\nIt had not used the doors.' }],
    mast: [{ r: 'e_roof', e: [-2.9, .9, -1.4], e2: [-3.1, .9, -1.1], t: [3.2, 3.0, -3.6], f: 58, d: 2.4, dl: -2, snd: 'thunder', fl: { bolt: 1 }, s: '' }]
  },

  notes: {
    orders: { t: 'Field order', at: ['e_hall', 4.0, 3.95], when: F => F.hall, b: 'FIELD ORDER, 14/8\n\n1. Enter by the front. Find Vanguard One (KANE, ORR, LISK).\n\n2. Every member will wear a camera, and will not cover it.\n\n3. Every member will stamp a card at each time clock, on the way in and on the way out.\n\n4. Anything met with in the house is to be dealt with by hand, or with the issued pistol. Heavier weapons are not to be requested.\n\n5. Members will not be told the purpose of 4.\n\nThe fifth has a line through it, but not much of one.' },
    rota: { t: 'Kitchen rota', at: ['e_dine', -3.9, -3.3], b: 'SUN. Mr Pell says that it is in the water. We have all been drinking the water.\n\nMON. Room nine bit the night nurse. Room nine is eighty-one.\n\nTUES. Cook, both maids and two of the guests have got the cough. Mr Crane says that nobody is to be put out of doors.\n\nWED. Mr Crane has thought of something. We shall all sit down together, properly, at eight, and each of us will tie the next. He learnt his knots in the Navy. He will do his own with his teeth.\n\nHe has taken a weight off the clock, because he would rather not hear it. It is on the Doctor’s desk, keeping his papers flat.\n\nBeef, potatoes, what is left of the beans.' },
    garden: { t: 'Gardener’s book', at: ['e_cons', 4.8, -1.9], b: 'The old Doctor had four looking-glasses put in here, so that the moon should go all the way round and wake his moth. It goes up the west side, across, down, and then to the wall. Turn them with both hands.\n\nSORREL closes things. BLOODROOT makes anything work harder. MONKSHOOD is poison, and since March it is the only one of them that I have seen do anybody any good.\n\nThe heron on the pond is not ours. It has stood there since June, and I do not think that it is well.\n\nThey cannot get that music machine to go. I have the wheel. It is on the bench with a pot on it, and it is staying there.' },
    orch: { t: 'Card on the music machine', at: ['e_smoke', .5, -2.5], b: 'PLEASE DO NOT ASK FOR IT.\n\nIt will play when it has all of its wheels. The gardener has one of them.\n\nWhen it plays, they come down to listen. All of them. They stand under the big light and look up.\n\nCRANE' },
    letter: { t: 'Letter to the Doctor', at: ['e_study', 1.8, -1.35], when: F => F.safe, b: 'AEGIS BIO-CORP, OAKHAVEN\n2 August 1999\n\nDear Doctor,\n\nYou write that the new lot has got into the house water, and ask us to tell the guests. We have thought about it. We should prefer to see how it goes on.\n\nYou will be joined on the 11th by three people from the county’s rescue unit, and on the 14th by some more. One of them is known to us, and will keep the times. They are fit, they are used to finding their own way, and they do not know. You could not ask for a better set.\n\nPlease leave the crests where they are, about the house. It will take them longer.' },
    bath: { t: 'Attendant’s log', at: ['e_bath', 8.9, 5.2], b: 'SUN. Two of the guests went in after supper and have not come up. I called. They looked at me.\n\nMON. Four of them now. They sit on the bottom with their mouths open. They do not seem to want anything.\n\nTUES. One of them has gone in with the heron plate off the wall, hugging it. It is down by the grating, if anybody misses it.\n\nTO EMPTY: the key is in the study. Turn it a little at a time. If you let it run over, the flap will slam, and they will all hear it.\n\nI have thought about what happens to them when there is no more water. I am not going to be the one who finds out.' },
    kane: { t: 'Kane’s pocket book', at: ['e_hot', -1.75, 3.7], when: F => F.kane, b: '22.05 In by the front. Dining room. All of them at the table, and all of them tied. I thought that it was the worst thing I should see.\n\n23.10 Orr was on the gallery. Then he wasn’t.\n\n23.50 Lisk has gone down behind the stairs. The door was standing open.\n\n01.30 Called the Director and told him that there are dogs. He asked how many seconds.\n\n02.00 I don’t think that he is counting them. I think he is counting us.\n\nIf it gets into you it takes about three days. I am writing down how it feels, because somebody ought to have it who isn’t him.' },
    army: { t: 'Card from 1943', at: ['e_cellar', -3.7, -.5], when: F => F.power, b: () => `WAR DEPARTMENT\nBLACKWOOD MAGAZINE. STANDING INSTRUCTIONS\n\n1. This cellar was dug by the Army and may be wanted back by the Army.\n\n2. There are charges in the lower walls. They are to be looked at once a year, and not touched.\n\n3. The switch is in the large hall, under glass.\n\n4. If it is used, or if the large hall is broken into, or out of, you will have ${num_(Math.floor(alrmT_() / 60))}${alrmT_() % 60 ? ' and a half' : ''} minutes. The lift to the roof takes one of them, when it is not busy.\n\n5. Nobody is to keep wine in here.` },
    lisk: { t: 'Lisk’s radio log', at: ['e_gate', -2.3, .42], b: 'THURS 04.10. Director says stay put.\n\n04.40. Asked him how he knew that there was a door.\n\n05.00. There is something in the animal house that isn’t an animal. It goes for the head. I have watched it do it on the monitor, three times. If you are hurt, do not let it get in front of you.\n\n06.15. Took one of the discs out of the lock, so that nobody can open it from this side. I have it inside my shirt. If you want it you will have to come and get it. I have done up my hands so as not to be difficult about it.' },
    lot7: { t: 'Bench notes', at: ['e_lab', -1.5, -3.3], b: 'LOT SIX: they got up.\n\nLOT SEVEN: they did not. One in nine. Nobody knows why it is one in nine.\n\nIt goes cloudy if it is left standing. SPIN IT, with water in the other tubes, so that it hangs level. Cloudy, it is poison. Clear, it gives one person a chance.\n\nThere is one left. Hauser has it. He says that he is keeping it for his wife.' },
    feed: { t: 'Feeding card', at: ['e_kennel', -1.7, -2.9], b: 'PENS 1 TO 4, dogs. Half a pound. Do not put your fingers through.\n\nTALL CAGE. We call them lurkers, because they do. Nothing for two days before a trial. It will go past four people who are standing up to get at the one who is bleeding. It takes the head first. I have asked for a transfer.\n\nThe new man has been shut in pen three since Wednesday. He has the pass for the big hall on his belt. He was told not to go in.' },
    apex: { t: 'Card on the big tank', at: ['e_tank', -4.4, -4.8], b: 'APEX-01\n\nHEIGHT 2.46. WEIGHT 211.\n\nPAIN: none found.\n\nFOLLOWS: yes. Through walls, if they are not good ones.\n\nSTOPS: for about a minute, when it has had enough. Then it gets up, and it is better than it was.\n\nWEAKNESS: It was on the roof with us on the 9th of June, in a storm. When the mast was struck it lay down for an hour and forty minutes. Keep it away from the mast. It has a steel collar.' },
    vbook: { t: 'The Director’s notebook', at: ['e_hall', 4.9, 3.95], when: F => F.chain, b: () => { const V = G.v, L = G.party.map(a => `${a.c.name.split(' ').pop().toUpperCase()}: ${a.sc.kills} put down. Touched ${a.sc.downs ? `${num_(a.sc.downs)} ${a.sc.downs === 1 ? 'time' : 'times'} too often` : a.hp < a.mhp * .6 ? 'more than once' : 'hardly at all'}. ${a.sc.found > 9 ? 'Looks in drawers' : 'Does not look in drawers'}.`); return `V1 (KANE, ORR, LISK). In 22.05 Wed.\nOrr: 65 minutes. Lisk: 9 hours. Kane: still going. Remarkable woman.\n\nV2. In 22.47 Sat.\nMOSS: 9 seconds.\n${L.join('\n')}\n${G.v.stamps ? `Cards stamped: ${G.v.stamps}. They do as they are told.` : 'No cards stamped. They do not do as they are told.'}\n${Num_(Math.round(((V.chT || G.t) - (V.inT || 0)) / 60))} minutes to the second plate.\n\nDo not send the helicopter until I have the second set.\n\nThe ink is still wet.`; } }
  },
  mine: {
    valerie: { at: ['e_hall', -5.05, -.7], l: 'Look at the rope on the little table', t: 'A rope with a knot in it', b: 'Eleven millimetres, blue fleck. It is one of ours.\n\nThere is a knot in the end of it that is called an alpine butterfly. Iris Kane teaches it to everybody in their first week, and everybody gets it wrong, and she makes them do it again with their eyes shut.\n\nThis one is right. But the loop has been pulled through from the wrong side, which is what happens when you have to tie it with one hand.\n\nShe has left half a box of shells in the coil. She always did pack for whoever came after.', give: ['rounds', 10] },
    theo: { at: ['e_study', .1, -.9], l: 'Look at the writing paper', t: 'Writing paper', b: 'BLACKWOOD HOUSE, with a small engraving of it, and a window in which nobody is standing.\n\nTheo writes to his sister every Sunday. He has done it since she was eight and he was away at school. There is not usually anything in it. What he ate. Somebody he carried down off a hill.\n\nTomorrow is Sunday. He folds two sheets of it into his shirt.\n\nUnder the blotter somebody has pressed a sprig of sorrel, to see if it would keep. It has.', give: ['sorrel', 1] }
  },
  ev: [['moss', 'Went back for Moss’s tag'], ['cstag', 'Let the clock strike'], ['cmoth', 'Sent the moon round to the moth'], ['cwolf', 'Made the machine play'], ['cheron', 'Let the bath out'], ['gun', 'Took the gun off Mr. Pell'], ['chand', 'Dropped the big light on them'], ['kane', 'Found Iris Kane'], ['round', 'Left her one round'], ['crests', 'Ran the vine to the top'], ['discs', 'Turned the three discs'], ['amp', 'Spun lot seven until it was clear'], ['cured', 'Gave Theo the only one'], ['tanks', 'Let it run into the glass'], ['cable', 'Put the mast on a lead'], ['apex', 'Stopped Apex-01'], ['tags', 'Brought back all four names'], ['mine', 'Found something only you would notice'], ['hold', 'Held a door against them'], ['hide', 'Hid with something in the room'], ['mix', 'Made something out of two things'], ['help', 'Lifted somebody off the floor'], ['notes', 'Read everything'], ['all', 'Everybody into the helicopter']],
  hides: { e_smoke: [[-.9, -2.7, 'behind the counter', 0]], e_bath: [[-9.0, 6.6, 'behind the crates', 0], [9.4, 6.2, 'behind the trolley', PI]], e_lab: [[4.72, -3.24, 'in among the suits', 0]], e_kennel: [[3.95, 1.25, 'at the back of the cage', -PI / 2]] },
  locks: {
    front: { msg: () => G.flags.chain ? 'A chain, and a padlock. They are both new, and they are both on the inside.' : 'You can hear them on the other side of it, going round and round. Nobody is opening that.' },
    smoke: { key: 'smokekey', msg: 'Locked. There is a small pipe stamped on the plate. Somebody has left earth on the handle.' },
    baths: { key: 'bathkey', msg: 'BATHS. Ask Mr. Crane for the key. He will have it on him.' },
    crests: { msg: () => { const F = G.flags; if (!F.cdoor) { F.cdoor = 1; after(.1, 'goal_'); } return 'No handle, and no keyhole. Four round beds, one above another, and a bronze vine that comes up out of the floor and stops at the first of them.'; } },
    mains: { msg: () => G.flags.power ? 'Steel, and as thick as your hand. It wants power, and it has none of its own.' : 'Steel, and as thick as your hand. There is a motor on it, and the motor is dead.' },
    discs: { msg: 'There is no handle. Beside it is a brass plate with three spindles, and a lamp behind it.' },
    kennel: { msg: 'Something is leaning on the other side of it. It is breathing.' },
    tankdoor: { key: 'labpass', msg: 'A slot for a card, and a red lamp. LEVEL FOUR.' },
    lift: { msg: () => G.flags.called ? 'You can hear it. It is taking its time.' : 'The cage is not here. There is a button.' }
  },

  posts: {
    e_clock: benchPost('e_clock', { room: 'e_dine', x: 3.98, z: -2.82, yaw: PI, name: 'The long clock', pose: 'use', r: 1.1, brave: 1.4, snd: 'chain', ok: F => F.wgt && !F.clocked, label: 'Hang the weights' }),
    e_drain: benchPost('e_drain', { room: 'e_bath', x: 9.60, z: .6, yaw: -PI / 2, name: 'The drain', pose: 'use', r: 1.15, brave: 1.5, snd: 'dry', ok: F => F.keyed && !F.drained, label: 'Turn the drain key' }),
    e_vine: benchPost('e_vine', { room: 'e_hall', x: 6.2, z: -6.12, yaw: PI, name: 'The door behind the stairs', pose: 'use', r: 1.1, brave: 1.4, snd: 'clank', ok: (F, V) => !F.crests && CR_.some(k => F['in_' + k]), label: 'Turn the plates' }),
    e_orch: benchPost('e_orch', { room: 'e_smoke', x: 1.4, z: -2.18, yaw: PI, name: 'The music machine', pose: 'use', r: 1.1, brave: 1.4, snd: 'clank', ok: F => F.owh && !F.played, label: 'Put the wheels on' }),
    e_safe: benchPost('e_safe', { room: 'e_study', x: 1.50, z: -1.60, yaw: PI / 2, name: 'The safe', pose: 'use', r: 1.15, brave: 1.4, snd: 'dry', ok: F => !F.safe, label: 'Try the safe' }),
    e_board: benchPost('e_board', { room: 'e_cellar', x: -1.6, z: -2.98, yaw: PI, name: 'The board', pose: 'use', r: 1.35, brave: 1.4, snd: 'switch', ok: F => F.power && !F.mains, label: 'Work at the board' }),
    e_discs: benchPost('e_discs', { room: 'e_gate', x: 1.5, z: -2.72, yaw: PI, name: 'The brass plate', pose: 'turn', r: .95, brave: 1.3, snd: 'clank', ok: F => F.disc3 && !F.discs, label: 'Turn the brass discs' }),
    e_spin: benchPost('e_spin', { room: 'e_lab', x: -4.52, z: .1, yaw: -PI / 2, name: 'The spinner', pose: 'turn', r: .95, brave: 1.3, snd: 'clank', ok: (F, V) => !F.clear && F.amp && (!!V.spin || G.party.some(a => able(a) && a.room === 'e_lab' && Bag.find(a, 'amp') >= 0)), label: 'Load the spinner' }),
    /* by the telephone, with a pencil */
    vance: { room: 'e_hall', free: 1, panel: 'ask', pose: 'talk', snd: 0,
      view(F, V, p) {
        const o = []; if (!F.va_what) o.push(['what', '“What is this place?”']); if (!F.va_kane) o.push(['kane', '“When did you last hear from Kane?”']); if (!F.va_moss) o.push(['moss', '“Moss is dead.”']); if (!F.va_ruth) o.push(['ruth', '“Get Ruth in. Now.”']); if (!F.va_dine && F.seen_e_dine) o.push(['dine', '“They are tied to their chairs in there.”']); if (!F.va_orr && F.orrdead) o.push(['orr', '“Orr is dead. I had to do it.”']);
        o.push(['leave', 'Leave him to his papers']); return { t: 'Director Vance', b: V.vaSay || '“You are still here,” he says. He does not say it unkindly. He looks at his watch.', o };
      },
      hand(p, k) {
        const F = G.flags, V = G.v, n = npc('vance'); if (!n) return Post.leave(p); const s = t => { V.vaSay = t; const q = t.match(/“[^”]*”/g); say(n, (q ? q.join(' ') : t).replace(/[“”]/g, ''), 3.4); }; if (k === 'leave') return Post.leave(p); F['va_' + k] = 1;
        if (k === 'what') return s('“A rest home. It belongs to a firm that makes medicines. They would like to know why it has stopped answering the telephone.”');
        if (k === 'kane') return s('“Wednesday, ten at night. She said that they were all sitting down to dinner.” He turns back a page. “At six minutes past ten.”');
        if (k === 'moss') return s('“Yes. I saw. Nine seconds.” He has already written it down.');
        if (k === 'ruth') return s('“Not in this wind, and not with those out there. When you have found Kane.”');
        if (k === 'dine') return s('“How many?” You tell him. He counts them up in the margin, in fives. “And had they been fed?”');
        if (k === 'orr') return s('“How long did it take you?” he says, and then he seems to hear himself. “I am sorry. He was a good boy. How long?”');
      } },
    /* three days in, and still taking notes */
    kane: { room: 'e_hot', free: 1, panel: 'ask', pose: 'talk', snd: 0,
      view(F, V, p) {
        const o = []; if (!F.ka_what) o.push(['what', '“What happened to you?”']); if (!F.ka_dir) o.push(['dir', '“The Director is upstairs.”']); if (F.ka_what && !F.ka_come) o.push(['come', '“Come with us.”']); if (F.ka_dir && !F.ka_door && !F.crests) o.push(['door', '“How do we get down there?”']); if (F.ka_come && !F.ka_round) { const h = Bag.find(p, 'rounds'); o.push(['round', 'Leave her one round', h < 0, h < 0 ? 'you have none loose' : '']); }
        o.push(['leave', 'Leave her be']); return { t: 'Iris Kane', b: V.kaSay || '“That’s your walk. Don’t come any closer than that.” She has her back against the warm stone, and a pencil in her hand.', o };
      },
      hand(p, k) {
        const F = G.flags, V = G.v, n = npc('kane'); if (!n) return Post.leave(p); const s = t => { V.kaSay = t; const q = t.match(/“[^”]*”/g); say(n, (q ? q.join(' ') : t).replace(/[“”]/g, ''), 3.6); }; if (k === 'leave') return Post.leave(p); F['ka_' + k] = 1;
        if (k === 'what') { s('“Orr, and then Lisk, I think. Me on Thursday. It takes about three days. I have been writing it down.” She pushes something along the floor with her foot. “Take the long magazine. I’m not going to be that busy.”'); if (!F.longm) { F.longm = 1; drop('e_hot', -.35, 2.85, 'longmag', 1, { id: 'eh_mag' }); } return; }
        if (k === 'dir') { s('“He would be. He sent us. He counted us. He has a watch for it.” She undoes the camera from her vest. It takes her a while. “He is on it, from beginning to end, asking how many seconds. Take it to somebody who isn’t him.”'); if (!F.vt) { F.vt = 1; gift_(p, 'vtape'); mark('kane'); } return; }
        if (k === 'come') { s('“No. I can hear your heart from here. I don’t like how much I like it.” She holds something out at arm’s length, and looks the other way while you take it. “That’s my tag. Put it with the others.”'); if (!F.t_kane) { F.t_kane = 1; sfx('pick', p, .8); tags_(p); } return; }
        if (k === 'door') return s('“Behind the stairs. It was standing open on Wednesday, and Lisk went down. Then somebody came along after us and put the plates away again. I heard him do it. He was humming.”');
        if (k === 'round') { const i = Bag.find(p, 'rounds'); if (i < 0) return void delete F.ka_round; if (--p.inv[i].n <= 0) p.inv[i] = null; V.kaT = G.t; mark('round'); sfx('pick', p, .6); return s('She weighs it in her hand. “You were always well brought up,” she says. “Shut the door, will you? And then go and be somewhere else for a minute.”'); }
      } }
  },
  waits: (F, V) => !!F.landed && G.party.some(a => a.ctl === 'ai' && able(a) && a.room === 'e_roof'),
  map: { e_drive: [0, 7.8, 8, 5.6], e_hall: [0, 0, 8, 7], e_dine: [-6.9, 2.2, 6.0, 4.0], e_cons: [-13.1, 1.6, 5.4, 5.0], e_study: [9.0, 2.9, 3.2, 2.9], e_smoke: [-.6, -4.3, 6.4, 3.5], e_bath: [-11.2, -7.0, 9.6, 6.8], e_hot: [-16.4, -5.6, 4.4, 4.0], e_cellar: [9.0, -3.2, 4.4, 3.9], e_gate: [9.0, -7.9, 4.2, 3.6], e_lab: [14.4, -7.9, 6.0, 3.9], e_kennel: [14.9, -3.0, 4.6, 3.6], e_tank: [20.9, -4.2, 6.0, 5.4], e_roof: [14.9, 2.2, 8.0, 5.4] },
  ways: [['e_drive', 'e_hall'], ['e_hall', 'e_dine'], ['e_dine', 'e_cons'], ['e_hall', 'e_study'], ['e_hall', 'e_smoke'], ['e_hall', 'e_bath'], ['e_bath', 'e_hot'], ['e_hall', 'e_cellar'], ['e_cellar', 'e_gate'], ['e_gate', 'e_lab'], ['e_lab', 'e_kennel'], ['e_kennel', 'e_tank'], ['e_tank', 'e_roof']],
  mix: set => set ? ['walker', 'walker', 'walker', 'walker', 'lurcher', ...(G.flags.kopen && set > 1 ? ['loper'] : [])] : ['walker', 'walker', 'walker', 'walker', 'walker', 'lurcher'],
  calm: () => !G.flags.hall || !!G.flags.alarm || !!G.flags.siege_,
  blocks: (r, F) => r === 'e_roof' && G.v.landT !== undefined && G.t - G.v.landT > 5.2 ? [HBOX_] : r === 'e_bath' && G.v.fill > .42 ? [[-6.0, -POOL.z, POOL.x1, POOL.z]] : r === 'e_hall' && F.chandown ? [[-.95, .75, .95, 2.45]] : null,

  /* what lies where, and who is standing over it */
  setup(D, rg) {
    for (let i = 0; i < 3; i++) rg(); const V = G.v, F = G.flags, alt = a => D.set < 1 ? a[0] : a[Math.floor(rg() * a.length)], am = n => Math.max(1, Math.round(n * D.loot)), W = (ty, r, x, z, o = {}) => newFoe(ty, r, x, z, { y: Stage.ht(Stage.get(r), x, z), ...o }), m = mob(), two = G.party.length > 1;
    Object.assign(V, { exit: 'e_roof', fill: 1, sump: 0, sk: 0, flap: 0, wokeN: 0, tk: [0, 0, 0, 0, 0, 0], inT: 0, quiet: 0 }); unlock('e_front');
    /* the mirrors: two, three or all four of them have been left looking the wrong way, and never so far round that it takes all night. The first one always is */
    const bad = new Set([0, ...shuf_([1, 2, 3], rg).slice(0, [1, 2, 3, 3][D.set])]); V.mir = MIRK_.map((k, i) => bad.has(i) ? (k + 8 - 1 - Math.floor(rg() * [2, 3, 4, 5][D.set])) % 8 : k);
    newNpc('vance', 'e_drive', .9, -11.3, .2, 'free', { pace: 1.5 }); newNpc('moss', 'e_drive', -5.4, 3.2, -PI / 2, 'free'); newNpc('kane', 'e_hot', -.95, 3.45, PI, 'slumped', { rest: 'slumped' });
    /* dinner */
    DINE_.forEach(([x, z, y], i) => { if (SEAT_[i]) W('walker', 'e_dine', x, z, { look: SEAT_[i], st: 'seat', sleep: 1, tied: 1, yaw: y, seat: i, strain: .12 }); });
    /* the house */
    const gd = W('walker', 'e_cons', -3.2, .3, { st: 'slump', yaw: 1.9, look: 'w_fitter', sleep: 1, pace: .7, gard: 1 }); gd.hp = gd.mhp *= 1.1; W('walker', 'e_smoke', -2.4, 1.6, { yaw: PI, look: 'w_robe', pace: .6 }); if (two || m) W('walker', 'e_smoke', 3.4, 1.7, { yaw: -2.4, look: 'w_inmate', pace: .62 });
    W('walker', 'e_bath', -9.3, -4.6, { yaw: 1.2, look: 'w_robe', pace: .62 }); W('walker', 'e_bath', 2.4, -4.9, { yaw: PI, look: 'w_maid', pace: .7 }); if (m) W('walker', 'e_bath', 5.4, 5.1, { yaw: 2.6, look: 'w_robe', pace: .7 });
    DEEP_.slice(0, [2, 3, 4, 4][D.set]).forEach(([x, z, q], i) => W('walker', 'e_bath', x, z, { look: 'w_robe', st: 'slump', sleep: 1, yaw: -1.5 + i * .7, deep: q, pace: .66 }));
    W('walker', 'e_hot', 2.6, -2.3, { st: 'slump', yaw: -2.2, look: 'w_robe', sleep: 1, pace: .6 });
    /* under it */
    W('walker', 'e_cellar', 1.9, .9, { st: 'slump', yaw: -1.9, look: 'w_fitter', sleep: 1, pace: .72 }); W('walker', 'e_cellar', -2.5, -2.6, { st: 'slump', yaw: .9, look: 'w_cook', sleep: 1, pace: .66 }); if (two || m) W('lurcher', 'e_cellar', 3.3, -.6, { st: 'slump', sleep: 1, yaw: -2 }); if (m > 1) W('walker', 'e_cellar', .4, 2.9, { st: 'slump', yaw: 3, sleep: 1, pace: .8 });
    W('walker', 'e_kennel', -.7, 2.5, { look: 'w_docB', st: 'idle', sleep: 1, yaw: PI, pen: 1 }); W('lurcher', 'e_kennel', 3.9, .4, { st: 'slump', sleep: 1, yaw: -1.3 }); if (two || m) W('lurcher', 'e_kennel', 3.8, 1.35, { st: 'slump', sleep: 1, yaw: -1.9 });
    W('apex', 'e_tank', 0, -2.4, { st: 'away', y: .51, yaw: 0, keep: 1, back: .6, downT: 34 });
    if (D.set > 1 && G.party.length > 1) for (const R_ of ['e_bath', 'e_smoke', 'e_cellar'].slice(0, D.set)) { const [x, z] = spot(R_, 2.6); W('walker', R_, x, z, { yaw: rg() * TAU, pace: .6 + rg() * .3 }); }

    /* what there is to carry */
    put('e_hall', 6.25, -2.4, 'bandage', 1, 1.07); put('e_hall', -7.45, 4.75, 'rounds', am(8), .47); put('e_dine', -4.6, -3.6, 'boning', 1, 1.02); put('e_dine', -3.55, -3.62, 'alcohol', 1, 1.02); put('e_dine', -3.9, .46, 'bottle', 1, .76); put('e_dine', 2.55, -.5, 'bottle', 1, .76);
    put('e_study', -.95, -1.15, 'clockwt', 1, .752); put('e_study', -.35, -1.1, 'rounds', am(8), .76); put('e_study', -1.6, 1.8, 'powder', 1); put('e_study', .5, 2.0, 'card', [2, 2, 1, 1][D.set], .77);
    for (const [x, z, k] of [[-3.6, -4.15, 'sorrel'], [2.9, -4.15, 'bloodroot'], [-2.7, 4.15, 'monkshood'], [3.2, 4.15, 'sorrel'], [-4.75, -1.2, 'sorrel']].slice(0, [5, 5, 4, 3][D.set])) put('e_cons', x, z, k, 1, .56); put('e_cons', ...alt([[4.95, -2.9], [-1.4, 3.7], [.9, -3.7]]), 'rounds', am(6)); 
    put('e_smoke', -1.4, -2.8, 'rounds', am(8), 1.06); put('e_smoke', -3.6, -2.75, 'shells', am(2), 1.06); put('e_smoke', 4.9, -2.1, 'alcohol', 1, .77); put('e_smoke', -5.6, 2.6, 'powder', 1); if (D.set < 2) put('e_smoke', 3.3, -.4, 'bandage', 1, .77);
    put('e_bath', .6, 6.45, 'rounds', am(10), .75); put('e_bath', 8.5, 5.7, 'bandage', 1, .86); put('e_bath', -10.2, 5.6, 'powder', 1); put('e_bath', -7.8, -3.9, 'pipe', 1); put('e_bath', 5.3, 4.2, 'lime', 1); put('e_hot', 1.4, -3.95, 'rounds', am(6), .46); put('e_hot', -3.4, -3, 'bloodroot', 1);
    put('e_cellar', -.6, 3.0, 'shells', am(3), .52); put('e_cellar', -3.8, -1.2, 'rounds', am(8), .88); put('e_cellar', .3, 2.6, 'powderr', 1); put('e_cellar', 2.4, 2.9, 'crowbar', 1); put('e_gate', -2.9, .42, 'rounds', am(12), 1.06); put('e_gate', 3.3, -1.4, 'bandage', 1, .56); put('e_gate', -3.3, 2.75, 'card', [2, 1, 1, 1][D.set]); put('e_gate', -2.3, .36, 'powder', 1, 1.06);
    put('e_lab', .6, -3.45, 'rounds', am(8), .93); put('e_lab', 4.6, -.45, 'clean', 1, .86); put('e_lab', -.3, -.8, 'powderr', 1, .93); put('e_lab', 5.4, 3.2, 'powder', 1); put('e_kennel', -2.6, -2.98, 'shells', am(3), .89); put('e_kennel', -3.9, -1, 'rounds', am(6)); put('e_tank', 2.5, 4.9, 'rounds', am(12), .86); put('e_tank', -2.2, -5.3, 'heavy', am(3), 1.02); put('e_tank', -5.9, 5.2, 'bandage', 1); put('e_roof', 7.2, 2.0, 'rounds', am(8)); if (D.set < 2) put('e_roof', 7.0, 4.6, 'bandage', 1);
    estGoal(); after(5, 'voice', 'Vance', G.party.length > 2 ? 'Up here, please. All of you.' : two ? 'Up here, please. Both of you.' : 'Up here, please.', 3.5);
  },

  talk(p, n) {
    const F = G.flags, V = G.v; p.yaw = Math.atan2(n.x - p.x, n.z - p.z);
    if (n.id === 'moss') { F.mossTalk = F.mossTalk || G.t; n.yaw = Math.atan2(p.x - n.x, p.z - n.z); return say(n, 'Something has been along here on four feet, and on two. It is the same something.', 5); }
    if (n.id === 'vance') { if (n.room !== 'e_hall') return say(n, 'Inside first. We can talk where it is dry.', 3.5); return Post.take(p, 'vance'); }
    if (n.id === 'kane') { if (!F.kane) { F.kane = 1; mark('kane'); } return Post.take(p, 'kane'); }
  },

  step(dt, F, V) {
    const L = us_(), set = DF().set; slide_(dt, V); barred_('e_hall', F.chandown, (x, z) => hyp(x, z - 1.6) < 1.02);
    /* --- the drive --- */
    if (!F.moss && (L.some(a => a.room === 'e_drive' && a.z < 4.6) || G.t > 48 || F.mossTalk && G.t - F.mossTalk > 5.5)) Late.mossEnd();
    for (const f of G.foes) if (f.drops) { f.vy = (f.vy || 0) + 9.8 * dt; f.y -= f.vy * dt; const g = Stage.ht(Stage.get(f.room), f.x, f.z); if (f.y <= g) { f.y = g; f.drops = 0; f.t = 0; sfx('fall', f, 1.7); sfx('crack', f, 1.4); Fx.go('quake', f.room, .9); Fx.go('splash', f.room, f.x, f.y + .15, f.z, [.24, .02, .012], 22); Fx.go('mark', f.room, f.x, f.z, .6); } }
    /* --- dinner: the closer you are, the more they would like to get up --- */
    for (const f of G.foes) if (f.tied && f.st !== 'dead') { let d = 9; for (const a of G.party) if (a.room === f.room && alive(a)) d = Math.min(d, dist2(a, f)); const near = clamp(1.25 - d * .42, 0, 1), ring = V.clkT !== undefined ? clamp(1 - (G.t - V.clkT - 11) / 20, 0, 1) * .9 : 0, h = f.hot > G.t ? 1 : 0; f.strain = Math.max(.10, near * .75, ring, h); if (near > .5 && rnd() < dt * .12) sfx('creak', f, .8); if (d < 1.9) { const a = G.party.reduce((b, q) => q.room === f.room && alive(q) && (!b || dist2(q, f) < dist2(b, f)) ? q : b, null); f.hk = damp(f.hk || 0, 1, 1.6, dt); f.hu = damp(f.hu || 0, clamp(angDiff(f.yaw, Math.atan2(a.x - f.x, a.z - f.z)), -1.1, 1.1), 1.8, dt); f.hv = -.18; } else f.hk = damp(f.hk || 0, 0, .7, dt); }
    /* --- the glasshouse --- */
    if (!F.mothopen && V.mir) { const B = beamPath_(V), g = G.foes.find(f => f.gard); if (g && g.st === 'slump' && V.mir[0] === MIRK_[0]) { g.wake = 1; g.hunt = 1; if (here_('e_cons')) tellAll('The light goes over him, and he gets up.', 3); } if (B.moth) { F.mothopen = 1; V.mothT = G.t; sfx('cue', { room: 'e_cons', x: 5, z: 2.8 }, 1); sfx('clank', { room: 'e_cons', x: 5, z: 2.8 }, .8); for (const a of L) if (a.room === 'e_cons') tell(a, 'It opens its wings. They have been shut for fifty years, and they do it without a sound.', 5); if (set) after(5.5, 'glassdogs'); } }
    /* --- the music --- */
    if (F.played && V.orT > 0) { V.orT -= dt; V.orN = (V.orN || 0) - dt; if (V.orN <= 0) { V.orN = 8.9; sfx('orch', { room: 'e_smoke', x: 1.4, z: -2.9 }, 1.1); } }
    if (F.played && !F.crowd && V.orT > 0 && !any_('e_hall')) { F.crowd = 1; const k = [3, 4, 5, 6][set] + Math.max(0, mob()) - (G.party.length < 2 ? 1 : 0); for (let i = 0; i < k; i++) { const a = i * 2.4 + .6, r = .7 + .75 * Math.sqrt(i / k) * 1.6; newFoe('walker', 'e_hall', Math.sin(a) * r, 1.6 + Math.cos(a) * r, { yaw: a + PI, sleep: 1, st: 'idle', crowd: 1, pace: rr(.6, .85), look: ['w_robe', 'w_inmate', 'w_maid', 'w_robe', 'w_cook', 'w_inmate', 'w_robe', 'w_maid', 'w_inmate'][i % 9] }); } }
    for (const f of G.foes) if (f.crowd && f.st !== 'dead') { if (f.sleep && f.st === 'idle') { f.hk = damp(f.hk || 0, 1, 1, dt); f.hv = -.85; f.hu = .1 * Math.sin(G.t * .5 + f.id); const near = L.find(a => a.room === 'e_hall' && able(a) && a.y < 2.2 && dist2(a, f) < 4.6); if (near || f.wake) { f.crowd = 0; for (const o of G.foes) if (o.crowd) { o.crowd = 0; o.sleep = 0; o.alert = rr(.1, 1.1); o.hk = 0; } f.sleep = 0; f.wake = 1; f.hk = 0; } } else f.crowd = 0; }
    /* --- the big light --- */
    if (F.chandcut && !F.chandown && G.t - V.chandT > 1.02) Late.chandHit();
    /* --- the bath --- */
    { const S_ = Stage.get('e_bath'), lay = Bench.lay('e_drain'); if (F.keyed && !F.drained) { V.sump = Math.max(0, (V.sump || 0) + lay.a * (sumpIn(V) - .375) * dt); if (V.flap > 0) { if (V.sump < .5) { V.flap = 0; sfx('latch', { room: 'e_bath', x: 9.5, z: .6 }, 1); } } else if (V.sump > OVER) { V.flap = 1; V.sk = 0; const at = { room: 'e_bath', x: 9.2, z: .6 }; sfx('slam', at, 1.8); Fx.go('quake', 'e_bath', .7); for (const f of G.foes) if (f.room === 'e_bath' && !f.deep && f.st !== 'dead') { f.hunt = 1; f.sleep = 0; if (f.st === 'idle') f.wake = 1; } } else if (V.sk > 0) V.fill = Math.max(0, V.fill - dt / lay.t * (sumpOk(V) ? 1 : V.sump > .15 ? .25 : 0)); if (V.fill <= .05) { V.fill = 0; Late.dry(); } }
      for (const f of G.foes) if (f.deep) { f.y = Stage.ht(S_, f.x, f.z); if (V.fill > f.deep) { f.wake = f.alert = 0; f.sleep = 1; if (f.st !== 'slump') { f.st = 'slump'; f.t = 0; } } else { f.deep = 0; f.hunt = 1; wakeFoe(f); sfx('splash', f, 1.4); Fx.go('splash', 'e_bath', f.x, Math.max(f.y + .1, poolLevel(V)), f.z, [.35, .42, .38], 20); if (!V.rose) { V.rose = 1; for (const a of L) if (a.room === 'e_bath') tell(a, 'One of them gets up off the bottom, and turns round to see who has let the water out.', 4.5); } } }
      if (barred_('e_bath', V.fill > .42, (x, z) => x > -6.0 && x < POOL.x1 && Math.abs(z) < POOL.z) > 0) for (const o of [...G.party, ...G.foes]) if (o.room === 'e_bath' && !o.deep && o.x > -6.0 && o.x < POOL.x1 && Math.abs(o.z) < POOL.z) { o.z = o.z < 0 ? -3.9 : 3.9; o.path = null; } }
    /* --- she said to be somewhere else --- */
    if (V.kaT && G.t - V.kaT > 22 && !any_('e_hot')) { V.kaT = 0; F.kanegone = 1; const n = npc('kane'); if (n) { n.talk = 0; n.hush = 1; } sfx('shot', { room: 'e_hot', x: -.9, z: 3.4 }, 1); for (const a of L) after(.9, 'tellP', a.i, 'One shot, two doors away. Then only the drip.', 4); }
    else if (F.kane && !F.kanegone && !V.kaT && F.power && !any_('e_hot')) { const n = npc('kane'); if (n) { F.kanegone = 2; npcTurns(n); } }
    /* --- he has been gone for some time --- */
    if (F.hall && !F.chain && crN(F) >= 2 && !any_('e_hall')) { F.chain = 1; V.chT = G.t; const n = npc('vance'); if (n) { n.st = 'gone'; n.room = 'e_hall'; } if (set) for (let i = 0; i < 1 + (mob() > 1); i++) newFoe('walker', 'e_hall', -6.9 + i * .4, .9 - i * 2.2, { look: 'w_robe', yaw: PI / 2, pace: .6 }); }
    /* --- the animal house --- */
    for (const f of G.foes) if (f.pen && f.st !== 'dead') { f.sleep = 1; f.wake = f.alert = 0; f.st = 'idle'; const a = L.find(a => a.room === f.room && dist2(a, f) < 4); if (a) { f.yaw = turnTo(f.yaw, Math.atan2(a.x - f.x, a.z - f.z), 1.4 * dt); f.hk = damp(f.hk || 0, 1, 2, dt); f.hu = 0; f.hv = -.1; } f.x = damp(f.x, -.7, 2, dt); f.z = damp(f.z, a && dist2(a, f) < 2 ? 2.26 : 2.55, 2, dt); }
    if (F.discs && !F.lurked && F.seen_e_lab && V.labT && G.t - V.labT > [150, 110, 90, 75][set] && here_('e_lab')) Late.lurk();
    for (const a of G.party) if (a.room === 'e_lab' && able(a) && a.sp > .5 && hyp(a.x - 2.9, a.z - .95) < 1.1) { a.gls = (a.gls || 0) - dt; if (a.gls <= 0) { a.gls = a.sp > 2 ? .30 : .55; sfx('crunch', a, a.sp > 2 ? 1 : .6); if (a.ctl !== 'ai') noiseAt(a, a.sp > 2 ? 8 : 4.5); } }
    /* --- from here on there is a clock --- */
    if (F.alarm && V.clock) { V.bell = (V.bell === undefined ? 0 : V.bell) - dt; if (G.t - V.alT < 10 && V.bell <= 0) { V.bell = 1.05; sfx('alarm', null, 1 - .07 * (G.t - V.alT)); } }
    if (F.called && !F.liftin) { V.liftT -= dt; V.liN = (V.liN || 0) - dt; if (V.liN <= 0) { V.liN = 2.6; sfx('chain', { room: 'e_tank', x: 4.6, z: -5.6 }, .7); } if (V.liftT <= 0) Late.liftIn(); }
    if (F.roof) roofStep_(dt, F, V, L);
  },

  on(ev, a, b, c) {
    const F = G.flags, V = G.v, hum = a && a.person && (a.ctl !== 'ai' || !humans().length);
    if (ev === 'enter') {
      if (a.room === 'e_hall' && !F.hall) return hum ? Late.arrive() : 0;
      if (a.room === 'e_hall' && b === 'e_dine' && F.hall && !F.orr && hum) { F.orr = 1; after(.55, 'orrFall'); }
      if (a.room === 'e_hall' && b === 'e_smoke' && hum && F.crowd && !F.chandcut && !F.chandAsk && G.foes.some(f => f.crowd && f.st !== 'dead')) { F.chandAsk = 1; V.chI = a.i; after(.45, 'chandAsk'); }
      if (a.room === 'e_lab' && hum && !V.labT) V.labT = G.t;
      if (a.room === 'e_tank' && hum && !F.vance) { F.vance = 1; after(.05, 'vanceScene'); }
      if (a.room === 'e_roof' && !F.roof) { F.roof = 1; V.roofT = G.t; }
      if (!hum || F['in1_' + a.room]) return estGoal(); F['in1_' + a.room] = 1;
      const s = { e_dine: 'They are all sitting down. They have been tied to their chairs, and the knots are very good.', e_cons: 'Glass, and the moon through it. Somebody has put mirrors on stands.', e_study: 'It is warm in here, and nobody has bled on anything. There is a trunk, and a clock for the cards.', e_smoke: 'Pipe smoke, from a long time ago. Something the size of a wardrobe, with pipes on it, takes up most of one wall.', e_bath: 'The water is right up to the edge. There are people on the bottom of it.', e_hot: 'The heat comes up out of the floor. Somebody in here is breathing carefully.', e_cellar: 'The vine was the last pretty thing. This is concrete, and it is dark.', e_gate: 'Somebody has made himself at home in here, and then stopped.', e_lab: 'White tiles. Every light is on. It has been tidied, by somebody who did not finish.', e_kennel: 'It smells of straw, and under the straw of something else.' }[a.room]; if (s) tell(a, s, 5); estGoal();
    }
    if (ev === 'pick') {
      const k = b && b.k; if (CR_.includes(k) && !F['g_' + k]) { F['g_' + k] = 1; mark(k); estGoal(); } if (k === 'clockwt' && hum) tell(a, 'Brass, and heavy for its size. It has a hook at each end. It is for hanging on something.', 4.5); if (k === 'owheel' && hum) tell(a, 'The music machine is short of one of these.', 3.5);
    }
    if (ev === 'kill') {
      const f = b; if (!f) return; if (f.look === 'w_scoutA') { F.orrdead = 1; V.orrP = [f.x, f.z]; } if (f.gard && !F.gkey) { F.gkey = 1; drop(f.room, f.x + .3, f.z + .2, 'smokekey', 1, { id: 'ek_smoke' }); for (const q of us_()) if (q.room === f.room) tell(q, 'A key falls out of his apron.', 3); } if (f.look === 'w_keeper' && f.seat === PELL_ && !F.gun) { F.gunfree = 1; }
    }
    if (ev === 'ram' && a && a.ty === 'apex' && a.room === 'e_tank') { const at = b || a; let i = -1, d = 2.1; TANKS_.forEach(([x, z], j) => { const q = hyp(x - at.x, z - at.z); if (!V.tk[j] && q < d) { d = q; i = j; } }); if (i >= 0) { V.tk[i] = 1; const [x, z] = TANKS_[i]; sfx('glass', { room: 'e_tank', x, z }, 1.6); sfx('splash', { room: 'e_tank', x, z }, 1.4); Fx.go('bits', 'e_tank', x, 1.4, z, [.6, .75, .72], 30); Fx.go('splash', 'e_tank', x, 1.2, z, [.30, .5, .44], 34); Fx.go('quake', 'e_tank', 1.1); a.st = 'stagger'; a.t = 0; a.dur = 4.2; hurtFoe(a, a.mhp * .13, { room: 'e_tank', x, z }, { heavy: 1 }); mark('tanks'); for (const q of us_()) if (q.room === 'e_tank') tell(q, 'The tank goes over it. Whatever they kept it in, it does not like.', 3.5); } }
    if (ev === 'bossDown' && a && a.ty === 'apex') for (const q of us_()) tell(q, 'It sits down, and puts its head forward. The card said about a minute.', 4);
    if (ev === 'bossUp' && a && a.ty === 'apex') for (const q of us_()) tell(q, 'It gets up.', 2.5);
    if (ev === 'bossDead' && a && a.ty === 'apex') Late.apexDead(a);
    if (ev === 'clock' && b === undefined) { if (a === 60) tellAll('One minute. Under the floor something has begun to count out loud.', 4); if (a === 30) tellAll('Thirty seconds.', 3); if (a === 10) tellAll('Ten.', 2); }
    if (ev === 'unlock' && b === 'e_bath') estGoal();
  },

  choice(id, k, p) {
    const F = G.flags, V = G.v;
    if (id === 'keeper') { const q = p || G.party[V.kpI] || us_()[0], f = G.foes.find(f => f.seat === PELL_ && f.st !== 'dead'); if (!f || F.gun) return; f.hot = G.t + 2.5; if (k === 'let') { F.peLet = 1; sfx('creak', f, 1); return tell(q, 'You let go. He goes on holding it out, as if you had only been looking.', 4); } const t = k === 'hold' ? G.party.find(b => b !== q && able(b) && b.room === 'e_dine') : null; if (t) {  t.yaw = Math.atan2(f.x - t.x, f.z - t.z); hurtPerson(t, 13, 0, f, { force: 1 }); after(.4, 'say', t.i, 'Take it. Take it!'); } F.gun = 1; gift_(q, 'coach', 2); mark('gun'); sfx('shove', q, 1); if (!t) { f.tied = 0; f.hunt = 1; wakeFoe(f); sfx('snap', f, 1.3); sfx('growl', f, .8); tell(q, 'It comes free. So does he.', 3.5); } return; }
    if (id === 'chand') { const q = p || G.party[V.chI] || us_()[0]; if (!q || q.room !== 'e_hall') return; const d = DOORS.e_hall.find(d => d.to === 'e_smoke'); if (k === 'cut') return Late.ropeCut(q.i); if (k === 'back') return d && crossDoor(q, d); for (const f of G.foes) if (f.crowd) { f.crowd = 0; f.sleep = 0; f.alert = rr(1.2, 2.4); f.hk = 0; } return tell(q, 'They have not looked down yet.', 3); }
    if (id === 'amp') { const t = theo_(), h = t && (holder(t, 'ampc') || (p && Bag.find(p, 'ampc') >= 0 ? p : null)); if (!t) return; if (k === 'now' && h) { if (h === t) { t.yaw += 0; return Act.work(t, 2.0, 'cure', [t.i], { pose: 'use', snd: 'dry' }); } h.yaw = Math.atan2(t.x - h.x, t.z - h.z); return Act.work(h, 2.0, 'cure', [t.i], { pose: 'use', snd: 'dry' }); } return tellAll('Later, then. If there is one.', 3); }
    if (id === 'cable') { const q = p || G.party[(V.cabP || 1) - 1]; if (q && k === 'hook') return Act.work(q, .75, 'hook', [], { pose: 'use', snd: 'clank' }); if (q) { q.ifr = Math.max(q.ifr || 0, .5); } }
  },
  outro: F => [{ r: 'e_roof', e: [-1.5, 1.35, -3.9], e2: [-1.0, 1.7, -4.9], t: [-4.5, 1.3, -.2], f: 46, d: 9.5, dof: 4.8, dk: .5, snd: 'rotor' }],
  ending(n, F) {
    const t = who_('theo'), v = who_('valerie'), out = a => a && a.saved; if (out(t) && out(v)) { if (F.cured) return ['Sunday', 'Ruth flies with the lights off. Nobody has told her to. Theo is asleep against the door with a clean hole in his arm, and every few minutes Valerie puts two fingers on his neck, and it is still there.\n\nIt is a quarter past midnight. He has somebody that he writes to on Sundays.']; if (F.bit) return ['About three days', 'Ruth flies with the lights off. Nobody has told her to. Theo is sitting very upright, with his sleeve rolled down over it, and he is telling a story about a man he carried off a hill, and he has told it twice.\n\nIt takes about three days. Nobody in the helicopter says so.']; return ['Two seats', 'Ruth flies with the lights off. Nobody has told her to. There are seven seats in the back and two people in them, and neither of them has put a hand on the other five.']; }
    return out(v) ? [t ? 'One seat' : 'The only one they sent', t ? 'Ruth does not ask where he is. She looks at the seat, and at Valerie, and pulls the stick up into her stomach.\n\nHis bag is still under it. It has his name on it, and under his name it has his sister’s.' : 'Ruth does not ask about the others. She looks over her shoulder at six empty seats, and turns the cabin light off so that you need not.'] : ['His sister’s address', 'Theo has Valerie’s rope in his lap, and he is coiling it, because it was not coiled. Ruth does not ask.\n\nWhen he has done it he gets out two sheets of somebody else’s writing paper. He writes the date. He does not get any further than that.'];
  },
  coda(F, V, won) {
    if (!won) return ['By Monday there is a fence across the road, and a sign on it about gas.']; const o = ['Behind you the house goes up through its own roof, one floor at a time, like somebody shutting a book.']; const n = tagN(F), t = who_('theo');
    o.push(n > 3 ? 'There are four tags on the seat: Kane, Orr, Lisk, Moss. Ruth reaches back at the lights and hangs them on the compass.' : n ? `You have ${num_(n)} of the four tags. Ruth counts them, and does not say anything about the other${n > 2 ? '' : 's'}.` : 'Nobody has thought to bring the tags. Ruth says that she will remember the names.');
    o.push(have_e('vtape') ? 'Kane’s tape is inside your shirt. It has his voice on it, asking how long, and how long, and how long.' : 'Nobody will believe a word of it. You would not believe it yourselves.');
    o.push(t && t.saved ? (F.cured ? 'There are men on the airfield when you come down. They have grey-green coats, and a stretcher, and it has already been made up. They know which of you it is for.' : F.bit ? 'There are men on the airfield when you come down. They have grey-green coats, and a stretcher with straps. They ask how long ago, and one of them has a watch.' : 'There are men on the airfield when you come down, in grey-green coats. They would like your boots, and your clothes, and a little blood. They are very polite. They only want to keep the medic overnight.') : 'There are men on the airfield when you come down, in grey-green coats. They would like your camera. They are very polite. When you tell them that you have lost it, one of them writes down the time.');
    if (t && t.saved) o.push('On the thirtieth of August a letter goes back to Elena Brandt from the county rescue unit, marked NOT KNOWN HERE. She reads the envelope several times. Then she gets her coat.'); return o;
  },
  tale: (F, V, won) => { const t = who_('theo'), v = who_('valerie'); return { act1: won ? 1 : 0, theo: !t ? 'absent' : !t.saved ? 'lost' : F.cured ? 'cured' : F.bit ? 'bitten' : 'well', val1: v && v.saved ? 1 : 0, tags: tagN(F), tape: have_e('vtape') ? 1 : 0, kane: F.ka_round ? 'round' : F.kane ? 'left' : 'missed', apex: F.apexdead ? 1 : 0, stamps: V.stamps || 0, watch: F.watch ? 1 : 0 }; },
  objs(p, add, F, r) { const V = G.v; for (const T of TODO_) if ((!T.r || T.r === r) && T.ok(F, V, p)) { const q = T.at ? T.at(F, V, p) : [T.x, T.z]; if (q) add(q[0], q[1], T.q || 1.15, typeof T.l === 'function' ? T.l(p, F, V) : T.l, w => doIt_(w, T), T.pri); } },
  job: a => estJob_(a), draw() { },
  /* time */
  zero() { const F = G.flags, V = G.v; F.gone = 1; V.clock = null; sfx('slam', null, 2); sfx('smash', null, 2); after(.3, 'sfx', 'slam', G.party[0].room, 0, 0, 2); Fx.go('quake', G.view, 2); for (const p of G.party) if (alive(p)) { if (p.by) release(p.by); if (p.lean) Lean.drop(p); p.stn = 0; p.tr = null; p.left = 1; Act.set(p, 'gone'); } }
};
