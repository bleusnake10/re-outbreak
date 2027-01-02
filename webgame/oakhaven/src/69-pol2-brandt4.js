/* ---------- act two, the other way down, minute by minute ---------- */
const GLEAF_ = { room: 'p_sewer', x: .6, z: BULK + .2 };
/* the flood door in the drain: up while the beam hangs level, and down when it does not */
function bGate_(dt, F, V) {
  const S_ = Stage.get('p_sewer'), o = V.gate || 0, up = F.b_gate && !F.b_dropd; V.gate = clamp(o + (up ? dt / 2.0 : -dt / .5), 0, 1); if (up && o < 1 && !V.gm) { V.gm = 1; sfx('shutter', GLEAF_, 1.1); } if (!up) V.gm = 0;
  if (!up && o > .34 && V.gate <= .34) { const f = tho_(); if (f && f.room === 'p_sewer' && !f.pinz && f.st !== 'away' && Math.abs(f.x) < 1.05 && f.z > BULK - .9 && f.z < BULK + 1.05) Late.b_crush(f.id); }
  if (!up && o > .12 && V.gate <= .12) { sfx('slam', GLEAF_, 1.8); Fx.go('quake', 'p_sewer', .9); Fx.go('splash', 'p_sewer', 0, .2, BULK + .3, [.35, .42, .38], 20); const f = tho_(), p = G.party[V.knI]; if (F.th1 === 1 && f && f.room === 'p_sewer' && p && F.b_dropd) tell(p, f.z > BULK ? 'It comes down, and he is on this side of it. You have not thought this through.' : 'It comes down with him on the other side of it. He knocks.', 3.5); }
  if (V.gate < .72 && !S_.bar) {
    for (const a of [...G.party, ...G.npcs]) if (a.room === 'p_sewer' && Math.abs(a.x) < 1.2 && a.z > BULK - .36 && a.z < BULK + .6) { const k = o > .15 && a.ctl && alive(a); a.z = a.z > BULK - .12 ? BULK + .62 : BULK - .40; a.path = null; if (k) { hurtPerson(a, 8, 0, GLEAF_, { quiet: 1 }); if (a.ctl !== 'ai') tell(a, 'It comes down on your shoulder. You go the way you were falling.', 3); } }
    S_.bar = 1; S_.leaf = BULK + .12; for (let j = 0; j < S_.nh; j++) for (let i = 0; i < S_.nw; i++) { const x = -S_.W / 2 + (i + .5) * .25, z = -S_.D / 2 + (j + .5) * .25; if (Math.abs(x) < 1.0 && z > BULK - .30 && z < BULK + .55) S_.g[j * S_.nw + i] = 1; } for (const a of [...G.party, ...G.foes, ...G.npcs]) if (a.room === 'p_sewer') { a.path = null; if (a.foe !== undefined || a.ty) if (!a.pinz && Math.abs(a.x) < 1.0 && a.z > BULK - .34 && a.z < BULK + .58) a.z = a.z < BULK + .12 ? BULK - .45 : BULK + .70; }
  } else if (V.gate >= .72 && S_.bar) { S_.bar = 0; S_.leaf = 0; Stage.nav(S_); for (const a of [...G.party, ...G.foes, ...G.npcs]) if (a.room === 'p_sewer') a.path = null; }
}
/* somebody very large, up to the chest in a hole. He cannot get out of it. He can reach out of it */
function bHole_(dt, F, V, set) {
  const f = enf_(); if (!f || !f.inh) return; f.st = 'away'; f.keep = 1; const up = (F.b_11 ? .15 : 0) + (F.b_case ? .13 : 0) + (F.well ? .12 : 0); V.enY = damp(V.enY, -1.70 + up, .8, dt); f.y = V.enY; f.x = HOLE_[0]; f.z = HOLE_[1] - .05; if (V.enS !== undefined) { V.enS += dt; if (V.enS > 1.3) V.enS = undefined; }
  let a = null, d = 4.4; for (const q of G.party) if (q.room === 'n_cold' && able(q)) { const k = hyp(q.x - f.x, q.z - f.z); if (k < d) { d = k; a = q; } } if (!a) { V.enT = Math.max(V.enT, 2.2); return; } if (!F.ensaid) { F.ensaid = 1; tell(a, 'It is in there up to the chest, in ice, and it is alive. It has one arm free, and it knows how long its arm is.', 5); sfx('rasp', f, 1.2); }
  if (V.enT > .30 && V.enS === undefined) f.yaw = turnTo(f.yaw, Math.atan2(a.x - f.x, a.z - f.z), [1.0, 1.3, 1.6, 2.0][set] * dt); const o = V.enT; if (V.enS === undefined) V.enT -= dt * (d < 3.1 ? 1 : .35); if (o > 1.15 && V.enT <= 1.15) sfx('creak', f, 1.6);
  if (V.enT <= 0) { V.enT = [4.8, 3.9, 3.3, 2.8][set] + rr(0, .8); V.enS = 0; sfx('swing', f, 1.9); after(.16, 'b_sweep', f.id); }
}
Late.b_sweep = id => { const f = G.foes.find(f => f.id === id); if (!f) return; sfx('slam', f, 1.5); Fx.go('quake', 'n_cold', .8); Fx.go('bits', 'n_cold', f.x + Math.sin(f.yaw) * 1.7, .1, f.z + Math.cos(f.yaw) * 1.7, [.5, .54, .56], 14); for (const a of G.party) { if (a.room !== 'n_cold' || !able(a) || a.ifr > 0) continue; const w = Math.atan2(a.x - f.x, a.z - f.z); if (hyp(a.x - f.x, a.z - f.z) < 2.2 && Math.abs(angDiff(f.yaw, w)) < .85) { hurtPerson(a, [8, 12, 15, 18][DF().set], 0, f, { bleed: .15 }); a.kx = Math.sin(w) * 4; a.kz = Math.cos(w) * 4; } } };

