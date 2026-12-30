/* ---------- items ---------- */
const ITEMS = {
  pistol: { n: 'Port pistol', type: 'gun', mag: 12, ammo: 'mag', dmg: 27, rate: .46, range: 13, d: 'Twelve rounds. Wait for the ring to close before you fire.' },
  linegun: { n: 'Line-thrower', type: 'gun', mag: 4, ammo: 'cart', dmg: 125, rate: 1.15, range: 8, heavy: 1, d: 'Throws a rescue line to a ship. Up close it throws much more than that.' },
  flaregun: { n: 'Flare pistol', type: 'gun', mag: 1, ammo: 'flares', dmg: 70, rate: .9, range: 10, burn: 1, d: 'One flare at a time. What burns does not get up again.' },
  boathook: { n: 'Boat hook', type: 'melee', dmg: 32, reach: 2.0, dur: 0, rate: .82, d: 'Long reach, steady hands.' },
  wrench: { n: 'Pipe wrench', type: 'melee', dmg: 40, reach: 1.45, dur: 0, rate: .74, d: 'Heavy enough to argue with.' },
  axe: { n: 'Fire axe', type: 'melee', dmg: 72, reach: 1.6, dur: 26, rate: 1.0, heavy: 1, d: 'Ends things. The haft is cracked and will not last.' },
  knife: { n: 'Rigging knife', type: 'melee', dmg: 20, reach: 1.3, dur: 40, rate: .5, d: 'For rope, mostly.' },
  fieldkit: { n: 'Field kit', type: 'kit', d: 'Mixes a bottle of iodine salts. Needs a while between batches.' },
  mag: { n: 'Pistol rounds', type: 'ammo', d: 'Fits the port pistol.', stack: 1 }, cart: { n: 'Line cartridges', type: 'ammo', d: 'Fits the line-thrower.', stack: 1 }, flares: { n: 'Flares', type: 'ammo', d: 'Fits the flare pistol.', stack: 1 },
  gauze: { n: 'Gauze', type: 'heal', hp: 35, d: 'Closes a wound. Goes further soaked in iodine.' }, kit: { n: 'First-aid box', type: 'heal', hp: 100, d: 'Everything you need for once.' }, dressing: { n: 'Iodine dressing', type: 'heal', hp: 60, bl: 9, d: 'Heals, and slows the bloom under the skin.' },
  salt: { n: 'Iodine salts', type: 'heal', bl: 7, d: 'Knocks the bloom back a little.' }, suppressant: { n: 'Suppressant', type: 'heal', bl: 38, hold: 150, d: 'Pushes the bloom back and holds it for a while.' },
  card: { n: 'Staff card', type: 'key', d: 'Opens the staff door in the waiting hall.' }, fuse: { n: 'Main fuse', type: 'key', d: 'For the breaker panel in the staff corridor.' }, badge: { n: 'Vet badge', type: 'key', d: 'Opens the veterinary lab.' }, cutter: { n: 'Bolt cutter', type: 'key', d: 'For the chain on the pump-room door.' },
  antigen: { n: 'Coral antigen', type: 'key', d: 'Half of something useful. The lab has a centrifuge.' }, saline: { n: 'Saline ampoule', type: 'key', d: 'Half of something useful. The lab has a centrifuge.' }, tape: { n: 'Rigger’s tape', type: 'tape', d: 'Binds a cracked haft. Good for one weapon.' }
};
const KIT = {
  odalys: { hp: 115, bloom: 4, own: ['boathook', 0], inv: [['gauze', 1]], aim: .9, strong: 1.35, skill: 'Braces, hauls and shoves harder than anyone. Never loses her boat hook. Wears gloves.' },
  teodor: { hp: 85, bloom: 1, own: ['fieldkit', 0], inv: [['knife', 40], ['kit', 1]], aim: .9, med: 1.5, slow: .75, skill: 'Remedies work better in his hands, he mixes iodine salts, and the bloom takes him slowly.' },
  wren: { hp: 100, bloom: 5, own: ['pistol', 12], inv: [['mag', 12]], aim: 1.55, skill: 'Steadies her aim fast, so shots crack coral for good. Carries the port pistol.' },
  gus: { hp: 110, bloom: 7, own: ['wrench', 0], inv: [['tape', 1]], aim: .85, scale: 1.02, pick: 1, skill: 'Opens the lab lock and the pump-room chain with no key, if you buy him the time.' }
};
const DIFF = { calm: { n: 'Calm', dmg: .6, bloom: .6, foe: .8, boss: .7, rise: .3, more: 0, ammo: 1.4 }, standard: { n: 'Rough', dmg: 1, bloom: 1, foe: 1, boss: 1, rise: .5, more: 1, ammo: 1 }, storm: { n: 'Storm', dmg: 1.35, bloom: 1.4, foe: 1.25, boss: 1.25, rise: .72, more: 2, ammo: .75 } };

/* ---------- state ---------- */
let G = null; const Mesh = {};
const mesh = (k, f) => Mesh[k] || (Mesh[k] = R3.gl ? R3.mesh((() => { const r = f(); return r instanceof MB ? r : (() => { throw new Error('mesh ' + k); })(); })()) : {});
const itemMesh = (k, held) => mesh((held ? 'h_' : 'w_') + k, () => { const b = new MB(); (held ? IM : PM)[k](b); return b; });
const alive = a => a.st !== 'gone', able = a => a.st !== 'gone' && a.st !== 'down', here = o => o.room === G.room;
const near = v => 1 / (1 + v * v * .02);
const sfx = (k, o, v = 1) => { if (!o) return Snd.play(k, v); if (o.room === G.room) Snd.play(k, v * near(dist2(o, G.pl))); };

