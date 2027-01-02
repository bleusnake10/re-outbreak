/* ---------- act three, the last bus: what there is to read, whom there is to talk to, and what lies where ---------- */
const score_ = () => { const s = (vale_() || us_()[0] || { sc: {} }).sc; return { shots: s.shots || 0, hits: s.hits || 0, doors: s.doors || 0, downs: s.downs || 0, hurt: s.hurt || 0 }; }, times_ = n => n === 1 ? 'once' : n === 2 ? 'twice' : `${num_(n)} times`;
const ACK_ = (() => { let q = null; return () => q || (q = SEATS_().filter(s => Math.abs(Math.abs(s[0]) - 1.61) < .05 && s[1] > -1.5 && s[1] < 4).sort((a, b) => a[1] - b[1])[0] || SEATS_()[0]); })();
/* somebody in the earpiece: what he says is in the panel, and it is in your ear as well */
const line_ = (p, V, t) => { V.tlSay = t; const q = t.match(/“[^”]*”?/g); if (q) voice('Mateo', q.join(' ').replace(/[“”]/g, ''), clamp(t.length / 24, 2.5, 8)); };
const tel_ = (room, x, z, yaw) => ({
  room, x, z, yaw, name: 'The house telephone', panel: 'ask', pose: 'phone', r: 1.05, brave: 1.3, snd: 'pick', ok: (F, V) => !!V.telOn, label: 'Pick up the telephone',
  view(F, V, p) {
    const o = []; if (!F.tl_need) o.push(['need', '“What do you need?”']); if (!F.tl_them) o.push(['them', '“What is the matter with them?”']); if (!F.tl_who) o.push(['who', '“Who is this?”']); o.push(['leave', F.tl_need ? '“Don’t go anywhere.”' : 'Hang up']);
    return { t: 'The projection box', b: V.tlSay || '“Hello? Is that somebody?” It is a man, and he is trying to be quiet. “I pressed the button. I wasn’t sure that it still did anything.\n\n“I’m up in the projection box. I’m locked in. There are two hundred and twelve people in the hall, and so long as there’s a picture on they’ll sit and watch it. This one has got about five minutes left.”', o };
  },
  on(p) { const V = G.v, F = G.flags; if (!V.tlSay && !F.tl_h) { F.tl_h = 1; voice('Mateo', 'Hello? Is that somebody? I pressed the button. I wasn’t sure that it still did anything. I’m up in the projection box. I’m locked in.', 6.5); } },
  off() { after(.1, 'c_hung'); },
  hand(p, k) {
    const F = G.flags, V = G.v; if (k === 'leave') return Post.leave(p); F['tl_' + k] = 1;
    if (k === 'need') { Late.c_called(); return line_(p, V, '“Another reel. There’s an iron cupboard, on the stage. And there’s a key to this door round Denny’s neck. Row C, on the end. He’s got a vest on, like mine.”\n\nHe thinks. “Say thank you to him,” he says.'); }
    if (k === 'them') return line_(p, V, '“They’re tired,” he says. Then he says, “I don’t know. They were all right on Thursday.\n\n“They won’t mind you, if you walk. They don’t like it when people run.”');
    if (k === 'who') return line_(p, V, '“Mateo. I’m with the Relief.” There is a bit of a wait. “I’m the one who told them where to sit.”');
  }
});

