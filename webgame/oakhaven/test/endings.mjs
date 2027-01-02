// node test/endings.mjs : when a night is over, and whether it counts as getting out. Puts people in a state by hand and waits.
import { createRequire } from 'module'; const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.setDefaultNavigationTimeout(180000); let bad = 0; p.on('pageerror', e => { bad++; console.log('PAGEERR', e.message.slice(0, 200)); });
await p.addInitScript(() => { window.__shot = 1; }); await p.goto('file://' + (process.env.LS || new URL('../dist/oakhaven.html', import.meta.url).pathname)); await p.waitForFunction(() => window.__game && document.body.classList.contains('ready'), null, { timeout: 60000 });
const R = await p.evaluate(() => {
  const out = [], real = Game.finish;
  /* who: one letter a person. S saved, T turned and gone, W turned and still walking, A alive and able, D down. Capitals are players, small letters partners run by the computer */
  const night = (scn, who, set) => {
    Game.auto = 2; Game.start({ scn, diff: 'normal', seed: 5, party: [...who].map((c, i) => ({ id: [...new Set([...SCN[scn].cast, 'valerie', 'theo', 'marcus', 'elena'])][i], ctl: i ? 'ai' : 'me' })) }); G.foes.length = 0; /* these two are in different places to begin with, and each gets up alone */ if (SCN[scn].apart) Object.assign(G.flags, { met: 1, tr_over: 1, c_in: 1 }); let r = null; Game.finish = (won, why) => { if (!r) r = { won, why }; };
    [...who].forEach((c, i) => { const a = G.party[i], k = c.toUpperCase(); if (c === k && i) a.ctl = 'net'; if (k === 'S') { a.saved = 1; a.st = 'out'; } if (k === 'T' || k === 'W') { a.st = 'gone'; a.fever = 100; } if (k === 'W') { const f = newFoe('walker', a.room, a.x, a.z, { look: 'x_' + a.id, st: 'chase' }); f.pc = a.i; a.fi = f.id; } if (k === 'D') { a.st = 'down'; a.inv = a.inv.map(() => null); } }); if (set) set(); let t = 0; while (!r && t < 20) { Script.over(1 / 30); t += 1 / 30; } Game.finish = real; return r ? `${r.won ? 'won' : 'lost'} ${t.toFixed(1)}` : 'goes on';
  };
  const T = (n, got, want) => out.push([n, got, want, got.startsWith(want)]);
  for (const s of Object.keys(SCN).filter(s => SCN[s].ord)) {
    T(s + ': one out, the other turned and still walking', night(s, 'SW'), 'won'); T(s + ': one out, the other turned', night(s, 'ST'), 'won'); T(s + ': both turned', night(s, 'TT'), 'lost'); T(s + ': turned, and one still walking', night(s, 'TW'), 'lost');
    T(s + ': one out, the other still on their feet', night(s, 'SA'), 'goes on'); T(s + ': both down with nothing left', night(s, 'DD'), 'lost'); T(s + ': one out, one down, nobody to help', night(s, 'SD'), 'won'); T(s + ': alone and out', night(s, 'S'), 'won'); T(s + ': player out, partner somewhere else', night(s, 'Sa', () => { G.party[1].room = SCN[G.scn].start; }), 'won'); T(s + ': player gone, partner on their feet', night(s, 'Ta'), 'lost'); T(s + ': player down, partner on their feet', night(s, 'Da'), 'goes on');
  }
  return out;
});
for (const [n, got, want, ok] of R) { if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', n + ':', got, ok ? '' : `(should be ${want})`); }
console.log(R.length - R.filter(r => !r[3]).length, 'of', R.length, 'right,', bad, 'wrong'); await b.close(); process.exit(bad ? 1 : 0);