function newPerson(id, ctl) {
  const c = CAST[id], k = KIT[id]; return { person: 1, id, c, k, ctl, x: 0, y: 0, z: 0, yaw: 0, room: 'hall', hp: k.hp, mhp: k.hp, bloom: k.bloom, st: 'free', t: 0, inv: [0, 1, 2, 3].map(i => k.inv[i] ? { k: k.inv[i][0], n: k.inv[i][1] } : null), own: { k: k.own[0], n: k.own[1] }, eq: 'own', cool: 0, ifr: 0, hold: 0, ph: 0, sp: 0, steady: 0, recoil: 0, order: 'follow', kitT: 0, think: rr(0, .4), say: null, saidT: {}, kills: 0, help: 0, rig: new Rig(k.scale || 1) };
}
const FOE = {
  drowned: { hp: 88, r: .30, reach: 1.02, dmg: 13, bl: 1.6, n: 'Drowned' }, clatter: { hp: 22, r: .24, reach: .55, dmg: 7, bl: 1.1, n: 'Clatter' }, piling: { hp: 820, r: .52, reach: 2.1, dmg: 30, bl: 3, n: 'The Piling' }
};
let foeId = 1;
function newFoe(ty, room, x, z, o = {}) {
  const d = FOE[ty], f = Object.assign({ foe: 1, ty, id: foeId++, room, x, y: 0, z, yaw: rnd() * TAU, hp: d.hp * (ty === 'piling' ? DIFF[G.diff].boss : DIFF[G.diff].foe), st: 'idle', t: 0, ph: rnd() * 9, sp: 0, v: Math.floor(rnd() * 6), pace: rr(.55, 1.05) * (G.diff === 'storm' ? 1.15 : 1), rises: 0, think: rnd(), cool: 0, hurtT: 0, grow: 1, kx: 0, kz: 0, poise: 0, moan: rr(1, 8), alert: 0 }, o); f.mhp = f.hp; f.rig = ty === 'clatter' ? new ClatterRig() : new Rig(ty === 'piling' ? 1.5 : 1); G.foes.push(f); return f;
}
const drop = (room, x, z, k, n = 1, y = 0, id) => { const it = { room, x, y, z, k, n, ry: rnd() * TAU, id: id || 'd' + (foeId++), t: 0 }; G.items.push(it); return it; };

/* ---------- bag ---------- */
const Bag = {
  cur: a => a.eq === 'own' ? a.own : a.inv[a.eq], def(a) { const i = this.cur(a); return i ? ITEMS[i.k] : null; },
  free: a => a.inv.indexOf(null), find: (a, k) => a.inv.findIndex(i => i && i.k === k),
  add(a, k, n) { const D = ITEMS[k]; if (D.stack) { const s = this.find(a, k); if (s >= 0) { a.inv[s].n += n; return true; } } const f = this.free(a); if (f < 0) return false; a.inv[f] = { k, n }; return true; },
  take(a, i) { const it = a.inv[i]; a.inv[i] = null; if (a.eq === i) a.eq = 'own'; return it; },
  pick(a, it) { if (!this.add(a, it.k, it.n)) return false; G.items.splice(G.items.indexOf(it), 1); G.got[it.id] = 1; sfx('pick', a); return true; },
  ammoFor(a, w) { const D = ITEMS[w.k]; return a.inv.reduce((s, i) => s + (i && i.k === D.ammo ? i.n : 0), 0); },
  reload(a) { const w = this.cur(a), D = w && ITEMS[w.k]; if (!D || D.type !== 'gun') return; for (let i = 0; i < 4 && w.n < D.mag; i++) { const q = a.inv[i]; if (q && q.k === D.ammo) { const t = Math.min(D.mag - w.n, q.n); w.n += t; q.n -= t; if (q.n <= 0) a.inv[i] = null; } } },
  /* returns true if used up */
  use(a, i) {
    const it = i === 'own' ? a.own : a.inv[i]; if (!it || !alive(a)) return; const D = ITEMS[it.k];
    if (D.type === 'gun' || D.type === 'melee') { a.eq = i; sfx('ui', a); return; }
    if (D.type === 'kit') { if (a.kitT > 0) return UI.toast(`The field kit needs ${Math.ceil(a.kitT)} more seconds.`); if (this.add(a, 'salt', 1)) { a.kitT = 110; sfx('use', a); if (a.ctl === 'player') UI.toast('Mixed a bottle of iodine salts.'); } else UI.toast('No room in your bag.'); return; }
    if (D.type === 'heal') { if (a.st !== 'free' && a.st !== 'down') return; if (D.hp && !D.bl && a.hp >= a.mhp) return UI.toast('You are not hurt.'); this.heal(a, a, it); a.inv[i] = null; return true; }
    if (D.type === 'tape') { const w = [this.cur(a), ...a.inv].find(q => q && ITEMS[q.k].dur && q.n < ITEMS[q.k].dur); if (!w) return UI.toast('Nothing here needs mending.'); w.n = ITEMS[w.k].dur; a.inv[i] = null; sfx('use', a); return UI.toast(`Bound the ${ITEMS[w.k].n.toLowerCase()}. It will hold.`); }
    if (D.type === 'ammo') { const w = [a.own, ...a.inv].find(q => q && ITEMS[q.k].ammo === it.k); if (!w) return UI.toast('You have nothing that takes these.'); a.eq = w === a.own ? 'own' : a.inv.indexOf(w); if (a.st === 'free') Act.reload(a); return; }
    UI.toast(D.d);
  },
  heal(by, a, it) { const D = ITEMS[it.k], m = by.k.med || 1; if (D.hp) { a.hp = Math.min(a.mhp, a.hp + D.hp * m); } if (D.bl) a.bloom = Math.max(0, a.bloom - D.bl * m); if (D.hold) a.hold = Math.max(a.hold, D.hold); if (a.st === 'down' && D.hp) { a.st = 'free'; a.t = 0; a.ifr = 1.5; } sfx('use', a); Fx.mist(a.x, 1.1, a.z, [.5, .95, .85], 8, a.room); },
  combine(a, i, j) { const A = a.inv[i], B = a.inv[j]; if (!A || !B) return false; const s = [A.k, B.k].sort().join('+'); if (s === 'gauze+salt') { a.inv[i] = null; a.inv[j] = { k: 'dressing', n: 1 }; sfx('use', a); return true; } if (A.k === B.k && ITEMS[A.k].stack) { B.n += A.n; a.inv[i] = null; return true; } if (s === 'antigen+saline') UI.toast('They need spinning together. There is a centrifuge in the lab.'); return false; }
};
/* who, in reach of the player, is carrying this? */
const holder = k => G.party.find(a => able(a) && a.room === G.room && Bag.find(a, k) >= 0);
const spend = k => { const a = holder(k); if (!a) return null; Bag.take(a, Bag.find(a, k)); return a; };

