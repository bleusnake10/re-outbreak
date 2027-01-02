/* ---------- act three, the last bus ----------
   Saturday, ten past five in the morning. Everybody who was told where to wait is waiting there. One of them has got away once
   already, and there is something in the road that has been sent to see that she does not make a habit of it. */
const vale_ = () => who_('valerie'), mate_ = () => who_('mateo') || npc('mateo'), nem_ = () => G.foes.find(f => f.ty === 'nemesis' && f.st !== 'dead' && !f.tmp) || null, seatAt_ = ([s, i, j]) => [SEATX_(s, i), ROWS_[j]];
/* it is put away between one place and the next, and it does not get better in the meantime */
function nemOn_(room, x, z, o = {}) {
  const V = G.v, s = DF().set; let f = nem_(); if (!f) { f = newFoe('nemesis', room, x, z, { keep: 1, back: .62, downT: 40, st: 'chase' }); if (alone_()) f.mhp *= [.66, .74, .86, 1][s]; f.hp = f.mhp * (V.nhp ?? 1); }
  if (f.grab) release(f); Object.assign(f, { room, x, z, y: Stage.ht(Stage.get(room), x, z), tr: null, trail: null, path: null, grab: null, st: 'chase', t: 0, lull: 0, stay: 0, known: 0, think: 0, pat: 0, cool: 1, dl: 0, len: 0, hl: 0, ...o }); return f;
}
function nemOff_() { const f = nem_(); if (!f) return; if (f.grab) release(f); G.v.nhp = f.st === 'down' ? f.back || .62 : clamp(f.hp / f.mhp, .30, 1); G.foes = G.foes.filter(o => o !== f); for (const o of G.party) if (o.by === f) { o.by = null; if (o.st === 'held') Act.set(o, 'free'); } }
/* what time it was when something happened. Somebody is going to want to know */
const tm_ = k => { const T = G.v.tm || (G.v.tm = {}); if (!T[k]) T[k] = Chest.time().replace(':', '.'); return T[k]; }, at_ = k => (G.v.tm || {})[k] || '';
/* what it has got in its set: everything that they said to one another that night in August */
const OLDV_ = [['Moss', 'Marsh. Open the door.', 2.6], ['Kane', 'It’s only me. You can come out now.', 2.8], ['Orr', 'There’s somebody on the gallery.', 2.6], ['Moss', 'Marsh. I’m just outside.', 2.6], ['Vance', 'I want to know where you were, and when.', 3], ['Lisk', 'The door’s standing open.', 2.4], ['Moss', 'Marsh.', 1.8]];

const NX_ = (x, z, y, st = 'idle', o = {}) => ['nemx', st, x, z, y, 'nemesis', 0, 0, o];
function pursuitGoal() {
  const F = G.flags, V = G.v; let s = 'It is standing in the road';
  if (F.tr_over) s = 'Get indoors. The Regent has got its lights on'; if (F.tr_in) s = 'The front of the Regent has got a truck in it. Try the alley';
  if (F.tr_in && F.seen_c_alley) s = 'There is a bell at the stage door'; if (F.c_rung) s = 'Somebody has heard you. Wait for the door';
  if (F.c_in) s = 'Have a look round. Somebody let you in'; if (V.telOn === 1) s = 'The house telephone is ringing';
  if (F.c_call) { const h = [have_e('creel'), have_e('boothkey')]; s = h[0] && h[1] ? F.chain ? 'Take them up to him. The doors to the lobby are chained' : 'Take the reel and the key up to the box. The stairs are in the lobby' : h[0] ? 'You have the reel. The spare key is round the neck of the man in row C' : h[1] ? 'You have the key. The reel is in the iron cupboard, on the stage' : 'Mateo needs another reel, off the stage, and the key from the man in row C'; if (F.chain && !h[0] && !h[1] && !F.in1_c_aud) s = 'Mateo needs a reel from the stage, and the key from the man in row C. The hall is chained'; }
  if (F.met) s = 'Lace the film into the second machine'; if (F.c_burn) s = F.port === 'up' ? 'Up the ladder' : F.port === 'down' ? 'Through the hall, over the stage, and out at the back' : 'It is in the hall';
  if (F.c_burn && F.port === 'up' && F.in1_c_roof) s = 'The fire escape is at the other end of the roof'; if (F.c_burn && F.in1_c_alley2) s = 'Mateo has the key to the gate at the end of the alley';
  if (F.in1_c_square) s = F.linego ? F.busin ? 'Into the clock tower' : 'The door of the clock tower is clear' : F.c_bdoor ? 'Be quiet, and let them get on' : F.c_air ? 'The bus has got its air. Open the doors, at the front' : 'They are queuing in front of the tower. They are waiting for the bus';
  if (F.in1_c_shaft) s = 'Up the clock tower'; if (F.in1_c_tower) s = F.c_tuned ? F.faces ? V.over ? 'Up the ladder. She is here' : 'Ruth is coming. Hold on until she is over the tower' : 'Show Ruth which light you are. She can see the clock' : 'There is a radio. Try and raise somebody who is not in Oakhaven';
  if (F.c_final) s = F.c_heli ? 'It has got hold of the helicopter' : 'Put it down. Ruth can’t come in while it is standing up'; if (F.c_done) s = 'Hold on'; return goal(s);
}

