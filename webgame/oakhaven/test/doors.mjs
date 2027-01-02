// node test/doors.mjs [night] : through every door, both ways, from several places, walking and running. Nobody may jump (except in the dark, from one side of it to the other),
// nobody may go through a leaf, a frame or anything solid, and everybody must be standing free on the other side
import { createRequire } from 'module'; const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: 320, height: 180 } }); p.setDefaultNavigationTimeout(180000); p.on('pageerror', e => console.log('ERR', e.message, (e.stack || '').split('\n')[1]));
await p.addInitScript(() => { window.__shot = 1; }); await p.goto('file://' + (process.env.LS || new URL('../dist/oakhaven.html', import.meta.url).pathname)); await p.waitForFunction(() => window.__game && document.body.classList.contains('ready'), null, { timeout: 60000 });
const out = await p.evaluate(only => {
  const g = __game, { Game, Stage, ROOMS, DOORS, SCN, LINKS, Pass, Act, In } = g, bad = [], times = []; Game.hold = 1; Game.auto = 2; let n = 0;
  for (const scn of Object.keys(SCN).filter(s => SCN[s].ord && (!only || s === only))) {
    Game.start({ scn, diff: 'gentle', seed: 3, party: [{ id: SCN[scn].cast[0], ctl: 'me' }] }); const G = g.G; G.foes.length = 0; G.npcs.length = 0; for (const L of LINKS) { if (L.lock) G.flags['open_' + L.lock] = 1; if (L.hid && inScn(L.a, scn) && inScn(L.b, scn)) G.flags[L.hid] = 1; }
    for (const L of LINKS) if (inScn(L.a, scn) && inScn(L.b, scn)) for (const e of ['a', 'b']) for (const run of [0, 1]) for (const [ox, oz, turn] of [[0, 0, 0], [.55, .1, 0], [-.6, .25, 1.2], [.1, .75, 2.6]]) {
      const a = G.me, d = DOORS[L[e]].find(d => d.L === L), S0 = Stage.get(L[e]); if (g.ROOMS[d.to].dead === undefined) Stage.get(d.to);
      let x = d.ix + d.n[0] * oz - d.n[1] * ox, z = d.iz + d.n[1] * oz + d.n[0] * ox; if (Stage.blocked(S0, x, z, .26)) { const q = { x, z }; Stage.resolve(S0, q, .26, []); x = q.x; z = q.z; if (Stage.blocked(S0, x, z, .24)) continue; }
      Object.assign(a, { room: L[e], x, z, y: Stage.ht(S0, x, z), yaw: Math.atan2(-d.n[0], -d.n[1]) + turn, st: 'free', t: 0, tr: null, hp: a.mhp, fever: 5, path: null }); G.view = a.room; G.foes.length = 0; const name = `${L.id} from ${L[e]}${run ? ' running' : ''} (${ox}, ${oz})`; Pass.begin(a, d); n++;
      let px = a.x, pz = a.z, py = a.y, room = a.room, t = 0, said = {}; const say = (k, s) => { if (!said[k]) { said[k] = 1; bad.push(name + ': ' + s); } }; const I = { mx: 0, mz: 0, run, aim: 0, tg: null, fwd: 0 };
      while (a.tr && t < 8) {
        g.stepPerson(a, I, 1 / 60); t += 1 / 60; const S_ = Stage.get(a.room), dd = a.tr && DOORS[a.room].find(q => q.L === L);
        if (a.room !== room) { if (a.tr && g.Pass.dark(a) < .97) say('light', `changed rooms in the light (${g.Pass.dark(a).toFixed(2)})`); room = a.room; } else { const m = Math.hypot(a.x - px, a.z - pz); if (m > .062) say('jump', `moved ${m.toFixed(2)} m in one step, ${t.toFixed(2)} s in`); if (Math.abs(a.y - py) > .075) say('jumpy', `rose or fell ${(a.y - py).toFixed(2)} m in one step, ${t.toFixed(2)} s in`); } px = a.x; pz = a.z; py = a.y;
        if (dd) { const s = Pass.s(a, dd), q = Pass.q(a, dd); if (s < .1 && dd.k !== 'up' && dd.k !== 'hatch' && Math.abs(q) > dd.w / 2 - .2) say('frame', `in the frame: ${q.toFixed(2)} from the middle of ${dd.w}`); if (a.tr && !a.tr.sw && a.tr.p && !Pass.room(dd, s, q, a.tr.o / Pass.secs(L), .22)) say('leaf', `through the leaf at ${s.toFixed(2)}, ${a.tr.o.toFixed(2)} s after it began to open`); if (a.tr && !a.tr.p && s < .3) say('early', `in the doorway before it was open (${s.toFixed(2)})`); if (s > .3 && dd.k !== 'hatch' && Stage.blocked(S_, a.x, a.z, .19)) say('solid', `in something solid at ${a.x.toFixed(2)}, ${a.z.toFixed(2)}`); }
      }
      if (a.tr) say('stuck', `still in it after ${t.toFixed(1)} s: ${a.room} s=${Pass.s(a, DOORS[a.room].find(q => q.L === L)).toFixed(2)}`); else if (a.room !== d.to) say('back', `did not get there (${a.room})`); else { const S_ = Stage.get(a.room); if (Stage.blocked(S_, a.x, a.z, .24)) say('end', `ends up in something solid at ${a.x.toFixed(2)}, ${a.z.toFixed(2)}`); times.push([t, name]); }
    }
  } times.sort((a, b) => a[0] - b[0]); return { n, bad, q: times.length ? [times[0], times[times.length >> 1], times[times.length - 1]] : [] };
}, process.argv[2] || '');
console.log(`${out.n} ways through, ${out.bad.length} faults`); for (const s of out.bad.slice(0, 60)) console.log('  ' + s); if (out.q.length) console.log('quickest, middle, slowest:', out.q.map(q => `${q[0].toFixed(2)} s ${q[1]}`).join(' | '));
await b.close(); process.exit(out.bad.length ? 1 : 0);