/* ---------- particles and marks ---------- */
const Fx = {
  p: [], marks: [], shake: 0,
  add(o) { if (this.p.length < 900) this.p.push(Object.assign({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, s: .05, gs: 0, c: [1, 1, 1], a: 1, k: 0, l: 1, t: 0, dr: 0, room: G.room, rot: rnd() * 6 }, o)); },
  spray(x, y, z, dx, dz, n, room, glow) { for (let i = 0; i < n; i++) { const s = rr(.6, 3.4); this.add({ x, y, z, vx: dx * s + rr(-1, 1), vy: rr(.2, 2.6), vz: dz * s + rr(-1, 1), g: 9, s: rr(.012, .035), c: rnd() < .35 ? [2.2, .7, .35] : [.10, .20, .19], a: .9, k: rnd() < .35 ? 0 : 2, l: rr(.35, .7), room }); } if (glow) this.add({ x, y, z, s: .3, gs: 1.2, c: [1.6, .6, .3], a: .5, k: 0, l: .14, room }); this.mist(x, y, z, [.12, .22, .22], 3, room); },
  mist(x, y, z, c, n, room, s = .16) { for (let i = 0; i < n; i++) this.add({ x: x + rr(-.15, .15), y: y + rr(-.15, .15), z: z + rr(-.15, .15), vx: rr(-.3, .3), vy: rr(.05, .5), vz: rr(-.3, .3), s: s * rr(.7, 1.3), gs: .35, c, a: .4, k: 2, l: rr(.5, 1.1), room, dr: 1.5 }); },
  flash(x, y, z, room) { this.add({ x, y, z, s: .16, gs: 1, c: [6, 4, 2], a: 1, k: 3, l: .07, room }); this.mist(x, y, z, [.35, .33, .3], 3, room, .07); G.flashT = .07; G.flashP = [x, y, z]; },
  mark(x, z, room, r = rr(.35, .7)) { this.marks.push({ x, z, r, room, c: [rnd(), rnd()], t: 0 }); if (this.marks.length > 60) this.marks.shift(); },
  step(dt) { for (let i = this.p.length - 1; i >= 0; i--) { const p = this.p[i]; p.t += dt; if (p.t > p.l) { this.p.splice(i, 1); continue; } p.vy -= p.g * dt; const f = Math.exp(-p.dr * dt); p.vx *= f; p.vz *= f; p.vy *= f; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.s += p.gs * dt; if (p.g && p.y < .02) { p.y = .02; p.vx *= .3; p.vz *= .3; p.vy = 0; } } for (const m of this.marks) m.t += dt; this.shake *= Math.exp(-7 * dt); },
  pack(room, extra) {
    const d = R3.pdata; let n = 0; const put = (x, y, z, s, c, a, vx, vy, vz, k) => { if (n >= 2990) return; const o = n++ * 12; d[o] = x; d[o + 1] = y; d[o + 2] = z; d[o + 3] = s; d[o + 4] = c[0]; d[o + 5] = c[1]; d[o + 6] = c[2]; d[o + 7] = a; d[o + 8] = vx; d[o + 9] = vy; d[o + 10] = vz; d[o + 11] = k; };
    for (const m of this.marks) if (m.room === room) put(m.x, .012, m.z, m.r * smooth(0, .8, m.t), [.012, .030, .030].map((v, i) => v + (i < 2 ? m.c[i] * .004 : 0)), .82, 0, 0, 0, 4);
    for (const p of this.p) if (p.room === room) { const f = 1 - p.t / p.l; if (p.k === 1) put(p.x, p.y, p.z, p.s, p.c, p.a * f, p.vx * .03, p.vy * .03, p.vz * .03, 1); else put(p.x, p.y, p.z, p.s, p.c, p.a * Math.min(1, f * 2), p.rot, 0, 0, p.k); }
    if (extra) extra(put); return n;
  }
};

