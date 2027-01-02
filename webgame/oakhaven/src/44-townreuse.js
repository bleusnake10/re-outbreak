/* ---------- the Regent, with the people in it who were told to wait there ---------- */
const GR3 = { lo: [.95, 1, 1.01], hi: [1.06, 1, .88], sat: .78 };
reuse('c_lobby', 'r_lobby', { scn: 'pursuit', name: 'The Regent' });
reuse('c_aud', 'r_aud', { scn: 'pursuit', name: 'Auditorium' });
reuse('c_stage', 'r_stage', { scn: 'pursuit', name: 'Behind the screen' });
reuse('c_booth', 'r_booth', { scn: 'pursuit', name: 'Projection box', calm: 1 });
reuse('c_roof', 'r_roof', { scn: 'pursuit', name: 'Roof of the Regent' });
reuse('c_alley', 'r_alley', { scn: 'pursuit', name: 'Stage door alley' });
LINKS.push(...[
  { id: 'c_front', a: 'c_mill', ap: [0, -6], b: 'c_lobby', bp: [0, 5], style: 'glass', w: 2.7, hh: 2.5, lock: 'front' },
  { id: 'c_gate', a: 'c_mill', ap: [-11.2, -6], b: 'c_alley', bp: [10, .6], style: 'gate', w: 2.2, hh: 3.0 },
  { id: 'c_hall', a: 'c_lobby', ap: [1.6, -5], b: 'c_aud', bp: [0, 10], style: 'double', w: 1.9, sa: 's_aud', sb: 'exit', lock: 'hall' },
  { id: 'c_box', a: 'c_lobby', ap: [-4.2, -5], b: 'c_booth', bp: [1.4, 2.6], style: 'stair', w: 1.4, lock: 'box' },
  { id: 'c_wing', a: 'c_aud', ap: [-8, -7.6], b: 'c_stage', bp: [-6, 3], style: 'steel', w: 1.1 },
  { id: 'c_sdoor', a: 'c_stage', ap: [7, -.4], b: 'c_alley', bp: [4, -3.5], style: 'steel', w: 1.2 },
  { id: 'c_hatch', a: 'c_booth', ap: [-3.5, -.6], b: 'c_roof', bp: [8, 1], style: 'ladder' },
  { id: 'c_fire', a: 'c_roof', ap: [-8, 1.4], b: 'c_alley', bp: [8.2, -3.5], style: 'gate', w: 1.3 },
  { id: 'c_end', a: 'c_alley', ap: [-10, 0], b: 'c_square', bp: [-12, 3], style: 'arch', w: 3.0, hh: 3.4 },
  { id: 'c_tdoor', a: 'c_square', ap: [2, -9], b: 'c_shaft', bp: [0, 3.8], style: 'wood', w: 1.3 },
  { id: 'c_stairs', a: 'c_shaft', ap: [3.05, 3.8], b: 'c_tower', bp: [-3.55, -4.5], style: 'stair', w: 1.15 },
  { id: 'c_trap', a: 'c_tower', ap: [-4.5, 3.1], b: 'c_bell', bp: [-4.5, 2.4], style: 'ladder' }
].filter(l => ROOMS[l.a] && ROOMS[l.b]));
