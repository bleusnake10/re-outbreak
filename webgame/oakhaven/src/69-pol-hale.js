/* ---------- act two, the first half: the police station, and what is under it ---------- */
const HWR_ = ['venus', 'mars', 'saturn'], wIn_ = F => HWR_.filter(k => F['in_' + k]).length, enf_ = () => G.foes.find(f => f.ty === 'enforcer' && f.st !== 'dead'), kira_ = () => { const k = who_('kira'); return k && alive(k) ? k : null; }, marc_ = () => { const k = who_('marcus'); return k && alive(k) ? k : null; };
/* how long things take, from gentle to grim: the yard door, the shutters, the lift, the brakes, and a girl on a bicycle */
const hDoorT_ = () => [12, 16, 19, 22][DF().set], hShutT_ = () => [200, 160, 130, 110][DF().set], hLiftT_ = () => [22, 28, 31, 32][DF().set], hAirT_ = () => [70, 85, 92, 98][DF().set], hWaitT_ = () => [30, 40, 50, 60][DF().set], RIDE_ = 26;
/* the people at their desks: where each chair is, and who has not got up from it */
const SQUAD_ = [[-4.3, -1.84, 0, 'w_copB'], [-1.15, -1.99, .15, 'w_copA'], [-4.45, .60, PI + .05, 'w_copC']], COLE_ = [5.85, -3.88, -.15, 'w_copC'];
/* who is behind which bars. 0 Okoro, 1 Dot, 2 the lady, 3 five gentlemen off a bus */
const PENS_ = [[0, -.93, .70, 'w_copB'], [1, -.93, -1.90, 'w_townB'], [3, 1.99, -.38, 'w_townA'], [3, 2.02, -1.42, 'w_townC'], [3, 1.98, -2.36, 'w_townE'], [3, 2.62, -.95, 'w_townD'], [3, 2.70, -2.75, 'w_townF']];
const LEVER_ = [0, -8.35], HOLE_ = [CHOLE.x, CHOLE.z];

/* what there is to do next */
function haleGoal() {
  const F = G.flags, V = G.v, H = HWR_.filter(k => !F['in_' + k] && have_e(k)), M = HWR_.filter(k => !F['in_' + k] && !have_e(k)), and_ = L => L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1] : L[0]; let s;
  if (F.air) s = V.waitT > 0 ? 'Hold the platform. She is on her way' : 'Get on the train';
  else if (F.airon) s = 'Keep the compressor going until the needle stands on seventy';
  else if (F.seen_p_train) s = 'The brakes want air. Start the compressor on the platform';
  else if (F.light) s = 'Through the steel door at the end of the tunnel';
  else if (F.bmir) s = 'Turn the little mirrors until the light comes round to the door';
  else if (F.coldboss && !F.coldend) s = 'The cold stops it. Get it into a ring, open the cock, and drop the block on it';
  else if (have_e('smirror')) s = 'Put the little mirror back on the table by the steel door';
  else if (F.netpow) s = 'There is a mirror missing from the table by the steel door. Somebody took it into the cold';
  else if (F.seen_n_spine) s = 'There is no current down here. Find out where it ought to come from';
  else if (V.ride > 0) s = 'Keep hold of the lever';
  else if (F.liftin) s = 'Into the lift, all of you, and hold the lever';
  else if (F.called) s = 'Stay alive until the lift comes';
  else if (F.seen_p_lift) s = F.scard ? 'Call the lift. It is at the far end' : 'The lift wants a card. One of the dead men will have had one';
  else if (F.floor) s = 'Down the stair, under the planets';
  else if (wIn_(F) > 2) s = 'Turn the planets, until all three of them stand over the brass line';
  else if (H.length) s = `Put ${and_(H.map(k => ITEMS[k].n.replace('Small ', '')))} on the stand under the planets`;
  else if (F.akey || F.stand) { const L = M.map(k => ({ venus: 'Venus is in the cage in the armoury', mars: 'Mars is on the Chief’s desk', saturn: F.ki_any ? 'the lady in cell three has Saturn' : 'nobody has said where Saturn is' })[k]), t = F.stand || F.ta_out ? and_(L) : 'Look at the stand under the planets, in the big hall'; s = t[0].toUpperCase() + t.slice(1); }
  else if (F.tal) s = F.tal === 'in' ? 'See to Sergeant Tanner' : 'Find out who is left in the station';
  else s = F.ydoor ? 'Get inside' : 'Get to the staff door. The sergeant is trying to open it';
  goal(s);
}

