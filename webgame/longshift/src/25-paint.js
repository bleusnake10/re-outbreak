/* ---------- painted skins: faces, clothes and hair roots, drawn once into one texture ---------- */
const SK = {}; /* look id -> {head,torso,leg,arm} each [u0,v0,u1,v1] */
const hexA = (h, a = 1) => `rgba(${h >> 16 & 255},${h >> 8 & 255},${h & 255},${a})`;
const mixH = (a, b, t) => { const f = s => Math.round(lerp(a >> s & 255, b >> s & 255, t)); return f(16) << 16 | f(8) << 8 | f(0); };
/* how far round the head an angle falls on the texture: the face gets most of the width */
const headU = th => .5 + Math.sign(th) * Math.pow(Math.abs(th) / PI, .74) * .5;
const HY0 = 1.535, HY1 = 1.805;
/* where hair starts, by angle from the front (0..1). Higher number, higher forehead. */
const HAIRL = [[0, 1.768], [.14, 1.765], [.26, 1.752], [.33, 1.722], [.42, 1.700], [.47, 1.664], [.53, 1.662], [.58, 1.690], [.64, 1.650], [.78, 1.585], [1, 1.572]];
const hairLine = (a, up = 0) => { let y = 1.57; for (let i = 1; i < HAIRL.length; i++) if (a <= HAIRL[i][0]) { const p = HAIRL[i - 1], q = HAIRL[i]; y = lerp(p[1], q[1], (a - p[0]) / (q[0] - p[0])); break; } return y + up; };

