/* ---------- items ----------
   type: gun, melee, throw, heal, ammo, mat (combines), key, tool, personal. dur = blows before it breaks. */
const ITEMS = {
  revolver: { n: 'Watchman’s revolver', type: 'gun', mag: 6, ammo: 'rounds', dmg: 46, rate: .62, range: 12, d: 'Six shots, older than you are. Kept oiled.' },
  pistol: { n: 'Pistol', type: 'gun', mag: 12, ammo: 'rounds', dmg: 27, rate: .42, range: 12, d: 'Twelve rounds. Hold the aim before you fire.' },
  coach: { n: 'Coach gun', type: 'gun', mag: 2, ammo: 'shells', dmg: 135, rate: 1.0, range: 7, heavy: 1, d: 'Two barrels. Best at arm’s length.' },
  nailgun: { n: 'Nail gun', type: 'gun', mag: 30, ammo: 'nails', dmg: 13, rate: .17, range: 7, d: 'Meant for floorboards. The guard on the nose has been filed off.' },
  extinguisher: { n: 'Extinguisher', type: 'gun', mag: 40, ammo: 'none', dmg: 3, rate: .09, range: 4, foam: 1, d: 'Puts fires out and pushes things back. Swings like a bell when empty.' },
  lance: { n: 'Steam lance', type: 'gun', mag: 60, ammo: 'none', dmg: 6, rate: .08, range: 4.2, steam: 1, d: 'Wet steam from the boiler main. Wax hates it.' },
  can: { n: 'Lacquer can', type: 'gun', mag: 26, ammo: 'none', dmg: 9, rate: .09, range: 3.6, flame: 1, d: 'Hairdresser’s size. With a lighter taped to the nozzle.' },

  pin: { n: 'Rolling pin', type: 'melee', dmg: 26, reach: 1.35, dur: 0, rate: .56, d: 'Maple. Dov has had it twenty years.' },
  cosh: { n: 'Tyre iron', type: 'melee', dmg: 30, reach: 1.4, dur: 0, rate: .6, d: 'Lives under Cal’s seat.' },
  boner: { n: 'Boning knife', type: 'melee', dmg: 27, reach: 1.25, dur: 0, rate: .4, blade: 1, d: 'Six thin inches. Tomasz keeps an edge on it.' },
  pipe: { n: 'Iron pipe', type: 'melee', dmg: 32, reach: 1.55, dur: 26, rate: .66, brk: 'bentpipe', d: 'Off a radiator. It will bend before it breaks.' },
  bentpipe: { n: 'Bent pipe', type: 'throw', dmg: 46, stun: 1, d: 'No good for swinging now. Throws well.' },
  tableleg: { n: 'Table leg', type: 'melee', dmg: 24, reach: 1.45, dur: 12, rate: .56, brk: 'stake', d: 'Turned oak, one screw still in it.' },
  stake: { n: 'Splintered leg', type: 'throw', dmg: 40, stun: 1, d: 'One throw left in it.' },
  mop: { n: 'Mop', type: 'melee', dmg: 15, reach: 1.9, dur: 14, rate: .7, brk: 'pole', d: 'Keeps them off you. Does not do much else.' },
  pole: { n: 'Broken pole', type: 'melee', dmg: 21, reach: 1.7, dur: 8, rate: .6, d: 'Half a mop, with a point.' },
  spear: { n: 'Taped spear', type: 'melee', dmg: 46, reach: 2.15, dur: 18, rate: .74, blade: 1, brk: 'pole', d: 'A blade lashed to a pole. Good reach.' },
  club: { n: 'Nailed club', type: 'melee', dmg: 44, reach: 1.5, dur: 16, rate: .66, brk: 'stake', d: 'A table leg with something to say.' },
  crowbar: { n: 'Crowbar', type: 'melee', dmg: 36, reach: 1.45, dur: 60, rate: .68, pry: 1, d: 'Opens crates, doors and arguments.' },
  axe: { n: 'Fire axe', type: 'melee', dmg: 78, reach: 1.6, dur: 20, rate: 1.0, heavy: 1, blade: 1, d: 'Break glass. The haft is split and will not last.' },
  cleaver: { n: 'Cleaver', type: 'melee', dmg: 42, reach: 1.25, dur: 20, rate: .54, blade: 1, d: 'From the canteen. Chipped.' },
  stanchion: { n: 'Brass stanchion', type: 'melee', dmg: 54, reach: 1.75, dur: 18, rate: 1.08, heavy: 1, brk: 'pipe', d: 'Queue here. Weighs as much as a child.' },
  wrench: { n: 'Wheel wrench', type: 'melee', dmg: 40, reach: 1.45, dur: 0, rate: .76, d: 'For valves, mostly.' },
  shovel: { n: 'Coal shovel', type: 'melee', dmg: 43, reach: 1.75, dur: 24, rate: .88, brk: 'pole', d: 'Flat of the blade. Rings when it lands.' },
  shock: { n: 'Shock rod', type: 'melee', dmg: 52, reach: 1.55, dur: 10, rate: .8, stun: 1, brk: 'pipe', d: 'A pipe with a battery taped to it. Ten good jolts.' },

  brick: { n: 'Loose brick', type: 'throw', dmg: 34, stun: 1, d: 'Somebody’s wall, once.' },
  bottle: { n: 'Empty bottle', type: 'throw', dmg: 16, noise: 1, d: 'Breaks loud. They look where it lands.' },
  firebottle: { n: 'Fire bottle', type: 'throw', dmg: 30, fire: 1, d: 'Spirit and a rag. Give it room.' },
  reel: { n: 'Nitrate reel', type: 'mat', d: 'Silver-nitrate stock from before the war. Burns like nothing else. Needs a flame.' },
  hotreel: { n: 'Burning reel', type: 'throw', dmg: 60, fire: 2, d: 'It is already lit. Throw it.' },
  lime: { n: 'Jar of quicklime', type: 'throw', dmg: 22, lime: 1, d: 'From the old burial pits. It dries them stiff.' },

  bandage: { n: 'Bandage', type: 'heal', hp: 30, blood: 1, d: 'Stops bleeding, helps a little.' },
  clean: { n: 'Clean dressing', type: 'heal', hp: 60, blood: 1, fv: 4, d: 'Spirit-soaked. It stings and it works.' },
  tin: { n: 'First-aid tin', type: 'heal', hp: 100, blood: 1, hold: 30, d: 'Everything you need, for once.' },
  tonic: { n: 'Tonic', type: 'heal', hp: 45, d: 'Iron and sugar. Older than its label.' },
  aspirin: { n: 'Aspirin', type: 'heal', hold: 60, d: 'Holds the fever still for a minute.' },
  quinine: { n: 'Quinine', type: 'heal', fv: 12, hold: 90, d: 'Brings the fever down and holds it a while.' },
  serum: { n: 'Serum', type: 'heal', fv: 35, hold: 180, d: 'City Health Board, do not shake. Works better than anything has a right to.' },
  salve: { n: 'Lime salve', type: 'heal', hp: 15, tox: 1, d: 'Draws the wax poison out.' },
  alcohol: { n: 'Surgical spirit', type: 'mat', d: 'Cleans, burns. With a bandage or an empty bottle.' },

  rounds: { n: 'Pistol rounds', type: 'ammo', stack: 1, d: 'Fits the pistol and the old revolver.' },
  shells: { n: 'Shells', type: 'ammo', stack: 1, d: 'Fits the coach gun.' },
  nails: { n: 'Nail strips', type: 'ammo', stack: 1, d: 'Fits the nail gun. Also useful in a table leg.' },
  planks: { n: 'Planks', type: 'mat', stack: 1, d: 'For windows and doors that will not hold on their own.' },
  tape: { n: 'Gaffer tape', type: 'mat', d: 'Lashes two things together, or mends one.' },
  lighter: { n: 'Lighter', type: 'tool', d: 'Half full. A picture of a racing dog.' },
  battery: { n: 'Lamp battery', type: 'mat', d: 'Six volts, with terminals. Tape it to something iron.' },

  splicer: { n: 'Splicing kit', type: 'personal', d: 'Ines’s. Tape that never runs out: lash or mend anything, once a minute.' },
  pills: { n: 'Pill roll', type: 'personal', d: 'Adaeze’s. Makes up a dose of aspirin every two minutes.' },
  picks: { n: 'Lock picks', type: 'personal', d: 'Priya’s. Opens most locks, given the time.' },
  satchel: { n: 'Courier bag', type: 'personal', d: 'June’s. Four more pockets.' },
  sidearm: { n: 'Watchman’s revolver', type: 'personal', d: 'Walter’s. Thirty-one years, never fired.' },

  officekey: { n: 'Manager’s keys', type: 'key', d: 'Office, cellar, and a dozen that fit nothing.' }, boothkey: { n: 'Booth key', type: 'key', d: 'Projection booth. On a bit of film for a fob.' }, fuse: { n: 'Ceramic fuse', type: 'key', d: 'Sixty amp. The cinema board is short of one.' }, winch: { n: 'Winch handle', type: 'key', d: 'Fits the stage curtain, or anything else with a square drive.' },
  valveA: { n: 'Brass valve wheel', type: 'key', d: 'Off the boiler main. Stamped 2.' }, lockerkey: { n: 'Locker key 114', type: 'key', d: 'On a rubber wrist band.' }, clinickey: { n: 'Clinic key', type: 'key', d: 'Gallery dispensary.' }, plug: { n: 'Drain key', type: 'key', d: 'A long T-bar. Shuts the pool drain.' }, boatrope: { n: 'Mooring rope', type: 'key', d: 'Twenty metres, tarred.' },
  passA: { n: 'Duty pass', type: 'key', d: 'Water Board. Photograph scratched out.' }, keyred: { n: 'Red sluice key', type: 'key', d: 'One of a pair. They have to turn together.' }, keyblue: { n: 'Blue sluice key', type: 'key', d: 'One of a pair. They have to turn together.' }, breaker: { n: 'Turbine breaker', type: 'key', d: 'The size of a loaf. Heavy.' }, code: { n: 'Punched card', type: 'key', d: 'For the control desk. Someone has pencilled 06:00 on the back.' }
};
/* a + b, either way round, with what is used up; tape means a roll or Ines's kit */
const MIX = [
  { a: 'mop', b: 'boner', out: 'spear', tape: 1, keepB: 0 }, { a: 'pole', b: 'boner', out: 'spear', tape: 1 }, { a: 'mop', b: 'cleaver', out: 'spear', tape: 1 }, { a: 'pole', b: 'cleaver', out: 'spear', tape: 1 },
  { a: 'tableleg', b: 'nails', out: 'club', use: 10 }, { a: 'bottle', b: 'alcohol', out: 'firebottle' }, { a: 'reel', b: 'lighter', out: 'hotreel', keep: 'lighter' }, { a: 'pipe', b: 'battery', out: 'shock', tape: 1 }, { a: 'bandage', b: 'alcohol', out: 'clean' }, { a: 'tonic', b: 'aspirin', out: 'quinine' }
];
const mixOf = (x, y) => MIX.find(m => (m.a === x && m.b === y) || (m.a === y && m.b === x));