/* she keeps up. She is ten, and she has been running away from people all day */
function bMaya_(dt, F, V, set) {
  const n = npc('maya'); if (!n || !F.mayin || n.st === 'gone' || n.st === 'lie' || F.aboard || F.ill && !F.well) return; const a = lead_(); if (!a || n.tr) return; const far = n.room !== a.room, d = far ? 99 : dist2(n, a), near = G.foes.some(f => f.room === n.room && !['dead', 'away'].includes(f.st) && !f.sleep && !f.pen && dist2(f, n) < (FOE[f.ty].boss ? 6 : 3)); n.talk = near ? 0 : undefined; /* nobody has a conversation with that in the room */
  if (V.mstay && !far) { if (n.to) n.to = null; n.sp = 0; n.st = near ? 'hush' : 'free'; V.mfar = 0; return; } if (V.mstay) { V.mfar = 0; return; }
  if (far) { V.mfar = (V.mfar || 0) + dt; if (V.mfar > 7 && !a.tr) { V.mfar = 0; bMay_(a); return; } } else V.mfar = 0; if (far ? !a.tr : d > (n.to ? 1.30 : 1.9)) { const S_ = Stage.get(a.room); let x = a.x - Math.sin(a.yaw) * 1.05, z = a.z - Math.cos(a.yaw) * 1.05; if (far || Stage.blocked(S_, x, z, .26)) { x = a.x; z = a.z; } n.pace = far || d > 3.2 ? 3.0 : d > 2.3 ? 2.1 : 1.4; n.to = [a.room, x, z, a.yaw, 0]; n.st = 'free'; } else { if (n.to) { n.to = null; n.path = null; } n.sp = damp(n.sp, 0, 9, dt); n.st = near ? 'hush' : 'free'; if (!near && d < 2.6) n.yaw = turnTo(n.yaw, Math.atan2(a.x - n.x, a.z - n.z), 2.2 * dt); }
  /* he always used to stop, and ask what it was that he had come in for */
  const f = tho_(); V.mhT = Math.max(0, (V.mhT || 0) - dt); if (f && f.room === n.room && f.st === 'chase' && !(f.stay > 0) && !(V.mhT > 0) && !(f.hurtT > 0) && dist2(f, n) < 2.7 && !Stage.apart(f, n)) { f.stay = [5.5, 4.4, 3.5, 2.8][set]; f.stY = Math.atan2(n.x - f.x, n.z - f.z); V.mhT = [13, 20, 28, 36][set] * (alone_() ? .8 : 1); sfx('moan', f, 1.3); V.mhN = (V.mhN || 0) + 1; if (V.mhN < 3) for (const q of us_()) if (q.room === f.room) tell(q, V.mhN < 2 ? 'He has stopped. He is looking at her.' : 'He has stopped again. He says something. It is two syllables.', 3.2); }
}

