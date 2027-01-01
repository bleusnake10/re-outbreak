/* ---------- what each room has gathered ----------
   The rooms themselves are built in 41 to 44. This is the other layer: what hangs on the walls, what was dropped,
   and what one night has left on the floor. After a room's own pieces comes the same pass for all of them: a switch
   by each door, webs in the high corners, damp, cracks, and what has come off the walls lying under them.          */
const DRESS_ = {};
const DUST_ = { reel: 0x6c6048, water: 0x7c7c6c, dam: 0x605c52, lab: 0x70726a };
RoomKit.prototype.dress = function () { const f = DRESS_[this.id]; if (f) f(this, this.o); if (WEAR_[this.R.scn]) this.auto(); };
RoomKit.prototype.auto = function () {
  const R = this.R, [W, D] = R.size, H = R.h, w = R.wear || WEAR_[R.scn], rg = mulberry([...this.id].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7)), gy = (side, s) => { if (!R.ht) return 0; const q = this.off(side, s, .3); return R.ht(q[0], q[1]); }, dust = R.dust || DUST_[R.scn], sides = ['N', 'S', 'W', 'E'].filter(s => this.fr[s]);
  for (const s of sides) {
    const len = s === 'N' || s === 'S' ? W : D, n = Math.round(len * (3 + 14 * w[0])); this.litter(s, -len / 2 + .1, len / 2 - .1, n, dust, rg() * 90 | 0); if (R.out) continue;
    for (const d of this.doorsOn(s)) { if (d.L.style === 'ladder' || d.L.style === 'gate' || d.L.style === 'arch') continue; for (const q of rg() < .5 ? [1, -1] : [-1, 1]) { const a = d.at + q * (d.w / 2 + .23), y = gy(s, a); if (Math.abs(a) < len / 2 - .12 && this.free(s, a, .13, y + 1.1, y + 1.55)) { this.sw(s, a, y + 1.30); this.smear('k_soot', s, a, y + 1.36, .30, .42, 'damp', { a: .5 }); break; } } }
    if (H > 5.3) continue; const k = Math.max(1, Math.round(len / 5));
    for (let i = 0; i < k; i++) { const a = (rg() - .5) * (len - 1.6), y = H - .55 - rg() * .25; const hh = .5 + rg() * (.5 + w[1]); if (this.free(s, a, .6, H - hh * .8, H) && rg() < .4 + w[1]) this.smear('k_seep', s, a, H - hh / 2, 1.5 + rg() * 1.4, hh, 'damp', { a: .45 + .5 * w[1], flip: rg() < .5 }); if (R.scn === 'water' && rg() < .7) this.smear('k_mould', s, (rg() - .5) * (len - 1), H - .45, .8 + rg() * .6, .8 + rg() * .4, 'mould', { a: .8, flip: rg() < .5 }); if ((R.scn === 'dam' || R.scn === 'lab') && rg() < .2 + w[1]) this.smear('k_salt', s, (rg() - .5) * (len - 1.4), .55 + rg() * .5, 1.3 + rg() * .9, .9, 'salt', { a: .65, flip: rg() < .5 }); const b = (rg() - .5) * (len - 1.4); if (rg() < .25 + w[0]) this.smear('k_crack', s, b, H - .62, 1.0 + rg() * .5, 1.1, 'soot', { a: .9, flip: rg() < .5 }); }
  }
  if (R.out) return;
  for (const [s, a, , y0, y1] of this.busy || []) if (y1 - y0 === .8 || Math.abs(y1 - y0 - .35) < 1e-6) { const y = y1 + gy(s, a) * 0; if (y < H - .3) this.smear('k_soot', s, a, y + .30, y1 - y0 === .8 ? 1.0 : .5, .62, 'soot', { a: y1 - y0 === .8 ? .22 : .32 }); }
  if (H < 5.3 && sides.length === 4) { [[-1, -1, 0], [1, -1, -PI / 2], [1, 1, PI], [-1, 1, PI / 2]].forEach(([a, b, r]) => { if (rg() < .72) this.web(a * (W / 2 - .012), b * (D / 2 - .012), r, H - .02 - (rg() < .5 ? .15 : 0), .45 + rg() * .5, .34 + rg() * .2); }); for (let i = 0, n = Math.round(W * D / 34 * (.3 + w[1])); i < n; i++) this.mark(rg() < .5 ? 'k_damp' : 'k_damp2', (rg() - .5) * (W - 2), (rg() - .5) * (D - 2), 1.4 + rg() * 1.6, 1.2 + rg() * 1.2, rg() * 6, 'damp', { top: 1, a: .45 + .45 * w[1] }); }
};
Object.assign(DRESS_, {
  /* ---- one: the Regent ---- */
  r_lobby(k) {
    k.pict('N', 4.25, 1.98, .66, 'k_ph2').pict('N', -2.15, 1.96, .54, 'k_ph3', .13).buckets('N', 3.06, 2, 1.0).tele('E', -1.95, 1.42, 0).board('W', 2.25, 1.38, 1.15, .74, [['k_rota', .25], ['sheet', .15], ['k_child', .24], 'sheet'], { seed: 3 });
    /* somebody was hurt by the front doors and was taken to the office. Somebody else walked out of the picture house barefoot, and went upstairs */
    k.pool(-.4, 3.4, .62, 0x3c0705, 0, .7).mark('k_spat', .35, 3.75, 1.2, 1.2, 2.1).trail([[-.4, 3.3], [.15, 2.2], [-.1, .9], [-1.6, .1], [-3.6, -.7], [-5.4, -1.7], [-6.9, -2.2]], { w: .44 }).smear('k_smear', 'W', -1.42, 1.02, .20, .41, 'old', { rz: .25 }).smear('k_hand', 'W', -2.97, 1.32, .16, .20, 'old', { rz: -.3, flip: 1 });
    k.prints([[1.55, -4.7], [1.15, -2.5], [-.7, -2.1], [-3.0, -3.1], [-4.15, -4.8]], { c: 'wax', fade: .96 });
    k.stand(-1.95, 4.5).suit(-3.0, 4.35, .25).pram(4.45, 4.25, PI / 2 + .28).bear(3.55, 3.55, .7).hat(-2.95, .6, 1.2).shoe(.95, -3.55, .6, 0x451014, { heel: 1 }).shoe(1.5, -3.05, 2.4, 0x451014, { heel: 1, tip: 1.4 }).news(-1.15, -3.45, .5, 2).news(3.2, -.4, 2.2).bag(5.75, -3.4, .4, 0x2e2014, 1).brolly(-3.1, 3.75, 1.9);
  },
  r_office(k) {
    k.trail([[2.95, .6], [2.2, .62], [1.45, .45]], { w: .42 }).pool(.85, .32, .50, 0x3c0705, 0, 1.2).smear('k_smear', 'E', 1.42, 1.22, .20, .41, 'old').pegs('E', -.58, 1.74, ['coat', 'hat', 'brolly']).pict('W', -.62, 1.78, .40, 'k_ph1').pict('N', -2.1, 1.85, .62, 'k_ph2', -.05).bottles(-1.55, -1.22, 1, 3, .74).shoe(1.9, 1.15, 2.2).hat(.1, 1.1, .4, 0x2a2018, 1).news(-1.9, .9, .3);
  },
  r_aud(k, o) {
    const H = k.R.ht; k.smear('k_hands', 'S', 1.5, 1.2 + 1.18, .86, .86).smear('k_smear', 'S', -1.38, 1.2 + 1.05, .21, .43, 'old', { flip: 1 }).trail([[.5, 8.9], [.25, 6], [-.3, 3], [.25, 0], [-.15, -3], [.3, -5.3]], { w: .46 }).pool(.3, -5.6, .72, 0x3c0705, 0, .4).mark('k_spat', -.5, -6.2, 1.5, 1.5, .3).tag('k_hands', 1.25, .52, -8.592, 0, .82, .82).tag('k_smear', .55, .60, -8.592, 0, .2, .41);
    k.smear('k_claw', 'E', -4.55, 1.45, .55, .92, 'bare').smear('k_claw', 'E', -5.1, 1.30, .50, .84, 'bare', { flip: 1 });
    for (const [x, z, y, c] of [[-3.3, -4.66, .47, 0x2e2a24], [3.05, -1.06, .47, 0x3a2a1c], [2.2, 2.54, .47, 0x24282c]]) k.hat(x, z, x, c, 0, H(x, z) + y); k.bag(-4.95, .12, .2, 0x2e1a12, 0, H(0, .2) + .44).bag(1.02, -1.7, 1.2, 0x3a1a14, 1).shoe(.62, 1.5, .4, 0x1a1512, { tip: 1.5 }).shoe(-.72, 4.2, 2.6, 0x3a1014, { heel: 1 }).brolly(-1.0, 6.3, .3).news(.7, 7.2, 1.1);
  },
  r_mezz(k) {
    k.pool(2.2, -1.5, .62, 0x3c0705, 0, .2).mark('k_spat', 1.6, -2.0, 1.1, 1.1, 3.6).trail([[2.25, -1.5], [3.4, -1.75], [4.3, -1.38], [4.65, -.3], [5.2, .85], [6.45, 1.2]], { w: .42 }).smear('k_run', 'E', -.1, 1.42, .78, .93).smear('k_hand', 'E', .42, 1.18, .16, .20, 'old', { rz: .5 });
    k.smear('k_claw', 'N', 2.30, 1.38, .46, .77, 'bare').smear('k_hands', 'N', 2.35, .82, .5, .5).pict('N', 3.0, 1.86, .44, 'k_ph3', .16).pict('N', 5.45, 1.85, .62, 'k_ph2').pegs('E', -1.75, 1.74, ['mac', '', 'hat', 'scarf']).stand(-6.15, 2.85, 0x3a2a1c, 2);
    k.chips(-1.9, -.2, .40, 18, 0x98948a, 3).chips(3.65, .05, .36, 15, 0x98948a, 5).bag(-.45, -1.1, .7, 0x2e1a12, 1).shoe(1.55, -.7, 1.9, 0x1a1512, { tip: 1.5 }).news(-3.62, -.62, .5, 1, .737).news(-.3, 1.5, 2.2).bottles(4.86, -2.3, 2, 4, .737).hat(5.2, 2.6, 2, 0x3a2e20, 1);
  },
  r_wash(k, o) {
    k.smear('k_w_sorry', 'N', -.15, 1.74, .86, 0, 'lip', { out: .0625, rz: .04 }).trail([[-3.4, 1.2], [-1.8, 1.05], [.1, .6], [1.55, -.12], [2.35, -.22]], { w: .40 }).pool(2.5, -.22, .34, 0x3c0705, 0, .6).tag('k_w_full', 1.945, 1.36, .75, -PI / 2 - .12, .66, 0, 'wet').tag('k_hand', 1.965, .78, 1.02, -PI / 2 - .12, .15, .19, 'wet', { rz: -.4 });
    /* the one that is not empty */ for (const z of [.68, .90]) o.at(2.47, .046, z, PI / 2 + (z - .79) * 1.6, m => toes_(m));
    k.prints([[1.75, .35], [.8, -.6], [-.1, -1.95]], { c: 'water', fade: .95 }).mop(-2.75, -2.55, .6).shoe(.5, 1.35, .9, 0x451014, { heel: 1 }).bag(-3.1, 2.35, 1.3, 0x2c2a20).chips(-1.1, -2.2, .3, 10, 0x8a8a74, 4).pegs('S', 2.1, 1.72, ['mac', '', 'scarf']);
  },
  r_booth(k, o) {
    k.pegs('S', -.95, 1.72, ['coat', '', 'cap', 'keys']).board('E', 1.12, 1.28, 1.0, .72, [['k_rota', .24], ['k_news', .22, .66, .05], 'sheet'], { seed: 7 }).smear('k_w_hear', 'W', -1.86, 1.72, 1.02, 0, 'chalk').buckets('W', -1.86, 2, .92).fuse('N', 2.3, 1.15, { w: .36, h: .5 }).cond('N', [[2.15, 1.15], [2.15, .52], [-1.55, .52]], .0125).cond('N', [[-.55, .52], [-.55, 1.9], [-2.6, 1.9], [-2.6, 2.78]], .0125).jb('N', -.55, .52, .05);
    k.lead([[.5, .3, -.72], [.55, .02, -.45], [1.3, .01, -.35], [1.9, .01, -1.4], [2.05, .02, -2.5]], .012).lead([[-1.1, .3, -.72], [-1.0, .02, -.5], [-.3, .01, -.55], [.2, .012, -.5]], .012);
    const f = S(0x100c0a, P.smooth, .12, { m: .2 }); k.ribbon([[-2.9, .77, 1.5], [-2.55, .80, 1.25], [-2.45, .40, 1.14], [-2.2, .03, 1.05], [-1.8, .05, .7], [-2.3, .04, .4], [-2.7, .12, .75], [-2.2, .09, 1.0], [-1.95, .03, .55]], .035, f, 5).ribbon([[-2.1, .03, .9], [-2.5, .14, .5], [-1.9, .05, .3], [-1.6, .11, .8], [-2.2, .04, 1.1], [-2.6, .05, .9]], .035, f, -4).bottles(-1.95, 1.75, 1, 5, .74);
  },
  r_stage(k, o) {
    k.pegs('W', .75, 1.74, ['coat', 'hat', 'coat', 'cap', 'brolly']).sandb(5.05, -2.36, 6.35, -2.36, 3).rope(-4.55, -1.55).rope(2.1, -1.25, .22).tins(.95, -2.38, 4, 3).spout('E', 1.9, 7).cond('W', [[-.9, 2.2], [-.9, 6.9]], .0125).fuse('W', -.9, 1.25, { w: .34, h: .5, up: 0 });
    k.t.at(-2.2, 0, -2.3, .12, m => { mark_(m, 'k_run', -.55, 1.25, .036, .8, .96); mark_(m, 'k_hands', .1, .95, .036, .62, .62); }, -.08); k.pool(-5.3, 1.05, .55, 0x3c0705, 0, .9).mark('k_spat', -4.5, .4, 1.2, 1.2, 1.2).prints([[-5.2, .4], [-3.2, -.7], [.6, -.9], [3.6, .6], [6.6, -.35]], { c: 'old', fade: .93 });
    k.smear('k_w_open', 'E', .95, 1.55, .9, 0, 'chalk').news(-3.2, 1.9, .4).hat(-5.0, 1.75, .5, 0x3a1014, 1);
  },
  r_boil(k, o) {
    k.pipe('N', [[-3.35, 0], [-3.35, 2.34]], .045, 0x4a3a2c).wheel('N', -3.35, 1.32, .17, .11).pipe('N', [[-3.85, 2.3], [-3.85, .9], [-2.65, .9], [-2.65, 0]], .032, 0x4a4438).ledge('W', 3.35, 1.32, .9, { seed: 5 }).smear('k_soot', 'N', 2.6, 2.15, 2.4, 1.1, 'soot', { a: .9 }).smear('k_w_hear', 'S', 2.35, 1.62, 1.25, 0, 'chalk').smear('k_tally', 'S', 2.5, 1.05, .8, 0, 'chalk', { a: .8 });
    /* a nest, and whoever it was that got up out of the coal */
    k.heap(2.05, 3.42, .46, 0x3e3a30, .17, 2).bottles(2.62, 3.72, 3, 6).tins(3.0, 3.78, 1).prints([[2.95, 1.55], [1.5, .55], [-1.0, 1.2], [-3.2, 1.95], [-4.3, 2.0]], { c: 'soot', fade: .94, a: 1 }).mark('k_drag', 2.9, 1.5, .6, .9, .9, 'soot', { a: .8 }); o.at(3.25, .36, 1.95, .9, m => { m.rod([0, 0, 0], [0, 0, .95], .016, .015, mats.wood, 10); m.box(0, -.02, -.16, .24, .02, .32, mats.steel, .006); m.box(0, -.018, .96, .12, .03, .03, mats.wood, .008); }, .16);
    k.mark('k_soot', 1.35, -2.4, 1.3, 1.6, 2.4, 'soot', { a: .9 }).chips(1.3, -2.6, .5, 26, 0x14120f, 6).buckets('W', -2.9, 2, .9);
  },
  r_roof(k, o) {
    /* she took her shoes off first */
    for (const x of [-6.42, -6.26]) k.shoe(x, 4.9, 0, 0x451014, { heel: 1 }); k.heap(-5.85, 4.86, .20, 0x3e4a52, .10, 3).bag(-5.45, 4.9, .1, 0x2e1a12).prints([[6.9, 1.0], [3.4, 2.4], [-2.0, 3.5], [-6.3, 4.55]], { c: 'wax', fade: .97 });
    k.trail([[6.7, .9], [4.6, .45], [1.7, 1.35]], { w: .42 }).pool(1.5, 1.4, .6, 0x340706, 0, .8).news(2.1, -3.3, .7, 2).bottles(2.75, -3.75, 4, 8).heap(3.05, -3.35, .40, 0x3a382e, .14, 5); const a = mats.steel; o.rod([-1.6, .9, -5.28], [-1.6, 3.6, -5.28], .018, .014, a, 8); o.rod([-2.0, 3.4, -5.28], [-.9, 3.4, -5.28], .009, .009, a, 6); for (let i = 0; i < 8; i++) { const x = -1.95 + i * .145, l = .30 - i * .017; o.rod([x, 3.4, -5.28 - l], [x, 3.4, -5.28 + l], .005, .005, a, 5); } k.lead([[-1.58, 3.2, -5.26], [-1.55, 1.4, -5.22], [-1.5, 1.05, -5.1], [-1.3, .02, -5.0], [1.2, .012, -4.9], [4.4, .012, -4.9]], .006).rope(-6.0, -2.9, .24);
  },
  r_alley(k, o) {
    k.spout('N', -8.4, 7).spout('N', 1.55, 7).spout('S', -2.7, 7).spout('S', 7.5, 7).blind('N', -3.3, 1.05, 1.15, 1.5).blind('S', -4.6, 1.05, 1.15, 1.5).airbrick('N', -7.3, .35).airbrick('N', .6, .35).airbrick('S', -8.9, .35).airbrick('S', 6.5, .35).pipe('N', [[-9.9, 3.9], [3.2, 3.9]], .055, 0x332e28, { fl: 2.6 }).vent('N', 6.9, 1.1, .5, .35);
    k.smear('k_w_ans', 'S', -7.0, 1.72, 1.9, 0, 'old').smear('k_hands', 'S', -5.75, .95, .9, .9).paste('N', -5.28, 2.0, 'k_miss1', .36, .03).paste('N', -4.86, 1.94, 'k_miss2', .36, -.05).paste('N', -6.72, 1.92, 'k_miss3', .36, .04).paste('S', 2.25, 1.95, 'k_miss2', .36, .05).paste('S', 3.75, 2.0, 'k_miss1', .36, -.03).paste('N', -2.2, 1.9, 'k_miss3', .36, -.02);
    k.trail([[7.7, -1.2], [6.0, .2], [3.2, .4], [2.5, -1.2]], { w: .44 }).pool(2.3, -1.6, .62, 0x340706, 0, .5).mark('k_spat', 3.4, -.5, 1.4, 1.4, 1).prints([[-5.0, 1.4], [-7.0, .6], [-9.8, .2]], { c: 'old', fade: .97 }).pram(-7.5, -2.55, .6).suit(-3.1, 1.7, .8, 0x4a2e1a, { open: 1 }).shoe(-1.9, .5, .5, 0x1a1512).shoe(-2.5, -.9, 2.2, 0x1a1512, { tip: 1.5 }).hat(-4.4, -.8, 1, 0x24221c, 1).news(1.2, -.5, .4).news(-6.1, .3, 1.8).news(6.3, 1.1, 2.6).bottles(.45, -3.25, 4, 3).bear(-6.7, -1.9, 2.2).brolly(-8.2, 1.9, .8).chips(-4.6, 3.1, .5, 20, 0x5a3c2c, 2).chips(-3.3, -3.1, .5, 20, 0x5a3c2c, 3).litter('S', -9, 9, 60, 0x54402f, 5).litter('N', -9, 7, 60, 0x54402f, 6);
  }
});
