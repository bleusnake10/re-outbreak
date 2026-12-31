/* ---------- panels: what your hands are on, with the night going on behind it ----------
   A post with a panel gives  view(F, V, person) -> { t: title, b: text, o: [[key, label, off, tag]], m: meter, on: [..], load: [n, max] }
   and takes answers through  hand(person, key).  Kinds: ask, pad, board. */
Object.assign(UI, {
  pnOn: false, pnS: 0, pnk: '', kv: '',
  pnDef() { const p = G && G.mode === 'play' && !Intro.L && !this.cur && G.me && G.me.st === 'man' ? G.me : null, P = p && Post.def(p.stn); return P && P.panel && P.view ? P : null; },
  pnTick(dt) {
    const P = this.pnDef(), on = !!P; if (on !== this.pnOn) { this.pnOn = on; this.pnk = ''; this.pnS = 0; this.kv = ''; $('panel').hidden = !on; document.body.classList.toggle('panelled', on); document.body.classList.toggle('benched', !!(P && P.bench)); if (!on) Bench.tick(); if (on) { this.bag(false); this.call(false); In.flush(); } } if (!on) return;
    const w = P.view(G.flags, G.v, G.me), k = JSON.stringify([G.me.stn, w.t, w.b, w.o, w.on, w.load, this.kv, this.pnS, w.k]); if (k !== this.pnk) { this.pnk = k; this.pnW = w; this.pnDraw(P, w); }
    const m = $('pn-m'); if (m && w.m) { m.style.left = clamp(w.m.v, 0, 1) * 100 + '%'; const t = $('pn-mt'); if (t.textContent !== w.m.l) t.textContent = w.m.l; } const c = $('pn-c'); if (c) { const s = w.c || ''; if (c.textContent !== s) c.textContent = s; }
    Bench.tick();
  },
  pnDraw(P, w) {
    const box = $('panel'), kind = P.panel, ks = []; box.dataset.k = kind; if (kind === 'bench') return this.pnBench(P, w, box); const mk = (key, label, off, cls, i) => { const b = el('button', (cls || '') + (ks.length === this.pnS ? ' at' : ''), label); b.disabled = !!off; const n = ks.length; tapped(b, () => { this.pnS = n; this.pnGo(n); }); ks.push([key, off]); return b; };
    const head = [el('h3', '', w.t)]; if (w.b) head.push(el('p', 'pb', w.b)); if (w.m) { const g = el('div', 'gauge'), n = el('i'); n.id = 'pn-m'; for (const [a, b, c] of w.m.z || []) { const z = el('u', c || ''); z.style.left = a * 100 + '%'; z.style.width = (b - a) * 100 + '%'; g.append(z); } g.append(n); const l = el('span', 'gl', w.m.l); l.id = 'pn-mt'; head.push(g, l); } { const c = el('strong', 'pc'); c.id = 'pn-c'; head.push(c); }
    if (kind === 'pad') {
      const L = P.len || 3, d = el('div', 'kv', this.kv.padEnd(L, '–').split('').join(' ')), g = el('div', 'kg'); for (const n of ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Clear', '0', 'Leave']) g.append(mk(n, n, 0, n.length > 1 ? 'txt' : '')); const x = el('div', 'po'); for (const [k, l, off] of w.o || []) x.append(mk(k, l, off)); box.replaceChildren(...head, d, g, x);
    } else if (kind === 'board') {
      const g = el('div', 'sws'); (w.o || []).forEach(([k, l, off, tag], i) => { const b = mk(k, '', off, 'sw' + (w.on && w.on[i] ? ' on' : '')); b.append(el('em', '', String(i + 1)), el('span', 'lv'), el('i', 'lp'), el('b', tag ? '' : 'no', tag || 'no label')); b.setAttribute('aria-label', `Breaker ${i + 1}${tag ? ', ' + tag : ''}: ${w.on && w.on[i] ? 'on' : 'off'}`); g.append(b); }); const f = el('div', 'load'); f.append(el('span', '', 'Load')); if (w.load) for (let i = 0; i < w.load[1]; i++) f.append(el('i', i < w.load[0] ? 'y' : '')); box.replaceChildren(...head, g, f, mk('leave', 'Step away', 0, 'lv2'));
    } else { const o = el('div', 'po'); (w.o || []).forEach(([k, l, off, tag], i) => { const b = mk(k, '', off); b.append(el('kbd', '', String(i + 1)), document.createTextNode(l)); if (tag) b.append(el('small', '', tag)); o.append(b); }); box.replaceChildren(...head, o); }
    this.pnK = ks; if (this.pnS >= ks.length) this.pnS = 0; const at = box.querySelector('.at'); if (at && box.scrollHeight > box.clientHeight + 2 && !In.touch) at.scrollIntoView({ block: 'nearest' });
  },
  /* a real thing in front of you, and one line under it */
  pnBench(P, w, box) {
    const t = el('div', 'bt'), g = el('div', 'bb'), ks = []; t.append(el('h3', '', w.t), el('p', '', w.b || ''), el('small', '', w.k || '')); (w.o || []).forEach(([k, l, off], i) => { const b = el('button', ''); b.disabled = !!off; b.append(el('kbd', '', String(i + 1)), document.createTextNode(l)); tapped(b, () => this.pnGo(i)); ks.push([k, off]); g.append(b); }); const x = el('button', 'out', In.touch ? 'Step back' : In.gp ? 'B: step back' : 'Space: step back'); tapped(x, () => Do('let')); g.append(x); box.replaceChildren(t, g); this.pnK = ks; Bench.sf = Math.max(Bench.sf || 0, (innerHeight - box.getBoundingClientRect().top + 8) / innerHeight);
  },
  pnGo(n) { const e = this.pnK && this.pnK[n]; if (!e) return; const [k, off] = e; if (off) return Snd.play('locked', .4); if (k === 'leave' || k === 'Leave') return Do('let'); if (k === 'Clear') { this.kv = ''; Snd.play('keypad'); return; } if (/^\d$/.test(k) && this.pnW && $('panel').dataset.k === 'pad') return this.dig(k); Snd.play('ui'); Do('pn', k); },
  dig(d) { const P = this.pnDef(); if (!P) return; Snd.play('keypad'); this.kv += d; if (this.kv.length >= (P.len || 3)) { const v = this.kv; this.kv = ''; Do('pn', v); } },
  pnKeys() {
    const P = this.pnDef(); if (!P || !this.pnK) return; if (P.bench) return Bench.keys(P); if (In.take('spc') || In.take('bag') || In.take('back')) return Do('let'); const pad = P.panel === 'pad', n = this.pnK.length, mv = d => { let k = this.pnS; for (let i = 0; i < n; i++) { k = (k + d + n) % n; if (!this.pnK[k][1]) break; } this.pnS = k; Snd.play('ui', .6); }; for (let i = 0; i < 10; i++) if (In.take('n' + i)) pad ? this.dig(String(i)) : this.pnGo((i + 9) % 10); if (In.take('bk')) { this.kv = ''; Snd.play('keypad'); }
    const col = pad ? 3 : 1; if (In.take('left')) mv(-1); if (In.take('right')) mv(1); if (In.take('up')) mv(-col); if (In.take('down')) mv(col); if (In.take('act')) this.pnGo(this.pnS); In.take('atk');
  }
});
Object.assign(Cmd, {
  pn(p, k) { const P = p.st === 'man' && Post.def(p.stn); if (P && P.hand && (typeof k === 'string' || typeof k === 'number')) P.hand(p, String(k)); },
  let(p) { if (p.st === 'man') Post.leave(p); }
});