/* ---------- people: shared actions ---------- */
const Act = {
  set(a, st, o) { a.st = st; a.t = 0; a.did = 0; if (o) Object.assign(a, o); },
  reload(a) { const w = Bag.cur(a), D = w && ITEMS[w.k]; if (a.st !== 'free' || !D || D.type !== 'gun' || w.n >= D.mag) return; if (!Bag.ammoFor(a, w)) { if (a.ctl === 'player') UI.toast(`No ${ITEMS[D.ammo].n.toLowerCase()} left.`); return; } this.set(a, 'reload', { dur: D.mag === 1 ? .9 : 1.35 }); sfx('reload', a); },
  fire(a, tg) {
    const w = Bag.cur(a), D = w && ITEMS[w.k]; if (!D || D.type !== 'gun' || a.cool > 0 || a.st !== 'free') return; if (w.n <= 0) { a.cool = .3; sfx('dry', a); if (Bag.ammoFor(a, w)) this.reload(a); return; }
    w.n--; a.cool = D.rate; a.recoil = 1; G.stats.shots += a.ctl === 'player' ? 1 : 0; sfx(D.burn ? 'flare' : D.heavy ? 'line' : 'shot', a, a.ctl === 'player' ? 1 : .7);
    const f = [Math.sin(a.yaw), Math.cos(a.yaw)], mx = a.x + f[0] * .75 - f[1] * .1, mz = a.z + f[1] * .75 + f[0] * .1; Fx.flash(mx, 1.4, mz, a.room); if (here(a)) Fx.shake = Math.max(Fx.shake, D.heavy ? .9 : .28); noiseAt(a, 9);
    if (tg && tg.st !== 'dead' && Math.abs(angDiff(a.yaw, Math.atan2(tg.x - a.x, tg.z - a.z))) < .5) {
      const d = dist2(a, tg), s = a.steady, hitC = clamp(1.12 - d * .055 * (1.15 - s), .25, 1), S_ = Stage.get(a.room);
      if (rnd() < hitC && d < D.range + 3 && Stage.sight(S_, a.x, a.z, tg.x, tg.z)) { const crit = s > .94 && !D.heavy; hurtFoe(tg, D.dmg * (.72 + .5 * s) * (crit ? 1.9 : 1) * (D.heavy ? clamp(1.5 - d * .13, .45, 1.2) : 1), a, { crit, heavy: D.heavy, burn: D.burn, gun: 1 }); }
      if (D.heavy) for (const o of G.foes) if (o !== tg && o.room === a.room && dist2(a, o) < 3 && Math.abs(angDiff(a.yaw, Math.atan2(o.x - a.x, o.z - a.z))) < .45) hurtFoe(o, D.dmg * .55, a, { heavy: 1, gun: 1 });
      Fx.add({ x: (mx + tg.x) / 2, y: 1.35, z: (mz + tg.z) / 2, vx: (tg.x - mx) * 16, vz: (tg.z - mz) * 16, vy: 0, s: .012, c: D.burn ? [5, 1.6, .5] : [3, 2.4, 1.6], k: 1, l: .05, room: a.room });
    }
    a.steady = D.heavy ? 0 : .25;
  },
  strike(a) {
    if (a.st !== 'free' || a.cool > 0) return; const D = Bag.def(a), dn = nearestFoe(a, 1.35, f => f.st === 'down');
    const up = nearestFoe(a, 2.6, f => f.st !== 'down'); if (dn && (!up || dist2(a, up) > 1.6)) { a.yaw = Math.atan2(dn.x - a.x, dn.z - a.z); return this.set(a, 'stomp', { dur: .7, tg: dn }); }
    if (up) a.yaw = Math.atan2(up.x - a.x, up.z - a.z); if (D && D.type === 'melee') { this.set(a, 'swing', { dur: D.rate, side: !a.side }); sfx('swing', a); } else this.shove(a);
  },
  shove(a) { if (a.st !== 'free') return; const up = nearestFoe(a, 1.8, f => f.st !== 'down'); if (up) a.yaw = Math.atan2(up.x - a.x, up.z - a.z); this.set(a, 'shove', { dur: .55 }); sfx('swing', a, .6); },
  help(a, b) { this.set(a, 'help', { dur: 2.4 / (a.k.strong || 1), tg: b }); a.yaw = Math.atan2(b.x - a.x, b.z - a.z); },
  work(a, dur, done, o) { this.set(a, 'work', Object.assign({ dur, done, pose: 'use', loop: null }, o)); }
};
const nearestFoe = (a, r, ok) => { let b = null, bd = r; for (const f of G.foes) { if (f.room !== a.room || f.st === 'dead' || (ok && !ok(f))) continue; const d = dist2(a, f) - FOE[f.ty].r * .5; if (d < bd) { bd = d; b = f; } } return b; };
const noiseAt = (a, r) => { for (const f of G.foes) if (f.room === a.room && (f.st === 'idle' || f.st === 'slump') && dist2(a, f) < r) f.alert = Math.max(f.alert, .4 + rnd() * .8); };
const threat = a => G.foes.some(f => f.room === a.room && !['dead', 'down', 'idle', 'slump'].includes(f.st) && dist2(a, f) < 7);

function hurtFoe(f, dmg, by, o = {}) {
  if (f.st === 'dead') return; const d = [f.x - by.x, f.z - by.z], l = hyp(...d) || 1; d[0] /= l; d[1] /= l; const low = f.ty === 'clatter' || f.st === 'down', y = low ? .2 : f.ty === 'piling' ? 1.9 : o.crit ? 1.6 : 1.3;
  Fx.spray(f.x - d[0] * .15, y, f.z - d[1] * .15, d[0], d[1], o.heavy ? 16 : 9, f.room, o.crit || o.heavy); sfx(o.crit || (o.heavy && !o.gun) ? 'crack' : 'hit', f); f.hurtT = .12; if (here(f)) { G.stop = Math.max(G.stop, o.heavy ? .07 : o.crit ? .09 : .035); if (by.ctl === 'player') Fx.shake = Math.max(Fx.shake, o.heavy ? .5 : .22); }
  if (f.ty === 'piling') { f.hp -= dmg * (o.steam ? 1 : o.crit ? 1 : .85); f.poise += dmg; if (f.st === 'idle') f.alert = 1; if (f.hp <= 0) return killFoe(f, by, true); if (f.poise > 230) { f.poise = 0; f.st = 'stagger'; f.t = 0; f.dur = o.steam ? 4.5 : 2; sfx('roar', f); } return; }
  if (o.burn) f.burn = 6; if (f.st === 'down') { f.fin = (f.fin || 0) + dmg; if (f.fin > 34 || o.heavy || o.burn) killFoe(f, by, true); return; }
  f.hp -= dmg; const k = o.heavy ? 3.4 : o.shove ? 2.6 * (by.k ? by.k.strong || 1 : 1) : 1.1; f.kx = d[0] * k; f.kz = d[1] * k; if (f.grab) release(f);
  if (f.hp <= 0) return killFoe(f, by, o.crit || o.heavy || o.burn || f.ty === 'clatter'); if (f.st !== 'stagger' || o.heavy) { const big = o.heavy || o.shove || o.crit || f.st === 'wind' || rnd() < .45; if (big) { f.st = 'stagger'; f.t = 0; f.dur = o.heavy ? 1.1 : o.shove ? .95 : .5; } else if (f.st === 'idle' || f.st === 'slump') f.alert = .1; }
}
function killFoe(f, by, clean) {
  if (f.grab) release(f); const D = DIFF[G.diff], again = !clean && f.rises < 2 && rnd() < D.rise * (f.rises ? .5 : 1); f.t = 0; f.kx *= .5; f.kz *= .5; f.fall = rnd() < .5 ? 1 : -1;
  if (f.ty === 'piling') { f.st = 'dead'; G.flags.piling = 'dead'; G.stats.piling = 1; sfx('roar', f); G.stats.kills++; if (by) by.kills++; Fx.shake = 1; Script.on('pilingDead'); return; }
  if (again) { f.st = 'down'; f.dur = rr(11, 20); f.fin = 0; } else { f.st = 'dead'; G.stats.kills++; if (by && by.person) by.kills++; if (clean && f.ty === 'drowned') sfx('crack', f, .8); }
  sfx('fall', f); setTimeout0(() => Fx.mark(f.x, f.z, f.room), .5);
}
const release = f => { const a = f.grab; f.grab = null; if (a && a.st === 'held') { a.st = 'free'; a.t = 0; a.ifr = .9; a.by = null; } };
/* tiny scheduler on game time */
const setTimeout0 = (fn, t) => G.later.push({ fn, t: G.t + t });