function brandtStep_(dt, F, V) {
  const set = DF().set, al = alone_(), L = us_(); slide_(dt, V); polDrops_(dt); polPens_(dt, F); polDesks_(dt, V, set, al); bGate_(dt, F, V); bHole_(dt, F, V, set); V.cd = V.cd.map((v, i) => damp(v, V.A.fuse === 'cell' ? 0 : 1, 3.2, dt)); V.orl = damp(V.orl || 0, 1, .8, dt); if (V.crushT > 0) V.crushT -= dt; const th = tho_();
  /* --- the wall --- */
  if (!F.kid && (V.grN = (V.grN === undefined ? 11 : V.grN) - dt) <= 0) { V.grN = rr(9, 15); Late.b_hear(1); } if (F.b_stuck && !F.ducts && (V.grM = (V.grM || 20) - dt) <= 0) { V.grM = rr(18, 30); const r = pick(['p_hall', 'p_lock', 'p_squad']); if (any_(r)) sfx('skit', at3_(r, rr(-3, 3), 3), .5); }
  /* --- somebody behind the books --- */
  if (F.mayin && !F.pike1 && here_('p_chief')) { V.pkT += dt; if (V.pkT > 7 && !F.bksnd) { F.bksnd = 1; sfx('creak', at3_('p_chief', -3.4, 1.0), 1.3); sees_('p_chief', 'There is somebody behind the books. They are out of breath.', 3.2); } if (V.pkT > 13 || V.pkT > 4.5 && L.some(a => a.room === 'p_chief' && hyp(a.x + 3.2, a.z - 1.0) < 1.5)) Late.b_pike(); }
  else if (F.pike1 && !F.pk && !V.ask) { V.piW = (V.piW || 0) + dt; if (V.piW > 2) Late.b_arm('give', V.piI || 0); }
  if (V.rushN > 0 && F.books && F.pk) { V.rushT -= dt; if (V.rushT <= 0) { const r = any_('p_chief') ? 'p_chief' : any_('p_cable') ? 'p_cable' : 0; if (r) { V.rushN--; V.rushT = rr(4.5, 7.5) * (al ? 1.25 : 1); V.rushK = (V.rushK || 0) + 1; newFoe('walker', r, r === 'p_chief' ? 2.85 : 1.85, r === 'p_chief' ? .6 : 6, { yaw: -PI / 2, hunt: 1, look: ['w_townA', 'w_townE', 'w_copA', 'w_townC', 'w_townF'][V.rushK % 5], pace: rr(.7, .95), dl: r === 'p_chief' ? 'p_chief' : 0 }); } } }
  for (const f of G.foes) if (f.dl === 'p_chief' && (f.x < 1.9 || f.st === 'dead')) f.dl = 0;
  /* --- the ward --- */
  if (F.theo && !F.ill && here_('n_ward')) { V.illT = (V.illT || 0) + dt; if (V.illT > (F.b_str ? 9 : 24) && !G.party.some(a => a.ctl !== 'ai' && (a.stn || a.st === 'work')) && !G.foes.some(f => f.room === 'n_ward' && !['dead', 'down'].includes(f.st) && !f.sleep)) Late.b_ill(); }
  if (F.well && !F.th2 && !V.ask) { V.wiW = (V.wiW || 0) + dt; if (V.wiW > 7) Late.b_window(V.mw || 0); } if (F.th2 && !F.b_theo && !V.ask) { V.thW = (V.thW || 0) + dt; if (V.thW > 2) Late.b_go('leave', V.thI || 0); }
  /* --- a bar across a door, and who is on the other side of it --- */
  if (F.b_bar && !F.b_broke) { const dn = th && th.st === 'down', q = 1 - V.barT / (V.barM || 1), at = at3_('n_freight', -3.2, -4.9); if (!dn) { V.barT -= dt; if ((V.baN -= dt) <= 0) { V.baN = rr(2.8, 4.2) - 1.3 * q; sfx('slam', at, .9 + .8 * q); if (q > .5) sfx('bang', at, .5 + .7 * q); Fx.go('quake', 'n_freight', .22 + .55 * q); if (q > .35) Fx.go('bits', 'n_freight', -3.2 + rr(-.6, .6), 1.06, -4.8, [.34, .32, .30], 3 + (q * 7 | 0)); } }
    const say_ = [[.30, 'He has stopped trying the handle.'], [.60, 'One of the brackets has lost a screw. It has gone somewhere under the cases.'], [.84, 'The bar has begun to bend.']][V.baS || 0]; if (say_ && q > say_[0]) { V.baS = (V.baS || 0) + 1; if (V.baS > 1) sfx('creak', at, 1.5); sees_('n_freight', say_[1], 2.8); } if (V.barT <= 0) Late.b_burstin(); }
  if (F.th2 && !F.b_bar && !F.b_broke && th && th.room === 'n_ward' && !['down', 'rise'].includes(th.st) && here_('n_freight') && !any_('n_ward')) { V.folT = (V.folT || 0) + dt; if (V.folT > [11, 8, 6, 5][set]) { V.folT = 0; sfx('door', at3_('n_freight', -3.2, -5), 1.6); Object.assign(th, { room: 'n_freight', x: -3.2, z: -4.2, y: 0, yaw: 0, tr: null, trail: null, path: null, st: 'chase', t: 0, lull: 0, known: 2, think: 0 }); } } else V.folT = 0;
  if (V.crD && !V.crX && G.t - V.crD > 1) { if (V.crO || th && th.room === 'n_freight' && !['down', 'rise'].includes(th.st)) { V.crK -= dt; if (!V.crO && (V.crN = (V.crN || 2) - dt) <= 0) { V.crN = rr(2, 3.2); sfx('slam', at3_('n_freight', GAPX, ROWZ), 1.1); } } if (V.crK <= 0) Late.b_crout(); }
  if (V.shT > 0) { V.shT -= dt; if ((V.shN -= dt) <= 0) { V.shN = 1.3; sfx('chain', at3_('n_freight', 2.6, 4.9), .7); } if (V.shT <= 0) { V.shT = 0; F.b_plat = 1; unlock('n_plat'); sfx('shutter', at3_('n_freight', 2.6, 4.9), 1.5); sees_('n_freight', 'The shutter goes up as far as your shoulder, and thinks better of it.', 3); brandtGoal(); } }
  /* --- the railway --- */
  if (V.tzT) { const o = V.tz; V.tz = Math.max(0, V.tz - dt * .60); if ((V.trN = (V.trN || 0) - dt) <= 0) { V.trN = 1.05; sfx('trolley', at3_('p_train', -2.5, -3), .5); } if (o > 0 && V.tz <= 0) { V.tzT = 0; V.holdT = 0; sfx('steam', at3_('p_train', -1.5, -6), 1.3); sfx('clank', at3_('p_train', -2.5, -3), 1.5); tellAll('It stops about a yard from where it started out.', 3); brandtGoal(); }
    V.trT -= dt; const n = G.foes.filter(f => f.room === 'p_train' && f.st !== 'dead').length, cap = [2, 3, 4, 5][set] + Math.min(1, mob()); if (V.trT <= 0 && n < cap && any_('p_train')) { const i = V.trK = (V.trK || 0) + 1, S_ = i % 2, lp = set > 1 && i % 5 === 3; V.trT = [9, 7, 6.2, 5.6][set] * (al ? 1.2 : 1) * rr(.8, 1.2); newFoe(lp ? 'loper' : 'walker', 'p_train', S_ ? 2.9 + rr(-.3, .3) : rr(-.2, 1.5), S_ ? 11.9 : -12.3, { yaw: S_ ? PI : 0, hunt: 1, look: lp ? undefined : ['w_docB', 'w_merc', 'w_townE', 'w_docA', 'w_mercB'][i % 5], pace: rr(.66, .95) }); } }
  /* whoever cannot get past him goes round */
  if (V.late > 0 && !F.aboard) { const q = G.party.find(a => a.ctl === 'ai' && alive(a) && !a.saved && a.room !== 'p_train'); if (!q || !any_('p_train')) V.late = 0; else if (q.st !== 'down' && !q.stn && (V.late += dt) > 14) { V.late = 0; bring_(q, 'p_train', .9, -11.9, 0); q.ifr = 1.5; sfx('stepb', q, .9); after(1.6, 'say', q.i, 'I went round by the tunnel. Don’t go round by the tunnel.', 3.4); } }
  if (F.aboard) bCar_(dt, F, V, set, al);
  bMaya_(dt, F, V, set);
}

