/* ---------- who they are and what the night does to them ---------- */
const KIT = {
  valerie: { hp: 100, fev: 2.2, own: ['climber', 0], inv: [], aim: 1.1, spc: 5, spn: 'Duck', skill: 'Ducks under a grab, and they lose track of her. Her climbing axe is always on her belt.' },
  theo: { hp: 110, fev: 1.8, own: ['pills', 1], inv: [], aim: .9, med: 1.5, spc: 18, spn: 'Tend', skill: 'Has people back on their feet in a second. Medicine goes further in his hands.' },
  marcus: { hp: 105, fev: 2.4, own: ['baton', 0], inv: [], aim: 1.5, spc: 10, spn: 'Steady shot', skill: 'Finds his aim at once, and his steady shot drops anything it hits.' },
  kira: { hp: 90, fev: 2.2, own: ['picks', 1], inv: [], aim: 1.2, spc: 4, spn: 'Slip', skill: 'Opens most small locks with no key. Slips back out of reach, and her next shot is a hard one.' },
  elena: { hp: 90, fev: 2.1, own: ['satchel', 1], inv: [], aim: 1, fast: 1.10, far: 1, spc: 1.8, spn: 'Dodge', skill: 'Quicker than anyone, and rolls clear of trouble. Cannot take much of a beating.' },
  mateo: { hp: 135, fev: 2.5, own: ['knife9', 0], inv: [], aim: .95, strong: 1.4, spc: 6, spn: 'Shoulder charge', skill: 'Charges straight through a crowd. Lifts, hauls and holds doors like two people.' }
};
const IDS = Object.keys(KIT);
const DIFF = {
  gentle: { n: 'Gentle', d: 'Softer blows, more to find, and your last doorway is kept even if you are not.', dmg: .55, fev: .55, foe: .75, boss: .7, rise: .3, more: 0, loot: 1.4, pop: 0, mul: .7, set: 0 },
  normal: { n: 'Normal', d: 'As it happened.', dmg: 1, fev: 1, foe: 1, boss: 1, rise: .5, more: 1, loot: 1, pop: 1, mul: 1, set: 1 },
  hard: { n: 'Hard', d: 'More of them, and less to find.', dmg: 1.25, fev: 1.25, foe: 1.2, boss: 1.25, rise: .65, more: 2, loot: .75, pop: 1.5, mul: 1.35, set: 2 },
  grim: { n: 'Grim', d: 'Very little of anything. What you put down does not stay down as long.', dmg: 1.5, fev: 1.5, foe: 1.4, boss: 1.5, rise: .8, more: 3, loot: .55, pop: 2, mul: 1.8, set: 3 }
};
/* the fever is kept from 0 to 100 and shown in degrees */
const deg = f => (37 + f * .05).toFixed(1);
const COND = a => a.st === 'down' ? 'Down' : a.hp > a.mhp * .7 ? 'Fine' : a.hp > a.mhp * .45 ? 'Hurt' : a.hp > a.mhp * .2 ? 'Bad' : 'Failing';

/* ---------- state ---------- */
let G = null; const Mesh = {};
const mesh = (k, f) => Mesh[k] || (Mesh[k] = R3.gl ? R3.mesh((() => { const r = f(); if (!(r instanceof MB)) throw new Error('mesh ' + k); return r; })()) : {});
const itemMesh = (k, held) => mesh((held ? 'h_' : 'w_') + k, () => { const b = new MB(); (held ? IM : PM)[k](b); return b; });
const alive = a => a.st !== 'gone' && a.st !== 'out', able = a => alive(a) && a.st !== 'down', here = o => o.room === G.view;
const near = v => 1 / (1 + v * v * .02), QUIET = { collar: .5, growl: .3, snarl: .3, yelp: .25, scrab: .6, bang: .3, shot: .35, coach: .4, roar: .4, slam: .35, glass: .4, moan: .22, shutter: .3, horn: 1, knockd: .5, slide: .3, alarm: .7, trolley: .45, cry: .45, stir: .6, settle: .5, pickl: .45, ring: .55 };
/* where a sound is across the picture; what comes through a wall comes from its door */
const earPan = (x, z) => { const s = R3sc; if (!s || !s.eye || !s.target) return 0; const fx = s.target[0] - s.eye[0], fz_ = s.target[2] - s.eye[2], dx = x - s.eye[0], dz = z - s.eye[2]; return clamp((dz * fx - dx * fz_) / ((hyp(fx, fz_) || 1) * (hyp(dx, dz) || 1)) * .95, -.8, .8); };
const hearAt = (k, room, x, z, v) => { if (!Snd.ac) return; if (!room) return Snd.play(k, v); if (room === G.view) return Snd.play(k, v * (G.me ? near(hyp(x - G.me.x, z - G.me.z)) : 1), 0, earPan(x, z)); if (QUIET[k] && DOORS[G.view]) { const d = DOORS[G.view].find(d => d.to === room); if (d) Snd.play(k, v * QUIET[k], 1, earPan(d.x, d.z)); } };
/* what is underfoot: boards, carpet, an iron grating. Everything else is hard, and outside is wet */
const UNDER = { r_office: 'stepb', r_mezz: 'stepb', r_stage: 'stepb', w_gall: 'stepb', r_aud: 'stepc', d_cable: 'stepi', l_office: 'stepb', e_dine: 'stepc', e_hall: 'step' };
/* anything heard, seen or said goes through these, so that a host can pass it on */
const sfx = (k, o, v = 1) => { Net.ev('s', k, o ? o.room : 0, o ? +o.x.toFixed(1) : 0, o ? +o.z.toFixed(1) : 0, +v.toFixed(2)); hearAt(k, o && o.room, o && o.x, o && o.z, v); };
const tell = (p, s, t) => { if (p === G.me) UI.toast(s, t); else if (p && p.ctl === 'net') Net.ev('m', p.i, s, t || 0); };
const tellAll = (s, t) => { UI.toast(s, t); Net.ev('m', -1, s, t || 0); };
/* only what is said out of a page of talk: the words between the marks. Where somebody else’s words are left out, a comma before them becomes a full stop */
const spoken_ = t => { const q = t.match(/“[^”]*”?/g) || []; return q.map((s, i) => { const w = s.replace(/[“”]/g, ''), n = q[i + 1]; return /,$/.test(w) && (!n || /^“[A-Z]/.test(n)) ? w.slice(0, -1) + '.' : w; }).join(' '); };
const say = (a, s, t) => { Net.ev('y', a.npc ? a.c.short : a.i, s, t || 0); UI.hear(a, s, t); };
const voice = (who, s, t) => { Net.ev('y', who, s, t || 0); UI.hear({ c: { short: who }, far: 1 }, s, t); };

/* everybody has six pockets. June's satchel lets her throw things across a room, and catch them */
/* whether the sickness gets into them by being hit, and climbs by itself. In most chapters it does not: being down for too long is what does it */
const sickly = a => !(G && SCN[G.scn] && SCN[G.scn].nofev) || !!a.sick;
const POCKETS = 6, POCKETMAX = 8, REACH = (a, b) => a.k.far || b.k.far ? 14 : 6;
function newPerson(id, ctl, i) {
  const c = CAST[id], k = KIT[id], n = POCKETS, S = G && SCN[G.scn], inv = S && S.carry && S.carry[id] || k.inv;
  return { person: 1, id, c, k, ctl, i, x: 0, y: 0, z: 0, yaw: 0, room: '', hp: k.hp, mhp: k.hp, fever: S && S.nofev ? 0 : rr(1, 5), st: 'free', t: 0, inv: Array.from({ length: n }, (_, q) => inv[q] ? { k: inv[q][0], n: inv[q][1] } : null), own: { k: k.own[0], n: k.own[1] }, eq: 'own', cool: 0, ifr: 0, hold: 0, bleed: 0, tox: 0, ph: 0, sp: 0, steady: 0, recoil: 0, spT: 0, ownT: 0, crit: 0, lamp: 1, order: 'follow', trust: 50, think: rr(0, .4), saidT: {}, sc: { kills: 0, helped: 0, shared: 0, downs: 0, taken: 0, found: 0 }, I: { mx: 0, mz: 0, run: 0, aim: 0 }, rig: new Rig(bodyScale(id)) };
}
const FOE = {
  walker: { hp: 95, r: .29, reach: 1.02, dmg: 12, fv: 4, n: 'walker' }, loper: { hp: 72, r: .34, reach: 2.6, dmg: 15, fv: 3, n: 'loper' }, wick: { hp: 125, r: .32, reach: 1.15, dmg: 15, fv: 1.5, n: 'wick' }, lurcher: { hp: 56, r: .30, reach: 3.3, dmg: 10, fv: 2, n: 'lurcher', run: 4.2, hy: .62 },
  usher: { hp: 950, one: .62, r: .42, reach: 1.7, dmg: 28, fv: 5, n: 'the Usher', boss: 1, sc: 1.32 }, chandler: { hp: 1250, r: .52, reach: 2.1, dmg: 32, fv: 4, n: 'the Chandler', boss: 1, sc: 1.40 }, mother: { hp: 4600, one: .48, two: .78, r: 1.7, reach: 5.6, dmg: 26, fv: 6, n: 'Mother Tallow', boss: 1 }
};
let foeId = 1;
function newFoe(ty, room, x, z, o = {}) {
  const d = FOE[ty], D = DF(), f = Object.assign({ foe: 1, ty, id: foeId++, room, x, y: 0, z, yaw: rnd() * TAU, hp: d.hp * (d.boss ? D.boss * (.55 + .45 * G.party.length / 3) * (G.party.length < 2 ? d.one || 1 : G.party.length < 3 ? d.two || 1 : 1) : D.foe * rr(.8, 1.2)), st: 'idle', t: 0, ph: rnd() * 9, sp: 0, v: 0, pace: rr(.55, 1.0) * (D.more > 1 ? 1.12 : 1), rises: 0, think: rnd(), cool: 0, hurtT: 0, kx: 0, kz: 0, poise: 0, moan: rr(1, 8), alert: 0, crawl: 0, burn: 0 }, o);
  f.mhp = o.mhp || f.hp; if (ty === 'walker' && !f.look) f.look = 'w_' + pick(SCN[G.scn].crowd); f.rig = foeRig(f); G.foes.push(f); return f;
}
function foeRig(f) { return f.ty === 'lurcher' ? new HoundRig(.96 + (f.id * 37 % 7) * .013) : new Rig(FIRST_[f.ty] && !f.torn ? FIRST_[f.ty][1] : FOE[f.ty].sc || bodyScale(f.look || f.ty) * (.98 + (f.id * 37 % 7) * .007), bodyWide(FIRST_[f.ty] && !f.torn ? FIRST_[f.ty][0] : GIANT_[f.ty] || f.look || f.ty)); }
const drop = (room, x, z, k, n = 1, o) => { const it = Object.assign({ room, x, y: 0, z, k, n, ry: rnd() * TAU, id: 'i' + (foeId++), t: 0 }, o); const s = Stage.get(room); if (!it.y) it.y = Stage.ht(s, x, z); G.items.push(it); return it; };
/* named callbacks on game time: these survive a save */
const Late = {}, after = (t, f, ...a) => G.later.push({ f, a, t: G.t + t });

/* guns that are worked like another gun */
const LIKE_ = { pistol2: 'pistol', magnum: 'revolver', riot: 'coach', riot2: 'coach' }, PUMPS = new Set(['riot', 'riot2']), pumped = t => smooth(.26, .38, t) * (1 - smooth(.44, .58, t));
/* ---------- bag ---------- */
const WEAPON = { gun: 1, melee: 1, throw: 1 };
const Bag = {
  cur: a => a.eq === 'own' ? a.own : a.inv[a.eq], def(a) { const i = this.cur(a); return i ? ITEMS[i.k] : null; },
  free: a => a.inv.indexOf(null), find: (a, k) => a.inv.findIndex(i => i && i.k === k),
  room(a, k) { return this.free(a) >= 0 || (ITEMS[k].stack && this.find(a, k) >= 0); },
  add(a, k, n) { const D = ITEMS[k]; if (D.stack) { const s = this.find(a, k); if (s >= 0) { a.inv[s].n += n; return true; } } const f = this.free(a); if (f < 0) return false; a.inv[f] = { k, n }; return true; },
  take(a, i) { const it = a.inv[i]; a.inv[i] = null; if (a.eq === i) this.next(a); return it; },
  next(a) { const w = a.inv.findIndex(i => i && ITEMS[i.k].type === 'melee'); a.eq = WEAPON[ITEMS[a.own.k].type] ? 'own' : w >= 0 ? w : 'own'; },
  pick(a, it) { if (it.k === 'pouch' && G.items.includes(it)) { G.items.splice(G.items.indexOf(it), 1); G.got[it.id] = 1; a.sc.found++; for (const q of G.party) if (q.inv.length < POCKETMAX) q.inv.push(null, null); sfx('pick', a); tellAll('Side pouches. Two more pockets each.', 3.5); Script.on('pick', a, it); return true; } if (!G.items.includes(it) || !this.room(a, it.k)) return false; this.add(a, it.k, it.n); G.items.splice(G.items.indexOf(it), 1); G.got[it.id] = 1; a.sc.found++; sfx('pick', a); const w = ITEMS[it.k]; if (WEAPON[w.type] && w.type !== 'throw' && (!this.def(a) || !WEAPON[this.def(a).type])) a.eq = this.find(a, it.k); if (a.ctl !== 'ai') tell(a, `${w.n}${w.stack && it.n > 1 ? ' × ' + it.n : ''}: picked up`, 2.6); Script.on('pick', a, it); return true; },
  ammoFor(a, w) { const D = ITEMS[w.k]; return a.inv.reduce((s, i) => s + (i && i.k === D.ammo ? i.n : 0), 0); },
  reload(a) { const w = this.cur(a), D = w && ITEMS[w.k]; if (!D || D.type !== 'gun') return; if (D.reel) { w.n = D.mag; return; } for (let i = 0; i < a.inv.length && w.n < D.mag; i++) { const q = a.inv[i]; if (q && q.k === D.ammo) { const t = Math.min(D.mag - w.n, q.n); w.n += t; if (!G.endless) q.n -= t; if (q.n <= 0) a.inv[i] = null; } } },
  tape(a, spend) { if (a.own.k === 'splicer') { if (a.ownT > 0) return false; if (spend) a.ownT = 60; return true; } const i = this.find(a, 'tape'); if (i < 0) return false; if (spend) this.take(a, i); return true; },
  /* using something from the bag */
  use(a, i) {
    const it = i === 'own' ? a.own : a.inv[i]; if (!it || !alive(a)) return; const D = ITEMS[it.k];
    if (WEAPON[D.type]) { a.eq = a.eq === i && i !== 'own' ? 'own' : i; a.steady = 0; sfx('ui', a); return; }
    if (it.k === 'pills') { if (a.ownT > 0) return tell(a, `Another dose in ${Math.ceil(a.ownT)} seconds.`); if (!this.add(a, 'bandage', 1)) return tell(a, 'No room for it.'); a.ownT = 120; sfx('use', a); return tell(a, 'Bandage: made up'); }
    if (it.k === 'splicer' || it.k === 'tape') { const w = this.cur(a), W = w && ITEMS[w.k]; if (!W || !W.dur || w.n >= W.dur) return tell(a, 'Take the thing you want mended in your hand first.'); if (!this.tape(a, 1)) return tell(a, `Ready again in ${Math.ceil(a.ownT)} seconds.`); w.n = W.dur; sfx('use', a); return tell(a, `${W.n}: mended`); }
    if (it.k === 'planks') { const b = Script.boardable(a); if (!b) return tell(a, 'Stand by a door or a window that needs holding.'); if (a.st !== 'free') return; it.n--; if (it.n <= 0) this.take(a, i); return Act.work(a, 2.0 / (a.k.strong || 1), 'board', [b.id], { pose: 'turn', snd: 'hammer' }); }
    if (D.type === 'heal') { if (a.st !== 'free' && a.st !== 'down') return; if (D.hp && !D.fv && !D.hold && !D.tox && a.hp >= a.mhp && !a.bleed) return tell(a, 'You are not hurt.'); this.heal(a, a, it); this.take(a, i); return true; }
    if (D.type === 'ammo') { const w = [a.own, ...a.inv].find(q => q && ITEMS[q.k].ammo === it.k); if (!w) return tell(a, it.k === 'nails' ? 'Fits a nail gun. Or put them with a table leg.' : 'You have nothing that takes these.'); a.eq = w === a.own ? 'own' : a.inv.indexOf(w); return Act.reload(a); }
    if (D.type === 'lure') { if (a.st !== 'free') return; return Act.work(a, .9, 'lure', [it.k], { pose: 'low' }); }
    if (D.type === 'key' && Script.useKey(a, it.k)) return; tell(a, D.d, 4);
  },
  heal(by, a, it) { const D = ITEMS[it.k], m = by.k.med || 1; if (D.hp) a.hp = Math.min(a.mhp, a.hp + D.hp * m); if (D.blood) a.bleed = 0; if (D.tox) a.tox = 0; if (D.fv) a.fever = Math.max(0, a.fever - D.fv * m); if (D.hold) a.hold = Math.max(a.hold, D.hold * (by.k.med ? 1.3 : 1)); if (a.st === 'down' && D.hp) { Act.set(a, 'free'); a.ifr = 1.6; } sfx('use', a); a.show = 4; if (by !== a) { by.sc.helped++; this.warm(a, by, 12); } },
  warm(a, by, n) { if (a.ctl === 'ai' && by.ctl !== 'ai') a.trust = clamp(a.trust + n, 0, 100); },
  combine(a, i, j) {
    const A = i === 'own' ? a.own : a.inv[i], B = j === 'own' ? a.own : a.inv[j]; if (!A || !B || i === j) return false; if (A.k === B.k && ITEMS[A.k].stack) { B.n += A.n; a.inv[i] = null; return true; }
    const mend = (t, w, wi) => (t.k === 'tape' || t.k === 'splicer') && ITEMS[w.k].dur && w.n < ITEMS[w.k].dur && (() => { if (!this.tape(a, 1)) return tell(a, 'Not yet.'), true; w.n = ITEMS[w.k].dur; sfx('use', a); tell(a, `${ITEMS[w.k].n}: mended`); return true; })(); if (mend(A, B) || mend(B, A)) return true;
    const M = mixOf(A.k, B.k); if (!M) return false; if (M.tape && !this.tape(a)) { tell(a, 'Those need lashing together. You want tape.', 3); return true; } const lump = [[A, i], [B, j]]; if (M.use) { const q = lump.find(([o]) => ITEMS[o.k].stack); if (q[0].n < M.use) { tell(a, `Not enough. It takes ${M.use}.`); return true; } }
    if (M.tape) this.tape(a, 1); for (const [o, s] of lump) { if (M.keep === o.k || s === 'own') continue; if (M.use && ITEMS[o.k].stack) { o.n -= M.use; if (o.n > 0) continue; } this.take(a, s); } const gun_ = M.load && lump.find(([o]) => ITEMS[o.k].type === 'gun'), full = gun_ ? gun_[0].n : M.n || ITEMS[M.out].dur || 1; if (!this.add(a, M.out, full)) drop(a.room, a.x, a.z, M.out, full); else if (WEAPON[ITEMS[M.out].type]) a.eq = this.find(a, M.out); sfx('use', a); tell(a, `${ITEMS[M.out].n}: made`); Script.on('mix', a, M.out); return true;
  },
  give(a, i, b) { const it = a.inv[i]; if (!it || !b || !able(a) || !alive(b) || b.room !== a.room) return tell(a, 'They are not here.'); if (dist2(a, b) > REACH(a, b)) return tell(a, 'Too far to hand it over.'); if (Stage.apart(a, b)) return tell(a, 'There is a steel door between you.'); if (!this.room(b, it.k)) { const q = b.inv.findIndex(o => o && ITEMS[o.k].type !== 'key'); tell(a, `${b.c.short} has no room.`); if (b.ctl === 'ai') say(b, 'My hands are full.'); return q; } this.take(a, i); this.add(b, it.k, it.n); sfx('pick', b); a.sc.shared++; if (b.ctl === 'ai') { this.warm(b, a, ITEMS[it.k].type === 'heal' ? 12 : 7); Talk.say(b, 'thanks', 1); AI.sort(b); } else tell(b, `${ITEMS[it.k].n}: from ${a.c.short}`, 3); return true; },
  /* asking: a partner says no if it is their only weapon, if they need it, or if they do not like you much */
  ask(a, b, i) { const it = b.inv[i]; if (!it || !able(b) || b.room !== a.room) return tell(a, 'They are not here.'); if (b.ctl !== 'ai') { say(a, `Can I have the ${ITEMS[it.k].n.toLowerCase()}?`); return; } if (!this.room(a, it.k)) return tell(a, 'You have no room for it.'); const D = ITEMS[it.k], need = (WEAPON[D.type] && b.eq === i ? 30 : 0) + (D.type === 'heal' && b.hp < b.mhp * .5 ? 35 : 0) + (D.type === 'key' ? -60 : 0); if (b.trust + rr(-12, 12) < 25 + need) { b.trust = Math.max(0, b.trust - 2); return Talk.say(b, 'refuse', 1); } this.take(b, i); this.add(a, it.k, it.n); b.sc.shared++; sfx('pick', a); Talk.say(b, 'giving', 1); tell(a, `${D.n}: from ${b.c.short}`, 2.6); }
};
/* who in this room, starting with whoever is asking, is carrying the thing? */
const holder = (p, k) => [p, ...G.party].find(a => able(a) && a.room === p.room && Bag.find(a, k) >= 0);
const spend = (p, k) => { const a = holder(p, k); if (!a) return null; const i = Bag.find(a, k), it = a.inv[i]; if (k === 'card' && it.n > 1) it.n--; /* one at a time, off the pile */ else Bag.take(a, i); return a; };

