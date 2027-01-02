/* ---------- act two, the other way down ----------
   Elena Brandt has come about her brother. Somebody small is in the walls, and has the thing that everybody is looking for round her neck.
   What Marcus did an hour ago is what she finds: the gun, the shutters, the sergeant, and what fell through the floor of the cold store.          */

/* what the first half left behind. Nobody has to have played it */
const aft_ = () => { const s = Story.get(), q = s.act2a !== undefined, v = (k, d) => q && s[k] !== undefined ? s[k] : d; return { tan: v('h_tan', 'fixed'), gun: v('h_gun', 0), fuse: v('h_fuse', 'shut'), enf: v('h_enf', 'hole'), train: v('h_train', 'wait'), gave: v('h_gave', 'rounds'), cas: v('h_case', 'hand'), front: v('h_front', 1), kira: v('h_kira', 1), val: s.val1 !== undefined ? s.val1 : 1 }; };
const may_ = () => { const n = npc('maya'); return n && n.st !== 'gone' ? n : null; }, tho_ = () => G.foes.find(f => f.ty === 'thorne' && f.st !== 'dead' && !f.tmp), elen_ = () => who_('elena'), boy_ = () => who_('marcus') || npc('marcus'), lead_ = () => { const a = G.party[G.v.mw]; return a && able(a) && !a.saved ? a : humans().find(able) || us_()[0]; };
/* down there by the books: these are the rooms that stay up here when the shelf shuts */
const UPPER_ = ['p_hall', 'p_lock', 'p_arms', 'p_break', 'p_cells', 'p_squad', 'p_chief', 'p_yard'], BKEY_ = ['pendant', 'plasma', 'wardkey', 'antiv', 'gcase'];
/* how long she has, once it has started; how long the doors hold; how long he lies under half a ton */
const bIll_ = () => [0, 420, 360, 310][DF().set] * (alone_() ? 1.1 : 1), bHold_ = () => [110, 84, 62, 50][DF().set] * (alone_() ? 1.2 : 1), bPin_ = () => [150, 115, 90, 75][DF().set] * (alone_() ? 1.2 : 1), bBack_ = () => [26, 34, 40, 46][DF().set];
/* where things are in the ward: her bed, his bed, the bench, and the thing that goes round */
const WB_ = { kid: [-3.9, -2.35], theo: [-.02, -2.35], up: [-2.85, -1.70], tst: [.85, -1.60], ben: [4.60, 2.25] };
/* in the cold store: the rack with the one bottle on it, and the edge that the case is hung up on */
const RACK_ = [.74, -5.20], CEDGE_ = [-.55, -2.45];
const NBOT_ = { take: 'It is in your hand, and there is a name on it, and it is his.' };

function brandtGoal() {
  const F = G.flags, V = G.v, A = V.A || {}; let s = 'Somebody small has gone across the floor with wet shoes on. See where they went';
  if (F.kid) { const L = [!F.b_coat && 'the squad room', !F.b_blanket && !F.b_freed && 'the cells'].filter(Boolean); s = F.b_stuck ? L.length ? `Two of the little doors were stuffed up. Pull out what is in the grating in ${L.join(', and in ')}` : 'Turn the dampers on the plan, and let her through to the Chief’s room' : 'There is a plan of the ducts in the room with the lockers. Let her through to the Chief’s room'; }
  if (F.ducts) s = F.b_out ? 'Up the stair, to the Chief’s office. She has drawn the bolt' : 'She is going along the inside of the wall. Listen';
  if (F.maya1) s = 'Your brother is downstairs, in a bed by a window that isn’t a window. There is a way down in here somewhere';
  if (F.books) s = 'In behind the books, and down';
  if (F.seen_p_cable) s = 'Go on down. There is a stair at the end of the passage';
  if (F.seen_p_sewer) s = F.th1 ? F.th1 === 2 ? 'There is a hatch at the north end. Go down it' : 'Get past him to the hatch at the north end. The door weighs a ton, and you have your hand on what holds it up' : 'There is a flood door across the drain. It goes up by itself when the beam hangs level';
  if (F.pk === 'give' && F.seen_p_sewer && !F.g_pendant && !F.th1) s = 'He did not get far with it. Look for the pendant. Then the flood door';
  if (F.seen_n_hang) s = F.g_wardkey ? 'Out through the double door. It is bolted on this side' : 'One of them has a key round its neck. Bring it along the rail';
  if (F.seen_n_spine) s = F.call ? 'The ward is on the east side, towards the north end. You have the key for it' : 'There is a light on in the control room. Somebody may be on the radio. Or go straight to the ward';
  if (F.theo) s = F.b_str ? 'See to them both' : 'Get the straps off him';
  if (F.ill) s = F.g_plasma || F.b_set ? F.b_set ? F.filled ? F.clear ? 'Give it to her' : F.b_sp ? 'It wants to go round until it is clear' : 'Put it in the spinner, and balance it' : 'At the white bench: fill the glass' : have_e('pendant') ? 'Set it all up on the white bench in the ward' : 'You want the pendant as well' : 'Bottle eleven is in the cold store, across the passage. She has not got very long';
  if (F.well) s = 'Out by the freight door, and bolt it behind you';
  if (F.seen_n_freight) s = !F.b_bar && !F.b_broke && !(tho_() && tho_().room === 'n_freight') ? 'There is a steel bar beside the door. Put it across, before he remembers about doors' : F.b_hoist || V.crD ? V.crD ? V.crX || V.crO ? 'The shutter to the platform. The button is beside it' : 'The shutter to the platform. The button is beside it' : 'Go through underneath it. Then let go of it, when there is somebody under it who deserves it' : 'There is a packing case in the gap, and it is the size of a car. There is a hoist';
  if (F.seen_p_train) s = F.b_met ? F.b_theo === 'leave' && !F.b_back ? 'Get on the train. Or open the light door, and go back for your brother' : 'Get everybody on the train' : 'There is a lamp on, in the cab. Go and see who it is';
  if (F.aboard) s = F.cburst ? F.pin ? 'Let him go' : V.slack > 0 ? 'Pull the pin. Now, while it is slack' : V.pinN ? `The pin has come up ${V.pinN > 1 ? 'two notches. There is one more' : 'one notch. There are two more'}. Hold the brake again` : 'Hold the brake, until the coupling goes slack. Then pull the pin' : 'Sit down. It is all right now';
  return goal(s);
}

