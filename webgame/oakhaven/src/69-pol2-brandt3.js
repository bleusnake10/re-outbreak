/* ---------- act two, the other way down: what hands do, and what follows ----------
   the same form as in the first half: d what happens, r x z where, q from how far, ok when, b where somebody stands to do it, bot how long a companion waits before doing it himself */
const left2_ = () => { const n = npc('theo'); return n && n.room === 'n_ward' ? n : null; }, upAll_ = r => G.party.filter(a => alive(a) && !a.saved && a.room !== r), thrU_ = () => { const f = tho_(); return f && f.room === 'n_freight' && Math.abs(f.x - GAPX) < .95 && f.z > ROWZ - .95 && f.z < ROWZ + .95 ? f : null; };
/* the buttons of the hoist can be reached from both sides of the row; where you stand is the side you are on */
const HBUT_ = [-.40, 1.30], SBUT_ = [4.05, 4.82], CORD_ = [1.42, 12.86], PIN_ = [CAR.pin[0], CAR.pin[1]], RBUT_ = [-2.75, 2.20], onS_ = p => p.room === 'n_freight' && p.z > ROWZ;
const BTODO_ = [
  /* --- the station --- */
  { d: 'b_plan', r: 'p_lock', x: -1.72, z: 3.38, b: [-1.65, 2.85], q: 1.25, ok: F => !F.kid && !F.b_plan, l: 'Look at the plan on the wall', s: .5, o: { snd: null } },
  { d: 'b_coat', r: 'p_squad', x: -6.90, z: -.60, b: [-6.3, -.6], q: 1.35, ok: F => F.kid && !F.b_coat, l: 'Pull out what is in the grating', s: 2.2, o: { pose: 'low', snd: 'shove' }, bot: 12 },
  { d: 'b_blank', r: 'p_cells', x: .12, z: 6.40, b: [.12, 5.85], q: 1.35, pri: .4, ok: (F, V) => F.kid && !F.b_blanket && !V.ask, l: 'Pull out what is in the grating', s: 1.4, o: { pose: 'low', snd: 'shove' }, bot: 12 },
  { d: 'b_rack', r: 'p_arms', x: -.35, z: 3.25, b: [-.35, 2.70], q: 1.35, ok: F => !F.rtaken, l: 'Take the riot gun', s: .9, o: { snd: 'clank' } },
  { d: 'b_tape', r: 'p_squad', x: 5.50, z: -3.05, b: [4.75, -2.90], q: 1.35, ok: F => !F.tape, l: 'Start the tape', s: .8, o: { snd: 'switch' } },
  { d: 'b_shelf', r: 'p_cable', x: 2.35, z: 6.0, b: [1.85, 6.0], q: 1.3, pri: .7, ok: F => !!F.pikegone && !!F.books, l: 'Pull the shelf shut', s: 1.5, o: { pose: 'pull', snd: 'slide' }, bot: 1.5 },
  /* --- the drain --- */
  { d: 'b_knock', r: 'p_sewer', x: 1.62, z: -2.75, b: [1.52, -2.2], q: 1.3, pri: 1.2, ok: (F, V) => F.b_gate && !F.b_dropd && V.gate > .7, l: 'Knock the weights off', s: .35, o: { pose: 'push', snd: 'clank' } },
  { d: 'b_again', r: 'p_sewer', x: 1.62, z: -2.75, b: [1.52, -2.2], q: 1.3, pri: 1.2, ok: (F, V) => F.b_gate && F.b_dropd && !(V.crushT > 0), l: 'Hang the weights again', s: 1.6, o: { snd: 'clank' }, bot: 2 },
  /* --- the hanging store --- */
  { d: 'b_wkey', r: 'n_hang', x: -2.8, z: 1.25, b: [-2.8, 1.80], q: 1.35, pri: 1.0, ok: F => F.wkey && !F.g_wardkey, l: 'Take the key from round his neck', s: 1.5, o: { snd: null }, bot: 5 },
  { d: 'b_hbolt', r: 'n_hang', x: 4.3, z: 3.85, b: [4.3, 3.40], q: 1.2, pri: .45, ok: F => !F.b_hb, l: 'Draw the bolts', s: 1.2, o: { pose: 'turn', snd: 'latch' }, bot: 12 },
  /* --- the white passage and what opens off it --- */
  { d: 'b_radio', r: 'n_ctrl', x: RBUT_[0], z: RBUT_[1], b: [-2.70, 1.35], q: 1.3, ok: F => !F.call && !F.ill, l: 'Try the radio', s: .8, o: { snd: 'switch' } },
  { d: 'b_case', r: 'n_cold', x: CEDGE_[0], z: CEDGE_[1] - .15, b: [CEDGE_[0], -2.14], q: 1.3, ok: F => F.b_cas && !F.b_case, l: 'Reach down for the case', s: 1.7, o: { pose: 'low', snd: null } },
  /* --- the ward --- */
  { d: 'b_strap', r: 'n_ward', x: WB_.theo[0], z: WB_.theo[1], b: WB_.tst, q: 1.5, pri: .35, ok: F => F.theo && !F.b_str, l: 'Undo the straps', s: 2.5, o: { snd: 'latch' }, bot: 9 },
  { d: 'b_put', r: 'n_ward', x: 4.60, z: 2.95, b: WB_.ben, q: 1.3, pri: .5, ok: F => F.ill && !F.b_set, l: p => holder(p, 'plasma') && holder(p, 'pendant') ? 'Set it all up' : 'Look at the white bench', s: 1.4, o: { snd: 'pick' }, bot: 4 },
  { d: 'b_give', r: 'n_ward', x: WB_.kid[0], z: WB_.kid[1], b: WB_.up, q: 1.75, pri: .6, ok: F => F.ill && !F.given, l: p => holder(p, 'antiv') ? 'Give it to her' : 'Look at her', s: 1.9, o: { snd: null }, bot: 2 },
  { d: 'b_fbolt', r: 'n_ward', x: 5.78, z: -1.4, b: [5.38, -1.40], q: 1.2, pri: .5, ok: F => F.theo && !F.b_fb, l: 'Draw the bolts', s: 1.6, o: { pose: 'turn', snd: 'latch' }, bot: 30 },
  { d: 'b_lean', at: (F, V, p) => { const n = npc('theo'); return n && n.room === p.room && ['sit', 'slumped'].includes(n.st) ? [n.x, n.z] : null; }, q: 1.5, pri: .45, ok: (F, V, p) => F.well && !F.aboard && !p.lean && F.b_theo, l: 'Get Theo on your shoulder', go: q => Late.b_lean(q.i) },
  /* --- freight --- */
  { d: 'b_bar', r: 'n_freight', x: -3.2, z: -4.72, b: [-3.2, -4.40], q: 1.2, pri: .55, ok: F => !!F.th2 && !F.b_bar && !F.b_broke && !(tho_() && tho_().room === 'n_freight'), l: 'Bar the door', s: 1.1, o: { pose: 'low', snd: 'clank' }, bot: .5 },
  { d: 'b_drop', r: 'n_freight', x: HBUT_[0], z: HBUT_[1], b: [HBUT_[0], 2.25], q: 1.35, pri: 1.0, ok: (F, V) => F.b_hoist && !V.crD, l: 'Let go of it', s: .3, o: { snd: 'switch' } },
  { d: 'b_shut', r: 'n_freight', x: SBUT_[0], z: SBUT_[1], b: [3.90, 4.40], q: 1.2, pri: .5, ok: (F, V) => !F.b_plat && !(V.shT > 0), l: 'Press the button', s: .5, o: { snd: 'switch' }, bot: 4 },
  /* --- the railway --- */
  { d: 'b_cord', r: 'p_train', x: CORD_[0], z: CORD_[1], b: [1.42, 12.30], q: 1.2, pri: .5, ok: F => F.b_met && !F.b_light, l: 'Open the door to the passage', s: .9, o: { pose: 'pull', snd: 'clank' } },
  { d: 'b_board', r: 'p_train', x: -1.55, z: -2.80, b: [-1.0, -2.8], q: 1.5, pri: .5, ok: (F, V) => F.b_met && !F.aboard, l: (p, F, V) => V.tz > .1 || V.holdT > 0 ? 'Look at the train' : 'Get on the train', s: .5, o: { snd: 'step' } },
  { d: 'b_pin', r: 'n_car', x: PIN_[0], z: PIN_[1], b: [.05, -.98], q: 1.3, pri: .6, ok: F => F.cburst && !F.pin, l: 'Pull the pin', s: .75, o: { pose: 'low', snd: 'clank' } },
  /* for whoever has nothing left to shoot with */ { d: 'b_stamp', r: 'n_car', at: () => MND.arm, b: [.05, -1.02], q: 1.4, pri: .8, ok: F => F.cburst && !F.pin && armOver_(mound_()), l: 'Stamp on the hand', go: q => { q.yaw = Math.atan2(MND.arm[0] - q.x, MND.arm[1] - q.z); Act.set(q, 'stomp', { dur: .72, tg: null }); after(.3, 'b_stamp', q.i); } },
  { d: 'b_bait', r: 'n_car', x: .5, z: -.35, b: [.55, -1.45], q: 1.7, pri: .1, ok: (F, V, p) => F.cburst && !F.pin && !F.b_bait && !!holder(p, 'gcase'), l: 'Throw him the case', s: .6, o: { pose: 'push', snd: 'swing' } }
];