/* ---------- particles and marks ---------- */
const FXN = ['spray', 'mist', 'flash', 'mark', 'bits', 'splash', 'quake', 'scraps', 'flick'];
const Fx = {
  p: [], marks: [], rags: [], shake: 0,
  go(k, ...a) { Net.ev('f', FXN.indexOf(k), ...a.map(v => typeof v === 'number' ? +v.toFixed(2) : v)); this[k](...a); },
  /* how much light falls on a place: for spray and splinters, too small to be lit properly */
  lum(x, y, z, c) {
    const sc = Game.lastSc, o = [0, 0, 0]; if (!sc || !sc.ambT) return c; for (let i = 0; i < 3; i++) o[i] = (sc.ambT[i] + sc.ambB[i]) * .6;
    for (const l of sc.lights) { const d = (l.x - x) ** 2 + (l.y - y) ** 2 + (l.z - z) ** 2, k = clamp(1 - (d / (l.r * l.r)) ** 2, 0, 1); if (k) for (let i = 0; i < 3; i++) o[i] += l.c[i] * k * k / (1 + d * .55) * .5; }
    for (const s of sc.spots) if (s && s.on) { const v = [x - s.p[0], y - s.p[1], z - s.p[2]], d = Math.hypot(...v) || 1, k = smooth(s.out, s.in, (v[0] * s.d[0] + v[1] * s.d[1] + v[2] * s.d[2]) / d) * Math.max(0, 1 - d / s.range) / (1 + d * d * .045); if (k > 0) for (let i = 0; i < 3; i++) o[i] += s.c[i] * k * .6; }
    return c.map((v, i) => v * clamp(o[i], .05, .85));
  },
  add(o) { if (this.p.length >= 900) return; const p = Object.assign({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, s: .05, gs: 0, c: [1, 1, 1], a: 1, k: 0, l: 1, t: 0, dr: 0, room: G.view, rot: rnd() * 6 }, o); if (p.g) { const h = (ROOMS[p.room] || 0).ht, y = (h ? h(p.x, p.z) : 0) + .02; p.fl = p.y < y ? p.y - .01 : y; } this.p.push(p); return p; },
  /* a drop is never alone: smaller ones fly with it */
  kin(o, n) { if (o) for (let i = 1; i <= n; i++) { const a = o.rot * 5 + i * 2.4, k = .55 + .5 * (o.rot * 3.7 * i % 1); if (this.p.length < 900) this.p.push(Object.assign({}, o, { vx: o.vx * k + Math.sin(a) * .7, vy: o.vy * k + Math.cos(a * 1.7) * .5, vz: o.vz * k + Math.cos(a) * .7, s: o.s * (.35 + .3 * (o.rot * 1.9 * i % 1)), l: o.l * (.6 + .4 * k) })); } },
  spray(room, x, y, z, dx, dz, n, big) { if (room !== G.view) return; const W = this.lum(x, y, z, [.36, .28, .15]), B = this.lum(x, y, z, [.20, .015, .011]); for (let i = 0; i < n; i++) { const s = rr(.6, 3.4), w = rnd() < .4; this.kin(this.add({ x, y, z, vx: dx * s + rr(-1, 1), vy: rr(.2, 2.6), vz: dz * s + rr(-1, 1), g: 9, s: rr(.003, w ? .0095 : .008), c: w ? W : B, a: .97, k: 6, l: rr(.35, .8), room }), 3); } this.mist(room, x, y, z, [.095, .011, .008], big ? 6 : 3, .15); },
  mist(room, x, y, z, c, n, s = .16) { if (room !== G.view) return; c = this.lum(x, y, z, c); for (let i = 0; i < n; i++) this.add({ x: x + rr(-.15, .15), y: y + rr(-.15, .15), z: z + rr(-.15, .15), vx: rr(-.3, .3), vy: rr(.05, .5), vz: rr(-.3, .3), s: s * rr(.7, 1.3), gs: .35, c, a: .4, k: 2, l: rr(.5, 1.2), room, dr: 1.5 }); },
  bits(room, x, y, z, c, n) { if (room !== G.view) return; const hot = c[0] > 1; if (!hot) c = this.lum(x, y, z, c.map(v => v * .55)); /* brighter than that: sparks */ for (let i = 0; i < n; i++) this.add({ x: x + rr(-.3, .3), y: y + rr(-.4, .4), z: z + rr(-.3, .3), vx: rr(-2, 2), vy: rr(.5, 3.5), vz: rr(-2, 2), g: 9, s: rr(.007, .028) * (hot ? .22 : 1), c, a: 1, k: hot ? 1 : 7, l: rr(.5, 1), room }); },
  flash(room, x, y, z, s = 1) { if (room !== G.view) return; this.add({ x, y, z, s: .16 * s, gs: 1, c: [6, 4, 2], a: 1, k: 3, l: .07, room }); this.mist(room, x, y, z, [.35, .33, .3], 3, .07); G.flashT = .07; G.flashP = [x, y, z]; },
  splash(room, x, y, z, c, n) { if (room !== G.view) return; c = this.lum(x, y, z, c); for (let i = 0; i < n; i++) { const a = rnd() * TAU, s = rr(.5, 2.4); this.kin(this.add({ x, y, z, vx: Math.cos(a) * s, vy: rr(.5, 2.8), vz: Math.sin(a) * s, g: 8, s: rr(.004, .013), c, a: .9, k: 6, l: rr(.4, .9), room }), 2); } },
  mark(room, x, z, r, w = 0) { this.marks.push({ x, z, r, room, w, c: rnd(), t: 0 }); if (this.marks.length > 70) this.marks.shift(); },
  /* a coat, all over the room. The pieces stay where they land. k: whose */
  scraps(room, x, y, z, k) { const R = Math.random, h = ROOMS[room].ht; for (let i = 0; i < 22; i++) { const a = R() * TAU, v = 1.1 + R() * 3.4; this.rags.push({ room, k, n: i % 5, x: x + Math.cos(a) * .3, y: y + .7 + R() * 1.4, z: z + Math.sin(a) * .3, vx: Math.cos(a) * v, vy: .6 + R() * 3, vz: Math.sin(a) * v, a: R() * TAU, b: R() * TAU, c: R() * TAU, w: (R() - .5) * 13, u: (R() - .5) * 11, s: .6 + R() * .8, h: h ? 1 : 0, l: 0 }); } while (this.rags.length > 66) this.rags.shift(); this.bits(room, x, y + 1.3, z, k ? [.34, .32, .22] : [.5, .34, .12], 14); },
  rag(g, dt) { if (g.l > 1) return; if (!g.l) { g.vy -= 7.5 * dt; const f = Math.exp(-1.5 * dt), S = Stage.get(g.room), W = S.W / 2 - .12, D = S.D / 2 - .12; g.vx *= f; g.vz *= f; g.vy = Math.max(-2.6, g.vy); g.x = clamp(g.x + g.vx * dt, -W, W); g.z = clamp(g.z + g.vz * dt, -D, D); g.y += g.vy * dt; g.a += g.w * dt; g.b += g.u * dt; const fl = (g.h ? Stage.ht(S, g.x, g.z) : 0) + .012 + g.n * .002; if (g.y < fl) { g.y = fl; g.l = .01; g.a = angDiff(0, g.a); g.b = angDiff(0, g.b); g.a1 = Math.abs(g.a) > PI / 2 ? Math.sign(g.a) * PI : 0; } } else { g.l = Math.min(1.01, g.l + dt * 3); g.a = damp(g.a, g.a1, 9, dt); g.b = damp(g.b, 0, 9, dt); } },
  quake(room, s) { if (room === G.view) this.shake = Math.max(this.shake, s); },
  step(dt) { for (let i = this.p.length - 1; i >= 0; i--) { const p = this.p[i]; p.t += dt; if (p.t > p.l) { this.p.splice(i, 1); continue; } p.vy -= p.g * dt; const f = Math.exp(-p.dr * dt); p.vx *= f; p.vz *= f; p.vy *= f; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.s += p.gs * dt; if (p.g && p.y < p.fl) { if (p.fl < 0 && p.k === 6) { this.p.splice(i, 1); continue; } p.y = p.fl; p.vx *= .3; p.vz *= .3; p.vy = 0; } } for (const m of this.marks) m.t += dt; this.shake *= Math.exp(-7 * dt); },
  /* what has been spilt lies on the floor as part of it: lit by the room, wet and then drying, and following the floor where it slopes */
  PN: 96,
  pools(room, S_) {
    const N = this.PN, D = this.pd || (this.pd = new Float32Array(N * 9 * VS)), h = S_.R.ht, E = 1.28; let n = 0;
    const lay = (x, z, r, c, ro, kn, a, sd) => {
      if (n >= N || r < .015 || a < .02) return; const y = h ? h(x, z) : 0, up = [0, 1, 0]; if (h) { const gx = (h(x + .1, z) - h(x - .1, z)) / .2, gz = (h(x, z + .1) - h(x, z - .1)) / .2; if (Math.abs(gx) + Math.abs(gz) < .35) { const l = Math.hypot(gx, 1, gz); up[0] = -gx / l; up[1] = 1 / l; up[2] = -gz / l; } }
      for (let i = 0; i < 9; i++) { const u = (i % 3 - 1) * E, v = ((i / 3 | 0) - 1) * E, X = x + u * r, Z = z + v * r; let Y = h && i !== 4 ? h(X, Z) : y; if (Math.abs(Y - y) > .3 * r * E * 1.5 + .01) Y = y; D.set([X, Y + .012 + n * .00004, Z, ...up, ...c, sd, P.spill, ro, kn, a, 0, 0, 1, u, v], (n * 9 + i) * VS); } n++;
    };
    for (const z of G.zones) if (z.room === room) { if (z.k === 'fire') lay(z.x, z.z, z.r * 1.1, [.012, .010, .008], .95, 2, .9, z.id * .137 % 1); else lay(z.x, z.z, z.r * 1.15 * smooth(0, .4, z.t), [.46, .35, .17], .34, 1, .95 * Math.min(1, (z.l - z.t) * .4), z.id * .137 % 1); }
    for (const m of this.marks) if (m.room === room) { const o = smooth(15, 150, m.t); lay(m.x, m.z, m.r * smooth(0, .8, m.t), m.w ? [.42, .33, .17] : [.086 - .034 * o, .0075 - .001 * o, .0058], m.w ? .36 : .13 + .27 * o, m.w ? 1 : 0, .96, m.c); }
    if (!n) return null; const gl = R3.gl; if (!this.pm) { const I = []; for (let q = 0; q < N; q++) for (let i = 0; i < 4; i++) { const a = q * 9 + (i >> 1) * 3 + (i & 1); I.push(a, a + 3, a + 4, a, a + 4, a + 1); } for (let i = n * 9; i < N * 9; i++) D[i * VS + 10] = P.spill; this.pm = R3.mesh({ n: N * 9, v: D, i: I }); }
    R3.refill(this.pm, D, n * 9, n * 24); return this.pm;
  },
  pack(room, extra) {
    const d = R3.pdata, S_ = Stage.get(room); let n = 0; const put = (x, y, z, s, c, a, vx, vy, vz, k) => { if (n >= 2990) return; const o = n++ * 12; d[o] = x; d[o + 1] = y; d[o + 2] = z; d[o + 3] = s; d[o + 4] = c[0]; d[o + 5] = c[1]; d[o + 6] = c[2]; d[o + 7] = a; d[o + 8] = vx; d[o + 9] = vy; d[o + 10] = vz; d[o + 11] = k; };
    for (const p of this.p) if (p.room === room) { const f = 1 - p.t / p.l; if (p.k === 1) put(p.x, p.y, p.z, p.s, p.c, p.a * f, p.vx * .03, p.vy * .03, p.vz * .03, 1); else if (p.k === 6) put(p.x, p.y, p.z, p.s, p.c, p.a * Math.min(1, f * 4), p.vx * .014, p.vy * .014, p.vz * .014, 6); else put(p.x, p.y, p.z, p.s, p.c, p.a * Math.min(1, f * 2), p.k === 7 ? p.rot + p.t * (6 + p.rot * 3) * (p.y > p.fl + .001 ? 1 : 0) : p.rot, p.rot * 7.3 % 1, 0, p.k); }
    if (extra) extra(put); return n;
  }
};