function hurtPerson(a, dmg, bl, from, o = {}) {
  if (!able(a) || (a.ifr > 0 && !o.force) || G.godmode) return false; const D = DIFF[G.diff]; a.hp -= dmg * D.dmg * (a.ctl === 'ai' ? .72 : 1); a.bloom = Math.min(100, a.bloom + (a.hold > 0 ? bl * .25 : bl) * D.bloom * (a.k.slow || 1)); G.stats.taken += a.ctl === 'player' ? dmg : 0;
  if (a.ctl === 'player') { G.hurt = 1; Fx.shake = Math.max(Fx.shake, clamp(dmg / 22, .3, 1)); if (window.navigator && navigator.vibrate && Opt.vib) try { navigator.vibrate(40); } catch (e) { } } if (!o.quiet) sfx('hurt', a);
  if (a.hp <= 0) { a.hp = 0; if (a.by) { const f = a.by; f.grab = null; f.st = 'chase'; f.t = 0; f.cool = 2.5; a.by = null; } Act.set(a, 'down'); a.downs = (a.downs || 0) + 1; sfx('fall', a); if (a.ctl === 'ai') Talk.say(a, 'down', 1); else { G.stats.downs++; Talk.any('playerDown'); } return true; }
  if (a.st !== 'held' && !o.quiet) { if (from) { const d = hyp(a.x - from.x, a.z - from.z) || 1; a.kx = (a.x - from.x) / d * 2.4; a.kz = (a.z - from.z) / d * 2.4; } Act.set(a, 'hurt', { dur: dmg > 25 ? .8 : .42 }); a.ifr = .8; if (a.ctl === 'ai') Talk.say(a, 'hurt'); } return true;
}
/* someone lost to the bloom stands up on the other side */
function turn(a) {
  if (a.st === 'gone') return; Act.set(a, 'gone'); for (let i = 0; i < 4; i++) if (a.inv[i]) { drop(a.room, a.x + rr(-.5, .5), a.z + rr(-.5, .5), a.inv[i].k, a.inv[i].n); a.inv[i] = null; } if (a.own.k === 'pistol' && a.own.n) drop(a.room, a.x, a.z, 'mag', a.own.n);
  if (a.ctl === 'player') return Game.over(a.bloom >= 100 ? 'turned' : 'dead'); const f = newFoe('drowned', a.room, a.x, a.z, { yaw: a.yaw, cast: a.id, hp: 130 }); f.st = 'rise'; f.pace = 1.15; UI.toast(`${a.c.short} is one of them now.`, 5); Talk.any('lost'); G.stats.lost.push(a.id);
}

