/* ---------- people: real bodies ----------
   Shapes, clothes, stance, bone weights and contact shadow are finished offline by tools/bake.py (base data CC0, see assets/CREDITS.md).
   Here they are unpacked, dyed, wounded, given hands that hold things, and moved.                                                      */
/* models and textures are in the page as text: thirteen bits to every two characters, out of ninety-one that mean nothing to HTML. build.mjs writes them */
const A91 = (() => { const t = new Uint8Array(128); let n = 0; for (let c = 33; c < 127; c++) if (c !== 60 && c !== 38 && c !== 92) t[c] = n++; return t; })();
const asset = n => { const e = document.getElementById('A_' + n); if (!e) return null; const s = e.textContent, m = +e.dataset.n, u = new Uint8Array(m); let b = 0, k = 0, o = 0; for (let i = 0; i + 1 < s.length; i += 2) { b |= (A91[s.charCodeAt(i)] + A91[s.charCodeAt(i + 1)] * 91) << k; k += 13; while (k > 7) { if (o < m) u[o++] = b & 255; b >>>= 8; k -= 8; } } return u; };
const gunz = async u => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
/* columns of small steps, low bytes then high bytes */
const unpk = u => { let o = 4 + (u[0] | u[1] << 8 | u[2] << 16); const h = JSON.parse(new TextDecoder().decode(u.subarray(4, o))); return { h, d16(n, k, T = Uint16Array) { const N = n * k, r = new T(N); for (let a = 0; a < k; a++) { let v = 0; for (let i = 0; i < n; i++) { const q = o + a * n + i, z = u[q] | u[q + N] << 8; v += (z >> 1) ^ -(z & 1); r[i * k + a] = v; } } o += 2 * N; return r; }, d8(n, k) { const r = new Uint8Array(n * k); for (let a = 0; a < k; a++) for (let i = 0; i < n; i++) r[i * k + a] = u[o + a * n + i]; o += n * k; return r; } }; };