/* ---------- how they look. Guns point down the forearm (-y), hand weapons stick out in front (+z) ---------- */
const IW = { gun: S(0x26282b, P.metal, .34, { m: .8 }), dk: S(0x1b1c1d, P.metal, .5, { m: .5 }), st: S(0x8d9192, P.metal, .3, { m: .95 }), br: S(0xa98042, P.metal, .3, { m: 1 }), wood: S(0x7d5633, P.wood, .55), pale: S(0xa88654, P.wood, .6), rust: S(0x6e4a34, P.metal, .7, { m: .4 }), red: S(0x8e2a1e, P.smooth, .42), blk: S(0x121212, P.smooth, .5), tape: S(0x77787a, P.cloth, .5), white: S(0xd8d4c6, P.smooth, .5) };
const blade = (b, y, z, l, w, st) => b.loft([{ p: [0, y, z], r: [.003, w], u: [1, 0, 0], v: [0, 1, 0], st }, { p: [0, y + .002, z + l * .75], r: [.0025, w * .85], u: [1, 0, 0], v: [0, 1, 0], st }, { p: [0, y + w * .6, z + l], r: [.001, .002], u: [1, 0, 0], v: [0, 1, 0], st }], 8, 3);
const IM = {
  pistol: b => { const d = IW.gun; b.box(0, -.20, .045, .026, .19, .034, d, .004); b.box(0, -.17, .020, .022, .13, .022, d, .003); b.at(0, -.045, -.02, 0, m => m.box(0, -.02, -.03, .026, .042, .10, IW.blk, .006), .25); b.rod([0, -.205, .048], [0, -.19, .048], .008, .008, IW.blk, 7); },
  revolver: b => { b.rod([0, -.08, .05], [0, -.225, .05], .0095, .0085, IW.st, 10); b.rod([0, -.03, .045], [0, -.085, .045], .021, .021, IW.st, 6); b.box(0, -.09, .046, .02, .10, .045, IW.st, .005); b.at(0, .0, .0, 0, m => m.box(0, -.01, -.04, .026, .045, .10, IW.wood, .012), .45); b.box(0, -.22, .063, .003, .014, .006, IW.dk, .001); },
  coach: b => { for (const s of [-1, 1]) b.rod([s * .012, .0, .048], [s * .012, -.52, .048], .0125, .0115, IW.gun, 9); b.box(0, -.30, .03, .034, .18, .026, IW.wood, .01); b.box(0, -.03, .035, .036, .09, .05, IW.st, .006); b.at(0, .03, .01, 0, m => m.box(0, 0, -.02, .034, .30, .06, IW.wood, .014), -.24); },
  nailgun: b => { b.box(0, -.20, .05, .07, .22, .09, S(0xb0702a, P.smooth, .5), .018); b.box(0, -.26, .05, .03, .08, .03, IW.st, .005); b.at(0, 0, 0, 0, m => m.box(0, -.03, -.05, .04, .06, .14, IW.blk, .012), .1); b.box(0, -.16, -.03, .03, .05, .19, IW.dk, .006); b.box(0, .02, -.04, .08, .06, .11, IW.dk, .012); },
  extinguisher: b => { b.rod([0, .06, .06], [0, -.34, .06], .075, .075, IW.red, 16); b.ball(0, -.34, .06, .075, IW.red, 14, 8, .5); b.rod([0, .06, .06], [0, .11, .06], .03, .02, IW.dk, 10); b.pipe([[.03, .10, .06], [.10, -.05, .09], [.06, -.34, .10], [0, -.46, .08]], .012, IW.blk, 7); b.rod([0, -.44, .08], [0, -.56, .08], .014, .032, IW.blk, 10); },
  lance: b => { b.rod([0, .08, .045], [0, -.72, .045], .013, .012, IW.br, 9); b.rod([0, -.10, .045], [0, -.34, .045], .024, .024, S(0x4a3a2a, P.cloth, .9), 10); b.rod([0, -.72, .045], [0, -.78, .045], .02, .008, IW.st, 9); b.pipe([[0, .08, .045], [.02, .16, -.02], [.05, .12, -.16], [.05, -.1, -.24]], .016, IW.blk, 8); b.ball(0, -.04, .075, .022, IW.red, 8, 6); },
  can: b => { b.rod([0, .02, .05], [0, -.17, .05], .032, .032, S(0xb8a04a, P.metal, .3, { m: .6 }), 14); b.rod([0, -.17, .05], [0, -.20, .05], .018, .012, IW.white, 9); b.box(0, -.20, .085, .012, .055, .022, S(0xa03a2a, P.smooth, .35), .004); b.rod([0, -.10, .05], [0, -.145, .05], .034, .034, IW.tape, 14); },
  pin: b => { b.rod([0, -.03, .02], [0, -.03, .34], .032, .032, IW.pale, 12); for (const s of [[-.10, .02], [.34, .45]]) b.rod([0, -.03, s[0]], [0, -.03, s[1]], .014, .014, IW.wood, 8); },
  cosh: b => { b.rod([0, -.03, -.12], [0, -.03, .36], .012, .012, IW.dk, 8); b.pipe([[0, -.03, .34], [0, -.035, .39], [0, -.09, .42]], .014, IW.st, 7); },
  boner: b => { b.box(0, -.045, -.06, .018, .026, .12, IW.blk, .006); blade(b, -.03, .06, .18, .011, IW.st); },
  pipe: b => { b.rod([0, -.03, -.16], [0, -.03, .56], .016, .016, IW.rust, 9); b.rod([0, -.03, .50], [0, -.03, .58], .023, .023, IW.rust, 9); },
  bentpipe: b => b.pipe([[0, -.03, -.16], [0, -.03, .18], [0, -.13, .34], [0, -.30, .40]], .016, IW.rust, 8),
  tableleg: b => { b.loft([[-.14, .016], [-.05, .02], [.02, .018], [.10, .026], [.2, .022], [.30, .03], [.33, .022], [.36, .032], [.5, .032]].map(([z, r]) => ({ p: [0, -.03, z], r: [r, r], u: [1, 0, 0], v: [0, 1, 0], st: IW.wood })), 10, 3); },
  stake: b => b.loft([[-.14, .016], [-.02, .02], [.1, .026], [.2, .02], [.30, .004]].map(([z, r]) => ({ p: [0, -.03, z], r: [r, r], u: [1, 0, 0], v: [0, 1, 0], st: IW.wood })), 7, 3),
  mop: b => { b.rod([0, -.03, -.55], [0, -.03, .82], .012, .012, IW.pale, 8); b.box(0, -.05, .82, .10, .04, .04, IW.st, .006); for (let i = 0; i < 12; i++) b.pipe([[-.05 + i * .009, -.03, .84], [-.07 + i * .013, -.06 - (i % 3) * .02, .94], [-.075 + i * .0135, -.14 - (i % 4) * .015, .99]], .008, S(0x9a9484, P.cloth, .95), 5); },
  pole: b => b.loft([[-.35, .012], [.5, .012], [.62, .009], [.70, .001]].map(([z, r]) => ({ p: [0, -.03, z], r: [r, r], u: [1, 0, 0], v: [0, 1, 0], st: IW.pale })), 7, 3),
  spear: b => { IM.pole(b); b.rod([0, -.03, .52], [0, -.03, .66], .018, .018, IW.tape, 9); blade(b, -.03, .64, .22, .016, IW.st); },
  club: b => { IM.tableleg(b); for (let i = 0; i < 9; i++) { const a = i * 2.4, z = .30 + (i % 5) * .045; b.rod([Math.cos(a) * .02, -.03 + Math.sin(a) * .02, z], [Math.cos(a) * .065, -.03 + Math.sin(a) * .065, z + .01], .0035, .001, IW.st, 5); } },
  crowbar: b => { b.pipe([[0, -.03, -.20], [0, -.03, .40], [0, -.02, .46], [0, -.07, .50], [0, -.12, .47]], .012, S(0x3a4a5a, P.metal, .45, { m: .6 }), 7); b.box(0, -.04, -.24, .03, .008, .07, S(0x3a4a5a, P.metal, .45, { m: .6 }), .002); },
  axe: b => { b.rod([0, -.03, -.24], [0, -.03, .58], .017, .015, IW.pale, 8); b.box(0, -.10, .52, .030, .12, .10, IW.red, .006); b.loft([{ p: [0, -.10, .52], r: [.013, .05], st: IW.red }, { p: [0, -.17, .52], r: [.008, .078], st: IW.red }, { p: [0, -.195, .52], r: [.002, .088], st: IW.st }], 10, 3); b.rod([0, .02, .52], [0, .09, .52], .022, .004, IW.st, 6); },
  cleaver: b => { b.box(0, -.045, -.07, .022, .03, .13, IW.wood, .008); b.box(0, -.115, .15, .005, .11, .22, IW.st, .002); },
  stanchion: b => { b.rod([0, -.03, -.36], [0, -.03, .60], .021, .021, IW.br, 12); b.rod([0, -.03, .60], [0, -.03, .64], .13, .14, IW.br, 20); b.ball(0, -.03, -.39, .035, IW.br, 10, 8); },
  wrench: b => { const d = S(0x6a4030, P.metal, .5, { m: .4 }), e = IW.st; b.box(0, -.045, -.10, .022, .030, .40, d, .007); b.box(0, -.065, .29, .030, .075, .055, e, .008); b.box(0, -.105, .33, .028, .045, .075, e, .006); b.box(0, -.035, .335, .028, .028, .07, e, .006); },
  shovel: b => { b.rod([0, -.03, -.42], [0, -.03, .52], .015, .014, IW.pale, 8); b.box(0, -.045, -.45, .11, .028, .03, IW.pale, .008); b.loft([[.50, .02, .012], [.56, .09, .02], [.70, .105, .022], [.84, .10, .010]].map(([z, w, h]) => ({ p: [0, -.03 - (z - .5) * .1, z], r: [w, h], u: [1, 0, 0], v: [0, 1, 0], k: 3, st: IW.rust })), 14, 3); },
  shock: b => { IM.pipe(b); b.box(0, -.075, .22, .06, .09, .08, S(0x3a4a3a, P.smooth, .5), .008); b.rod([0, -.03, .16], [0, -.03, .30], .02, .02, IW.tape, 9); b.pipe([[.02, .01, .24], [.03, .02, .4], [.01, .0, .56]], .004, IW.red, 5); b.ball(0, -.03, .60, .018, S(0xbfe0ff, P.smooth, .2, { e: 2.5 }), 7, 5); },
  brick: b => b.box(0, -.09, .06, .10, .065, .21, S(0x7d4030, P.brick, .9), .006), bottle: b => b.at(0, -.16, .04, 0, m => m.lathe(0, 0, [[.032, 0], [.034, .01], [.034, .14], [.013, .20], [.013, .26], [.015, .265]], S(0x3a5a2e, P.smooth, .1), 12)),
  firebottle: b => { IM.bottle(b); b.at(0, .10, .04, 0, m => m.loft([{ p: [0, 0, 0], r: [.012, .012], st: IW.white }, { p: [.02, .06, .01], r: [.018, .01], st: IW.white }, { p: [.03, .10, 0], r: [.004, .012], st: S(0x5a4632, P.cloth, .9) }], 8, 3)); b.ball(.03, .21, .04, .025, S(0xffa040, P.smooth, .5, { e: 6 }), 8, 6, 1.6); },
  hotreel: b => { b.at(0, -.13, .08, 0, m => { m.rod([-.016, 0, 0], [.016, 0, 0], .13, .13, S(0x2a2622, P.smooth, .35), 22); for (const s of [-1, 1]) m.rod([s * .019, 0, 0], [s * .017, 0, 0], .14, .14, IW.st, 22); m.ball(0, .13, .03, .04, S(0xffd080, P.smooth, .5, { e: 9 }), 8, 6, 1.5); }); }, lime: b => b.at(0, -.13, .05, 0, m => { m.lathe(0, 0, [[.05, 0], [.052, .02], [.052, .12], [.036, .14]], S(0xd8d6cc, P.smooth, .3), 12); m.cyl(0, .14, 0, .038, .02, IW.st, 12); })
};
IM.sidearm = IM.revolver;
const box_ = (w, h, d, c, lid) => b => { b.box(0, 0, 0, w, h, d, S(c, P.cloth, .75), .005); if (lid) b.box(0, h - .001, 0, w + .003, .012, d + .003, S(lid, P.smooth, .6), .003); }, keys_ = (c, tag) => b => { b.rod([-.05, .008, 0], [.03, .008, 0], .005, .005, S(c, P.metal, .3, { m: 1 }), 6); b.box(-.045, .002, .012, .022, .008, .02, S(c, P.metal, .3, { m: 1 }), .001); b.at(.045, .008, 0, 0, m => { const p = []; for (let i = 0; i <= 10; i++) p.push([Math.cos(i * TAU / 10) * .018, 0, Math.sin(i * TAU / 10) * .018]); m.pipe(p, .004, S(c, P.metal, .3, { m: 1 }), 5); }); b.box(.09, 0, .01, .055, .006, .035, S(tag, P.smooth, .5), .003); };
const PM = {
  rounds: b => { box_(.10, .05, .07, 0x7a6a42, 0x7e2a20)(b); for (let i = 0; i < 4; i++) b.cyl(-.035 + i * .022, .062, .012, .006, .022, IW.br, 7); }, shells: b => { for (let i = 0; i < 4; i++) { b.cyl(-.06 + i * .04, 0, 0, .012, .062, IW.red, 9); b.cyl(-.06 + i * .04, 0, 0, .0135, .018, IW.br, 9); } }, nails: b => { for (let i = 0; i < 3; i++) b.box(-.03 + i * .03, 0, 0, .018, .05, .16, IW.st, .002); b.box(0, .012, 0, .10, .012, .06, S(0xb0702a, P.cloth, .8), .002); },
  bandage: b => { b.rod([-.05, .035, 0], [.05, .035, 0], .035, .035, S(0xdedac8, P.cloth, .95), 14); b.rod([-.051, .035, 0], [.051, .035, 0], .012, .012, S(0x9c9684), 8); }, clean: b => { b.box(0, 0, 0, .13, .025, .09, S(0xe0dccb, P.cloth), .006); b.box(0, .024, 0, .06, .006, .05, S(0x9a7a4c, P.cloth), .002); }, tin: b => { b.box(0, 0, 0, .24, .09, .17, S(0xc4bfae, P.smooth, .45), .012); b.box(0, .088, 0, .026, .006, .10, S(0x8e2a1e, P.smooth), .001); b.box(0, .088, 0, .10, .006, .026, S(0x8e2a1e, P.smooth), .001); },
  tonic: b => { b.lathe(0, 0, [[.034, 0], [.036, .01], [.036, .12], [.014, .15], [.014, .18]], S(0x5a2c14, P.smooth, .15)); b.cyl(0, .18, 0, .017, .018, S(0x1c1a18), 10); b.box(0, .035, .032, .04, .05, .010, S(0xd8cfae), .002); }, aspirin: b => { b.lathe(0, 0, [[.022, 0], [.022, .06], [.018, .068]], S(0xe2ded0, P.smooth, .4), 12); b.cyl(0, .066, 0, .02, .018, S(0x2f4a7a), 12); }, quinine: b => { b.lathe(0, 0, [[.026, 0], [.028, .01], [.028, .07], [.012, .09]], S(0x2f5a8a, P.smooth, .12)); b.cyl(0, .09, 0, .016, .02, S(0xd8d2be), 10); }, serum: b => { b.rod([-.06, .014, 0], [.05, .014, 0], .014, .014, S(0xe8c060, P.smooth, .1, { e: .7 }), 10); b.rod([.05, .014, 0], [.11, .014, 0], .003, .001, IW.st, 5); b.rod([-.11, .014, 0], [-.06, .014, 0], .005, .005, IW.st, 6); b.rod([-.115, .014, 0], [-.108, .014, 0], .018, .018, IW.st, 9); }, salve: b => { b.cyl(0, 0, 0, .042, .03, S(0x9aa06a, P.metal, .4, { m: .5 }), 16); b.cyl(0, .03, 0, .043, .012, S(0xc4bfae, P.metal, .4, { m: .5 }), 16); }, alcohol: b => { b.lathe(0, 0, [[.04, 0], [.042, .01], [.042, .14], [.016, .17], [.016, .20]], S(0x9ab4b8, P.smooth, .08)); b.cyl(0, .20, 0, .018, .016, S(0x8e2a1e), 10); b.box(0, .04, .038, .05, .06, .010, S(0xe4e0d0), .002); },
  planks: b => { for (let i = 0; i < 3; i++) b.at(0, i * .026, i * .02, i * .12 - .1, m => m.box(0, 0, 0, .95, .024, .14, IW.pale, .004)); }, tape: b => { b.loft([0, .5, 1].map(t => ({ p: [0, .045 * t, 0], r: [.05, .05], st: S(0x4a4b4c, P.cloth, .5) })), 14, 3); b.cyl(0, .001, 0, .026, .046, S(0x3b2c1c), 12); }, lighter: b => { b.box(0, 0, 0, .038, .014, .06, S(0x9a6a2a, P.metal, .3, { m: 1 }), .003); b.box(0, 0, -.034, .036, .013, .018, IW.st, .002); }, battery: b => { b.box(0, 0, 0, .07, .10, .07, S(0x4a5a3a, P.smooth, .5), .006); for (const s of [-1, 1]) b.cyl(s * .018, .10, 0, .007, .012, IW.br, 8); }, reel: b => { b.cyl(0, .01, 0, .17, .035, S(0x2a2622, P.smooth, .35), 26); for (const y of [0, .043]) { b.cyl(0, y, 0, .185, .006, IW.st, 26); } b.cyl(0, 0, 0, .03, .055, IW.dk, 12); },
  splicer: box_(.16, .05, .1, 0x3a3a3a, 0x8a8a86), pills: box_(.14, .04, .08, 0x4a6a6a), picks: box_(.12, .02, .07, 0x3a2418), satchel: box_(.3, .12, .2, 0x3a3a40),
  officekey: keys_(0xa98042, 0x8e2a1e), boothkey: keys_(0x8d9192, 0x2a2622), lockerkey: keys_(0x8d9192, 0x3a6a5a), clinickey: keys_(0x8d9192, 0xd8d4c6), fuse: b => { b.rod([-.05, .022, 0], [.05, .022, 0], .018, .018, S(0xd9d2bd, P.smooth, .4), 12); for (const s of [-1, 1]) b.rod([s * .05, .022, 0], [s * .078, .022, 0], .021, .021, IW.br, 12); }, winch: b => { b.pipe([[-.14, .015, 0], [.10, .015, 0], [.10, .015, .12]], .013, IW.dk, 7); b.rod([.10, .015, .12], [.10, .015, .24], .017, .017, IW.wood, 9); },
  valveA: b => { const p = []; for (let i = 0; i <= 16; i++) p.push([Math.cos(i * TAU / 16) * .13, .02, Math.sin(i * TAU / 16) * .13]); b.pipe(p, .014, IW.br, 7); for (let i = 0; i < 4; i++) b.rod([0, .02, 0], [Math.cos(i * TAU / 4) * .13, .02, Math.sin(i * TAU / 4) * .13], .009, .009, IW.br, 6); b.cyl(0, 0, 0, .03, .04, IW.br, 10); }, plug: b => { b.rod([-.3, .02, 0], [.3, .02, 0], .014, .014, IW.rust, 8); b.rod([.3, .02, -.12], [.3, .02, .12], .014, .014, IW.rust, 8); }, boatrope: b => { for (let k = 0; k < 4; k++) { const p = []; for (let i = 0; i <= 18; i++) p.push([Math.cos(i * TAU / 18) * (.15 + k % 2 * .012), .02 + k * .03, Math.sin(i * TAU / 18) * (.15 + k % 2 * .012)]); b.pipe(p, .018, S(0x5a4630, P.cloth, .95), 6); } },
  passA: b => { b.box(0, 0, 0, .062, .006, .095, S(0xc8c2ae, P.smooth, .3), .002); b.box(0, .005, -.032, .060, .003, .026, S(0x2f4a5a, P.smooth, .3), .001); }, keyred: keys_(0x9a9e9e, 0xa02a1e), keyblue: keys_(0x9a9e9e, 0x2a4a8a), breaker: b => { b.box(0, 0, 0, .22, .13, .15, S(0x2c2a28, P.smooth, .4), .01); b.box(0, .13, 0, .05, .05, .03, IW.red, .006); for (const s of [-1, 1]) b.box(s * .08, .04, .08, .03, .05, .03, IW.br, .004); }, code: b => b.box(0, 0, 0, .19, .003, .085, S(0xd8cba0, P.cloth, .8), .001)
};
for (const k in IM) if (!PM[k]) PM[k] = b => b.at(0, .03, 0, 0, m => m.at(0, 0, 0, 0, IM[k], 0, PI / 2));