SCN.brandt = {
  n: 'The Other Way Down', act: 'Act II', page: 2, nofev: 1, time: '21:05', place: 'Oakhaven Police Department', start: 'p_hall', exit: 'n_car',
  d: 'She has been right round the building, and she has tried eleven windows. Her brother has been on the wall in there since August. There is somebody very small in there as well, and nobody is supposed to have found her.',
  cast: ['elena', 'marcus'], later: ['marcus'], keep: ['elena', 'marcus'], cover: ['p_hall', -.7, 4.9, .35, { dome: 1, b_wet: 1 }], carry: { elena: [['dlock', 1], ['bandage', 1]], marcus: [['pistol', 12], ['bandage', 1]] },
  crowd: ['w_townA', 'w_townB', 'w_copA', 'w_townE', 'w_townC'], at: [[.75, 5.35, PI], [-.45, 5.0, PI]], fev: [0, 0, 0, 0], dmg: [.7, .9, 1, 1],
  get noBoss() { const F = G && G.flags || {}, all = ['p_hall', 'p_lock', 'p_arms', 'p_break', 'p_cells', 'p_squad', 'p_chief', 'p_yard', 'p_cable', 'n_hang', 'n_spine', 'n_ctrl', 'n_cold', 'p_train', 'n_car', 'p_lift', 'p_cage']; return F.th2 ? [...all, 'p_sewer'] : [...all, 'n_ward', 'n_freight']; },
  noSpawn: ['p_yard', 'p_break', 'p_chief', 'p_cable', 'p_sewer', 'n_hang', 'n_ctrl', 'n_cold', 'n_ward', 'n_freight', 'p_train', 'n_car', 'p_lift', 'p_cage'], noRoam: ['p_yard', 'p_lock', 'p_break', 'p_chief', 'p_cable', 'p_sewer', 'n_hang', 'n_ward', 'n_freight', 'n_car', 'p_lift', 'p_cage'],
  looks: ['theob', 'maya', 'mayab', 'pike', 'x_pike', 'marcus', 'kira', 'tanner', 'x_tanner', 'w_townA', 'w_townB', 'w_townC', 'w_townD', 'w_townE', 'w_townF', 'w_copA', 'w_copB', 'w_copC', 'w_merc', 'w_mercB', 'w_docA', 'w_docB', 'w_inmate', 'loper'], also: ['enfor', 'thornA', 'thornB', 'docA', 'docB', 'merc', 'inmate'],
  parts: ['dome', 'shutgone', 'b_wet', 'b_out', 'books', 'pikegone', 'b_up', 'b_str', 'b_ill', 'wbreak', 'hole', 'b_cold', 'b_th1', 'b_kc', 'b_kid', 'well', 'orrgo'], aim: () => brandtGoal(),
  get lost() { return G && G.flags && G.flags.gone ? 'He has got her back. She was the only thing that he ever wanted to keep, and nobody has been able to say that he did not keep her.' : 'In the morning somebody comes round with a list, and there is nobody on it who has not been counted.'; },

  intro: [
    { r: 'p_hall', black: 1, d: 5.0, dl: .8, snd: 'glass', s: 'Five minutes past nine.\nShe had been right round the building, and she had tried eleven windows.' },
    { r: 'p_hall', e: [1.45, .44, 3.35], e2: [1.15, .50, 3.75], t: [.06, 1.86, 7.4], f: 58, d: 5.6, dof: 2.75, dk: .45, lit: [[.35, 3.2, 6.6, 4.2, [1.15, 1.25, 1.4]], [1.5, 1.5, 4.5, 2.6, [.75, .68, .62]]], who: [['elena', .2, 5.95, PI - .25, 'duck']], s: 'The twelfth was over the front door.\nIt is a long way down from there, if you are only holding a bicycle lock.' },
    { r: 'p_hall', e: [-.55, 1.35, 3.6], e2: [-.35, 1.40, 3.9], t: [.75, 1.42, 5.35], f: 36, d: 5.0, party: 1, lit: [[-.4, 1.9, 4.2, 3.2, [1.3, 1.2, 1.1]]], s: 'Her name is Elena Brandt. She delivers letters.\nShe has come about her brother.' },
    { r: 'p_hall', e: [.95, .62, 4.75], e2: [.25, .56, 5.25], t: [-1.7, .0, 6.95], f: 42, d: 5.4, snd: 'drip', lit: [[-2.5, .55, 7.5, 3.0, [2.2, 1.2, .5]], [-.4, 1.3, 7.3, 3.4, [1.5, 1.7, 1.9]]], s: 'Somebody had been across the floor since it rained.\nThey had small feet, and they had been in a hurry.' },
    { r: 'p_hall', e: [-1.85, .74, 6.15], e2: [-2.10, .66, 6.50], t: [-2.80, .16, 8.25], f: 40, d: 5.2, lit: [[-2.7, .45, 7.9, 2.0, [1.5, .8, .32]]], s: 'They went up to the wall, and there they stopped.' }
  ],

  scenes: {
    maya: (F, V) => { const w = V.mi || 'elena'; return [
      { r: 'p_chief', e: [2.5, 1.50, 1.75], e2: [2.2, 1.45, 1.35], t: [.74, .78, -1.9], f: 42, d: 4.8, dl: .7, snd: 'creak', lit: [[1.1, 1.7, -.7, 3.2, [1.2, 1.0, .7]]], who: [['maya', .74, -1.84, .75], [w, 2.45, .55, -2.35]], s: 'She is ten, or about that, and she is extremely dirty.\nShe looks at your shoes first.' },
      { r: 'p_chief', e: [1.54, 1.16, -.95], e2: [1.46, 1.14, -1.02], t: [.74, 1.14, -1.84], f: 32, d: 4.6, dl: .4, lit: [[1.15, 1.6, -1.2, 2.6, [1.3, 1.1, .8]]], who: [['maya', .74, -1.84, .75, 'free', { talkT: 9 }], [w, 2.45, .55, -2.35]], s: '“You’re quick,” says Maya.\n“He said that you’d be quick.”' },
      { r: 'p_chief', e: [1.14, .98, -1.38], e2: [1.11, .97, -1.42], t: [.745, .90, -1.82], f: 24, d: 6.0, dl: .5, snd: 'heart', lit: [[1.0, 1.3, -1.4, 2.2, [1.2, 1.0, .75]]], who: [['maya', .74, -1.84, .75, 'free', { talkT: 9 }], [w, 2.45, .55, -2.35]], s: 'There is a glass thing round her neck, like a bead, with a light in it.\n“It’s from my dad. It’s warm. I’m not to take it off.”' },
      { r: 'p_chief', e: [-.35, 1.22, -2.1], e2: [-.25, 1.26, -2.0], t: [2.35, 1.32, .5], f: 40, d: 5.4, dl: .5, lit: [[1.2, 1.9, -.4, 3.2, [1.3, 1.1, .8]]], who: [['maya', .74, -1.84, .75], [w, 2.35, .45, -2.35, 'free', { talkT: 9 }]], s: '“Then you had better leave it on,” you say, and put your hand out.\nShe has a think about that. Then she takes it.' }
    ]; },
    pike: (F, V) => { const w = V.mi || 'elena', gun = { npc: 0, own: { k: 'magnum', n: 6 }, eq: 'own', aim: 1 }, L = [[-1.9, 1.95, .7, 3.4, [1.35, 1.1, .75]]]; return [
      { r: 'p_chief', e: [1.35, 1.50, -1.5], e2: [1.05, 1.48, -1.25], t: [-3.1, 1.15, 1.0], f: 42, d: 4.8, dl: .8, snd: 'slide', fl: { books: 1, b_slide: 1 }, lit: L, who: [['maya', .2, .05, -PI / 2], [w, .75, -.55, -1.25]], s: 'The books move. They all move at once, because they are not really books.\nThey are a door.' },
      { r: 'p_chief', e: [-1.25, 1.50, .15], e2: [-1.35, 1.50, .28], t: [-2.75, 1.45, 1.0], f: 34, d: 5.4, dl: .4, fl: { books: 1 }, lit: L, who: [['pike', -2.72, 1.0, 1.75, 'free', { ...gun, talkT: 9 }], ['maya', .2, .05, -PI / 2], [w, .75, -.55, -1.25]], s: '“There she is,” says the Chief of Police. “There’s my good girl.\nI have been up and down those stairs all night.”' },
      { r: 'p_chief', e: [-1.7, 1.45, 1.75], e2: [-1.5, 1.42, 1.65], t: [.5, 1.10, -.2], f: 40, d: 5.6, dl: .4, fl: { books: 1 }, lit: [[-.4, 1.9, .7, 3.4, [1.3, 1.1, .8]]], who: [['pike', -2.72, 1.0, 1.75, 'free', { ...gun, talkT: 9 }], ['maya', .55, .22, -PI / 2], [w, .42, -.28, -1.2]], s: '“It isn’t her that they want, miss. It’s that.\nYou take it off her, and you give it to me, and there’s a place on a train.”' },
      { r: 'p_chief', e: [-1.95, 1.52, .62], e2: [-2.02, 1.52, .68], t: [-2.74, 1.63, 1.0], f: 29, d: 4.8, dl: .4, fl: { books: 1 }, lit: L, who: [['pike', -2.72, 1.0, 2.0, 'free', { ...gun, talkT: 9 }], ['maya', .55, .22, -PI / 2], [w, .42, -.28, -1.2]], s: '“I did ask for two,” he says.\n“The other one was for the luggage.”' }
    ]; },
    arm: (F, V) => { const w = V.mi || 'elena', L = [[-1.9, 1.95, .7, 3.4, [1.35, 1.1, .75]]], gun = { npc: 0, own: { k: 'magnum', n: 6 }, eq: 'own', aim: 1 }, P = F.pk, fl = { books: 1, b_burn: P === 'push' ? 1 : 0 }; return [
      P === 'give' ? { r: 'p_chief', e: [-1.84, 1.50, .46], e2: [-1.94, 1.51, .54], t: [-2.74, 1.60, 1.0], f: 30, d: 4.8, dl: .4, fl, lit: [...L, [-2.30, 1.38, .88, 1.1, [.26, .10, .30]]], who: [['pike', -2.72, 1.0, 2.1, 'free', { npc: 0, talkT: 9 }], ['maya', .55, .22, -PI / 2], [w, .42, -.28, -1.2]], s: 'He holds it up to the lamp, to see whether it is the right one.\nIt is the right one.' }
        : P === 'talk' ? { r: 'p_chief', e: [-1.35, 1.50, .15], e2: [-1.45, 1.50, .28], t: [-2.74, 1.48, 1.0], f: 32, d: 7.2, dl: .4, fl, lit: L, who: [['pike', -2.72, 1.0, 1.75, 'free', { ...gun, talkT: 9 }], ['maya', .55, .22, -PI / 2], [w, .42, -.28, -1.2]], s: w === 'marcus' ? '“I know how many there were,” he says. “I counted them in.”\nThen he remembers that he is holding a gun.' : '“Downstairs,” he says. “He’s the only one of the lot of them who has been any use to anybody.”\nThen he remembers that he is holding a gun.' }
          : { r: 'p_chief', e: [1.9, 1.55, -1.3], e2: [1.7, 1.55, -1.2], t: [-1.9, .95, .2], f: 46, d: 5.0, dl: .5, snd: 'flame', fl, lit: [[-1.4, 1.2, -.6, 4.6, [3.2, 1.6, .5]]], who: [['pike', -2.72, 1.0, 1.75, 'free', gun], ['maya', 1.0, .42, -PI / 2], [w, .95, -.28, -1.2, 'duck']], s: 'The lamp goes over, and the papers go up like a letter that somebody did not want kept.\nHe fires twice, at the ceiling.' },
      { r: 'p_chief', e: [-1.28, 1.46, 2.12], e2: [-1.42, 1.48, 2.0], t: [-2.95, 1.42, .98], f: 40, d: 6.4, dl: .9, snd: 'groan', fl, lit: [[-1.9, 1.9, 1.6, 2.6, [1.2, .95, .65]], [-3.9, 1.75, 1.15, 2.0, [.45, .54, .52]]], who: [['pike', -2.50, .74, 1.5, 'free', { npc: 0 }], ['maya', .55, .22, -PI / 2]], cast: [['thorne', 'strike', -4.05, 1.08, PI / 2 - .02, 'thorne', 0, 0, { atk: 6, t: .06, slow: .05 }]], s: 'Something comes out of the dark behind him, at about the height of his collar.\nIt is as long as he is, and it is made of bone, and it is very careful.' },
      { r: 'p_chief', black: 1, d: 4.6, dl: .7, snd: 'drag', s: 'He has time to say that he is the Chief of Police.' },
      { r: 'p_chief', e: [-.34, 1.12, -.24], e2: [-.28, 1.10, -.20], t: [.55, 1.09, .22], f: 35, d: 5.2, dl: .6, fl, lit: [[-.25, 1.6, -.4, 2.6, [1.2, 1.0, .75]]], who: [['maya', .55, .22, -PI / 2, 'hush'], [w, 1.72, 1.02, -1.85]], s: '“That’s his arm,” says Maya.\n“That’s Papa’s arm.”' }
    ]; },
    tape: [
      { r: 'p_squad', fl: { b_reel: 1 }, e: [5.15, 1.22, -2.55], e2: [5.25, 1.15, -2.62], t: [5.58, .80, -3.08], f: 40, d: 5.6, dl: .8, snd: 'reelrun', lit: [[5.3, 1.5, -2.7, 2.2, [1.1, 1.0, .8]]], s: '“Nineteenth of August. The witness is Theodore Brandt, thirty-four, a medic.\nHe has been given a cup of tea.”' },
      { r: 'p_squad', fl: { b_reel: 1 }, e: [5.95, 1.10, -2.62], e2: [5.90, 1.06, -2.66], t: [5.56, .80, -3.08], f: 34, d: 6.4, dl: .3, lit: [[5.3, 1.5, -2.7, 2.2, [1.1, 1.0, .8]]], s: '“There’s a house up on the ridge,” says your brother. “There were eleven of us. There’s a cellar, and there’s something growing in it, and I’ve brought you a piece.”' },
      { r: 'p_squad', fl: { b_reel: 1 }, e: [5.40, 1.02, -2.70], e2: [5.44, .98, -2.74], t: [5.60, .79, -3.08], f: 30, d: 6.8, dl: .3, snd: 'door', lit: [[5.3, 1.5, -2.7, 2.2, [1.1, 1.0, .8]]], s: 'A door. Another voice, a warm one, with coffee in it. “There’s a car coming for you, son.\nIs there anybody who’ll be looking for you?”' },
      { r: 'p_squad', fl: { b_reel: 1 }, e: [5.50, .98, -2.76], e2: [5.53, .95, -2.80], t: [5.60, .79, -3.08], f: 26, d: 6.0, dl: .5, lit: [[5.3, 1.5, -2.7, 2.2, [1.1, 1.0, .8]]], s: '“My sister,” he says. “You won’t like it. She’s quick.”\nAfter that it is only the tape.' }
    ],
    thorne: (F, V) => { const w = V.mi || 'elena', a = who_(w) || lead_(), x = a && a.room === 'p_sewer' ? clamp(a.x, -1.3, 1.5) : 1.3, z = a && a.room === 'p_sewer' ? Math.max(a.z, -2.1) : -1.8; return [
      { r: 'p_sewer', e: [-.55, .42, -.9], e2: [-.35, .50, -1.2], t: [.05, .55, -3.6], f: 44, d: 5.4, dl: 1.0, snd: 'shutter', fl: { b_up3: 1 }, lit: [[.1, .9, -4.7, 3.0, [.9, 1.2, .9]]], cast: [['thorne', 'idle', .1, -4.5, 0, 'thorne', 0]], s: 'The door goes up by itself, no faster than a lift.\nThere is somebody standing behind it, with no shoes on.' },
      { r: 'p_sewer', e: [-1.0, 1.32, -1.5], e2: [-.8, 1.42, -1.9], t: [.1, 1.45, -4.3], f: 42, d: 5.8, dl: .5, snd: 'breath', fl: { b_up3: 1, b_up4: 1 }, lit: [[-.5, 1.9, -3.4, 3.2, [1.2, 1.25, 1.0]]], cast: [['thorne', 'idle', .1, -4.3, 0, 'thorne', 0]], s: 'It was a doctor’s coat. He has kept the coat.\nHe has not been able to do anything about the sleeve.' },
      { r: 'p_sewer', e: [.35, 1.05, -.6], e2: [.25, 1.03, -.7], t: [-.6, 1.0, .35], f: 32, d: 4.6, dl: .4, fl: { b_up3: 1, b_up4: 1 }, lit: [[.3, 1.6, -.5, 2.6, [1.1, 1.05, .9]]], who: [['maya', -.6, .35, PI * .92]], s: '“Papa,” says Maya.\nShe does not go to him.' }
    ]; },
    theo: (F, V) => { const w = V.mi || 'elena', L = [[.9, 1.9, -1.5, 3.2, [1.15, 1.1, .85]]]; return [
      { r: 'n_ward', e: [1.25, 1.75, .35], e2: [1.0, 1.62, .0], t: [-.02, .62, -2.5], f: 44, d: 5.6, dl: .9, lit: L, who: [[w, .95, -.9, PI + .5], ['maya', -1.05, -.38, PI - .5]], s: 'There is a field in both of the windows, in summer, with a bulb behind it.\nThere is a man in the bed.' },
      { r: 'n_ward', e: [.62, 1.22, -2.35], e2: [.56, 1.18, -2.42], t: [-.02, .76, -3.06], f: 30, d: 4.8, dl: .5, lit: L, who: [[w, 1.15, -1.3, PI + .6], ['maya', -1.05, -.38, PI - .5], ['theo', WB_.theo[0], -2.45, 0, 'lie', { talkT: 9, y: -.045 }]], s: '“You took your time,” says Theo.' },
      { r: 'n_ward', e: [-.15, 1.18, -2.55], e2: [-.05, 1.20, -2.45], t: [.98, 1.42, -1.2], f: 36, d: 4.6, dl: .6, lit: [[.5, 1.9, -2.0, 3.0, [1.25, 1.15, .9]]], who: [[w, .95, -1.15, PI + .75, 'free', { talkT: 9 }], ['maya', -1.05, -.38, PI - .5]], s: '“There was a headwind,” you say.' },
      { r: 'n_ward', e: [.1, 1.15, -1.75], e2: [.0, 1.13, -1.6], t: [-1.05, .98, -.38], f: 32, d: 5.0, dl: .5, lit: [[-.4, 1.8, -1.6, 2.8, [1.15, 1.1, .85]]], who: [['maya', -1.05, -.38, PI - .9, 'free', { talkT: 9 }], [w, .95, -1.15, PI + .75]], s: '“I told you,” says Maya, to him.\n“On a bicycle.”' }
    ]; },
    ill: (F, V) => { const w = V.mi || 'elena', L = [[-.1, 1.9, -1.0, 3.0, [1.15, 1.1, .85]]]; return [
      { r: 'n_ward', e: [.30, 1.12, .88], e2: [.12, 1.08, .78], t: [-1.25, .66, -.28], f: 38, d: 5.0, dl: .8, snd: 'heart', lit: [[-.5, 1.9, .4, 3.0, [1.15, 1.1, .85]]], who: [['maya', -1.1, -.40, 1.0, 'help'], [w, -1.78, .34, 2.42]], s: 'She says that she is cold. Then she says that she isn’t.\nThen she sits down on the floor.' },
      { r: 'n_ward', e: [-.32, .72, .24], e2: [-.37, .70, .20], t: [-.92, .745, -.285], f: 31, d: 6.2, dl: .5, lit: [[-.45, 1.5, -.25, 2.4, [1.15, 1.05, .8]]], who: [['maya', -1.1, -.40, 1.0, 'help']], s: F.pk === 'give' ? 'There is a mark on her neck, where it hung. There was a crack in the glass as fine as a hair.\nIt was warm because it was alive.' : 'There is a crack in the glass bead, as fine as a hair, and it has been there for weeks.\nIt is warm because it is alive.' },
      { r: 'n_ward', ...(F.b_str ? { e: [.74, 1.42, -2.15], e2: [.70, 1.40, -2.21], t: [-.02, 1.13, -3.02], f: 32 } : { e: [.62, 1.25, -2.30], e2: [.58, 1.22, -2.36], t: [-.02, .78, -3.05], f: 30 }), d: 6.6, dl: .4, lit: [[.9, 1.9, -1.5, 3.2, [1.15, 1.1, .85]]], who: [['theo', WB_.theo[0], F.b_str ? -2.74 : -2.45, 0, F.b_str ? 'prop' : 'lie', { talkT: 9, y: F.b_str ? -.03 : -.045 }]], s: '“It’s what I had,” says Theo. “In August. They never could make out why I stopped.\nThere’s a bottle of me in the cold store. Number eleven.”' },
      { r: 'n_ward', e: [3.05, 1.65, 1.15], e2: [3.3, 1.55, 1.3], t: [4.9, .95, 2.6], f: 46, d: 7.0, dl: .4, lit: [[4.3, 1.9, 1.8, 3.2, [1.1, 1.2, 1.1]]], s: '“All of that, and one drop of what’s in the bead. You make it up at the white bench, and then it goes round until it’s clear.\nI’ve watched them do it. I had a lot of time.”' }
    ]; },
    well: (F, V) => { const w = V.mi || 'elena'; return [
      { r: 'n_ward', e: [-3.15, 1.28, -2.15], e2: [-3.22, 1.24, -2.22], t: [-3.9, .82, -2.86], f: 32, d: 6.0, dl: .9, snd: 'breath', lit: [[-3.1, 1.8, -1.6, 2.8, [1.2, 1.1, .85]]], who: [['maya', WB_.kid[0], -2.52, 0, 'lie', { y: .115, as: 'mayab' }], [w, -3.0, -1.4, PI + .6]], s: 'It takes about as long as an egg.\nYou find that you have been counting.' },
      { r: 'n_ward', e: [-3.25, 1.26, -2.35], e2: [-3.28, 1.25, -2.38], t: [-3.9, .88, -2.90], f: 28, d: 4.4, dl: .6, lit: [[-3.1, 1.8, -1.6, 2.8, [1.2, 1.1, .85]]], who: [['maya', WB_.kid[0], -2.52, 0, 'lie', { talkT: 9, y: .115, as: 'mayab' }]], s: '“I’m hungry,” says Maya.' },
      { r: 'n_ward', e: [.78, 1.50, -1.72], e2: [.72, 1.48, -1.80], t: [-.02, 1.04, -2.88], f: 37, d: 5.6, dl: .5, lit: [[.9, 1.9, -1.0, 3.2, [1.15, 1.1, .85]]], who: [['theo', WB_.theo[0], -2.74, 0, 'prop', { talkT: 9, y: -.03 }]], s: '“Sixty-one days,” says Theo. “I did wonder what it was for.”' }
    ]; },
    window: (F, V) => { const w = V.mi || 'elena', T_ = ['thorne', 'rise', BWIN, -2.55, .05, 'thorne', 0, 0, { torn: 1, t: .5, slow: .5 }]; return [
      { r: 'n_ward', e: [-.7, 1.55, .0], e2: [-.2, 1.55, -.5], t: [BWIN, 1.72, -3.4], f: 42, d: 5.2, dl: 1.0, snd: 'knock', none: 1, s: 'A cloud goes over the sun, in one of the windows.\nIt is a painting. It has not got any clouds.' },
      { r: 'n_ward', e: [.4, 1.25, -.2], e2: [.7, 1.35, -.5], t: [BWIN, 1.55, -3.0], f: 50, d: 4.6, dl: .7, snd: 'smash', none: 1, fl: { wbreak: 1 }, lit: [[BWIN, 1.9, -1.7, 4.0, [1.3, 1.2, 1.0]]], cast: [T_], s: 'It was never a window.' },
      { r: 'n_ward', e: [1.25, 1.25, -.75], e2: [1.40, 1.35, -.95], t: [BWIN, 1.86, -2.5], f: 43, d: 5.0, dl: .5, snd: 'rip', none: 1, fl: { wbreak: 1 }, lit: [[BWIN - .4, 1.9, -1.3, 3.4, [1.4, 1.1, .85]]], cast: [['thorne', 'idle', BWIN, -2.45, -.2, 'thorne', 0, 0, { torn: 1 }]], s: 'There is more of him than there was.\nHe looks round the beds, one at a time.' }
    ]; },
    taken: [
      { r: 'n_ward', e: [-.7, 1.55, .0], e2: [-.3, 1.50, -.4], t: [BWIN, 1.55, -3.2], f: 44, d: 4.8, dl: .7, snd: 'smash', fl: { wbreak: 1 }, lit: [[BWIN, 1.9, -1.7, 4.0, [1.3, 1.2, 1.0]]], cast: [['thorne', 'rise', BWIN, -2.55, .05, 'thorne', 0, 0, { torn: 1, t: .5, slow: .5 }]], s: 'He comes in by the window.\nHe does not look at anybody else.' },
      { r: 'n_ward', black: 1, d: 6.4, dl: .8, snd: 'breath', s: 'He picks her up as if he were afraid of waking her.\nThen he goes back the way he came.' }
    ],
    marcus: (F, V) => { const w = V.mi || 'elena', A = V.A, here = !who_('marcus'), L = [[.2, 2.0, -2.2, 3.6, [1.25, 1.1, .8]]]; return here ? [
      { r: 'p_train', e: [1.9, 1.5, -1.1], e2: [1.6, 1.5, -1.5], t: [-.9, 1.35, -2.75], f: 40, d: 5.4, dl: .7, snd: 'step', lit: L, who: [['marcus', -.95, -2.75, 1.5, 'free', { npc: 0, own: { k: 'pistol', n: 9 }, eq: 'own', aim: 1 }]], s: '“Stop there,” says a policeman. He can’t be much more than twenty.\n“Is that—are you from the front door?”' },
      { r: 'p_train', e: [-.35, 1.45, -2.1], e2: [-.25, 1.45, -2.2], t: [1.55, 1.38, -2.9], f: 38, d: 4.8, dl: .5, lit: L, who: [['marcus', -.95, -2.75, 1.5], [w, 1.45, -2.9, -1.5, 'free', { talkT: 9 }], ['maya', 1.95, -2.45, -1.6]], s: A.front ? '“Your shoes aren’t clean any more,” you say.' : '“I knocked,” you say. “Nobody came.”' },
      { r: 'p_train', e: [.55, 1.45, -2.0], e2: [.45, 1.45, -2.1], t: [-.95, 1.42, -2.75], f: 34, d: 6.4, dl: .4, lit: L, who: [['marcus', -.95, -2.75, 1.2, 'free', { talkT: 9 }], [w, 1.45, -2.9, -1.5]], s: A.train === 'go' ? '“I let the brakes off,” he says. “Then I put them on again. It was forty yards.\nIt’ll have to come back a bit. I’m sorry.”' : '“It’s ready,” he says. “It’s been ready since twenty to eleven.\nI said that I’d wait, so I did.”' }
    ] : [
      { r: 'p_train', e: [1.9, 1.5, -1.1], e2: [1.6, 1.5, -1.5], t: [-1.2, 1.35, -2.75], f: 42, d: 6.0, dl: .7, lit: L, who: [[w, .95, -2.5, -1.5], ['maya', 1.5, -2.2, -1.6]], s: 'It is still here, with its lamp on, and its doors open.\nSomebody has hung a policeman’s cap on the brake, so that nobody should take it for theirs.' }
    ]; },
    leave: (F, V) => { const w = V.mi || 'elena', o = ['marcus', 'elena'].find(q => q !== w && who_(q)); return [
      { r: 'p_train', e: [1.9, 1.35, -5.6], e2: [1.9, 1.35, -5.2], t: [-1.5, 1.2, -3.4], f: 46, d: 5.0, dl: .6, snd: 'engine', none: 1, fl: { b_roll: 1 }, who: [['maya', -3.46, -2.62, PI / 2 + .12, 'sit'], [w, -3.46, -2.04, PI / 2 + .25, 'sit'], ...(F.thon ? [['theo', -3.46, -3.24, PI / 2 - .05, 'sit']] : []), ...(o ? [[o, -1.95, -2.15, PI / 2 + .2, 'free']] : [])], s: 'It starts so gently that the lamps are moving before you are.' },
      { r: 'n_car', e: [1.15, 1.45, -7.2], e2: [.95, 1.45, -6.9], t: [-.7, 1.0, -3.2], f: 48, d: 6.4, dl: .6, party: 1, s: 'Nobody says anything, for the first mile.\nIt seems a pity to be the one who does.' }
    ]; },
    burst: (F, V) => [
      { r: 'n_car', e: [-.9, 1.45, -2.3], e2: [-.6, 1.45, -1.9], t: [.1, 1.30, 4.5], f: 34, d: 4.8, dl: .7, snd: 'bang', none: 1, lit: [[-.2, 1.9, 8.3, 3.2, [1.0, 1.35, 1.4]]], cast: [['thorne', 'idle', .10, 7.1, PI + .25, 'thorne', 0, 0, { torn: 1 }]], s: 'There is somebody in the car behind.' },
      { r: 'n_car', e: [-.2, 1.5, 1.5], e2: [-.1, 1.45, 1.2], t: [.1, 1.3, 7.5], f: 52, d: 5.0, dl: .6, snd: 'smash', fl: { cburst: 1 }, lit: [[0, 2.2, 5.2, 4.5, [1.7, 1.2, .8]]], cast: [['mother', 'idle', 0, 7.0, PI, 'mother', 0]], s: 'It is not one person. It is everybody that he has met this evening.' },
      { r: 'n_car', e: [-.5, 1.1, 3.6], e2: [-.35, 1.25, 3.3], t: [.05, 1.75, 6.4], f: 46, d: 5.2, dl: .5, snd: 'roar', fl: { cburst: 1 }, lit: [[-.2, 2.2, 4.6, 4.5, [1.8, 1.25, .8]]], cast: [['mother', 'idle', 0, 6.5, PI, 'mother', 0, 0, { open: 9 }]], s: 'He is holding them all together. He always was good at that.' }
    ],
    roll: (F, V) => [
      { r: 'n_car', e: [-.75, 1.55, -1.9], e2: [-.45, 1.50, -1.5], t: [.1, 1.1, 3.4], f: 46, d: 4.6, dl: .5, snd: 'clank', fl: { cburst: 1, pin: 1 }, cast: [['mother', 'idle', 0, 3.4, PI, 'mother', 0]], s: 'It lets go so quietly that for a moment nothing has changed.' }
    ],
    after: (F, V) => [
      { r: 'n_car', e: [.35, 1.55, -1.5], e2: [.2, 1.5, -1.1], t: [0, .9, 14], f: 44, d: 6.0, dl: .8, snd: 'slide', fl: { cburst: 1, pin: 1, c_off: 1 }, cast: [['mother', 'idle', 0, 1.6, PI, 'mother', 0]], s: F.papa === 'shoot' ? 'The hand comes away. It is only a hand.\nThe line goes downhill, behind you, all the way to the platform.' : 'He lets go.\nThe line goes downhill, behind you, all the way to the platform.' },
      { r: 'n_car', e: [.1, 1.5, -1.3], e2: [.1, 1.5, -1.1], t: [0, .8, 14], f: 40, d: 6.4, dl: 1.0, snd: 'faroff', fl: { cburst: 1, pin: 1, cgone: 1, c_bang: 1 }, s: 'There were four drums of fuel at the end of that platform.\nA long time afterwards there is a light, and then a noise, and then a warm wind.' }
    ]
  }
};