/* which panels of each outfit are which garment; anything not listed is the top */
const PANEL = {
  male_casualsuit01: { legs: [0, 2] }, male_casualsuit02: { legs: [0, 1] }, male_casualsuit05: { legs: [0, 1], shirt: [9, 10, 11, 14] }, male_casualsuit06: { legs: [2, 3] }, male_worksuit01: { shirt: [0], metal: [3, 4, 7, 8, 9] },
  male_elegantsuit01: { legs: [3, 4], shirt: [6, 10, 11, 12, 13, 14], tie: [200], metal: [15, 16] }, 'toigo_male_double-breasted_suit': { legs: [0, 1, 4, 5], shirt: [2, 15, 16, 17], tie: [6, 7], top: [3, 8, 9, 10, 11, 14], lapel: [12, 13], rest: 'metal' },
  toigo_suit_with_dinner_jacket: { legs: [10, 11, 14, 15], shirt: [2, 16, 37, 39], tie: [0, 1, 7], lapel: [12, 13], top: [3, 4, 5, 6, 8, 9, 26, 27, 38], rest: 'metal' }, mindfront_kimono: { belt: [0] }, aethelraed_flapper_dress: { belt: [2, 3] }, female_elegantsuit01: { legs: [1] }, female_sportsuit01: { legs: [0, 1] }
};
/* colours: garment: [colour, roughness].  .9 is cloth, .5 leather, .3 rubber.  skin is a tint over the complexion; stub how much beard shows */
const DRESS = {
  ines: { skin: 0xf0e4da, hair: 0x35221b, iris: 0x5a3a22, top: [0x54303a, .92], legs: [0x2c2f38, .92], shoe: [0x2a2320, .45], s: .955 },
  dov: { skin: 0xf4e6dc, hair: 0x676058, iris: 0x5c6b52, top: [0x5f7078, .94], legs: [0x3a3c42, .92], shoe: [0x8d887b, .8], beard: [.015, 0x6e655b], stub: .9, s: 1.03 },
  ada: { skin: 0xeef4f8, hair: 0x15100d, iris: 0x2e1c10, top: [0x2b5a62, .92], legs: [0x2b5a62, .92], shoe: [0xc9c6bc, .6], s: .985 },
  cal: { skin: 0xf6e4d4, hair: 0x3c342c, iris: 0x5f7a84, top: [0x4a3422, .46], legs: [0x353f50, .92], shirt: [0xa8a290, .92], shoe: [0x2b211b, .42], stub: .75, s: 1.03 },
  priya: { skin: 0xdac2ae, hair: 0x1a120d, iris: 0x33210f, top: [0x3a4a37, .9], legs: [0x5a4c38, .92], shirt: [0x74563c, .92], shoe: [0x5e4326, .5], s: .955 },
  tom: { skin: 0xf4e8e2, hair: 0x8a7048, iris: 0x7a9aa4, top: [0x9aa6a2, .9], shirt: [0xa9a79c, .94], shoe: [0xb9b7ab, .34], glove: [0x24505e, .30, .10], stub: .4, s: 1.06 },
  june: { skin: 0xecccb4, hair: 0x532c22, iris: 0x5e6c40, top: [0xb4902c, .88], legs: [0x1e2024, .7], shoe: [0xb0b0aa, .7], glove: [0x24242a, .85, .012, 1], s: .93 },
  walt: { skin: 0xf0e2d8, hair: 0x9c988f, iris: 0x74889a, top: [0x222c46, .9], legs: [0x20283e, .92], shirt: [0xb9bcb6, .9], tie: [0x43181c, .8], shoe: [0x121212, .3], stub: .3, s: 1.0 },
  ambrose: { skin: 0xf6e4d8, hair: 0x7f7a70, iris: 0x58706c, top: [0x4a1c22, .82], legs: [0x17171a, .9], shirt: [0xb8b4a8, .9], tie: [0x141214, .5], lapel: [0x1b1416, .4], shoe: [0x101010, .22], s: 1.0 },
  halloran: { skin: 0xf6e8de, hair: 0x6e5c4a, iris: 0x6c7c84, top: [0x7c8c98, .92], legs: [0x2c3644, .92], sock: [0x4a4038, .8], shoe: [0x1b1a1a, .4], s: .975 },
  tully: { skin: 0xf0d2bc, hair: 0x77736a, iris: 0x5c6a50, top: [0x6c6a52, .94], legs: [0x2d2b27, .92], shoe: [0x221a14, .5], stub: 1, s: .995 },
  oduya: { skin: 0xdaf0f2, hair: 0x6a645e, iris: 0x2a1a10, top: [0x6b3038, .92], belt: [0x47202a, .92], sock: [0x3a2c28, .8], shoe: [0x1d1715, .45], s: .94 },
  lund: { skin: 0xf2dac6, hair: 0x9a8a6a, iris: 0x5a7690, top: [0x8a4a22, .72], legs: [0x33383a, .92], shirt: [0x5a6468, .92], shoe: [0x3a2f22, .5], stub: .9, s: 1.03 },
  patronA: { hair: 0x2a221b, top: [0x3c3a3e, .92], legs: [0x2c2b30, .92], shirt: [0x9a978c, .92], tie: [0x5a2a28, .8], shoe: [0x121110, .4], stub: .6, s: .99 },
  patronB: { hair: 0x4a3020, top: [0x5c2f3c, .92], legs: [0x1f1d22, .92], sock: [0x2a2222, .8], shoe: [0x151213, .35], s: .955 },
  patronC: { hair: 0x120e0b, top: [0x5a5236, .92], legs: [0x3a4658, .92], shirt: [0x8d8672, .92], shoe: [0x5a5a56, .75], stub: .6, s: 1.02 },
  patronD: { hair: 0x17120f, top: [0x4c6266, .92], legs: [0x3a3530, .92], shoe: [0x2a201a, .5], s: .95 },
  usher: { hair: 0x181310, top: [0x6a2420, .9], legs: [0x241c1c, .92], lapel: [0x4a1614, .6], shirt: [0xa29d90, .92], tie: [0x17120f, .6], metal: [0xb08a3e, .34], shoe: [0x121010, .3], s: .99 },
  robe: { vest: 0x8f897b, hair: 0x8f8a80, top: [0xa49c86, .96], belt: [0x8d8468, .96], sock: [0x8a8474, .95], shoe: [0x4a3a2a, .7], stub: .7, s: .97 },
  volunteer: { hair: 0x4a3a28, top: [0x4a5a44, .92], legs: [0x3a3f48, .92], shoe: [0x2c241c, .5], stub: .5, s: .98 },
  evacA: { hair: 0x9a968c, top: [0x4c3a28, .94], legs: [0x3a352e, .94], shirt: [0x8f8a78, .94], tie: [0x4a3a28, .8], shoe: [0x2a1f16, .5], stub: .9, s: .97 },
  evacB: { hair: 0x8f8a84, top: [0x6a5468, .94], belt: [0x4a3a48, .94], sock: [0x6a5a50, .85], shoe: [0x2a2220, .5], s: .93 },
  fitter: { hair: 0x120e0b, top: [0x3e4a5a, .92], shirt: [0x7f7a6c, .94], shoe: [0x2f261c, .55], stub: .5, s: 1.02 },
  guard: { hair: 0x2c241c, top: [0x39424a, .92], legs: [0x2a3036, .92], lapel: [0x323a42, .9], shirt: [0x8d929a, .92], tie: [0x1b1f24, .8], metal: [0x8c8878, .36], shoe: [0x121212, .3], stub: .5, s: .99 },
  soldier: { hair: 0x181410, top: [0x4c513c, .92], legs: [0x474c38, .92], shirt: [0x3e4332, .94], shoe: [0x15130f, .4], stub: .4, s: 1.0 },
  loper: { skin: 0xe6e0c8, hair: 0x2a241c, top: [0x6a6354, .95], legs: [0x3a3a3c, .95], s: 1.02 },
  usherB: { skin: 0x9da099, iris: 0xb9bcb4, top: [0x2e0c0b, .84], legs: [0x17130f, .92], shoe: [0x0e0c0b, .40], s: 1.32, w: .050 },
  chand: { skin: 0xa09c8b, iris: 0xb4b2a0, top: [0x181d16, .44], legs: [0x17150f, .92], shoe: [0x15110d, .5], s: 1.40, w: .060 },
  porter: { skin: 0x96a2a5, iris: 0xaab2b2, top: [0x4a514e, .40], legs: [0x12161a, .92], shoe: [0x0c0d0d, .34], s: 1.36, w: .054 },
  wick: { skin: 0x5a4a40, hair: 0x100c0a, top: [0x2a2622, .96], legs: [0x1c1a18, .96], shoe: [0x100e0c, .8], s: .99 },
  kept: { wax: [0x5c605c, 0xa9aea6], skin: 0xc4ced2, hair: 0x7c786a, iris: 0xa9bac2, top: [0x8e9aa0, .96], legs: [0x86929a, .96], s: 1.0 },
  keptB: { wax: [0x5c605c, 0xa9aea6], skin: 0xbecacf, hair: 0x2c2620, iris: 0x8fa0a8, top: [0x949c9c, .96], legs: [0x8c9496, .96], s: .97 },
  keptC: { wax: [0x5c605c, 0xa9aea6], skin: 0xc2cbce, hair: 0x3e2c22, iris: 0xa0b4a8, top: [0x8a9698, .96], legs: [0x828e92, .96], s: 1.03 },
  davy: { wax: [0x5c605c, 0xa9aea6], skin: 0xc2cdd6, hair: 0x4c3324, iris: 0x8fa8b4, top: [0x8e9aa0, .96], legs: [0x86929a, .96], s: .97 },
  marsh: { skin: 0xf2e4dc, hair: 0xb4b2ac, iris: 0x6f8894, top: [0x5b5546, .95], legs: [0x3c3a38, .94], sock: [0x6a5848, .85], shoe: [0x2c2018, .45], s: .935 },
  leung: { hair: 0x14110e, iris: 0x2a1c12, top: [0x4c513c, .92], legs: [0x474c38, .92], shirt: [0x3e4332, .94], shoe: [0x15130f, .4], stub: .3, s: .99 },
  soldierB: { hair: 0x181410, top: [0x50523e, .92], legs: [0x474a38, .92], shirt: [0x3e4332, .94], shoe: [0x15130f, .4], stub: .5, s: 1.04 }
};
/* somebody else, out of the same clothes: whose body it is, and where the face has been pushed about. Each push is [x, y, z from the point between the eyes, how far it reaches, dx, dy, dz], in metres and the same on both sides */
const ALIAS = {
  keptB: { of: 'kept', p: [[.052, -.080, -.030, .040, .0075, 0, 0], [0, -.112, .000, .030, 0, .0060, .003], [0, -.036, .020, .018, 0, .003, -.002], [.012, -.040, .010, .012, .0034, 0, 0], [.045, -.036, -.005, .030, .0055, 0, .001], [.030, .016, .004, .024, 0, -.0036, .0032]] },
  keptC: { of: 'kept', p: [[0, -.118, .000, .034, 0, -.0095, .0065], [0, -.034, .022, .020, 0, -.0045, .0070], [.050, -.070, -.030, .040, -.0045, 0, 0], [.074, -.012, -.085, .035, .0060, 0, 0], [.018, -.070, .010, .016, .0030, 0, 0], [0, .060, -.010, .060, 0, .0060, 0]] },
  leung: { of: 'soldier', p: [[.050, -.085, -.030, .040, -.0060, 0, 0], [0, -.114, .000, .030, 0, -.003, .003], [0, -.036, .020, .020, 0, .001, .0025], [.040, .018, .004, .026, 0, .0016, 0]] },
  soldierB: { of: 'soldier', p: [[.050, -.085, -.030, .045, .0080, 0, 0]] },
  davy: { of: 'kept', p: [[0, -.116, .000, .034, 0, .0055, -.002], [.046, -.056, -.016, .036, .0040, .001, .002], [0, -.036, .020, .018, 0, .0035, -.002], [.050, -.085, -.030, .040, -.0025, 0, 0]] },
  porter: { of: 'chand', p: [[0, -.122, .002, .042, 0, -.0150, .0070], [.046, -.058, -.016, .030, -.0085, 0, -.0030], [.032, .022, .006, .026, 0, -.0035, .0070], [0, -.034, .022, .020, 0, -.0060, .0075], [.078, -.014, -.088, .036, .0110, .0030, 0], [.052, -.094, -.034, .034, -.0050, -.0040, 0]] }
};