/* one step of anybody, driven by an intent {mx,mz,run,aim,tg} */
function stepPerson(a, I, dt) {
  const S_ = Stage.get(a.room), D = DIFF[G.diff]; a.t += dt; a.cool = Math.max(0, a.cool - dt); a.ifr = Math.max(0, a.ifr - dt); a.recoil = Math.max(0, a.recoil - dt * 6); a.kitT = Math.max(0, a.kitT - dt); a.hold = Math.max(0, a.hold - dt); if (a.st === 'gone' || a.st === 'aboard') return;
  const wade = a.room === 'pump' && !G.flags.pumps; if (a.hold <= 0) a.bloom += dt * .052 * D.bloom * (a.k.slow || 1) * (a.st === 'down' ? 9 : 1) * (wade ? 2.6 : 1) * (a.ctl === 'ai' ? .7 : 1) * (G.noBloom ? 0 : 1); if (a.bloom >= 100) { a.bloom = 100; return turn(a); } if (a.st === 'down' && a.t > (a.ctl === 'ai' ? 80 : 1e9)) return turn(a);
  let mv = 0; a.kx = (a.kx || 0) * Math.exp(-8 * dt); a.kz = (a.kz || 0) * Math.exp(-8 * dt); a.x += a.kx * dt; a.z += a.kz * dt; a.aim = 0;
  const fin = () => { a.st = 'free'; a.t = 0; }, hurtK = a.hp < a.mhp * .28 ? .66 : a.hp < a.mhp * .55 ? .86 : 1;
  if (a.st === 'free') {
    const l = hyp(I.mx, I.mz), w = Bag.def(a), gun = w && w.type === 'gun'; a.aim = I.aim && gun ? 1 : 0;
    if (a.aim) { const tg = I.tg; if (tg) a.yaw = turnTo(a.yaw, Math.atan2(tg.x - a.x, tg.z - a.z), 7 * dt); else if (l > .2) a.yaw = turnTo(a.yaw, Math.atan2(I.mx, I.mz), 4 * dt); const m = tg && l > .2 ? .75 * hurtK : 0; mv = m; if (m) { a.x += I.mx / l * m * dt; a.z += I.mz / l * m * dt; } a.steady = clamp(a.steady + dt * (tg ? .95 : 0) * a.k.aim * (m ? .25 : 1) * (a.hp < a.mhp * .3 ? .7 : 1), 0, 1); a.back = m && tg ? Math.sign(Math.cos(angDiff(a.yaw, Math.atan2(I.mx, I.mz)))) : 1; }
    else { a.steady = 0; a.back = 1; if (l > .12) { a.yaw = turnTo(a.yaw, Math.atan2(I.mx, I.mz), (I.run ? 9 : 11) * dt); mv = (I.run ? 3.25 : 1.55 * clamp(l, .4, 1)) * hurtK * (wade ? .72 : 1) * (a.k.scale > 1 ? .97 : 1) * (I.boost || 1); const f = clamp(1.2 - Math.abs(angDiff(a.yaw, Math.atan2(I.mx, I.mz))) * .55, .15, 1); a.x += Math.sin(a.yaw) * mv * f * dt; a.z += Math.cos(a.yaw) * mv * f * dt; mv *= f; } }
  } else if (a.st === 'down') { const l = hyp(I.mx, I.mz); if (l > .2 && a.t > .6) { a.yaw = turnTo(a.yaw, Math.atan2(I.mx, I.mz), 3 * dt); mv = .5; a.x += Math.sin(a.yaw) * mv * dt; a.z += Math.cos(a.yaw) * mv * dt; } }
  else if (a.st === 'reload') { if (a.t > a.dur) { Bag.reload(a); fin(); } }
  else if (a.st === 'swing') { const w = Bag.cur(a), W = w && ITEMS[w.k]; if (!W || W.type !== 'melee') return fin(); a.x += Math.sin(a.yaw) * (a.t < a.dur * .45 ? .9 : 0) * dt; a.z += Math.cos(a.yaw) * (a.t < a.dur * .45 ? .9 : 0) * dt; if (!a.did && a.t > a.dur * .38) { a.did = 1; let h = 0; for (const f of G.foes) if (f.room === a.room && f.st !== 'dead' && h < (W.heavy ? 3 : 2) && dist2(a, f) - FOE[f.ty].r < W.reach && Math.abs(angDiff(a.yaw, Math.atan2(f.x - a.x, f.z - a.z))) < 1.0) { h++; hurtFoe(f, W.dmg * (a.k.strong ? 1.15 : 1) * rr(.9, 1.1), a, { heavy: W.heavy }); } if (h && W.dur) { w.n--; if (w.n <= 0) { if (a.eq === 'own') a.own.n = 1; else { a.inv[a.eq] = null; a.eq = 'own'; } sfx('crack', a); if (a.ctl === 'player') UI.toast(`The ${W.n.toLowerCase()} broke.`); } } } if (a.t > a.dur) { fin(); a.cool = .06; } }
  else if (a.st === 'shove') { if (!a.did && a.t > .16) { a.did = 1; for (const f of G.foes) if (f.room === a.room && !['dead', 'down'].includes(f.st) && dist2(a, f) < 1.35 + FOE[f.ty].r && Math.abs(angDiff(a.yaw, Math.atan2(f.x - a.x, f.z - a.z))) < 1.1) { if (f.ty === 'piling') continue; hurtFoe(f, f.ty === 'clatter' ? 12 : 5, a, { shove: 1 }); sfx('shove', a); } } if (a.t > a.dur) { fin(); a.cool = .12; } }
  else if (a.st === 'stomp') { if (!a.did && a.t > .3) { a.did = 1; if (a.tg && a.tg.st === 'down' && dist2(a, a.tg) < 1.7) hurtFoe(a.tg, 36, a, {}); } if (a.t > a.dur) fin(); }
  else if (a.st === 'hurt') { if (a.t > a.dur) fin(); }
  else if (a.st === 'held') { const f = a.by; if (!f || f.grab !== a) { fin(); } else { a.free = (a.free || 0) + dt * (a.ctl === 'ai' ? .55 * (a.k.strong || 1) : .12); if (a.free >= 1) { release(f); f.st = 'stagger'; f.t = 0; f.dur = 1.3; a.free = 0; Act.set(a, 'shove', { dur: .5, did: 1 }); } } }
  else if (a.st === 'help') { const b = a.tg; if (!b || b.st !== 'down' || b.room !== a.room || dist2(a, b) > 1.7) fin(); else if (a.t > a.dur) { b.st = 'free'; b.t = 0; b.hp = Math.max(b.hp, 28 * (a.k.med || 1)); b.ifr = 2; a.help++; fin(); if (a.ctl === 'player') { G.stats.helped++; Talk.say(b, 'thanks', 1); } else Talk.say(a, 'gotYou', 1); } }
  else if (a.st === 'work') { if (a.loop) a.loop(a, dt); if (a.st === 'work' && a.t > a.dur) { const d = a.done; fin(); if (d) d(a); } }
  else if (a.st === 'cross') { mv = 1.2; a.x += Math.sin(a.yaw) * 1.1 * dt; a.z += Math.cos(a.yaw) * 1.1 * dt; }
  a.sp = damp(a.sp, mv, 14, dt); const run = smooth(1.7, 3, a.sp), pp = a.ph; a.ph += a.sp * dt * TAU / lerp(1.42, 2.35, run) * (a.back || 1); if (a.sp > .3 && Math.floor(pp / PI) !== Math.floor(a.ph / PI)) { sfx(wade ? 'splash' : 'step', a, a.ctl === 'player' ? .5 + run * .6 : .3); if (wade) Fx.mist(a.x, .2, a.z, [.3, .42, .42], 2, a.room, .08); else if (run > .5 && a.ctl === 'player') noiseAt(a, 3.4); }
  if (a.st !== 'cross') { Stage.resolve(S_, a, .26, Script.blocks(a.room)); for (const o of G.party) if (o !== a && o.room === a.room && alive(o) && o.st !== 'aboard') push(a, o, .46, a.ctl === 'player' ? .1 : .9); for (const f of G.foes) if (f.room === a.room && !['dead', 'down', 'slump'].includes(f.st) && f.grab !== a) push(a, f, .26 + FOE[f.ty].r, f.ty === 'piling' ? 1 : .5); }
}
const push = (a, b, m, k) => { const dx = a.x - b.x, dz = a.z - b.z, d = hyp(dx, dz); if (d >= m) return; if (d < .001) { a.x += .01; return; } const p = (m - d) / d; a.x += dx * p * k; a.z += dz * p * k; if (!b.person || b.ctl === 'ai') { b.x -= dx * p * (1 - k); b.z -= dz * p * (1 - k); } };