/* --- three passengers, a policeman, and the car behind --- */
const TALK_ = [
  [[4.5, 'theo', 'What day is it?'], [6.8, 'you', 'Friday.'], [8.8, 'theo', 'They told me that it was Tuesday.']],
  [[4.5, 'marcus', 'I’m Marcus. What’s your name?'], [7.0, 'maya', 'Maya. Is this your first day?'], [9.2, 'marcus', 'Is it that obvious?']],
  [[4.5, 'maya', 'How long will he be?'], [7.4, 'you', 'I don’t know.'], [9.6, 'maya', 'All right.']]
];
function bCar_(dt, F, V, set, al) {
  const M = mound_(), at = at3_('n_car', 0, 1); V.cv = damp(V.cv ?? 0, 1, .5, dt); if ((V.clN = (V.clN || 0) - dt) <= 0) { V.clN = 1.06 / Math.max(.3, V.cv); sfx('trolley', at3_('n_car', 0, -4), .28 * V.cv); }
  if (!F.cburst) {
    V.rd += dt; const T = TALK_[F.thon ? 0 : who_('marcus') && who_('marcus').ctl === 'ai' && !who_('marcus').saved ? 1 : 2]; for (const [i, q] of T.entries()) if (V.rd > q[0] && !(V.tkN > i)) { V.tkN = i + 1; if (q[1] === 'you') { const a = lead_(); if (a) say(a, q[2], 2.2); } else { const a = who_(q[1]) || npc(q[1]); if (a) say(a, q[2], 2.6); } }
    if (V.rd > 12.4 && V.knT < 1) { V.knT = 1; sfx('knock', at3_('n_car', 0, 8.8), 1.6); sees_('n_car', 'Somebody knocks, in the car behind. They do it quite politely.', 3.2); } if (V.rd > 16 && V.knT < 2) { V.knT = 2; sfx('bang', at3_('n_car', 0, 8.9), 1.8); Fx.go('quake', 'n_car', .8); const m = may_(); if (m) after(.7, 'npcSay', 'maya', 'That’s him.'); } if (V.rd > 18.6) Late.b_burst(); return;
  }
  if (F.pin) { V.cz = damp(V.cz || 0, F.papa ? .75 : .55, 1.2, dt); if (M) { M.z = MND.gap + .2 + V.cz; const l = M.limbs && M.limbs[1]; if (l) { l.st = 'over'; l.x = MND.arm[0]; l.z = -.42; } } if (!F.papa && !V.ask) { V.paW = (V.paW || 0) + dt; if (V.paW > 2) Late.b_papa('let', V.paI || 0); } return; }
  const w = Post.who('b_brake'); V.brk = clamp((V.brk || 0) + (w ? dt / [2.4, 3.0, 3.4, 3.8][set] * (al ? 1.15 : 1) : -dt / 2.4), 0, 1); if (w && (V.bkN = (V.bkN || 0) - dt) <= 0) { V.bkN = .55; sfx('creak', w, .7); }
  if (V.slack > 0) { V.slack -= dt * (w ? .55 : 1); if (V.slack <= 0) { V.slack = 0; V.brk = .35; sfx('clank', at, 1.3); Fx.go('quake', 'n_car', .4); sees_('n_car', 'The coupling takes up the weight again.', 2); } } else if (V.brk >= 1) { V.slack = [9.5, 8, 7, 6][set] * (al ? 1.2 : 1); sfx('slam', at, 1.1); Fx.go('quake', 'n_car', .7); sees_('n_car', armOver_(M) ? 'The cars run together, and the coupling goes slack. But there is an arm across it.' : 'The cars run together, and the coupling goes slack. Now.', 2.6); brandtGoal(); }
}