/* nobody in a crowd wears quite what the next one does: turn of hue, brightness, hair. A uniform only fades */
const DYES = [[0, 1, 1], [2.1, .92, .60], [4.2, 1.08, 1.5], [1.0, .78, 1.2], [5.3, 1.16, .75], [3.3, .88, 1.9], [0, .70, .5]], dyeOf = f => { const k = f.look || ''; if (f.ty !== 'walker' || !k.startsWith('w_')) return null; const i = (f.id * 5 + (f.id >> 3)) % 7, q = DYES[i]; return /patron|evac|volunteer/.test(k) ? q : [k === 'w_robe' && i % 2 ? 3.1 : 0, .78 + .055 * i, q[2]]; };
const bodyWide = k => (People.on(k) && DRESS[People.id(k)] || {}).w || 0;
const bodyScale = (k, d = 1) => { const c = People.on(k) && DRESS[People.id(k)]; return c && c.s || d; };
const People = {
  data: {}, topo: {}, tex: {}, wait: {}, HAS: null,
  id: k => k.replace(/^[xwz]_/, ''),
  on(k) { if (!this.HAS) { this.HAS = {}; if (typeof document !== 'undefined' && document.querySelectorAll) for (const e of document.querySelectorAll('[id^="A_p_"]')) this.HAS[e.id.slice(4)] = 1; for (const k in ALIAS) if (this.HAS[ALIAS[k].of]) this.HAS[k] = 1; } return !!this.HAS[this.id(k)]; },
  /* fetch everything these people need; draws nothing for them until it is here */
  need(ids) {
    if (!R3.gl) return Promise.resolve(); ids = [...new Set(ids.filter(k => this.on(k)).map(k => this.id(k)))]; for (const k in Mesh) if (/^(pb|ph|pg)_/.test(k) && !ids.includes(this.id(k.slice(3).split('|')[0]))) { R3.freeMesh(Mesh[k]); delete Mesh[k]; }
    /* the newest call decides what may be thrown away, and only once its own people are all here */
    const tk = this.tk = (this.tk || 0) + 1; return this.p = Promise.all(ids.map(i => this.load(i))).then(() => { if (tk !== this.tk) return this.p; const use = new Set(['eye', 'brow', ...Film.keep()]); for (const i of ids) for (const n of this.pics(this.data[i])) use.add(n); for (const k in this.tex) if (!use.has(k) && this.tex[k].t) { R3.gl.deleteTexture(this.tex[k].t); delete this.tex[k]; } });
  },
  pics: D => ['eye', 'brow', ...D.parts.flatMap(p => [p.x, p.n])].filter(Boolean),
  load(id) { return (this.wait[id] || (this.wait[id] = this.load_(id))).then(D => Promise.all(this.pics(D).map(n => this.image(n)))); },
  async load_(id) {
    const A = ALIAS[id]; if (A) {
      await this.load(A.of); const B = this.data[A.of], [, ey, ez] = B.eye, D = this.data[id] = { ...B, parts: B.parts.map(q => ({ ...q })) }; for (const q of D.parts) if (q.k !== 'arm') { let any = 0; const P = q.P.slice(); for (let i = 0; i < P.length; i += 3) { const x = P[i], y = P[i + 1] - ey, z = P[i + 2] - ez; if (y < -.22) continue; for (const [a, b, c, r, dx, dy, dz] of A.p) { const e = (Math.abs(x) - a) ** 2 + (y - b) ** 2 + (z - c) ** 2; if (e > r * r * 5) continue; const w = Math.exp(-e / (r * r)); P[i] += Math.sign(x) * dx * w * Math.min(1, Math.abs(x) / .006); P[i + 1] += dy * w; P[i + 2] += dz * w; any = 1; } } if (any) { q.P = P; q.N = this.normals(P, q.T); } }
      return D;
    }
    const r = unpk(await gunz(asset('p_' + id))), D = r.h; await Promise.all(D.parts.map(async p => { if (!this.topo[p.t]) this.topo[p.t] = (async () => { const t = unpk(await gunz(asset(p.t))), { n, m, t: k } = t.h, T = { n, m, vi: t.d16(m, 1), uv: t.d16(m, 2), tri: t.d16(k * 3, 1), bk: t.d8(n, 4), bw: t.d8(n, 4), pan: t.d8(m, 1) }; if (t.h.fing) { T.fk = t.d8(n, 4); T.fw = t.d8(n, 4); } if (t.h.v) T.v = t.d8(n, 1); return T; })(); p.T = await this.topo[p.t]; }));
    for (const p of D.parts) { const q = r.d16(p.T.n, 3, Int16Array); p.P = new Float32Array(q.length); for (let i = 0; i < q.length; i++) p.P[i] = q[i] / 24000 + (i % 3 === 1 ? .9 : 0); p.ao = r.d8(p.T.n, 1); p.N = this.normals(p.P, p.T); }
    this.data[id] = D; return D;
  },
  normals(P, T) {
    const N = new Float32Array(P.length), { vi, tri } = T; for (let i = 0; i < tri.length; i += 3) { const a = vi[tri[i]] * 3, b = vi[tri[i + 1]] * 3, c = vi[tri[i + 2]] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], wx = P[c] - P[a], wy = P[c + 1] - P[a + 1], wz = P[c + 2] - P[a + 2], x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx; for (const o of [a, b, c]) { N[o] += x; N[o + 1] += y; N[o + 2] += z; } }
    for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; } return N;
  },
  image(n) { return (this.tex[n] || (this.tex[n] = { p: this.image_(n) })).p; },
  async image_(n) {
    await 0; const gl = R3.gl, E = this.tex[n], u = asset(n); if (!u) return; const B = new Blob([u], { type: 'image/webp' }), reel = n.startsWith('film'), lim = ([512, 1024, 2048, 4096][R3.level] || 2048) * (reel ? 2 : 1); let im; try { im = await createImageBitmap(B, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch (e) { im = new Image(); im.src = URL.createObjectURL(B); await im.decode(); }
    if (im.width > lim) { const h = Math.round(im.height * lim / im.width); try { const b = await createImageBitmap(im, { resizeWidth: lim, resizeHeight: h, resizeQuality: 'high', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); im = b; } catch (e) { /* the full size does no harm */ } }
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, reel ? gl.R8 : gl.RGBA, reel ? gl.RED : gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const a = gl.getExtension('EXT_texture_filter_anisotropic'); if (a) gl.texParameterf(gl.TEXTURE_2D, a.TEXTURE_MAX_ANISOTROPY_EXT, 8); if (im.close) im.close(); E.t = t;
  },
  tx(n) { return n && this.tex[n] && this.tex[n].t; },

  /* ---- a body, without its hands ---- */
  body(k) { const id = this.id(k), D = this.data[id]; if (!D || !this.tx(D.parts[0].x)) { this.load(id); return null; } return mesh('pb_' + k, () => Giant.is(k) ? Giant.make(k) : this.make(k)); },
  dress: k => DRESS[People.id(k)] || {},
  wounds(k) {   /* where it came in, and what ran down */
    const id = this.id(k), D = this.data[id], rg = mulberry([...k].reduce((s, c) => s * 33 + c.charCodeAt(0) | 0, 11)), e = D.eye, L = []; if (k === id && !/^(loper|wick)$/.test(id)) return L; const s = rg() < .5 ? -1 : 1, my = D.mouth, cn = D.chin + .017;
    L.push([0, my, e[2] + .012, .040, .16, .9]); L.push([s * .055, cn - .035, e[2] - .085, .055, .34, 1]); if (rg() < .6) L.push([s * -.050, e[1] - .02 - rg() * .03, e[2] - .02, .030, .10, .9]); if (rg() < .7) L.push([(rg() - .5) * .16, 1.20 + rg() * .14, .13, .075, .26, .9]); if (rg() < .6) L.push([s * -.16, 1.33, .02, .07, .22, .85]); if (rg() < .55) L.push([(rg() - .5) * .2, .62 + rg() * .2, .08, .07, .22, .7]); return L;
  },
  bleed(L, x, y, z) { let w = 0; for (const [a, b, c, r, len, k] of L) { const dx = x - a, dy = y - b, dz = (z - c) * .7, d = Math.hypot(dx, dy, dz) / r; w = Math.max(w, k * (1.25 - d)); if (dy < 0 && len) { const q = Math.hypot(dx, dz) / (r * .85), t = -dy / len; if (q < 1.05 && t < 1) w = Math.max(w, k * (1.05 - q) * (1 - t) * 1.05); } } return clamp(w, 0, 1); },
  make(k) {
    const id = this.id(k), D = this.data[id], C = this.dress(k), W = this.wounds(k), GR = [], odd = /^(loper|wick)$/.test(id), dead = k !== id || odd, O = ['skin', 'cloth', 'shoe', 'tongue', 'teeth', 'eye', 'hair', 'fuzz'], L = D.parts.filter(p => p.k !== 'arm').sort((a, b) => O.indexOf(a.k) - O.indexOf(b.k)), sk = L[0], gr = dead ? this.growth(k) : GR, tint = C.skin || 0xf6ead8, hc = lin(C.hair || 0x2a221b), S = [], ey = D.eye;
    for (const p of L) {
      const h2 = p.k === 'cloth' ? lin((C.tie || [0x26201e])[0]) : hc, st = this.style(p, C, tint, hc, dead, id === 'wick'), wet = ['skin', 'cloth', 'shoe', 'teeth', 'tongue'].includes(p.k), P = p.P, N = p.N, T = p.T, sunk = dead && p.k === 'skin';
      S.push({ p, tri: T.tri, m: T.m, part: { a: p.x, b: p.n, k: p.k, hc: h2, two: p.k === 'cloth' || p.k === 'hair' || p.k === 'fuzz', cov: p.k === 'hair' || p.k === 'fuzz', ns: p.k === 'fuzz' || p.k === 'teeth' || p.k === 'tongue' || p.k === 'eye', g: p.k === 'skin' ? .008 : p.k === 'hair' ? .012 : p.k === 'eye' || p.k === 'teeth' || p.k === 'fuzz' ? .005 : .017 },
        fill: (v, o, i, q) => { const a = q * 3, s = st(T.pan[i], q); for (let e = 0; e < 3; e++) { v[o + e] = P[a + e]; v[o + 3 + e] = N[a + e]; v[o + 6 + e] = s.c[e]; } const gz = gr.length && (sunk || p.k === 'cloth') ? this.grease(gr, P, q) : 0; v[o + 9] = wet ? Math.max(this.bleed(W, P[a], P[a + 1], P[a + 2]), gz * .40) : 0; v[o + 10] = s.p; v[o + 11] = s.r; v[o + 12] = p.k === 'cloth' ? s.m + gz * .36 : s.m; v[o + 13] = p.ao[q] / 255; if (sunk) { const d = Math.min(Math.hypot(P[a] - ey[0], (P[a + 1] - ey[1] + .004) * 1.2), Math.hypot(P[a] + ey[0], (P[a + 1] - ey[1] + .004) * 1.2)), z = P[a + 2] > ey[2] - .04 ? 1 : 0, h = 1 - .58 * z * Math.exp(-d * d / .00055); for (let e = 0; e < 3; e++) v[o + 6 + e] *= h * (e ? 1 : .5 + .5 / Math.max(.4, h)); } } });
    }
    if (C.beard) { const B = this.beardTris(sk), T = sk.T, bc = lin(C.beard[1]), n = 11, cy = D.chin, mo = D.mouth, nose = (x, y, ny) => 1 - smooth(.20, .50, -ny) * smooth(.022, .016, Math.abs(x)) * smooth(mo + .004, mo + .009, y); for (let s = 1; s <= n; s++) S.push({ p: sk, vs: B.vs, tri: B.tri, m: B.vs.length, part: s === 1 ? { a: 'brow', k: 'beard', hc, cov: 1, ns: 1, g: 0 } : 0, fill: (v, o, i, q) => { const a = q * 3, t = s / n, g = smooth(.26, .74, T.v[q] / 255) * nose(sk.P[a], sk.P[a + 1], sk.N[a + 1]), h = C.beard[0] * t * g * g * lerp(.26, 1, smooth(cy + .060, cy + .010, sk.P[a + 1])) * (1 - .52 * smooth(.030, .066, Math.abs(sk.P[a]))); for (let e = 0; e < 3; e++) { v[o + e] = sk.P[a + e] + sk.N[a + e] * h - (e === 1 ? h * .45 : 0); v[o + 3 + e] = sk.N[a + e]; v[o + 6 + e] = bc[e]; } v[o + 9] = this.bleed(W, sk.P[a], sk.P[a + 1], sk.P[a + 2]); v[o + 10] = 36; v[o + 11] = t; v[o + 12] = g; v[o + 13] = sk.ao[q] / 255; } }); }
    /* waistcoats, bibs, armbands: cut out of the clothes underneath, one layer up */
    for (const Y of LAYER[id] || []) for (const p of L.filter(p => p.k === 'cloth')) {
      const P = p.P, N = p.N, T = p.T, U = Y.print && AT[Y.print], H_ = U && Y.w * (U[3] - U[1]) / (U[2] - U[0]) / _atw, dv = new Map(), sd = q => { let r = dv.get(q); if (r === undefined) { const a = q * 3, x = P[a], y = P[a + 1], z = P[a + 2]; dv.set(q, r = U ? (N[a + 2] * (Y.bk ? -1 : 1) < .15 || _ARMS.has(T.bk[q * 4]) ? -.02 : Math.min(Y.w / 2 - Math.abs(x - Y.x0), H_ / 2 - Math.abs(y - Y.y0))) : Y.sd(x, y, z, T.bk[q * 4], (Math.abs(x) - A5_[0]) * UP_[0] + (y - A5_[1]) * UP_[1] + (z - A5_[2]) * UP_[2])); } return r; }, mp = new Map(), vs = [], tri = [], c = U ? [1, 1, 1] : lin(Y.c[0]);
      for (let i = 0; i < T.tri.length; i += 3) { const a = [T.tri[i], T.tri[i + 1], T.tri[i + 2]]; if (!a.some(j => sd(T.vi[j]) > 0)) continue; for (const j of a) { if (!mp.has(j)) { mp.set(j, vs.length); vs.push(j); } tri.push(mp.get(j)); } } if (!tri.length) continue;
      S.push({ p, vs, tri, m: vs.length, part: { a: p.x, b: p.n, k: 'layer', hc, two: 1, ns: U ? 1 : 0, g: U ? .010 : .017 }, fill: (v, o, i, q) => { const a = q * 3; for (let e = 0; e < 3; e++) { v[o + e] = P[a + e] + N[a + e] * Y.off; v[o + 3 + e] = N[a + e]; v[o + 6 + e] = c[e]; } v[o + 9] = this.bleed(W, P[a], P[a + 1], P[a + 2]); v[o + 10] = U ? 40 : 39; v[o + 11] = U ? .9 : Y.c[1]; v[o + 12] = sd(q); v[o + 13] = lerp(p.ao[q] / 255, 1, .4); }, uv: U && (q => { const a = q * 3, s = (P[a] - Y.x0) / Y.w; return [lerp(U[0], U[2], Y.bk ? .5 - s : .5 + s), lerp(U[1], U[3], .5 - (P[a + 1] - Y.y0) / H_)]; }) });
    }
    if (dead) this.waxes(k, D, L.filter(p => p.k === 'skin' || p.k === 'cloth'), S, hc);
    let M = 0, K = 0; for (const s of S) { s.m0 = M; M += s.m; K += s.tri.length; } const v = new Float32Array(M * VS), ix = new Uint32Array(K), parts = [], far = []; let k0 = 0;
    for (const s of S) { const T = s.p.T; for (let j = 0; j < s.m; j++) { const i = s.vs ? s.vs[j] : j, q = T.vi[i], o = (s.m0 + j) * VS; s.fill(v, o, i, q); this.bone(v, o, T.bk, T.bw, q); if (s.uv) { const w = s.uv(q); v[o + 17] = w[0]; v[o + 18] = w[1]; } else { v[o + 17] = T.uv[i * 2] / 65535; v[o + 18] = 1 - T.uv[i * 2 + 1] / 65535; } } if (s.part) parts.push(Object.assign(s.part, { o: k0, n: 0 })); const p = parts[parts.length - 1]; for (let i = 0; i < s.tri.length; i++) ix[k0++] = s.tri[i] + s.m0; p.n = k0 - p.o; }
    return this.pack(v, ix, M, parts, far);
  },
  /* every piece also gets a coarse outline, for shadows and for people across the room: the same points, fewer of them */
  pack(v, ix, M, parts) {
    const far = []; let o2 = ix.length; for (const p of parts) { if (!p.g) { p.o2 = p.o; p.n2 = p.k === 'beard' ? Math.floor(p.n / 11) * 5 : p.n; continue; } const mp = new Map(), g = p.g, rep = i => { const a = i * VS, c = (e, s) => Math.round(v[a + e] / g) & 255 | 0, key = ((c(0) * 256 + c(1)) * 256 + c(2)) * 4096 + (p.nu ? 0 : (Math.floor(v[a + 17] * 24) & 63) * 64 + (Math.floor(v[a + 18] * 24) & 63)); let r = mp.get(key); if (r === undefined) mp.set(key, r = i); return r; }, n0 = far.length; for (let i = p.o; i < p.o + p.n; i += 3) { const a = rep(ix[i]), b = rep(ix[i + 1]), c = rep(ix[i + 2]); if (a !== b && b !== c && a !== c) far.push(a, b, c); } p.o2 = o2 + n0; p.n2 = far.length - n0; }
    const I = new Uint32Array(ix.length + far.length); I.set(ix); I.set(far, ix.length); return Object.assign(new MB(), { v, i: I, n: M, parts, pk: 1 });
  },
  /* tallow: it comes through at the neck and shoulders first, and it runs */
  growth(k) {
    const id = this.id(k), D = this.data[id], e = D.eye, rg = mulberry([...k].reduce((s, c) => s * 37 + c.charCodeAt(0) | 0, 5)), s = rg() < .5 ? 1 : -1, L = [];
    if (id === 'wick') return L; L.push([s * .060, D.chin - .003, e[2] - .10, .055 + rg() * .02, .016 + rg() * .008, 2], [s * .13, 1.455, .0, .085 + rg() * .03, .022 + rg() * .010, 1.8]); if (rg() < .75) L.push([-s * .15, 1.40, .03, .07, .018, 2]); if (rg() < .6) L.push([s * .055, e[1] + .035, e[2] - .045, .036, .011, 2.6]); if (rg() < .6) L.push([(rg() - .5) * .16, 1.24 + rg() * .1, .13, .075, .018, 2.4]); if (id === 'loper') L.push([0, 1.40, -.12, .16, .040, 1.2], [s * .1, 1.2, -.12, .11, .03, 1.4]); if (id === 'loper') for (let i = 0; i < 6; i++) L.push([(i % 2 - .5) * .012, 1.42 - i * .066, -.14, .040, .034 - i * .003, .9]); return L;
  },
  swell: (g, P, q) => { const [cx, cy, cz, R, , run, holes] = g, x = P[q * 3] - cx, y = P[q * 3 + 1] - cy, z = P[q * 3 + 2] - cz, dn = y < 0 ? y / run : y; if (holes) for (const [a, b, c, u, w] of holes) { const d = Math.hypot((P[q * 3] - a) / u, (P[q * 3 + 1] - b) / w, (P[q * 3 + 2] - c) / u * .5); if (d < 1.25) return (d - 1) * .5; } if (Math.abs(x) > R * 1.8 || Math.abs(z) > R * 1.8 || Math.abs(dn) > R * 1.8) return -1; return 1 - Math.hypot(x, dn, z) / R - (n3(P[q * 3] * 34 + 7, P[q * 3 + 1] * 34 / (y < 0 ? 4 : 1), P[q * 3 + 2] * 34 + 3) - .5) * .70; },
  grease(L, P, q) { let m = -1; for (const g of L) m = Math.max(m, this.swell(g, P, q)); return smooth(-.62, .02, m); },
  waxes(k, D, L, S, hc) {
    let first = 1; const wc_ = (DRESS[this.id(k)] || {}).wax || [0x6b5637, 0xb8a884], lo = lin(wc_[0]), hi = lin(wc_[1]); for (const G_ of this.growth(k)) for (const p of L) {
      const H = G_[4], P = p.P, N = p.N, T = p.T, val = new Map(), f = q => { let r = val.get(q); if (r === undefined) val.set(q, r = this.swell(G_, P, q)); return r; }, mp = new Map(), vs = [], tri = [];
      for (let i = 0; i < T.tri.length; i += 3) { const a = [T.tri[i], T.tri[i + 1], T.tri[i + 2]]; if (!a.some(j => f(T.vi[j]) > -.16)) continue; for (const j of a) { if (!mp.has(j)) { mp.set(j, vs.length); vs.push(j); } tri.push(mp.get(j)); } } if (!tri.length) continue;
      const hgt = q => { const r = f(q), fr = p.k === 'cloth' ? .38 : 1, b = n3(P[q * 3] * 88 * fr, P[q * 3 + 1] * 17 * fr, P[q * 3 + 2] * 88 * fr), l = n3(P[q * 3] * 40 * fr + 5, P[q * 3 + 1] * 40 * fr, P[q * 3 + 2] * 40 * fr); let c = 1; if (G_[7]) for (const [a, d, e, u] of G_[7]) c *= 1 - .93 * Math.exp(-((P[q * 3] - a) ** 2 + (P[q * 3 + 1] - d) ** 2 + ((P[q * 3 + 2] - e) * .5) ** 2) / (u * u)); return .0007 + (r <= 0 ? 0 : c * H * (1 - Math.pow(1 - Math.min(1, r * 1.5), 2)) * (.30 + .85 * b + .40 * l)); }, W_ = new Map(), nm = {}; { const vi = vs.map(j => { const q = T.vi[j]; if (!W_.has(q)) W_.set(q, W_.size); return W_.get(q); }), Q = new Float32Array(W_.size * 3); vs.forEach((j, n) => { const q = T.vi[j] * 3, h = hgt(T.vi[j]); for (let e = 0; e < 3; e++) Q[vi[n] * 3 + e] = P[q + e] + N[q + e] * h - (e === 1 ? h * .35 : 0); }); nm.Q = Q; nm.N = this.normals(Q, { vi, tri }); }
      S.push({ p, vs, tri, m: vs.length, part: first ? { a: 'brow', k: 'wax', hc, g: .010 } : 0, fill: (v, o, i, q) => { const a = W_.get(q) * 3, t = clamp(f(q) * 1.4, 0, 1), b = n3(P[q * 3] * 50 + 9, P[q * 3 + 1] * 20, P[q * 3 + 2] * 50); for (let e = 0; e < 3; e++) { v[o + e] = nm.Q[a + e]; v[o + 3 + e] = nm.N[a + e]; v[o + 6 + e] = lerp(lo[e], hi[e], .25 + t * (.25 + .50 * b)); } if (G_[7]) for (const [x, y, z, u, dk] of G_[7]) if (dk) { const g = 1 - dk * Math.exp(-((P[q * 3] - x) ** 2 + (P[q * 3 + 1] - y) ** 2 + ((P[q * 3 + 2] - z) * .5) ** 2) / (u * u * .75)); for (let e = 0; e < 3; e++) v[o + 6 + e] *= g * (e ? g : 1); } v[o + 9] = 0; v[o + 10] = 41; v[o + 11] = .3; v[o + 12] = f(q); v[o + 13] = lerp(p.ao[q] / 255, 1, .3); } }); first = 0;
    }
  },
  beardTris(p) { const T = p.T, f = i => T.v[T.vi[i]] > 90, mp = new Map(), vs = [], tri = []; for (let i = 0; i < T.tri.length; i += 3) { const a = [T.tri[i], T.tri[i + 1], T.tri[i + 2]]; if (!a.some(f)) continue; for (const q of a) { if (!mp.has(q)) { mp.set(q, vs.length); vs.push(q); } tri.push(mp.get(q)); } } return { vs, tri }; },
  bone(v, o, bk, bw, q) { q *= 4; v[o + 14] = bk[q] + bk[q + 1] * 32 + bk[q + 2] * 1024 + bk[q + 3] * 32768; v[o + 15] = bw[q] + bw[q + 1] * 256; v[o + 16] = bw[q + 2] + bw[q + 3] * 256; },
  /* colour and stuff of every point of a part */
  style(p, C, tint, hc, dead, char) {
    const s = (c, P_, r, m = 0) => ({ c: typeof c === 'number' ? lin(c) : c, p: P_, r, m }), dirt = dead ? .6 : .12;
    if (p.k === 'skin' || p.k === 'arm') { const q = s(tint, char ? 37 : 31, .46), T = p.T, sb = C.stub || 0, vest = C.vest && p.k === 'skin' ? s(C.vest, 32, .93, .2) : 0, w = C.sock && p.k === 'skin' ? s(lin(C.sock[0]).map(x => x * 2.1), 31, .5) : 0; return (a, i) => { if (w && p.P[i * 3 + 1] < .80) return w; if (vest && p.P[i * 3 + 1] < 1.405) return vest; q.m = T.v ? sb * T.v[i] / 255 : 0; return q; }; }
    if (p.k === 'eye') { const q = s(C.iris || 0x6a6a5a, 34, .08); return () => q; } if (p.k === 'teeth') { const q = s(dead ? 0x9a8658 : 0xb8b09a, 35, .25); return () => q; } if (p.k === 'tongue') { const q = s(dead ? 0x3a1c1c : 0x8a4a44, 38, .3); return () => q; }
    if (p.k === 'hair') { const q = s(hc, 33, .5, 0); return () => q; } if (p.k === 'fuzz') { const b = s(hc.map((x, e) => x * lerp(.8, [.60, .49, .38][e], smooth(.06, .16, hc[1]))), 33, .6, 1), l = s(0x0c0908, 33, .6, 1); return a => a ? l : b; }
    if (p.k === 'shoe' && !char) { const a = s((C.shoe || [0x1b1816])[0], 32, (C.shoe || [0, .4])[1], dirt), b = s((C.sock || [0x222222])[0], 32, (C.sock || [0, .9])[1], dirt); return i => i ? b : a; }
    if (char) { const q = s(0x0a0808, 37, .7, 1); return () => q; } const pn = PANEL[p.x.slice(2)] || {}, mp = {}, g = n => { const c = C[n] || C.top || [0x555555, .9]; return n === 'metal' ? s(C.metal ? C.metal[0] : 0x2a2a28, 32, C.metal ? C.metal[1] : .4, 2 + dirt) : s(c[0], 32, c[1], dirt); }; for (const n in pn) if (n !== 'rest') { const q = g(n); for (const i of pn[n]) mp[i] = q; } const r = g(pn.rest || 'top'); return i => mp[i] || r;
  },

  /* ---- hands: the fingers close round whatever radius they are given ---- */
  hand(k, s, q) {
    const id = this.id(k); if (!this.data[id]) return null; return mesh('ph_' + k + '|' + (s > 0 ? 'L' : 'R') + (q ? (q.gun ? 'g' : '') + (q.w ? Math.round(q.w * 1000) : q.open ? 'o' : q.claw ? 'c' : '') : ''), () => this.makeHand(k, s, q || {}));
  },
  makeHand(k, s, q) {
    const id = this.id(k), D = this.data[id], C = this.dress(k), p = D.parts.find(z => z.k === 'arm'), T = p.T, dead = k !== id || /^(loper|wick)$/.test(id), H = C.w ? M4.mul(BIND_()[7], M4.trs(-C.w, 0, 0, 0, 0, 0)) : BIND_()[7], Hi = M4.inv(H), J_ = []; for (let i = 0; i < 24; i++) J_.push(M4.pt(H, D.jj[i * 3], D.jj[i * 3 + 1], D.jj[i * 3 + 2]).slice(0, 3));
    /* 0-3 palm bones, 4-6 thumb, 7.. fingers by threes, 19-23 the tips */
    const X = Array.from({ length: 20 }, () => M4.id()), w = q.w || 0, R = Math.max(.019, w + .009), cx = .2350 - R, cy = .848, ang = f => [f, f + 1, f + 2, 19 + (f - 4) / 3]; const zrot = (P, a) => { const c = Math.cos(a), n = Math.sin(a), m = M4.id(); m[0] = c; m[1] = n; m[4] = -n; m[5] = c; m[12] = P[0] - c * P[0] + n * P[1]; m[13] = P[1] - n * P[0] - c * P[1]; return m; };
    for (let f = 1; f < 5; f++) {
      const b = ang(4 + f * 3), pt = b.map(i => J_[i]), M = [M4.id()], th = .0088 - (f === 4 ? .001 : 0); let dirs = [];
      if (w) { const gun = q.gun && f === 1, r = [w + th + (gun ? .016 : 0), w + th + (gun ? .012 : 0), w + th]; let cur = M4.id(); for (let j = 0; j < 3; j++) { const A = M4.pt(cur, ...pt[j]), Bp = M4.pt(cur, ...pt[j + 1]), dx = cx - A[0], dy = cy - (gun ? .010 : 0) - A[1], l = Math.hypot(dx, dy), to = Math.atan2(dy, dx) + Math.asin(Math.min(1, r[j] / l)), fr = Math.atan2(Bp[1] - A[1], Bp[0] - A[0]); let t = ((to - fr) % TAU + TAU) % TAU; if (t > PI) t -= TAU; t = clamp(t, j ? -1.85 : -1.6, .1) * (gun && j === 2 ? .5 : 1); cur = M4.mul(zrot(A, t), cur); X[b[j]] = cur; } }
      else { const a = q.open ? [.02 + f * .015, .10, .05] : q.claw ? k[0] === 'z' ? [.06 + f * .05, .34 + f * .03, .20] : [.30, .75 + f * .04, .45] : [.16 + f * .05, .26 + f * .06, .16]; let cur = M4.id(); for (let j = 0; j < 3; j++) { const A = M4.pt(cur, ...pt[j]); cur = M4.mul(zrot(A, -a[j]), cur); X[b[j]] = cur; } }
    }
    {   /* the thumb comes round to meet them */
      const b = [4, 5, 6, 19], tg = w ? (q.gun ? [cx - w - .010, cy - .030, .062] : [cx - (w + .0095) * .93, cy - (w + .0095) * .30, .034 + w * .3]) : q.open ? null : [J_[19][0] - .010, J_[19][1] + .004, J_[19][2] - .008]; if (tg) for (let it = 0; it < 14; it++) for (let j = 2; j >= 0; j--) { const A = M4.pt(X[b[j]], ...J_[b[j]]), E = M4.pt(X[6], ...J_[19]), u = E.slice(0, 3).map((x, i) => x - A[i]), t = tg.map((x, i) => x - A[i]), lu = Math.hypot(...u), lt = Math.hypot(...t), ax = [u[1] * t[2] - u[2] * t[1], u[2] * t[0] - u[0] * t[2], u[0] * t[1] - u[1] * t[0]], sn = Math.hypot(...ax) / (lu * lt), cs = (u[0] * t[0] + u[1] * t[1] + u[2] * t[2]) / (lu * lt); if (sn < 1e-4) continue; const a = clamp(Math.atan2(sn, cs), -.5, .5) * (j ? .5 : .34), M = axis_(ax.map(x => x / (sn * lu * lt)), a, A); for (let e = j; e < 3; e++) X[b[e]] = M4.mul(M, X[b[e]]); }
    }
    for (let i = 7; i < 19; i++) X[i] = X[i]; const n = T.n, P = new Float32Array(n * 3), o1 = [0, 0, 0]; for (let i = 0; i < n; i++) { const a = i * 3, h = M4.pt(H, p.P[a], p.P[a + 1], p.P[a + 2]); let x = 0, y = 0, z = 0; for (let e = 0; e < 4; e++) { const g = T.fw[i * 4 + e] / 255; if (!g) continue; const b = T.fk[i * 4 + e]; if (b < 5) { x += h[0] * g; y += h[1] * g; z += h[2] * g; } else { const r = M4.pt(X[b - 1], h[0], h[1], h[2]); x += r[0] * g; y += r[1] * g; z += r[2] * g; } } const r = M4.pt(Hi, x, y, z); P[a] = r[0] * s; P[a + 1] = r[1]; P[a + 2] = r[2]; }
    if (Giant.is(k)) return Giant.hand(k, s, q, p, P, H, Hi, X, J_);
    const TR = s > 0 ? T.tri : (() => { const t = new Uint16Array(T.tri.length); for (let i = 0; i < t.length; i += 3) { t[i] = T.tri[i]; t[i + 1] = T.tri[i + 2]; t[i + 2] = T.tri[i + 1]; } return t; })(), N = this.normals(P, { vi: T.vi, tri: TR }), hc = lin(C.hair || 0x2a221b), st = this.style(p, C, C.skin || 0xf6ead8, hc, dead, id === 'wick')(0, 0), G_ = C.glove, inG = i => { const a = T.vi[i] * 3; const h = M4.pt(H, p.P[a], p.P[a + 1], p.P[a + 2]); if (h[1] > .942 + G_[2]) return 0; if (!G_[3]) return 1; let f = 0; for (let e = 0; e < 4; e++) { const b = T.fk[T.vi[i] * 4 + e] - 1; if (b >= 4 && (b - 4) % 3 > 0) f += T.fw[T.vi[i] * 4 + e]; } return f < 90; };
    const v = new Float32Array(T.m * VS * (G_ ? 2 : 1)), I1 = [], I2 = [], rg = mulberry(id.length * 7 + s), bl = dead ? .35 + rg() * .5 : 0; for (let i = 0; i < T.m; i++) { const a = T.vi[i] * 3, o = i * VS; for (let e = 0; e < 3; e++) { v[o + e] = P[a + e]; v[o + 3 + e] = N[a + e]; v[o + 6 + e] = st.c[e]; } const h = M4.pt(H, p.P[a], p.P[a + 1], p.P[a + 2]); v[o + 9] = clamp(bl * (1.1 - Math.max(0, h[1] - .80) * 7) + .1 * (dead ? 1 : 0), 0, 1); v[o + 10] = st.p; v[o + 11] = st.r; v[o + 12] = 0; v[o + 13] = lerp(p.ao[T.vi[i]] / 255, 1, .25); this.bone(v, o, T.bk, T.bw, T.vi[i]); if (s < 0) v[o + 14] = this.flip(v[o + 14]); v[o + 17] = T.uv[i * 2] / 65535; v[o + 18] = 1 - T.uv[i * 2 + 1] / 65535; if (G_) { const g = (T.m + i) * VS, c = lin(G_[0]); for (let e = 0; e < VS; e++) v[g + e] = v[o + e]; for (let e = 0; e < 3; e++) { v[g + e] += N[a + e] * .0013; v[g + 6 + e] = c[e]; } v[g + 10] = 9; v[g + 11] = G_[1]; v[g + 12] = 0; v[g + 13] = 1; v[g + 9] = 0; } }
    for (let i = 0; i < TR.length; i += 3) { const a = [TR[i], TR[i + 1], TR[i + 2]]; if (G_ && a.every(inG)) I2.push(...a.map(x => x + T.m)); else I1.push(...a); } return this.pack(v, new Uint32Array([...I1, ...I2]), T.m * (G_ ? 2 : 1), [{ o: 0, n: I1.length, a: p.x, k: 'arm', hc, g: .008 }, ...(I2.length ? [{ o: I1.length, n: I2.length, a: 'brow', k: 'glove', hc, g: .008 }] : [])]);
  },
  FL: [0, 1, 2, 3, 4, 8, 9, 10, 5, 6, 7, 14, 15, 16, 11, 12, 13, 18, 17, 19, 20, 21, 23, 22, 25, 24],
  flip(x) { const F = this.FL; return F[x & 31] + F[x >> 5 & 31] * 32 + F[x >> 10 & 31] * 1024 + F[x >> 15 & 31] * 32768; },

  /* ---- everything about one person, on to the list of things to draw ---- */
  put(sc, a, k, o) {
    const m = this.body(k); if (!m) return; const q = Object.assign({ bones: this.bones(a.rig, k), char: 1 }, o); sc.items.push(Object.assign({ mesh: m }, q)); const w = Wear.mesh(k); if (w) sc.items.push(Object.assign({ mesh: w }, q)); for (const [s, g] of [[1, a.qL], [-1, a.qR]]) { const h = this.hand(k, s, g); if (h) sc.items.push(Object.assign({ mesh: h }, q)); }
    if (k[0] === 'z') { const b = q.beat === undefined ? 1 : q.beat, B = q.bones; sc.items.push({ mesh: Giant.heart(this.id(k)), m: M4.mul(B.subarray(32, 48), M4.trs(...Giant.HEART, .12, .2, -.18, .94 + .09 * b)), char: 1, hrt: 1, grow: q.beat === undefined ? 1.2 : .12 + 1.08 * b }); }
  },
  /* faces: blinking, glancing about, talking, and what is left of that afterwards */
  face(a, dt, time, dead) {
    const F = a.rig.face || (a.rig.face = { jaw: 0, lid: 0, x: 0, y: 0 }), R = Math.random; F.nb = (F.nb ?? R() * 3) - dt; F.ns = (F.ns ?? 0) - dt; const sick = clamp((a.fever || 0) / 100, 0, 1), st = a.st; let jaw = 0, lid = .03 + .16 * sick;
    if (F.nb < -.17) F.nb = 1.6 + R() * 3.6; if (F.ns < 0) { F.ns = .5 + R() * 2.4; F.gx = (R() - .5) * .42; F.gy = (R() - .5) * .16; }
    if (dead) { jaw = .15 + .05 * Math.sin(time * 1.3 + (a.id || 0) * 1.7); lid = .10; F.gx *= .4; if (st === 'chase' || st === 'bang') jaw = .24 + .08 * Math.sin(time * 5 + (a.id || 0)); if (st === 'wind' || st === 'grab' || st === 'strike') jaw = .46; if (st === 'tear') jaw = a.t < 1.15 ? .10 : .62; if (st === 'dead') { jaw = .22; lid = .16; } if (st === 'seat') { jaw = .04; lid = .30; } if (a.ty === 'loper') { jaw = jaw * 1.45 + .06; lid = -.04; } }
    else { if (a.sayT > 0 || a.talkT > 0) { a.talkT -= dt; jaw = .03 + .17 * Math.abs(Math.sin(time * 11.3) * Math.sin(time * 4.1 + 1)); } if (st === 'hurt' || st === 'held') { jaw = .24; lid = .22; } if (st === 'down') { jaw = .07; lid = .22; } if (st === 'slumped') { jaw = Math.max(jaw, .03); lid = Math.max(lid, .30 + .14 * Math.sin(time * .5)); } if (F.nb < 0) lid = Math.max(lid, .62 * Math.sin(clamp(-F.nb / .17, 0, 1) * PI)); }
    F.jaw = damp(F.jaw, jaw, 18, dt); F.lid = F.nb < 0 && !dead ? lid : damp(F.lid, lid, 12, dt); F.x = damp(F.x, F.gx || 0, 26, dt); F.y = damp(F.y, F.gy || 0, 26, dt);
  },

  /* ---- movement: seventeen joints from the rig, nine more worked out here ---- */
  bones(rig, k) {
    const D = this.data[this.id(k)], B = rig.B, gi = Giant.is(k), o = rig.HB || (rig.HB = new Float32Array((gi ? 32 : 26) * 16)), BD = BIND_(), F = rig.face || (rig.face = { jaw: 0, lid: 0, x: 0, y: 0 }); o.set(B.subarray(0, 17 * 16)); const w = this.dress(k).w || 0; for (const j of [5, 6, 7, 8, 9, 10]) { const m = o.subarray(j * 16, j * 16 + 16); M4.mul(B.subarray(j * 16, j * 16 + 16), BD[j], m); if (w) { const s = j < 8 ? -w : w; for (let e = 0; e < 3; e++) m[12 + e] += m[e] * s; } } const g = j => o.subarray(j * 16, j * 16 + 16);
    half_(g(2), g(5), [A5_[0] + w, A5_[1], A5_[2]], g(17)); half_(g(2), g(8), [-A5_[0] - w, A5_[1], A5_[2]], g(18)); twist_(g(6), g(7), LO_, [A6_[0] + w, A6_[1], A6_[2]], g(24)); twist_(g(9), g(10), [-LO_[0], LO_[1], LO_[2]], [-A6_[0] - w, A6_[1], A6_[2]], g(25));
    const H = g(4), e = D ? D.eye : [.03, 1.66, .11], jw = D ? D.jaw : [0, 1.6, .05], rx = (p, x, y, t) => { const c = Math.cos(x), s = Math.sin(x), d = Math.cos(y), n = Math.sin(y), m = M4.id(); /* turn about x, then about y */ m[0] = d; m[2] = -n; m[4] = n * s; m[5] = c; m[6] = d * s; m[8] = n * c; m[9] = -s; m[10] = d * c; for (let i = 0; i < 3; i++) m[12 + i] = p[i] - (m[i] * p[0] + m[4 + i] * p[1] + m[8 + i] * p[2]); M4.mul(H, m, t); };
    rx([0, jw[1], jw[2]], F.jaw, 0, g(19)); rx([0, e[1], e[2]], F.lid + F.y * .5, 0, g(20)); rx([0, e[1], e[2]], -F.lid * .22 + F.y * .3, 0, g(21)); rx(e, F.y, F.x, g(22)); rx([-e[0], e[1], e[2]], F.y, F.x, g(23)); if (gi) Giant.sway(rig, o); return o;
  }
};
/* the stance the meshes are kept in, and the way from there to arms hanging straight */
const nz_ = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, cr_ = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dt_ = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const UP_ = nz_([.664, -.747, .025]), LO_ = nz_([.505, -.479, .717]), A5_ = [.185, 1.425, 0], A6_ = (l => A5_.map((v, i) => v + UP_[i] * l))(Math.hypot(.037, .27, .008)), A7_ = (l => A6_.map((v, i) => v + LO_[i] * l))(Math.hypot(.018, .245, .02));
const mt_ = (R, a, b) => { const m = M4.id(); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) m[c * 4 + r] = R[r][c]; for (let i = 0; i < 3; i++) m[12 + i] = b[i] - dt_(R[i], a); return m; }, mm_ = (A, B) => A.map(r => [0, 1, 2].map(c => r[0] * B[0][c] + r[1] * B[1][c] + r[2] * B[2][c])), tp_ = A => [0, 1, 2].map(i => [A[0][i], A[1][i], A[2][i]]);
const r2_ = (a, b) => { a = nz_(a); b = nz_(b); const v = cr_(a, b), c = 1 / (1 + dt_(a, b)), K = [[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]], Q = mm_(K, K); return K.map((r, i) => r.map((x, j) => (i === j ? 1 : 0) + x + Q[i][j] * c)); }, fr_ = (z, x) => { z = nz_(z); const d = dt_(x, z); x = nz_(x.map((v, i) => v - z[i] * d)); return tp_([x, cr_(z, x), z]); };
const axis_ = (u, a, p) => { const c = Math.cos(a), s = Math.sin(a), t = 1 - c, [x, y, z] = u; return mt_([[t * x * x + c, t * x * y - s * z, t * x * z + s * y], [t * x * y + s * z, t * y * y + c, t * y * z - s * x], [t * x * z - s * y, t * y * z + s * x, t * z * z + c]], p, p); };
let BD_ = null; const BIND_ = () => {
  if (BD_) return BD_; const R5 = r2_(UP_, REST[6].map((v, i) => v - REST[5][i])), q = R5.map(r => dt_(r, LO_)), R6 = mm_(r2_(q, REST[7].map((v, i) => v - REST[6][i])), R5), R7 = mm_(fr_([.022, -.996, .078], [0, .078, .997]), tp_(fr_(LO_, [-.60, .43, .67]))); BD_ = { 5: mt_(R5, A5_, REST[5]), 6: mt_(R6, A6_, REST[6]), 7: mt_(R7, A7_, REST[7]) };
  for (const [a, b] of [[8, 5], [9, 6], [10, 7]]) { const m = BD_[a] = new Float32Array(BD_[b]); for (const i of [1, 2, 4, 8, 12]) m[i] *= -1; } return BD_;
};
const qt_ = (m, l) => { const a = m[0] * l, b = m[5] * l, c = m[10] * l, t = a + b + c; let s; if (t > 0) { s = Math.sqrt(t + 1) * 2; return [(m[6] - m[9]) * l / s, (m[8] - m[2]) * l / s, (m[1] - m[4]) * l / s, s / 4]; } if (a > b && a > c) { s = Math.sqrt(1 + a - b - c) * 2; return [s / 4, (m[4] + m[1]) * l / s, (m[8] + m[2]) * l / s, (m[6] - m[9]) * l / s]; } if (b > c) { s = Math.sqrt(1 + b - a - c) * 2; return [(m[4] + m[1]) * l / s, s / 4, (m[9] + m[6]) * l / s, (m[8] - m[2]) * l / s]; } s = Math.sqrt(1 + c - a - b) * 2; return [(m[8] + m[2]) * l / s, (m[9] + m[6]) * l / s, s / 4, (m[1] - m[4]) * l / s]; };
const qm_ = (q, k, o) => { const l = Math.hypot(...q) || 1, [x, y, z, w] = q.map(v => v / l); o[0] = (1 - 2 * (y * y + z * z)) * k; o[1] = 2 * (x * y + z * w) * k; o[2] = 2 * (x * z - y * w) * k; o[4] = 2 * (x * y - z * w) * k; o[5] = (1 - 2 * (x * x + z * z)) * k; o[6] = 2 * (y * z + x * w) * k; o[8] = 2 * (x * z + y * w) * k; o[9] = 2 * (y * z - x * w) * k; o[10] = (1 - 2 * (x * x + y * y)) * k; o[3] = o[7] = o[11] = 0; o[15] = 1; return o; };
/* half way between chest and arm, turning about the shoulder */
const half_ = (c, a, p, o) => { const k = Math.hypot(c[0], c[1], c[2]) || 1, q = qt_(c, 1 / k), r = qt_(a, 1 / k), s = q[0] * r[0] + q[1] * r[1] + q[2] * r[2] + q[3] * r[3] < 0 ? -1 : 1; qm_(q.map((v, i) => v + r[i] * s), k, o); for (let i = 0; i < 3; i++) o[12 + i] = c[i] * p[0] + c[4 + i] * p[1] + c[8 + i] * p[2] + c[12 + i] - (o[i] * p[0] + o[4 + i] * p[1] + o[8 + i] * p[2]); };
/* half of the wrist's turn, taken along the forearm */
const twist_ = (f, h, ax, p, o) => { const k = Math.hypot(f[0], f[1], f[2]) || 1, q = qt_(f, 1 / k), r = qt_(h, 1 / k), c = [-q[0], -q[1], -q[2], q[3]], m = [c[3] * r[0] + c[0] * r[3] + c[1] * r[2] - c[2] * r[1], c[3] * r[1] - c[0] * r[2] + c[1] * r[3] + c[2] * r[0], c[3] * r[2] + c[0] * r[1] - c[1] * r[0] + c[2] * r[3], c[3] * r[3] - c[0] * r[0] - c[1] * r[1] - c[2] * r[2]], d = m[0] * ax[0] + m[1] * ax[1] + m[2] * ax[2]; let t = [ax[0] * d, ax[1] * d, ax[2] * d, m[3]]; const l = Math.hypot(...t) || 1, s = t[3] < 0 ? -1 : 1; t = t.map(v => v / l * s); t[3] += 1; const R = qm_(t, 1, new Float32Array(16)); for (let i = 0; i < 3; i++) R[12 + i] = p[i] - (R[i] * p[0] + R[4 + i] * p[1] + R[8 + i] * p[2]); M4.mul(f, R, o); };
