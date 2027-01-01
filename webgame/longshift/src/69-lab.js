/* ---------- four: Cold Store ---------- */
SCN.lab = {
  n: 'Cold Store', time: '03:40', place: 'Halloway Ice & Cold Storage, Cold Harbour Lane', start: 'l_works', exit: 'l_adit', d: 'x', crowd: ['kept', 'keptB', 'keptC', 'soldier', 'soldierB'], at: [[1.4, 3.3, PI], [.5, 3.0, PI], [2.2, 3.0, PI], [1.3, 2.4, PI]], fev: [1, 1, 1, 1], dmg: [1, 1, 1, 1],
  intro: [], scenes: {}, notes: {}, mine: {}, ev: [], hides: {}, locks: {}, posts: {
    rail: benchPost('rail', { room: 'l_four', x: -2.8, z: 1.80, yaw: PI, name: 'the rails', pose: 'pull', r: 1.0, ok: F => 1, label: 'See to the rails' }),
    discs: benchPost('discs', { room: 'l_gate', x: 1.5, z: -2.72, yaw: PI, name: 'the lock', pose: 'turn', r: .9, ok: F => 1, label: 'See to the lock' }),
    light: benchPost('light', { room: 'l_spine', x: 1.60, z: -11.72, yaw: PI / 2, name: 'the table', pose: 'turn', r: .9, ok: F => 1, label: 'See to the table' }),
    levels: benchPost('levels', { room: 'l_plant', x: -4.0, z: -3.52, yaw: PI, name: 'the glasses', pose: 'turn', r: .9, ok: F => 1, label: 'See to the glasses' }),
    rotor: benchPost('rotor', { room: 'l_lab', x: -4.52, z: .1, yaw: -PI / 2, name: 'the spinner', pose: 'turn', r: .9, ok: F => 1, label: 'See to the spinner' })
  }, map: {}, ways: [], looks: ['w_kept', 'w_keptB', 'w_keptC', 'w_soldier', 'w_soldierB', 'marsh', 'leung'], also: [],
  mix: () => [], setup() {}, talk: () => 0, step() {}, on() {}, zero() {}, waits: () => 0, outro: () => 0, calm: () => 0, ending: () => ['', ''], coda: () => [], tale: () => ({}), blocks: () => [], objs() {}, job: () => null
};