/* walk a body along the navigation grid; returns distance left */
function goTo(o, x, z, dt) {
  const s = Stage.get(o.room), d = hyp(x - o.x, z - o.z); let tx = x, tz = z;
  if (!Stage.clear(s, o.x, o.z, x, z)) {
    o.pt = (o.pt || 0) - dt; if (!o.path || o.pt <= 0 || hyp(o.gx - x, o.gz - z) > 1.2) { o.path = Stage.path(s, o.x, o.z, x, z); o.gx = x; o.gz = z; o.pt = rr(.5, .9); }
    if (o.path && o.path.length) { while (o.path.length > 1 && (hyp(o.path[0][0] - o.x, o.path[0][1] - o.z) < .3 || Stage.clear(s, o.x, o.z, o.path[1][0], o.path[1][1]))) o.path.shift(); tx = o.path[0][0]; tz = o.path[0][1]; }
  } else o.path = null; const l = hyp(tx - o.x, tz - o.z) || 1; return { d, x: (tx - o.x) / l, z: (tz - o.z) / l };
}

/* ---------- creatures ---------- */
function stepFoe(f, dt) {
  const D = FOE[f.ty], S_ = Stage.get(f.room), P_ = f.ty === 'piling', C = f.ty === 'clatter'; f.t += dt; f.cool = Math.max(0, f.cool - dt); f.hurtT = Math.max(0, f.hurtT - dt); f.think -= dt; f.kx *= Math.exp(-7 * dt); f.kz *= Math.exp(-7 * dt); f.x += f.kx * dt; f.z += f.kz * dt; let mv = 0;
  if (f.burn > 0) { f.burn -= dt; if (f.st !== 'dead') { f.hp -= 14 * dt; if (f.hp <= 0 && f.st !== 'down') killFoe(f, G.pl, true); } if (here(f) && rnd() < dt * 30) Fx.add({ x: f.x + rr(-.2, .2), y: rr(.2, 1.5) * (f.st === 'dead' ? .3 : 1), z: f.z + rr(-.2, .2), vy: rr(.6, 1.6), s: rr(.05, .14), gs: -.08, c: [4, 1.3, .3], a: .8, k: 0, l: .5, room: f.room }); }
  f.grow = f.st === 'dead' ? damp(f.grow, 0, 1.5, dt) : f.st === 'down' ? .55 + .45 * Math.sin(f.t * 3) : f.st === 'wind' ? damp(f.grow, 2.6, 9, dt) : damp(f.grow, 1, 4, dt);
  if (f.st === 'dead') return; if (f.st === 'down') { if (f.t > f.dur) { f.st = 'rise'; f.t = 0; f.rises++; f.hp = f.mhp * .6; f.pace *= 1.15; sfx('moan', f, 1.6); } return; } if (f.st === 'rise') { if (f.t > 1.5) { f.st = 'chase'; f.t = 0; } return; }
  if (f.think <= 0) { f.think = .35; let b = null, bs = 1e9; for (const a of G.party) { if (a.room !== f.room || !alive(a) || a.st === 'aboard') continue; const d = dist2(a, f) * (a.st === 'down' ? 2.6 : 1) + (a.by && a.by !== f ? 3 : 0) + (a.ctl === 'ai' ? .4 : 0); if (d < bs) { bs = d; b = a; } } f.tg = b; }
  const T = f.tg && f.tg.room === f.room && alive(f.tg) && f.tg.st !== 'aboard' ? f.tg : null, d = T ? dist2(f, T) : 99; if (here(f)) { f.moan -= dt; if (f.moan <= 0) { f.moan = rr(4, 11); sfx(C ? 'skit' : P_ ? 'roar' : 'moan', f, P_ ? .5 : 1); } }
  if (f.st === 'idle' || f.st === 'slump') { if (f.alert > 0) { f.alert -= dt; if (f.alert <= 0) f.wake = 1; } if (T && !f.sleep) { const see = Math.abs(angDiff(f.yaw, Math.atan2(T.x - f.x, T.z - f.z))) < 1.2; if (d < (f.st === 'slump' ? 1.5 : see ? 6.5 : 2.6) && Stage.sight(S_, f.x, f.z, T.x, T.z)) f.wake = 1; } if (f.wake) { f.wake = 0; f.sleep = 0; f.st = f.st === 'slump' ? 'rise' : 'chase'; f.t = 0; sfx(C ? 'skit' : 'moan', f, 1.5); } return f.sp = damp(f.sp, 0, 8, dt); }
  if (f.st === 'stagger') { if (f.t > f.dur) { f.st = 'chase'; f.t = 0; } }
  else if (f.st === 'grab') { const a = f.grab; if (!a) { f.st = 'stagger'; f.t = 0; f.dur = .9; } else { const w = Math.atan2(a.x - f.x, a.z - f.z); f.yaw = turnTo(f.yaw, w, 9 * dt); const m = .52; a.x = damp(a.x, f.x + Math.sin(f.yaw) * m, 12, dt); a.z = damp(a.z, f.z + Math.cos(f.yaw) * m, 12, dt); a.yaw = turnTo(a.yaw, f.yaw + PI, 9 * dt); f.bite = (f.bite || 0) + dt; if (f.bite > .62) { f.bite = 0; hurtPerson(a, 7, 1.3, null, { force: 1, quiet: 1 }); sfx('hit', a, .6); if (here(a)) Fx.spray((a.x + f.x) / 2, 1.45, (a.z + f.z) / 2, 0, 0, 4, a.room); } } }
  else if (f.st === 'wind') { if (T) f.yaw = turnTo(f.yaw, Math.atan2(T.x - f.x, T.z - f.z), (P_ ? 1.6 : 4) * dt); if (f.t > (P_ ? .95 : C ? .42 : .55)) { f.st = 'strike'; f.t = 0; f.did = 0; if (C) sfx('skit', f, 1.5); } }
  else if (f.st === 'strike') {
    const L = C ? .42 : P_ ? .5 : .32, sp = C ? 5.4 : P_ ? 1.6 : 1.9; if (f.t < L) { f.x += Math.sin(f.yaw) * sp * dt; f.z += Math.cos(f.yaw) * sp * dt; }
    if (P_) { if (!f.did && f.t > .22) { f.did = 1; const hx = f.x + Math.sin(f.yaw) * 1.5, hz = f.z + Math.cos(f.yaw) * 1.5; sfx('slam', f); if (here(f)) Fx.shake = 1.1; Fx.mist(hx, .1, hz, [.2, .24, .24], 12, f.room, .3); Fx.mark(hx, hz, f.room, .9); for (const a of G.party) if (a.room === f.room && able(a) && hyp(a.x - hx, a.z - hz) < 1.35) hurtPerson(a, D.dmg, D.bl, f); } }
    else if (!f.did) for (const a of G.party) if (!f.did && a.room === f.room && able(a) && a.ifr <= 0 && dist2(a, f) < (C ? .55 : .85) && Math.abs(angDiff(f.yaw, Math.atan2(a.x - f.x, a.z - f.z))) < 1) { f.did = 1; if (!C && a.st !== 'held' && !G.godmode && rnd() < .55) { f.grab = a; f.bite = .2; if (a.st === 'cross') break; Act.set(a, 'held', { by: f, free: 0 }); f.st = 'grab'; f.t = 0; sfx('grab', f); if (a.ctl === 'ai') Talk.say(a, 'held', 1); else Talk.any('playerHeld'); return; } hurtPerson(a, D.dmg, D.bl, f); }
    if (f.t > L + (P_ ? .9 : C ? .5 : .5)) { f.st = 'chase'; f.t = 0; f.cool = P_ ? rr(1, 2) : C ? rr(.8, 1.8) : rr(.4, 1.1); }
  } else { /* chase */
    if (T) { f.lost = 0; const g = goTo(f, T.x, T.z, dt), R_ = C ? 2.1 : P_ ? D.reach : D.reach; if (d < R_ && f.cool <= 0 && T.st !== 'down' && Stage.sight(S_, f.x, f.z, T.x, T.z)) { f.st = 'wind'; f.t = 0; if (P_) sfx('roar', f, .6); } else if (T.st === 'down' && d < .9) { mv = 0; if (f.cool <= 0) { f.cool = 1.4; T.bloom = Math.min(100, T.bloom + 1.5); sfx('hit', f, .4); } } else if (d > R_ * .72) { mv = C ? 2.3 : P_ ? 1.28 : f.pace * (1 + .25 * Math.sin(f.ph)); f.yaw = turnTo(f.yaw, Math.atan2(g.x, g.z), (C ? 9 : P_ ? 2.2 : 3.4) * dt); } else f.yaw = turnTo(f.yaw, Math.atan2(T.x - f.x, T.z - f.z), 3 * dt); }
    else if (f.trail && f.trail.room === f.room && !C) { const e = f.trail, g = goTo(f, e.x, e.z, dt); if (g.d > .75) { mv = P_ ? 1.3 : f.pace; f.yaw = turnTo(f.yaw, Math.atan2(g.x, g.z), 3 * dt); f.dw = rr(1.4, 3.4); } else { f.dw -= dt; if (rnd() < dt * 1.1 && G.room === e.d.to) { Snd.play('bang', .5); } if (f.dw <= 0) { f.trail = null; crossDoor(f, e.d); } } }
    else { f.lost = (f.lost || 0) + dt; if (f.lost > 5) { f.st = 'idle'; f.t = 0; } }
  }
  if (mv) { const w = f.room === 'pump' && !G.flags.pumps && !P_ ? .8 : 1; f.x += Math.sin(f.yaw) * mv * w * dt; f.z += Math.cos(f.yaw) * mv * w * dt; } f.sp = damp(f.sp, mv, 8, dt); const pp = f.ph; f.ph += f.sp * dt * TAU / (C ? .5 : P_ ? 2.3 : 1.15); if (P_ && f.sp > .4 && Math.floor(pp / PI) !== Math.floor(f.ph / PI)) { sfx('slam', f, .3); if (here(f)) Fx.shake = Math.max(Fx.shake, .3 * near(d)); }
  if (f.st !== 'grab') { Stage.resolve(S_, f, D.r, Script.blocks(f.room)); for (const o of G.foes) if (o !== f && o.room === f.room && !['dead', 'down'].includes(o.st)) { const m = D.r + FOE[o.ty].r + .05, dx = f.x - o.x, dz = f.z - o.z, q = hyp(dx, dz); if (q < m && q > .001) { f.x += dx / q * (m - q) * .4; f.z += dz / q * (m - q) * .4; } } }
}

/* ---------- doors ---------- */
const isOpen = L => !L.lock || !!G.flags['open_' + L.id];
function crossDoor(o, d) {
  const p = DOORS[d.to].find(q => q.L === d.L); if (o.foe && ROOMS[d.to].calm) { o.st = 'idle'; return; } const from = o.room; o.room = d.to; o.x = p.ix + (o.ctl === 'player' ? 0 : p.n[1] * rr(-.3, .3)); o.z = p.iz + (o.ctl === 'player' ? 0 : p.n[0] * rr(-.3, .3)); o.yaw = Math.atan2(p.n[0], p.n[1]); o.path = null; if (o.person) { o.st = 'free'; o.t = 0; o.ifr = Math.max(o.ifr, .5); for (const f of G.foes) if (f.room === from && f.tg === o && (f.st === 'chase' || f.st === 'wind' || f.st === 'strike') && rnd() < (f.ty === 'piling' ? 1 : .6)) f.trail = { room: from, x: d.ix, z: d.iz, d }; }
  if (o.room === G.room && o !== G.pl) sfx('door', o, .7); Script.on('enter', o);
}