Object.assign(SCN.pursuit, {
  notes: {
    teague: { t: 'A card in the ironmonger’s door', at: ['c_mill', 7.55, -5.75], b: 'CLOSED until we have seen what this is.\n\nMiss Marsh. You can have the truck if you want it. The key is where you know. The left-hand door sticks.\n\nI have put my box behind the seat. It was for rabbits.\n\nMy boy is up at the Water Board. If you should see him, will you tell him that I have gone to the pictures?\n\nR. TEAGUE, Senr.' },
    fence: { t: 'Barrier 4, Mill Street', at: ['c_mill', -10.55, .1], opt: 1, b: 'FRIDAY\n\n19.00 Shut.\n\n19.20 A lady wanted to know when it would be open. Told her tomorrow.\n\n19.40 The same lady.\n\n21.00 A tanker has been brought up and parked across. Asked whose it was. Was told that it was everybody’s.\n\n23.30 The same lady. She has brought me a cup of tea.\n\nSATURDAY\n\n02.15 Mr. Sable came round with a camera. He said that we could go home now. I said, what about all these people? He said that I needn’t worry, they had been counted.' },
    many: { t: 'How many', at: ['c_lobby', 2.35, 2.05], b: 'POINT C. THE REGENT.\n\nThursday, 6 o’clock: 61.\n8 o’clock: 118.\nHalf past nine: 190.\nQuarter past ten: 212.\n\n212 altogether. They have each got a blanket and a number. I have told them eleven o’clock.\n\n(Underneath:) I said eleven o’clock.\n\n(Underneath that:) I have put a film on.' },
    full: { t: 'A typed note', at: ['c_lobby', -4.6, 2.75], b: 'Mr. Ruiz.\n\nPoint C is full. Please do not open it to anybody else.\n\nThe buses were cancelled on Wednesday. I did not like to say so in front of people. I find that they are a good deal calmer when there is something to wait for, and it makes them very much easier to count.\n\nYou have a kind face. Please go on using it.\n\nV. SABLE' },
    iron: { t: 'The iron', at: ['c_stage', -1.45, -2.3], b: 'THE SAFETY CURTAIN\n\nIt weighs seven tons. It is to be let down once in every performance, in front of the audience, so that they can see that it works.\n\nThe lever is in the hall, on the wall, by the side door. It comes down in front of the screen, all in one go. It does not stop for anything.\n\nSTAND CLEAR OF THE LINE.\n\n(In pencil:) It won’t come down at all while the winch has got no wheels in it. They are in the box. I’m not doing it, I did it last time. F.' },
    tally: { t: 'What he has written on the wall', at: ['c_booth', 2.55, 1.35], b: 'THURS. 11.20. No buses. They are getting up.\n\n11.25. Put the film on. They sat down.\n\n1.10. End of the film. They got up. Put it on again.\n\nFRI. 4 in the morning. There is a lady in G who has stopped answering. I have covered her up, so that she won’t be looked at.\n\n9.00. I have covered up forty.\n\n2 o’clock. I have covered them all up now. Nobody has said anything since dinner time. They still sit down when I put it on.\n\nI know all the words.' },
    sheet: { t: 'The driver’s sheet', at: ['c_square', -8.0, 1.75], when: F => !!F.c_bdoor, b: 'SERVICE 9. SQUARE, REGENT, GENERAL HOSPITAL.\n\nFRI. 12.00 Was told to stop here, and wait for the people from the Regent.\n\n14.00 Nobody from the Regent.\n\n16.40 Some ladies and gentlemen have begun to queue. Told them that I was waiting for the people from the Regent. They said that they would wait as well.\n\n18.00 Asked on the wireless, should I go? Was told to wait.\n\n21.15 I don’t feel very well. I have shut the doors, so as not to give it to anybody.' },
    card: { t: 'A card, out of the air', at: ['c_square', .4, 5.0], when: F => !!F.c_card, b: () => { const s = score_(); return `It has come down from somewhere. It was still turning over when you picked it up.\n\nAEGIS. TRIAL 2. SUBJECT: MARSH, V.\n\nTo ${at_('card') || 'now'}.\nSHOTS: ${s.shots}. HITS: ${s.hits}.\nDOORS: ${s.doors}.\nHURT: ${s.hurt ? times_(s.hurt) : 'no'}.\nSTOPS FOR PEOPLE: yes.\n\nThe ink is wet.`; } },
    log: { t: 'The log', at: ['c_tower', -1.78, 3.72], b: () => { const s = score_(), F = G.flags, o = ['SAT. 16. MARSH, V. Mill Street, from the clock.', '05.10 Stops the truck. 2.2 seconds. Good.', F.tr_in ? '05.11 Does not get out of it. Drives at him. Very good.' : '05.11 Out by the other door. Leaves the box behind.']; const a = (k, t) => { if (at_(k)) o.push(`${at_(k)} ${t}`); }; a('in', 'R. has let her in. He would.'); a('ack', 'Lifts a blanket. Puts it back.'); a('burn', 'Picture stops. I had hoped for longer.'); a('iron', 'The iron. I had not thought of that. Nor had he.'); a('rope', F.c_rope === 'cut' ? 'Has cut R. down. Did not take long over it.' : 'Has held on to R. It cost her.'); a('sq', 'In the square. She is looking up.'); a('queue', 'Polite to the queue.'); a('bus', 'A bus.'); return o.join('\n\n') + `\n\nSHOTS ${s.shots}. HITS ${s.hits}. DOORS ${s.doors}.\nSUITABLE.\n\nAt the bottom there is a space for the time at which you will be reading this. He has filled it in. ${Chest.time().replace(':', '.')}.\n\nIt is right.`; } },
    lett: { t: 'A letter, pinned to the board', at: ['c_tower', 1.95, 4.15], b: 'AEGIS BIO-CORP. WESTBRIDGE.\n\nMr. Sable.\n\nEverything that has been in contact with the water is to be seen to by six on Sunday morning. We have been promised good weather.\n\nYou will want to be out by four. Please bring the films, the cards, and whatever you can of the subject.\n\nYou need not trouble to tell the Relief.' }
  },
  mine: {
    valerie: { at: ['c_mill', -1.4, 3.95], l: 'Look up at your window', t: 'Nine, Mill Street', b: 'Second floor. Mrs. Ackerley doesn’t hold with people who go out at night, but she has never said so. She has left you a flask on the step, with a saucer on it.\n\nYour lamp is on, and it shows up the glass. Somebody has written on it with a finger, from the inside. It is only a date. It is today’s.\n\nYou have never written on the glass.', give: ['tonic', 1] },
    mateo: { at: ['c_booth', 2.3, .2], l: 'Look at your list', t: 'Your list', b: 'Two hundred and twelve names. You asked every one of them how it was spelt.\n\nBeside each of them you have put where they were going to be met, and by whom. It took you until one in the morning.' }
  },
  ev: [['road', 'Met somebody in the road'], ['rung', 'Knocked, and was let in'], ['call', 'Picked up the telephone'], ['bkey', 'Said thank you to him'], ['ack', 'Found your landlady'], ['gear', 'Mended the iron'], ['lace', 'Saw yourself on a film'], ['iron', 'Let the iron down on it'], ['box', 'Went back for the box'], ['rope', 'Somebody on the end of a line'], ['queue', 'Let them get on'], ['bus', 'Let the brake off'], ['radio', 'Raised Ruth'], ['arms', 'A quarter to three'], ['log', 'Read what he wrote about you'], ['gaff', 'Made something of its own out of it'], ['bell', 'Rang it'], ['line', 'Somebody on the end of another line']],
  hides: { c_mill: [[12.1, -5.35, 'in the doorway of the radio shop', 0]], c_alley: [[3.0, 2.95, 'behind the skip', PI]], c_lobby: [[6.70, 3.25, 'behind the kiosk', -PI / 2]] },
  locks: {
    front: { when: () => !!G.flags.c_rel && !!G.flags.tr_over && !G.flags.c_shut, msg: () => { const F = G.flags; return F.tr_in ? 'There is a truck in it. It is yours.' : G.me && G.me.room === 'c_lobby' ? 'It has bolted itself again. Through the glass the street is a good deal fuller than it was. They heard you knocking.' : F.c_rung ? 'It is still bolted. There is a light on, a long way up.' : 'Glass, and brass, and a bolt at the top and the bottom. There are lights on inside.'; } },
    gate: { when: () => !!G.flags.tr_in, msg: () => G.flags.tr_over ? 'The truck is lying across it, on its side.' : 'It is shut.' },
    hall: { msg: () => G.me && G.me.room === 'c_aud' ? 'It gives as far as the chain. The chain is on the other side.' : 'A chain, through both of the handles, and a card. POINT C IS FULL. DO NOT OPEN.' },
    box: { key: 'boothkey', msg: () => G.flags.c_burn ? 'The stairs have caught. They are very old stairs.' : G.me && G.me.room === 'c_booth' ? 'It is locked, from the other side. You have had two days to get used to it.' : G.flags.c_call ? 'PROJECTION. “It’s locked,” says somebody, behind it. “I did say.”' : 'PROJECTION. It is locked, and there is a light on behind it, going round.' },
    stage: { when: () => !!G.flags.c_rel || !!G.flags.seen_c_stage, msg: () => G.flags.c_rung ? 'Not yet. There is somebody coming, or there is not.' : 'STAGE DOOR. There is no handle on this side. There is a bell.' },
    hatch: { when: () => G.flags.port === 'up', msg: () => G.flags.port === 'down' ? 'It is hot. There is something burning up there as well.' : 'It weighs what two people weigh.' },
    fire: { when: () => !!G.flags.seen_c_roof, msg: 'The fire escape. It is let down from the top.' },
    end: { when: () => !!G.flags.keys, msg: 'A padlock, and a card. BACK SOON. M. RUIZ.' },
    tdoor: { when: () => !G.flags.c_barred && !qdoor_(), msg: () => G.me && G.me.room === 'c_shaft' ? 'You have barred it. It was a good idea.' : G.flags.c_barred ? 'It is barred, on the inside.' : 'They are standing in front of it, in a line, with their bags. The first of them has got her hand on the handle.' },
    trap: { when: () => !!G.v.over, msg: 'It opens upwards, and there is nothing over it but a bell, and the weather. There is no sense in being up there until there is somebody to wave to.' }
  },

  posts: {
    t_wheel: { room: 'c_mill', x: 3.56, z: .9, yaw: -PI / 2, name: 'The wheel', pose: 'drive', snd: 0, ok: F => !F.tr_in && !F.tr_over, see: () => false, hold: 'Hold on to the wheel', cam: { p: [3.90, 1.80, .34], t: [1.0, 1.52, .52], f: 60, r: 2 } },
    c_tel1: tel_('c_lobby', 6.25, -1.95, PI / 2), c_tel2: tel_('c_stage', 6.25, -1.55, PI / 2),
    mateo: {
      room: 'c_booth', free: 1, panel: 'ask', pose: 'talk', snd: 0,
      view(F, V, p) { const o = []; if (!F.mt_bus) o.push(['bus', '“Are there any buses?”']); if (!F.mt_sab) o.push(['sab', '“Who is Mr. Sable?”']); if (!F.mt_rad) o.push(['rad', '“Is there a radio that works?”']); if (!F.mt_go) o.push(['go', '“You could have gone.”']); o.push(['leave', 'Get on with it']); return { t: 'Mateo', b: V.mtSay || '“It goes in from the top,” he says. “The red line’s where the film runs. I’d do it, but I’ve got to keep a hand on this one.”', o }; },
      hand(p, k) {
        const F = G.flags, V = G.v, n = npc('mateo'); if (!n || k === 'leave') return Post.leave(p); F['mt_' + k] = 1; const s = t => hush_(V, n, 'mtSay', t, 4.5);
        if (k === 'bus') return s('“There’s one,” he says. “It’s in the square. It’s been there since Friday noon, with its lights on. I asked him to wait for us.”');
        if (k === 'sab') return s('“My supervisor. He’s very polite. He asked me how many of them there were, and when I told him, he said ‘good’.”');
        if (k === 'rad') return s('“There’s one in the clock tower. He’s got his things up there. He says that you can see everybody.”');
        if (k === 'go') return s('“I said that I’d stay until they had all been fetched,” says Mateo. He isn’t being brave about it. It is only what he said.');
      }
    },
    c_lace: benchPost('c_lace', { room: 'c_booth', x: -.3, z: -.52, yaw: PI, name: 'The second machine', pose: 'use', r: 1.15, brave: 1.3, snd: 'clank', ok: F => !!F.c_reel && !F.c_laced, label: 'Lace the film into the second machine' }),
    c_gears: benchPost('c_gears', { room: 'c_stage', x: .4, z: -1.86, yaw: PI, name: 'The winch', pose: 'use', r: 1.15, brave: 1.5, snd: 'clank', ok: F => !F.geared && !F.c_burn, label: 'Put the wheels back in the winch' }),
    c_tune: benchPost('c_tune', { room: 'c_tower', x: 3.10, z: -2.95, yaw: PI / 2, name: 'The radio', pose: 'use', r: 1.2, brave: 1.6, snd: 'switch', ok: F => !F.c_tuned, label: 'Work the radio' }),
    c_faces: Object.assign(benchPost('c_faces', { room: 'c_tower', x: 0, z: 1.42, yaw: PI, name: 'The brass plate', pose: 'use', r: 1.25, brave: 1.6, snd: 'clank', ok: F => !!F.c_tuned && !F.faces, label: 'Set the hands of the clock' }), { on() { const F = G.flags; if (!F.cfree) { F.cfree = 1; sfx('drop', at3_('c_tower', 0, 0, 2), 1.4); tellAll('You let go of the hands. On all four sides of you they drop, and swing, and stop where they like.', 4); } } })
  },
  waits: () => false,
  map: { c_mill: [0, 8.5, 14.5, 5], c_lobby: [1.2, 3.1, 6.6, 4.4], c_aud: [2.0, -4.6, 7.6, 9.6], c_booth: [7.7, 2.6, 4.0, 3.0], c_roof: [9.8, -2.8, 5.6, 5.0], c_stage: [-5.8, -7.0, 6.2, 3.6], c_alley: [-7.2, .2, 9.2, 3.2], c_square: [-16.2, -.8, 7.6, 7.2], c_shaft: [-16.0, -7.3, 4.0, 4.0], c_tower: [-10.9, -11.9, 4.6, 4.2], c_bell: [-4.9, -13.3, 4.6, 4.2] },
  ways: [['c_mill', 'c_lobby'], ['c_mill', 'c_alley'], ['c_lobby', 'c_aud'], ['c_lobby', 'c_booth'], ['c_aud', 'c_stage'], ['c_stage', 'c_alley'], ['c_booth', 'c_roof'], ['c_roof', 'c_alley'], ['c_alley', 'c_square'], ['c_square', 'c_shaft'], ['c_shaft', 'c_tower'], ['c_tower', 'c_bell']],
  mix: set => ['walker', 'walker', 'walker', 'walker', ...(set > 1 ? ['loper'] : [])],
  /* she is in the street and he is at the top of a stair, and nobody can help anybody up */
  apart: () => !G.flags.met,
  calm: () => { const F = G.flags; return !F.c_in || !!F.met || !!F.in1_c_square; },
  /* whose hand is on what: nobody runs in front of people who are watching a film */
  hush: a => { const F = G.flags; return a.room === 'c_aud' && F.film && !F.c_up ? 2 : a.room === 'c_square' && !F.linego && !F.c_drop && !G.foes.some(f => f.room === 'c_square' && f.st === 'chase') ? 2 : 0; },
  blocks(r, F) {
    const V = G.v, o = []; if (r === 'c_mill') { if (F.tr_over) o.push([-12.9, -5.75, -7.2, -3.2, 1.9]); if (F.tr_in) o.push([-.98, -7.0, .98, -1.15, 1.9]); }
    if (r === 'c_lobby' && F.tr_in) o.push([-.98, 3.85, .98, 5, 1.6]); if (r === 'c_aud' && V.iron > .5) o.push([-8, -6.92, 8, -6.50, V.irU > .6 ? 1.1 : 3]);
    if (r === 'c_square') { if (F.busin) o.push([4.6, 1.85, 12, 4.55, 2.6]); else { const x = BUSP_[0]; o.push([x - 4.45, BUSP_[1] - 1.26, x + 4.45, BUSP_[1] + 1.26, 2.6]); } }
    return o.length ? o : null;
  },

  /* what lies where, and who is standing over it */
  setup(D, rg) {
    for (let i = 0; i < 3; i++) rg(); const V = G.v, F = G.flags, am = n => Math.max(1, Math.round(n * D.loot)), W = (ty, r, x, z, o = {}) => newFoe(ty, r, x, z, { y: Stage.ht(Stage.get(r), x, z), ...o }), m = mob(), co = who_('mateo'), two = !!co, old = Story.get(), v = vale_() || G.party[0], s = D.set;
    Object.assign(V, { exit: 'c_bell', quiet: 0, vr: .25, mw: v.i, nr: [], tm: {}, iron: 0, irU: 0, irW: 0, shade: 0, bl: { a: 0, v: 0 }, nhp: 1, rsT: 6, rvT: 30, auT: 0, telOn: 0, parts: 0, bdN: 0, old: { theo: old.theo || 'well', tags: old.tags || 0 } });
    Object.assign(F, { film: 1, proj: 1, power: 1, house: 0, chain: 1, cutout: 0, geared: 0, c_cov: 0, c_up: 0, busin: 0, ndial: 0 }); if (Array.isArray(old.chest) && old.act2a) V.chest = old.chest.slice(0, 24).map(i => i && ITEMS[i.k] ? { ...i } : null);
    /* she is at the wheel. He is at the top of a stair, behind a door */
    Act.set(v, 'man', { stn: 't_wheel', pose: 'drive', mx_: 3.56, mz_: .9 }); Object.assign(v, { x: 3.56, z: .9, y: .66, yaw: -PI / 2 }); if (co) { Object.assign(co, { room: 'c_booth', x: -1.05, z: .35, y: 0, yaw: PI }); F.seen_c_booth = 1; } else newNpc('mateo', 'c_booth', -1.05, .02, PI, 'free', { talk: 0 });
    for (const k of ['viktor', 'moss', 'vance', 'kane', 'theo']) newNpc(k, 'c_booth', 0, 0, 0, 'gone', { talk: 0 });

    /* the street */
    W('walker', 'c_mill', 7.3, -2.3, { look: 'w_townA', yaw: -1.9, pace: .60 }); W('walker', 'c_mill', -2.4, 2.7, { look: 'w_townC', yaw: 1.1, pace: .64 }); W('walker', 'c_mill', -6.2, -4.9, { look: 'w_townE', st: 'slump', sleep: 1, yaw: .3, pace: .66 }); W('wick', 'c_mill', -6.5, 3.0, { yaw: .5 }); if (s) W('wick', 'c_mill', 10.9, -4.9, { yaw: -1.6 }); if (m || s > 1) W('walker', 'c_mill', 8.9, -4.5, { look: 'w_townB', yaw: -1.5, pace: .7 }); if (s > 1) W('walker', 'c_mill', 5.6, 4.9, { look: 'w_townF', yaw: -2.2, pace: .74 });
    /* the Regent */
    W('walker', 'c_lobby', -4.7, -2.3, { look: 'w_townB', st: 'slump', sleep: 1, yaw: .9, pace: .64 }); W('walker', 'c_lobby', 4.7, 3.4, { look: 'w_robe', yaw: -2.2, pace: .58 }); if (m || s > 1) W('walker', 'c_lobby', -2.9, -3.7, { look: 'w_townD', yaw: .2, pace: .7 });
    REAL_.slice(0, [5, 6, 8, 8][s]).forEach((q, i) => { const [x, z] = seatAt_(q); W('walker', 'c_aud', x, z, { look: ['w_townA', 'w_townE', 'w_townC', 'w_robe', 'w_townF', 'w_townB', 'w_townD', 'w_copB'][i], st: 'seat', sleep: 1, yaw: PI, seat_: 1, pace: .62 + i * .03 }); }); { const [x, z] = seatAt_(KEYMAN_); W('walker', 'c_aud', x, z, { look: 'w_merc', st: 'seat', sleep: 1, yaw: PI, seat_: 2, pace: .8 }); }
    W('walker', 'c_stage', 1.3, .3, { look: 'w_mercB', yaw: 1.4, pace: .7 }); W('walker', 'c_stage', -3.4, -.9, { look: 'w_townF', st: 'slump', sleep: 1, yaw: .6, pace: .64 }); if (two || s > 1) W('walker', 'c_stage', 4.6, .4, { look: 'w_townC', yaw: -1.6, pace: .7 });
    /* behind it */
    W('walker', 'c_alley', -3.2, .5, { look: 'w_townD', yaw: 1.5, pace: .6 }); W('walker', 'c_alley', 1.9, -1.2, { look: 'w_townA', st: 'slump', sleep: 1, yaw: .8, pace: .68 }); if (s || two) W('walker', 'c_alley', -7.2, 1.3, { look: 'w_copB', yaw: 1.2, pace: .7 });
    W('loper', 'c_roof', -3.4, 2.9, { st: 'slump', sleep: 1, yaw: 1.2 }); if (s > 1) W('loper', 'c_roof', 1.6, -2.1, { st: 'slump', sleep: 1, yaw: .4 });
    /* they have been told that it will be along */
    LINE_.forEach(([x, z], i) => { const [X, Z] = i ? LINE_[i - 1] : [2, -9]; W('walker', 'c_square', x, z, { look: ['w_townB', 'w_townA', 'w_townE', 'w_townC', 'w_robe', 'w_townF', 'w_townD', 'w_copB'][i % 8], st: 'idle', sleep: 1, yaw: Math.atan2(X - x, Z - z), q: i + 1, pace: .62 + (i % 4) * .06 }); });
    if (s || two) W('walker', 'c_square', 9.4, -5.3, { look: 'w_townF', yaw: -2.0, pace: .7 }); if (s > 1) W('loper', 'c_square', 10.6, 6.6, { st: 'slump', sleep: 1, yaw: -2 });
    W('walker', 'c_shaft', -1.0, 2.6, { look: 'w_townC', yaw: 2.6, pace: .66 }); W('walker', 'c_shaft', 3.3, -2.9, { look: 'w_mercB', st: 'slump', sleep: 1, yaw: -1.5, pace: .7 }); if (two || s > 1) W('walker', 'c_shaft', -3.3, -2.6, { look: 'w_townE', yaw: .2, pace: .7 });

    /* what there is to carry */
    put('c_mill', -4.4, -5.2, 'rounds', am(8)); put('c_mill', 3.5, -5.2, 'powder', 1); put('c_mill', .9, 5.0, 'bandage', 1); put('c_mill', 6.7, 5.1, 'rounds', am(6)); put('c_mill', -9.0, 2.8, 'brick', 1); put('c_mill', 9.0, -2.9, 'bottle', 1);
    put('c_lobby', -6.42, 2.62, 'hallkey', 1, 1.06); put('c_lobby', 4.35, -4.4, 'tin', 1, .78); put('c_lobby', 3.55, 2.0, 'bandage', 1, .78); put('c_lobby', -1.2, -4.3, 'powder', 1, .5); put('c_lobby', 4.9, .9, 'rounds', am(8), 1.06); if (s < 2) put('c_lobby', -5.9, -1.0, 'rounds', am(6));
    put('c_aud', 7.0, -5.5, 'rounds', am(8)); put('c_aud', -7.1, 5.9, 'powderr', 1); put('c_aud', 7.2, 9.1, 'bandage', 1); put('c_aud', 7.1, .1, 'shells', am(3));
    put('c_stage', -6.1, -2.5, 'creel', 1, 1.36); put('c_stage', -5.46, -2.5, 'trial2', 1, .92); put('c_stage', -4.3, 2.05, 'bandage', 1, .46); put('c_stage', 3.3, -2.1, 'rounds', am(8), .85); put('c_stage', 6.0, .6, 'powder', 1, .33); put('c_stage', 1.9, 1.4, 'alcohol', 1);
    put('c_booth', -2.2, 1.35, 'card', [2, 2, 1, 1][s], .77); put('c_booth', -2.75, 1.35, 'rounds', am(12), .77); put('c_booth', 2.15, .9, 'bandage', 1, .22); if (s < 3) put('c_booth', 1.6, -2.3, 'salve', 1, .9);
    put('c_roof', 6.2, 3.3, 'rounds', am(8)); put('c_roof', -6.3, 3.2, 'shells', am(4)); put('c_roof', -2.4, -4.3, 'bandage', 1); put('c_alley', -4.4, 1.9, 'rounds', am(8)); put('c_alley', -2.2, -2.2, 'powderr', 1); put('c_alley', 8.6, 1.9, 'pipe', 1);
    put('c_square', -10.6, -4.6, 'rounds', am(10)); put('c_square', 10.4, -7.2, 'shells', am(4)); put('c_square', 3.5, 7.0, 'powder', 1); put('c_square', -2.7, 7.3, 'bandage', 1); put('c_square', 9.7, 7.3, 'heavy', am(2));
    put('c_shaft', -1.6, -1.85, 'rounds', am(10), .62); put('c_shaft', 3.2, -3.2, 'bandage', 1); put('c_tower', -2.9, 3.85, 'card', [2, 1, 1, 1][s], .75); put('c_tower', -3.7, -2.0, 'rounds', am(16), .62); put('c_tower', -2.7, 1.4, 'shells', am(6)); put('c_tower', 3.9, -2.55, 'bandage', 1, .77); put('c_tower', 2.6, 1.9, 'powderr', 1); if (s < 3) put('c_tower', -1.95, 3.55, 'tonic', 1, .75); put('c_bell', 2.3, 2.9, 'rounds', am(12)); put('c_bell', -2.6, -2.9, 'shells', am(4)); put('c_bell', 1.7, 3.3, 'bandage', 1);
    pursuitGoal(); after(.25, 'c_road');
  },

  talk(p, n) { p.yaw = Math.atan2(n.x - p.x, n.z - p.z); if (n.id === 'mateo') return Post.take(p, 'mateo'); },
  step: (dt, F, V) => pursuitStep_(dt, F, V), on: (ev, a, b, c) => pursuitOn_(ev, a, b, c), job: a => pursuitJob_(a), zero() { Late.c_zero(); }, draw(r, sc, add, dt, time) { citDraw_(r, sc, add, dt, time); },
  objs(p, add, F, r) { const V = G.v; for (const T of CTODO_) if ((!T.r || T.r === r) && T.ok(F, V, p)) { const q = T.at ? T.at(F, V, p) : [T.x, T.z]; if (q) add(q[0], q[1], T.q || 1.15, typeof T.l === 'function' ? T.l(p, F, V) : T.l, w => doIt_(w, T), T.pri); } },
  choice(id, k, p) { const V = G.v; if (id === 'road') return Late.c_go(k); if (id === 'port') return Late.c_port(k); if (id === 'rope') return Late.c_roped(k); if (id === 'bus') return Late.c_bus(k); if (id === 'line') return Late.c_line(k); void V; void p; }
});
