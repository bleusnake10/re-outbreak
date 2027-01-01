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

  climber: { n: 'Climbing axe', type: 'melee', dmg: 30, reach: 1.38, dur: 0, rate: .56, blade: 1, d: 'Valerie’s. It has been up four mountains and into one bear.' },
  baton: { n: 'Baton', type: 'melee', dmg: 27, reach: 1.45, dur: 0, rate: .50, d: 'Oakhaven Police Department. Signed for this afternoon.' },
  knife9: { n: 'Field knife', type: 'melee', dmg: 29, reach: 1.25, dur: 0, rate: .42, blade: 1, d: 'Mateo’s. The leather has taken the shape of his hand.' },
  pin: { n: 'Rolling pin', type: 'melee', dmg: 26, reach: 1.35, dur: 0, rate: .56, d: 'Maple. Dov has had it twenty years.' },
  cosh: { n: 'Tyre iron', type: 'melee', dmg: 30, reach: 1.4, dur: 0, rate: .6, d: 'Lives under Cal’s seat.' },
  boning: { n: 'Boning knife', type: 'melee', dmg: 27, reach: 1.25, dur: 0, rate: .4, blade: 1, d: 'Six thin inches. Tomasz keeps an edge on it.' },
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
  satchel: { n: 'Courier bag', type: 'personal', d: 'June’s. She throws things out of it, and into it, from the other end of a room.' },
  sidearm: { n: 'Watchman’s revolver', type: 'personal', d: 'Walter’s. Thirty-one years, never fired.' },

  officekey: { n: 'Manager’s keys', type: 'key', d: 'Office, cellar, and a dozen that fit nothing.' }, boothkey: { n: 'Booth key', type: 'key', d: 'Projection booth. On a bit of film for a fob.' }, fuse: { n: 'Ceramic fuse', type: 'key', d: 'Sixty amp. The cinema board is short of one.' }, winch: { n: 'Winch handle', type: 'key', d: 'Fits the stage curtain, or anything else with a square drive.' },
  evreel: { n: 'Sealed reel', type: 'key', d: 'Health Board, TENTER HILL, 3 NOVEMBER. Not for exhibition. Somebody ought to see it.' },
  evbook: { n: 'Ward register', type: 'key', d: 'Everyone who was ever brought in, dated and signed for. The first of them came on the fourth of November.' },
  candle: { n: 'Garrow’s candle', type: 'lure', d: 'As thick as a wrist, and never quite cold. He made it himself. He cannot leave one burning on its own.' },
  valveA: { n: 'Brass valve wheel', type: 'key', d: 'Off the boiler main. Stamped 2.' }, lockerkey: { n: 'Locker key 114', type: 'key', d: 'On a rubber wrist band.' }, clinickey: { n: 'Clinic key', type: 'key', d: 'Gallery dispensary.' }, plug: { n: 'Drain key', type: 'key', d: 'A long T-bar. Shuts the pool drain.' }, boatrope: { n: 'Mooring rope', type: 'key', d: 'Twenty metres, tarred.' },
  passA: { n: 'Duty pass', type: 'key', d: 'Water Board. Photograph scratched out.' }, keyred: { n: 'Red sluice key', type: 'key', d: 'One of a pair. They have to turn together.' }, keyblue: { n: 'Blue sluice key', type: 'key', d: 'One of a pair. They have to turn together.' }, breaker: { n: 'Turbine breaker', type: 'key', d: 'The size of a loaf. Heavy.' }, code: { n: 'Punched card', type: 'key', d: 'For the control desk. Someone has pencilled 06:00 on the back.' }
};
/* a + b, either way round, with what is used up; tape means a roll or Ines's kit */
const MIX = [
  { a: 'mop', b: 'boning', out: 'spear', tape: 1, keepB: 0 }, { a: 'pole', b: 'boning', out: 'spear', tape: 1 }, { a: 'mop', b: 'cleaver', out: 'spear', tape: 1 }, { a: 'pole', b: 'cleaver', out: 'spear', tape: 1 },
  { a: 'tableleg', b: 'nails', out: 'club', use: 10 }, { a: 'bottle', b: 'alcohol', out: 'firebottle' }, { a: 'reel', b: 'lighter', out: 'hotreel', keep: 'lighter' }, { a: 'pipe', b: 'battery', out: 'shock', tape: 1 }, { a: 'bandage', b: 'alcohol', out: 'clean' }, { a: 'tonic', b: 'aspirin', out: 'quinine' }
];
const mixOf = (x, y) => MIX.find(m => (m.a === x && m.b === y) || (m.a === y && m.b === x));

