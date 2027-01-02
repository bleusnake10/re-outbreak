/* ---------- act two, the other way down: what there is to read, whom there is to talk to, and what lies where ---------- */
const hush_ = (V, n, key, t, d = 3.8) => { V[key] = t; const q = t.match(/“[^”]*”/g); if (q && n) say(n, q.join(' ').replace(/[“”]/g, ''), d); }, inWall_ = (p, V, t) => { V.grSay = t; const q = t.match(/“[^”]*”/g); if (q) voice('Maya', q.join(' ').replace(/[“”]/g, ''), 4); };
Object.assign(SCN.brandt, {
  notes: {
    desk: { t: 'The desk book', at: ['p_hall', -.55, -3.55], b: 'FRI. 15 OCTOBER. Front desk, DOBBS.\n\n12.05. All cars to the bridges.\n\n14.20. Gentleman in to report that his wife has bitten him. Asked him to take a seat.\n\n14.35. Gentleman has bitten the gentleman next to him.\n\n16.50. Child on the stairs, aged about ten, no coat. Put a finger to her lips. I did the same. When I looked again she had gone, and so had the biscuits.\n\n18.00. Chief has put a chain on the front.\n\n(In another hand, and in a hurry:) 20.35. Young lady at the door, re brother. Told her to go round.' },
    heat: { t: 'The heating, 1911', at: ['p_lock', -2.9, 2.95], opt: 1, b: 'To the Curator.\n\nThe air is made warm in the boiler house and goes round by itself. There is nothing to go wrong.\n\nEach room has an iron door in the wall at the height of a man’s knee. Will you kindly see that they are kept clear? A cat was found in the one under the whale.\n\nIt was perfectly well. It had been in there since Easter, and did not want to come out.' },
    iou: { t: 'A card in the rack', at: ['p_arms', -.35, 3.25], when: F => !!F.b_iou, b: 'One gun, the long one.\n\nI will bring it back. It is my first night.\n\nM. HALE' },
    tape41: { t: 'Label on the tape', at: ['p_squad', 5.15, -3.45], opt: 1, b: 'TAPE 41\n19 AUGUST, 21.10\nT. BRANDT, MEDIC. STATEMENT.\n\nNot to be typed.\n\nH.P.' },
    lugg: { t: 'The luggage', at: ['p_cable', -.95, 3.25], b: 'Twenty-nine thousand four hundred, in bundles, with the Bank’s own paper round them.\n\nOne clean shirt. One razor. One photograph, in a frame, of a police station.\n\nHe has written on the back of it: The boys, 1988. There are thirty-one of them. He has gone along the row with a pencil and put a tick over every head.' },
    outfall: { t: 'Outfall, log', at: ['p_sewer', -2.3, -6.75], b: 'SAT. Row C, number 4 has gone cloudy. Down the drain.\n\nSUN. Row C, 1 to 3. The same.\n\nMON. Dr. T. says that it is quite harmless once it is diluted. I asked him how far it would have to be diluted. He said that nobody had ever asked him that.\n\nTUES. Row D. All of it.\n\nWED. Somebody has sent me a plan of the sewers, with a line on it in red. It does not go to the river. It goes to Mill Street.\n\nI have told Dr. T. He said that in that case we should have to see how it got on.' },
    rail: { t: 'The rail', at: ['n_hang', 5.3, 1.3], b: 'They come down by the lift and go along the rail. Please do not wheel them through Observation. It upsets 11.\n\nKeys, rings and teeth are to be handed in. Do not leave them on.\n\n(Underneath, in pencil:) I have put the ward key on the next one down, on a bit of bandage, where the Chief won’t think to look. If you want it, you will have to bring him along to the end, and say that you are sorry.' },
    nbook: { t: 'The night book', at: ['n_ward', -4.75, -2.05], b: '11 is a pleasant man. He asks what day it is. I have been told to say that it is Tuesday.\n\n11 says that there was rain in the night. I said that there can’t have been. He said no, he supposed not, but that he could hear it on the bicycles.\n\n12 has moved her bed so that she can talk to 11.\n\nDr. Thorne comes at four to see 12. He does not put his coat on for it. He brings her a book about horses, and he does not look at the chart until she is asleep.\n\n11’s blood does not go cloudy. Dr. Thorne had us do it again. Then he sent us all out, and did it himself.' },
    forM: { t: 'A letter with nothing on the front', at: ['n_ctrl', -4.2, 1.5], b: 'You were six, and they told me that it would be a month. I had something in a dish that had never let anything die.\n\nI have been asked whether I thought about it. I did not. I should like somebody to write that down.\n\nYou have been well for four years. You have had chickenpox, and a brace. You cannot have any idea what it is to look at the back of somebody’s head, and to know exactly what it cost.\n\nI have given you the last of the good batch, to look after. Keep it on. It wants to be warm, and so do you.\n\nIf I should come to fetch you, and you do not like the look of me, do not come.\n\nA. T.' },
    kcoat: { t: 'A grey coat', at: ['n_freight', 6.55, -3.35], when: F => !!F.b_kc, b: 'It is hanging on a nail by the counter, with the belt done up, and it has been brushed.\n\nThere are three passports in the pocket. There is the same face in all of them, and somebody has cut it out of each, very neatly, with nail scissors.\n\nIt is quite dry. Whoever fell down a hole this evening, they did not fall down it in this.' },
    bill: { t: 'What is to go', at: ['n_freight', 5.25, -4.45], b: 'CAR 1. Brakes, guard, glass.\nCAR 2. Glass, upright.\nCAR 3. His work.\n\nEverything else stays.\nSo does everybody.\n\n(In pencil:) The big one in the gap is the press for the tablets. It came in with the crane, and it can go out with the crane. Do NOT stand under it. The catch on that hoist was mended by Lund.' },
    guard: { t: 'Guard’s card', at: ['n_car', 1.5, -1.9], b: 'TO LET A CAR GO\n\n1. Wind on the hand brake in the front car, and hold it on. The car behind will run up against you, and the coupling will go slack.\n\n2. It stays slack for about as long as it takes to say this.\n\n3. Draw the pin. It has three notches in it, so that nobody can do this by accident, and the weight comes back on after each of them. Go back to 1.\n\n4. Stand back from the edge.\n\nYou will not often want to do this. It is a good thing to have read.' }
  },
  mine: {
    elena: { at: ['p_hall', -8.0, .9], l: 'Look at the board', t: 'Your own poster', b: 'HAVE YOU SEEN MY BROTHER? You did that on the machine at work, in your lunch hour. It took you three goes to get the picture straight.\n\nSomebody has put a cup down on it. Somebody else has written a number across the corner, quite small, in the sort of pencil that doctors have.\n\n11.' },
    marcus: { at: ['p_lock', 3.30, -3.20], l: 'Look in your locker', t: 'Your locker', b: 'It has your other shirt in it, and your sandwiches. You had forgotten all about the sandwiches.\n\nThere is a dressing as well. They give you one each, on the first day, with the rule book.', give: ['bandage', 1] }
  },
  ev: [['kid', 'Talked to a wall'], ['tape', 'Heard him out'], ['ducts', 'Let her through'], ['shelf', 'Shut the books'], ['drop', 'Shut the door on him'], ['bcase', 'Put your arm down the hole'], ['call', 'Somebody was on that thing'], ['eleven', 'Number eleven'], ['give', 'Made it up, and it was clear'], ['carry', 'Carried him'], ['fetch', 'Went back for him'], ['crate', 'Let go of it'], ['bait', 'Gave him what he wanted'], ['pin', 'Pulled the pin'], ['papa', 'Let her say it']],
  hides: { p_squad: [[4.75, -3.95, 'down behind the glass', .2]], n_ward: [[2.62, -2.55, 'behind the screen', 0]], n_freight: [[-3.55, 4.25, 'behind the ice cans', 0]], p_train: [[4.12, -11.0, 'behind the crates', 0]] },
  locks: {
    yard: { msg: 'There are dogs on the other side of it. You can hear them keeping quiet.' },
    chief: { when: () => !!G.flags.b_out, msg: F_ => 'OFFICE OF THE CHIEF. It is bolted on the inside. There is nobody inside.' },
    orrery: { msg: 'It is a floor.' }, lifttop: { msg: 'The shaft goes up into the dark. There is no lift in it.' }, liftfoot: { msg: 'The lift has gone up again, and it has taken the lever with it.' },
    cold: { when: () => !!G.flags.netpow, msg: 'COLD STORE. It opens by motor.' },
    light: { when: () => !!G.flags.b_light, msg: 'Steel, and the height of the tunnel. It has come down again behind whoever went through it, and the little mirrors have all been put away. There is light underneath.' },
    hang: { when: () => !!G.flags.b_hb, msg: () => G.me && G.me.room === 'n_hang' ? 'There are two bolts, and they are on this side.' : 'HANGING STORE. It is bolted on the other side.' },
    ward: { key: 'wardkey', msg: 'OBSERVATION. Locked. There is light under it, and it is the yellow of four in the afternoon, in June.' },
    frt: { when: () => !!G.flags.b_fb && !G.flags.b_bar, msg: () => G.flags.b_bar ? 'You have barred it. It was a good idea.' : 'FREIGHT. Two bolts, top and bottom, and they are on this side.' },
    plat: { when: () => !!G.flags.b_plat, msg: 'A steel shutter. There is a button beside it.' },
    books: { msg: 'It is a shelf. It was made to look like a shelf from this side as well.' }
  },

  posts: {
    b_grate: {
      room: 'p_hall', x: -2.86, z: 7.70, yaw: 0, name: 'The grating', panel: 'ask', pose: 'low', r: 1.25, brave: 1.8, snd: 0, ok: F => !F.ducts, label: F => F.kid ? 'Talk to the wall' : 'Kneel down by the grating', cam: { p: [-1.70, 1.0, 6.35], t: [-2.95, .48, 8.35], f: 40, r: 2 },
      view(F, V, p) {
        const o = [], cop = p.id === 'marcus'; if (!F.gr_who) o.push(['who', '“Who’s that?”']); else { if (!F.gr_he) o.push(['he', '“Who is looking for you?”']); if (!F.gr_theo) o.push(['theo', cop ? '“I’m looking for a man called Brandt.”' : '“I’m looking for my brother.”']); if (!F.gr_out) o.push(['out', '“Can you come out?”']); else o.push(['how', '“Which doors did you stuff up?”']); }
        o.push(['leave', F.gr_who ? '“Stay there.”' : 'Get up']); return { t: F.gr_who ? 'Maya, in the wall' : 'The grating', b: V.grSay || 'It is warm, and there is a light in it, a long way in. It is breathing.\n\nThen you see that it isn’t the grating that is breathing. ' + (cop ? '“You’re a policeman,” it says. It does not seem to think that this is a good thing.' : '“You’re not a policeman,” it says.'), o };
      },
      hand(p, k) {
        const F = G.flags, V = G.v, s = t => inWall_(p, V, t); if (k === 'leave') { if (F.gr_who && !F.kid) V.grSay = '“Are you going?” says the wall.'; return Post.leave(p); } F['gr_' + k] = 1; after(.1, 'goal_');
        if (k === 'who') return s('It thinks about that. “Maya,” it says. “I’m ten. You’re not to tell anybody that I’m in here.”');
        if (k === 'he') return s('It is quiet for a bit. “My dad,” says Maya. “He’s not very well.”');
        if (k === 'theo') { F.b_knows = 1; return s('“Has he got a beard?” says Maya. “There’s a man in the bed by the window that isn’t a window. He’s nice. He said that his sister was coming. He said that she’d come on a bicycle.”\n\n' + (p.id === 'marcus' ? 'You write that down. Then you wonder who you are going to show it to.' : 'You find that you are sitting on the floor.')); }
        if (k === 'out') { if (!F.kid) { F.kid = 1; mark('kid'); } return s('“Not this way. It shut behind me, and there isn’t a handle. There’s one in the Chief’s room where I took out all the screws. But I can’t get there any more. I stuffed up two of the doors.”'); }
        if (k === 'how') return s('“So that he couldn’t come after me. Nor the ones with the tongues. I used my coat, and a blanket.” She thinks. “There’s a plan of it all. It’s in the room where they hang up their hats.”');
      }
    },
    p_duct: benchPost('p_duct', { room: 'p_lock', x: -1.65, z: 2.85, yaw: 0, name: 'The plan of the ducts', pose: 'use', r: 1.1, brave: 1.5, snd: 'clank', ok: F => !!F.kid && !F.ducts, label: 'Turn the dampers' }),
    tanner: {
      room: 'p_break', free: 1, panel: 'ask', pose: 'talk', snd: 0,
      view(F, V, p) { const o = []; if (!F.tb_tea) o.push(['tea', '“Is that tea?”']); if (!F.tb_boy) o.push(['boy', p.id === 'marcus' ? '“I came back up.”' : '“There was a young man at the front door.”']); if (F.gr_who && !F.tb_kid) o.push(['kid', '“There is a child in your wall.”']); if (!F.tb_theo) o.push(['theo', p.id === 'marcus' ? '“What happened to Brandt?”' : '“My brother. It was in August.”']); o.push(['leave', 'Let him get on with it']); return { t: 'Sergeant Tanner', b: V.taSay || (p.id === 'marcus' ? '“Hale,” he says. “You’ll have a cup of tea. It’s not the coffee.”' : '“You’re not Hale,” he says. “Never mind. Do you take milk? There isn’t any.”'), o }; },
      hand(p, k) {
        const F = G.flags, V = G.v, n = npc('tanner'); if (!n || k === 'leave') return Post.leave(p); F['tb_' + k] = 1; const s = t => hush_(V, n, 'taSay', t);
        if (k === 'tea') { sfx('pick', p, .6); gift_(p, 'tonic'); return s('“It’s off the roof,” he says. “It’s only rain. I have been very careful.” He puts it in your hands as if it might go off.'); }
        if (k === 'boy') return s(p.id === 'marcus' ? '“I can see that,” he says. “They mostly don’t.”' : '“Hale,” he says. “He’s gone down, under the planets, with a young woman who knows a good deal about locks. I’d have gone with him. I’ve only the one arm, and it’s his first night.”');
        if (k === 'kid') return s('“So that’s where the biscuits went,” he says. “It used to be a museum. It was always warm. There’s a plan of the ducts in the locker room, with the dampers on it, and it still works. I’ve never known why.”');
        if (k === 'theo') { F.b_tk = 1; return s('He puts the kettle down. “I took his statement,” he says. “It’s on the machine, in the glass room, upstairs. I would have typed it. I was told that nobody was going to want it typed.”'); }
      }
    },
    maya: {
      room: 'p_chief', free: 1, panel: 'ask', pose: 'talk', snd: 0,
      view(F, V, p) { const o = []; if (!F.ma_dad) o.push(['dad', '“What does your father do?”']); if (!F.ma_bed) o.push(['bed', '“Tell me about the man in the bed.”']); if (!F.ma_bead && F.pk !== 'give' && !F.ill) o.push(['bead', '“Doesn’t that hurt?”']); if (F.pikegone && !F.ma_arm) o.push(['arm', '“Was that your father?”']); if (F.th1 && !F.ma_him) o.push(['him', '“Does he know who you are?”']); if (!F.ill || F.well) o.push(V.mstay ? ['come', '“Come on.”'] : ['stay', '“Wait here for me.”']); o.push(['leave', 'Nothing']); return { t: 'Maya', b: V.maSay || 'She waits to see what you are going to say.', o }; },
      hand(p, k) {
        const F = G.flags, V = G.v, n = npc('maya'); if (!n || k === 'leave') return Post.leave(p); const s = t => hush_(V, n, 'maSay', t); if (k === 'stay') { V.mstay = 1; n.to = null; s('“How long for?” says Maya.'); return Post.leave(p); } if (k === 'come') { V.mstay = 0; V.mw = p.i; s('“All right,” says Maya.'); return Post.leave(p); } F['ma_' + k] = 1;
        if (k === 'dad') return s('“He makes people better,” says Maya. “He made me better. I was six. I had a room with a horse on the door.”');
        if (k === 'bed') return s('“They take a bottle out of him on Mondays. He says that it’s all right, he’s got a lot of it. He does voices.”');
        if (k === 'bead') return s('She puts her hand round it. “No. It’s only warm. It goes a bit quicker when I run.”');
        if (k === 'arm') return s('“It was his arm,” says Maya. She thinks about it. “I don’t know about the rest of him.”');
        if (k === 'him') return s('“He stopped,” says Maya. “When he got up close. Didn’t you see? He always used to stop, and then he’d say what was it that I came in for?”');
      }
    },
    theo: {
      room: 'n_ward', free: 1, panel: 'ask', pose: 'talk', snd: 0,
      view(F, V, p) { const A = V.A, o = [], el = p.id === 'elena'; if (!F.th_what) o.push(['what', '“What have they been doing to you?”']); if (!F.th_out) o.push(['out', '“Who else got out?”']); if (F.ill && !F.well) o.push(['again', '“Tell me again. Slowly.”']); if (F.b_str && !F.th_walk) o.push(['walk', '“Can you walk?”']); o.push(['leave', 'Let him rest']); return { t: 'Theo', b: V.thSay || (el ? 'He has got thinner, and he has got a beard. He looks at you as if somebody might be about to take you away and show him another one.' : '“You’re a policeman,” he says. “I’ve had some trouble with those.”'), o }; },
      hand(p, k) {
        const F = G.flags, V = G.v, A = V.A, n = npc('theo'); if (!n || k === 'leave') return Post.leave(p); const s = t => hush_(V, n, 'thSay', t, 4.5); F['th_' + k] = 1;
        if (k === 'what') return s('“They write things down,” he says. “They take a bottle on Mondays. They were very pleased with me. I got the bed by the window.”');
        if (k === 'out') return s(A.val ? '“Valerie did,” he says. “She shoots straight and she drives badly. If she’s got any sense, she’s a long way from here.” He thinks. “She’ll be in the town, then.”' : '“I don’t know,” he says. “I was asleep for some of it. They don’t tell you who didn’t.”');
        if (k === 'again') return s(!F.g_plasma && !F.b_set ? '“The bottle’s in the cold store, over the passage. It’s got my number on it. Then the white bench, then the thing that goes round.”' : !F.filled ? '“On the white bench. All of the bottle, and a drop out of the bead, and not one drop more.”' : '“Now it goes round until it’s clear. Put something the same weight on the other side, or it walks across the floor.”');
        if (k === 'walk') return s('“I can fall over in a straight line,” says Theo. “You’ll have to be the other leg.”');
      }
    },
    n_beam: benchPost('n_beam', { room: 'p_sewer', x: 1.52, z: -2.2, yaw: PI, name: 'The flood door', pose: 'use', r: 1.15, brave: 1.3, snd: 'clank', ok: F => !F.b_beam, label: 'Hang the weights for the flood door' }),
    n_rail: benchPost('n_rail', { room: 'n_hang', x: -2.8, z: 1.80, yaw: PI, name: 'The rail', pose: 'pull', r: 1.0, brave: 1.3, snd: 'chain', ok: F => !F.wkey, label: 'Bring them along the rail' }),
    n_fill: benchPost('n_fill', { room: 'n_ward', x: WB_.ben[0], z: WB_.ben[1], yaw: 0, name: 'The white bench', pose: 'use', r: 1.1, brave: 1.3, snd: 'valve', ok: F => !!F.b_set && !F.filled, label: 'Fill the glass' }),
    n_spin: benchPost('n_spin', { room: 'n_ward', x: 4.46, z: .75, yaw: PI / 2, name: 'The thing that goes round', pose: 'turn', r: 1.0, brave: 1.3, snd: 'clank', ok: F => !!F.filled && !F.b_sp, label: 'Load the spinner' }),
    n_crane: benchPost('n_crane', { room: 'n_freight', x: -.40, z: .0, yaw: 0, name: 'The hoist', pose: 'use', r: 1.15, brave: 1.6, snd: 'switch', ok: (F, V) => !F.b_hoist && !V.crD, label: 'Work the hoist' }),
    b_brake: { room: 'n_car', x: 1.33, z: -1.40, yaw: 0, name: 'The brake', pose: 'crank', r: 1.1, brave: .5, snd: 'clank', order: 1, ok: F => !!F.cburst && !F.pin, label: 'Hold the brake on', hold: (F, V) => V.slack > 0 ? 'It is slack. Now, the pin' : 'Hold it' }
  },
  waits: () => false,
  map: { p_hall: [0, 0, 8.5, 8.5], p_lock: [-7.05, 1.6, 5, 3.5], p_yard: [-9.0, 7.7, 8.5, 5.5], p_arms: [-6.8, -2.7, 4.5, 3.5], p_cells: [-12.1, 1.3, 3.5, 6.5], p_break: [-.9, 6.6, 3.5, 3], p_squad: [-3.2, -6.9, 7, 4.5], p_chief: [2.9, -6.2, 3.5, 3], p_cable: [6.6, -9.4, 2.5, 8], p_sewer: [9.7, -9.6, 2.5, 9], n_hang: [8.2, -2.4, 6, 4], n_spine: [13.0, -1.2, 3, 13], n_ctrl: [8.2, 8.1, 6, 4], n_cold: [18.5, -5.0, 7, 9], n_ward: [17.8, 1.9, 6, 3.5], n_freight: [24.7, 4.1, 7, 5], p_train: [19.2, 9.6, 4.5, 11], n_car: [23.4, 11.9, 3, 9.2] },
  ways: [['p_yard', 'p_lock'], ['p_lock', 'p_hall'], ['p_hall', 'p_arms'], ['p_arms', 'p_cells'], ['p_cells', 'p_break'], ['p_hall', 'p_break'], ['p_hall', 'p_squad'], ['p_hall', 'p_chief'], ['p_chief', 'p_cable'], ['p_cable', 'p_sewer'], ['p_sewer', 'n_hang'], ['n_hang', 'n_spine'], ['n_spine', 'n_ctrl'], ['n_spine', 'n_cold'], ['n_spine', 'n_ward'], ['n_ward', 'n_freight'], ['n_freight', 'p_train'], ['n_spine', 'p_train'], ['p_train', 'n_car']],
  mix: set => G.flags.seen_n_hang ? ['walker', 'walker', 'walker', ...(set ? ['loper'] : [])] : ['walker', 'walker', 'walker', 'walker', ...(set > 1 ? ['loper'] : [])],
  calm: () => { const F = G.flags; return !F.kid || !!F.seen_p_cable && !F.seen_n_hang || !!F.ill && !F.well && DF().set < 2 || !!F.th2; },
  blocks(r, F) {
    const V = G.v; if (r === 'p_cells' && V.cd) return CELL.map((c, i) => V.cd[i] < .7 ? barred(c.x, c.a, c.b) : 0).filter(Boolean);
    if (r === 'n_cold' && F.hole) return [[HOLE_[0] - 1.25, HOLE_[1] - 1.0, HOLE_[0] + 1.25, HOLE_[1] + 1.0, .2], [RACK_[0] - .34, RACK_[1] - .24, RACK_[0] + .34, RACK_[1] + .24, 1.3]];
    if (r === 'n_freight' && (V.crD ? V.crL && !V.crX : !F.b_hoist)) return [[GAPX - .75, ROWZ - .54, GAPX + .75, ROWZ + .54, 2.1]];
    if (r === 'n_car') { const o = [], M = mound_(); if (!F.cburst) o.push([-1.7, 7.75, 1.7, 9.0, 1.3]); if (M) { const k = Math.max(.9, M.z - .35); o.push([-1.8, k, 1.8, k + 2.9, 2.2]); } if (F.pin) o.push([-1.9, .16, 1.9, 9.2, .2]); return o.length ? o : null; }
    return null;
  },

  /* what lies where, and who is standing over it */
  setup(D, rg) {
    for (let i = 0; i < 3; i++) rg(); const V = G.v, F = G.flags, A = V.A = aft_(), am = n => Math.max(1, Math.round(n * D.loot)), W = (ty, r, x, z, o = {}) => newFoe(ty, r, x, z, { y: Stage.ht(Stage.get(r), x, z), ...o }), m = mob(), two = G.party.length > 1, old = Story.get(), me = G.party[0];
    Object.assign(V, { exit: 'n_car', quiet: 0, vr: .25, cd: A.fuse === 'cell' ? [0, 0, 0, 0] : [1, 1, 1, 1], cdn: 0, or: Bench.lay('p_orr').s0.slice(), orl: 0, orD: undefined, nh: [-99, -99], bk: [0, 0], tz: A.train === 'go' ? 15 : 0, ride: 0, airT: 99, knock: 0, ring: 0, flood: .10, fl2: .11, gate: 0, mw: 0, mstay: 0, cz: 0, cv: 1, knT: 0, slack: 0, brk: 0, enY: -1.70, enT: 3, enA: 0 });
    Object.assign(F, { dome: 1, below: 1, netpow: 1, power3: 1, air: 1, safe: 1, cageo: 1, cell3: 1, pf: 1, b_wet: 1, b_cold: 1, mirgot: 1, coldend: 1, gcase: 1, ...(A.enf === 'hole' ? { hole: 1, blk0: 1, blk1: 1 } : {}), shutgone: A.fuse === 'shut' ? 0 : 1, rtaken: A.gun ? 1 : 0, b_iou: A.gun ? 1 : 0, b_cas: A.enf === 'hole' && A.cas === 'hand' ? 1 : 0, b_kc: A.cas ? 1 : 0, dr_bed1: 1 }); for (const k of ['p_arms', 'p_cells2']) unlock(k);
    if (Array.isArray(old.chest) && old.act2a) V.chest = old.chest.slice(0, 24).map(i => i && ITEMS[i.k] ? { ...i } : null);
    newNpc('maya', 'p_chief', .9, -1.55, .75, 'gone', { pace: 1.3 }); newNpc('theo', 'n_ward', WB_.theo[0], -2.45, 0, 'lie', { as: 'theob' }).y = -.045; if (!who_('marcus')) newNpc('marcus', 'p_train', -.95, -2.75, 1.5, 'free', { talk: 0 }); newNpc('pike', 'p_cable', 2.0, 6, 0, 'gone', { talk: 0 }); if (A.tan === 'fixed') newNpc('tanner', 'p_break', 1.35, -1.80, PI, 'free', {});
    /* somebody passed her something through the letter slot */
    { const e = elen_() || me; if (A.front && A.gave === 'rounds') Bag.add(e, 'rounds', 10); else if (A.front && A.gave) Bag.add(e, 'bandage', 1); }

    /* the station. It has been gone through once already tonight, and some of them have got up again */
    W('walker', 'p_hall', -5.4, -3.2, { look: 'w_townB', yaw: .9, pace: .6 }); W('walker', 'p_hall', 4.4, -2.6, { look: 'w_copA', st: 'slump', sleep: 1, yaw: 2.2, pace: .66 }); if (two || m) W('walker', 'p_hall', 1.1, -7.4, { look: 'w_townD', yaw: -1.5, pace: .62 });
    if (A.tan === 'in') W('walker', 'p_lock', -2.55, -2.1, { look: 'x_tanner', yaw: .4, pace: .6, tann: 1 }); W('walker', 'p_lock', 3.3, 1.0, { look: 'w_townC', st: 'slump', sleep: 1, yaw: -2.2, pace: .64 });
    W('walker', 'p_arms', -2.7, .5, { look: 'w_copB', yaw: 1.4, pace: .6 }); if (two || D.set > 1) W('walker', 'p_arms', .8, 2.2, { look: 'w_townA', st: 'slump', sleep: 1, yaw: PI, pace: .7 });
    if (A.fuse === 'cell') for (const [c, x, z, k] of PENS_) newFoe('walker', 'p_cells', x, z, { look: k, pen: 1, push: 1, sleep: 1, cell: c, yaw: c > 2 ? -PI / 2 : PI / 2, pace: rr(.62, .8) }); else [[1.2, 1.6, 'w_townA'], [.3, -2.4, 'w_townE'], [1.9, 3.6, 'w_townD'], [-.9, 4.3, 'w_townF']].slice(0, [2, 2, 3, 4][D.set] + (two ? 1 : 0)).forEach(([x, z, k], i) => W('walker', 'p_cells', x, z, { look: k, yaw: rg() * TAU, pace: .58 + rg() * .2, ...(i % 2 ? { st: 'slump', sleep: 1 } : {}) }));
    SQUAD_.slice(0, 2).forEach(([x, z, y, k], i) => W('walker', 'p_squad', x, z, { look: k, st: 'seat', sleep: 1, yaw: y, desk: i + 1, pace: .66 })); W('walker', 'p_squad', 3.4, 1.4, { look: 'w_townE', yaw: -1.9, pace: .6 }); if (F.shutgone) { W('walker', 'p_squad', -5.6, 1.9, { look: 'w_townF', yaw: 1.2, pace: .7 }); if (m || D.set) W('walker', 'p_squad', .6, 2.6, { look: 'w_townC', yaw: 2.2, pace: .66 }); }
    /* under it */
    W('walker', 'n_spine', -1.3, 4.6, { look: 'w_docA', yaw: .3, pace: .6 }); W('walker', 'n_spine', 1.1, -5.4, { look: 'w_merc', st: 'slump', sleep: 1, yaw: -1.2, pace: .72 }); if (D.set || two) W('walker', 'n_spine', -.4, -9.6, { look: 'w_docB', yaw: .2, pace: .64 }); if (D.set > 1) W('loper', 'n_spine', 1.3, 9.4, { st: 'slump', sleep: 1, yaw: .2 });
    W('walker', 'n_cold', -5.1, 2.4, { look: 'w_docA', st: 'slump', sleep: 1, yaw: 1.6, rime: .85, pace: .5 }); if (m) W('walker', 'n_cold', 5.0, -1.9, { look: 'w_docB', st: 'slump', sleep: 1, yaw: -1.6, rime: .85, pace: .5 });
    if (A.enf === 'hole') newFoe('enforcer', 'n_cold', HOLE_[0], HOLE_[1] - .1, { yaw: PI, y: V.enY, st: 'away', keep: 1, rime: .9, inh: 1 }); else if (A.enf === 'shot') newFoe('enforcer', 'n_cold', 1.9, -1.2, { yaw: 1.2, st: 'dead', rime: .6 }); else { const f = newFoe('enforcer', 'n_cold', -2.0, -5.6, { yaw: 0, keep: 1, back: .5, downT: 55, st: 'chase' }); Object.assign(f, { lull: 5, known: 0, think: 0 }); }
    W('walker', 'n_freight', 5.2, -.9, { look: 'w_merc', yaw: -1.9, pace: .74 }); W('walker', 'n_freight', -3.34, 4.52, { look: 'w_mercB', st: 'slump', sleep: 1, yaw: PI - .14, pace: .74 }); if (two || D.set) W('walker', 'n_freight', 4.6, 3.4, { look: 'w_docB', yaw: -1.2, pace: .62 }); if (D.set > 1) W('loper', 'n_freight', 6.2, -2.0, { st: 'slump', sleep: 1, yaw: -1.5 });
    if (D.set > 1 && two) for (const R_ of ['p_hall', 'p_squad', 'n_spine'].slice(0, D.set)) { const [x, z] = spot(R_, 2.6); W('walker', R_, x, z, { yaw: rg() * TAU, pace: .6 + rg() * .3 }); }

    /* what there is to carry */
    put('p_hall', -1.4, -3.55, 'revolver', [6, 6, 5, 4][D.set], 1.10); put('p_hall', 1.1, -3.6, 'card', [2, 2, 1, 1][D.set], 1.10); put('p_hall', -5.05, 4.85, 'bandage', 1, .47); put('p_hall', 6.9, 3.1, 'rounds', am(6)); put('p_hall', -.9, -7.3, 'powder', 1); put('p_hall', -6.5, -3.85, 'rounds', am(6));
    put('p_lock', -2.8, .5, 'rounds', am(8), .47); put('p_lock', 1.5, -1.6, 'powder', 1, .47); if (D.set < 2) put('p_lock', .25, 3.2, 'bandage', 1, .43);
    put('p_break', .42, -2.50, 'rounds', am(8), .92); put('p_break', -.1, .45, 'alcohol', 1, .76); put('p_break', -3.0, 2.4, 'powder', 1, .76); put('p_break', .9, .1, 'bandage', 1, .76); if (D.set < 3) put('p_break', -.4, .2, 'card', 1, .76);
    put('p_arms', 3.2, 2.35, 'shells', am(4), 1.07); put('p_arms', -2.6, 1.85, 'crowbar', 1, .76); put('p_arms', -2.5, -2.72, 'powderr', 1, .47); put('p_arms', -3.75, 2.75, 'rounds', am(8), .92);
    put('p_cells', -2.35, 4.35, 'rounds', am(6), .77); put('p_cells', 2.75, 5.3, 'bandage', 1, .47); put('p_cells', 3.1, -5.8, 'powder', 1, 1.15);
    put('p_squad', -1.2, -.35, 'pistol', [12, 10, 8, 6][D.set], .77); put('p_squad', 2.5, -.9, 'rounds', am(8), .77); put('p_squad', 6.6, 2.62, 'salve', 1, .80); put('p_squad', -6.1, 4.0, 'powderr', 1, 1.38); put('p_squad', -4.6, -1.2, 'shells', am(4), .77);
    put('p_chief', -2.35, -1.45, 'rounds', am(6), .775); put('p_chief', -1.7, -1.5, 'heavy', am(2), .78); put('p_chief', -.9, 2.65, 'bandage', 1);
    put('p_cable', 1.95, -1.8, 'shells', am(4)); put('p_cable', 1.9, 1.6, 'rounds', am(10)); put('p_sewer', -.4, 6.0, 'rounds', am(12)); put('p_sewer', 1.0, 2.6, 'shells', am(4)); put('p_sewer', 1.3, -7.7, 'bandage', 1); put('p_sewer', -1.9, -4.0, 'powder', 1);
    put('n_hang', -2.0, 2.9, 'rounds', am(8)); put('n_hang', 5.5, 2.7, 'bandage', 1); put('n_hang', 2.1, 3.42, 'powderr', 1, .78); put('n_hang', .4, -2.0, 'rounds', am(6));
    put('n_spine', -2.5, 11.3, 'bandage', 1, .80); put('n_spine', 2.45, -10.1, 'rounds', am(10), .48); put('n_spine', -2.7, 5.0, 'powderr', 1, .47); put('n_ctrl', -3.3, 2.3, 'card', 1, .84); put('n_ctrl', -4.4, 2.35, 'bandage', 1, .84); put('n_ctrl', 2.5, 2.35, 'rounds', am(10), .84); put('n_ctrl', 3.75, 2.35, 'heavy', am(2), .846);
    put('n_cold', RACK_[0], RACK_[1] - .05, 'plasma', 1, 1.02); put('n_cold', -4.5, -6.7, 'shells', am(4), .84); put('n_cold', 5.0, 7.5, 'heavy', am(3), .62); put('n_cold', .2, 2.0, 'rounds', am(8), .94);
    put('n_ward', -5.35, -2.45, 'bandage', 1, .78); put('n_ward', 3.55, 2.95, 'tonic', 1, .87); put('n_ward', 5.6, 3.0, 'rounds', am(8), .87);
    put('n_freight', 4.2, -4.0, 'rounds', am(10), 1.06); put('n_freight', 5.6, -4.05, 'shells', am(5), 1.06); put('n_freight', 6.2, 2.9, 'bandage', 1); put('n_freight', -1.6, 3.9, 'powder', 1); put('n_freight', 5.9, -.4, 'heavy', am(3));
    put('p_train', 4.25, -7.4, 'rounds', am(12), .46); put('p_train', 4.25, 8.4, 'shells', am(5), .46); put('p_train', 3.0, 10.25, 'bandage', 1, .84); put('p_train', 4.0, 6.0, 'heavy', am(3), .90); if (D.set < 2) put('p_train', .1, 11.5, 'tonic', 1, .72);
    put('n_car', 1.34, -2.95, 'rounds', am(12), .50); put('n_car', 1.52, -2.60, 'shells', am(5), .50); put('n_car', 1.10, -7.45, 'bandage', 1, .86); put('n_car', -1.15, -4.85, 'crowbar', 1);
    brandtGoal(); after(1.6, 'b_hear', 0);
  },

  talk(p, n) { p.yaw = Math.atan2(n.x - p.x, n.z - p.z); if (['maya', 'theo', 'tanner'].includes(n.id)) return Post.take(p, n.id); },
  step: (dt, F, V) => brandtStep_(dt, F, V),

  on(ev, a, b, c) {
    const F = G.flags, V = G.v, hum = a && a.person && (a.ctl !== 'ai' || !humans().length);
    if (ev === 'enter') {
      /* he was coming after them. But there is a bed in that room, and it has not been made */
      if (a.room === 'n_freight' && F.th2 && !F.b_bar && !F.b_broke && !V.bedT) { const f = tho_(); if (f && f.room === 'n_ward') { V.bedT = 1; const far = f.x < 3.2; f.stay = [14, 11, 8, 6][DF().set]; f.stY = far ? Math.atan2(WB_.kid[0] - f.x, WB_.kid[1] - f.z) : -PI / 2; after(.9, 'b_bedt', far ? 1 : 0); } }
      if (a.room === 'p_squad' && V.sqT === undefined) V.sqT = 0;
      if (a.room === 'p_chief' && F.b_out && !F.maya1 && hum) return Late.b_maya(a.i);
      if (a.room === 'n_ward' && !F.theo && hum) return Late.b_bed(a.i);
      if (a.room === 'p_train' && !F.b_met && hum) return Late.b_met(a.i);
      if (!hum || F['in1_' + a.room]) return brandtGoal(); F['in1_' + a.room] = 1; const A = V.A;
      const s = { p_lock: 'Lockers, and a row of hats. There is a plan on the wall, and it has got nothing to do with policemen.', p_break: (V.chest || []).some(Boolean) ? 'There is a clock for the cards, and a trunk. Somebody has been putting things by in it all evening.' : A.tan === 'fixed' ? 'There is a kettle on. There is a trunk as well, and a clock for the cards.' : 'Somebody has left the coffee on. There is a trunk, and a clock for the cards.', p_arms: F.rtaken ? 'A rack for five guns. Somebody has left a card in it.' : 'A rack for five guns, and one gun in it.', p_cells: A.fuse === 'cell' ? 'They have had their arms through the bars for so long that they have forgotten what for.' : 'Somebody has let them all out. It was probably meant kindly.', p_squad: 'They were at their desks. One or two of them have gone back to them.', p_cable: 'It is a good deal older than the books are. There is a draught, and it has been somewhere wet.', p_sewer: 'It is only a drain. But somebody has looked after it, and nobody looks after a drain.', n_hang: 'They are all on hooks, and they have all been tied at the neck, and labelled. They are swinging a little. There is no wind.', n_spine: 'A long white passage, with a stripe along the wall, for people who might get lost.', n_ctrl: 'There is a light on, and a trunk, and a clock for the cards. Behind the glass there are people in the lamps.', n_cold: F.hole ? 'There is a hole in the floor, and it is not on the plan. There is somebody in it.' : 'Cold enough to hurt your teeth.', n_freight: 'Everything in here has a label on it, and there is the same address on all of them.' }[a.room]; if (s) tell(a, s, 5); brandtGoal();
    }
    if (ev === 'pick') { const k = b && b.k; if (BKEY_.includes(k) && !F['g_' + k]) { F['g_' + k] = 1; after(.05, 'goal_'); if (k === 'plasma') Late.b_eleven(a.i); if (k === 'pendant') tell(a, 'It is warm. It is a good deal warmer than he is.', 3.5); if (k === 'wardkey') tell(a, 'A ward key, on a bit of bandage. You say that you are sorry. It seems to be what one does.', 4); } }
    if (ev === 'bossDown' && a && a.ty === 'thorne') { V.thN = (V.thN || 0) + 1; const k = V.thN === 1 ? 'shells' : V.thN === 2 ? 'longmag' : V.thN === 3 ? 'heavy' : 0; if (k) drop(a.room, a.x + .5, a.z + .35, k, k === 'shells' ? Math.max(2, Math.round(5 * DF().loot)) : k === 'heavy' ? Math.max(1, Math.round(3 * DF().loot)) : 1); for (const q of us_()) if (q.room === a.room) tell(q, ['He goes down, and puts out a hand to save himself. It is the other hand. It is quite an ordinary one.', 'He goes down. There are all sorts of things in the pockets of that coat.', 'He goes down. It is only for a bit.'][Math.min(2, V.thN - 1)], 4); }
    if (ev === 'bossUp' && a && a.ty === 'thorne') for (const q of us_()) if (routeLen(q.room, a.room) < 3) tell(q, a.torn ? 'It has started again. You can hear it from here.' : 'He gets up, and straightens his coat.', 2.5);
    if (ev === 'bossDown' && a && a.ty === 'enforcer') for (const q of us_()) if (q.room === a.room) tell(q, 'It goes down. It is used to that.', 3);
    if (ev === 'marm') { const k = V.marN = (V.marN || 0) + 1; for (const q of us_()) if (q.room === 'n_car') tell(q, k < 2 ? 'There is a hand on the pin. It is the right hand, in the right place. He has read the card as well.' : k < 3 ? 'It is back on the pin. Anything that hurts will shift it.' : 'The hand is back.', k < 2 ? 4 : 2.6); }
    if (ev === 'mback') for (const q of us_()) if (q.room === 'n_car') tell(q, b === 2 ? 'He goes all the way back to the end of the car, and they go with him. He is holding on to himself. It will not last.' : b ? 'He lets go, and goes back. Now.' : 'The arm comes away from the pin. Now.', 3.2);
    if (ev === 'swing' && a && a.room === 'n_car') { const M = mound_(); if (armOver_(M) && hyp(a.x - MND.arm[0], a.z - MND.arm[1]) < 1.35) hurtFoe(M, 16 + ((b && b.dmg) || 10) * .35, a, { part: -1 }); }
  },

  choice(id, k, p) {
    const F = G.flags, V = G.v; if (id === 'blanket') return Late.b_tug(k, p ? p.i : V.blI || 0); if (id === 'pike') return Late.b_arm(k, p ? p.i : V.piI || 0); if (id === 'theo') return Late.b_go(k, p ? p.i : V.thI || 0); if (id === 'papa') return Late.b_papa(k, p ? p.i : V.paI || 0);
  },
  outro: F => [{ r: 'n_car', e: [.95, 1.35, -5.6], e2: [.75, 1.3, -5.2], t: [-1.35, .85, -3.1], f: 40, d: 9.5, dof: 3.2, dk: .45, snd: 'engine' }],
  ending(n, F) {
    const V = G.v, b = boy_(), lost = who_('marcus') && !who_('marcus').saved && !F.solo, el = who_('elena'); if (el && !el.saved) return ['The man in the next bed', 'It comes out of the side of a hill, a little before it gets light. There are three of them, and nobody has said anything for a long time.\n\n“She came on a bicycle,” says Theo. “I want somebody to write that down.”'];
    const cop = lost ? '\n\nThere is a policeman’s cap on the brake. Nobody likes to move it.' : ''; return F.thon ? ['A headwind', 'It comes out of the side of a hill, a little before it gets light, a long way from anywhere. There is a lane there, and a gate, and somebody has left a bicycle against the gate.\n\nIt is too big for you, and one of the tyres is soft.\n\n“All of us?” says Theo. “On that?”\n\n“I’ve carried worse,” you say.' + cop] : ['He said that he’d be along', 'It comes out of the side of a hill, a little before it gets light, a long way from anywhere. Nobody says how many of you there are.\n\nMaya has counted. She sits down at the edge, with her feet over the line, and looks at the hole that you came out of.\n\n“He said that he’d be along,” she says.\n\nHe did say that.' + cop];
  },
  coda(F, V, won) {
    if (!won) return ['Somebody in an office at Westbridge takes three pins out of a map, and puts them back in the box.']; const A = V.A, o = [];
    o.push(F.thon ? 'A medic has the end of a bottle of himself in his pocket. He does not know yet what it is worth.' : 'In a ward with a field in the window there is a man sitting on the edge of a bed. He is waiting until he can feel his feet.'); if (F.b_kc) o.push('There is a grey coat on a nail in the freight hall, with three holes where there used to be a face.');
    o.push(F.b_bait ? 'He had both of the cases, in the end. They were his, when all is said and done.' : have_e('gcase') ? 'There is a steel case under the bench, the size of a lunch box. Nobody has said anything about it.' : F.hole ? 'In the cold store something has got one arm out, and then the other.' : 'The cold store has got a good deal warmer.');
    o.push(F.pk === 'push' ? 'The Chief’s office has burnt out. The books were only backs.' : 'In the Chief’s office the electric fire is still on.'); o.push('In Oakhaven it is nearly morning. Somebody called Valerie Marsh has stopped a truck on Mill Street, because of what is standing in the road.'); return o;
  },
  tale: (F, V, won) => !won ? {} : ({ act2b: 1, theo_b: F.thon ? 'out' : 'left', b_pike: F.pk || 0, b_case: F.b_bait ? 'bait' : have_e('gcase') ? 'kept' : 0, b_marcus: (() => { const m = boy_(); return m && m.saved ? 1 : 0; })(), b_papa: F.papa || 0, b_tan: V.A.tan }),
  objs(p, add, F, r) { const V = G.v; for (const T of BTODO_) if ((!T.r || T.r === r) && T.ok(F, V, p)) { const q = T.at ? T.at(F, V, p) : [T.x, T.z]; if (q) add(q[0], q[1], T.q || 1.15, typeof T.l === 'function' ? T.l(p, F, V) : T.l, w => doIt_(w, T), T.pri); } },
  job: a => brandtJob_(a), draw() { },
  zero() { Late.b_late(); }
});