/* ---------- things people do ---------- */
const DONE = {}; /* finished pieces of work, by name */
const Act = {
  set(a, st, o) { a.st = st; a.t = 0; a.did = 0; if (o) Object.assign(a, o); },
  work(a, dur, done, args = [], o) { this.set(a, 'work', Object.assign({ dur, done, args, pose: 'use', snd: null }, o)); },
  reload(a) { const w = Bag.cur(a), D = w && ITEMS[w.k]; if (a.st !== 'free' || !D || D.type !== 'gun' || D.ammo === 'none' && !D.reel || w.n >= D.mag) return; if (!D.reel && !Bag.ammoFor(a, w)) return tell(a, `No ${ITEMS[D.ammo].n.toLowerCase()} left.`); this.set(a, 'reload', { dur: D.reel ? 1.75 : PUMPS.has(w.k) ? 1.15 + .17 * Math.min(D.mag - w.n, 5) : D.mag <= 2 ? 1.1 : 1.35 }); sfx('reload', a); },
  fire(a, tg) {
    const w = Bag.cur(a), D = w && ITEMS[w.k]; if (!D || a.cool > 0 || a.st !== 'free') return; if (D.type === 'throw') return this.toss(a, tg); if (D.type !== 'gun') return this.strike(a);
    if (w.n <= 0) { a.cool = .3; if (D.reel) return this.reload(a); sfx('dry', a); if (D.ammo === 'none') { if (w.k !== 'extinguisher') { tell(a, `${D.n}: empty`); Bag.take(a, a.eq); } else this.strike(a, 1); } else if (Bag.ammoFor(a, w)) this.reload(a); return; }
    if (!G.endless || D.ammo !== 'none') w.n--; a.cool = D.rate; if (!D.foam && !D.steam && !D.flame) a.sc.shots = (a.sc.shots || 0) + 1; /* somebody looking along the barrel shoots where they look, once they have come round to it. Everybody else shoots at whoever they have picked out */
    const I = a.I || {}, by = I.vy !== undefined, hv = by && Math.abs(angDiff(a.yaw, I.vy)) < .6 ? I.vy : a.yaw, vp = by ? I.vp || 0 : 0, f = [Math.sin(hv), Math.cos(hv)], [mx, my, mz] = a.mz && a.room === G.view && hyp(a.mz[0] - a.x, a.mz[2] - a.z) < 1.5 ? a.mz : [a.x + f[0] * .75 - f[1] * .1, a.y + 1.36, a.z + f[1] * .75 + f[0] * .1];
    if (D.foam || D.steam || D.flame) { a.recoil = .2; if (G.t - (a.jetT || 0) > .28) { sfx(D.flame ? 'flame' : 'spray', a, .8); a.jetT = G.t; } Net.ev('j', a.room, +mx.toFixed(2), +my.toFixed(2), +mz.toFixed(2), +f[0].toFixed(2), +f[1].toFixed(2), D.foam ? 0 : D.steam ? 1 : 2, R2(vp)); this.jet(a.room, mx, my, mz, f[0], f[1], D.foam ? 0 : D.steam ? 1 : 2, vp);
      for (const o of G.foes) if (o.room === a.room && o.st !== 'dead' && dist2(a, o) - FOE[o.ty].r < D.range && Math.abs(angDiff(hv, Math.atan2(o.x - a.x, o.z - a.z))) < .42) hurtFoe(o, D.dmg, a, { jet: D.foam ? 'foam' : D.steam ? 'steam' : 'flame', gun: 1 }); for (const z of G.zones) if (z.k === 'fire' && D.foam && z.room === a.room && hyp(z.x - a.x - f[0] * 1.8, z.z - a.z - f[1] * 1.8) < 1.8) z.t = Math.max(z.t, z.l - .3); return Script.on('jet', a, D); }
    Stride.shot(a); a.recoil = 1; if (PUMPS.has(w.k)) after(.30, 'sfxAt', 'latch', a.i, .7); sfx(D.reel ? 'nail' : D.heavy ? 'coach' : w.k === 'nailgun' ? 'nail' : 'shot', a, a.ctl === 'ai' ? .7 : 1); if (D.reel) sfx('chain', a, .6); if (w.k !== 'nailgun' && !D.reel) Fx.go('flash', a.room, mx, my, mz); Fx.go('quake', a.room, D.heavy ? .9 : .22); noiseAt(a, w.k === 'nailgun' || D.reel ? 5 : 11);
    const S_ = Stage.get(a.room), s = a.steady, d = tg ? dist2(a, tg) : 0; let at = null;
    if (tg && tg.st !== 'dead' && Math.abs(angDiff(hv, Math.atan2(tg.x - a.x, tg.z - a.z))) < .5 + Math.atan(FOE[tg.ty].r / Math.max(.4, d)) * (by ? 1 : 0)) {
      const sure = a.sure || a.crit > 0, hitC = sure ? 1 : clamp(1.12 - d * .055 * (1.15 - s), .25, 1);
      if (rnd() < hitC && d < D.range + 3 && Stage.sight(S_, a.x, a.z, tg.x, tg.z)) {
        /* the head is a small thing to hit with an unsteady hand, and worth the wait */
        let k = by ? I.pt || 0 : tg.torn && s > .7 && rnd() < .5 ? 3 : undefined, crit = sure || (s > .94 && !D.heavy), m = crit ? 1.9 : k ? 1.7 : 1; if (by) { if (k === 1 && !sure && !D.heavy && rnd() > clamp(.42 + .72 * s - d * .015, .2, 1)) k = 0; crit = sure || k === 1 && s > .8 && !D.heavy; m = crit ? 1.9 : k === 1 ? 1.35 : k === 3 ? 1.7 : (s > .94 && !D.heavy ? 1.25 : 1) * (k === 2 ? .8 : 1); }
        at = Hit.at(tg, k || (crit ? 1 : 0)); a.sc.hits = (a.sc.hits || 0) + 1; hurtFoe(tg, D.dmg * (.72 + .5 * s) * m * (D.heavy && !D.reel ? clamp(1.5 - d * .13, .45, 1.2) : 1), a, { crit, heavy: D.heavy, gun: 1, part: k, at, legs: k === 2 && rnd() < (D.heavy ? .8 : .34) });
      }
      if (D.heavy && !D.reel) for (const o of G.foes) if (o !== tg && o.room === a.room && dist2(a, o) < 3 && Math.abs(angDiff(hv, Math.atan2(o.x - a.x, o.z - a.z))) < .45) hurtFoe(o, D.dmg * .55, a, { heavy: 1, gun: 1 });
    }
    /* what did not hit anybody hits something */
    if (!at) { const u = by ? (1 - s) * .03 : .05, h = hv + rr(-u, u), v = (by ? vp : tg ? Math.atan2((Hit.at(tg, 0)[1] - my), Math.max(.5, d)) : -.01) + rr(-u, u), c = Math.cos(v), q = [Math.sin(h) * c, Math.sin(v), Math.cos(h) * c], L = Stage.ray(S_, mx, my, mz, q[0], q[1], q[2], 20); at = [mx + q[0] * L, my + q[1] * L, mz + q[2] * L]; if (L < 19.5) { const e = at.map((v, i) => v - q[i] * .03); Fx.go('bits', a.room, e[0], e[1], e[2], [.34, .30, .25], w.k === 'nailgun' ? 2 : 5); Fx.go('mist', a.room, e[0], e[1], e[2], [.30, .28, .25], 2, .05); } }
    if (D.reel) a.n_ln = { p: at.slice(), t: G.t }; else if (here(a)) { const q = at; Fx.add({ x: (mx + q[0]) / 2, y: (my + q[1]) / 2, z: (mz + q[2]) / 2, vx: (q[0] - mx) * 16, vy: (q[1] - my) * 16, vz: (q[2] - mz) * 16, s: .012, c: [3, 2.4, 1.6], k: 1, l: .05, room: a.room }); }
    if (tg || !by) a.sure = 0; a.crit = 0; a.steady = D.heavy ? 0 : .25;
  },
  jet(room, x, y, z, dx, dz, k, up = 0) { if (room !== G.view) return; for (let i = 0; i < 4; i++) { const s = rr(4, 6.5); Fx.add({ x, y, z, vx: dx * s + rr(-.7, .7), vy: rr(-.8, .7) + Math.sin(up) * s, vz: dz * s + rr(-.7, .7), s: .06, gs: rr(.5, .9), c: k === 2 ? [3.2, 1.1, .25] : k ? [.62, .62, .58] : [.7, .72, .7], a: k === 2 ? .7 : .34, k: k === 2 ? 0 : 2, l: rr(.35, .65), dr: 2.6, room }); } if (k === 2) { G.flashT = .06; G.flashP = [x + dx * 1.4, y, z + dz * 1.4]; } },
  toss(a, tg) { const w = Bag.cur(a); if (!w || a.st !== 'free') return; this.set(a, 'toss', { dur: .62, tg: null, aimAt: tg ? [tg.x, tg.z, tg.ty === 'mother' ? 1.6 : FOE[tg.ty].hy || 1] : this.spot(a) }); },
  /* where somebody is looking, if a thing thrown from here could come down there */
  spot(a) { const I = a.I || {}, v = I.vy === undefined ? a.yaw : I.vy, u = I.vy === undefined ? -.25 : I.vp || 0, c = Math.cos(u), q = [Math.sin(v) * c, Math.sin(u), Math.cos(v) * c], L = clamp(Stage.ray(Stage.get(a.room), a.x, a.y + 1.5, a.z, ...q, 11 / Math.max(.3, c)) - .15, .8, 11 / Math.max(.3, c)); return [a.x + q[0] * L, a.z + q[2] * L, Math.max(.1, a.y + 1.5 + q[1] * L)]; },
  /* turn to it, as quickly as the thing in hand allows */
  face(a, x, z) { a.tyw = Math.atan2(x - a.x, z - a.z); },
  strike(a, bash) {
    if (a.st !== 'free' || a.cool > 0) return; const D = Bag.def(a); const V = a.I && a.I.vy; if (D && D.type === 'throw') return this.toss(a, V === undefined ? nearestFoe(a, 9, f => f.st !== 'down') : a.I.tf ? G.foes.find(f => f.id === a.I.tf && f.room === a.room && f.st !== 'dead') || null : null); const dn = meant(a, 1.35, f => f.st === 'down' || f.crawl), up = meant(a, 2.6, f => f.st !== 'down' && !f.crawl); if (V !== undefined) a.tyw = V;
    if (dn && (!up || dist2(a, up) > 1.6)) { this.face(a, dn.x, dn.z); return this.set(a, 'stomp', { dur: .7, tg: dn }); }
    if (up) this.face(a, up.x, up.z); if (D && (D.type === 'melee' || bash)) { this.set(a, 'swing', { dur: D.type === 'melee' ? D.rate : .8, side: !a.side, bash: bash ? 1 : 0 }); sfx('swing', a); } else this.shove(a);
  },
  shove(a) { if (a.st !== 'free') return; const up = meant(a, 1.8, f => f.st !== 'down'); if (up) this.face(a, up.x, up.z); else if (a.I && a.I.vy !== undefined) a.tyw = a.I.vy; this.set(a, 'shove', { dur: .55 }); sfx('swing', a, .6); },
  help(a, b) { this.set(a, 'help', { dur: 2.4 / Math.max(a.k.strong || 1, a.k.med || 1), tg: b }); this.face(a, b.x, b.z); },
  /* each survivor's own move */
  special(a) {
    if (a.st !== 'free' || a.spT > 0) { if (a.spT > 1.5 && a.ctl !== 'ai') tell(a, `${a.k.spn}: ${Math.ceil(a.spT)} s`, 1); return false; } const yw = a.I && a.I.vy !== undefined ? a.I.vy : a.yaw, f = [Math.sin(yw), Math.cos(yw)], go = (st, o) => { this.set(a, st, o); a.spT = a.k.spc; return true; };
    switch (a.id) {
      case 'mateo': a.tyw = yw; return go('charge', { dur: .7, hitl: [] });
      case 'theo': { const b = G.party.filter(b => b !== a && alive(b) && b.room === a.room && !Stage.apart(a, b) && dist2(a, b) < 1.9).sort((p, q) => p.hp / p.mhp - q.hp / q.mhp)[0]; const t = b && (b.st === 'down' || b.hp < b.mhp * .8 || b.bleed) ? b : a; go('help', { dur: .7, tend: 1, tg: t }); if (t !== a) this.face(a, t.x, t.z); return true; }
      case 'kira': a.crit = 1.6; a.ifr = Math.max(a.ifr, .45); return go('slip', { dur: .42, dir: [-f[0] * 4.6, -f[1] * 4.6] });
      case 'valerie': a.ifr = Math.max(a.ifr, .95); a.unseen = 2.2; for (const o of G.foes) if (o.tg === a) { o.tg = null; o.think = 1.2; } return go('duck', { dur: .9 });
      case 'elena': { const l = hyp(a.I.mx, a.I.mz), d = l > .2 ? [a.I.mx / l, a.I.mz / l] : [-f[0], -f[1]]; a.ifr = Math.max(a.ifr, .5); return go('roll', { dur: .5, dir: [d[0] * 5.2, d[1] * 5.2] }); }
      case 'marcus': { const D = Bag.def(a); if (!D || D.type !== 'gun') { tell(a, 'He wants a gun in his hand for that.'); return false; } a.sure = 1; a.steady = 1; a.spT = a.k.spc; tell(a, 'Steady. Fire when ready.', 1.4); return true; }
    }
  }
};
/* standing with its head down until somebody it knows has gone by */
const bowed = f => f.ty === 'walker' && f.lean > .4;
const nearestFoe = (a, r, ok) => { let b = null, bd = r; for (const f of G.foes) { if (f.room !== a.room || f.st === 'dead' || (ok && !ok(f)) || Stage.apart(a, f)) continue; const d = dist2(a, f) - FOE[f.ty].r * .5; if (d < bd) { bd = d; b = f; } } return b; };
/* the one somebody means by it: near, and in front of where they are looking. At arm's length it need not be quite in front */
const meant = (a, r, ok) => { const v = a.I && a.I.vy; if (v === undefined) return nearestFoe(a, r, ok); let b = null, bs = 1e9; for (const f of G.foes) { if (f.room !== a.room || f.st === 'dead' || (ok && !ok(f)) || Stage.apart(a, f)) continue; const d = dist2(a, f) - FOE[f.ty].r * .5, q = Math.abs(angDiff(v, Math.atan2(f.x - a.x, f.z - a.z))); if (d > r || q > (d < .9 ? 2.3 : 1.25)) continue; const s = d + q * 1.1; if (s < bs) { bs = s; b = f; } } return b; };
/* how fast they come round to it, in radians a second */
const TURNS = { swing: 17, shove: 20, stomp: 16, charge: 20, sweep: 18, flash: 20, toss: 14, help: 12, work: 9 };
const noiseAt = (a, r) => { Pack.noise(a.room, a.x, a.z, r, a.person ? a : null); Hunt.noise(a, r); for (const f of G.foes) if (f.room === a.room && f.ty !== 'lurcher' && (f.st === 'idle' || f.st === 'slump') && dist2(a, f) < r) f.alert = Math.max(f.alert, .4 + rnd() * .8); };
const threat = (a, r = 7) => G.foes.some(f => f.room === a.room && !['dead', 'down', 'idle', 'slump'].includes(f.st) && dist2(a, f) < r);
/* the thing a gun or a throw will go for */
function aimAt(p) {
  let t = p.aimT; const S_ = Stage.get(p.room), ok = f => f.room === p.room && f.st !== 'dead' && f.st !== 'down' && !f.tied && dist2(p, f) < 13 && Stage.sight(S_, p.x, p.z, f.x, f.z); if (t && ok(t) && !p.nextT) return t; const old = p.nextT ? t : null; p.nextT = 0; t = null; let bs = 1e9; for (const f of G.foes) { if (f === old || !ok(f)) continue; const q = dist2(p, f) + Math.abs(angDiff(p.yaw, Math.atan2(f.x - p.x, f.z - p.z))) * 2.2; if (q < bs) { bs = q; t = f; } } t = t || (old && ok(old) ? old : null); if (t !== p.aimT) p.steady = Math.min(p.steady, .2); return p.aimT = t;
}

