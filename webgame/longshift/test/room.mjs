// A stand-in for the room that a site showing this page can lend it: short notes to whoever else has the page open. It is as bad as the real one says it may be: late, out of step,
// some notes lost, four kilobytes a note, forty notes a second from one page, a page that drops out for a moment and comes back, and no rooms besides the one everybody is in.
// const R = Room(); const w = await R.attach(page) before the page is opened; R.cut(w, ms) takes that page off the air for a while.
export function Room({ delay = 110, jitter = 50, drop = .02 } = {}) {
  const all = new Map(), st = { notes: 0, lost: 0, over: 0, biggest: 0, corners: 0, cuts: 0 }; let seq = 0; const wait = () => delay + Math.random() * jitter, inn = (w, m) => { if (!w.off) w.page.evaluate(m => window.__roomIn && window.__roomIn(m), m).catch(() => { }); };
  const tok = w => { const n = Date.now(); w.tok = Math.min(80, w.tok + (n - w.at) * .04); w.at = n; return w.tok >= 1 ? (w.tok--, true) : false; }, each = f => { for (const w of all.values()) f(w); }, here = w => inn(w, { k: 'in', L: [...all.values()].map(q => [q.id, q.v]) });
  const op = {
    join(w) { all.set(w.id, w); setTimeout(() => { here(w); each(q => q !== w && inn(q, { k: 'pr', id: w.id, v: w.v })); }, wait()); },
    emit(w, topic, data) { st.biggest = Math.max(st.biggest, JSON.stringify(data).length); if (w.off) { st.lost++; return; } if (!tok(w)) { st.over++; return; } st.notes++; each(q => { if (q !== w && Math.random() < drop) { st.lost++; return; } setTimeout(() => inn(q, { k: 'ev', topic, data, id: w.id }), wait()); }); },
    /* a corner is never lost: the newest always gets there, though not every one in between */
    mine(w, v) { w.v = v; if (w.due) return; w.due = 1; const go = () => { if (!all.has(w.id)) return; if (w.off || !tok(w)) return setTimeout(go, 60); w.due = 0; st.corners++; const v = w.v; setTimeout(() => all.has(w.id) && each(q => inn(q, { k: 'pr', id: w.id, v })), wait()); }; setTimeout(go, 30); }
  };
  const leave = w => { if (all.delete(w.id)) each(q => inn(q, { k: 'out', id: w.id })); };
  return {
    st, drop: v => { drop = v; }, async cut(w, ms) { st.cuts++; w.off = 1; inn(w, {}); setTimeout(() => { if (w.off) each(q => q !== w && inn(q, { k: 'out', id: w.id })); }, 700); await new Promise(r => setTimeout(r, ms)); w.off = 0; here(w); each(q => q !== w && inn(q, { k: 'pr', id: w.id, v: w.v })); },
    async attach(page, o = {}) { const w = { page, id: 'peer' + (++seq) + Math.random().toString(36).slice(2, 12), tok: 80, at: Date.now(), v: {}, due: 0, off: 0 }; await page.exposeBinding('__roomOut', (s, k, ...a) => op[k](w, ...a)); await page.addInitScript(client, { id: w.id, mayWrite: !o.reader, none: !!o.none }); page.on('close', () => leave(w)); return w; }
  };
}
/* the page's side of it, in the words of the site's own description */
function client({ id, mayWrite, none }) {
  const err = (code, message) => Object.assign(new Error(message || code), { code }), P = new Map(), on = new Map(), L = new Set(), size = v => new TextEncoder().encode(JSON.stringify(v)).length, out = (...a) => window.__roomOut(...a);
  let snap = Object.freeze([]), ch = null, my = {}, open = false; const peer = (q, v) => Object.freeze({ peer: q, by: null, isMe: q === id, sameTab: q === id, kind: 'viewer', guest: false, presence: Object.freeze(v), updatedAt: Date.now() });
  const touch = (kind, p) => { snap = Object.freeze([...P.values()]); if (!ch) { ch = { joined: new Map(), left: new Map(), updated: new Map() }; setTimeout(() => { const c = ch; ch = null; for (const f of [...L]) f({ peers: snap, joined: [...c.joined.values()], left: [...c.left.values()], updated: [...c.updated.values()] }); }, 16); } if (kind === 'updated' && ch.joined.has(p.peer)) ch.joined.set(p.peer, p); else ch[kind].set(p.peer, p); };
  const put = (q, v) => { const had = P.has(q), p = peer(q, v); P.set(q, p); touch(had ? 'updated' : 'joined', p); };
  const api = Object.freeze({
    emit(topic, data) { if (!/^[a-z][a-z0-9_.-]{0,47}$/.test(topic)) return Promise.reject(err('invalid_argument', 'topic')); if (size(data) > 4096) return Promise.reject(err('invalid_argument', 'over 4 KiB')); if (!mayWrite) return Promise.reject(err('not_permitted')); out('emit', topic, data); return Promise.resolve(); },
    on(topic, f) { if (!on.has(topic)) on.set(topic, new Set()); on.get(topic).add(f); return () => on.get(topic).delete(f); },
    presence(patch) { const m = { ...my, ...patch }; for (const k in m) if (m[k] === null) delete m[k]; if (size(m) > 4096) return Promise.reject(err('invalid_argument', 'over 4 KiB')); my = m; if (P.has(id)) put(id, { ...m }); out('mine', m); return Promise.resolve(); },
    peers: () => snap, onPeers(f) { L.add(f); for (const p of P.values()) touch('joined', p); return () => L.delete(f); }, connected: () => open, onConnection(f) { setTimeout(() => f(open)); return () => { }; }, join: () => Promise.reject(err('not_permitted', 'named rooms are not available to this page'))
  });
  window.__roomIn = m => { if (m.k === 'in') { open = true; const now = new Set(m.L.map(l => l[0])); for (const [q, p] of [...P]) if (!now.has(q)) { P.delete(q); touch('left', p); } for (const [q, v] of m.L) put(q, q === id ? { ...my } : v); } else if (m.k === 'pr') put(m.id, m.v); else if (m.k === 'out') { const p = P.get(m.id); if (p) { P.delete(m.id); touch('left', p); } } else if (m.k === 'ev') for (const f of on.get(m.topic) || []) f({ peer: m.id, by: null, isMe: m.id === id, sameTab: m.id === id, kind: 'viewer', guest: false, topic: m.topic, data: m.data }); };
  let asked = 0; window.claude = Object.freeze({ use: async n => { if (n !== 'room' || none) return null; if (!asked) { asked = 1; out('join'); } return api; } });
}
