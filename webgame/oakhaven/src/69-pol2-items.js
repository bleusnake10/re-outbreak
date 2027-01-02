/* ---------- act two, the other way down: what Elena carries ---------- */
Object.assign(ITEMS, {
  dlock: { n: 'Bicycle lock', type: 'melee', dmg: 28, reach: 1.32, dur: 0, rate: .47, d: 'Hardened steel, and it has outlived two bicycles. The third is lying on its side in the rain, with nothing round it.' },
  wardkey: { n: 'Ward key', type: 'key', d: 'OBSERVATION is stamped on the enamel. It was tied round his neck on a piece of bandage, where you would look for a name.' },
  plasma: { n: 'Bottle eleven', type: 'key', d: 'Straw-coloured, and very cold. The label is in pencil. 11, T.B., plasma. Do not lend.' },
  pendant: { n: 'Maya’s pendant', type: 'key', d: 'A bead of glass in a silver cage. What is in it is violet, and it is as warm as a hand. It turns round to see who has it.' },
  antiv: { n: 'What they made', type: 'key', d: 'A glass syringe. It was violet when you drew it up, and now it has no colour at all. Theo says that this is what it ought to do. He says that he is nearly sure.' }
});
{
  const ST = S(0x9a9c9d, P.smooth, .28, { m: .35 }), SD = S(0x55585a, P.metal, .42, { m: .5 }), SV = S(0xc8c4b8, P.smooth, .20, { m: .45 }), VN = S(0x1b1c1e, P.tool, .46, { m: .04 }), BK = S(0x0c0c0c, P.smooth, .6), YE = S(0xc09a18, P.smooth, .42), BAN = S(0xc9c0a6, P.cloth, .95), EN = S(0xe6e0cc, P.smooth, .16), AM = S(0xb9852a, P.smooth, .08, { e: .20 }), GL = S(0xb8c8c4, P.smooth, .06), RUB = S(0x8a2a1c, P.smooth, .55), HY_ = -.03;
  const ring = (r, y, n = 24, x = 0, z = 0) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(i * TAU / n) * r, y, z + Math.sin(i * TAU / n) * r]);
  /* a paper label round something round, standing up */
  const label = (b, r, y0, y1, arc, A, st) => { const n = 14, q = []; for (let i = 0; i <= n; i++) { const t = -arc / 2 + arc * i / n, c = Math.sin(t), s = Math.cos(t), u = lerp(A[0], A[2], i / n); q.push([b.vert([c * r, y0, s * r], [c, 0, s], st, u, A[3]), b.vert([c * r, y1, s * r], [c, 0, s], st, u, A[1])]); } for (let i = 0; i < n; i++) b.quad(q[i][0], q[i + 1][0], q[i + 1][1], q[i][1]); };

  /* ---- the lock off a bicycle. One leg of it in the fist, the other in front of the knuckles, and the bar where it does most good ---- */
  HN.dlock = b => {
    const r = .052, p = [[0, HY_, .168], [0, HY_, .05]]; for (let i = 0; i <= 14; i++) { const a = i * PI / 14; p.push([0, HY_ - r + Math.cos(a) * r, -.070 - Math.sin(a) * r]); } p.push([0, HY_ - r * 2, .05], [0, HY_ - r * 2, .168]); b.hose(p, .0086, VN, 14);
    for (const y of [HY_, HY_ - r * 2]) { b.rod([0, y, .146], [0, y, .172], .0078, .0078, ST, 16); b.rod([0, y, .144], [0, y, .150], .0094, .0090, VN, 16); }
    const z = .182, y0 = HY_ + .036, y1 = HY_ - r * 2 - .040; b.rod([0, y0, z], [0, y1, z], .0172, .0172, VN, 26); for (const [a, c] of [[y0, y0 + .006], [y1, y1 - .006]]) b.rod([0, a, z], [0, c, z], .0166, .0140, BK, 24); for (const y of [HY_ + .020, HY_ - r * 2 - .020]) b.rod([0, y + .0035, z], [0, y - .0035, z], .0178, .0178, YE, 26); b.rod([0, y0 + .006, z], [0, y0 + .0068, z], .0085, .0085, SD, 18); b.box(0, y0 + .0062, z, .0022, .0010, .0090, BK, .0002);
    /* where it has been chained to things */ for (let i = 0; i < 5; i++) b.at(0, HY_ - .020 - i * .019, z, i * 1.3, m => m.box(0, 0, .0172, .0070 + (i % 2) * .004, .0016, .0006, SD, .0002));
    /* and tape, for the hand */ for (let i = 0; i < 9; i++) b.rod([0, HY_, -.058 + i * .0105], [0, HY_, -.0480 + i * .0105], .0110, .0103, BK, 16);
  };
  { const k = 'dlock', h = HOLD[k] = { w: .0106, d: .0106, z: -.012, y: HY_ }, R = Math.max(.0190, h.w + .0090), M = holdM[k] = M4.mul(M4.trs(.0055 + R, -.0660, 0, 0, 0, 0, 1), M4.trs(0, -h.y, -h.z)); h.q = { w: h.w, gun: 0 }; IM[k] = b => { b.push(M); HN[k](b); b.pop(); }; PM[k] = b => b.at(0, .0185, 0, 0, m => m.at(0, 0, 0, 0, HN[k], 0, PI / 2)); }

  Object.assign(PM, {
    /* a hospital key: a long shank, two wards, and an enamel disc */
    wardkey: b => b.at(0, .001, 0, 0, m => {
      m.pipe(ring(.0135, .0044, 26, -.048).map(([x, y, z]) => [x * 1.0, y, z * .82]), .0032, SD, 9); m.rod([-.036, .0044, 0], [.040, .0044, 0], .0031, .0031, SD, 14); for (const x of [-.033, -.028, .018]) m.rod([x - .0014, .0044, 0], [x + .0014, .0044, 0], .0046, .0046, SD, 14); m.box(.0285, .0028, .0078, .0060, .0032, .0115, SD, .0004); m.box(.0375, .0028, .0066, .0050, .0032, .0090, SD, .0004); m.box(.0285, .0027, .0104, .0024, .0034, .0030, BK, .0001); m.ball(.0405, .0044, 0, .0032, SD, 10, 8);
      m.at(-.070, .0008, .020, .4, q => { q.cyl(0, 0, 0, .0150, .0016, SD, 30); q.cyl(0, .0016, 0, .0140, .0006, EN, 30); q.pipe(ring(.0118, .0023, 26), .0006, RUB, 5); for (let i = 0; i < 3; i++) q.box(0, .0021, -.0044 + i * .0044, .0130 - (i % 2) * .0036, .0003, .0013, BK, .0001); });
      m.pipe(soft_([[-.060, .0044, .004], [-.072, .006, -.006], [-.088, .0030, -.020], [-.074, .0024, -.042], [-.036, .0026, -.046], [.006, .0024, -.038], [.030, .0026, -.046], [.042, .0024, -.030]], 5), .0021, BAN, 7); m.pipe(soft_([[-.062, .0060, .006], [-.066, .0036, .014], [-.066, .0028, .020]], 4), .0016, BAN, 6);
    }, 0, 0, 1.35),
    /* a flat-shouldered bottle, a rubber bung, and somebody's pencil */
    plasma: b => {
      b.lathe(0, 0, [[.0200, 0], [.0285, .0016], [.0300, .0060], [.0300, .0100]], GL, 40); b.lathe(0, 0, [[.0300, .0100], [.0300, .0700], [.0292, .0780]], AM, 40, 0); b.lathe(0, 0, [[.0292, .0780], [.0262, .0880], [.0190, .0950], [.0150, .1000], [.0148, .1080], [.0172, .1095], [.0172, .1130]], GL, 40, 0); b.lathe(0, 0, [[.0176, .1120], [.0184, .1130], [.0184, .1200], [.0160, .1216], [.0060, .1222]], RUB, 30); b.lathe(0, 0, [[.0188, .1085], [.0192, .1095], [.0192, .1130], [.0186, .1140]], ST, 30, 0); label(b, .0304, .0150, .0640, 2.5, AT.b_eleven, S(0xffffff, P.atlas, .85)); for (let i = 0; i < 5; i++) { const a = 2.0 + i * .30; b.box(Math.sin(a) * .0302, .0200 + i * .0001, Math.cos(a) * .0302, .0016, .0440, .0016, GL, .0004); }
    },
    /* a bead in a cage, on a cord */
    pendant: b => b.at(0, .002, 0, 0, m => {
      const V_ = S(0x6a2f9c, P.smooth, .10, { e: .85 }), y = .0135; m.at(0, y, 0, 0, q => { q.ball(0, 0, 0, .0120, V_, 26, 18, 1, 1.55); q.ball(.0020, .0015, .003, .0062, S(0xb070e8, P.smooth, .1, { e: 1.6 }), 14, 10, 1, 1.4); for (let i = 0; i < 6; i++) { const a = i * TAU / 6, p = []; for (let j = 0; j <= 12; j++) { const t = -PI / 2 + j * PI / 12, r = Math.cos(t) * .0132 + .0006; p.push([Math.cos(a) * r, Math.sin(a) * r, Math.sin(t) * .0202]); } q.hose(p, .0009, SV, 6); } for (const z of [-.0070, .0070]) { const r = Math.cos(Math.asin(z / .0202)) * .0134; q.at(0, 0, z, 0, w => w.pipe(ring(r, 0, 24), .0009, SV, 6), PI / 2); } for (const s of [-1, 1]) q.at(0, 0, s * .0196, 0, w => w.lathe(0, 0, [[.0058, -.0016], [.0066, 0], [.0044, .0026], [.0014, .0040]], SV, 20), s * PI / 2); q.at(0, 0, -.0262, 0, w => w.pipe(ring(.0032, 0, 16), .0010, SV, 6), 0, PI / 2); });
      m.pipe(soft_([[0, y, -.029], [.010, .006, -.042], [.034, .0016, -.048], [.056, .0016, -.026], [.050, .0016, .010], [.030, .0016, .026], [.034, .0034, .006], [.016, .0016, .034], [-.018, .0016, .034], [-.046, .0016, .016], [-.050, .0016, -.020], [-.026, .0016, -.046], [-.008, .006, -.042], [0, y, -.029]], 6), .0013, S(0x2a1c16, P.cloth, .9), 7);
    }, 0, 0, 1.5),
    /* drawn up, and laid on a clean dressing */
    antiv: b => {
      b.box(0, 0, 0, .150, .0030, .070, S(0xcfc8b2, P.cloth, .95), .0012); b.at(.012, .0030, .006, .06, m => m.box(0, 0, 0, .118, .0026, .050, S(0xded7c2, P.cloth, .95), .0010));
      b.at(0, .0150, 0, PI / 2 - .10, m => { const T = (L, st, n = 26, c = 1) => m.at(0, 0, 0, 0, q => q.lathe(0, 0, L.map(([z, r]) => [r, z]), st, n, c), PI / 2), L = S(0xb4cdd0, P.smooth, .05, { e: .10 }), C_ = S(0xdfe8e4, P.smooth, .05); T([[-.032, .0094], [-.030, .0096], [.0345, .0096], [.036, .0094]], L, 30, 1); T([[.0345, .0099], [.0360, .0099]], C_, 30, 0); T([[-.0325, .0100], [-.0300, .0100]], C_, 30, 0);  T([[-.040, .0104], [-.038, .0112], [-.032, .0112], [-.030, .0098]], ST); T([[.034, .0098], [.038, .0108], [.043, .0100], [.047, .0052], [.054, .0042]], ST); T([[.054, .0011], [.096, .0009], [.100, .0002]], SV, 9); T([[-.078, .0026], [-.030, .0026]], ST, 14); T([[-.034, .0082], [-.029, .0082]], RUB, 24); T([[-.082, .0100], [-.0800, .0116], [-.0770, .0116], [-.0760, .0100]], ST, 26); m.box(0, -.0016, -.0395, .036, .0032, .0030, ST, .0010); for (let i = 0; i < 8; i++) m.box(0, .0094, -.022 + i * .0070, i % 2 ? .0040 : .0074, .0005, .0006, BK, .0001); });
    }
  });
  TV.x.wardkey = M4.trs(0, 0, 0, 1.05, .35, 0, 1); TV.x.plasma = M4.trs(0, 0, 0, .16, -.35, .10, 1); TV.x.pendant = M4.trs(0, 0, 0, .95, .35, 0, 1); TV.x.antiv = M4.trs(0, 0, 0, .85, .5, 0, 1);
}