/* ---------- hurting them ---------- */
function hurtFoe(f, dmg, by, o = {}) {
  if (f.st === 'dead' || f.gone || Stage.apart(by, f)) return; let d = [f.x - by.x, f.z - by.z]; const l = hyp(...d) || 1; d = [d[0] / l, d[1] / l]; const D = FOE[f.ty], low = f.st === 'down' || f.crawl, P_ = o.at, y = P_ ? P_[1] : f.y + (D.hy || (low ? .2 : D.boss ? 1.7 : o.crit ? 1.6 : 1.3)); if (f.ty === 'lurcher') { Pack.hear(f, by.x, by.z, by.person ? by : null); if (!o.jet && f.hp > 0) sfx('yelp', f, f.hp > dmg ? .8 : 1.2); }
  if(!o.fire&&!o.jet)Stride.impact(f,d,y,o);
  if (o.jet === 'foam') { if (f.burn || f.ty === 'wick') { f.burn = 0; if (f.ty === 'wick' && f.lit !== 0) { f.wet = (f.wet || 0) + 1; if (f.wet > 9) { f.lit = 0; f.pace *= .6; sfx('spray', f); Script.on('douse', by, f); } } } if (!D.boss) { f.kx = d[0] * 2.2; f.kz = d[1] * 2.2; if (f.grab) release(f); if (f.st !== 'stagger' && f.st !== 'down') { f.st = 'stagger'; f.t = 0; f.dur = .5; } } return; }
  if (o.jet === 'steam' && D.boss && f.ty !== 'porter') { f.soft = Math.min(12, (f.soft || 0) + .5); }
  if (o.jet === 'flame' || o.fire) { if (f.ty !== 'wick') f.burn = Math.max(f.burn, 5); if (f.ty === 'chandler') f.soft = Math.min(12, (f.soft || 0) + .4); }
  if (!o.jet || rnd() < .15) { Fx.go('spray', f.room, (P_ ? P_[0] : f.x) - d[0] * (P_ ? .10 : .15), y, (P_ ? P_[2] : f.z) - d[1] * (P_ ? .10 : .15), d[0], d[1], o.heavy ? 16 : 9, o.crit || o.heavy ? 1 : 0); sfx(o.crit || (o.heavy && !o.gun) ? 'crack' : 'hit', f, o.jet ? .3 : 1); } f.hurtT = .12;
  if (!o.jet) { if (here(f) && by === G.me && !Net.on) G.stop = Math.max(G.stop, o.heavy ? .07 : o.crit ? .09 : .035); Fx.go('quake', f.room, o.heavy ? .5 : .2); }
  if (D.boss) return Boss.hit(f, dmg, by, o);
  if (f.ty === 'wick' && f.lit !== 0 && !o.gun && !o.jet && by.person && !o.thrown && rnd() < .3) hurtPerson(by, 3, 0, null, { quiet: 1, burn: 1 });
  if (f.tied) { f.jolt = 1; f.hp -= o.lime || o.fire ? 999 : dmg; if (f.hp <= 0) killFoe(f, by, true); return; }
  if (f.st === 'down') { f.fin = (f.fin || 0) + dmg; if (f.fin > 34 || o.heavy || o.fire || o.jet || o.lime) killFoe(f, by, true); return; }
  if (o.lime) { f.lime = 1; return killFoe(f, by, true); } f.hp -= dmg; const k = o.heavy ? 3.4 : o.shove ? 2.6 * (by.k ? by.k.strong || 1 : 1) : o.jet ? .3 : 1.1; f.kx = d[0] * k; f.kz = d[1] * k; if (f.grab && (!o.jet || rnd() < .2)) release(f);
  if (o.legs && f.ty === 'walker' && !f.crawl) { f.crawl = 1; f.pace *= .72; f.st = 'stagger'; f.t = 0; f.dur = 1.4; sfx('fall', f); }
  if (f.hp <= 0) return killFoe(f, by, o.crit || o.heavy || o.fire || o.jet === 'flame' || f.crawl);
  if (!o.jet && (f.st !== 'stagger' || o.heavy)) { const big = o.heavy || o.shove || o.crit || o.stun || f.st === 'wind' || rnd() < .45; if (big) { f.st = 'stagger'; f.t = 0; f.dur = o.stun ? 1.8 : o.heavy ? 1.1 : o.shove ? .95 : .5; } else if (f.st === 'idle' || f.st === 'slump') f.alert = .1; }
}
function killFoe(f, by, clean) {
  if (f.pc !== undefined) { G.party[f.pc].fi = 0; f.pc = undefined; }
  if (f.grab) release(f); const D = DF(), again = !clean && f.ty === 'walker' && f.rises < 2 && rnd() < D.rise * (f.rises ? .5 : 1); f.t = 0; f.kx *= .5; f.kz *= .5; f.fall = rnd() < .5 ? 1 : -1;
  if (again) { f.st = 'down'; f.dur = rr(9, 20); f.fin = 0; } else { f.st = 'dead'; if (by && by.sc) by.sc.kills++; G.kills++; if (clean) sfx('crack', f, .8); if (f.ty === 'wick' && f.lit !== 0) zone('fire', f.room, f.x, f.z, .8, 7); Script.on('kill', by, f); }
  if (f.tied) return void sfx('creak', f, .8); sfx('fall', f); after(.5, 'mark', f.room, f.x, f.z, rr(.35, .65));
}
Late.mark = (room, x, z, r, w) => Fx.go('mark', room, x, z, r, w || 0);
const release = f => { const a = f.grab; f.grab = null; if (a && a.st === 'held') { Act.set(a, 'free'); a.ifr = 1.2; a.by = null; a.grT = G.t + [9, 6, 4.5, 3.5][DF().more]; } };
/* burning floors, wax pools */
const zone = (k, room, x, z, r, l) => { G.zones.push({ k, room, x, z, r, l, t: 0, id: foeId++ }); if (G.zones.length > 24) G.zones.shift(); };
function stepZones(dt) {
  for (let i = G.zones.length - 1; i >= 0; i--) { const z = G.zones[i]; z.t += dt; if (z.t > z.l) { G.zones.splice(i, 1); continue; } if (z.k !== 'fire') continue; z.tk = (z.tk || 0) - dt; if (z.tk > 0) continue; z.tk = .4; for (const f of G.foes) if (f.room === z.room && f.st !== 'dead' && hyp(f.x - z.x, f.z - z.z) < z.r + FOE[f.ty].r * .6) hurtFoe(f, 9, z.by || z, { jet: 'flame', gun: 1 }); for (const a of G.party) if (a.room === z.room && alive(a) && hyp(a.x - z.x, a.z - z.z) < z.r) hurtPerson(a, 4, 0, null, { quiet: 1, burn: 1 }); }
}
/* thrown things in the air */
function stepShots(dt) {
  for (let i = G.shots.length - 1; i >= 0; i--) { const s = G.shots[i], S_ = Stage.get(s.room); s.t += dt; s.vy -= 9.5 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; const D = ITEMS[s.k], by = G.party[s.by], hit = s.t > .08 && G.foes.find(f => f.room === s.room && f.st !== 'dead' && f !== s.last && hyp(f.x - s.x, f.z - s.z) < FOE[f.ty].r + .25 && s.y < (f.st === 'down' || f.crawl ? .7 : f.ty === 'mother' ? 3 : 2)), fl = Stage.ht(S_, s.x, s.z); const wall = Stage.blocked(S_, s.x, s.z, .02) && s.y < 1.2 || !!by && Stage.apart(s, by); if (!hit && s.y > fl + .03 && !wall && s.t < 4) continue; G.shots.splice(i, 1);
    if (hit) hurtFoe(hit, D.dmg, by, { heavy: 1, thrown: 1, stun: D.stun, lime: D.lime && !FOE[hit.ty].boss, fire: D.fire }); const p = { room: s.room, x: s.x, z: s.z };
    if (D.fire) { sfx('glass', p, .8); sfx('flame', p, 1.4); Fx.go('quake', s.room, .5); zone('fire', s.room, s.x, s.z, D.fire > 1 ? 1.7 : 1.15, D.fire > 1 ? 11 : 7); for (const f of G.foes) if (f.room === s.room && f !== hit && f.st !== 'dead' && hyp(f.x - s.x, f.z - s.z) < (D.fire > 1 ? 2.4 : 1.6)) hurtFoe(f, D.dmg * .6, by, { fire: 1, thrown: 1 }); } else if (D.lime) { sfx('glass', p); Fx.go('mist', s.room, s.x, .5, s.z, [.6, .6, .56], 16, .4); for (const f of G.foes) if (f.room === s.room && f !== hit && f.st !== 'dead' && hyp(f.x - s.x, f.z - s.z) < 1.5) hurtFoe(f, D.dmg, by, { lime: !FOE[f.ty].boss, thrown: 1 }); if (hit && FOE[hit.ty].boss) { hit.soft = 0; hurtFoe(hit, 90, by, { heavy: 1, thrown: 1 }); } }
    else if (D.noise) { sfx('glass', p); for (const f of G.foes) if (f.room === s.room && !['dead', 'down', 'grab'].includes(f.st) && !FOE[f.ty].boss) { f.lure = [s.x, s.z, 7]; f.tg = null; f.think = 4.5; if (f.st === 'idle' || f.st === 'slump') f.alert = .2; } } else { sfx('clank', p); Pack.noise(s.room, s.x, s.z, 8); if (!hit || rnd() < .5) drop(s.room, s.x - s.vx * .03, s.z - s.vz * .03, s.k, 1); }
    Script.on('land', by, s); }
}

/* ---------- hurting us ---------- */
/* fewer hands, lighter blows */
/* how many more of them there are: by difficulty, and by how many of you there are to meet them */
/* what the chosen difficulty comes to tonight. Hard and Grim are written for three; two people get seven tenths of what they add, and one gets half */
/* two people who have not found each other yet are one person each */
const sides_ = () => { const S = SCN[G.scn]; return S.apart && S.apart() ? 1 : G.party.length; };
const DF = () => { const D = DIFF[G.diff], N = DIFF.normal, n = sides_(); if (n > 2 || D.dmg <= 1) return D; const e = 'for' + n, u = n > 1 ? .7 : .35; if (!D[e]) { D[e] = { ...D }; for (const k of ['dmg', 'fev', 'foe', 'boss', 'rise', 'pop', 'loot']) D[e][k] = N[k] + (D[k] - N[k]) * u; } return D[e]; };
/* how many may be on their way to you at once: by how many of you are still on your feet. One person can deal with three, and not with seven */
const HUNT_ = [7, 3, 5, 6, 7], full_ = (m = mob()) => G.foes.filter(f => f.st !== 'dead' && !FOE[f.ty].boss && (f.tg || f.trail || f.hunt)).length > HUNT_[Math.min(4, G.party.filter(alive).length)] + m * 2;
const mob = () => { const m = DF().more, n = G.party.length; return Math.max(0, m + (n < 2 ? -2 : n < 3 ? -1 : m > 1 ? SCN[G.scn].up || 0 : 0)); };
/* one number for the night, or one for each of the four settings */
const byD = v => Array.isArray(v) ? v[DF().set] : v === undefined ? 1 : v;
/* on your own there is nobody to do the other half of it. The fever gives you a little longer */
const ALONE_ = [1, .74, .94, 1, 1];
const HANDS_ = [1, .52, .64, 1, 1.06], BLEED_ = [1, .5, .8, 1, 1];
function hurtPerson(a, dmg, fv, from, o = {}) {
  if (!alive(a) || (a.ifr > 0 && !o.force && !o.burn) || G.god) return false; const D = DF(); if (a.st === 'hide') Act.set(a, 'free'); const solo = G.party.length < 2 ? SCN[G.scn].solo || 1 : 1, cut = (a.ctl === 'ai' ? .7 : 1) * HANDS_[Math.min(4, sides_())] * (solo < 1 ? .8 : 1); if (sickly(a)) a.fever = Math.min(100, a.fever + (a.hold > 0 ? fv * .3 : fv) * D.fev * solo * (a.ctl === 'ai' ? .6 : 1)); a.show = 5; if (from && from.foe && !o.quiet) a.blowT = G.t; if (a.st === 'down') return true; const K_ = SCN[G.scn].dmg || 1; a.hp -= dmg * D.dmg * (K_.length ? K_[D.set] : K_) * cut; a.sc.taken += dmg; if (!o.quiet) a.sc.hurt = (a.sc.hurt || 0) + 1; if (a === G.me) { G.hurt = 1; if (Opt.vib && navigator.vibrate) try { navigator.vibrate(40); } catch (e) { } } else if (a.ctl === 'net') Net.ev('h', a.i, dmg);
  if (!o.quiet) { sfx(a.c.fem ? 'hurtf' : 'hurtm', a); Fx.go('quake', a.room, clamp(dmg / 22, .3, 1)); } if (o.bleed && rnd() < o.bleed) { a.bleed = 24; tell(a, 'You are bleeding.', 2.4); } if (o.tox) { a.tox = 50; tell(a, 'Poison. You cannot tell how bad it is.', 3); }
  if (a.hp <= 0) { a.hp = 0; if (a.by) { const f = a.by; f.grab = null; f.st = 'chase'; f.t = 0; f.cool = 2.5; a.by = null; } if (a.tr) a.tr = null; Act.set(a, 'down'); a.sc.downs++; sfx('fall', a); if (a.ctl === 'ai') Talk.say(a, 'down', 1); else Talk.any('playerDown', a); Script.on('down', a); return true; }
  if (!o.quiet && a.st !== 'held' && a.st !== 'cross') { if (from) { const d = hyp(a.x - from.x, a.z - from.z) || 1; a.kx = (a.x - from.x) / d * 2.4; a.kz = (a.z - from.z) / d * 2.4; } Act.set(a, 'hurt', { dur: dmg > 25 ? .8 : .42 }); a.ifr = .8; if (a.ctl === 'ai') Talk.say(a, 'hurt'); } return true;
}
/* the fever wins: they get up again as something else. A human keeps walking it for a while */
function turnPerson(a) {
  if (!alive(a)) return; const h = a.ctl !== 'ai'; if (a.by) release(a.by); Act.set(a, 'gone'); a.tr = null; for (let i = 0; i < a.inv.length; i++) if (a.inv[i]) { drop(a.room, a.x + rr(-.5, .5), a.z + rr(-.5, .5), a.inv[i].k, a.inv[i].n); a.inv[i] = null; } if (a.own.k === 'revolver' && a.own.n) drop(a.room, a.x, a.z, 'rounds', a.own.n);
  const f = newFoe('walker', a.room, a.x, a.z, { yaw: a.yaw, look: 'x_' + a.id, hp: 150, st: 'rise', pace: 1.05, was: a.i }); a.wasT = G.t; if (h) { f.pc = a.i; a.fi = f.id; f.pcT = 32; tell(a, 'You are still walking. It is not you doing it.', 6); } tellAll(`${a.c.short} is one of them now.`, 5); Talk.any('lost', a); Script.on('lost', a);
}

/* gone, and not as one of them: somebody has been put away. What they were carrying is left on the floor */
function lose_(a) {
  if (!alive(a)) return; if (a.by) release(a.by); Act.set(a, 'gone'); a.tr = null; a.put = 1; for (let i = 0; i < a.inv.length; i++) if (a.inv[i]) { drop(a.room, a.x + rr(-.5, .5), a.z + rr(-.5, .5), a.inv[i].k, a.inv[i].n); a.inv[i] = null; } if (a.own.k === 'revolver' && a.own.n) drop(a.room, a.x, a.z, 'rounds', a.own.n); Talk.any('lost', a); Script.on('lost', a);
}

