/* ---------- act three, day three ---------- */
SCN.day3 = {
  n: 'Day Three', act: 'Act III', page: 5, film: 1, nofev: 1, time: '03:40', place: 'Oakhaven General', start: 'h_ward', exit: 'h_gall', d: '', cast: ['mateo', 'valerie'], lead: ['mateo'], later: ['valerie'], keep: [], cover: ['h_gall', 0, 5, PI],
  carry: { mateo: [['pistol', 12], ['bandage', 1]], valerie: [['pistol', 15]] }, crowd: ['w_testB'], at: [[-.9, .6, PI], [.9, .6, PI]], fev: [0, 0, 0, 0], dmg: [.7, .9, 1, 1], noBoss: [], noSpawn: [], noRoam: [],
  looks: ['valerie', 'mateo', 'w_testB', 'w_testC', 'w_townF', 'w_townA', 'w_robe'], also: ['nemx'], parts: ['hpower', 'hdark', 'h_full', 'h_shape', 'hgopen', 'hflap', 'h_hatch'], aim: () => '', lost: '', intro: [], scenes: {}, notes: {}, mine: [], ev: [], hides: [], locks: {}, posts: [], map: { h_ward: [0, 0, 10, 10] }, ways: [], mix: () => [], calm: () => 1, blocks: () => [], setup() { }, step() { }, on() { }, job() { return null; }, objs() { }, draw() { }, outro: () => [], ending: () => ['', ''], coda: () => [], tale: () => ({})
};
Object.assign(SHIFTS, { day3: [] }); Object.assign(LAMPS_, { day3: [] }); Object.assign(CALLS_, { day3: [] });
