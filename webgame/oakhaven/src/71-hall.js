/* ---------- the same night, on a page other people have open. A page shown inside another site may not call anybody by itself, but the site can lend it
   a room: short notes to whoever else has the page open. Hall keeps the list of open nights. A Line makes a string of notes behave like a direct line.
   Everybody is in the one room, so every note says who it is for; a room of one's own is not something every page is given ---------- */
/* one person at the other end. The host writes notes, numbered; a visitor keeps what they have to say in their own corner of the room, where nothing is lost,
   and says there how far they have read. Everything arrives once and in order, whatever the room drops on the way */
class Line {
  constructor(to, k, host) { Object.assign(this, { to, k, host, readyState: 'open', out: [], n: 0, want: 1, held: new Map(), buf: '', wr: Promise.resolve(), rd: Promise.resolve(), rtt: .3, due: 1, born: performance.now(), heard: 0, goneAt: 0, stick: null, last: 0 }); }
  /* too much on its way already: the next picture of the world can wait */
  get bufferedAmount() { return this.host && this.out.length > 8 ? 1e9 : 0; }
  send(s) {
    if (this.readyState !== 'open') return; if (!this.host) { if (s.startsWith('["i"')) this.stick = JSON.parse(s).slice(1); else this.out.push([++this.n, s]); this.due = 1; return; }
    this.wr = this.wr.then(async () => { const z = await squash(s); for (let i = 0; i < z.length; i += 3500) this.out.push({ n: ++this.n, d: z.slice(i, i + 3500), m: i + 3500 < z.length ? 1 : 0, t: 0, x: 0 }); }).catch(e => console.error(e));
  }
  close() { this.readyState = 'closed'; }
  gone() { if (this.readyState !== 'open') return; this.readyState = 'closed'; if (this.onclose) this.onclose(); }
  pass(s) { if (this.readyState === 'open' && this.onmessage) this.onmessage({ data: s }); }
  /* host: what this visitor has in their corner */
  read(v) {
    this.heard = performance.now(); const a = +v.a || 0, h = Array.isArray(v.h) ? v.h : []; let gap = 0; this.out = this.out.filter(f => { const in_ = f.n <= a || h.includes(f.n); if (in_ && f.t && !f.x) this.rtt = lerp(this.rtt, clamp((this.heard - f.t) / 1000, .02, 2), .12); return !in_; });
    if (h.length) { gap = Math.max(...h.map(Number)); for (const f of this.out) if (f.n < gap && f.t && this.heard - f.t > this.rtt * 900) f.t = f.x = 1; }
    if (Array.isArray(v.i) && v.i.length < 12 && JSON.stringify(v.i) !== this.was) { this.was = JSON.stringify(v.i); this.pass(JSON.stringify(['i', ...v.i])); }
    this.qn = Array.isArray(v.q) && v.q[0] ? v.q[0][0] : 0; if (Array.isArray(v.q)) for (const q of v.q) if (Array.isArray(q) && q[0] === this.want && typeof q[1] === 'string' && q[1].length < 900) { this.want++; this.due = 1; this.pass(q[1]); }
  }
  /* visitor: a note from the host */
  got(d) {
    this.heard = performance.now(); const a = +d.a || 0; if (this.out.length && this.out[0][0] <= a) { this.out = this.out.filter(q => q[0] > a); this.due = 1; } if (!d.n) return; this.due = 1; if (d.n < this.want || typeof d.d !== 'string') return; this.held.set(d.n, d); if (typeof d.p === 'string' && d.n > this.want && !this.held.has(d.n - 1)) this.held.set(d.n - 1, { d: d.p, m: d.pm });
    while (this.held.has(this.want)) { const f = this.held.get(this.want); this.held.delete(this.want++); this.buf += f.d; if (!f.m) { const z = this.buf; this.buf = ''; this.rd = this.rd.then(async () => this.pass(await unsquash(z))).catch(e => console.error(e)); } }
  }
}
const Hall = {
  R: null, role: '', L: {}, code: '', to: '', wait: 0, tok: 36, no: '',
  /* is there a room at all? The answer can take a while, and is often no */
  async init() {
    const c = window.claude; if (!c || typeof c.use !== 'function') return; this.wait = 1; Select.hall(); let r = null; try { r = await c.use('room'); } catch (e) { } this.wait = 0;
    if (r) { this.R = r; const end = () => { if (this.R !== r) return; this.R = null; this.dropAll(); this.shut(); Select.hall(); }; r.onPeers(q => { if (this.role) this.moved(q); Select.hall(); }, end); r.on('shift', m => this.note(m), end); r.onConnection(() => Select.hall(), end); /* closing the page says goodbye, so that nobody waits */ addEventListener('pagehide', () => { if (this.role) r.presence(this.role === 'host' ? { night: null } : { in: null }).catch(() => { }); }); } Select.hall();
  },
  hosted: () => !!(window.claude && typeof window.claude.use === 'function'),
  me() { const p = this.R && this.R.peers().find(p => p.sameTab); return p ? p.peer : ''; },
  others() { return this.R ? this.R.peers().filter(p => !p.sameTab && p.kind !== 'agent') : []; },
  /* the nights other people have open. What they say about them is only believed if it makes sense */
  nights() { return this.others().map(p => { const t = p.presence && p.presence.night; return t && typeof t === 'object' && typeof t.c === 'string' && /^[a-z0-9]{6,12}$/.test(t.c) && typeof t.s === 'string' && Object.hasOwn(SCN, t.s) && typeof t.d === 'string' && Object.hasOwn(DIFF, t.d) && typeof t.w === 'string' && Object.hasOwn(CAST, t.w) ? { peer: p.peer, c: t.c, s: t.s, d: t.d, w: t.w, n: clamp(t.n | 0, 1, 4), on: t.on ? 1 : 0 } : null; }).filter(Boolean); },
  /* what I have open, for their list */
  tell() { if (!this.R) return; const t = this.role === 'host' ? { c: this.code, s: Select.scn, d: Select.diff, w: Select.id, n: 1 + Net.peers.length, on: G && G.mode === 'select' ? 0 : 1 } : null, j = JSON.stringify(t); if (j === this.said) return; this.said = j; this.R.presence({ night: t }).catch(() => { this.said = ''; }); },
  async open() { if (!this.R || this.role || this.busy) return; this.busy = 1; try { await this.R.emit('shift', { hi: 1 }); this.code = [...crypto.getRandomValues(new Uint8Array(8))].map(v => 'abcdefghjkmnpqrstuvwxyz23456789'[v % 31]).join(''); this.role = Net.role = 'host'; this.start(); this.tell(); } catch (e) { throw e && e.code === 'not_permitted' ? new Error('rights') : e; } finally { this.busy = 0; } },
  join(t) { if (!this.R || this.role) return; const l = new Line(t.peer, 1 + (Math.random() * 1e6 | 0), false); this.start(); this.L = { [t.peer]: l }; this.code = t.c; this.to = t.peer; this.no = ''; this.role = Net.role = 'guest'; Net.host = { pc: NOPC, dc: l, hall: 1 }; Net.wire(Net.host); },
  /* who has come, who has gone, and who says something new about themselves */
  moved(q) {
    const now = performance.now(), new_ = [...q.joined, ...q.updated]; for (const p of q.left) { const l = this.L[p.peer]; if (l && !l.goneAt) { l.goneAt = now; /* they stand still until they are heard again */ if (l.host) { l.was = ''; l.pass('["i",0,0,0,0,0,0,0,0]'); } } }
    if (this.role === 'host') { for (const p of new_) this.corner(p); return; } const l = this.L[this.to], h = new_.find(p => p.peer === this.to); if (l && h) { const t = (h.presence || {}).night; l.goneAt = 0; if (!t || t.c !== this.code) l.gone(); }
  },
  /* host: somebody's corner has changed. k tells one visit from the next */
  corner(p) {
    if (p.sameTab || p.kind === 'agent') return; const v = p.presence || {}, l = this.L[p.peer], here = v.in === this.code; if (l && l.readyState === 'open' && here && l.k === v.k) { l.goneAt = 0; return l.read(v); } if (l && (!here || l.k !== v.k)) { delete this.L[p.peer]; l.gone(); } if (!here) return;
    const no = l && l.k === v.k ? 'gone' : !G || G.mode !== 'select' ? 'late' : Net.peers.length > 0 ? 'full' : ''; if (no) { for (const t of [0, 600, 1500]) setTimeout(() => { if (this.R) this.R.emit('shift', { to: p.peer, k: v.k, no }).catch(() => { }); }, t); return; }
    const L = this.L[p.peer] = new Line(p.peer, v.k, true); Net.wire({ pc: NOPC, dc: L, n: Date.now(), id: null, I: null, hall: 1 }); L.read(v);
  },
  /* visitor: a note. Everybody hears every note, so most of them are for somebody else */
  note(m) { const d = m.data, l = this.role === 'guest' && m.peer === this.to && this.L[this.to]; if (!l || !d || typeof d !== 'object' || d.to !== this.me() || d.k !== l.k) return; if (d.no) { this.no = d.no; return l.gone(); } l.got(d); },
  start() { clearInterval(this.iv); this.L = {}; this.at = performance.now(); this.iv = setInterval(() => this.beat(), 30); },
  dropAll() { for (const k in this.L) this.L[k].gone(); },
  shut() { clearInterval(this.iv); const r = this.role; this.role = this.code = this.to = ''; for (const k in this.L) this.L[k].close(); this.L = {}; if (!this.R || !r) return; if (r === 'guest') this.R.presence({ in: null, k: null, i: null, q: null, a: null, h: null }).catch(() => { }); this.tell(); },
  /* thirty times a second: write what is due, and write again what nobody has said they read. The room takes about forty notes a second from one page, so thirty-three is the most this one sends.
     Somebody whose line drops for a moment is waited for */
  beat() {
    const now = performance.now(), dt = Math.min(.5, (now - this.at) / 1000); this.at = now; if (!this.role || !this.R) return; this.tok = Math.min(36, this.tok + dt * 33); const LL = Object.values(this.L).filter(l => l.readyState === 'open');
    for (const l of LL) { if (l.goneAt && now - l.goneAt > 9000) { l.gone(); continue; } if (l.host) continue; if (!l.heard && now - l.born > 12000) { this.no = 'quiet'; l.gone(); continue; } if (!l.due || now - l.last < 45) continue; l.due = 0; l.last = now; const q = []; let z = 0; for (const w of l.out) { z += w[1].length + 12; if (q.length && (z > 2600 || q.length > 15)) break; q.push(w); } this.R.presence({ in: this.code, k: l.k, i: l.stick, q, a: l.want - 1, h: [...l.held.keys()].slice(0, 12) }).catch(() => { l.due = 1; }); }
    if (this.role !== 'host') return; const again = l => Math.max(450, l.rtt * 2600);
    for (let go = 1; go && this.tok >= 1;) { go = 0; for (const l of LL) { if (l.readyState !== 'open' || l.goneAt || this.tok < 1) continue; const f = l.out.slice(0, 12).find(f => !f.t || now - f.t > again(l)); if (!f && !(l.due && now - l.last > 120) && !(l.qn && l.qn < l.want && now - l.last > 600)) continue; const m = { to: l.to, k: l.k, a: l.want - 1 }; if (f) { if (f.t) f.x = 1; f.t = now; m.n = f.n; m.d = f.d; if (f.m) m.m = 1; go = 1; /* the one before it rides along, so that one lost note is made good by the next */ const b = l.out[l.out.indexOf(f) - 1]; if (b && b.n === f.n - 1 && b.d.length + f.d.length < 3700) { m.p = b.d; if (b.m) m.pm = 1; } } l.due = 0; l.last = now; this.tok--; this.R.emit('shift', m).catch(() => { }); } }
    this.tell();
  }
};
const NOPC = { close() { }, connectionState: 'connected' };