/* ---------- one step of anybody, driven by an intent {mx, mz, run, aim} ---------- */
function stepPerson(a, I, dt) {
  const S_ = Stage.get(a.room), D = DF(); a.I = I; a.t += dt; for (const k of ['cool', 'ifr', 'ownT', 'spT', 'hold', 'crit', 'unseen', 'bleed', 'tox', 'show']) a[k] = Math.max(0, (a[k] || 0) - dt); a.recoil = Math.max(0, a.recoil - dt * 6); if (!alive(a)) return;
  const wax = G.zones.some(z => z.k === 'wax' && z.room === a.room && hyp(z.x - a.x, z.z - a.z) < z.r), wade = (ROOMS[a.room].flood && G.v.flood > .1) || (likeRoom(a.room) === 'w_pool' && G.v.fill > .2 && a.y < -.2) ? 1 : 0, deep = wade && (likeRoom(a.room) === 'd_drain' && inPit(a) ? G.v.fl2 : G.v.flood) > .6 ? 1 : 0;
  if (!sickly(a)) { if (a.st !== 'down') a.dn = 0; else if (!G.calm && (a.dn = (a.dn || 0) + dt) > ((SCN[G.scn].keep || []).includes(a.id) && a.ctl === 'ai' ? 24 : [110, 80, 56, 40][D.set])) { if (a.ctl === 'ai' && (SCN[G.scn].keep || []).includes(a.id)) { a.hp = a.mhp * .35; a.dn = 0; Act.set(a, 'free'); a.ifr = 2.5; a.unseen = 2.5; say(a, pick(['I’m up. I’m up.', 'Don’t stop for me. I’m up.', 'Give me a second. All right.'])); } else return turnPerson(a); } }
  if (a.hold <= 0 && !G.calm && sickly(a)) a.fever += dt / 60 * a.k.fev * D.fev * byD(SCN[G.scn].fev) * ALONE_[Math.min(4, G.party.length)] * (a.st === 'down' ? 7 : 1) * (a.bleed ? 1.3 : 1) * (a.ctl === 'ai' ? .72 : 1); if (a.fever >= 100) { a.fever = 100; return turnPerson(a); } if (a.tox) a.hp = Math.max(1, a.hp - .5 * dt);
  let mv = 0, wx=0, wz=0; if(a.st!=="free") Stride.velocity.delete(a); const ox = a.x, oz = a.z; a.kx = (a.kx || 0) * Math.exp(-8 * dt); a.kz = (a.kz || 0) * Math.exp(-8 * dt); a.x += a.kx * dt; a.z += a.kz * dt; a.aim = 0; const fin = () => { a.st = 'free'; a.t = 0; }, step = (x, z) => { if(a.st==="free" && a.ctl!=="ai"){wx=x;wz=z;return;} a.x += x * dt; a.z += z * dt; }, V = I.vy, hy_ = a.tyw !== undefined && TURNS[a.st] ? a.tyw : a.yaw; if (a.tyw !== undefined) { if (TURNS[a.st]) a.yaw = turnTo(a.yaw, a.tyw, TURNS[a.st] * dt); else a.tyw = undefined; } let str = 0;
  const hurtK = (a.hp < a.mhp * .2 ? .66 : a.hp < a.mhp * .45 ? .85 : 1) * (a.bleed ? .9 : 1) * (wax ? .5 : 1) * (deep ? .58 : wade ? .72 : 1), fr = o => Math.abs(angDiff(a.yaw, Math.atan2(o.x - a.x, o.z - a.z)));
  /* on tiptoe: bent at the knee, and so quiet that it has to be somebody very close who hears it */
  const l0 = hyp(I.mx, I.mz), soft = !I.run && !a.lean && (a.st === 'free' || a.st === 'cross') && (I.slow || l0 > .12 && l0 < .62 || a.tr && a.tr.soft) ? 1 : 0; a.crp = damp(a.crp || 0, soft, soft ? 8 : 6, dt); if (a.tr) a.tr.soft = soft;
  if (a.st === 'free') {
    const l = hyp(I.mx, I.mz), w = Bag.def(a), gun = w && (w.type === 'gun' || w.type === 'throw'); a.aim = I.aim && gun && !a.lean ? 1 : 0;
    if (a.aim && V !== undefined) { /* by hand: the body comes round to where the eye is, and the gun settles for as long as both are still */
      const tg = I.tf ? G.foes.find(f => f.id === I.tf && f.room === a.room && f.st !== 'dead') || null : null, sw = Math.abs(angDiff(a.vyo ?? V, V)) / dt; a.vyo = V; a.aimT = tg; a.yaw = turnTo(a.yaw, V, 14 * dt); const m = l > .2 ? .95 * clamp(l, .4, 1) * hurtK * (w.heavy ? .85 : 1) : 0, go = Math.atan2(I.mx, I.mz), r = angDiff(a.yaw, go), bk = Math.cos(r) < -.1 ? -1 : 1, tn = clamp(sw / 2.4 - .22, 0, 1);
      mv = m; if (m) { step(I.mx / l * m, I.mz / l * m); str = bk > 0 ? r : angDiff(PI, r); } a.back = bk; a.steady = clamp(a.steady + dt * (.95 * a.k.aim * (1 - tn) * (m ? .25 : 1) * (a.hp < a.mhp * .3 ? .7 : 1) * (a.fever > 75 ? .75 : 1) - tn * 1.7 - (m && a.steady > .5 ? .8 : 0)), 0, 1); }
    else if (a.aim) { const tg = I.tg !== undefined ? I.tg : aimAt(a); if (tg) a.yaw = turnTo(a.yaw, Math.atan2(tg.x - a.x, tg.z - a.z), 7 * dt); else if (l > .2) a.yaw = turnTo(a.yaw, Math.atan2(I.mx, I.mz), 4 * dt); const m = l > .2 && tg ? .8 * hurtK : 0; mv = m; if (m) step(I.mx / l * m, I.mz / l * m); a.steady = clamp(a.steady + dt * (tg ? .95 : 0) * a.k.aim * (m ? .25 : 1) * (a.hp < a.mhp * .3 ? .7 : 1) * (a.fever > 75 ? .75 : 1), 0, 1); a.back = m ? Math.sign(Math.cos(angDiff(a.yaw, Math.atan2(I.mx, I.mz)))) || 1 : 1; }
    else if (I.tn && V !== undefined) { /* turn first, then go: the body does what it is told and nothing of its own */ const t = Math.abs(angDiff(a.yaw, V)); a.aimT = null; a.steady = 0; a.yaw = turnTo(a.yaw, V, 8 * dt); const bk = l > .12 && I.mx * Math.sin(a.yaw) + I.mz * Math.cos(a.yaw) < 0 ? -1 : 1; a.back = bk; if (l > .12) { mv = (a.lean ? 1.05 * clamp(l, .4, 1) : bk < 0 ? 1.15 : I.run ? 3.2 : (I.slow ? 1.05 : 1.5) * clamp(l, I.slow ? .5 : .4, 1)) * hurtK * (a.k.fast || 1) * (w && w.heavy ? .94 : 1) * (I.boost || 1); step(Math.sin(a.yaw) * mv * bk, Math.cos(a.yaw) * mv * bk); } else if (t > .03) mv = .42; }
    else { a.aimT = null; a.steady = 0; a.back = 1; if (l > .12) { a.yaw = turnTo(a.yaw, Math.atan2(I.mx, I.mz), (I.run ? 9 : 11) * dt); mv = (a.lean ? 1.05 * clamp(l, .4, 1) : I.run ? 3.2 : (I.slow ? 1.05 : 1.5) * clamp(l, I.slow ? .5 : .4, 1)) * hurtK * (a.k.fast || 1) * (w && w.heavy ? .94 : 1) * (I.boost || 1); const f = clamp(1.2 - Math.abs(angDiff(a.yaw, Math.atan2(I.mx, I.mz))) * .55, .15, 1); step(Math.sin(a.yaw) * mv * f, Math.cos(a.yaw) * mv * f); mv *= f; a.look0 = 0; } else if (V !== undefined) { /* standing still, the head goes first. When it has been looking over a shoulder for a moment the feet come round after it */ const r = Math.abs(angDiff(a.yaw, V)); a.look0 = r > 1.2 ? (a.look0 || 0) + dt : a.look0 > .3 && r > .2 ? a.look0 : 0; if (a.look0 > .3) { a.yaw = turnTo(a.yaw, V, 5 * dt); mv = .42; } } }
    if(a.ctl!=="ai"){
      const v=Stride.drive(a,wx,wz,dt);
      a.x+=v.x*dt;a.z+=v.z*dt;
      mv=hyp(v.x,v.z);
    }
    if (a.bleed && mv > .3) { a.hp = Math.max(0, a.hp - dt * 1.5 * BLEED_[Math.min(4, G.party.length)]); if (a.hp <= 0) hurtPerson(a, 1, 0, null, { force: 1, quiet: 1 }); if (rnd() < dt * 2.2) Fx.go('mark', a.room, a.x, a.z, rr(.05, .13)); }
  } else switch (a.st) {
    case 'down': { const l = hyp(I.mx, I.mz); if (l > .2 && a.t > .6) { a.yaw = turnTo(a.yaw, Math.atan2(I.mx, I.mz), 3 * dt); mv = .55; step(Math.sin(a.yaw) * mv, Math.cos(a.yaw) * mv); } break; }
    case 'reload': if (a.t > a.dur) { Bag.reload(a); fin(); } break;
    case 'toss': if (!a.did && a.t > .3) { a.did = 1; const w = Bag.cur(a), q = a.aimAt; if (w && ITEMS[w.k].type === 'throw') { const d = clamp(hyp(q[0] - a.x, q[1] - a.z), 1, 11), T = .22 + d * .072, y0 = 1.5; G.shots.push({ k: w.k, room: a.room, by: a.i, t: 0, x: a.x, y: a.y + y0, z: a.z, vx: (q[0] - a.x) / T, vz: (q[1] - a.z) / T, vy: (q[2] - y0) / T + 4.75 * T, id: foeId++ }); Bag.take(a, a.eq); sfx('swing', a); } } else if (!a.did) a.yaw = turnTo(a.yaw, Math.atan2(a.aimAt[0] - a.x, a.aimAt[1] - a.z), 10 * dt); if (a.t > a.dur) fin(); break;
    case 'swing': { const w = Bag.cur(a), W = w && (a.bash ? { dmg: 26, reach: 1.5, heavy: 1, n: 'Extinguisher' } : ITEMS[w.k]); if (!W || (!a.bash && W.type !== 'melee')) { fin(); break; } if (a.t < a.dur * .45) step(Math.sin(a.yaw) * .9, Math.cos(a.yaw) * .9); if (!a.did && a.t > a.dur * .38) { a.did = 1; let h = 0; const cr = a.crit > 0; for (const f of G.foes) if (f.room === a.room && f.st !== 'dead' && h < (W.heavy ? 3 : 2) && dist2(a, f) - FOE[f.ty].r < W.reach && fr(f) < 1.0) { h++; hurtFoe(f, W.dmg * (a.k.strong ? 1.15 : 1) * rr(.9, 1.1) * (cr ? 2 : 1), a, { heavy: W.heavy || cr, crit: cr, stun: W.stun, legs: W.blade && rnd() < .12 }); } if (cr && h) a.crit = 0; if (!h) Script.on('swing', a, W); if (h && W.dur && !G.endless) { w.n--; if (w.n <= 0) { if (a.eq !== 'own') { a.inv[a.eq] = W.brk ? { k: W.brk, n: ITEMS[W.brk].dur || 1 } : null; if (!W.brk) Bag.next(a); } sfx('snap', a); tell(a, W.brk ? `${W.n}: broken. You still have the ${ITEMS[W.brk].n.toLowerCase()}` : `${W.n}: broken`); } } } if (a.t > a.dur) { fin(); a.cool = .06; } break; }
    case 'shove': if (!a.did && a.t > .16) { a.did = 1; for (const f of G.foes) if (f.room === a.room && !['dead', 'down'].includes(f.st) && dist2(a, f) < 1.35 + FOE[f.ty].r && fr(f) < 1.1 && !FOE[f.ty].boss) { hurtFoe(f, 6, a, { shove: 1 }); sfx('shove', a); } } if (a.t > a.dur) { fin(); a.cool = .12; } break;
    case 'stomp': if (!a.did && a.t > .3) { a.did = 1; if (a.tg && (a.tg.st === 'down' || a.tg.crawl) && dist2(a, a.tg) < 1.7) hurtFoe(a.tg, 38, a, { heavy: a.tg.crawl }); } if (a.t > a.dur) fin(); break;
    case 'charge': step(Math.sin(hy_) * 6 * (1 - a.t / a.dur * .5), Math.cos(hy_) * 6 * (1 - a.t / a.dur * .5)); mv = 3; for (const f of G.foes) if (f.room === a.room && !['dead', 'down'].includes(f.st) && !a.hitl.includes(f.id) && dist2(a, f) < .75 + FOE[f.ty].r) { a.hitl.push(f.id); hurtFoe(f, 22, a, { heavy: 1 }); if (!FOE[f.ty].boss && f.st !== 'dead' && f.st !== 'down') { f.kx = Math.sin(hy_) * 6; f.kz = Math.cos(hy_) * 6; f.dur = 1.6; } sfx('shove', a, 1.4); } if (a.t > a.dur) fin(); break;
    case 'slip': case 'roll': step(a.dir[0] * (1 - a.t / a.dur * .6), a.dir[1] * (1 - a.t / a.dur * .6)); if (a.st === 'roll') a.yaw = turnTo(a.yaw, Math.atan2(a.dir[0], a.dir[1]), 16 * dt); if (a.t > a.dur) fin(); break;
    case 'duck': { const l = hyp(I.mx, I.mz); if (l > .2) { a.yaw = turnTo(a.yaw, Math.atan2(I.mx, I.mz), 9 * dt); mv = 2.2; step(Math.sin(a.yaw) * mv, Math.cos(a.yaw) * mv); } if (a.t > a.dur) fin(); break; }
    case 'sweep': if (!a.did && a.t > .3) { a.did = 1; sfx('swing', a); for (const f of G.foes) if (f.room === a.room && f.st !== 'dead' && dist2(a, f) < 1.6 + FOE[f.ty].r && fr(f) < 1.2) hurtFoe(f, 34, a, { legs: 1, heavy: 0 }); } if (a.t > a.dur) fin(); break;
    case 'flash': case 'hurt': if (a.t > a.dur) fin(); break;
    case 'held': { const f = a.by; if (!f || f.grab !== a) { fin(); a.by = null; } else { a.free = (a.free || 0) + dt * (a.ctl === 'ai' ? .5 * (a.k.strong || 1) : .1); if (a.free >= 1) { release(f); f.st = 'stagger'; f.t = 0; f.dur = 1.3; a.free = 0; Act.set(a, 'shove', { dur: .5, did: 1 }); } } break; }
    case 'help': { const b = a.tg; if (!b || (b !== a && (!alive(b) || b.room !== a.room || dist2(a, b) > 2.1 || Stage.apart(a, b))) || (!a.tend && b.st !== 'down')) { a.tend = 0; fin(); } else if (a.t > a.dur) { const was = b.st === 'down'; if (was) { Act.set(b, 'free'); b.ifr = 2; } b.hp = Math.min(b.mhp, Math.max(b.hp + (a.tend ? 18 : 0), was ? (a.tend ? 45 : 28) : 0)); if (a.tend) b.bleed = 0; if (was) { a.sc.helped++; Bag.warm(b, a, 25); Script.on('help', a, b); } b.show = 4; a.tend = 0; fin(); if (was) { if (b.ctl === 'ai') Talk.say(b, 'thanks', 1); else if (a.ctl === 'ai') Talk.say(a, 'gotYou', 1); } } break; }
    case 'work': if (a.snd && (a.sndT = (a.sndT || 0) - dt) <= 0) { a.sndT = .42; sfx(a.snd, a, .7); } if (a.t > a.dur) { const d = a.done, g = a.args || []; fin(); if (d) DONE[d](a, ...g); } break;
    case 'man': Post.step(a, I, dt); break;
    case 'hold': { const q = G.doors[a.holdId]; if (!q || q.br || hyp(I.mx, I.mz) > .3 || !Script.pushing(a.holdId)) fin(); break; }
    case 'cross': if (a.tr) { const ai = a.ctl === 'ai', l = hyp(I.mx, I.mz), v = (a.lean || soft ? 1.1 : I.run || ai ? 2.7 : 1.75) * hurtK * (Opt.quick && a === G.me && !soft ? 1.35 : 1) * (a.k.fast || 1); a.ifr = Math.max(a.ifr, .3); mv = Pass.step(a, dt, v, l > .12); if (!a.tr) fin(); } else fin(); break;
  }
  /* which way the head is turned, and how far up or down. And where the hips go when the feet do not go the way the gun does */
  { const r = V === undefined || ['down', 'held', 'gone'].includes(a.st) ? 9 : angDiff(a.yaw, V); a.lk = damp(a.lk || 0, Math.abs(r) > 2.1 ? 0 : clamp(r, -1.45, 1.45), a.aim ? 22 : 10, dt); a.lp = damp(a.lp || 0, r === 9 ? 0 : I.vp || 0, a.aim ? 22 : 10, dt); a.str = damp(a.str || 0, clamp(str, -1.2, 1.2), 11, dt); if (!a.aim) a.vyo = undefined; }

  const R_ = Stage.get(a.room), thr = a.tr && a.tr.th; if (a.st !== 'hide') { if (thr) a.hop = null; else { if (!a.hop) Stage.resolve(R_, a, .26, Script.blocks(a.room)); Stage.unpin(R_, a, dt); } if (a.ctl === 'ai') { a.slim = Math.max(0, (a.slim || 0) - dt); if (a.st === 'free' && hyp(I.mx, I.mz) > .3) { a.stk = (a.stk || 0) + dt; if (!a.stp || a.stk > .6) { if (a.stp && hyp(a.x - a.stp[0], a.z - a.stp[1]) < .3) a.slim = .9; a.stp = [a.x, a.z]; a.stk = 0; } } else { a.stk = 0; a.stp = null; } } for (const o of G.party) if (o !== a && o.room === a.room && alive(o) && o.st !== 'hide' && !(a.slim > 0 || o.slim > 0) && !(thr && o.tr)) push(a, o, .46, o.tr && o.tr.th ? 1 : thr ? 0 : a.ctl !== 'ai' ? .1 : .9); for (const f of G.foes) if (f.room === a.room && !['dead', 'down', 'slump'].includes(f.st) && f.grab !== a && !f.crawl && !f.tr && !['roll', 'duck'].includes(a.st)) push(a, f, .26 + FOE[f.ty].r * (FOE[f.ty].boss && f.ty !== 'mother' && (f.st === 'strike' && f.t > .3 || f.st === 'stagger') ? .3 : 1), thr ? 0 : FOE[f.ty].boss ? 1 : .5); /* whoever is in a doorway comes through it: the other one gives way, however big */
    /* nobody is pressed into a wall. Whoever has got into a corner stays in the room, and the other one has to stop short */
    if (!thr && !a.hop && !a.by) { const x = a.x, z = a.z; Stage.resolve(R_, a, .26, Script.blocks(a.room)); if (hyp(a.x - x, a.z - z) > .004) for (const f of G.foes) if (f.room === a.room && f.ty !== 'mother' && !['dead', 'down', 'slump', 'seat'].includes(f.st) && !f.crawl && !f.tr && !['roll', 'duck'].includes(a.st)) push(f, a, .24 + FOE[f.ty].r * (f.st === 'strike' || f.st === 'stagger' ? .5 : .94), 1); } }
  if (S_ === R_ && R_.R.ht && !thr) { if (Stage.ledge(R_, ox, oz, a.x, a.z)) { if (!Stage.ledge(R_, ox, oz, a.x, oz)) a.z = oz; else if (!Stage.ledge(R_, ox, oz, ox, a.z)) a.x = ox; else { a.x = ox; a.z = oz; } } } a.y = thr && a.tr.y !== undefined ? a.tr.y : R_.R.ht ? damp(a.y, Stage.ht(R_, a.x, a.z), 18, dt) : damp(a.y, 0, 18, dt);
  const dl=hyp(a.x-ox,a.z-oz);
  const pace=a.st==="free" ? Math.min(mv,dl/dt) : mv;
  a.sp=damp(a.sp,pace,pace<a.sp?19:14,dt);
  const run=smooth(1.7,3,a.sp),pp=a.ph;
  const travel=a.st==="free"?pace*dt:a.sp*dt;
  a.ph+=TAU*travel/Stride.length(a,pace);
  if(Stride.cadence(a,travel,pace,dt) && pace>.26 && a.st!=="down") { sfx(wade ? 'splash' : ROOMS[a.room].out || ROOMS[a.room].wet > .6 ? 'stepw' : UNDER[likeRoom(a.room)] || 'step', a, (a.ctl === 'ai' ? .28 : .5 + run * .6) * (1 - .74 * a.crp)); if (wade) Fx.go('mist', a.room, a.x, a.y + .25, a.z, [.3, .36, .34], 2, .08); else if (run > .5 && a.ctl !== 'ai') noiseAt(a, 3.4); }
}
const push = (a, b, m, k) => { const dx = a.x - b.x, dz = a.z - b.z, d = hyp(dx, dz); if (d >= m) return; if (d < .001) { a.x += .01; return; } const p = (m - d) / d; a.x += dx * p * k; a.z += dz * p * k; if (!b.person || b.ctl === 'ai') { b.x -= dx * p * (1 - k); b.z -= dz * p * (1 - k); } };

