/* ---------- safe rooms, save cards, and having to choose quickly ---------- */
/* one trunk. Every safe room has it, and what goes in at one comes out at another */
const CHESTN = 24, TRUNK = { i: 99, eq: -1, ownT: 0, c: { short: 'The trunk' }, get inv() { return Chest.L(); } };
const Chest = {
  L() { const V = G.v; if (!V.chest) V.chest = []; while (V.chest.length < CHESTN) V.chest.push(null); return V.chest; },
  at(p) { const c = ROOMS[p.room] && ROOMS[p.room].chest; return !!c && able(p) && hyp(p.x - c[0], p.z - c[1]) < 1.9; },
  /* without anybody standing there: what a chapter finds in it, or leaves in it for the next one */
  put(k, n = 1) { const L = this.L(), s = ITEMS[k].stack ? L.findIndex(q => q && q.k === k) : -1; if (s >= 0) { L[s].n += n; return true; } const f = L.indexOf(null); if (f < 0) return false; L[f] = { k, n }; return true; },
  stow(p, i) { const it = p.inv[i]; if (!it || !this.at(p)) return; if (ITEMS[it.k].keep) return tell(p, 'You had better keep that on you.'); const eq = p.inv[p.eq] === it; if (!this.put(it.k, it.n)) { sfx('locked', p, .5); return tell(p, 'Not another thing goes in.'); } p.inv[i] = null; if (eq) Bag.next(p); sfx('pick', p, .7); },
  fetch(p, i) { const L = this.L(), it = L[i]; if (!it || !this.at(p)) return; if (!Bag.room(p, it.k)) { sfx('locked', p, .5); return tell(p, 'Your bag is full.'); } L.splice(i, 1); L.push(null); Bag.add(p, it.k, it.n); sfx('pick', p, .7); },
  /* where the clock hangs, and where to stand for it */
  clock(r) { const q = ROOMS[r].punch; if (!q) return null; const [W, D] = ROOMS[r].size, [d, s] = q; return d === 'N' ? [s, -D / 2 + .3] : d === 'S' ? [s, D / 2 - .3] : d === 'W' ? [-W / 2 + .3, s] : [W / 2 - .3, s]; },
  /* what time it is, by the clock on the wall */
  time() { const S = SCN[G.scn], [h, m] = S.time.split(':').map(Number), t = h * 60 + m + Math.floor(G.t / 60) + (G.v.late || 0); return String(Math.floor(t / 60) % 24).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); },
  objs(p, add) {
    const R = ROOMS[p.room]; if (R.chest) add(R.chest[0], R.chest[1], 1.35, 'Open the trunk', q => { sfx('door', q, .5); if (q === G.me) UI.bag(true, 1); else Net.ev('t', q.i); }, .12);
    const c = this.clock(p.room); if (c && !Net.on) { const h = holder(p, 'card'), i = h && h.inv.find(q => q && q.k === 'card'); add(c[0], c[1], 1.2, i ? `Stamp a time card (${i.n} left)` : 'The time clock wants a card', q => i ? Act.work(q, .8, 'stampcard', [], { pose: 'use', snd: 'ui' }) : no(q, 'It wants a blank card. People leave them in desks.', 3), .1); }
  },
  /* the lid */
  draw(r, add, dt) { const c = ROOMS[r].chest; if (!c) return; const on = UI.bagOn && UI.trunk && G.me && G.me.room === r ? 1 : 0; this.k = damp(this.k || 0, on, on ? 5 : 7, dt || .016); const s = Math.sin(c[2]), q = Math.cos(c[2]), bx = c[0] - s * .27, bz = c[1] - q * .27; add(mesh('trunklid', () => { const b = new MB(); b.at(0, 0, 0, 0, m => trunk_(m, 1)); return b; }), M4.mul(M4.trs(bx, .402, bz, 0, c[2], 0), M4.trs(0, 0, 0, -this.k * 1.75, 0, 0))); }
};
Object.assign(DONE, { stampcard(p) { if (!spend(p, 'card')) return; G.v.stamps = (G.v.stamps || 0) + 1; Save.card(); sfx('stamp', p, 1.2); tellAll(`Stamped. ${Chest.time()}.`, 3.5); } });

/* ---------- now, and not in a minute ----------
   The world goes on at a fifth of its speed, and there are two or three things you could do. If you do none of them, that is one of them too.
   o: [[key, label], …]; def: what happens when nobody answers. The chapter hears about it in choice(id, key, p) */
const Choice = {
  on: () => !!(G && G.v && G.v.ask && G.mode === 'play'),
  ask(id, q, o, t = 4, def) { const V = G.v; if (V.ask) return; t *= [1.7, 1.25, 1, .8][DF().set]; V.ask = { id, q, o: o.map(([k, l]) => [k, l]), t, T: t, d: def || o[o.length - 1][0] }; for (const a of G.party) if (a.ctl !== 'ai') a.aim = 0; sfx('swell', humans()[0] || G.party[0], 1); },
  pick(p, i) { const A = G.v.ask; if (A && A.o[i]) this.end(A.o[i][0], p); },
  end(k, p) { const A = G.v.ask, S = SCN[G.scn]; G.v.ask = null; (G.v.chose = G.v.chose || {})[A.id] = k; sfx('stamp', p || humans()[0] || G.party[0], .8); if (S.choice) S.choice(A.id, k, p || null); },
  tick(dt) { const A = G.v.ask; if (!A) return; A.t -= dt; if (A.t <= 0) this.end(A.d, null); }
};