Object.assign(DONE, {
  b_plan(p) { G.flags.b_plan = 1; tell(p, 'WARM AIR, it says. BOILER, HALL, SQUAD ROOM, CELLS. There is a little brass flap for each of them, and they still turn. You can’t think what anybody would want them for.', 5); },
  b_coat(p) { const F = G.flags; if (F.b_coat) return; F.b_coat = 1; sfx('shove', p, .8); tell(p, 'It is a child’s coat, a blue one, and somebody has pushed it in as far as they could reach. There is a name in the collar. M. THORNE.', 4.8); brandtGoal(); },
  b_blank(p) { const F = G.flags, V = G.v; if (F.b_blanket || V.ask) return; V.blI = p.i; sfx('creak', p, .9); tell(p, 'It is a grey blanket. You pull. It pulls back.', 2.4); Choice.ask('blanket', 'Something has hold of the other end.', [['pull', 'Pull'], ['let', 'Let go']], 4, 'let'); },
  b_rack(p) { const F = G.flags; if (F.rtaken) return; F.rtaken = 1; sfx('latch', p, 1.1); gift_(p, 'riot', 5); tell(p, p.id === 'marcus' ? 'It is where you left it. You did say that you would be back for it.' : 'A riot gun, with five in it. It is heavier than a parcel, and it kicks.', 4); brandtGoal(); },
  b_tape(p) { const F = G.flags; if (F.tape) return; F.tape = 1; G.v.mt = p.id; mark('tape'); Scene.play('tape', () => { tell(p, p.id === 'elena' ? 'You play the end of it again. He is right. You are.' : 'You take the tape off the machine, and put it in your pocket. Somebody ought to.', 4); brandtGoal(); }); },
  b_shelf(p) {
    const F = G.flags, V = G.v, late = G.party.find(a => alive(a) && !a.saved && UPPER_.includes(a.room)), m = may_(); if (!F.books) return; if (late) return tell(p, `${late.c.short} is still up there.`, 2.5); if (m && UPPER_.includes(m.room)) bMay_(p);
    F.books = 0; delete F.open_p_books; V.rushN = 0; mark('shelf'); const at = at3_('p_cable', 2.5, 6); sfx('slide', at, 1.3); sfx('slam', at, .9); after(.9, 'sfx', 'bang', 'p_cable', 2.5, 6, 1); after(1.7, 'sfx', 'bang', 'p_cable', 2.5, 6, .8); tell(p, 'It runs on a rail, and it has been oiled. On the other side they have begun on the books.', 4); brandtGoal();
  },
  /* --- the drain --- */
  b_knock(p) { const F = G.flags, V = G.v; if (!F.b_gate || F.b_dropd) return; F.b_dropd = 1; V.bmT = G.t + 1.2; V.knI = p.i; sfx('clank', p, 1.5); for (const a of G.party) if (a.stn === 'n_beam') Post.leave(a); },
  b_again(p) { const F = G.flags; if (!F.b_dropd) return; F.b_dropd = 0; G.v.bmT = G.t + 1.5; sfx('clank', p, 1); after(2.4, 'b_open', p.i); },
  /* --- the hanging store --- */
  b_wkey(p) { const F = G.flags; if (F.g_wardkey) return; F.g_wardkey = 1; sfx('pick', p); gift_(p, 'wardkey'); tell(p, 'A ward key, on a bit of bandage. You say that you are sorry. It seems to be what one does.', 4); after(2.1, 'b_bag', p.i); brandtGoal(); },
  b_hbolt(p) { const F = G.flags; if (F.b_hb) return; F.b_hb = 1; unlock('n_hang'); sfx('unlock', p, 1.1); tell(p, 'Two bolts. Whoever shot them was in here at the time.', 3); brandtGoal(); },
  /* --- the white passage --- */
  b_radio(p) {
    const F = G.flags, V = G.v, A = V.A; if (F.call) return; F.call = 1; mark('call'); sfx('radio', p, 1); brandtGoal(); const mk = !who_('marcus'); let t = .8; const v = (w, s, d) => { after(t, 'voice', w, s, d); t += d + .3; };
    v('Elena', 'Is anybody on this thing? It’s Elena. From the front door.', 3.6); v('Elena', 'I’ve got a little girl with me, and we’re somewhere underneath you. I can hear an engine. Is that you?', 4.6);
    if (mk) { v('Marcus', A.train === 'go' ? 'It was. I let the brakes off. I’ve put them on again. I’m—it’s only forty yards.' : 'It’s me. Yes. It’s full. It’s been full since twenty to eleven.', 4.2); v('Marcus', 'The door came down behind us. There’s a ward on your side, and a freight hall after it. Come round by that.', 4.6); v('Elena', 'You’re sure? All right. All right. We’re coming.', 3.2); }
    else { v('The radio', 'You’re holding it upside down, darling. But yes.', 3.4); v('The radio', 'The passage has shut itself. Go round by the ward, and then the freight hall. There’s a button.', 4.4); v('The radio', 'There’s a bottle in the cold store that they’ve been very careful with. Number eleven. I didn’t take it. I can’t think why.', 5.2); }
  },
  b_case(p) { const F = G.flags; if (F.b_case) return; F.b_case = 1; F.b_cas = 0; mark('bcase'); sfx('clank', p, .8); gift_(p, 'gcase'); F.g_gcase = 1; G.v.enT = Math.min(G.v.enT, .9); tell(p, 'It had caught by the handle, on a bit of iron. GENESIS-G, 1 OF 2. It is very cold, and it has got a hand mark on it. You don’t think about the hand.', 5.5); },
  /* --- the ward --- */
  b_strap(p) { const F = G.flags, V = G.v, n = npc('theo'); if (F.b_str) return; F.b_str = 1; F.b_up = 1; V.illT = Math.max(V.illT || 0, 2); if (n) Object.assign(n, { st: 'prop', t: 0, z: -2.74, y: -.03 }); sfx('latch', p, .9); p.sc.helped++; if (n) say(n, p.id === 'elena' ? 'Four of them. They were very nicely made. I said so at the time.' : 'You’re the first policeman who’s undone anything.', 4.2); brandtGoal(); },
  b_put(p) {
    const F = G.flags, a = holder(p, 'plasma'), b = holder(p, 'pendant'); if (F.b_set) return; if (!a || !b) return tell(p, !a && !b ? 'Glasses, and a little tap, and a red mark on each of them. There is nothing to put in them.' : a ? 'You have the bottle. You want a drop of what is in the bead.' : 'You have the bead. You want the bottle, out of the cold store. Number eleven.', 4);
    for (const [h, k] of [[a, 'plasma'], [b, 'pendant']]) if (h !== p) { say(h, 'I have that. Here.', 1.6); break; } spend(a, 'plasma'); spend(b, 'pendant'); F.b_set = 1; sfx('glass', p, .25); tell(p, 'All of the bottle, and one drop out of the bead. The rest of the bead goes on the burner, and it takes longer than it ought to.', 5); brandtGoal(); if (p.ctl !== 'ai') after(.2, 'post', p.i, 'n_fill');
  },
  b_give(p) {
    const F = G.flags, V = G.v, h = holder(p, 'antiv'); if (F.given) return; if (!h) return tell(p, F.clear ? 'It is by the machine. It is clear, and it is ready.' : 'She is very hot, and she has hold of the edge of the sheet. “I’m all right,” she says. “I’m only looking at the ceiling.”', 4.5);
    spend(h, 'antiv'); F.given = 1; V.clock = null; mark('give'); p.sc.helped++; sfx('use', p, 1); after(.5, 'b_well', p.i);
  },
  b_fbolt(p) { const F = G.flags; if (F.b_fb) return; F.b_fb = 1; unlock('n_frt'); sfx('unlock', p, 1.1); tell(p, 'Two bolts, top and bottom. They are on this side so that nobody should walk in on the patients.', 3.5); brandtGoal(); },
  /* --- freight --- */
  b_bar(p) {
    const F = G.flags, V = G.v, f = tho_(), late = G.party.find(a => alive(a) && !a.saved && a.room === 'n_ward'), m = may_(); if (F.b_bar || F.b_broke || f && f.room === 'n_freight') return; if (late) return tell(p, `${late.c.short} is still in there with him.`, 2.5); if (m && m.room === 'n_ward') bMay_(p);
    F.b_bar = 1; delete F.open_n_frt; V.barT = V.barM = bHold_(); V.baN = 1.2; V.baS = 0; if (f) { if (f.grab) release(f); f.trail = null; f.path = null; } sfx('slam', p, 1); tell(p, left2_() ? 'A steel bar, in two brackets. On the other side you can hear Theo, telling him that they have all gone that way.' : 'A steel bar, in two brackets. He tries the handle first. He was always very well brought up.', 4.8); brandtGoal();
  },
  b_drop(p) {
    const F = G.flags, V = G.v, f = thrU_(), m = may_(), n = npc('theo'), late = onS_(p) && G.party.find(a => a !== p && alive(a) && !a.saved && a.room === 'n_freight' && a.z < ROWZ + .4); if (V.crD) return; if (late && !f) return tell(p, `${late.c.short} is not through yet.`, 2.5); if (onS_(p)) { if (m && (m.room === 'n_ward' || m.room === 'n_freight' && m.z < ROWZ + .5)) bMay_(p); }
    V.crD = G.t; V.crI = p.i; sfx('clank', p, 1.2); sfx('chain', at3_('n_freight', GAPX, ROWZ, 3), 1.5); void n; after(.42, 'b_land');
  },
  b_shut(p) { const F = G.flags, V = G.v; if (F.b_plat || V.shT > 0) return; V.shT = [4, 5.5, 7, 8][DF().set]; V.shN = 0; sfx('engine', at3_('n_freight', 2.6, 4.9), .9); noiseAt(p, 12); tell(p, 'It starts. It is an old motor, and it would like some warning.', 3); },
  /* --- the railway --- */
  b_cord(p) { const F = G.flags; if (F.b_light) return; F.b_light = 1; unlock('n_train'); sfx('unlock', p, 1); sfx('engine', p, .8); tell(p, left2_() ? 'It goes up. It is the white passage again. The ward is on the right, a long way down.' : 'It goes up. It is the white passage again. There is nobody in it that you know.', 4); brandtGoal(); },
  b_board(p) {
    const F = G.flags, V = G.v, th = left2_(), late = G.party.find(a => a !== p && alive(a) && !a.saved && a.room !== 'p_train'); if (F.aboard) return; if (V.tz > .1 || V.holdT > 0) return tell(p, V.tz > .1 ? 'It is coming. It is not used to going in this direction.' : 'Not yet. The needle is still coming up.', 2.5); if (late) { if (late.ctl === 'ai' && !(V.late > 0)) V.late = .01; return tell(p, `${late.c.short} is not here yet.`, 2.5); }
    if (th && !F.b_warn) { F.b_warn = 1; return tell(p, p.id === 'elena' ? 'He said that he would be along. You could go and look. There is a door to the passage at the other end of the platform.' : 'There is still somebody back there, in a bed. There is a door to the passage at the other end of the platform.', 6); } Late.b_aboard(p.i);
  },
  b_pin(p) {
    const F = G.flags, V = G.v, M = mound_(); if (F.pin) return; if (armOver_(M)) return tell(p, 'There is an arm across it. It is as thick as you are.', 2.2); V.pinUp = (V.pinN || 0) * .28 + .10; if (!(V.slack > 0)) { after(.25, 'b_pindn'); const was = F.pinsaid; F.pinsaid = 1; return tell(p, was ? 'It has four tons on it. Somebody has to hold the brake on.' : 'It has four tons on it. It doesn’t even rattle. There is a card about it, by the brake.', was ? 2 : 3.5); }
    /* it is made so that nobody can do it by accident. Three notches, and the weight comes back on after each */
    V.pinN = (V.pinN || 0) + 1; if (V.pinN < 3) { V.slack = V.brk = 0; V.pinUp = V.pinN * .28; sfx('clank', p, 1.5); after(.32, 'sfxAt', 'slam', p.i, 1.2); after(.32, 'quake_', 'n_car', .8); const one = V.pinN < 2; tell(p, one ? 'It comes up one notch. Then the weight comes back on. There are two more.' : 'The second notch. There is one more.', 3.4); mRush_(M); const m = may_(), t = F.thon && npc('theo'); if (!one && t) after(1.5, 'npcSay', 'theo', 'Don’t let her look.'); else if (m) after(1.5, 'npcSay', 'maya', one ? 'He knows about the pin. He used to read me the card.' : 'He’s only holding on.'); return brandtGoal(); }
    F.pin = 1; V.pinUp = 1; V.paI = p.i; mark('pin'); sfx('clank', p, 1.6); Late.b_roll(p.i);
  },
  b_bait(p) { const F = G.flags, h = holder(p, 'gcase'), M = mound_(); if (F.b_bait || !h || !M) return; spend(h, 'gcase'); F.b_bait = 1; mark('bait'); mBack_(M, mGone_() * 1.5, 4.4); M.open = 6; M.calm = G.t + mGone_() * 1.5; tell(p, 'You throw it as far down the car as you can. A great many hands go up for it. It is the first thing of his that anybody has given back.', 4.5); brandtGoal(); }
});