/* walk a body along the navigation grid */
/* does the straight line from here to there pass too near any of these? */
const nearWay = (av, x0, z0, x1, z1) => av.some(o => { const dx = x1 - x0, dz = z1 - z0, l = dx * dx + dz * dz || 1e-6, t = clamp(((o.x - x0) * dx + (o.z - z0) * dz) / l, 0, 1); return hyp(x0 + dx * t - o.x, z0 + dz * t - o.z) < Math.min(o.r, hyp(o.x - x0, o.z - z0) - .2, hyp(o.x - x1, o.z - z1) - .1); });
function goTo(o, x, z, dt, av) {
  const s = Stage.get(o.room), d = hyp(x - o.x, z - o.z); let tx = x, tz = z; if (av && !av.length) av = null; if (s.dt !== G.t) { s.dt = G.t; Stage.over(s, Script.blocks(o.room)); }
  const big = !!o.foe && FOE[o.ty].boss && o.ty !== 'mother'; if (!Stage.clear(s, o.x, o.z, x, z, big) || (av && nearWay(av, o.x, o.z, x, z))) {
    o.rp = (o.rp || 0) - dt; if (!o.path || o.rp <= 0 || hyp(o.gx - x, o.gz - z) > 1.2) { o.path = av && Stage.path(s, o.x, o.z, x, z, av) || big && Stage.path(s, o.x, o.z, x, z, null, 1) || Stage.path(s, o.x, o.z, x, z); o.gx = x; o.gz = z; o.rp = rr(.5, .9); }
    if (o.path && o.path.length) { while (o.path.length > 1 && (hyp(o.path[0][0] - o.x, o.path[0][1] - o.z) < .3 || (Stage.clear(s, o.x, o.z, o.path[1][0], o.path[1][1], big) && !(av && nearWay(av, o.x, o.z, o.path[1][0], o.path[1][1]))))) o.path.shift(); tx = o.path[0][0]; tz = o.path[0][1]; }
  } else o.path = null; const l = hyp(tx - o.x, tz - o.z) || 1; return { d, x: (tx - o.x) / l, z: (tz - o.z) / l };
}

/* ---------- doors: they lock, get boarded, get held and get broken ---------- */
const doorSt = L => G.doors[L.id] || (G.doors[L.id] = { hp: L.hp || (L.style === 'steel' ? 260 : 170), br: 0, bd: 0 });
const isOpen = L => !L.lock || !!G.flags['open_' + L.id], unlock = id => { G.flags['open_' + id] = 1; };
const NOLEAF = L => !!LEAFLESS[L.style], canPass = L => isOpen(L) && !doorSt(L).bd && Post.bars(L.id) !== 'wedge';
function crossDoor(o, d) {
  const p = doorOf(d.to, d.L), from = o.room, T = o.tr, q = T ? clamp(-Pass.q(o, d), -T.w, T.w) : 0; o.room = d.to; o.path = null; o.hop = null; const y0 = Stage.ht(Stage.get(d.to), p.ix, p.iz);
  if (T && T.p) Pass.place(o, p, q); else { o.x = p.ix; o.z = p.iz; o.yaw = Math.atan2(p.n[0], p.n[1]); o.y = y0; }
  if (o.person) { o.ifr = Math.max(o.ifr, .6); if (!T) { o.st = 'free'; o.t = 0; } for (const f of G.foes) if (f.room === from && f.tg === o && !f.was_ && ['chase', 'wind', 'strike'].includes(f.st) && FOE[f.ty].r < 1 && rnd() < (FOE[f.ty].boss ? ((SCN[G.scn].noBoss || []).includes(d.to) ? 0 : 1) : .55)) f.trail = { room: from, x: d.ix, z: d.iz, id: d.L.id }; if (DF().set < 3 && (SCN[G.scn].noBoss || []).includes(d.to) && !G.party.some(b => b !== o && alive(b) && b.room === from)) for (const f of G.foes) if (f.room === from && f.tg === o && FOE[f.ty].boss && f.ty !== 'mother') offFrom(f, d); if (o === G.me) { G.view = o.room; UI.place(ROOMS[o.room].name); } Script.on('enter', o, from); }
}

/* Skeletal performance layer. Only drive() changes travel, at the fixed physics tick.
   Contacts, secondary motion and recoil belong to the local rig, never the save or co-op packet. */