/* what a companion does without being told */
function brandtJob_(a) {
  const F = G.flags, V = G.v, H = humans(), none = !H.length, near_ = r => H.some(h => h.room === r) || none && a.room === r, nth = G.party.filter(b => b.ctl === 'ai' && able(b) && (b.order === 'follow' || b.order === 'assist')).indexOf(a), at = (x, z, r, rm) => H.some(h => h.room === rm && hyp(h.x - x, h.z - z) < r), T_ = d => BTODO_.find(T => T.d === d);
  const fetch = it => ({ room: it.room, x: it.x, z: it.z, r: .55, act: q => { if (!G.items.includes(it)) return; if (Bag.free(q) < 0) { const i = q.inv.findIndex(o => o && ITEMS[o.k].type !== 'key'); if (i < 0) return; drop(q.room, q.x + .3, q.z + .3, q.inv[i].k, q.inv[i].n); q.inv[i] = null; } Act.set(q, 'work', { dur: .5, done: 'pick', args: [it.id], pose: it.y > .5 ? 'use' : 'low', snd: null }); } }), late = (k, s) => { const t = V['j_' + k] ?? (V['j_' + k] = G.t); return G.t - t > (none ? 2 : s); };
  const todo = (T, now) => { const q = T.b || (T.at ? T.at(F, V, a) : [T.x, T.z]); return q && { room: T.r || a.room, x: q[0], z: q[1], r: .45, now, act: w => { if (w.st === 'free') doIt_(w, T); } }; };
  if (a.st !== 'free' && a.st !== 'man') return null;
  /* the last car. One of them holds the brake, and the other one pulls the pin */
  if (F.cburst && a.room === 'n_car') {
    if (F.pin) return null; const M = mound_(), B = Post.who('b_brake'), over = armOver_(M), hb = B && B !== a; if (!over) V.ovT = G.t; if (a.stn === 'b_brake' && over && G.t - (V.ovT ?? G.t) > 2.5 && a.inv.some(i => i && (ITEMS[i.k].type === 'gun' && i.n || ITEMS[i.k].type === 'melee'))) { /* there is no sense in holding it for him */ Post.leave(a); return null; } if (a.stn === 'b_brake' && !(V.slack > 0 && none)) return null; if (over && G.t - (V.ovT ?? G.t) > 1.2 && !a.inv.some(i => i && ITEMS[i.k].type === 'gun' && (i.n || Bag.find(a, ITEMS[i.k].ammo) >= 0)) && !H.some(h => hyp(h.x - .05, h.z + .98) < .9)) return todo(T_('b_stamp'), 1);
    if (V.slack > 1.2 && !over && (hb && B.ctl !== 'ai' || none || H.every(h => hyp(h.x - .05, h.z + .98) > 1.6) && late('pin', 2.5))) return todo(T_('b_pin'), 1); if (!B && !over && nth === 0 && !(V.slack > 0)) { const j = Post.go(a, 'b_brake'); if (j) return j; } return null;
  }
  if (F.ill && !F.given && holder(a, 'antiv') && a.room === 'n_ward') return todo(T_('b_give'), 1);
  if (F.th2 && !F.b_bar && !F.b_broke && a.room === 'n_freight' && T_('b_bar').ok(F, V, a) && !G.party.some(b => alive(b) && !b.saved && b.room === 'n_ward') && late('bar', .4)) return todo(T_('b_bar'), 1);
  if (F.b_hoist && !V.crD && a.room === 'n_freight' && onS_(a) && thrU_() && !at(HBUT_[0], 2.25, 1.2, 'n_freight')) return todo(T_('b_drop'), 1);
  if (nth) return null;
  for (const [id, k, s] of [['p_duct', 'kid', 55], ['n_beam', 'seen_p_sewer', 55], ['n_rail', 'seen_n_hang', 60], ['n_fill', 'b_set', 40], ['n_spin', 'filled', 40], ['n_crane', 'seen_n_freight', 45]]) { const P = Post.def(id); if (!P || P.ok && !P.ok(F, V) || !F[k] || Post.who(id) || !near_(P.room) || at(P.x, P.z, 1.3, P.room)) continue; if (late('b_' + id, s)) { const j = Post.go(a, id); if (j) return j; } }
  for (const k of BKEY_) { const it = G.items.find(i => i.k === k && !i.hide); if (it && a.room === it.room && near_(it.room) && !at(it.x, it.z, 2.0, it.room) && late('i' + k, k === 'antiv' ? 4 : 12)) return fetch(it); }
  for (const T of BTODO_) { if (!T.bot || !T.r || T.d === 'b_bar' || !near_(T.r) || a.room !== T.r || !T.ok(F, V, a) || T.need && !holder(a, T.need)) continue; if (T.d === 'b_put' && !(holder(a, 'plasma') && holder(a, 'pendant')) || T.d === 'b_give' && !holder(a, 'antiv') || T.d === 'b_fbolt' && !F.well || T.d === 'b_shut' && !(V.crD || onS_(a))) continue; if (at(T.x, T.z, 1.5, T.r)) { V['j_' + T.d] = G.t; continue; } if (late(T.d, T.bot)) { const j = todo(T, T.d === 'b_shelf' ? 1 : 0); if (j) return j; } }
  return null;
}