/* she goes wherever she was going, only sooner */
const bMay_ = p => { const n = may_(); if (!n || n.st === 'lie') return; if (n.tr) Pass.end(n, 1); Object.assign(n, { room: p.room, x: p.x - Math.sin(p.yaw) * .9, z: p.z - Math.cos(p.yaw) * .9, yaw: p.yaw, to: null, path: null, sp: 0, st: 'free' }); const S_ = Stage.get(p.room); if (Stage.blocked(S_, n.x, n.z, .26)) { n.x = p.x; n.z = p.z; } n.y = Stage.ht(S_, n.x, n.z); };
/* everybody who is in the building, in one room, and nobody in the way of anybody */
const gather_ = (room, L, ok = () => true) => { let j = 1; for (const a of G.party) if (alive(a) && !a.saved && ok(a)) { const lead = a.i === G.v.mw, [x, z, y] = L[lead ? 0 : Math.min(L.length - 1, j++)]; if (a.st === 'down') { Act.set(a, 'free'); a.hp = Math.max(a.hp, a.mhp * .3); } if (a.by) release(a.by); bring_(a, room, x, z, y); } };

Object.assign(Late, {
  b_bedt(far) { for (const q of us_()) if (q.room === 'n_freight') tell(q, far ? 'He is not coming. He has stopped at her bed. You can hear him putting the blanket straight.' : 'He has stopped on the other side of it. He is trying to remember what it is called.', 4.5); },
  b_stamp(i) { const p = G.party[i], M = mound_(), V = G.v; if (!p || p.st !== 'stomp' || p.room !== 'n_car' || !armOver_(M) || hyp(p.x - MND.arm[0], p.z - MND.arm[1]) > 1.6) return; sfx('crunch', p, 1); sfx('splash', p, .5); Fx.go('spray', 'n_car', MND.arm[0], .14, MND.arm[1], Math.sin(p.yaw) * .5, Math.cos(p.yaw) * .5, 7); hurtFoe(M, 17, p, { part: -1, quiet: 1 }); if (!V.stN) { V.stN = 1; if (armOver_(M)) tell(p, 'It does not let go. But it notices.', 2.6); } },
  /* --- the station --- */
  b_hear(n) { const F = G.flags; if (F.kid) return; const at = at3_('p_hall', -2.86, 8.5, .3); sfx('breath', at, 1.2); after(.35, 'sfx', 'skit', 'p_hall', -2.86, 8.5, .7); if (!n) for (const a of us_()) if (a.room === 'p_hall') tell(a, 'Somebody sneezes, quite near. There is nobody there.', 3.5); },
  b_tug(k, i) {
    const F = G.flags, V = G.v, p = G.party[i] || us_()[0]; if (F.b_blanket || !p) return; F.b_blanket = 1; F.b_tug = k; if (p.room !== 'p_cells') k = 'let';
    if (k === 'pull') { sfx('rip', p, 1); sfx('scrab', p, 1.5); V.slide = { i: p.i, room: 'p_cells', x: .5, z: 4.3, yaw: 0, t: .7 }; const f = newFoe('loper', 'p_cells', .12, 5.75, { yaw: PI, st: 'down', dur: .8, hunt: 1 }); f.hp *= alone_() ? [.5, .7, .85, 1][DF().set] : 1; f.fall = 1; tell(p, 'It comes, all of it, all at once. So does what was holding it.', 3); } else { sfx('skit', p, 1.3); tell(p, 'It goes into the wall hand over hand, the whole of it. It did not go by itself.', 4); } brandtGoal();
  },
  b_ducts(i) {
    const F = G.flags, V = G.v; if (F.ducts) return; F.ducts = 1; mark('ducts'); for (const a of G.party) if (a.stn === 'p_duct' || a.stn === 'b_grate') Post.leave(a); sfx('steam', at3_('p_lock', -1.7, 3.4), .7); tellAll('Something small goes by behind the wall, on its knees, and it doesn’t stop.', 4);
    [[.3, 'p_lock', -4, 3.4], [1.1, 'p_lock', 1, 3.4], [2.0, 'p_lock', 4.6, 2.4], [2.8, 'p_hall', -7, 5], [3.7, 'p_hall', -5, -6.5], [4.6, 'p_hall', 1, -8.2]].forEach(([t, r, x, z]) => after(t, 'sfx', 'skit', r, x, z, 1)); after(6.2, 'b_unb'); if (F.b_tug === 'let') after(10.5, 'b_fromroof'); brandtGoal();
  },
  b_unb() { const F = G.flags; if (F.b_out) return; F.b_out = 1; unlock('p_chief'); sfx('unlock', at3_('p_hall', 2.4, -8.3, 3.3), 1.6); tellAll('Up on the gallery somebody draws a bolt. They have to try twice.', 4); brandtGoal(); },
  b_fromroof() { const F = G.flags; if (F.maya1) return; if (!here_('p_hall')) return after(1.5, 'b_fromroof'); const f = newFoe('loper', 'p_hall', 2.2, 1.9, { st: 'down', dur: .8, yaw: PI, y: 7.5, hunt: 1, drops: 1 }); f.fall = 1; f.hp *= alone_() ? [.5, .7, .85, 1][DF().set] : 1; sfx('scrab', at3_('p_hall', 0, 0, 7), 1.6); sees_('p_hall', 'Something comes in by the hole in the roof. It has still got the blanket.', 3.5); },
  /* --- the Chief's office --- */
  b_maya(i) {
    const F = G.flags, V = G.v; if (F.maya1) return; F.maya1 = F.in1_p_chief = 1; const w = G.party[i] || us_()[0]; V.mi = w.id; V.mw = w.i; if (w.tr) Pass.end(w, 1); Scene.play('maya', () => {
      const n = G.npcs.find(n => n.id === 'maya'); F.mayin = 1; V.pkT = 0; if (n) Object.assign(n, { room: 'p_chief', x: .74, z: -1.84, y: 0, yaw: .75, st: 'free', t: 0, to: null, tr: null, path: null }); gather_('p_chief', [[1.75, .15, -2.35], [2.3, 1.2, -2.2], [1.4, 1.3, -2.4], [2.5, .5, -2]], a => a.room === 'p_chief' || a.ctl === 'ai'); sfx('pick', w, .5); mark('kid'); brandtGoal();
    });
  },
  b_pike(i) {
    const F = G.flags, V = G.v; if (F.pike1) return; F.pike1 = 1; const w = G.party[V.mw] && able(G.party[V.mw]) ? G.party[V.mw] : us_()[0]; V.mi = w.id; V.piI = w.i; for (const a of G.party) if (a.stn) Post.leave(a); Scene.play('pike', () => {
      F.books = 1; gather_('p_chief', [[.42, -.28, -1.2], [1.25, .75, -1.6], [1.5, -.3, -1.4], [2.2, .2, -1.5]], a => a.room === 'p_chief' || a.ctl === 'ai'); const m = may_(), k = G.npcs.find(n => n.id === 'pike'); if (m) Object.assign(m, { x: .55, z: .22, yaw: -PI / 2, st: 'free', to: null, path: null }); if (k) Object.assign(k, { room: 'p_chief', x: -2.72, z: 1.0, y: 0, yaw: 1.75, st: 'free', t: 0, npc: 0, own: { k: 'magnum', n: 6 }, eq: 'own', aim: 1 }); G.foes = G.foes.filter(f => f.room !== 'p_chief');
      Choice.ask('pike', 'He has got a gun in one hand, and he is holding out the other one.', [['give', 'Give him the pendant'], ['talk', w.id === 'marcus' ? '“There were people on the steps, sir.”' : '“Where is my brother?”'], ['push', 'Push the lamp over']], 5, 'give');
    });
  },
  b_arm(k, i) {
    const F = G.flags, V = G.v; if (F.pk) return; F.pk = k; const q = G.party[i] || us_()[0], pk = G.npcs.find(n => n.id === 'pike'), D = DF(); if (k === 'talk') { sfx('shot', q, 1.2); hurtPerson(q, 15 * D.dmg, 0, null, { force: 1, quiet: 1 }); } if (pk) Object.assign(pk, { aim: 0 }); Scene.play('arm', () => {
      F.pikegone = 1; F.books = 1; unlock('p_books'); if (pk) { Object.assign(pk, { st: 'gone', npc: 1, aim: 0, eq: 'own' }); } V.rushN = [1, 2, 3, 4][D.set] + Math.min(1, mob()); V.rushT = 3.2; put('p_sewer', .30, 6.15, 'magnum', { give: 6, talk: 5, push: 4 }[k] || 4); if (k === 'give') { put('p_sewer', 1.35, 6.05, 'pendant', 1); const m = may_(); if (m) m.as = 'mayab'; } else if (D.set < 3) put('p_sewer', 1.3, 6.0, 'heavy', Math.max(1, Math.round(2 * D.loot)));
      if (k === 'push') { F.b_burn = 1; V.rushN = Math.max(1, V.rushN - 1); V.rushT = 8; zone('fire', 'p_chief', 1.75, .55, .85, 15); } sfx('smash', at3_('p_hall', 0, 7.5), 1.3); after(.6, 'sfx', 'slam', 'p_chief', 3.4, .6, 1); tellAll(k === 'push' ? 'Down in the hall the front doors give way. The carpet has caught, and for the moment it has caught on your side of them.' : 'Down in the hall the front doors give way, chain and all. There are a great many feet on the stair.', 4.8); brandtGoal();
    });
  },
  /* --- the drain --- */
  b_lift(i) {
    const F = G.flags, V = G.v; if (F.b_beam) return; F.b_beam = 1; for (const a of G.party) if (a.stn === 'n_beam') Post.leave(a); const w = G.party[i] || us_()[0]; V.mi = w.id; V.gate = 0; sfx('shutter', GLEAF_, 1.2); Scene.play('thorne', () => {
      F.b_gate = 1; F.th1 = 1; V.gate = .86; V.gm = 1; for (const a of G.party) if (a.room === 'p_sewer' && alive(a) && a.z < BULK + 1.3 && Math.abs(a.x) < 1.1) bring_(a, 'p_sewer', a.x < 0 ? -1.0 : 1.35, BULK + 1.5 + Math.abs(a.x) * .2, PI); const s = DF().set, f = newFoe('thorne', 'p_sewer', .1, -4.9, { yaw: 0, keep: 1, back: .62, downT: 38, st: 'chase' }); Object.assign(f, { lull: [4, 2.6, 1.6, .8][s] * (alone_() ? 1.2 : 1), known: 0, think: 0 }); if (alone_()) f.hp *= [.62, .72, .84, .95][s]; f.mhp = f.hp;
      tellAll(w.room === 'p_sewer' && hyp(w.x - 1.5, w.z + 2.2) < 1.6 ? 'He is going to come under it. You still have your hand on the thing that is holding it up.' : 'He is going to come under it. There is only the beam, holding it up.', 4.2); brandtGoal();
    });
  },
  /* it has come down across him */
  b_crush(id) {
    const F = G.flags, V = G.v, f = G.foes.find(f => f.id === id); if (!f || F.th1 === 2) return; F.th1 = 2; V.crushT = 5.2; if (f.grab) release(f); mark('drop'); Object.assign(f, { st: 'down', t: 0, dur: 1e9, x: clamp(f.x, -.35, .35), z: BULK - .62, yaw: 0, fall: 1, path: null, trail: null, pinz: 1 }); sfx('crunch', GLEAF_, 1.8); sfx('roar', GLEAF_, 1.2); Fx.go('splash', 'p_sewer', f.x, .4, BULK + .4, [.24, .02, .012], 34); Fx.go('quake', 'p_sewer', 1.3);
    for (const a of us_()) if (a.room === 'p_sewer') tell(a, 'It comes down across the back of him. He makes the noise that anybody would.', 3.6); after(5.0, 'b_gone', id); brandtGoal();
  },
  b_gone(id) {
    const F = G.flags, V = G.v, f = G.foes.find(f => f.id === id); G.foes = G.foes.filter(o => o !== f); F.b_th1 = 1; V.crushT = 0; sfx('drag', at3_('p_sewer', 0, -5), 1.4); [1, 1.9, 2.8, 3.7].forEach(t => after(t, 'sfx', 'clank', 'p_sewer', 0, -8.6, .8)); for (const a of us_()) if (a.room === 'p_sewer') tell(a, 'He gets himself out from under it, and goes. You can hear him on the ladder, a rung at a time, with only the one hand.', 5); const m = may_(); if (m && m.room === 'p_sewer') after(5.4, 'npcSay', 'maya', 'He’s all right.'); brandtGoal();
  },
  b_open(i) { const F = G.flags, p = G.party[i]; if (p && F.th1 === 2 && !F.opsaid && p.room === 'p_sewer') { F.opsaid = 1; tell(p, 'There is nobody behind it. There is a wet line along the floor, as wide as a person, and it goes as far as the hatch.', 4.5); } },
  /* --- the hanging store --- */
  b_hung(i) { const F = G.flags, p = G.party[i]; if (F.wkey) return; F.wkey = 1; for (const a of G.party) if (a.stn === 'n_rail') Post.leave(a); sfx('creak', at3_('n_hang', -2.8, 1.1, 2), 1.1); if (p) tell(p, 'He comes along to the end quite quietly. There is a key round his neck.', 3.5); brandtGoal(); },
  b_bag(i) { const F = G.flags, p = G.party[i] || us_()[0]; if (F.b_bagd) return; F.b_bagd = 1; if (!here_('n_hang')) return; const at = at3_('n_hang', .55, .2, 2); sfx('rip', at, 1.5); sfx('fall', at, 1.2); const f = newFoe(DF().set || !alone_() ? 'loper' : 'walker', 'n_hang', .75, -.55, { look: DF().set || !alone_() ? undefined : 'w_inmate', st: 'down', dur: .8, yaw: Math.atan2(p.x - .75, p.z + .55), y: 1.8, hunt: 1, drops: 1 }); f.fall = 1; f.hp *= alone_() ? [.7, .7, .85, 1][DF().set] : 1; tell(p, 'One of the others has got a hand out. It is not the hand of anybody who was brought here.', 3.5); },
  /* --- the ward --- */
  b_bed(i) {
    const F = G.flags, V = G.v; if (F.theo) return; F.theo = F.in1_n_ward = 1; const w = G.party[i] || us_()[0]; V.mi = w.id; V.mw = w.i; if (w.tr) Pass.end(w, 1); Scene.play('theo', () => { V.illT = 0; gather_('n_ward', [[.95, -1.15, PI + .75], [-1.2, .1, PI], [1.6, -.35, PI + .5], [-2.4, -.2, PI - .4]], a => a.room === 'n_ward' || a.ctl === 'ai'); const m = may_(); if (m) Object.assign(m, { room: 'n_ward', x: -1.05, z: -.38, y: 0, yaw: PI - .9, st: 'free', to: null, tr: null, path: null }); tell(w, 'He has been strapped down at the wrists and the ankles. They have put something soft underneath.', 3.5); brandtGoal(); });
  },
  b_ill(i) {
    const F = G.flags, V = G.v, D = DF(); if (F.ill) return; F.ill = 1; const w = lead_() || us_()[0]; V.mi = w.id; for (const a of G.party) if (a.stn) Post.leave(a); Scene.play('ill', () => {
      const m = may_(), had = have_e('pendant'), it = G.items.find(i => i.k === 'pendant'), low = F.pk === 'give' && !had; if (!had) { if (it) G.items = G.items.filter(i => i !== it); gift_(w, 'pendant'); } F.g_pendant = 1; F.b_ill = F.b_kid = 1; if (m) Object.assign(m, { as: 'mayab', room: 'n_ward', x: WB_.kid[0], z: -2.52, y: .115, yaw: 0, st: 'lie', t: 0, to: null, tr: null, path: null, sp: 0 }); if (D.set) V.clock = { t: bIll_(), l: 'Maya' };
      tell(w, low ? 'You put her in the bed by the wall. She has got the bead in her fist. She had picked it up in the drain, when you were not looking. “It’s mine,” she says, and gives it to you.' : 'You put her in the bed by the wall. She takes it off over her head by herself, and gives it to you. “It’s only for a bit,” she says.', 6); brandtGoal();
    });
  },
  b_eleven(i) { const F = G.flags, p = G.party[i]; if (F.b_11) return; F.b_11 = 1; mark('eleven'); G.v.enT = Math.min(G.v.enT, 1.2); if (p) tell(p, NBOT_.take, 4); },
  b_filled(i) { const F = G.flags, p = G.party[i]; if (F.filled) return; F.filled = 1; for (const a of G.party) if (a.stn === 'n_fill') Post.leave(a); if (p) tell(p, 'It is the colour of tea, and about as thick. It has to go round, now, until it isn’t.', 3.5); brandtGoal(); },
  b_spun(i) { const F = G.flags, V = G.v, s = DF().set; if (F.b_sp) return; F.b_sp = 1; V.spin = G.t; for (const a of G.party) if (a.stn === 'n_spin') Post.leave(a); sfx('engine', at3_('n_ward', 5.3, .75), 1.1); noiseAt(G.party[i] || us_()[0], 20); after([5, 9, 11, 13][s] * (alone_() ? .9 : 1), 'b_clear', i); after(1.8, 'b_situp'); if (s) after(5.0, 'b_visit'); tellAll('It goes round, and it hums, and everything on the bench begins to hum with it.', 3.5); brandtGoal(); },
  b_situp() { const F = G.flags; if (F.dr_bed2) return; F.dr_bed2 = 1; sfx('creak', at3_('n_ward', .1, 2.3), 1.4); newFoe('walker', 'n_ward', .1, .72, { look: 'w_inmate', yaw: PI, st: 'rise', hunt: 1, pace: .7 }); sees_('n_ward', 'In the other row somebody has put the sheet back, and got up.', 3); },
  b_visit() { if (!here_('n_ward')) return; const f = newFoe('walker', 'n_ward', -5.45, 1.2, { look: pick(['w_docA', 'w_docB', 'w_merc']), yaw: PI / 2, hunt: 1, pace: .8 }); sfx('door', f, 1); },
  b_clear(i) { const F = G.flags; if (F.clear) return; F.clear = 1; sfx('bell', at3_('n_ward', 5.3, .75), .9); drop('n_ward', 4.97, .75, 'antiv', 1, { id: 'bk_antiv', y: .90 }); tellAll('It slows down, and stops. It is as clear as water.', 3.5); brandtGoal(); },
  b_well(i) {
    const F = G.flags, V = G.v; if (F.well) return; const w = G.party[i] || us_()[0]; V.mi = w.id; for (const a of G.party) if (a.stn) Post.leave(a); Scene.play('well', () => {
      F.well = 1; F.b_ill = 0; F.b_str = F.b_up = 1; V.clock = null; const m = may_(), n = npc('theo'); G.foes = G.foes.filter(f => f.room !== 'n_ward' || f.st === 'dead'); if (m) Object.assign(m, { x: -2.85, z: -1.05, y: 0, yaw: .6, st: 'free', t: 0, to: null, path: null }); if (n) Object.assign(n, { x: 3.90, z: -1.02, y: 0, yaw: 0, st: 'slumped', t: 0, to: null }); if (n) after(.4, 'npcSay', 'theo', 'I got as far as here by myself.'); after(3.0, 'b_window', i); brandtGoal();
    });
  },
  b_window(i) {
    const F = G.flags, V = G.v, s = DF().set; if (F.th2) return; F.th2 = 1; const w = lead_() || us_()[0]; V.mi = w.id; V.thI = w.i; for (const a of G.party) if (a.stn) Post.leave(a); Scene.play('window', () => {
      F.wbreak = 1; G.foes = G.foes.filter(f => f.ty !== 'thorne' && !(f.room === 'n_ward' && f.st !== 'dead')); gather_('n_ward', [[3.05, .15, -1.1], [4.3, .0, -1.3], [4.6, -.75, -1.4], [5.1, -.5, -1.3]]); const m = may_(), n = npc('theo'); if (m) Object.assign(m, { room: 'n_ward', x: 4.35, z: -.10, y: 0, yaw: -1.2, st: 'hush', to: null, tr: null, path: null }); if (n) Object.assign(n, { x: 3.90, z: -1.02, y: 0, yaw: 0, st: 'slumped', to: null });
      const f = newFoe('thorne', 'n_ward', BWIN, -2.5, { yaw: 0, keep: 1, back: .6, downT: bBack_(), st: 'chase' }); Boss.burst(f); Object.assign(f, { st: 'chase', t: 0, lull: [5.5, 4.2, 3.2, 2.4][s] * (alone_() ? 1.2 : 1), known: 0, think: 0 }); if (alone_()) f.mhp *= [.7, .78, .88, 1][s]; f.hp = f.mhp; sfx('roar', f, 1.2); Fx.go('quake', 'n_ward', 1.1); brandtGoal();
      Choice.ask('theo', 'Theo has hold of the end of the bed. He can’t get any further by himself.', [['carry', 'Get him on your shoulder'], ['leave', '“Go,” says Theo']], 5, 'leave');
    });
  },
  b_go(k, i) { const F = G.flags, n = npc('theo'), q = G.party[i]; if (F.b_theo) return; F.b_theo = k; if (k === 'carry' && q && able(q) && n && n.room === q.room) { Lean.take(q, n); mark('carry'); say(n, 'I did say that I could fall over in a straight line.', 3); } else if (n) { F.b_theo = 'leave'; say(n, 'Go on. It isn’t me that he’s looking for. I’ll be along.', 4); } brandtGoal(); },
  b_lean(i) { const F = G.flags, q = G.party[i], n = npc('theo'); if (!q || !n || q.lean) return; if (F.b_theo === 'leave' && !F.b_back) { F.b_back = 1; mark('fetch'); } Lean.take(q, n); say(n, F.b_back && !F.bksaid ? 'I said that I’d be along. You needn’t have—no. Thank you.' : 'All right. Left foot.', 3); if (F.b_back) F.bksaid = 1; brandtGoal(); },
  /* there was only ever one thing in the building that he wanted */
  b_late() {
    const F = G.flags, V = G.v; if (F.gone) return; F.gone = 1; V.clock = null; for (const p of G.party) if (p.stn) Post.leave(p); Scene.play('taken', () => { F.wbreak = 1; F.b_ill = 0; const m = npc('maya'); if (m) m.st = 'gone'; for (const p of G.party) if (alive(p)) { if (p.by) release(p.by); if (p.lean) Lean.drop(p); p.stn = 0; p.tr = null; p.left = 1; Act.set(p, 'gone'); } });
  },
  /* --- freight --- */
  b_burstin() {
    const F = G.flags, V = G.v, f = tho_(); F.b_bar = 0; F.b_broke = 1; unlock('n_frt'); const at = at3_('n_freight', -3.2, -4.8); sfx('smash', at, 1.8); sfx('slam', at, 1.8); Fx.go('quake', 'n_freight', 1.3); Fx.go('bits', 'n_freight', -3.2, 1.2, -4.5, [.4, .4, .38], 34); const q = doorSt(LINKS.find(l => l.id === 'n_frt')); if (q) q.br = 1;
    if (f && !['down', 'dead'].includes(f.st)) Object.assign(f, { room: 'n_freight', x: -3.2, z: -4.15, y: 0, yaw: 0, tr: null, trail: null, path: null, st: 'chase', t: 0, lull: 0, known: 3, think: 0 }); tellAll(here_('n_freight') ? 'The door comes in, and so does the wall that it was in.' : 'Behind you a steel door comes off its wall.', 3.2); brandtGoal();
  },
  b_hoist(i) { const F = G.flags, V = G.v, p = G.party[i]; if (F.b_hoist) return; F.b_hoist = 1; for (const a of G.party) if (a.stn === 'n_crane') Post.leave(a); if (p) tell(p, 'It hangs over the gap, and it turns a little. You can walk underneath it. The switch is on the same chain, and it can be reached from both sides.', 5); brandtGoal(); },
  b_land() {
    const F = G.flags, V = G.v, f = thrU_(); if (!f && !V.crE) { V.crE = 1; after(.24, 'b_land'); return; } /* nobody's shoulders in the way: it has further to go */ V.crL = 1; const at = at3_('n_freight', GAPX, ROWZ), by = G.party[V.crI] || us_()[0]; sfx('slam', at, 2); sfx('smash', at, 1.6); Fx.go('quake', 'n_freight', 1.9); Fx.go('bits', 'n_freight', GAPX, .5, ROWZ, [.5, .42, .28], 40); Fx.go('mist', 'n_freight', GAPX, .4, ROWZ, [.34, .32, .28], 18, .45);
    for (const a of G.party) if (a.room === 'n_freight' && able(a) && Math.abs(a.x - GAPX) < .8 && Math.abs(a.z - ROWZ) < .75) { hurtPerson(a, 34, 0, at, { force: 1 }); a.z = onS_(by) ? ROWZ + 1.0 : ROWZ - 1.0; } for (const q of [...G.foes]) if (q !== f && q.room === 'n_freight' && q.st !== 'dead' && !FOE[q.ty].boss && Math.abs(q.x - GAPX) < .9 && Math.abs(q.z - ROWZ) < .8) killFoe(q, by, 1);
    if (f) { V.crO = 1; V.crK = bPin_(); mark('crate'); if (f.grab) release(f); Object.assign(f, { st: 'down', t: 0, dur: 1e9, x: GAPX + .05, z: ROWZ + .15, yaw: 0, fall: 1, path: null, trail: null, pinz: 1, poise: 0 }); f.hp = Math.max(f.hp - f.mhp * .3, f.mhp * .3); sfx('crunch', at, 1.9); sfx('roar', at, 1.3); Fx.go('splash', 'n_freight', GAPX, .5, ROWZ, [.24, .02, .012], 40); tellAll('Half a ton of press for the tablets. It does not stop when it gets to him. It only stops when it gets to the floor.', 4.5); }
    else { V.crK = [26, 20, 16, 13][DF().set]; tellAll(tho_() && tho_().room === 'n_freight' ? 'It comes down in the gap, and there was nobody under it. He looks at it. Then he puts his shoulder to it.' : 'It comes down in the gap, and it stays there.', 4); } brandtGoal();
  },
  /* he has had enough of it */
  b_crout() {
    const F = G.flags, V = G.v, f = tho_(); if (V.crX) return; V.crX = G.t; const at = at3_('n_freight', GAPX, ROWZ); sfx('smash', at, 1.8); sfx('roar', at, 1.2); Fx.go('quake', 'n_freight', 1.2); Fx.go('bits', 'n_freight', GAPX, .7, ROWZ, [.5, .42, .28], 40); if (f && f.pinz) { f.pinz = 0; f.st = 'rise'; f.t = 0; f.hp = f.mhp * .6; } for (const a of us_()) if (a.room === 'n_freight') tell(a, 'The case goes over. It was quite a good case.', 2.6); else if (routeLen(a.room, 'n_freight') < 3) tell(a, 'In the freight hall something heavy falls over.', 2.6); brandtGoal();
  },
  /* --- the railway --- */
  b_met(i) {
    const F = G.flags, V = G.v, A = V.A; if (F.b_met) return; F.b_met = F.in1_p_train = 1; const w = G.party[i] || us_()[0]; V.mi = w.id; if (w.tr) Pass.end(w, 1); Scene.play('marcus', () => {
      if (!who_('marcus')) { const a = Game.join('marcus', 'p_train', -.95, -2.75, 1.5); if (a) { const k = a.inv.findIndex(i => i && i.k === 'pistol'); a.eq = k < 0 ? 'own' : k; Bag.add(a, 'rounds', Math.round(14 * DF().loot)); F.b_mk = 1; } } else F.b_mk = 2;
      let j = 0; for (const a of G.party) if (alive(a) && a.id !== 'marcus' && (a.room === 'p_train' || a === w)) { const l = a.lean; if (!l) bring_(a, 'p_train', [1.35, 2.1, 1.7][j % 3], [-2.9, -2.1, -3.7][j % 3], -1.5); j++; } const m = may_(); if (m) bMay_(w);
      if (A.train === 'go') { V.tzT = 1; V.holdT = .1; V.trN = 0; V.trT = 2.5; sfx('engine', at3_('p_train', -2.5, -9), 1.4); tellAll('It starts back towards you, a yard at a time. It can be heard a long way off.', 4); } else { V.holdT = 0; const k = who_('marcus'); if (F.b_mk === 1 && k) after(1.2, 'sayP', k.i, left2_() ? 'Is that everybody? Is there anybody else?' : 'Is that everybody? Get in. Mind the gap.', 3); } brandtGoal();
    });
  },
  b_aboard(i) {
    const F = G.flags, V = G.v, n = npc('theo'); if (F.aboard) return; const on = n && (n.room === 'p_train' || n.st === 'lean'); F.aboard = 1; F.thon = on ? 1 : 0; F.in1_n_car = F.seen_n_car = 1; V.rd = 0; V.knT = 0; for (const a of G.party) if (a.stn) Post.leave(a); Scene.play('leave', () => {
      gather_('n_car', [[.45, -4.4, -.4], [1.0, -3.9, -.9], [.55, -5.6, 0], [.95, -6.4, 0]]); const m = may_(); G.foes = G.foes.filter(f => f.room !== 'p_train' && f.ty !== 'thorne'); if (m) Object.assign(m, { room: 'n_car', x: -1.37, z: -2.62, y: 0, yaw: PI / 2, st: 'sit', t: 0, to: null, tr: null, path: null, sp: 0 }); if (n) { if (on) Object.assign(n, { room: 'n_car', x: -1.37, z: -3.45, y: 0, yaw: PI / 2, st: 'sit', rest: 'sit', t: 0, to: null, tr: null, path: null, sp: 0 }); else n.st = 'gone'; } G.v.exit = 'n_car'; brandtGoal(); if (m) after(3.2, 'npcSay', 'maya', on ? 'Are we going on a train?' : 'He said that he’d be along.');
    });
  },
  b_burst() {
    const F = G.flags, V = G.v, s = DF().set; if (F.cburst) return; for (const a of G.party) if (a.stn) Post.leave(a); Scene.play('burst', () => {
      F.cburst = 1; for (const i of G.items) if (i.room === 'n_car' && i.z > .6) { i.z = -2.2; i.x = .8; } gather_('n_car', [[.30, -2.6, 0], [1.05, -3.3, 0], [.6, -3.9, 0], [.9, -5.0, 0]]); const M = newFoe('mother', 'n_car', 0, 6.6, { yaw: PI }); if (alone_()) M.mhp = M.hp *= .8; M.scream = 1.2; V.brk = V.slack = V.pinN = 0; sfx('roar', M, 1.6); Fx.go('quake', 'n_car', 1.6); tellAll('There is a brake by the end of the car, and a pin in the coupling, and a card about both of them.', 4.5); brandtGoal();
    });
  },
  b_pindn() { const V = G.v; if (!G.flags.pin) V.pinUp = (V.pinN || 0) * .28; },
  /* four tons, and whoever was in it */
  b_roll(i) {
    const F = G.flags, V = G.v, M = mound_(), p = G.party[i] || us_()[0]; for (const a of G.party) { if (a.stn) Post.leave(a); if (a.room === 'n_car' && alive(a) && a.z > -.5) bring_(a, 'n_car', .4 - .3 * (a.i % 3), -1.3 - .6 * (a.i % 3), 0); } for (const f of [...G.foes]) if (f.room === 'n_car' && f !== M && f.st !== 'dead') killFoe(f, null, 1); G.items = G.items.filter(o => o.room !== 'n_car' || o.z < 0);
    Scene.play('roll', () => { const M = mound_(); V.cz = .15; V.czv = .10; if (M) { M.hear = 1; M.rec = 0; M.open = 0; M.z = MND.gap + .2; if (!M.limbs) M.limbs = [0, 1, 2].map(() => ({ st: 'idle', t: 0, x: 0, z: 0, wait: 9 })); M.limbs[1] = { st: 'over', t: 0, x: MND.arm[0], z: -.42 }; } const g = Bag.cur(p), gun = g && ITEMS[g.k].type === 'gun'; Choice.ask('papa', 'He has still got hold of the edge. Maya has got up.', [['let', 'Let her talk to him'], ['shoot', gun ? 'Shoot the hand' : 'Stamp on the hand']], 5.5, 'let'); });
  },
  b_papa(k, i) {
    const F = G.flags, V = G.v, p = G.party[i] || us_()[0], M = mound_(); if (F.papa) return; F.papa = k; if (k === 'let') { mark('papa'); const m = may_(); if (m) { Object.assign(m, { st: 'free', x: -.55, z: -1.15, yaw: .25, to: null }); } after(.5, 'npcSay', 'maya', 'Papa. It’s all right. You can let go now.'); after(3.6, 'b_after'); } else { for (const t of [0, .2, .42]) after(t, 'sfxAt', 'shot', p.i, 1); if (M) Fx.go('splash', 'n_car', .04, .3, -.42, [.24, .02, .012], 26); sfx('roar', M || p, 1.2); after(1.4, 'b_after'); }
  },
  b_after() { const F = G.flags; if (F.cgone) return; Scene.play('after', () => { F.cgone = 1; G.foes = G.foes.filter(f => f.ty !== 'mother'); for (const a of G.party) if (alive(a) && !a.saved) Script.leave(a); }); }
});