SCN.pursuit = {
  n: 'The Last Bus', ord: 4, act: 'Act III', page: 3, film: 1, nofev: 1, time: '05:10', place: 'Mill Street', start: 'c_mill', exit: 'c_bell',
  d: 'Valerie Marsh walked out of the house in the mountains in August, and has told nobody. Now the town is shut, and something with a dead man’s radio is coming up Mill Street to put that right. Mateo, who has two hundred people in a cinema and cannot leave them, comes in later.',
  cast: ['valerie', 'mateo'], lead: ['valerie'], later: ['mateo'], keep: ['valerie'], cover: ['c_mill', 1.6, .35, .5], carry: { valerie: [['pistol', 15], ['rounds', 15], ['bandage', 1]], mateo: [['pistol', 12], ['bandage', 1]] },
  crowd: ['w_townA', 'w_townB', 'w_townC', 'w_townE', 'w_townF'], at: [[3.56, .9, -PI / 2], [3.2, 2.2, -PI / 2]], fev: [0, 0, 0, 0], dmg: [.7, .9, 1, 1],
  /* wherever it is at the moment, and nowhere else */
  get noBoss() { const V = G && G.v, L = V && V.nr || []; return Object.keys(ROOMS).filter(r => r[0] === 'c' && !L.includes(r)); },
  noSpawn: ['c_booth', 'c_aud', 'c_roof', 'c_square', 'c_tower', 'c_bell', 'c_shaft'], noRoam: ['c_aud', 'c_booth', 'c_square', 'c_tower', 'c_bell'],
  looks: ['valerie', 'mateo', 'x_mateo', 'viktor', 'moss', 'theo', 'vance', 'kane', 'w_townA', 'w_townB', 'w_townC', 'w_townD', 'w_townE', 'w_townF', 'w_merc', 'w_mercB', 'w_copB', 'w_robe', 'wick', 'loper'], also: ['nemx', 'merc', 'townA', 'townB', 'townC'],
  parts: ['ndial', 'c_up', 'chain', 'tr_in', 'tr_over', 'cutout', 'geared', 'busin', 'c_bdoor', 'film', 'c_burn', 'house', 'power'], aim: () => pursuitGoal(),
  get lost() { const v = vale_(); return v && !alive(v) || !v ? 'It stands over her for a while. Then it takes something out of its pocket, and sits down in the road, and begins to sew.' : 'There is a gap on the coat, between two of the tags. It has been measured.'; },

  intro: [
    { r: 'c_mill', black: 1, d: 5.2, dl: .9, snd: 'engine', s: 'Oakhaven. Saturday, the sixteenth of October, 1999.\nTen past five in the morning.' },
    { r: 'c_mill', e: [10.6, 5.9, 3.4], e2: [8.4, 5.2, 3.0], t: [-4, .9, -.9], f: 50, d: 5.8, party: 1, s: 'Since August she has lived in Mill Street, over a wool shop.\nShe tells people that she is a driver.' },
    { r: 'c_mill', e: [1.9, 1.7, -1.9], e2: [1.3, 2.0, -1.6], t: [-1.35, 4.5, 6], f: 42, d: 5.2, none: 1, s: 'That is her lamp. She has left it on,\nso that she would know which of them had been hers.' },
    { r: 'c_mill', e: [2.78, 1.56, 2.62], e2: [2.60, 1.54, 2.40], t: [3.50, 1.50, .80], f: 46, d: 5.8, party: 1, dof: 1.9, dk: .5, lit: [[2.6, 1.95, 2.1, 2.4, [.70, .60, .46]]], s: 'There are nine roads out of Oakhaven, and there is a fence across all of them.\nShe has been to look. It is not even her truck.' },
    { r: 'c_mill', e: [3.36, 1.52, .78], e2: [3.28, 1.50, .73], t: [2.86, 1.44, .48], f: 36, d: 4.2, none: 1, snd: 'radio', dof: .52, dk: .6, lit: [[3.20, 1.66, .46, 1.3, [.62, .48, .36]]], s: '“Marsh,” said the handset. “Open the door.”' },
    { r: 'c_mill', e: [3.28, 1.50, .73], e2: [3.17, 1.48, .66], t: [2.86, 1.45, .48], f: 32, d: 5.6, dl: .5, none: 1, dof: .42, dk: .6, lit: [[3.20, 1.66, .46, 1.3, [.62, .48, .36]]], s: 'It was Dale Moss. He had said that to her in August, through four inches of oak.\nHe has been dead ever since.' },
    { r: 'c_mill', e: [3.50, 1.66, .84], e2: [3.40, 1.64, .80], t: [-6, 1.5, .3], f: 40, d: 5.0, none: 1, snd: 'heart', dof: 9.5, dk: .6, cast: [NX_(-6, .3, PI / 2)], s: 'There was somebody standing in the road.\nIt had got his radio.' },
    { r: 'c_mill', e: [-2.9, .62, 1.5], e2: [-3.1, .60, 1.4], t: [-6, 2.15, .3], f: 44, d: 2.3, dl: -2, none: 1, snd: 'clank', lit: [[-3.4, .9, -.6, 4.5, [1.5, 1.3, .95]]], cast: [NX_(-6, .3, PI / 2, 'wind', { atk: 5, t: .1, slow: .45 })] }
  ],

  scenes: {
    drive: [
      { r: 'c_mill', e: [-8.9, 1.15, 1.9], e2: [-8.4, 1.1, 1.75], t: [1, 1.2, .3], f: 44, d: 1.15, dl: -2, none: 1, snd: 'engine', tv: [TRUCK_.road, [-2.7, 0, .45, 0, -PI / 2, 0], 0, 1.35, 2], cast: [NX_(-6, .3, PI / 2)] },
      { r: 'c_mill', black: 1, d: 4.4, dl: .6, snd: 'smash', s: 'It doesn’t get out of the way.\nIt has never had to.' },
      { r: 'c_mill', e: [5.2, 1.9, 1.5], e2: [4.5, 1.8, 1.1], t: [-.1, 1.5, -4.4], f: 48, d: 5, dl: .7, none: 1, snd: 'steam', fl: { tr_in: 1 }, s: 'It went in under the front of you.\nThe Regent stopped you both.' },
      { r: 'c_mill', e: [2.75, .46, -1.1], e2: [2.5, .44, -1.3], t: [.8, .34, -2.9], f: 40, d: 5, dl: .8, none: 1, snd: 'crack', fl: { tr_in: 1 }, lit: [[2.3, .9, -1.7, 2.8, [1.9, 1.15, .66]], [-.6, .9, -1.5, 2.8, [1.2, .8, .5]]], cast: [NX_(.35, -2.75, PI / 2, 'down', { fall: 1, t: 2 })], s: 'There is an arm out from under the back wheels. It bends the wrong way.\nThen it puts itself straight.' }
    ],
    out: [
      { r: 'c_mill', e: [1.5, 1.65, 3.1], e2: [1.8, 1.6, 2.95], t: [3.9, 1.1, 1.3], f: 48, d: 3.4, dl: .5, snd: 'glass', ln: [[-5.3, 1.75, .45], [3.55, 1.52, .9], .01], who: [['valerie', 4.3, 2.35, .9, 'down']], lit: [[2.6, 1.5, 2.6, 3, [.8, .75, .6]]], s: 'It comes in through the glass, and on through the seat.\nYou are not in the seat.' },
      { r: 'c_mill', e: [-11.3, 3.0, 3.2], e2: [-10.7, 2.8, 3.15], t: [-3.4, .7, -.8], f: 54, d: 4.4, dl: .7, none: 1, snd: 'chain', tv: [TRUCK_.road, TRUCK_.over, .1, 3.4, 2.1], ln: [[-8.35, 1.86, 1.12], [0, 0, 0], .0], lnt: [0, 1.25, 1.2], cast: [NX_(-9.3, 1.0, PI / 2, 'strike', { atk: 5, t: .3, slow: .02 })], s: 'It winds the truck in.\nIt doesn’t seem to find it heavy.' },
      { r: 'c_mill', e: [-4.9, 1.7, 1.2], e2: [-5.2, 1.65, 1.0], t: [-9.4, 1.35, -2.6], f: 44, d: 4.6, dl: .7, none: 1, snd: 'creak', fl: { tr_over: 1 }, cast: [NX_(-7.9, -1.25, -2.4)], s: 'Then it looks to see whether there is anybody in it.' }
    ],
    sign: [
      { r: 'c_mill', e: [2.9, 1.3, -.7], e2: [2.7, 1.35, -.9], t: [-.3, 2.5, -5.6], f: 50, d: 4.2, dl: .8, none: 1, snd: 'boot', cast: [NX_(.1, -3.9, PI)], s: 'It has come as far as the doors.' },
      { r: 'c_mill', e: [1.15, .95, -5.35], e2: [1.05, .95, -5.30], t: [.05, 2.1, -3.9], f: 42, d: 6, dl: .8, none: 1, snd: 'radio', lit: [[.6, 2.5, -5.3, 3, [1.3, 1.15, .8]]], cast: [NX_(.1, -3.9, PI)], s: 'It reads the sign. Then the set on its chest hisses, and somebody tells it something,\nand it goes away round the side.' }
    ],
    mateo: (F, V) => [
      { r: 'c_booth', e: [1.52, 1.64, 2.08], e2: [1.42, 1.60, 1.93], t: [-.56, 1.24, -.10], f: 46, d: 5.4, dl: .7, snd: 'reelrun', who: [['mateo', -1.05, .02, PI, 'man', { pose: 'low' }], ['valerie', 1.28, 1.26, -2.3]], lit: [[-.2, 2.1, 1.0, 3, [.9, .8, .58]]], s: 'There is a man with his back to you, and he doesn’t turn round.\n“Shut the door,” he says. “It’s the light. They notice it.”' },
      { r: 'c_booth', e: [.52, 1.52, 1.05], e2: [.44, 1.52, .98], t: [-.72, 1.50, .22], f: 30, d: 5.6, dl: .5, who: [['mateo', -.78, .18, .95, 'free', { talkT: 9 }], ['valerie', 1.20, 1.20, -2.35]], lit: [[.1, 1.9, .9, 2.4, [1.2, 1.05, .8]]], s: '“Mateo Ruiz. I’m with the Relief.” He looks down at his vest.\n“I found them all a seat. I said that there were buses coming.”' },
      { r: 'c_booth', e: [.14, 1.66, -.54], e2: [.06, 1.65, -.46], t: [-.80, 1.60, .20], f: 30, d: 6.0, dl: .5, who: [['mateo', -.78, .18, .95, 'free', { talkT: 9 }], ['valerie', 1.20, 1.20, -2.25]], lit: [[.2, 1.95, .3, 2.4, [1.15, 1.0, .78]]], s: '“Mr. Sable locked me in. He said that it was for my own safety.” He thinks about it.\n“He was quite right. I would have gone down to them.”' },
      { r: 'c_booth', e: [-1.35, 1.42, 1.0], e2: [-1.45, 1.38, 1.05], t: [-2.35, .80, 1.50], f: 34, d: 6.2, dl: .6, none: 1, snd: 'clank', cans: 1, lit: [[-1.7, 1.5, 1.2, 1.8, [1.1, 1.0, .75]]], s: 'There is another film in the can, underneath his.\nTRIAL 1. THE ESTATE. RETURN TO V.S.' }
    ],
    film: (F, V) => [
      { r: 'e_drive', film: 2.1, lit: [[1.2, 4.2, 5.4, 8, [2.6, 2.6, 2.6]], [-2.4, 3.6, 9.6, 7, [1.6, 1.6, 1.6]]], e: [-5.9, 7.2, 1.6], e2: [-5.6, 7.1, 1.8], t: [.1, .8, 8.0], f: 34, d: 6.0, dl: 1.2, snd: 'reelrun', who: [['valerie', .9, 7.6, PI + .1], ['theo', -.4, 8.3, PI], ['moss', -1.6, 6.9, -2.4], ['vance', 1.6, 9.2, PI]], s: 'It is a garden, at night, from a long way up. There are four people in it.\nOne of them is you.' },
      { r: 'e_hot', film: 1.3, e: [1.5, 2.7, 1.0], e2: [1.3, 2.6, 1.3], t: [-.9, .55, 3.6], f: 38, d: 5.8, dl: .8, snd: 'tick', who: [['kane', -.95, 3.45, PI, 'slumped']], s: 'This is Iris Kane. You have often wondered how long she sat there for.\nIt says so, in the corner. 61 HRS.' },
      { r: 'c_lobby', film: 1.2, e: [-4.6, 2.5, 3.2], e2: [-4.3, 2.45, 3.0], t: [2.0, 1.15, -.4], f: 44, d: 6.6, dl: .8, snd: 'snap', who: [['mateo', 2.25, .75, -1.5, 'free', { talkT: 9 }]], cast: [['townA', 'idle', .95, .70, PI / 2], ['townC', 'idle', -.15, .95, 1.5], ['townB', 'idle', -1.25, .75, 1.6], NX_(-3.0, -.9, 1.35)], s: 'Then somebody has joined on a newer piece, with sticky tape.\n“That’s Thursday,” says Mateo. “That’s me, with the blankets. Who is that at the back?”' },
      { r: 'c_aud', film: 1.1, e: [-2.17, 3.42, 5.75], e2: [-2.17, 3.42, 5.62], t: [.3, 2.5, -9], f: 46, d: 5.8, dl: .8, snd: 'tick', fl: { film: 1, nsit: 0 }, none: 1, s: 'The last of it has only got the backs of people’s heads in it.\nIt has been taken from a seat in the last row.' },
      { r: 'c_booth', e: [.9, 1.55, .85], e2: [.75, 1.55, .72], t: [-.55, 1.5, -1.3], f: 36, d: 6.0, dl: .5, who: [['mateo', -.35, -2.18, PI - .25, 'free'], ['valerie', 1.35, -.10, -2.2, 'free', { talkT: 9 }]], lit: [[.2, 2.0, -.2, 2.6, [.9, .9, .85]]], s: '“How many blankets did you give out?” you say.\n“Two hundred and twelve.” He has gone to the port, and he is counting.' },
      { r: 'c_aud', e: [.5, 5.1, 9.1], e2: [.2, 5.0, 8.6], t: [-2.1, 2.7, 4.6], f: 40, d: 5.0, dl: .6, none: 1, snd: 'heart', fl: { film: 1, nsit: 1 }, lit: [[-1.2, 4.4, 6.4, 3.2, [.8, .85, .9]]], s: '“There are two hundred and thirteen,” says Mateo.' },
      { r: 'c_aud', e: [.6, 3.5, 7.6], e2: [.4, 3.5, 7.0], t: [-.2, 3.1, -9], f: 50, d: 6.2, dl: 2.4, none: 1, snd: 'radio', fl: { film: 1, loose: 1 }, shad: 1.6, shad0: .5, shadA: 4.4, s: '“Marsh,” says somebody, down in the dark. “Open the door.”' },
      { r: 'c_booth', black: 1, d: 4.6, dl: .6, snd: 'smash', s: 'It came in by the port, and it went out again through the wall,\nand it took the projector with it.' },
      { r: 'c_aud', e: [5.9, 4.1, 8.6], e2: [5.4, 3.9, 8.1], t: [-1.2, 1.9, -3.2], f: 52, d: 7.0, dl: 1.0, none: 1, snd: 'groan', fl: { film: 0, loose: 1, c_up: 1, c_burn: 1, c_cov: 0 }, rise: .7, lit: [[3.0, 5.2, 8.6, 11, [2.6, 1.5, .75]], [-1.6, 5.0, 2.6, 8, [1.0, .62, .36]]], s: 'The picture stopped.\nThey had only been waiting for somebody to say so.' }
    ],
    rope: (F, V) => V.ropeR === 'c_roof' ? [
      { r: 'c_roof', e: [-4.5, 1.55, 2.8], e2: [-4.2, 1.5, 2.6], t: [1.0, 1.35, 1.5], f: 50, d: 5.0, dl: .6, snd: 'coach', who: [['mateo', -1.0, 1.25, -PI / 2, 'held', { by: { ty: 'lurcher' } }], ['valerie', -2.9, 1.0, PI / 2 - .1, 'free']], lit: [[-1.2, 2, 2.6, 3.8, [.9, .8, .66]], [2.9, 1.6, 3.4, 3, [1.0, .5, .3]]], cast: [NX_(3.6, 2.3, -PI / 2 - .2, 'haul', { slow: .3 })], ln: [[2.95, 1.78, 2.12], [-.86, 1.25, 1.32], .01], s: 'It has gone in at the back of his pack, and it has folded out.\n“I can’t get it off,” says Mateo.' }
    ] : [
      { r: 'c_alley', e: [5.9, 1.35, 2.3], e2: [5.6, 1.3, 2.2], t: [2.3, 3.6, -1.4], f: 54, d: 5.0, dl: .6, snd: 'coach', who: [['mateo', 2.6, -.5, .3, 'held', { by: { ty: 'lurcher' }, y: .85 }], ['valerie', 4.0, .5, -2.0, 'free']], lit: [[4, 2.2, 1.6, 4, [.8, .7, .6]]], ln: [[2.2, 7.3, -3.3], [2.6, 2.15, -.55], .0], s: 'It had gone up. It is on the roof, and it has got him by the pack,\nand it has started to wind.' }
    ],
    sable: [
      { r: 'c_tower', e: [1.35, 1.62, 1.55], e2: [1.15, 1.60, 1.80], t: [.1, 1.35, 4.4], f: 42, d: 5.4, dl: .8, none: 1, snd: 'tick', who: [['viktor', .72, 2.95, .05, 'free']], lit: [[1.4, 2.2, 1.9, 2.6, [.8, .78, .7]]], s: 'There is a man in the clock, with a flask, and a pencil.' },
      { r: 'c_tower', e: [1.74, 1.58, 3.46], e2: [1.67, 1.57, 3.42], t: [.72, 1.51, 2.98], f: 30, d: 4.8, dl: .7, none: 1, snd: 'settle', who: [['viktor', .72, 2.95, .05, 'free', { talkT: 9 }]], lit: [[1.6, 2.0, 2.6, 2.4, [1.1, 1.0, .78]]], s: '“She is looking up,” he says, and he writes it down.' }
    ],
    bus: (F, V) => [
      { r: 'c_square', e: [4.9, .8, -1.3], e2: [5.3, .8, -1.1], t: [.9, 1.05, 3.2], f: 56, d: 2.1, dl: -2, none: 1, snd: 'horn', bus: [.05, 3.1], cast: [NX_(3.3, 3.25, -PI / 2)] },
      { r: 'c_square', black: 1, d: 4.2, dl: .6, snd: 'smash', s: 'It has been standing there with its lights on since noon on Friday.\nIt leaves at last.' },
      { r: 'c_square', e: [6.6, .5, 7.6], e2: [7.0, .5, 7.3], t: [11.7, 1.15, 3.6], f: 54, d: 4.8, dl: .7, none: 1, snd: 'glass', fl: { busin: 1 }, s: 'THE OAKHAVEN COURIER, it says, over the top of it.\nNobody gets off.' }
    ],
    glass: [
      { r: 'c_tower', e: [.9, 1.45, 2.4], e2: [.7, 1.45, 2.0], t: [-.05, 2.9, -4.5], f: 50, d: 4.6, dl: .8, snd: 'creak', near: .92, party: 1, s: 'The arms are straight out, at a quarter to three.\nThere is somebody standing on one of them.' },
      { r: 'c_tower', black: 1, d: 1.5, dl: -2, snd: 'glass' },
      { r: 'c_tower', e: [2.7, 1.15, -.7], e2: [2.45, 1.15, -.9], t: [-.1, 1.75, -3.5], f: 50, d: 3.6, dl: .5, none: 1, snd: 'radio', fl: { ndial: 1 }, lit: [[1.6, 1.6, -1.6, 3.2, [1.1, .95, .7]]], cast: [NX_(0, -3.1, .15)], s: '“Marsh,” it says. “I’m just outside.”' }
    ],
    bell: (F, V) => [
      { r: 'c_bell', e: [-.55, 1.45, 3.45], e2: [-.75, 1.5, 3.3], t: [-8, 2.9, -.9], f: 54, d: 5.6, dl: .7, none: 1, snd: 'rotor', heli: [-34, 7.5, -9, 1.3], heli2: [-12.0, 2.4, -2.9, 1.2], s: '“I see you,” says Ruth. “I can give you a minute and a half.\nIt’s all coming up from underneath.”' },
      { r: 'c_bell', e: [3.3, .80, 1.5], e2: [3.2, .76, 1.3], t: [2.85, 1.85, -2.3], f: 46, d: 4.4, dl: .7, none: 1, snd: 'scrab', lit: [[1.9, 1.3, -.9, 3.2, [1.7, 1.05, .6]], [3.6, 2.9, -3.2, 2.6, [1.0, .55, .32]]], cast: [NX_(2.9, -2.3, -.55)], s: 'It doesn’t use the ladder.' }
    ],
    heli: (F, V) => [
      { r: 'c_bell', e: [-.55, 1.5, 3.45], e2: [-.70, 1.5, 3.25], t: [-4.1, 1.8, -1.4], f: 56, d: 4.8, dl: .7, snd: 'rotor', heli: [-7.6, 1.5, -1.3, 0], who: [['mateo', -2.9, -1.0, -PI / 2, 'man', { pose: 'pull' }], ['valerie', -1.7, -.5, -PI / 2, 'free']], lit: [[-2.4, 2.6, .6, 3.5, [1.1, 1.15, 1.25]]], s: 'She has got one skid on the wall. “Come on, then,” says Ruth.' },
      { r: 'c_bell', e: [-4.1, 1.75, -.5], e2: [-4.0, 1.75, -.45], t: [1.1, 1.75, 2.5], f: 34, d: 4.6, dl: .6, none: 1, snd: 'coach', heli: [-7.6, 1.6, -1.3, 0], ln: [[.69, 1.72, 2.25], [0, 0, 0], .0], lnh: [.6, 1.5, -2.2], cast: [NX_(1.2, 2.7, -2.22, 'strike', { atk: 5, t: .2, slow: .01 })], lit: [[1.9, 1.9, 1.6, 3.2, [1.5, .95, .56]], [-.6, 2.0, 2.4, 3, [.8, .84, .9]]], s: 'It had only sat down. It lifts the arm, and it takes its time.\nThe line goes past you, and into the tail.' }
    ],
    barb: (F, V) => [
      ...(V.ln === 'jump' ? [{ r: 'c_bell', e: [-1.1, 1.45, 3.5], e2: [-1.2, 1.5, 3.3], t: [-6.2, 2.7, -1.6], f: 54, d: 4.4, dl: .6, none: 1, snd: 'crack', heli: [-7.6, 1.5, -1.3, .1], heli2: [-10.5, 2.6, -2.2, 1.0], s: 'You jump, and it pulls, and the two of those things can’t both be done.\nIt takes the tail half off her.' }] : [{ r: 'c_bell', e: [-1.1, 1.45, 3.5], e2: [-1.2, 1.5, 3.3], t: [-6.4, 3.0, -1.8], f: 54, d: 4.4, dl: .6, none: 1, snd: 'snap', heli: [-7.6, 1.5, -1.3, 0], heli2: [-12.5, 6.2, -4.5, -.5], s: V.ln === 'late' ? '“I can’t,” says Ruth. “I’m sorry. I can’t. I’ll come back.”' : 'It parts with a noise like a piano. She goes up, and away, and she is whole.' }]),
      { r: 'c_bell', e: [-.95, 1.45, 1.75], e2: [-1.05, 1.44, 1.65], t: [-2.2, 1.34, .45], f: 34, d: 6.2, dl: .6, snd: 'hit', stuck: 1, who: [['valerie', -2.25, .40, .75, 'hurt']], lit: [[-1.2, 1.9, 1.3, 2.4, [1.2, .9, .6]]], s: 'You think at first that somebody has tapped you on the shoulder.\nIt is quite a small thing. It has gone in under the collarbone.' },
      { r: 'c_bell', e: [-2.5, 1.0, 3.0], e2: [-2.6, .96, 2.8], t: [-3.35, .72, .42], f: 38, d: 6.4, dl: .7, snd: 'heart', stuck: 1, who: [['valerie', -3.62, .34, PI / 2, 'slumped'], ['mateo', -2.86, .72, -2.06, 'help', { talkT: 9 }]], lit: [[-2.3, 1.7, 1.7, 2.8, [1.2, .9, .62]]], s: '“I’ve got you,” says Mateo.\nHe had told two hundred and twelve people that.' }
    ]
  }
};