const Stride={
  clocks:new WeakMap(),
  cadence(a,travel,pace,dt){
    let c=this.clocks.get(a);
    if(!c||c.room!==a.room)this.clocks.set(a,c={room:a.room,t:0,phase:0,yaw:a.yaw,first:true});
    const turn=Math.abs(angDiff(c.yaw,a.yaw));c.yaw=a.yaw;
    const forward=travel/this.length(a,pace),pivot=(1-smooth(.08,.55,pace))*Math.min(turn/2.65,1.72*dt);
    const start=c.t===0&&(forward+pivot>.0005);
    if(start){
      c.phase=(Math.round(c.phase*2)*.5+.06)%1;
      c.first=true;
    }
    c.t=forward+pivot>.0005?.12:Math.max(0,c.t-dt);
    c.prev=c.phase;c.inc=forward*(c.first?1.42:1)+pivot;
    const land=Math.floor(c.phase*2)!==Math.floor((c.phase+c.inc)*2);
    c.phase=(c.prev+c.inc)%1;
    if(land)c.first=false;
    return land;
  },
  states:new WeakMap(),velocity:new WeakMap(),hits:new WeakMap(),
  drive(a,x,z,dt){
    let v=this.velocity.get(a);
    if(!v||v.room!==a.room)this.velocity.set(a,v={x:0,z:0,room:a.room});
    const speed=hyp(x,z),last=hyp(v.x,v.z);
    // A quick first step, a firmer brake, and no stored thrust against a wall.
    const rate=speed<.01?26:x*v.x+z*v.z<0?30:speed<last?22:a.aim?21:speed>2?13.4:17;
    v.x=damp(v.x,x,rate,dt);v.z=damp(v.z,z,rate,dt);
    if(speed<.01&&hyp(v.x,v.z)<.035)v.x=v.z=0;
    return v;
  },
  length(a,v){
    const scale=clamp(a.rig?.s||1,.89,1.12);
    const lateral=a.aim?Math.min(1,Math.abs(a.str||0)/1.18):0;
    const small=.79+.56*smooth(.28,1.48,v)-.065*(a.crp||0);
    return scale*lerp(lerp(small,.812,lateral),2.10,smooth(1.55,3.15,v));
  },
  track(a,dt,time,zombie){
    const r=a.rig,scale=r.s, sp=a.sp||0,seed=(zombie?a.id:a.i)||0;
    let m=this.states.get(r);
    if(!m||m.room!==a.room||time<m.time-.02||time-m.time>.42||hyp(m.x-a.x,m.z-a.z)>.74){
      m={room:a.room,x:a.x,z:a.z,yaw:a.yaw,time,scale,zombie,id:seed,bad:seed%2===0?1:-1,
        vx:0,vz:0,speed:0,turn:0,acc:0,lean:0,move:0,run:0,aim:0,side:0,forward:1,
        pulse:0,ph:0,foot:[],ik:0,turning:0,lastMove:0,carry:0,st:a.st,wtime:0,
        shotT:10,kick:0,aimVel:0,high:0,rest:0,weapon:null,changed:false};
      this.states.set(r,m);
    }
    if(!dt){m.active=m.active||0;m.wave=m.wave||0;m.roll=m.roll||0;m.step=m.step||1;return m;}
    const h=Math.min(.1,dt),dx=a.x-m.x,dz=a.z-m.z,dy=angDiff(m.yaw,a.yaw);
    const actual=Math.min(hyp(dx,dz)/h,4.5),rate=clamp(dy/h,-10,10);
    const speed=Math.min(actual,sp+.75),prev=m.speed;
    const raw=actual>.02?Math.min(1,4.5*h/(hyp(dx,dz)||1)):0;
    m.vx=damp(m.vx,raw*dx/h,23,h);m.vz=damp(m.vz,raw*dz/h,23,h);
    m.speed=damp(prev,speed,speed>prev?18:25,h);
    m.acc=damp(m.acc,clamp((m.speed-prev)/h*.085,-1,1),12,h);
    m.turn=damp(m.turn,rate,14,h);
    m.lean=damp(m.lean,clamp(m.turn*.16,-1,1),10,h);
    const sn=Math.sin(a.yaw),cs=Math.cos(a.yaw),vl=hyp(m.vx,m.vz);
    const sid=vl>.03?(cs*m.vx-sn*m.vz)/vl:0;
    m.side=damp(m.side,sid,17,h);m.forward=damp(m.forward,vl>.03?(sn*m.vx+cs*m.vz)/vl:1,15,h);
    const move=smooth(.035,zombie?.36:.49,m.speed);
    m.move=damp(m.move,move,move>m.move?21:14,h);
    m.run=damp(m.run,smooth(1.68,3.1,m.speed),12,h);
    const aimed=a.st==='free'&&a.aim?1:0;
    // Critically damped raise. Closed form keeps the response at low render rates.
    const frequency=aimed?28:22,err=m.aim-aimed,j=m.aimVel+frequency*err,g=Math.exp(-frequency*h);
    m.aim=clamp(aimed+(err+j*h)*g,0,1);m.aimVel=(m.aimVel-j*frequency*h)*g;
    const turning=Math.abs(m.turn)>.82&&m.speed<.38;
    m.turning=damp(m.turning,turning?1:0,18,h);
    const length=zombie?scale*(.74+.36*smooth(.27,1.22,m.speed)+.038*(seed%4)):this.length(a,speed);
    m.step=length;
    const stride= Math.min(4.2,speed)*h/length;
    const swivel=(1-move)*Math.min(Math.abs(dy)/2.65,h*1.72);
    // First half step is short. Once underway, phase advances by ground covered.
    if(m.lastMove<.001 && stride+swivel>.001){
      m.ph=(m.ph%1<.25||m.ph%1>.75?0:.5)+.06;
      m.firstStep=1;
    }
    if(stride+swivel>.0005)m.lastMove=.12;
    else m.lastMove=Math.max(0,m.lastMove-h);
    const was=m.ph;
    m.ph=(m.ph+stride*(m.firstStep?1.42:1)+swivel)%1;
    if(Math.floor(was*2)!==Math.floor(m.ph*2))m.firstStep=0;
    if(m.lastMove<=0&&m.move<.045)m.firstStep=0;
    const clock=this.clocks.get(a);
    if(clock&&clock.room===a.room&&a.st==='free'&&Net.role!=='guest'){
      m.ph=(clock.prev+clock.inc*clamp(Game.al??1,0,1))%1;
    }
    m.wave=Math.cos(m.ph*TAU);m.roll=Math.sin(m.ph*TAU-.32);
    m.pulse=Math.sin(TAU*m.ph*2+.25);m.active=Math.max(m.move,m.turning*.78);
    m.x=a.x;m.z=a.z;m.yaw=a.yaw;m.time=time;m.prev=m.st;m.st=a.st;
    m.wtime=m.prev!==m.st?0:m.wtime+h;
    m.sn=sn;m.cs=cs;
    return m;
  },
  target(r,j,x=0,y=0,z=0,s=1){
    const b=3*j,T=r.tgt;T[b]=lerp(T[b],x,s);T[b+1]=lerp(T[b+1],y,s);T[b+2]=lerp(T[b+2],z,s);
  },
  human(a,m,w,dt,t,k){
    const r=a.rig,go=m.active,mv=m.move,run=m.run,Y=m.wave*go,
      load=m.roll*go,side=m.side,ang=m.lean,hold=m.aim,
      hurt=1-smooth(.16,.57,a.hp/(a.mhp||100)),fatigue=smooth(56,100,a.fever||0),
      breath=Math.sin(t*(1.63+.19*(m.id%3))+.4+m.id*2.36),sick=1+hurt+fatigue*.51,
      weight=Math.sin(t*.87+m.id*2.2),slow=(a.crp||0)*(1-hold);
    m.stand=(a.st==='free'||a.st==='reload'||a.st==='cross'&&!a.clm||a.st==='lean'||a.st==='hurt'||a.st==='swing'||a.st==='toss'||a.st==='shove')&&!a.hop;
    m.action=a.st==='swing'||a.st==='toss'||a.st==='shove';
    if(a.st==='swing')return this.swing(a,m,w);
    if(w?.type==='gun'&&m.shotT<.38){
      const recoil=smooth(0,.055,m.shotT)*(1-smooth(.05,.33,m.shotT))*(w.heavy?1.48:w.rate<.2?.38:1);
      r.r(J.chest,-.087*recoil,-.043*recoil,.036*recoil)
        .r(J.spine,-.037*recoil).r(J.neck,.066*recoil).r(J.head,.036*recoil);
    }
    if(a.st==='toss'||a.st==='shove'){
      const q=a.t/(a.dur||.6),thrust=Math.sin(PI*smooth(.08,.73,q));
      r.root(0,-.035*thrust,.059*thrust).r(J.hips,0,.22*thrust).r(J.neck,-thrust*.12,0,.04*thrust);
      return 29;
    }
    if(!m.stand||a.st==='hurt'||a.st==='lean')return k;
    // The original walk is still available for scripted stunts. Replace its cyclic
    // offsets for regular motion, retaining the scripted spine and look vectors.
    const root=NJ*3,T=r.tgt, old=smooth(0,.9,a.sp)*(1-.16*(a.aim?0:a.crp||0)),oldS=Math.sin(a.ph)*old;
    T[J.chest*3+1]-=.16*oldS;
    const str=a.aim&&Math.abs(a.str||0)>.01?a.str:0;
    T[4]+=.40*str;T[7]+=.34*str;
    const shock=go*Math.cos(4*PI*m.ph-.94);
    const lean=ang*(.07+.055*mv+.085*run),brace=hold*(w?.heavy?.15:.08),limp=Math.max(0,load*m.bad)*hurt;
    const lateral=-load*(.037-.016*run)+.014*weight*(1-go)-side*.026*mv;
    T[root]=lateral;T[root+1]=-.022-.108*slow-.025*run-.026*hold-.026*limp
      -shock*(.021+.013*run)+.003*breath*sick-.016*Math.abs(m.acc);
    T[root+2]=.024*m.acc-.015*slow+.009*Y;
    T[root+5]=lean*.5;
    this.target(r,J.hips,.01*m.pulse*go,.133*Y*(1-Math.abs(side)*.58)-.225*ang+.22*side*mv-brace,
      -.052*load+.025*limp*m.bad+.018*weight*(1-go));
    r.r(J.spine,.095*m.acc+.021*shock+.019*breath*sick,-.17*Y+.14*ang-.105*side*mv,lean*.59+.036*load);
    r.r(J.chest,-.028*shock-.012*breath*sick,-.109*Y*(1-.73*hold)+.16*ang-.11*side*mv,.027*load-.022*weight*(1-go));
    r.r(J.neck,-.05*m.acc-.06*run-.017*breath,.098*Y-.02*ang,-.63*lean-.034*load);
    r.r(J.head,-.02*shock+.013*Math.sin(t*2.7+m.id),.032*Y+.042*ang-.028*side*mv,-.34*lean+.014*weight);
    if(a.st==='free'&&!(a.wave>0)&&!a.lean&&!a.aim&&!w?.heavy&&w?.type!=='gun'){
      for(const sign of [1,-1]){
        if(sign===1&&(a.bleed||hurt>.88))continue;
        if(sign===-1&&w?.type==='throw')continue;
        const tool=sign===-1&&w?.type==='melee', long=tool&&w.reach>1.65, swing=sign*go*Math.cos(TAU*m.ph-.21);
        const elbow=sign*go*Math.cos(TAU*m.ph-.62),fix=tool?(long?.19:.54):1;
        const rear=Math.max(0,-elbow);
        this.target(r,sign>0?J.aL:J.aR,-.047-.08*slow-(.375+.297*run)*swing*fix-.04*breath-.08*tool,
          sign*(-.058+.105*swing)-.096*ang,sign*(.095+.086*go+.04*run+.018*breath)-.15*lean);
        this.target(r,sign>0?J.fL:J.fR,-.245-.88*run-.31*slow-.34*tool+.13*elbow-.11*rear,.064*sign*elbow,.034*sign);
        this.target(r,sign>0?J.hL:J.hR,(tool?.26:.058)+.112*Math.sin(TAU*m.ph-.88)*go*sign+.03*weight,-.046*ang,sign*.045*elbow);
      }
    }
    return a.st==='free'?(a.aim?22:18):k;
  },
  // Mark each landing in world space. Between toe-off and contact predict the
  // landing point from travel and heading, then let the ankle roll over the toe.
  foot(a,m,sg,dt){
    const s=m.scale,bad=m.zombie&&sg===m.bad,slot=sg>0?0:1;
    const c=Math.cos(a.yaw),n=Math.sin(a.yaw),mild=1-m.run,side=m.side||0;
    const q=(m.ph+(sg>0?.5:0))%1,duty=m.zombie?(bad?.57:.63):.573-.208*m.run;
    const swing=clamp((q-duty)/(1-duty),0,1),air=Math.sin(PI*swing);
    const active=(m.active||0),go=m.move||0;
    const brace=m.action||a.st==='wind'||a.st==='strike'||a.st==='grab';
    const offset=brace?.14:m.aim*.089;
    const width=sg*(.116+.023*m.aim+.023*Math.abs(side)*go+.018*(brace?1:0)-.027*go+.015*m.turning);
    const heel=sg*offset*(1-go*.85+.96*go*Math.abs(side))-.009;
    const homeX=a.x+s*(width*c+heel*n),homeZ=a.z+s*(heel*c-width*n);
    let p=m.foot[slot],yaw=a.yaw+sg*.098+side*.215*go;
    if(!p)m.foot[slot]=p={x:homeX,z:homeZ,sx:homeX,sz:homeZ,yaw,syaw:yaw,step:false,lift:0,pitch:0,ground:a.y};
    if(dt>0){
      const travel=hyp(m.vx,m.vz),dirx=travel>.015?m.vx/travel:n,dirz=travel>.015?m.vz/travel:c;
      const span=Math.min(.366*s,(m.step||1)*duty*.49)*(1-Math.abs(side)*.026)*(bad?.76:1);
      const ahead=span*go,dist=Math.max(0,1-q)*(m.step||1)*go;
      const tx=homeX+dirx*(ahead+dist),tz=homeZ+dirz*(ahead+dist);
      if(q>duty && m.lastMove>0){
        if(!p.step){p.sx=p.x;p.sz=p.z;p.syaw=p.yaw;p.step=true;}
        const u=smooth(0,1,swing),out=sg*air*(.023+.035*m.turning+.035*Math.abs(side));
        p.x=lerp(p.sx,tx,u)+c*out*s;
        p.z=lerp(p.sz,tz,u)-n*out*s;
        p.yaw=p.syaw+angDiff(p.syaw,yaw)*u;
      }else if(p.step){
        p.step=false;
        if(q<.19&&go>.5){
          const ex=homeX+dirx*(ahead-q*m.step*go),ez=homeZ+dirz*(ahead-q*m.step*go);
          const d=hyp(ex-p.x,ez-p.z),u=Math.min(1,.067/(d||1));
          p.x+=u*(ex-p.x);p.z+=u*(ez-p.z);
        }
      }
      // A stop or pivot finishes with a small settling step, one foot at a time.
      const d=hyp(homeX-p.x,homeZ-p.z)/s;
      if(!p.step&&m.lastMove===0&&(d>.065||Math.abs(angDiff(p.yaw,yaw))>.31)&&!m.foot[1-slot]?.reset&&!p.reset){
        p.reset=.001;p.sx=p.x;p.sz=p.z;p.syaw=p.yaw;
      }
      if(p.reset){
        if(m.lastMove>0)p.reset=0;
        else{
          p.reset=Math.min(1,p.reset+dt*(m.action?8:5.55));
          const u=smooth(0,1,p.reset);
          p.x=lerp(p.sx,homeX,u);p.z=lerp(p.sz,homeZ,u);
          p.yaw=p.syaw+angDiff(p.syaw,yaw)*u;
          if(p.reset>=1)p.reset=0;
        }
      }
      // Never let a held contact twist a knee around or cross the other leg.
      const local=(p.x-a.x)*c-(p.z-a.z)*n,depth=(p.x-a.x)*n+(p.z-a.z)*c;
      const sidestep=Math.abs(side)*m.aim;
      const lateral=sg*clamp(sg*local,(.04-.144*sidestep)*s,(.246+.154*sidestep)*s);
      const end=clamp(depth,-.427*s,.41*s);
      p.x=a.x+c*lateral+n*end;p.z=a.z-n*lateral+c*end;
      p.yaw=yaw+clamp(angDiff(yaw,p.yaw),-.64,.64);
      const toe=smooth(duty-.16,duty,q)*(1-smooth(.03,.7,swing));
      const hit=(1-smooth(0,.115,q))+smooth(.64,.975,swing);
      const pitch=((.395+.36*m.run)*toe-.14*hit+.28*m.run*air)*m.forward*go;
      p.pitch=damp(p.pitch,pitch,37,dt);
      const toeUp=.149*Math.max(0,Math.sin(p.pitch))+.061*Math.max(0,-Math.sin(p.pitch));
      const height=(m.zombie?(bad?.015:.067):.074+.127*m.run)*air*active;
      p.lift=damp(p.lift,height+.048*Math.sin(PI*(p.reset||0)),42,dt);
      const R=ROOMS[a.room],y=R?.ht&&!a.tr?R.ht(p.x,p.z):a.y;
      const floor=Number.isFinite(y)?a.y+clamp(y-a.y,-.17,.17):a.y;
      p.ground=damp(p.ground,floor,34,dt);
      p.y=p.ground+s*(.086+toeUp+p.lift);
    }
    return p;
  },
  ground(a,m,dt){
    const r=a.rig,s=r.s;
    if(!m.stand){
      if(m.zombie&&(a.st==='dead'||a.st==='down')&&!a.crawl&&Math.abs(a.fall)===1){
        for(const j of [11,14]){
          const F=r.W[j+2],z=r.joint(j+2,0,-.077,.14),h=r.joint(j+2,0,-.077,-.052);
          const lift=a.y+.01-Math.min(z[1],h[1],F[13]-.05*r.s);
          if(lift>.001){
            const M=new Float32Array(F);M[13]+=Math.min(.26*r.s,lift);
            const dir=a.yaw;
            r.reach(M,1,j,[Math.sin(dir)*.43,.87,Math.cos(dir)*.43]);
          }
        }
      }
      m.ik=0;m.foot.length=0;return;
    }
    if(!m.foot.length&&r.first)return;
    m.ik=!m.foot.length&&(!m.prev||m.prev===m.st&&m.wtime<=dt)?1:damp(m.ik,1,23,dt);
    const l=this.foot(a,m,1,dt),b=this.foot(a,m,-1,dt);
    // Keep both femur and shin lengths fixed. Lower the pelvis a little when
    // both heels are on the ground, in particular on stairs and long strides.
    let drop=0;
    for(let i=0;i<2;i++){
      const p=i?b:l,H=r.W[i?14:11],dx=H[12]-p.x,dz=H[14]-p.z;
      const vert=Math.sqrt(Math.max(.30,(.812*s)**2-dx*dx-dz*dz));
      drop=Math.max(drop,H[13]-(p.y??a.y+.086*s)-vert);
    }
    m.drop=damp(m.drop||0,clamp(drop,0,.119*s),drop>(m.drop||0)?36:15,dt);
    if(m.drop>.0001)for(let j=0;j<NJ;j++){r.W[j][13]-=m.drop*m.ik;r.skin(j);}
    for(let i=0;i<2;i++){
      const p=i?b:l,dir=a.yaw+.35*angDiff(a.yaw,p.yaw)+(i?-1:1)*.123;
      const H=M4.trs(p.x,p.y??a.y+.086*s,p.z,p.pitch,p.yaw,0,s);
      r.reach(H,m.ik,i?14:11,[Math.sin(dir),.06,Math.cos(dir)]);
    }
  },
  swing(a,m,W){
    const r=a.rig,t=clamp(a.t/a.dur,0,1),id=LIKE_[Bag.cur(a)?.k]||Bag.cur(a)?.k;
    const thrust=['mop','pole','spear'].includes(id),heavy=W?.heavy||a.bash,
      side=heavy?1:a.side?1:-1;
    const load=smooth(0,.195,t),hit=smooth(.195,.427,t),follow=smooth(.383,.615,t),recover=smooth(.58,1,t);
    const wind=load*(1-hit),release=hit*(1-recover),tail=follow*(1-recover),rush=smooth(.21,.40,t)*(1-smooth(.4,.71,t));
    m.arc={t,thrust,heavy,side,wind,release,tail,rush};
    const rot=side*((thrust?-.23:-.55)*wind+.15*release+(thrust?.1:.44)*tail);
    r.root(.045*side*(tail-wind),-.026-.055*wind-.068*rush-.026*tail,.093*rush-.049*wind+.028*tail)
      .r(J.hips,0,rot*.45,-.044*side*wind)
      .r(J.spine,-.137*wind+.211*rush+.115*tail,rot*.5,.085*side*(tail-wind))
      .r(J.chest,.036+.074*tail,rot*.61,.068*side*tail)
      .r(J.neck,-.056*rush,-rot*.48).r(J.head,-.062*tail,-rot*.44)
      .r(J.aR,-.45-(heavy?1.83:.79)*wind-.85*release,.28-.4*wind,-.33-.4*wind)
      .r(J.fR,-.7-.41*wind+.5*rush).r(J.hR,.23*release)
      .r(J.aL,-.45-.55*wind+.28*rush,-.24,.19+.25*rush)
      .r(J.fL,-.8-.3*wind+.2*rush);
    return 32;
  },
  shot(a){let m=this.states.get(a.rig);if(m){m.shotT=0;m.flip=m.flip===1?-1:1;}},
  weapon(a,m,D,dt,time){
    const r=a.rig,id=LIKE_[Bag.cur(a)?.k]||Bag.cur(a)?.k;
    const ok=id&&D&&IM[id]&&!a.npc&&!a.lean&&!(a.wave>0)&&['free','reload','swing'].includes(a.st);
    if(id!==m.weapon){m.weapon=id;m.equip=0;m.shotT=10;m.lastRecoil=0;}
    if((a.recoil||0)>.25+(m.lastRecoil||0))m.shotT=0;
    m.lastRecoil=a.recoil||0;
    m.shotT=Math.min(10,m.shotT+dt);
    m.mag=0;m.slide=0;m.breach=0;m.load=0;
    if(!ok)return;
    m.equip=Math.min(1,(m.equip||0)+dt*5.5);
    const sw=m.equip,A=m.aim,u=m.shotT;
    const s=m.scale,n=Math.sin(a.yaw),c=Math.cos(a.yaw);
    const H=r.W[J.hips], hip=[H[12],H[13]-.94*s,H[14]],
      base=M4.trs(...hip,0,a.yaw,0,s),arm=r.W[J.aR];
    const aim=(x,y,z,rx,ry,rz,f,pole=0)=>{
      const P=M4.mul(base,M4.trs(x,y,z,rx,ry,rz));
      r.reach(P,f,J.aR,[-c*(.36+pole)-.14*n,-1,n*(.36+pole)-.14*c]);
    };
    const bob=m.pulse*m.move,swing=m.move*Math.sin(TAU*m.ph-.46),turn=m.lean;
    const moving=m.run,br=Math.sin(time*1.91+m.id*.7);
    if(a.st==='swing'&&m.arc){
      const {heavy,side,wind,release,tail,rush,t,thrust}=m.arc;
      let x,y,z,rx,ry,rz;
      if(thrust){
        x=-.205-.079*wind+.092*release;y=1.045+.074*wind+.122*rush;
        z=.16-.21*wind+.32*rush;rx=-.12-.12*wind+.13*rush;
        ry=.17+.09*wind-.14*rush;rz=-.1;
      }else if(heavy){
        x=-.194-.173*wind+.164*release+.135*tail;
        y=1.017+.756*wind+.36*release-.327*tail;
        z=.254-.21*wind+.215*release-.193*tail;
        rx=-.48-1.58*wind+.215*release+.97*tail;ry=.16-.36*wind+.355*tail;rz=-.143-.194*wind;
      }else{
        x=-.174+side*(-.348*wind+.124*release+.39*tail);
        y=1.116+.318*wind+.135*release-.142*tail;
        z=.244-.205*wind+.214*release-.29*tail;
        rx=-.48-.286*wind+.203*release+.48*tail;
        ry=.17+side*(-1.34*wind+.195*release+1.19*tail);rz=-side*(.24+.44*rush+.25*tail);
      }
      // Keep the weapon on the wrist from anticipation through the damage frame.
      const blend=smooth(.755,1,t);
      if(heavy||thrust){
        aim(lerp(x,-.23,blend),lerp(y,1.015,blend),lerp(z,.155,blend),
          lerp(rx,thrust?-.34:-.69,blend),lerp(ry,thrust?.36:.1,blend),lerp(rz,-.12,blend),smooth(-.01,.145,t),.31);
      }else aim(x,y,z,rx,ry,rz,smooth(0,.145,t)*(1-blend),.31);
      return;
    }
    if(D.type==='melee'){
      const long=D.reach>1.65,heavy=D.heavy||long;
      if(heavy){
        const pole=id==='mop'||id==='spear'||id==='pole';
        aim(-.23-.028*swing,1.015+.044*moving+.022*bob,.155-.088*swing,
          (pole?-.34:-.69)-.26*moving+.127*swing,(pole?.36:.10)-.135*turn,-.12+.13*swing,sw*.94,.05);
      }
      return;
    }
    if(D.type!=='gun')return;
    const heavy=id==='coach',spray=D.steam||D.foam,rev=id==='revolver'||id==='sidearm',nailer=id==='nailgun';
    const kick=heavy?.235:rev?.254:nailer?.067:D.flame||spray?.019:.164;
    const life=heavy?.36:rev?.327:nailer?.145:.244,phase=u/life;
    const impulse=phase<1.3?smooth(0,.119,phase)*Math.exp(-3.37*Math.max(0,phase-.119))*(1-smooth(.74,1.3,phase))-.079*Math.sin(PI*smooth(.44,1,phase)):0;
    m.kick=kick*impulse;
    m.slide=smooth(0,.023,u)*(1-smooth(.029,.081,u));
    const pullback=impulse*(heavy?.088:nailer?.014:.039);
    // Keep the barrel referenced to the actual sight direction even as the
    // shoulders absorb the shot and the hips twist underneath them.
    const pitch=clamp(a.lp||0,-1.03,1.06),sight=clamp(a.lk||0,-.27,.27);
    const readiness=1-A,carry=(D.foam?.86:heavy?.46:.69)+.33*moving;
    const breath=(.006+.008*(1-(a.steady||0)))*br;
    const settle=.018*Math.sin(7.6*time+m.id)*(.2+.8*moving)*(1-(a.steady||0));
    const raise=heavy?.222:spray?.23:.433;
    let x=lerp(heavy?-.127:-.145,heavy?-.108:-.084,A)+.021*swing+.025*turn;
    let y=lerp(heavy?1.18:1.068,spray?1.23:1.463,A)+.021*moving+breath+.013*bob;
    let z=lerp(heavy?.192:.317,raise,A)-.058*moving-.033*swing*readiness;
    x+=raise*Math.sin(sight)*A;
    y+=raise*Math.sin(pitch)*A+.045*impulse;
    z+=raise*(Math.cos(pitch)-1)*A-pullback;
    let ry=lerp((heavy?.305:.17)-.16*turn+.09*swing,sight,A)+settle*.41+.025*impulse*(m.flip||1);
    let rx=-(spray?(HOLD[id].phi||0):PI/2)+carry*readiness-pitch*A-m.kick+.041*bob*readiness-.009*br+.014*swing+.059*m.acc*readiness;
    let rz=-.061-.17*readiness+.125*turn*readiness+.041*swing+settle+.058*impulse*(m.flip||1);
    if(spray){rx+=.27*readiness;x-=.09;}
    if(a.st==='reload'){
      const t=clamp(a.t/a.dur,0,1),ready=smooth(0,.192,t)*(1-smooth(.77,.997,t)),
        seat=Math.sin(PI*smooth(.545,.665,t)),close=Math.sin(PI*smooth(.73,.86,t));
      x=lerp(x,-.069,ready);z=lerp(z,.263,ready);y=lerp(y,1.268+.024*seat-.023*close,ready);
      ry=lerp(ry,-.28,ready);rx=lerp(rx,-PI/2-(heavy?.01:.37)+.097*close,ready);rz=lerp(rz,rev?-.77:heavy?-.31:-.48,ready);
      m.load=t;m.mag=smooth(.2,.34,t)*(1-smooth(.481,.636,t));
      m.breach=smooth(.084,.241,t)*(1-smooth(.675,.827,t));
      if(id==='pistol')m.slide=smooth(.737,.812,t)*(1-smooth(.812,.884,t));
    }
    y-=.16*(1-sw);rx+=.47*(1-sw);
    aim(x,y,z,rx,ry,rz,smooth(0,.72,sw),.19+moving*.12);
  },
  // Limit only discontinuities. The wrist follows the shortest rotational
  // arc, then a second two-link solve keeps the original arm lengths.
  follow(a,j,dt){
    const r=a.rig,m=this.states.get(r),H=r.W[j+2],left=j===J.aL;
    if(!m||!dt)return;
    const slot=left?'priorLeft':'priorRight';
    let last=m[slot];
    if(!['free','swing','reload','toss','shove','hurt'].includes(a.st)){
      m[slot]=null;return;
    }
    if(!last){m[slot]=new Float32Array(H);return;}
    const action=m.action||m.prev==='swing',S=r.s;
    const maxStep=(action?8.9:5.4)*S*dt;
    const dx=H[12]-last[12],dy=H[13]-last[13],dz=H[14]-last[14],dist=Math.hypot(dx,dy,dz);
    const dot=(last[0]*H[0]+last[1]*H[1]+last[2]*H[2]+last[4]*H[4]+last[5]*H[5]+last[6]*H[6]+last[8]*H[8]+last[9]*H[9]+last[10]*H[10])/(S*S);
    const maxTheta=Math.min(PI,(action?27:17)*dt),turn=dot<1+2*Math.cos(maxTheta);
    if(dist>maxStep||turn){
      const T=new Float32Array(H);
      if(turn){
        let x=0,y=0,z=0;
        for(let k=0;k<12;k+=4){
          x+=last[k+1]*H[k+2]-last[k+2]*H[k+1];
          y+=last[k+2]*H[k]-last[k]*H[k+2];
          z+=last[k]*H[k+1]-last[k+1]*H[k];
        }
        let L=Math.hypot(x,y,z);
        if(L<1e-5){
          for(let k=0;k<12;k+=4){
            x=last[k]+H[k];y=last[k+1]+H[k+1];z=last[k+2]+H[k+2];
            L=Math.hypot(x,y,z);if(L>.001)break;
          }
        }
        x/=L||1;y/=L||1;z/=L||1;
        const c=Math.cos(maxTheta),s=Math.sin(maxTheta);
        for(let k=0;k<12;k+=4){
          const X=last[k],Y=last[k+1],Z=last[k+2],p=(1-c)*(x*X+y*Y+z*Z);
          T[k]=X*c+(y*Z-z*Y)*s+x*p;
          T[k+1]=Y*c+(z*X-x*Z)*s+y*p;
          T[k+2]=Z*c+(x*Y-y*X)*s+z*p;
        }
      }
      if(dist>maxStep){
        const f=maxStep/dist;
        T[12]=last[12]+dx*f;T[13]=last[13]+dy*f;T[14]=last[14]+dz*f;
        const B=r.W[j],E=r.W[j+1];
        const old=last.elbow||E;
        // Use the current bend plane, biased toward the last solved elbow.
        const elbow=[0,1,2].map(i=>.63*old[i+12]+.37*E[i+12]-B[i+12]);
        r.reach(T,1,j,elbow);
      }else{H.set(T);r.skin(j+2);}
    }
    if(!last.elbow)last.elbow=new Float32Array(16);
    last.elbow.set(r.W[j+1]);last.set(H);
  },
  support(a,id,dt){
    const r=a.rig,m=this.states.get(r);
    if(!m||!id||!m.load||a.st!=='reload')return;
    const t=m.load,S=r.s,hand=r.W[J.hR],gun=M4.mul(hand,holdM[id]);
    const pivot=id==='coach'||id==='revolver'||id==='sidearm';
    const back=smooth(.239,.4,t)*(1-smooth(.414,.592,t));
    const rack=id==='pistol'?smooth(.65,.74,t)*(1-smooth(.83,.927,t)):0;
    const low=(id==='nailgun'?-.119:-.087)-m.mag*.061;
    const q=PUMPS.has(id)?M4.pt(gun,.046,-.030+.020*Math.sin(t*44),.070):M4.pt(gun,.061,pivot?.035:lerp(low,.053,rack),pivot?.006:lerp(.002,-.044,rack));
    const waist=r.joint(J.hips,.24,.067,.084);
    for(let i=0;i<3;i++)q[i]=lerp(q[i],waist[i],back);
    const M=M4.trs(q[0],q[1],q[2],-.9-.38*rack+.61*back,a.yaw-.7,.22,S);
    const contact=smooth(.014,.144,t)*(1-smooth(.824,1,t));
    r.reach(M,contact,J.aL,[Math.cos(a.yaw)*.5,-1,-Math.sin(a.yaw)*.5]);
  },
  drawWeapon(a,sc){
    const id=a.inH,part=weaponParts[id],W=a.rig.W[J.hR],m=this.states.get(a.rig);
    if(!m||!part){sc.items.push({mesh:itemMesh(id,1),m:W,keep:1});return;}
    const base=M4.mul(W,holdM[id]);
    for(const k of Object.keys(part)){
      let matrix=base; if(k==='head'&&gaffOut_(a))continue;
      if(k==='barrel'&&m.breach){
        const hinge=M4.mul(M4.trs(0,.022,.032,.64*m.breach),M4.trs(0,-.022,-.032));
        matrix=M4.mul(base,hinge);
      }else if(k==='drum'){
        const rot=Math.PI/3*smooth(0,.11,m.shotT)+1.18*m.load;
        matrix=M4.mul(base,M4.mul(M4.trs(.048*m.breach,.042,0,0,0,rot),M4.trs(0,-.042,0)));
      }else if(k==='slide')matrix=M4.mul(base,M4.trs(0,0,-.036*m.slide));
      else if(k==='pump')matrix=M4.mul(base,M4.trs(0,0,-.068*pumped(m.shotT)));
      else if(k==='mag'&&m.mag){
        const leave=smooth(.32,.4,m.load)*(1-smooth(.427,.553,m.load));
        const M=M4.trs(.015*m.mag,-.107*m.mag,-.035*m.mag);
        matrix=M4.mul(base,M);
        const palm=a.rig.joint(J.hL,-.04,-.055,0);
        for(let i=0;i<3;i++)matrix[12+i]=lerp(matrix[12+i],palm[i],leave);
      }
      sc.items.push({mesh:mesh('moving_'+id+'_'+k,()=>{const b=new MB();part[k](b);return b;}),m:matrix,keep:1});
    }
  },
  impact(f,d,y,o){
    if(f.ty!=='walker'&&f.ty!=='wick')return;
    const side=d[0]*Math.cos(f.yaw)-d[1]*Math.sin(f.yaw),front=d[0]*Math.sin(f.yaw)+d[1]*Math.cos(f.yaw);
    this.hits.set(f,{side,front,high:clamp((y-f.y-1.12)/.51,0,1),power:o.heavy?1.4:o.crit?1.22:o.shove?.86:.69,time:G.time});
  },
  infected(f,m,dt,t,k){
    const r=f.rig,T=r.tgt,id=m.id,sg=m.bad,z=f.st,time=f.t||0;
    const seed=id*2.047,base=(id*73%13)/13, twitch=Math.sin(t*(.86+.12*base)+seed);
    const hit=this.hits.get(f);
    m.stand=!f.crawl&&!f.hop&&['idle','chase','wind','strike','bang','stagger','grab','cross','flee0'].includes(z);
    if(!m.stand){
      if(f.crawl&&!['down','dead','slump'].includes(z)){
        const pull=Math.sin(f.ph*1.4+.64)*m.move;
        r.r(J.spine,.054*pull,.082*pull).r(J.head,-.1+.077*pull,0,-.08*sg)
          .r(J.fL,-.32*Math.max(0,pull)).r(J.fR,.32*Math.min(0,pull))
          .root(.045*pull,.028*Math.abs(pull),.052*pull);
      }
      if((z==='dead'||z==='down')&&!f.crawl&&!r.first&&time<.8&&Math.abs(f.fall)===1){
        // Knees release before the weight of the chest reaches the floor.
        const floor=smooth(.12,.585,time),buck=smooth(0,.166,time)*(1-smooth(.181,.61,time));
        const body=smooth(.047,.543,time),bounce=Math.sin(PI*smooth(.55,.74,time));
        T[NJ*3+1]=-.832*floor-.245*buck+.026*bounce;
        T[NJ*3+3]*=body;
        T[NJ*3+5]=sg*(.17*buck-.046*bounce);
        r.r(J.sL,1.09*buck).r(J.sR,.82*buck).r(J.tL,-.75*buck).r(J.tR,-.47*buck)
         .r(J.spine,.18*buck,sg*.19*buck).r(J.neck,.29*buck-.115*bounce)
         .r(J.head,buck*.22,-.17*sg*buck).r(J.aL,-.92*buck).r(J.aR,-.6*buck);
        return 23;
      }
      return k;
    }
    const drag=m.roll*sg,go=m.move,Y=m.wave*m.active,load=Math.max(0,drag)*go,
      surge=Math.max(0,-drag)*go,torque=m.lean,lean=clamp(f.lean||0,0,1),
      swing=Math.sin(TAU*m.ph-.43)*go,breath=Math.sin(t*(1.34+.25*base)+seed);
    const wind=z==='wind'?smooth(0,.49,time):0;
    const reach=z==='strike'?smooth(0,.164,time)*(1-smooth(.305,.758,time)):0;
    const lift=z==='strike'?1-smooth(0,.18,time):wind;
    const miss=z==='strike'?Math.sin(PI*smooth(.213,.805,time)):0;
    const charge=reach+.48*miss,grip=z==='grab'?1:0;
    const lapse=z==='stagger'?Math.sin(PI*clamp(time/(f.dur||.5),0,1)):0;
    const awake=z==='chase'||z==='cross'?1:0;
    const tg=f.tg||f.grab;
    const gaze=tg&&Number.isFinite(tg.x)?clamp(angDiff(f.yaw,Math.atan2(tg.x-f.x,tg.z-f.z)),-.81,.81):0;
    const q=(t*(.216+.059*base)+.732*id)%1,jerk=smooth(.41,.434,q)*(1-smooth(.445,.567,q));
    const alive=(1-lean)*(1-lapse),drive=alive*(1-.76*grip),stalk=awake*alive;
    // Weight settles over the weak knee and the opposite shoulder lags behind it.
    const o=NJ*3;
    T[o]=-.047*swing+.029*sg*load+.016*twitch;
    T[o+1]=-.045-.043*load-.013*m.pulse*go-.024*base-.058*lift-.062*charge-.057*lapse;
    T[o+2]=.049*surge-.037*load-.053*lift+.105*reach+.034*grip;
    T[o+5]=-.067*swing+.045*sg*load+.06*torque;
    this.target(r,J.hips,0,.143*Y-.183*torque+.083*sg*(reach-lift),-.026*swing);
    if(z==='idle'||z==='chase'||z==='cross'||z==='strike'||z==='wind'||z==='grab'){
      if(f.ty==='walker'){
        const lurch=.093*load+.035*surge+.026*breath-.22*lift+.248*reach+.186*miss;
        this.target(r,J.spine,.129+.15*base+lurch+.076*stalk+.151*grip,-.12*Y+.22*sg*(charge-lift),.097*sg+.081*swing+.038*torque,alive);
        this.target(r,J.chest,.086+.044*breath+.04*load+.083*charge-.118*lift,-.174*Y+.115*torque+.081*twitch,.07*sg*surge-.045*swing,alive);
        if(!(f.hk>.01)){
          this.target(r,J.neck,.084-.146*stalk-.17*reach-.097*load+.084*breath,.27*gaze+.113*Y+.14*torque,-.132*sg-.125*swing,alive);
          this.target(r,J.head,.156-.154*stalk+.062*twitch-.238*jerk-.12*reach+.17*grip+.09*miss,
            .37*gaze+.11*twitch+.12*Y+.193*sg*jerk,sg*(.154+.11*base-.363*jerk)+.113*swing,alive);
        }
        for(const side of [1,-1]){
          const lead=side===sg?1:0,wave=Math.cos(TAU*m.ph-.47-side*.17)*m.active*side;
          const search=(.27+.63*lead+.18*base)*stalk,hold=smooth(0,.215,time)*grip;
          const tension=lead?lift*.89:lift*.43;
          const arm=-.147-search-.267*wave+.084*breath-.37*tension-(lead?1.83:1.52)*reach-1.24*grip;
          this.target(r,side>0?5:8,arm,-side*(.06+.117*reach+.25*hold)+.092*wave,side*(.132+.122*load+.29*tension+.138*miss),alive);
          this.target(r,side>0?6:9,-.295-.19*lead-.136*wave-.67*tension+.26*reach-.43*hold,side*.066*wave,side*.08*load,alive);
          this.target(r,side>0?7:10,.46+.145*Math.sin(2.84*t+id+side)+.139*swing-.477*reach-.239*tension-.34*hold,
            .17*wave+side*.105,.094*breath+.195*side*jerk,alive);
        }
        if(grip)r.r(J.spine,.063*Math.sin(8*t+id)).r(J.neck,.124*Math.cos(t*9),.25*sg);
      }else{
        r.r(J.spine,.082*load,-.11*Y,.061*swing).r(J.neck,-.11*load,.11*Y).r(J.hL,.17*breath).r(J.hR,-.21*breath);
      }
    }
    if(hit){
      const age=G.time-hit.time;
      if(age>.56)this.hits.delete(f);
      else{
        const u=hit.power*smooth(-.016,.053,age)*(1-smooth(.08,.394,age));
        const echo=hit.power*Math.sin(PI*smooth(.15,.54,age));
        const a=hit.side,b=hit.front;
        r.r(J.chest,b*(.321*u-.077*echo),-.252*a*u,-a*.361*u)
         .r(J.spine,b*.132*u,sg*.132*u,-.135*a*u)
         .r(J.head,b*(.164+.31*hit.high)*u-.113*b*echo,-a*.24*u,-.184*a*u)
         .r(J.aL,.23*u,0,.28*u).r(J.aR,.34*u,0,-.25*u);
        k=29;
      }
    }
    return Math.max(k,z==='strike'?26:z==='wind'?15:12);
  }
};