const Paint = {
  noise(g, w, h, n, col, a, r0, r1, rg) { for (let i = 0; i < n; i++) { g.globalAlpha = a * rg(); g.fillStyle = col; g.beginPath(); g.ellipse(rg() * w, rg() * h, lerp(r0, r1, rg()), lerp(r0, r1, rg()), rg() * 3, 0, TAU); g.fill(); } g.globalAlpha = 1; },
  soft(g, x, y, rx, ry, col, a) { g.save(); g.translate(x, y); g.scale(1, ry / rx); const q = g.createRadialGradient(0, 0, 0, 0, 0, rx); q.addColorStop(0, hexA(col, a)); q.addColorStop(1, hexA(col, 0)); g.fillStyle = q; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore(); },
  line(g, pts, col, w, a = 1) { g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.globalAlpha = 1; },
  curve(g, a, c, b, col, w, al = 1) { g.globalAlpha = al; g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...c, ...b); g.stroke(); g.globalAlpha = 1; },
  /* a face, wrapped round the head */
  head(g, w, h, o, rg) {
    const sk = o.skin, dk = mixH(sk, o.dead ? 0x2a2a20 : 0x3a1408, .55), lt = mixH(sk, 0xffffff, .25), sick = o.dead, age = o.age || 0, fem = o.fem;
    const X = (x, z = .088) => headU(Math.atan2(x, z)) * w, Y = y => (1 - (y - HY0) / (HY1 - HY0)) * h, k = w / 384;
    g.fillStyle = hexA(sk); g.fillRect(0, 0, w, h); this.noise(g, w, h, 240, hexA(dk), .07, 2, 9, rg); this.noise(g, w, h, 160, hexA(lt), .06, 2, 7, rg);
    if (sick) { for (let i = 0; i < 70; i++) this.soft(g, rg() * w, rg() * h, 8 + rg() * 26, 6 + rg() * 22, [0x3a3a24, 0x3c2622, 0x2c3034, 0xa39a7c][i & 3], .10 + rg() * .22);
      /* veins, branching away from the neck and temples */
      const vein = (x, y, a, l, t) => { if (l < 6 || t < .25) return; let p = [[x, y]]; for (let j = 0; j < 7; j++) { a += (rg() - .5) * .7; p.push([x += Math.cos(a) * l / 7, y += Math.sin(a) * l / 7]); } this.line(g, p, '#2a2832', t, .30); this.line(g, p, '#2a2832', t * 2.6, .08); vein(x, y, a + .5 + rg() * .4, l * .62, t * .68); vein(x, y, a - .5 - rg() * .4, l * .55, t * .62); }; for (let i = 0; i < 9; i++) vein(rg() * w, rg() < .5 ? h * (.95 - rg() * .1) : h * (.3 + rg() * .2), rg() < .5 ? -1.6 : rg() * TAU, 26 + rg() * 34, 1.0); }
    /* form shading */
    for (const s of [-1, 1]) {
      this.soft(g, X(s * .031), Y(1.684), 25 * k, 16 * k, dk, sick ? .95 : .62); this.soft(g, X(s * .058, .06), Y(1.612), 24 * k, 26 * k, dk, .22 + .2 * age + (sick ? .4 : 0)); this.soft(g, X(s * .048, .078), Y(1.655), 20 * k, 13 * k, sick ? 0xe9dfb2 : mixH(sk, 0xd0503c, .5), sick ? .25 : fem ? .42 : .30);
      this.soft(g, X(s * .013), Y(1.655), 8 * k, 18 * k, dk, .38); this.soft(g, X(s * .072, .0), Y(1.60), 30 * k, 30 * k, dk, .30);
    }
    this.soft(g, X(0), Y(1.735), 60 * k, 24 * k, lt, .20); this.soft(g, X(0), Y(1.662), 6 * k, 20 * k, lt, .40); this.soft(g, X(0), Y(1.545), 80 * k, 20 * k, dk, .55); this.soft(g, X(0), Y(1.592), 20 * k, 6 * k, dk, .35);
    /* the eyes themselves are modelled: here only the colour of the skin round them */
    for (const s of [-1, 1]) {
      const ex = X(s * .0312), ey = Y(1.6838); this.soft(g, ex, ey - 1 * k, 17 * k, 8 * k, sick ? 0x3a1c12 : mixH(sk, 0x6a2418, .45), sick ? .7 : .42); this.curve(g, [ex - 13 * k, ey + 7 * k], [ex, ey + 12 * k], [ex + 13 * k, ey + 7 * k], hexA(dk), 2.2 * k, .16 + .3 * age + (sick ? .3 : 0)); if (o.face && o.face.nose < .3) this.soft(g, ex, ey, 15 * k, 11 * k, 0x080403, 1);
      if (age > .3) for (let i = 0; i < 3; i++) this.line(g, [[ex + s * 15 * k, ey + (i - 1) * 2 * k], [ex + s * 22 * k, ey + (i - 1) * 5 * k]], hexA(dk), k, .35 * age);
      /* brow, in strokes */
      const bc = hexA(o.brow || mixH(o.hair, 0x000000, .25)), bt = (fem ? 3 : 5) * k; for (let i = 0; i < 46; i++) { const t = i / 45, bx = lerp(X(s * .0125), X(s * .050, .080), t), by = Y(1.7035) - Math.sin(t * 2.4) * 4.6 * k + (rg() - .5) * bt; this.line(g, [[bx, by + 1.5 * k], [bx + s * 4 * k, by - 1.6 * k]], bc, 1.1 * k, .28); }
      this.soft(g, X(s * .0088, .108), Y(1.6395), 2.6 * k, 2.0 * k, 0x120604, .8); 
    }
    /* mouth */
    const lip = sick ? 0x4c1f1a : o.lip || mixH(sk, 0x8a2f2a, fem ? .72 : .48), mw = X(.0275, .094) - X(0), my = Y(1.6135); g.globalAlpha = .92; g.fillStyle = hexA(lip); g.beginPath(); g.moveTo(X(0) - mw, my); g.quadraticCurveTo(X(0) - mw * .4, my - 6.5 * k, X(0), my - 4 * k); g.quadraticCurveTo(X(0) + mw * .4, my - 6.5 * k, X(0) + mw, my); g.quadraticCurveTo(X(0), my + 9.5 * k, X(0) - mw, my); g.fill(); g.globalAlpha = 1;
    this.curve(g, [X(0) - mw * 1.04, my], [X(0), my + 1.6 * k], [X(0) + mw * 1.04, my], '#2a0c08', 1.1 * k, .7); this.soft(g, X(0), my + 3.6 * k, 9 * k, 2.4 * k, lt, .30);
    if (sick) { this.soft(g, X(0), my + 2 * k, 24 * k, 11 * k, 0x1a0705, .8); this.soft(g, X((rg() - .5) * .02), my + 16 * k, 17 * k, 18 * k, 0x210a07, .75); for (let i = 0; i < 22; i++) { const x = X(0) + (rg() - .5) * mw * 1.9; this.line(g, [[x, my], [x + (rg() - .5) * 3, my + (10 + rg() * 34) * k]], '#1d0806', (.6 + rg() * 1.6) * k, .45); } }
    if (age > .3) for (let i = 0; i < 3; i++) this.curve(g, [X(-.034), Y(1.728 + i * .011)], [X(0), Y(1.732 + i * .011)], [X(.034), Y(1.728 + i * .011)], hexA(dk), 1.6 * k, .15 * age);
    /* stubble and beard */
    const bd = o.beard ? .92 : o.stubble || 0; if (bd) { const bc = hexA(o.beard || mixH(o.hair, 0x202020, .5)); for (let i = 0; i < 9000; i++) { const th = (rg() * 2 - 1) * 1.95, y = 1.54 + rg() * .10, a = Math.abs(th) / PI, top = a < .10 ? 1.632 : a < .2 ? 1.622 : a < .32 ? 1.618 : 1.668; if (y > top || (a < .085 && y > 1.606 && y < 1.620) || (a < .035 && y > 1.594 && y < 1.62)) continue; const x = headU(th) * w; g.globalAlpha = bd * (.35 + rg() * .5); g.fillStyle = bc; g.fillRect(x, Y(y), .55 * k, (o.beard ? 2.2 : .8) * k); } g.globalAlpha = 1; }
    if (o.scar) this.line(g, [[X(.040), Y(1.715)], [X(.044), Y(1.69)], [X(.041), Y(1.655)]], '#e6b9a4', 1.8 * k, .7);
    /* hair roots */
    if (o.hs !== 'bald') { const hc = mixH(o.hair, 0x000000, .35), up = o.hs === 'reced' ? .018 : 0; for (let i = 0; i < 9000; i++) { const u = rg(), th = (u - .5) * 2, a = Math.pow(Math.abs(th), 1 / .74), y = lerp(1.56, HY1, rg()), L = hairLine(a, a < .3 ? up : 0) + (rg() - .5) * .010; if (y < L) continue; g.globalAlpha = .75 * smooth(L - .002, L + .012, y); g.fillStyle = hexA(mixH(hc, o.hair, rg())); g.fillRect(u * w, Y(y), 1.1 * k, 4.2 * k); } g.globalAlpha = 1; }
    if (o.mask) { g.fillStyle = hexA(o.mask); g.beginPath(); g.moveTo(X(-.066, .05), Y(1.655)); g.quadraticCurveTo(X(0), Y(1.668), X(.066, .05), Y(1.655)); g.lineTo(X(.062, .05), Y(1.565)); g.quadraticCurveTo(X(0), Y(1.55), X(-.062, .05), Y(1.565)); g.fill(); for (let i = 0; i < 3; i++) this.curve(g, [X(-.05, .07), Y(1.64 - i * .022)], [X(0), Y(1.648 - i * .022)], [X(.05, .07), Y(1.64 - i * .022)], 'rgba(0,0,0,.25)', 1.5 * k); }
  },
  /* cloth: base colour, weave, and soft folds */
  cloth(g, w, h, col, rg) { g.fillStyle = hexA(col); g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) this.soft(g, rg() * w, rg() * h, 14 + rg() * 46, 12 + rg() * 40, i % 3 ? 0 : 0xffffff, i % 3 ? .07 : .05); },
  /* blood gone brown: soaked in, spattered, and run */
  blood(g, w, h, n, rg, y0 = 0) { for (let i = 0; i < n; i++) { const x = rg() * w, y = y0 * h + rg() * h * (1 - y0), r = 5 + rg() * 20, c = rg() < .5 ? 0x200807 : 0x2e0c09; for (let j = 0; j < 7; j++) this.soft(g, x + (rg() - .5) * r * 1.8, y + (rg() - .5) * r * 1.8, r * (.3 + rg() * .7), r * (.3 + rg() * .7), c, .55); for (let j = 0; j < 14; j++) { const a = rg() * TAU, d = r * (1 + rg() * 1.4), q = .3 + rg() * 1.1; g.globalAlpha = .7; g.fillStyle = hexA(c); g.beginPath(); g.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, q, q * 1.4, a, 0, TAU); g.fill(); } for (let j = 0; j < 4; j++) this.line(g, [[x + (rg() - .5) * r, y], [x + (rg() - .5) * r, y + r * (1 + rg() * 2)]], hexA(c), .5 + rg() * 1.2, .5); } g.globalAlpha = 1; },
  /* dirt, damp and tide marks */
  grime(g, w, h, n, rg) { for (let i = 0; i < n; i++) this.soft(g, rg() * w, rg() * h, 8 + rg() * 34, 8 + rg() * 30, i % 4 ? 0x0f0d08 : 0x6a6248, .10 + rg() * (i % 4 ? .26 : .14)); },
  /* wax splashed and set thin */
  tallow(g, w, h, n, rg) { for (let i = 0; i < n; i++) { const x = rg() * w, y = rg() * h * .7, l = 10 + rg() * h * .25; for (let q = 0; q < l; q += 3) this.soft(g, x + Math.sin(q * .1 + i) * .8, y + q, 1.6 + 1.6 * (1 - q / l), 3, 0x6e6448, .35); this.soft(g, x, y + l, 2.6, 3.4, 0x7a7052, .6); } },
  torso(g, w, h, o, rg) {
    const T = o.t || {}, cx = w / 2, B = '#000', Y = y => (1 - (y - .80) / .70) * h, k = w / 384; this.cloth(g, w, h, o.top, rg, 16, .1);
    const dark = hexA(mixH(o.top, 0, .55)), lite = hexA(mixH(o.top, 0xffffff, .25));
    /* the small of the back, the armpits, under the chest */
    this.soft(g, 0, Y(1.12), 60 * k, 70 * k, 0, .30); this.soft(g, w, Y(1.12), 60 * k, 70 * k, 0, .30); for (const s of [-1, 1]) this.soft(g, cx + s * w * .25, Y(1.30), 34 * k, 70 * k, 0, .30);
    if (T.under) { /* an open jacket: a strip of shirt down the middle */ const a = T.open || 26; g.fillStyle = hexA(T.under); g.beginPath(); g.moveTo(cx - a * 1.7 * k, 0); g.lineTo(cx + a * 1.7 * k, 0); g.lineTo(cx + a * .9 * k, h); g.lineTo(cx - a * .9 * k, h); g.fill(); for (let i = 0; i < 5; i++) { const q = cx + (rg() - .5) * a * 1.6 * k; this.curve(g, [q, h * (.2 + rg() * .3)], [q + 5, h * .6], [q + (rg() - .5) * 14, h * (.7 + rg() * .3)], B, 6 * k, .07); } for (const s of [-1, 1]) { this.line(g, [[cx + s * a * 1.7 * k, 0], [cx + s * a * .9 * k, h]], B, 7 * k, .45); this.line(g, [[cx + s * (a * 1.7 + 4) * k, 0], [cx + s * (a * .9 + 4) * k, h]], lite, 2 * k, .8); } if (T.ubtn) for (let i = 0; i < 7; i++) { g.fillStyle = 'rgba(240,235,220,.9)'; g.beginPath(); g.arc(cx, h * (.1 + i * .13), 1.5 * k, 0, TAU); g.fill(); } if (T.stripe) for (let i = 0; i < 9; i++) { g.fillStyle = hexA(T.stripe, .8); g.fillRect(cx - a * 1.2 * k, h * (.08 + i * .1), a * 2.4 * k, h * .045); } }
    if (T.lapel) for (const s of [-1, 1]) { g.fillStyle = hexA(mixH(o.top, 0, .3)); g.beginPath(); g.moveTo(cx + s * 40 * k, 0); g.lineTo(cx + s * 78 * k, Y(1.36)); g.lineTo(cx + s * 52 * k, Y(1.33)); g.lineTo(cx + s * 26 * k, Y(1.16)); g.fill(); this.line(g, [[cx + s * 78 * k, Y(1.36)], [cx + s * 52 * k, Y(1.33)], [cx + s * 26 * k, Y(1.16)]], B, 2 * k, .5); }
    if (T.zip) { this.line(g, [[cx, 0], [cx, h]], B, 5 * k, .55); g.strokeStyle = '#a9a89c'; g.setLineDash([2, 2]); g.lineWidth = 2.4 * k; g.beginPath(); g.moveTo(cx, 0); g.lineTo(cx, h); g.stroke(); g.setLineDash([]); }
    if (T.btn) { this.line(g, [[cx + 7 * k, 0], [cx + 7 * k, h]], B, 1.5 * k, .35); if (o.pieces && o.pieces.coat) for (let i = 0; i < 6; i++) { g.fillStyle = hexA(T.btn); g.beginPath(); g.arc(cx, h * (.1 + i * .15), 1.9 * k, 0, TAU); g.fill(); this.soft(g, cx + 1.5, h * (.1 + i * .15) + 3 * k, 5 * k, 3 * k, 0, .5); } }
    if (T.pock) for (const s of T.pock === 1 ? [1] : [-1, 1]) { const x = cx + s * 46 * k - 16 * k, y = Y(1.36); g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(x, y, 33 * k, 36 * k); this.line(g, [[x, y], [x + 33 * k, y], [x + 33 * k, y + 36 * k], [x, y + 36 * k], [x, y]], B, 1.6 * k, .55); this.line(g, [[x, y + 8 * k], [x + 16 * k, y + 13 * k], [x + 33 * k, y + 8 * k]], B, 1.6 * k, .55); }
    if (T.low) for (const s of [-1, 1]) { const x = cx + s * 62 * k - 20 * k, y = Y(1.05); this.line(g, [[x, y], [x + 40 * k, y - 4 * s * k]], B, 3 * k, .6); this.line(g, [[x, y + 3], [x + 40 * k, y + 3 - 4 * s * k]], lite, 1.4 * k, .6); }
    if (T.check) { for (let i = 0; i < 17; i++) { g.fillStyle = hexA(T.check, .34); g.fillRect(i * w / 16, 0, w / 40, h); g.fillRect(0, i * h / 11, w, h / 30); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(i * w / 16 + w / 34, 0, w / 90, h); } }
    if (T.stripes) for (let i = 0; i < 12; i++) { g.fillStyle = hexA(T.stripes, .8); g.fillRect(0, h * (.02 + i / 12), w, h * .036); }
    if (T.hivis) for (const y of [1.30, 1.10]) { g.fillStyle = '#e4e2cf'; g.fillRect(0, Y(y), w, 17 * k); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, Y(y) + 15 * k, w, 3 * k); }
    if (T.tie) { g.fillStyle = hexA(T.tie); g.beginPath(); g.moveTo(cx - 5 * k, 2); g.lineTo(cx + 5 * k, 2); g.lineTo(cx + 7 * k, Y(1.09)); g.lineTo(cx, Y(1.05)); g.lineTo(cx - 7 * k, Y(1.09)); g.fill(); this.line(g, [[cx + 6 * k, 2], [cx + 10 * k, Y(1.06)]], B, 3 * k, .4); }
    if (T.apron) { g.fillStyle = hexA(T.apron); g.beginPath(); g.moveTo(cx - 44 * k, Y(1.40)); g.lineTo(cx + 44 * k, Y(1.40)); g.lineTo(cx + 82 * k, Y(1.12)); g.lineTo(cx + 92 * k, h); g.lineTo(cx - 92 * k, h); g.lineTo(cx - 82 * k, Y(1.12)); g.fill(); for (let i = 0; i < 7; i++) { const q = cx + (rg() - .5) * 130 * k; this.curve(g, [q, Y(1.2)], [q + 6, Y(1.0)], [q + (rg() - .5) * 24, h], B, 9 * k, .05); } this.line(g, [[cx - 44 * k, Y(1.40)], [cx - 60 * k, 0]], hexA(T.apron), 7 * k); this.line(g, [[cx + 44 * k, Y(1.40)], [cx + 60 * k, 0]], hexA(T.apron), 7 * k); this.line(g, [[cx - 90 * k, Y(1.08)], [0, Y(1.09)]], hexA(T.apron), 6 * k); this.line(g, [[cx + 90 * k, Y(1.08)], [w, Y(1.09)]], hexA(T.apron), 6 * k); }
    if (T.word) { g.fillStyle = hexA(T.wc || 0xe8e2cf, .92); g.font = `700 ${(T.ws || 17) * k}px "Avenir Next Condensed","Arial Narrow",Arial,sans-serif`; g.textAlign = 'center'; g.fillText(T.word, cx + (T.wx || 0) * k, Y(T.wy || 1.31)); if (T.back) { g.save(); g.font = `700 ${26 * k}px "Avenir Next Condensed","Arial Narrow",Arial,sans-serif`; g.fillText(T.back, 0, Y(1.32)); g.fillText(T.back, w, Y(1.32)); g.restore(); } }
    if (T.tag) { g.fillStyle = '#e9e4d2'; g.fillRect(cx + 34 * k, Y(1.355), 30 * k, 12 * k); g.fillStyle = '#333'; g.fillRect(cx + 38 * k, Y(1.355) + 4 * k, 20 * k, 1.6 * k); g.fillRect(cx + 38 * k, Y(1.355) + 7.5 * k, 14 * k, 1.6 * k); }
    if (T.lanyard) { for (const s of [-1, 1]) this.line(g, [[cx + s * 26 * k, 0], [cx + 2 * s * k, Y(1.20)]], hexA(T.lanyard), 3.4 * k); g.fillStyle = '#ece7d6'; g.fillRect(cx - 11 * k, Y(1.20), 22 * k, 30 * k); g.fillStyle = hexA(T.lanyard); g.fillRect(cx - 11 * k, Y(1.20), 22 * k, 7 * k); g.fillStyle = '#7a6a58'; g.fillRect(cx - 7 * k, Y(1.20) + 10 * k, 10 * k, 12 * k); }
    if (T.strap) { this.line(g, [[cx - 88 * k, 0], [cx + 86 * k, h]], hexA(T.strap), 13 * k); this.line(g, [[cx - 80 * k, 0], [cx + 94 * k, h]], B, 2 * k, .5); this.line(g, [[w, 40 * k], [w * .86, h]], hexA(T.strap), 13 * k); }
    if (T.flour) this.noise(g, w, h, 160, '#f3ecd9', .22, 2, 9, rg); if (T.grime) for (let i = 0; i < 34; i++) this.soft(g, rg() * w, rg() * h, 8 + rg() * 34, 8 + rg() * 26, 0x1a1510, .10 + rg() * .22);
    if (T.belt !== 0) { const y = Y(1.012); g.fillStyle = hexA(o.legs); g.fillRect(0, y, w, h - y); g.fillStyle = T.belt ? hexA(T.belt) : 'rgba(0,0,0,.45)'; g.fillRect(0, y - 5 * k, w, 11 * k); if (T.belt) { g.fillStyle = '#b59a5c'; g.fillRect(cx - 9 * k, y - 6 * k, 18 * k, 13 * k); g.fillStyle = hexA(T.belt); g.fillRect(cx - 5 * k, y - 3 * k, 10 * k, 7 * k); } }
    { const y = Y(.965); g.fillStyle = hexA(o.legs); g.fillRect(0, y, w, h - y); }
    if (o.dead) { this.grime(g, w, h, 60, rg); /* down the front, from the mouth */ for (let i = 0; i < 26; i++) { const q = rg(); this.soft(g, cx + (rg() - .5) * 60 * k * (1 - q * .6), q * h * .62, 9 + rg() * 12, 12 + rg() * 20, 0x1c0806, .34 * (1 - q * .7)); } this.blood(g, w, h, 5, rg); this.tallow(g, w, h, 6, rg); for (let i = 0; i < 5; i++) { const x = rg() * w, y = h * (.2 + rg() * .6), l = 12 + rg() * 26, d = (rg() - .5) * 14; g.fillStyle = hexA(mixH(o.skin, 0x1a0c08, .6)); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * .5, y - 1 - rg() * 3, x + l, y + d); g.quadraticCurveTo(x + l * .5, y + 3 + rg() * 6, x, y); g.fill(); this.line(g, [[x, y], [x + l * .5, y - 1], [x + l, y + d]], B, 1.2, .7); } }
    this.soft(g, cx, 0, 60 * k, 18 * k, 0, .5);
  },
  leg(g, w, h, o, rg) {
    const L = o.l || {}; this.cloth(g, w, h, o.legs, rg, 12, 1.4); const B = '#000', k = w / 256; for (const x of [w * .25, w * .75]) { this.line(g, [[x, 0], [x, h]], B, 2.4 * k, .4); if (L.jean) { g.strokeStyle = 'rgba(200,150,70,.5)'; g.setLineDash([3, 3]); g.lineWidth = 1.2 * k; g.beginPath(); g.moveTo(x + 4 * k, 0); g.lineTo(x + 4 * k, h); g.stroke(); g.setLineDash([]); } }
    this.soft(g, w * .5, h * .50, 38 * k, 26 * k, 0xffffff, L.jean ? .10 : .05);  if (L.jean) this.soft(g, w * .5, h * .25, 40 * k, 60 * k, 0xffffff, .12);
    if (L.cargo) for (const x of [w * .2, w * .8]) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x - 26 * k, h * .30, 52 * k, h * .16); this.line(g, [[x - 26 * k, h * .30], [x + 26 * k, h * .30], [x + 26 * k, h * .46], [x - 26 * k, h * .46], [x - 26 * k, h * .30]], B, 2 * k, .5); this.line(g, [[x - 26 * k, h * .34], [x + 26 * k, h * .34]], B, 2 * k, .5); }
    if (L.crease) this.line(g, [[w * .5, 0], [w * .5, h]], hexA(mixH(o.legs, 0xffffff, .3)), 2 * k, .6); if (L.band) for (const y of [.62, .70]) { g.fillStyle = '#dedcc8'; g.fillRect(0, h * y, w, h * .035); } if (L.stripe) for (const x of [w * .25, w * .75]) { g.fillStyle = hexA(L.stripe); g.fillRect(x - 5 * k, 0, 10 * k, h); } if (L.flour) this.noise(g, w, h, 160, '#f3ecd9', .22, 1, 7, rg);
    if (L.shorts) { g.fillStyle = hexA(o.skin); g.fillRect(0, h * .52, w, h); this.noise(g, w, h * .5, 1, '#000', 0, 1, 2, rg); this.line(g, [[0, h * .52], [w, h * .52]], B, 5 * k, .5); }
    if (o.dead) { this.grime(g, w, h, 44, rg); this.soft(g, w * .5, h, w * .7, h * .28, 0x14100a, .65); this.blood(g, w, h, 3, rg, .1); this.tallow(g, w, h, 3, rg); }
  },
  arm(g, w, h, o, rg) {
    const A = o.a || {}, k = w / 128; this.cloth(g, w, h, A.c || o.top, rg, 8, 1.3);  if (o.t && o.t.check) for (let i = 0; i < 9; i++) { g.fillStyle = hexA(o.t.check, .34); g.fillRect(i * w / 6, 0, w / 16, h); g.fillRect(0, i * h / 8, w, h / 26); } if (o.t && o.t.stripes) for (let i = 0; i < 9; i++) { g.fillStyle = hexA(o.t.stripes, .8); g.fillRect(0, h * (.02 + i / 9), w, h * .05); }
    if (o.t && o.t.hivis) { g.fillStyle = '#e4e2cf'; g.fillRect(0, h * .30, w, h * .07); } if (A.patch) { g.fillStyle = hexA(A.patch); g.beginPath(); g.arc(w * .75, h * .17, 11 * k, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(w * .75 - 5 * k, h * .165, 10 * k, 2 * k); }
    if (A.short) { const y = h * (A.short === 1 ? .42 : A.short); g.fillStyle = hexA(o.skin); g.fillRect(0, y, w, h); this.noise(g, w, h, 0, '#000', 0, 1, 2, rg); for (let i = 0; i < 30; i++) { g.globalAlpha = .06; g.fillStyle = '#300'; g.fillRect(rg() * w, y + rg() * (h - y), 8, 8); } g.globalAlpha = 1; this.line(g, [[0, y], [w, y]], '#000', 6 * k, .5); if (A.tat) { g.globalAlpha = .55; for (let i = 0; i < 5; i++) this.curve(g, [w * .3, y + 14 + i * 9], [w * .6, y + 4 + i * 12], [w * .85, y + 18 + i * 8], '#22333f', 3 * k, .6); g.globalAlpha = 1; } }
    else { this.line(g, [[0, h * .965], [w, h * .965]], '#000', 3 * k, .5); } if (A.band) { g.fillStyle = hexA(A.band); g.fillRect(0, h * .26, w, h * .1); g.fillStyle = '#eee'; g.font = `700 ${15 * k}px Arial`; g.textAlign = 'center'; g.fillText('+', w * .75, h * .335); }
    if (o.dead) { this.grime(g, w, h, 26, rg); this.blood(g, w, h, 3, rg); this.tallow(g, w, h, 3, rg); }
  }
};
/* only the people tonight needs are painted, as finely as the machine will stand */
const Looks = {
  have: new Set(), q: 0, budget: 22e6,
  need(ids) {
    this.ask = ids; People.need(ids); ids = [...new Set(ids)].filter(i => LOOKS[i] && !People.on(i)); if (!ids.length) return;
    if (ids.every(i => this.have.has(i)) && this.made === this.budget) return; for (const k in Mesh) if (k.startsWith('c_')) { if (R3.gl) R3.freeMesh(Mesh[k]); delete Mesh[k]; } this.made = this.budget; this.have = new Set(ids); if (!R3.gl) return;
    const cols = ids.length > 9 ? 3 : 2, rows = Math.ceil(ids.length / cols), lim = R3.gl.getParameter(R3.gl.MAX_TEXTURE_SIZE), q = Math.min(3, lim / (cols * 1152), lim / (rows * 256), Math.sqrt(this.budget / (ids.length * 1152 * 256))), c = document.createElement('canvas'); c.width = Math.floor(cols * 1152 * q); c.height = Math.floor(rows * 256 * q); const g = c.getContext('2d'), W = cols * 1152, H = rows * 256; g.scale(c.width / W, c.height / H); g.fillStyle = '#777'; g.fillRect(0, 0, W, H); this.q = q;
    ids.forEach((id, n) => { const o = LOOKS[id], rg = mulberry([...id].reduce((s, c) => s * 31 + c.charCodeAt(0) | 0, 7)), out = SK[id] = {}; let x = (n % cols) * 1152; const y = Math.floor(n / cols) * 256; for (const [k, w, h] of [['head', 384, 256], ['torso', 384, 256], ['leg', 256, 256], ['arm', 128, 256]]) { g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, w, h); g.clip(); Paint[k](g, w, h, o, rg); g.restore(); out[k] = [(x + 1) / W, (y + 1) / H, (x + w - 1) / W, (y + h - 1) / H]; x += w; } }); R3.setAtlas(c, 'skins'); c.width = c.height = 1;
  }
};
/* two weights of the same body: one for close shots, one for across a room */
const charMesh = (k, far) => mesh((far ? 'c_far_' : 'c_') + k, () => { BODY.fine = far ? .6 : 1; const b = buildBody(LOOKS[k], k); BODY.fine = 1; return b; });
