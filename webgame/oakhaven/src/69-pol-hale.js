/* ---------- Act II, the first way through it: Marcus Hale ---------- */
SCN.hale = {
  n: 'The Fallen Precinct', ord: 2, act: 'Act II', page: 2, nofev: 1, time: '20:10', place: 'Oakhaven Police Department', start: 'p_hall', exit: 'p_hall', d: '',
  cast: ['marcus', 'kira'], later: ['kira'], at: [[0, 5.6, PI], [1.0, 5.9, PI]], carry: { marcus: [['pistol', 12], ['bandage', 1]], kira: [['pistol', 8]] }, crowd: ['w_townA', 'w_townB', 'w_copA'], looks: ['w_townA', 'w_townB', 'w_copA', 'w_copB'], noSpawn: ['p_hall'],
  map: { p_hall: [0, 0, 8.5, 8.5], p_squad: [0, -7, 7, 4.5], p_cells: [-9, 0, 3.5, 6.5], p_break: [3, 8, 3.5, 3], p_train: [9, 0, 4, 12] }, ways: [], intro: [], scenes: {}, notes: {}, mine: {}, hides: {}, locks: {}, posts: {}, lost: '',
  setup() { G.v.or = ORR.start.slice(); G.v.orl = 0; }, objs() { }, job: () => null, talk() { }, step() { }, on() { }, choice() { },
  draw(r, sc, add, dt, time) { const T = this_, V = G.v, F = G.flags, fresh = T.hlg !== G; T.hlg = G; if (r === 'p_hall') { orrDraw_(add, V, T, dt, fresh); if (F.dome) { const M = (time * 1.35) % 1; for (const k of [0, 1]) add(Dyn.rain1(), M4.trs(0, (k - M) * 10.2, 0), { noShadow: 1, noRefl: 1 }); } } if (r === 'p_train') trainDraw_(add, V.tz || 0); if (r === 'p_cells') cellDraw_(add, V.cd || [0, 0, 0, 0]); void sc; }
};