SCN.hale = {
  n: 'The Fallen Precinct', ord: 2, act: 'Act II', page: 2, nofev: 1, time: '20:10', place: 'Oakhaven Police Department', start: 'p_yard', exit: 'p_train', d: 'Two months later. Oakhaven has been drinking the water. A young policeman comes in for his first night, and a woman with three passports is looking for her boyfriend.',
  cast: ['marcus', 'kira'], later: ['kira'], keep: ['kira', 'marcus'], cover: ['p_hall', 0, 3.0, 0], carry: { marcus: [['pistol', 12], ['bandage', 1]], kira: [['revolver', 6], ['bandage', 1]] },
  crowd: ['w_townA', 'w_townB', 'w_copA', 'w_townE', 'w_townC'], at: [[1.4, .2, -1.66], [1.7, -1.0, -1.5]], fev: [0, 0, 0, 0], dmg: [.7, .9, 1, 1],
  /* where it does not go. Until the mirror has been found it stays upstairs; if you leave the floor open behind you it takes the stair, after a while */
  get noBoss() { const F = G && G.flags || {}, V = G && G.v || {}; return ['p_break', 'p_yard', 'p_lock', 'p_cage', 'n_ctrl', ...(F.coldboss ? ['p_train'] : ['n_spine', 'n_cold', 'p_train', ...(F.floor && G.t - (V.downT || 1e9) > 16 ? [] : ['p_lift'])])]; },
  noSpawn: ['p_yard', 'p_lock', 'p_break', 'p_cells', 'p_chief', 'p_lift', 'p_cage', 'n_ctrl', 'n_cold', 'p_train'], noRoam: ['p_yard', 'p_lock', 'p_cells', 'p_lift'],
  looks: ['tanner', 'x_tanner', 'maya', 'kira', 'x_kira', 'w_townA', 'w_townB', 'w_townC', 'w_townD', 'w_townE', 'w_townF', 'w_copA', 'w_copB', 'w_copC', 'w_merc', 'w_mercB', 'w_docA', 'w_docB', 'w_inmate', 'loper'], also: ['enfor'],
  parts: ['dome', 'orrgo', 'floor', 'shutgone', 'air', 'hatch', 'blk0', 'blk1', 'hole', 'kfirst'], aim: () => haleGoal(),
  lost: 'The planets go on turning for a while. There is nobody underneath them to be told to stand back.',

  intro: [
    { r: 'p_yard', e: [4.6, 1.75, -3.0], e2: [5.4, 1.7, -2.7], t: [9.4, 1.45, -1.3], f: 44, d: 6.6, dl: 1.2, snd: 'thunder', fl: { flash: 1 }, none: 1, s: 'On Thursday night the people of Oakhaven had a glass of water, and went to bed.\nOn Friday they got up.' },
    { r: 'p_yard', e: [.5, .75, -1.9], e2: [1.1, .8, -1.5], t: [4.6, .75, 1.0], f: 44, d: 5.8, none: 1, s: 'At noon the Chief sent every car to the bridges, to tell people to go home.\nCar seven came back by itself.' },
    { r: 'p_yard', e: [-1.5, 1.42, .75], e2: [-1.1, 1.45, .65], t: [1.5, 1.42, .15], f: 38, d: 5.0, party: 1, lit: [[.35, 1.95, 1.15, 3.4, [1.5, 1.32, 1.05]]], s: 'Marcus Hale had been told to report at eight.\nIt was his first night.' },
    { r: 'p_yard', e: [-2.5, .62, 3.0], e2: [-2.9, .62, 2.8], t: [-5.0, 1.15, .6], f: 42, roll: 3, d: 4.4, snd: 'growl', s: 'The dogs had come back as well.' },
    { r: 'p_yard', e: [-3.6, 1.5, 2.9], e2: [-3.9, 1.5, 3.2], t: [-5.9, 1.25, 5.2], f: 40, d: 5.4, snd: 'bang', s: '“That door sticks,” the sergeant had said on the telephone.\n“You get used to it.”' }
  ],
  scenes: {
    tanner: F => [
      { r: 'p_yard', e: [-3.7, 1.45, 3.3], e2: [-4.1, 1.45, 3.5], t: [-5.9, 1.3, 5.3], f: 42, d: 3.0, dl: .4, snd: 'slam', lit: [[-4.7, 1.9, 3.7, 3.2, [1.1, .95, .72]]], who: [['tanner', -5.55, 4.75, .9, 'free', { talkT: 9, dl: 'p_yard' }]], s: 'It gave at last. It gave all at once.' },
      { r: 'p_yard', e: [-4.2, .95, 2.9], e2: [-4.4, .95, 3.1], t: [-5.5, .95, 4.6], f: 40, d: 2.6, dl: -2, none: 1, snd: 'snarl', who: [['tanner', -5.55, 4.75, PI - .5, 'held', { by: { ty: 'lurcher' }, dl: 'p_yard' }]], cast: [['d_lurcher', 'grab', -5.24, 4.14, -.5, 'lurcher', 0]], s: '' }
    ],
    hall: [
      { r: 'p_hall', e: [-5.9, 1.45, 5.3], e2: [-5.1, 1.5, 4.5], t: [.2, 4.3, -.6], f: 62, d: 6.4, dl: .9, snd: 'creak', none: 1, s: 'It had been a museum. When the city bought it for the police,\nnobody could find out how to get the planets down.' },
      { r: 'p_hall', e: [-2.9, 1.55, 4.0], e2: [-2.4, 1.5, 4.4], t: [.2, 1.25, 8.2], f: 46, d: 5.4, none: 1, snd: 'chain', s: 'There was a chain on the front doors, and behind the chain\neverything in the room that two men could lift.' },
      { r: 'p_hall', e: [1.1, 1.5, .5], e2: [.8, 1.45, .1], t: [-1.6, .7, -2.6], f: 42, d: 4.6, none: 1, snd: 'hiss', s: 'He had been told to report to the desk.' }
    ],
    kira: [
      { r: 'p_cells', e: [1.15, 1.52, -3.35], e2: [1.05, 1.5, -3.55], t: [-.55, 1.40, -4.5], f: 40, d: 6, dl: .7, snd: 'clank', fl: {}, who: [['kira', -.42, -4.5, 1.35, 'free', { talkT: 9 }], ['marcus', .72, -4.62, -1.5]], s: '“You’re very young,” she said. “Is there anybody else?”\nThere was not.' },
      { r: 'p_cells', e: [-.15, 1.38, 3.3], e2: [-.3, 1.38, 3.42], t: [-1.66, 1.16, 4.55], f: 38, d: 4.6, dl: .5, snd: 'pick', who: [['kira', -1.62, 4.5, 2.5, 'free', { npc: 0, own: { k: 'revolver', n: 6 }, eq: 'own' }], ['marcus', .55, 2.6, -.9]], s: 'She had the guard’s revolver before he had seen her look at it.' }
    ],
    dome: [
      { r: 'p_hall', e: [3.9, 1.5, 4.6], e2: [3.7, 1.5, 4.3], t: [-.6, 9.6, -.6], f: 62, d: 4.6, dl: .6, none: 1, snd: 'rotor', fl: { flash: 1 }, s: 'Something went over the roof, low down, without any lights on.' },
      { r: 'p_hall', e: [-4.6, .7, 4.8], e2: [-4.5, .7, 4.7], t: [0, 3.2, 0], f: 62, d: 1.9, dl: -2, none: 1, snd: 'smash', fl: { dome: 1, flash: 1, fallin: 1 }, cast: [['enforcer', 'idle', .82, .86, .2, 'enforcer', 0, 0, { fallin: 1, y: 11 }]], s: '' },
      { r: 'p_hall', e: [-2.1, .62, 3.7], e2: [-2.2, .9, 4.1], t: [0, 1.25, 0], f: 48, d: 6.2, dl: 1.5, none: 1, snd: 'groan', fl: { dome: 1 }, cast: [['enforcer', 'rise', .35, .45, -.55, 'enforcer', 0, 0, { t: .2, slow: .45 }]], s: 'It had been told to see that nobody was left to ask.' },
      { r: 'p_hall', e: [3.9, 2.1, 1.1], e2: [4.2, 2.2, .7], t: [7.1, 2.92, -1.1], f: 26, lit: [[5.9, 3.7, -.3, 3.0, [.62, .50, .34]]], d: 5.4, dl: .8, none: 1, snd: 'whisp', fl: { dome: 1 }, who: [['maya', 7.15, -1.15, -PI / 2 + .35, 'hush']], s: 'There was a child on the stairs.\nShe put one finger to her lips.' }
    ],
    line: [
      { r: 'p_hall', e: [3.4, 3.0, 5.0], e2: [2.9, 2.7, 4.5], t: [0, .4, .2], f: 50, d: 5.0, dl: .6, none: 1, snd: 'shutter', fl: { orrgo: 1 }, s: 'The star turned over, and the floor went down by itself,\none board after another, like somebody putting away a fan.' },
      { r: 'p_hall', e: [.5, 1.7, 3.6], e2: [.3, 1.6, 3.0], t: [0, -1.1, -.2], f: 52, d: 3.6, dl: .6, none: 1, snd: 'clank', fl: { orrgo: 1, floor: 1 }, s: 'There was a light on at the bottom.' }
    ],
    cold: [
      { r: 'n_cold', e: [-1.5, 1.2, 4.9], e2: [-1.3, 1.25, 4.6], t: [.1, 1.75, 8.8], f: 46, d: 4.8, dl: .9, none: 1, snd: 'slam', cast: [['enforcer', 'chase', .1, 7.9, PI, 'enforcer', .35, 0, { torn: 1 }]], s: 'It had come down the shaft by its hands.' }
    ],
    fall: [
      { r: 'n_cold', e: [3.3, 2.3, -.2], e2: [3.0, 2.2, -.5], t: [0, .2, -3.6], f: 52, d: 3.0, dl: .5, none: 1, snd: 'crack', fl: { hole: 1 }, s: 'It had been poured in a hurry.' },
      { r: 'n_cold', e: [1.55, .62, -4.75], e2: [1.45, .6, -4.7], t: [-.1, .42, -3.1], f: 46, d: 5.0, dl: .6, snd: 'creak', fl: { hole: 1, hcase: 1 }, lit: [[.45, .35, -3.0, 3.0, [.62, 1.05, .98]]], who: [['kira', .02, -2.98, 0, 'hang'], ['marcus', 0, -2.02, PI, 'work', { pose: 'grip', dur: 99 }]], s: '“Take the case,” she said.' }
    ],
    hand: [{ r: 'n_cold', black: 1, d: 5.6, dl: .8, snd: 'fall', s: '“You’re a nice boy,” she said. “You’ll get over it.”\nThen she let go.' }],
    case: [{ r: 'n_cold', black: 1, d: 5.6, dl: .8, snd: 'fall', s: 'It was lighter than he had expected.\nWhen he looked up there was nobody holding the other end.' }]
  },

  notes: {
    tanner: { t: 'Tanner’s pocket book', at: ['p_lock', -1.75, -3.1], opt: 1, when: F => F.tal === 'out', b: '12.05. Chief sends all the cars to the bridges. “Tell them to go home.” They were going home. That is what the bridges are for.\n\n15.30. Nobody left on the radio except Pruitt, who is singing.\n\n18.00. Chief puts a chain on the front with his own hands. There were people on the steps. He said that it was for their safety. He said it through the door.\n\n18.20. He goes down under the planets with four men in pale coats. The whole floor goes down, like a piano. I have worked here for nineteen years.\n\n18.25. It comes up again.\n\nHe has had the weights off that stand since June. One of them keeps his papers down. I know where another is, because I wrote the ticket for it: LOST PROPERTY, JUNE. It’s in the cage.\n\n19.50. New boy due at eight. I’ll go and do the door for him. It sticks.' },
    coffee: { t: 'Note by the coffee', at: ['p_break', -.62, -2.55], b: 'FRI. The kettle has gone again, so I have used the machine.\n\nSixteen cups since four o’clock. Everybody very kind about it.\n\nOkoro says that it tastes of pennies. I said that it always tastes of pennies.\n\nRourke’s dog would not drink out of his bowl. He pushed it all the way across the floor with his nose and sat down in front of it, so that Rourke should not have any either. Rourke thought that was funny.\n\nI don’t feel very well. I am going to sit in number two for a bit, with the door locked, until it goes off.\n\nDOT' },
    orr: { t: 'Card on the stand', at: ['p_hall', 1.10, 2.45], b: 'THE GREAT ORRERY\nGiven by public subscription, 1903\n\nThree of the worlds can be worked from here by hand, as soon as each of them has its weight in its cup.\n\nOne turn of the crank takes VENUS three hours round the clock, MARS two hours and SATURN one.\n\nThe pin will hold any one of them still while the others go round.\n\nWhen all three stand over the brass line the floor will open, and visitors may go down to the Rail Pavilion. Will they please stand back.\n\nThe arms are long, and they come lower than you would think. They do not stop for anybody.' },
    prop: { t: 'Evidence register', at: ['p_arms', 2.85, .9], b: 'THE CAGE. Signed for only.\n\n23 JUNE. One brass ball on a peg, yellow. Found by Dot in the Chief’s waste-paper basket. LOST PROPERTY. Nobody has come for it.\n\n19 AUG. One reel of film, one sprig of some plant, the property of T. BRANDT, medic. Collected by Aegis on the 20th. No receipt.\n\n15 OCT. One coat, one lipstick, three passports, the property of Miss K. VOSS. The same face in all of them, and three different names. Coat given back. It is cold down there.\n\nTHE KEY: in the crew safe, in the break room. The safe came with the museum, and there is a knack to it.' },
    cells: { t: 'Cell log', at: ['p_cells', -2.35, 4.75], b: '1   Me. Bitten, 16.10. I have put myself in. Would whoever reads this please leave the light on.\n\n2   DOT, from the front office. Poorly. Locked herself in, and passed me the key.\n\n3   VOSS, K., Miss. Asked the Chief how one gets downstairs. Held for the Chief.\n\nTANK   Five gentlemen off the Mill Street bus. Very quiet since teatime.\n\nThe frame works the way that it always did. Draw the bars that lie across the door you want, and only those; then turn the wheel. Draw one too many and you will let somebody else out as well. I have put this in writing because of last Christmas.\n\nOKORO' },
    water: { t: 'Complaints, water', at: ['p_squad', -3.9, .1], b: 'MON 11th. Mrs Ackerley, 9 Mill Street. Tastes of pennies.\nTUES. Eleven calls. Pennies.\nWED. The school. Nobody hungry at lunch.\nTHURS. Two hundred and six calls. Passed up to the Chief. Came back down with NO FURTHER ACTION, H.P.\nFRI, 06.00. No calls.\nFRI, 07.00. All of them.\n\nI have put a pin in the map for each, and they make a line. It is the line of the big main, from the river to the end of Mill Street. I have told the Chief that I am going to go and look at the end of it.\n\nB. COLE' },
    ledger: { t: 'The Chief’s other book', at: ['p_chief', -2.95, -1.4], b: 'JUNE. Ground rent, Aegis Bio-Corp: 4,000.\nJULY. The same.\nAUG. The same, and 2,000 for the medic.\nSEPT. 6,000. They would like to know how long it takes to shut three bridges.\nOCT. 20,000, and a place for one on the train.\n\nI have asked for two places. The other one is for the luggage.' },
    aegis: { t: 'Letter from Aegis', at: ['p_chief', 2.85, -1.45], b: 'AEGIS BIO-CORP\n14 October\n\nDear Harlan,\n\nYou will have heard by now that some of our work has got into the river. We had meant to do it in the spring, with notices.\n\nNobody is to leave until we have seen how it goes. Will you keep the cars at the bridges, and the front door shut?\n\nDr. Thorne has become attached to his results. Some people are coming tonight to collect them from him. Please let them use the floor. You may go down with them; there is a train.\n\nWe are also sending something to look after the building when you have gone. You need not leave a light on for it.' },
    team: { t: 'Orders, on a card', at: ['p_lift', -1.05, -5.6], b: '1. Go down.\n\n2. Dr. Thorne has two cases. Bring both.\n\n3. Dr. Thorne need not be brought.\n\n4. You will not be told what is in the cases.\n\n5. If either of them is broken, you need not come up.\n\n(In pencil:) He saw us through the glass. He has put the whole of the first one into his own arm. I do not think that he is Dr. Thorne any more. It went through Lund without slowing down.' },
    under: { t: 'To everybody below ground', at: ['n_ctrl', 3.0, 1.95], b: 'You will have noticed that the town is making a noise.\n\nPlease do not go up and look. Please do not telephone your families. They have had the water.\n\nThe train goes when its brakes are full. It takes the work first, then Dr. Thorne, and then staff, in the order in which they are paid.\n\nSTERILISE is two keys and one telephone call. It is set for the third day, at six in the morning. You will hear it if you are still here.\n\nThe people in the glass are quite comfortable.' },
    cold: { t: 'Card in the cold store', at: ['n_cold', -2.2, 8.45], b: 'THE ENFORCERS\n\nTo put one away, stand it in the ring in the floor, and open the cock on the nearest pillar. It takes about six seconds to stop. It does not last.\n\nA block hangs over each ring, for one that cannot be put away. The lever on the north wall lets go of whichever block has something cold under it.\n\nIt has never been needed.\n\nThe floor at that end was poured in a hurry. DO NOT DROP BOTH.' }
  },
  mine: {
    marcus: { at: ['p_lock', 3.25, -2.85], l: 'Look in your locker', t: 'Your locker', b: 'It sticks. You have to lift it, and kick it, and then it lets you in as if you had only to ask.\n\nThere is a clean shirt that is too big, and a torch, and a note from somebody called Dot, and a card with a picture of a policeman on it, the sort that one gives to small boys.\n\nYour mother has written in it. She says that your father would have said something now, and that she has been trying all week to think what.\n\nShe has put in a box of rounds. She says that she did not know what you put in a card.', give: ['rounds', 12] },
    kira: { at: ['p_chief', -2.95, .95], l: 'Look along the books', t: 'The Chief’s books', b: 'The Chief has four hundred books, and he has bought them by the yard. Somebody has dusted one shelf, and only one.\n\nThere is a draught round the edge of it, and it smells of river.\n\nKira has been in a good many offices that did not belong to her. There is always a shelf like that. She puts one finger on the back of it, and feels it give, and takes the finger away again.\n\nShe decides not to mention it. One ought to keep something for oneself.\n\nBehind the third volume of the county rates there are ten rounds and a hundred dollars. She leaves the hundred dollars.', give: ['rounds', 10] }
  },
  ev: [['tanner', 'Got Tanner in out of the rain'], ['tanfix', 'Did up Tanner’s arm'], ['safe', 'Had the knack of the crew safe'], ['cage', 'Took Venus out of the cage'], ['rack', 'Left one for whoever comes next'], ['clean', 'Opened one door, and no others'], ['kira', 'Let the lady out'], ['mars', 'Took the weight off the Chief’s papers'], ['elena', 'Passed something through the letter slot'], ['fuse', 'Found the one good fuse'], ['arms', 'Hit it with a planet'], ['line', 'Stood three worlds in a line'], ['floorup', 'Shut the floor after you'], ['wires', 'Gave the Undercroft its lights'], ['cold', 'Stopped it with cold, and a weight'], ['light', 'Turned the light round five corners'], ['wait', 'Held the train'], ['mine', 'Found something only you would notice'], ['hold', 'Held a door against them'], ['hide', 'Hid with something in the room'], ['mix', 'Made something out of two things'], ['help', 'Lifted somebody off the floor'], ['notes', 'Read everything'], ['all', 'Everybody onto the train']],
  hides: { p_squad: [[4.75, -3.95, 'down behind the glass', .2]], p_lift: [[1.95, -5.98, 'behind the truck', 0]], p_train: [[4.12, -11.0, 'behind the crates', 0]] },
  locks: {
    yard: { msg: () => G.flags.tal ? 'The frame has bent round it. Nobody is going out by that again, and nothing is coming in.' : 'The rain has got into the frame. Tanner has his whole weight on it.' },
    arms: { key: 'armkey', msg: 'ARMORY. Steel, and a good lock. Tanner has the key on his ring, with a red tag.' },
    back: { msg: 'Bolted, on the other side. Somebody has written on it in chalk: knock.' },
    chief: { key: 'chiefkey', pick: 6, pry: 1, msg: () => { const k = kira_(); if (k && k.ctl === 'ai' && able(k) && k.room === 'p_hall') { G.v.kpick = G.t; after(.9, 'sayP', k.i, 'Stand in front of me, would you? I’m shy.', 2.6); } return 'OFFICE OF THE CHIEF. Locked. The lock is new, and the door is old.'; } },
    orrery: { msg: 'It is a floor.' },
    lifttop: { msg: () => G.flags.ridden ? 'The shaft goes up into the dark. There is no lift in it.' : G.flags.called ? 'You can hear it. It is in no hurry.' : 'A gate, and behind it a shaft. There is a slot for a card, and a red lamp.' },
    liftfoot: { msg: 'Not while it is moving.' },
    cold: { when: () => !!G.flags.netpow, msg: 'COLD STORE. It is as thick as a mattress, and it opens by motor. There is no current.' },
    light: { msg: 'Steel, and the height of the tunnel. There is no handle. Beside it is a table with little mirrors on it, and one of them has been taken away.' },
    hang: { msg: 'HANGING STORE. It is bolted on the other side. Something in there is going round and round on a hook.' },
    ward: { msg: 'OBSERVATION. Locked. There is light under it, and it is the yellow of four in the afternoon, in June.' },
    plat: { msg: 'FREIGHT. Shut, from the other side, and there is a good deal of freight leaning on it.' },
    books: { msg: 'It is a shelf.' }
  },

  posts: {
    p_orr: benchPost('p_orr', { room: 'p_hall', x: 1.70, z: 2.86, yaw: PI, name: 'The brass stand', pose: 'use', r: 1.2, brave: 1.5, snd: 'clank', ok: F => wIn_(F) > 2 && !F.orrgo && !F.below, label: 'Turn the planets' }),
    p_bars: benchPost('p_bars', { room: 'p_cells', x: -1.5, z: 2.4, yaw: PI, name: 'The lever frame', pose: 'use', r: 1.15, brave: 1.4, snd: 'clank', ok: F => !F.cell3, label: 'Work the levers' }),
    p_safe: benchPost('p_safe', { room: 'p_break', x: 2.36, z: -1.25, yaw: PI / 2, name: 'The crew safe', pose: 'low', r: 1.1, brave: 1.4, snd: 'latch', ok: F => !F.safe, label: 'Kneel down to the crew safe', alt: (F, V, p) => [p.own.k === 'picks' && ['picks', 'Slip a wire past the bars']], use(p, k) { if (k !== 'picks' || p.own.k !== 'picks') return; Post.leave(p); Act.work(p, 13, 'h_picksafe', [], { pose: 'low', snd: 'pickl' }); } }),
    n_wires: benchPost('n_wires', { room: 'n_ctrl', x: -1.12, z: .04, yaw: PI, name: 'The torn cable', pose: 'use', r: .95, brave: 1.3, snd: 'switch', ok: F => F.power3 && !F.netpow, label: 'See to the torn cable' }),
    n_light: benchPost('n_light', { room: 'n_spine', x: 1.60, z: -11.72, yaw: PI / 2, name: 'The table of mirrors', pose: 'turn', r: .95, brave: 1.3, snd: 'switch', ok: F => F.blamp && F.bmir && !F.light, label: 'Turn the little mirrors' }),
    /* the one lever in the lift, which has to be held */
    lever: { room: 'p_cage', x: -1.02, z: -1.78, yaw: -PI / 2, name: 'The lever', pose: 'key', r: 1.15, brave: 1.3, snd: 'clank', order: 1, ok: F => F.liftin && !F.ridden, label: 'Hold the lever', hold: (F, V) => V.ride > 0 ? `${Math.round(clamp(V.ride / RIDE_, 0, 1) * 9) * 20} feet down. Hold it` : 'Hold it' },
    /* nineteen years, and he cannot stand coffee */
    tanner: { room: 'p_lock', free: 1, panel: 'ask', pose: 'talk', snd: 0,
      view(F, V, p) {
        const o = [], h = Bag.find(p, 'bandage'); if (!F.ta_what) o.push(['what', '“What happened?”']); if (!F.ta_where) o.push(['where', '“Where is everybody?”']); if (!F.ta_out) o.push(['out', '“How do we get out?”']); if (!F.tanfix) o.push(['fix', 'Do up his arm', h < 0, h < 0 ? 'you have no dressing' : '']);
        o.push(['leave', 'Let him rest']); return { t: 'Sergeant Tanner', b: V.taSay || '“You’re Hale,” he says. “You’re ten minutes late. It’s all right. There’s nobody to mind.”', o };
      },
      hand(p, k) {
        const F = G.flags, V = G.v, n = npc('tanner'); if (!n) return Post.leave(p); const s = t => { V.taSay = t; const q = t.match(/“[^”]*”/g); say(n, (q ? q.join(' ') : t).replace(/[“”]/g, ''), 3.6); }; if (k === 'leave') return Post.leave(p);
        if (k === 'fix') { const i = Bag.find(p, 'bandage'); if (i < 0) return; if (!p.inv[i].n || --p.inv[i].n <= 0) p.inv[i] = null; F.tanfix = 1; mark('tanfix'); p.sc.helped++; sfx('use', p, .8); return s('You do it the way that they showed you, and he lets you. “That’s neat,” he says. “You’ll be all right.”'); }
        F['ta_' + k] = 1; after(.1, 'goal_');
        if (k === 'what') return s('“It was in the coffee. I can’t stand coffee.” He thinks about that. “Nineteen years they’ve been on at me about it.”');
        if (k === 'where') return s('“Dobbs had the desk. Okoro’s down with the cells. The rest went to the bridges at noon, and the radio was full of them, and then it wasn’t.”');
        if (k === 'out') return s('“Chief chained the front at six. Then he went down under the planets, with some men in pale coats. The whole floor goes down. I saw it.” He shuts his eyes. “It wants three little weights, on the brass stand. He took them off in June. One’s on his desk, keeping his papers down. One I wrote a ticket for. It’s in the cage.”');
      } },
    /* the third bar down */
    kira: { room: 'p_cells', free: 1, panel: 'ask', pose: 'talk', snd: 0,
      view(F, V, p) { const o = []; if (!F.ki_who) o.push(['who', '“Who are you?”']); if (!F.ki_did) o.push(['did', '“What did you do?”']); if (!F.ki_how) o.push(['how', '“How do I open this?”']); o.push(['leave', '“Wait here.”']); return { t: F.ki_who ? 'Kira Voss' : 'A lady in cell three', b: V.kiSay || '“You took your time,” she says. She is standing well back from the bars, with her coat buttoned, as if it were a platform and you were the train.', o }; },
      hand(p, k) {
        const F = G.flags, V = G.v, n = npc('kira'); if (!n) return Post.leave(p); const s = t => { V.kiSay = t; const q = t.match(/“[^”]*”/g); say(n, (q ? q.join(' ') : t).replace(/[“”]/g, ''), 3.6); }; if (k === 'leave') return Post.leave(p); F['ki_' + k] = F.ki_any = 1; after(.1, 'goal_');
        if (k === 'who') return s('“Kira Voss. I’m looking for my boyfriend. I was told that he might be down here. As it turns out, they meant in here.”');
        if (k === 'did') return s('“I asked how one gets downstairs.” She has something small in her hand, and she is turning it over. “Your Officer Okoro gave me my coat back, because it was cold. He was the only one who was kind. He is in the next cell but one.”');
        if (k === 'how') return s('“There’s a frame round the corner, by the guard’s desk. Four levers. Mine is the third bar down. Mind the others: they are not as patient as I am.”');
      } },
    /* ten minutes in the rain, looking at a chain */
    front: { room: 'p_hall', x: -.05, z: 6.28, yaw: 0, name: 'The front doors', panel: 'ask', pose: 'talk', r: 1.3, brave: 2.2, snd: 0, ok: (F, V) => V.knock > 0, label: 'Answer the door',
      view(F, V, p) {
        const o = [], a = Bag.find(p, 'rounds'), b = Bag.find(p, 'bandage'); if (!F.el_chain) o.push(['chain', '“The door’s chained.”']); if (!F.el_who) o.push(['who', '“Who are you?”']); if (!F.el_back) o.push(['back', '“There’s a fire escape, at the back.”']);
        if (!F.gave) { o.push(['rounds', 'Pass her ten rounds through the letter slot', a < 0, a < 0 ? 'you have none loose' : '']); o.push(['bandage', 'Pass her a dressing through the letter slot', b < 0, b < 0 ? 'you have none' : '']); }
        o.push(['leave', 'Leave the door']); return { t: 'Somebody at the front door', b: V.elSay || '“Hello? Is there anybody in there? I can see a light.” It is a woman’s voice, and it is out of breath.', o };
      },
      hand(p, k) {
        const F = G.flags, V = G.v, s = t => { V.elSay = t; const q = t.match(/“[^”]*”/g); if (q) voice('Elena', q.join(' ').replace(/[“”]/g, ''), 4); }; F.elena = 1; V.knock = Math.max(V.knock, 25); if (k === 'leave') return Post.leave(p);
        if (k === 'rounds' || k === 'bandage') { const i = Bag.find(p, k); if (i < 0 || F.gave) return; const t = p.inv[i]; if (k === 'rounds' && t.n > 10) t.n -= 10; else if (k === 'bandage' && t.n > 1) t.n--; else p.inv[i] = null; F.gave = k; mark('elena'); p.sc.shared++; sfx('pick', p, .7); return s('“Thank you. Is this your first night?” she says. “I can see your shoes. They’re very clean.”'); }
        F['el_' + k] = 1;
        if (k === 'chain') return s('“I know. I’ve been looking at it for ten minutes.”');
        if (k === 'who') return s('“Elena. I’m looking for my brother. Theo Brandt. He’s a medic. You people have had his picture on your wall since August.”');
        if (k === 'back') return s('“There are about thirty of them standing on it.” She thinks. “I’ll find something. I’m quick.”');
      } },
    /* three holders, and one good fuse */
    h_fuse: { room: 'p_break', x: -1.15, z: 2.30, yaw: 0, name: 'The fuse board', panel: 'ask', pose: 'use', r: 1.15, brave: 1.5, snd: 'switch', ok: F => F.surge && !F.fuse, label: 'Look at the fuse board', cam: { p: [-.05, 1.62, 1.55], t: [-1.15, 1.30, 2.95], f: 42, r: 2 },
      view(F, V, p) {
        const h = !!holder(p, 'pfuse'), o = []; if (!F.shutgone && h) o.push(['shut', 'Put it in SQUAD ROOM, SHUTTERS']); if (!F.tankout && h) o.push(['cell', 'Put it in CELL BLOCK, GATES']); o.push(['leave', 'Leave it']);
        return { t: 'The fuse board', b: h ? 'There is one good fuse, and there are two places for it. Whichever of them goes without is going to let go of what it is holding.' : 'Every fuse on the board has gone, and two of them have taken the paint with them. SQUAD ROOM, SHUTTERS. CELL BLOCK, GATES. They are holding by habit.\n\nThe radio in the squad room has one of the same size in the back of it. There was still a light on it.', o };
      },
      hand(p, k) { const F = G.flags; if (k === 'leave') return Post.leave(p); const h = holder(p, 'pfuse'); if (!h || F.fuse) return; spend(h, 'pfuse'); F.fuse = k; mark('fuse'); sfx('switch', p, 1.2); sfx('power', p, .7); Post.leave(p); tell(p, k === 'shut' ? 'Behind the wall something takes up the weight of the shutters again. The gates downstairs will have to look after themselves.' : 'Down below you the bars go home, one after another. The shutters in the squad room will have to look after themselves.', 5); haleGoal(); } },
    /* he has been running, and then sitting down */
    phone: { room: 'p_lift', x: -2.05, z: -2.62, yaw: -PI / 2 - .35, name: 'The telephone', panel: 'ask', pose: 'phone', r: 1.25, brave: 1.6, snd: 'pick', ok: (F, V) => V.ring > 0 || F.pike === 1, label: 'Answer the telephone',
      view(F, V, p) { const o = []; if (!F.pk_where) o.push(['where', '“Where are you?”']); if (!F.pk_did) o.push(['did', '“What did you do?”']); if (!F.pk_out) o.push(['out', '“How do we get out?”']); o.push(['leave', 'Put it down']); return { t: 'The Chief', b: V.pkSay || '“Who’s that? Is that the new boy?” It is the Chief. He sounds as if he had been running, and then sitting down.', o }; },
      on() { G.flags.pike = 1; G.v.ring = 0; }, off() { G.flags.pike = 2; sfx('clank', G.party[0], .4); },
      hand(p, k) {
        const F = G.flags, V = G.v, s = t => { V.pkSay = t; const q = t.match(/“[^”]*”/g); if (q) voice('Chief Pike', q.join(' ').replace(/[“”]/g, ''), 4.4); }; if (k === 'leave') return Post.leave(p); F['pk_' + k] = 1;
        if (k === 'where') return s('“In the gallery. I’m on my way back up. There’s a girl somewhere in the building, with a thing round her neck. If you see her, you hold on to her. That’s an order, son.”');
        if (k === 'did') return s('“I kept the bridges shut. I kept the front door shut. I did everything that they asked me to, and they have gone without me.” You can hear water, where he is. “They were very polite about it.”');
        if (k === 'out') return s('“There’s a train. It doesn’t go until its brakes are full. Don’t you let it go without me.” He laughs, and it turns into something else. “I’ve got the luggage.”');
      } },
    /* about four megabytes */
    kterm: { room: 'n_ctrl', free: 1, panel: 'ask', pose: 'talk', snd: 0,
      view(F, V, p) { const o = []; if (!F.kt_what) o.push(['what', '“What are you doing?”']); if (F.kt_what && !F.kt_boy) o.push(['boy', '“There is no boyfriend.”']); if (!F.kt_water) o.push(['water', '“You knew about the water.”']); o.push(['leave', 'Leave her to it']); return { t: 'Kira Voss', b: V.ktSay || 'She has found the only screen that works, and she is reading it faster than anybody reads.', o }; },
      hand(p, k) {
        const F = G.flags, V = G.v, n = kira_(); if (!n || n.room !== 'n_ctrl') return Post.leave(p); const s = t => { V.ktSay = t; const q = t.match(/“[^”]*”/g); say(n, (q ? q.join(' ') : t).replace(/[“”]/g, ''), 3.8); }; if (k === 'leave') return Post.leave(p); F['kt_' + k] = 1;
        if (k === 'what') return s('“Looking for my boyfriend.” She does not turn round. “He is in here somewhere. He is about four megabytes.”');
        if (k === 'boy') return s('“There was a man called Adrian,” she says. “He was a customer. He wanted a little bottle out of a very cold room, and he was going to be extremely grateful.” She switches the screen off. “I’m only telling you because you asked nicely.”');
        if (k === 'water') return s('“I knew that there was going to be a trial. It said the spring, in the paper I had.” For the first time she looks her age. “It said that there would be notices.”');
      } }
  },
  waits: (F, V) => !!F.air && !(V.waitT > 0) && G.party.some(a => a.ctl === 'ai' && able(a) && a.room === 'p_train'),
  map: { p_hall: [0, 0, 8.5, 8.5], p_lock: [-7.05, 1.6, 5, 3.5], p_yard: [-9.0, 7.7, 8.5, 5.5], p_arms: [-6.8, -2.7, 4.5, 3.5], p_cells: [-12.1, 1.3, 3.5, 6.5], p_break: [-.9, 6.6, 3.5, 3], p_squad: [-3.2, -6.9, 7, 4.5], p_chief: [2.9, -6.2, 3.5, 3], p_lift: [7.6, 1.5, 3, 8], p_cage: [7.6, -4.2, 1.9, 2.4], n_spine: [13.0, -1.2, 3, 13], n_ctrl: [8.9, 8.1, 6, 4], n_cold: [18.5, -4.7, 7, 9], p_train: [18.3, 5.9, 4.5, 11] },
  ways: [['p_yard', 'p_lock'], ['p_lock', 'p_hall'], ['p_hall', 'p_arms'], ['p_arms', 'p_cells'], ['p_cells', 'p_break'], ['p_hall', 'p_break'], ['p_hall', 'p_squad'], ['p_hall', 'p_chief'], ['p_hall', 'p_lift'], ['p_lift', 'p_cage'], ['p_cage', 'n_spine'], ['n_spine', 'n_ctrl'], ['n_spine', 'n_cold'], ['n_spine', 'p_train']],
  mix: set => G.flags.seen_n_spine ? ['walker', 'walker', 'walker', ...(set ? ['loper'] : [])] : ['walker', 'walker', 'walker', 'walker', 'walker', ...(set > 1 ? ['lurcher'] : [])],
  calm: () => { const F = G.flags; return !F.hall || !!F.seen_p_lift && !F.seen_n_spine || !!F.coldboss && !F.coldend || !!F.seen_p_train; },
  blocks(r, F) {
    const V = G.v; if (r === 'p_hall') return F.orrgo ? [[-1.46, -1.46, 1.46, 1.46, .2, 1.46]] : null;
    if (r === 'p_cells' && V.cd) return CELL.map((c, i) => V.cd[i] < .7 ? barred(c.x, c.a, c.b) : 0).filter(Boolean);
    if (r === 'n_cold') { const o = []; if (F.hole) o.push([HOLE_[0] - 1.25, HOLE_[1] - 1.0, HOLE_[0] + 1.25, HOLE_[1] + 1.0, .2]); for (const i of [0, 1]) if (F['blk' + i] && !F.hole) { const [x, z] = jetAt(i); o.push([x - .62, z - .62, x + .62, z + .62, 1.1]); } return o.length ? o : null; }
    return null;
  },

  /* what lies where, and who is standing over it */
  setup(D, rg) {
    for (let i = 0; i < 3; i++) rg(); const V = G.v, F = G.flags, alt = a => D.set < 1 ? a[0] : a[Math.floor(rg() * a.length)], am = n => Math.max(1, Math.round(n * D.loot)), W = (ty, r, x, z, o = {}) => newFoe(ty, r, x, z, { y: Stage.ht(Stage.get(r), x, z), ...o }), m = mob(), two = G.party.length > 1;
    Object.assign(V, { exit: 'p_train', quiet: 0, vr: .25, vanT: 0, yd: 0, ydT: hDoorT_(), cd: [0, 0, 0, 0], cdn: 0, or: Bench.lay('p_orr').s0.slice(), orl: 0, orD: undefined, nh: [-99, -99], bk: [0, 0], tz: 0, ride: 0, airT: 0, knock: 0, ring: 0, waitT: 0 }); F.power3 = 1; for (const i of [1, 2, 4, 5]) F['dark' + i] = 1; if (two) F.kfirst = F.kira = 1;
    newNpc('tanner', 'p_yard', -5.72, 4.93, 0, 'work', { pose: 'push', dur: 1e9, pace: 1.5 }); newNpc('maya', 'p_hall', 7.15, -1.15, -PI / 2, 'gone', { talk: 0 }); if (!two) newNpc('kira', 'p_cells', -1.02, -4.5, PI / 2, 'free');
    /* the street, at the gate */
    for (const [x, z, k] of [[8.92, -2.55, 'w_townA'], [8.97, -1.95, 'w_townC'], [8.90, -1.45, 'w_townE'], [8.95, -.85, 'w_townB'], [8.90, -.30, 'w_townD'], [9.65, -1.6, 'w_townF'], [9.7, -.7, 'w_townA']]) newFoe('walker', 'p_yard', x, z, { look: k, pen: 1, push: 1, sleep: 1, yaw: -PI / 2 });
    W('walker', 'p_yard', 2.15, -2.9, { look: 'w_copA', st: 'slump', sleep: 1, yaw: -1.2, pace: .72, car7: 1 }); if (D.set > 1) W('walker', 'p_yard', 5.3, -2.6, { look: 'w_copB', st: 'slump', sleep: 1, yaw: -1.9, pace: .7, car7: 1 });
    /* the station */
    W('walker', 'p_lock', 3.3, 1.0, { look: 'w_copB', st: 'slump', sleep: 1, yaw: -2.2, pace: .66 });
    W('walker', 'p_hall', -1.75, -1.95, { look: 'w_copA', st: 'slump', sleep: 1, yaw: .4, pace: .7 }); W('walker', 'p_hall', -5.4, -3.2, { look: 'w_townB', yaw: .9, pace: .6 }); if (m || D.set) W('walker', 'p_hall', 3.4, -4.6, { look: 'w_townD', yaw: 2.2, pace: .64 });
    W('walker', 'p_arms', -2.7, .5, { look: 'w_copB', yaw: 1.4, pace: .6 }); if (two || m) W('walker', 'p_arms', .8, 2.2, { look: 'w_townD', st: 'slump', sleep: 1, yaw: PI, pace: .7 });
    for (const [c, x, z, k] of PENS_) newFoe('walker', 'p_cells', x, z, { look: k, pen: 1, push: 1, sleep: 1, cell: c, yaw: c > 2 ? -PI / 2 : PI / 2, pace: rr(.62, .8) });
    SQUAD_.forEach(([x, z, y, k], i) => W('walker', 'p_squad', x, z, { look: k, st: 'seat', sleep: 1, yaw: y, desk: i + 1, pace: .66 })); W('walker', 'p_squad', COLE_[0], COLE_[1], { look: COLE_[3], st: 'seat', sleep: 1, yaw: COLE_[2], cole: 1, pace: .74 }); W('walker', 'p_squad', 3.6, .9, { look: 'w_townE', yaw: -1.9, pace: .6 });
    /* under it */
    W('walker', 'p_lift', -1.15, -1.1, { look: 'w_mercB', st: 'slump', sleep: 1, yaw: 1.1, pace: .8 }); W('walker', 'n_spine', -1.3, 3.2, { look: 'w_docA', yaw: .3, pace: .6 }); W('walker', 'n_spine', 1.1, -5.4, { look: 'w_docB', st: 'slump', sleep: 1, yaw: -1.2, pace: .66 }); if (D.set) W('loper', 'n_spine', -.6, -9.4, { st: 'slump', sleep: 1, yaw: .2 });
    W('walker', 'n_cold', -5.1, 2.4, { look: 'w_docA', st: 'slump', sleep: 1, yaw: 1.6, rime: .85, pace: .5 }); if (two || m) W('walker', 'n_cold', 5.0, -1.9, { look: 'w_docB', st: 'slump', sleep: 1, yaw: -1.6, rime: .85, pace: .5 }); W('walker', 'p_train', 2.1, -8.4, { look: 'w_merc', st: 'slump', sleep: 1, yaw: -2.2, pace: .8 });
    if (D.set > 1 && two) for (const R_ of ['p_hall', 'p_squad', 'n_spine'].slice(0, D.set)) { const [x, z] = spot(R_, 2.6); W('walker', R_, x, z, { yaw: rg() * TAU, pace: .6 + rg() * .3 }); }

    /* what there is to carry */
    put('p_yard', -2.2, 3.9, 'rounds', am(6)); put('p_yard', 6.6, -3.2, 'powder', 1);
    put('p_lock', -2.8, .5, 'rounds', am(6), .47); put('p_lock', 1.5, -1.6, 'bandage', 1, .47); put('p_lock', .25, 3.2, 'powder', 1, .43);
    put('p_hall', -5.05, 4.85, 'rounds', am(8), .47); put('p_hall', -1.4, -3.55, 'card', [2, 2, 1, 1][D.set], 1.10); put('p_hall', 1.1, -3.6, 'rounds', am(6), 1.10); put('p_hall', -.9, -7.3, 'shells', am(4)); if (D.set < 2) put('p_hall', 6.9, 3.1, 'bandage', 1); put('p_hall', -6.5, -3.85, 'powder', 1); /* for whoever goes right round */
    put('p_break', .9, .1, 'bandage', 1, .76); put('p_break', 1.5, -2.5, 'rounds', am(8), .92); put('p_break', -.1, .45, 'alcohol', 1, .76); put('p_break', -3.0, 2.4, 'powder', 1, .76);
    put('p_arms', 3.2, 2.35, 'shells', am(4), 1.07); put('p_arms', -2.6, 1.85, 'crowbar', 1, .76); put('p_arms', -2.5, -2.72, 'powderr', 1, .47); put('p_arms', -3.75, 2.75, 'rounds', am(8), .92);
    put('p_cells', -2.35, 4.35, 'rounds', am(6), .77); put('p_cells', 2.75, 5.3, 'bandage', 1, .47); put('p_cells', 3.1, -5.8, 'powder', 1, 1.15);
    put('p_squad', -1.2, -.35, 'rounds', am(8), .77); put('p_squad', 2.5, -.9, 'shells', am(4), .77); put('p_squad', 6.6, 2.62, 'tonic', 1, .80); put('p_squad', -6.1, 4.0, 'powderr', 1, 1.38); put('p_squad', -4.6, -1.2, 'powder', 1, .77); put('p_squad', 5.35, -2.95, 'rounds', am(6), .77);
    put('p_chief', -2.35, -1.45, 'mars', 1, .775); put('p_chief', -1.7, -1.5, 'rounds', am(6), .78); put('p_chief', -.9, 2.65, 'bandage', 1); if (D.set < 3) put('p_chief', -1.8, 2.72, 'salve', 1, 1.10);
    put('p_lift', 1.28, -4.35, 'shells', am(4), .405); put('p_lift', -2.45, 5.4, 'rounds', am(10), .72); put('p_lift', -2.1, .9, 'rounds', am(8)); put('p_lift', 2.0, .4, 'bandage', 1);
    put('n_spine', -2.5, 11.3, 'bandage', 1, .80); put('n_spine', 2.45, -10.1, 'rounds', am(10), .48); put('n_spine', -2.7, 5.0, 'powderr', 1, .47); put('n_ctrl', -3.3, 2.3, 'card', 1, .84); put('n_ctrl', -4.4, 2.35, 'bandage', 1, .84); put('n_ctrl', 2.5, 2.35, 'rounds', am(10), .84); put('n_ctrl', 3.75, 2.35, 'heavy', am(2), .846);
    put('n_cold', -4.5, -6.7, 'shells', am(5), .84); put('n_cold', 5.0, 7.5, 'heavy', am(3), .62); put('n_cold', .2, 2.0, 'rounds', am(8), .94); put('n_cold', 5.9, 3.6, 'bandage', 1);
    put('p_train', 4.25, -7.4, 'rounds', am(12), .46); put('p_train', 4.25, 8.4, 'shells', am(5), .46); put('p_train', 3.0, 10.25, 'bandage', 1, .84); put('p_train', 2.75, -12.2, 'powder', 1, .82); put('p_train', 4.0, 6.0, 'rounds', am(8), .90); if (D.set < 2) put('p_train', .1, 11.5, 'tonic', 1, .72);
    haleGoal(); after(1.3, 'voice', 'Tanner', two ? 'Hale! Both of you! Over here. Mind the van.' : 'Hale! Over here. Mind the van.', 3.5);
  },

  talk(p, n) {
    const F = G.flags; p.yaw = Math.atan2(n.x - p.x, n.z - p.z);
    if (n.id === 'tanner') { if (n.room === 'p_yard') return say(n, F.ydoor ? 'In. In! What are you waiting for?' : 'Not now, son. Keep them off me.', 3); if (!F.akey) { F.akey = 1; sfx('pick', p, .8); gift_(p, 'armkey'); G.v.taSay = 'He is holding something out before you have sat down. It has a red tag on it. “Armoury,” he says. “You’ll want it.”'; say(n, 'Armoury. You’ll want it.', 3); after(.1, 'goal_'); } return Post.take(p, 'tanner'); }
    if (n.id === 'kira') { F.ki_any = 1; after(.1, 'goal_'); return Post.take(p, 'kira'); }
  },

  step: (dt, F, V) => haleStep_(dt, F, V),

  on(ev, a, b, c) {
    const F = G.flags, V = G.v, hum = a && a.person && (a.ctl !== 'ai' || !humans().length);
    if (ev === 'enter') {
      if (a.room === 'p_hall' && !F.hall) return hum ? Late.h_hall() : 0;
      if (a.room === 'p_hall' && hum && !F.knocked && !F.dome && (F.cageo || F.kira && !F.kfirst || F.safe)) { F.knocked = 1; V.knock = 52; V.knN = 2.2; }
      if (a.room === 'p_lift' && !V.downT && hum) { V.downT = G.t; V.ringT = 7; }
      if (a.room === 'p_squad' && hum && V.sqT === undefined) V.sqT = 0;
      if (!hum || F['in1_' + a.room]) return haleGoal(); F['in1_' + a.room] = 1;
      const s = { p_lock: '', p_break: 'Somebody has left the coffee on. There is a trunk, and a clock for the cards.', p_arms: 'A rack for five guns, and one gun in it.', p_cells: 'It is quiet down here. It is the sort of quiet that is being kept.', p_squad: 'They were at their desks. They are still at their desks.', p_chief: 'It is warm in here, and somebody has packed.', p_lift: 'The rain stops at the edge of the floor. Under it everything is very clean, and there are dead men on it.', p_cage: 'There is one lever, and you have to hold it.', n_spine: 'A long way down. Somebody has painted the walls, to make it feel like somewhere.', n_ctrl: 'Behind the glass there are rows and rows of lights, and in each light there is somebody folded up.', n_cold: 'Cold enough to hurt your teeth.', p_train: 'A railway station. It is not on any map, and it says so.' }[a.room]; if (s) tell(a, s, 5); haleGoal();
    }
    if (ev === 'pick') {
      const k = b && b.k; if (HWR_.includes(k) && !F['g_' + k]) { F['g_' + k] = 1; if (k === 'mars') mark('mars'); if (k === 'venus') mark('cage'); if (hum) tell(a, { venus: 'Brass, on a peg, and yellow. It still has the ticket on it.', mars: 'It has been keeping a railway timetable flat. Only one of the times is underlined.', saturn: 'The ring is dented, as if somebody had been biting it.' }[k], 4); }
      if (k === 'scard') F.scard = 1; if (k === 'armkey') F.akey = 1; if (k === 'pfuse' && hum) tell(a, 'Porcelain, and as long as your finger. It is still warm.', 3.5); if (HWR_.includes(k) || k === 'scard' || k === 'smirror' || k === 'armkey') after(.05, 'goal_');
    }
    if (ev === 'bossDown' && a && a.ty === 'enforcer') {
      V.enfN = (V.enfN || 0) + 1; const k = V.enfN === 1 ? 'longmag' : V.enfN === 2 ? F.rtaken ? 'longtube' : 'heavy' : V.enfN === 3 ? 'heavy' : 0; if (k) { drop(a.room, a.x + .5, a.z + .35, k, k === 'heavy' ? Math.max(1, Math.round(3 * DF().loot)) : 1); for (const q of us_()) if (q.room === a.room) tell(q, V.enfN === 1 ? 'It goes down on one knee, and stays there. Something falls out of its coat.' : 'It goes down. There is always something else in that coat.', 4); } else for (const q of us_()) if (q.room === a.room) tell(q, 'It goes down. It does not seem to mind.', 3);
    }
    if (ev === 'bossUp' && a && a.ty === 'enforcer') for (const q of us_()) if (routeLen(q.room, a.room) < 3) tell(q, 'It gets up, and does up its coat.', 2.5);
    if (ev === 'bossDead' && a && a.ty === 'enforcer') { F.enfdead = 1; if (F.coldboss && !F.coldend) { V.coldT = G.t; for (const q of us_()) if (q.room === a.room) tell(q, 'It goes down, and this time nothing in it starts again.', 4); } }
  },

  choice(id, k, p) {
    const F = G.flags, V = G.v;
    if (id === 'tanner') return hTanner_(k, p || G.party[V.tnI] || us_()[0]);
    if (id === 'fall') return hFell_(k, p || marc_() || us_()[0]);
    if (id === 'wait') { const q = p || us_()[0]; F.train = k; if (k === 'wait') { V.waitT = hWaitT_(); mark('wait'); voice('Elena', 'You’re sure? All right. All right. We’re coming.', 4); } else { V.waitT = 0; tell(q, 'You say that you are sorry. You do not think that you had your thumb on the button.', 5); } haleGoal(); }
  },
  outro: F => [F.train === 'go' ? { r: 'p_train', e: [.7, 1.25, -4.9], e2: [1.0, 1.3, -5.3], t: [3.5, .95, -7.7], f: 40, d: 9.5, dof: 3.6, dk: .5, snd: 'engine' } : { r: 'p_train', e: [1.7, 1.25, -5.9], e2: [1.3, 1.3, -5.5], t: [-1.1, 1.0, -2.75], f: 40, d: 9.5, dof: 3.6, dk: .5, snd: 'drip' }],
  ending(n, F) {
    const m = who_('marcus'), k = who_('kira'), V = G.v; if (!(m && m.saved)) return ['Three passports', 'There is one seat in the cab, and she is in it. She has three passports in her lap, and she is looking from one to another, as if one of them might have something to say.\n\nHe was ten minutes late on his first night, and he had stopped to help everybody. She puts the passports away, and turns the lamp down, and waits.'];
    const e = F.fell ? F.fell === 'case' ? '\n\nThere is a case on the seat beside him. He could have had hold of something else.' : '\n\nHis hand still has the marks of her fingernails in it. She did not hold on very hard.' : k && k.saved ? '\n\nMiss Voss has said that she will look at the other car. He gives her ten minutes, and then he goes and looks at the other car.' : '';
    return F.train === 'go' ? ['Forty yards', 'He let the brakes off, and then he put them on again. It was forty yards. It felt a great deal longer.\n\nHe has gone back down the platform with the lamp, and he is sitting where he can see the door.' + e] : ['Twenty to eleven', 'He has turned the lamp in the cab down low, and he sits on a box by the open car with ' + (m.inv.some(i => i && /^riot/.test(i.k)) ? 'the gun' : 'his stick') + ' across his knees, and looks at the door at the end of the platform.\n\nIt is twenty to eleven. It is still his first night.' + e];
  },
  coda(F, V, won) {
    if (!won) return ['Somebody in an office at Westbridge moves a pin on a map.']; const o = ['It is a goods train. It has been loaded by somebody who was told what to do if only one car would fit.'];
    o.push(F.tal === 'out' ? 'There is a ring of keys in his pocket, and one of them is for a door that sticks.' : F.tanfix ? 'In the break room Sergeant Tanner has got the kettle going. He is making tea.' : 'In the locker room Sergeant Tanner has stopped looking at the door.');
    o.push(F.rtaken ? 'The rack in the armoury is empty. Somebody is going to look at it.' : 'There is one gun in the rack in the armoury, and nobody has signed for it.');
    o.push(F.enfdead || F.blk0 && F.blk1 ? 'What came through the roof is lying under a good deal of concrete, and it is getting warm again.' : 'Something is walking about in the cold, from one end to the other, and it has begun to try the doors.');
    o.push(F.gave === 'rounds' ? 'A bicycle courier has ten rounds in her jacket pocket, and nothing to fire them out of. She has decided to be pleased about it.' : F.gave ? 'A bicycle courier has a police dressing round her hand, and she has got a window open.' : F.elena ? 'A bicycle courier is going round the building, trying the windows. She is counting them.' : 'Nobody answered the front door.'); return o;
  },
  /* a night that was lost never happened: whoever comes after it finds what the last good one left */
  tale: (F, V, won) => !won ? {} : ({ act2a: 1, h_tan: F.tanfix ? 'fixed' : F.tal === 'in' ? 'in' : 'out', h_gun: F.rtaken ? 1 : 0, h_fuse: F.fuse || 'none', h_enf: F.hole ? 'hole' : F.enfdead ? 'shot' : 0, h_train: F.train || 'wait', h_gave: F.gave || 0, h_case: F.fell || 0, h_kira: F.kira ? 1 : 0, h_front: F.elena ? 1 : 0, chest: (V.chest || []).filter(i => i && !['key', 'personal'].includes(ITEMS[i.k].type)).map(i => ({ k: i.k, n: i.n })) }),
  objs(p, add, F, r) { const V = G.v; for (const T of HTODO_) if ((!T.r || T.r === r) && T.ok(F, V, p)) { const q = T.at ? T.at(F, V, p) : [T.x, T.z]; if (q) add(q[0], q[1], T.q || 1.15, typeof T.l === 'function' ? T.l(p, F, V) : T.l, w => doIt_(w, T), T.pri); } },
  job: a => haleJob_(a), draw() { }, zero() { }
};
