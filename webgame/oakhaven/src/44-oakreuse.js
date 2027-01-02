/* ---------- the rest of Blackwood House ----------
   Eight rooms that have been somewhere else before. The house changes the paper, hangs its own pictures, and puts its own dead in them */
reuse('e_study', 'r_office', {
  scn: 'estate', name: 'Study', storm: .7, calm: 1, grade: { exp: 1.26, ...GE }, shell: { wall: OK.damask, crown: OK.oakd }, mat: { dado: OK.oak, carpet: OK.runb }, swap: { p_street: 'e_cure', map: 'e_map', k_ph2: 'e_four' }, chest: [2.68, 1.84, -PI / 2], punch: ['S', -.84, 1.02],
  lights: [{ x: -.95, y: 1.35, z: -1.2, r: 3.6, c: V(1, .85, .45, 1.9) }, { x: 1.4, y: 2.4, z: 1.2, r: 5, c: LC.bulb(1.3) }, { x: -2.6, y: 1.8, z: 1.2, r: 3.4, c: LC.moon(1.3) }, { x: 2.2, y: 1.3, z: 1.8, r: 2.4, c: LC.bulb(.7) }],
  more(k, o) { /* one of the guests, who cannot settle */ const D = b => Object.assign(this.dead[this.dead.length - 1], b); k.body(.9, .5, 2.3, 'w_robe'); D({ off: 'dr_office1' }); k.body(2.70, -.44, -PI / 2, 'w_robe', 3); D({ on: 'dr_office1', off: 'dr_office2' }); k.body(.9, .5, 2.3, 'w_robe', 1); D({ on: 'dr_office2' }); for (const s of [-1, 1]) { const q = 1.2 + s * .78; k.drape(-2.84, q - .17, -2.84, q + .17, .06, 2.62, 0x1c2c20, .045, 3 + s); } k.on('W', 1.2, 2.66, m => m.rod([-1.05, 0, .16], [1.05, 0, .16], .018, .018, OK.gilt, 12)); k.on('N', .55, 2.45, m => trophy_(m, 'stag', mulberry(5))); k.at3(-1.72, 1.35, 2.16, PI - .2, m => { m.lathe(0, 0, [[.16, 0], [.17, .02], [.15, .035]], OK.oakd, 26, 1); m.at(0, .03, 0, .5, q => q.at(0, 0, 0, 0, w => heron_(w, 0), 0, 0, .30)); }); k.at3(-2.1, .03, -1.9, .7, m => KID_.pack(m, 0x3c4440)); k.papers(.9, .012, .2, 6, 1.1); }
});
reuse('e_smoke', 'r_mezz', {
  scn: 'estate', name: 'Smoking room', storm: .8, grade: { exp: 1.24, ...GE }, mat: { paper: OK.damask, dado: OK.oak, carpet: OK.runb }, skip: ['p_lantern'], swap: { p_salt: 'e_port3', k_ph3: 'e_four', k_ph2: 'e_house' },
  lights: [{ x: -2.4, y: 2.0, z: .6, r: 5, c: LC.bulb(1.7) }, { x: 3.4, y: 2.0, z: .4, r: 5, c: LC.bulb(1.6), fl: .5 }, { x: 1.4, y: 2.2, z: -1.9, r: 3.6, c: V(1, .66, .30, 1.0), off: 'played' }, { x: 1.4, y: 2.2, z: -1.9, r: 5.4, c: V(1, .66, .30, 3.0), on: 'played', pulse: 1.2 }, { x: -5.6, y: 1.8, z: 1.4, r: 3.6, c: LC.bulb(1.1) }, { x: -1.7, y: 1.7, z: 3.0, r: 4.4, c: LC.moon(1.1) }, { x: 3.4, y: 1.7, z: 3.0, r: 4.0, c: LC.moon(.9) }],
  more(k, o) { k.put(ORCH[0], ORCH[1], 0, 2.1, .78, 2.9, m => orch_(m, 0)); o.box(ORCH[0], 2.58, ORCH[1] - .20, 1.5, .34, .06, OK.oakd, .004); framed_(k, 'e_guests', 'W', 1.3, 1.42, 1.25, .01, .05); framed_(k, 'e_hunt', 'S', 1.7, 1.38, .98, -.02, .05); k.on('W', -1.7, 2.35, m => trophy_(m, 'wolf', mulberry(9))); k.on('E', 2.72, 2.35, m => trophy_(m, 'stag', mulberry(14))); k.put(4.5, 2.5, PI - .5, .8, .8, 1.1, m => armchair_(m, 0x2e1510)); k.put(-4.4, 2.35, PI + .6, .8, .8, 1.1, m => armchair_(m, 0x16201a)); k.at3(3.72, .74, -.75, .4, m => { m.lathe(0, 0, [[.07, 0], [.08, .012], [.085, .02], [.06, .012], [.001, .010]], S(0x6a7674, P.smooth, .1, { m: .2 }), 22, 1); for (let i = 0; i < 6; i++) m.rod([-.03 + i * .012, .016, -.02 + (i % 3) * .02], [.01 + i * .008, .024, .01 + (i % 2) * .03], .005, .005, S(i % 2 ? 0x4a2a14 : 0xa8a290, P.cloth, .9), 7); }); k.trail([[6.3, 1.2], [4.6, 1.7], [2.9, .6], [1.9, -.9]], { w: .3, a: .6 }); }
});
/* where the music is, and how far back */
var ORCH = [1.4, -3.10];
reuse('e_bath', 'w_pool', {
  scn: 'estate', name: 'Bath hall', storm: .8, grade: { exp: 1.24, ...GB }, mute: ['bear'], skip: ['k_child'], swap: { b_plaque: 'e_house', k_news: 'e_news', k_miss1: 'sheet', k_miss2: 'sheet' },
  more(k, o) { framed_(k, 'e_land', 'W', -5.6, 1.5, 1.3, 0, .05); k.sign('e_law', 'N', -1.0, 1.45, 1.25, .54, .08, .03); k.dripstand && k.dripstand(-7.6, 5.9, .4); k.drip_(-4.5, 5.9, .4); k.drip_(7.3, 5.9, 2); k.drip_(-2.3, -6.3, 1); }
});
reuse('e_hot', 'w_turk', {
  scn: 'estate', name: 'Hot room', dress: 0, mute: ['wax'], grade: { exp: 1.24, ...GB },
  more(k, o) { k.live({ off: 'dr_slab1' }, k => k.sheeted(.4, 0, PI / 2, { y: .515, seed: 4, c: 0x827c6b, hang: .05, blood: 1 })).live({ on: 'dr_slab1', off: 'dr_slab2' }, (k, o) => o.at(.4, .515, 0, PI / 2, m => sat_(m, { c: 0x827c6b, sd: 4, hang: .05, fa: -1.0 }))).live({ on: 'dr_slab2' }, (k, o) => { o.at(.4, .517, 0, PI / 2, m => empty_(m, { c: 0x827c6b, sd: 4, w: .36, l: 1.8, k: .8 })); k.prints([[.9, 1.55], [2.0, 2.35], [3.15, 3.2]], { c: 'damp', fade: .99 }); }); k.towel('W', -1.75, 1.66, .52, .92, 0x86806c, 3).towel('W', -2.55, 1.66, .5, .86, 0x817b68, 6).towel('W', -3.30, 1.66, .5, .90, 0x86806c, 9); k.drip_(1.55, 3.45, .4); k.trolley(2.35, 3.2, .2); k.at3(2.3, .84, 3.2, .3, m => KID_.tray(m, 6, 4)); k.recorder(-1.35, .45, 4.16, .2); k.folders(1.9, 4.16, .45, 4, 2); k.sheet('e_tele', .95, 3.95, .3, .30, { y: .455 }); k.trail([[-4.3, 0], [-2.9, .6], [-1.7, 2.2], [-.9, 3.5]], { w: .36, a: .9 }); k.pool(-.95, 3.45, .40, 0x260705); k.pair(-1.9, 3.62, .2, 0x2a1a10); k.grate(-1.75, 2.35, .36, .36); k.smear('k_hands', 'N', 1.5, 1.2, .6, .6, 'old'); k.pegs('W', -4.05, 1.62, ['coat'], { gap: .24 }); }
});
reuse('e_cellar', 'r_boil', {
  scn: 'estate', name: 'Cellar', grade: { exp: 1.34, ...GE }, mute: ['wax'], skip: ['k_seep'],
  more(k, o) { /* the brick stops, and something newer begins */ k.on('S', -3.1, 0, m => { const c = LM.conc; for (const s of [-1, 1]) m.box(s * .86, 0, .07, .34, 2.56, .14, c, .016); m.box(0, 2.22, .07, 2.06, .36, .14, c, .016); m.rect([-.22, 2.28, .1445], [.44, 0, 0], [0, .44, 0].map(v => v * .5), [0, 0, 1], S(0xffffff, P.atlas, .4, { e: .06 }), AT.a_shield); }); k.bulk('S', -3.1, 2.36 + .0, 3, 0x9fe8d8); for (let i = 0; i < 3; i++) { k.at3(-3.7 + (i % 2) * .02, .02 + i * .0, -.0 + i * .001, 0, () => 0); } k.at3(-1.06, .80, 3.30, .3, m => lantern_(m, .5)); k.runs([[-4.2, 2.30, 3.86], [-2.2, 2.30, 3.86], [-2.2, 2.62, 3.86]], .035, 0x3c4a4a); }
});
reuse('e_gate', 'l_gate', {
  scn: 'estate', name: 'Guard post', calm: 1, chest: [-3.55, 2.2, PI / 2], punch: ['W', 1.2, 1.02], swap: { l_law: 'e_law', l_quiet: 'e_quiet', k_miss1: 'sheet' }, grade: { exp: 1.24, ...GA },
  more(k, o) { k.body(-1.55, -3.0, 0, 'w_scoutB', 3); k.sign('a_shield', 'S', -1.5 - 1.9, 1.95, .52, .52, .12, .03); k.thing('pack', -1.12, 0, -3.18, .5, 0x3c4440); k.solid(-1.12, -3.2, .3, .3, .4); }
});
reuse('e_lab', 'l_lab', {
  scn: 'estate', name: 'Cultures', swap: { p_health: 'e_cure', l_quiet: 'e_quiet' }, grade: { exp: 1.24, ...GA, sat: .74 }, storm: 0,
  more(k, o) { k.body(-3.5, 2.55, 1.9, 'w_docA', 2); k.sign('a_shield', 'E', 3.2, 2.15, .44, .44, .12, .03); k.pool(-3.2, 2.5, .34, 0x260705); }
});
reuse('e_kennel', 'l_kennel', {
  scn: 'estate', name: 'Animal house', swap: { l_law: 'e_law' }, grade: { exp: 1.28, ...GA, sat: .72 },
  more(k, o) { k.sign('e_quiet', 'E', -1.75 - .0, .62, .58, .81, .1, .03); }
});
LINKS.push(
  { id: 'e_study', a: 'e_hall', ap: [8, 2.5], b: 'e_study', bp: [3, .6], style: 'wood', skin: 'panel', sa: 'e_s_study', hp: 200 },
  { id: 'e_smoke', a: 'e_hall', ap: [0, -7], b: 'e_smoke', bp: [6.5, 1.2], style: 'double', w: 1.7, skin: 'panel', sa: 'e_s_smoke', lock: 'smoke', hp: 260 },
  { id: 'e_bath', a: 'e_hall', ap: [-6.2, -7], b: 'e_bath', bp: [-2, 7.5], style: 'double', w: 1.7, skin: 'panel', sa: 'e_s_bath', sb: 'e_s_hall', lock: 'baths', hp: 260 },
  { id: 'e_hot', a: 'e_bath', ap: [11, 1.6], b: 'e_hot', bp: [-4.5, 0], style: 'double', w: 1.7, sa: 'e_s_hot', sb: 'exit', hp: 240 },
  { id: 'e_crest', a: 'e_hall', ap: [6.2, -7], b: 'e_cellar', bp: [-4.5, 2], style: 'wood', w: 1.3, skin: 'crest', lock: 'crests', hp: 900 },
  { id: 'e_gate', a: 'e_cellar', ap: [-3.1, 4], b: 'e_gate', bp: [4, 1.9], style: 'steel', w: 1.2, skin: 'aegis', sb: 'exit', lock: 'mains', hp: 600 },
  { id: 'e_lab', a: 'e_gate', ap: [0, -3.5], b: 'e_lab', bp: [6, 1.2], style: 'double', w: 1.7, skin: 'ward', sa: 'e_s_lab', sb: 'e_s_gate', lock: 'discs', hp: 320 },
  { id: 'e_kennel', a: 'e_lab', ap: [-4.7, 4], b: 'e_kennel', bp: [-4.5, .6], style: 'steel', w: 1.1, skin: 'aegis', sa: 'e_s_kennel', sb: 'e_s_lab', hp: 320, lock: 'kennel' },
  { id: 'e_tank', a: 'e_kennel', ap: [1.6, -3.5], b: 'e_tank', bp: [-4.4, 6], style: 'steel', w: 1.2, skin: 'aegis', sa: 'e_s_tank', sb: 'e_s_kennel', lock: 'tankdoor', hp: 600 }
);
