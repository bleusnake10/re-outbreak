/* ---------- what can be picked up in Oakhaven ----------
   Herbs heal, powders make ammunition, cards save. n in MIX: how many come out of it */
Object.assign(ITEMS, {
  sorrel: { n: 'Sorrel', type: 'heal', hp: 32, blood: 1, d: 'Mountain sorrel. Sour. Closes a small wound while you watch, which it did not use to do.' },
  sorrel2: { n: 'Sorrel, two sprigs', type: 'heal', hp: 66, blood: 1, d: 'Chewed together and packed in. Better than twice one.' },
  sorrel3: { n: 'Sorrel, three sprigs', type: 'heal', hp: 130, blood: 1, d: 'Everything you have lost tonight, back again, and a green tongue.' },
  bloodroot: { n: 'Bloodroot', type: 'mat', d: 'Red to the heart. No use by itself. It makes other plants work harder.' },
  monkshood: { n: 'Monkshood', type: 'heal', hp: 5, tox: 1, d: 'Poison, anywhere else. In this valley, since about March, it is the other way about.' },
  poultice: { n: 'Red poultice', type: 'heal', hp: 130, blood: 1, d: 'Sorrel and bloodroot. Burns like a stove, and then nothing hurts.' },
  draught: { n: 'Blue draught', type: 'heal', hp: 45, blood: 1, tox: 1, d: 'Sorrel and monkshood. Draws poison out, and closes what it came in by.' },
  cordial: { n: 'Full cordial', type: 'heal', hp: 140, blood: 1, tox: 1, d: 'All three. Dr Veit sold this by the glass, and was right about it, once, by accident.' },
  powder: { n: 'Grey powder', type: 'mat', d: 'Propellant. Two measures load ten pistol rounds.' },
  powderr: { n: 'Red powder', type: 'mat', d: 'Hotter than the grey. With grey it loads shells. With more red, something heavier.' },
  card: { n: 'Time card', type: 'tool', stack: 1, d: 'Blank. Stamp it at any time clock, and that is where you were.' },
  pouch: { n: 'Side pouches', type: 'tool', d: 'Two more pockets for everybody.' },
  longmag: { n: 'Long magazine', type: 'mat', d: 'Eighteen rounds. It fell out of somebody a good deal bigger than you. Fits the pistol.' },
  pistol2: { n: 'Pistol, long magazine', type: 'gun', mag: 18, ammo: 'rounds', dmg: 31, rate: .36, range: 13, d: 'Eighteen rounds, and it sits better in the hand for the weight.' },
  magnum: { n: 'Long revolver', type: 'gun', mag: 6, ammo: 'heavy', dmg: 190, rate: 1.05, range: 13, heavy: 1, d: 'For large animals. There are some.' },
  heavy: { n: 'Heavy rounds', type: 'ammo', stack: 1, d: 'Each as long as a finger. Fits the long revolver.' }
});
MIX.unshift({ a: 'sorrel', b: 'sorrel', out: 'sorrel2' }, { a: 'sorrel2', b: 'sorrel', out: 'sorrel3' }, { a: 'sorrel', b: 'bloodroot', out: 'poultice' }, { a: 'sorrel2', b: 'bloodroot', out: 'poultice' }, { a: 'sorrel', b: 'monkshood', out: 'draught' }, { a: 'poultice', b: 'monkshood', out: 'cordial' }, { a: 'draught', b: 'bloodroot', out: 'cordial' },
  { a: 'powder', b: 'powder', out: 'rounds', n: 10 }, { a: 'powder', b: 'powderr', out: 'shells', n: 4 }, { a: 'powderr', b: 'powderr', out: 'heavy', n: 3 }, { a: 'pistol', b: 'longmag', out: 'pistol2', load: 1 });
Object.assign(ITEMS.splicer, { d: 'Tape that never runs out: lash or mend anything, once a minute.' });
Object.assign(ITEMS.pills, { n: 'Medic’s roll', d: 'Theo’s. Makes up a dressing every two minutes, out of what is left in the corners.' });
Object.assign(ITEMS.picks, { n: 'Lock picks', d: 'Kira’s. Nobody has asked what a journalist wants with them.' });
Object.assign(ITEMS.satchel, { n: 'Messenger bag', d: 'Elena’s. Full of posters with her brother on them. She throws things out of it, and into it, from the other end of a room.' });
Object.assign(ITEMS.revolver, { n: 'Old revolver' });
Object.assign(ITEMS.salve, { n: 'Charcoal tablets', d: 'For poison. They work if you are quick.' });
Object.assign(ITEMS.nails, { d: 'Fits the nail gun. Also useful in a table leg.' });
