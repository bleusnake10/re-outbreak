// node test/shut.mjs : nobody is left to drown behind the flood door with nothing to be done about it. Alone or not, quick or slow, on every setting
import { createRequire } from 'module'; const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 320, height: 180 } }); p.setDefaultNavigationTimeout(180000); p.on('pageerror', e => console.log('ERR', e.message, (e.stack || '').split('\n')[1]));
await p.addInitScript(() => { window.__shot = 1; }); await p.goto('file://' + (process.env.LS || new URL('../dist/longshift.html', import.meta.url).pathname)); await p.waitForFunction(() => window.__game && document.body.classList.contains('ready'), null, { timeout: 60000 });
const R = await p.evaluate(() => {
  const g = __game, { Game } = g, out = []; Game.hold = 1; Game.auto = 2;
  const run = (diff, party, o) => {
    Game.start({ scn: 'dam', diff, seed: 7, party: party.map((id, i) => ({ id, ctl: i ? 'ai' : 'me' })) }); const G = g.G, me = G.me, at = (a, r, x, z) => { a.room = r; a.x = x; a.z = z; a.y = 0; a.path = null; }; G.foes.length = 0; Object.assign(G.flags, { power3: 1, motherdead: 1, brk: 1 }); const S = Stage.get('d_drain'); S.bar = 0;
    const T = o.who ? G.party[o.who] : me; G.party.forEach(a => { if (a !== T) at(a, o.far || 'd_ctrl', 0, 0); }); at(T, 'd_drain', -.6, -3.9); Bench.lay('beam').sol.forEach((h, i) => Bench.own('beam')[i] = h); G.v.bk = Bench.lay('beam').sol.slice(); if (o.stay) for (const a of G.party) if (a.ctl === 'ai') a.order = 'wait'; G.v.gate = 0; burst_(T); G.foes.length = 0; const seen = [], hp0 = T.hp; let t = 0, pressed = 0, out = 0;
    const said = s => { if (s && seen[seen.length - 1] !== s) seen.push(s); };
    Game.intent = () => { const I = { mx: 0, mz: 0 }; if (me !== T) return I; const q = promptFor(me); said(q && q.label); if (q && q.fn && me.st === 'free' && G.t - pressed > 1 && (o.wait ? G.v.fl2 > o.wait : 1)) { pressed = G.t; q.fn(me); } if (gateUp()) { const dx = 0 - me.x, dz = -1.4 - me.z, h = Math.hypot(dx, dz) || 1; if (Math.abs(me.x) > .5 && me.z < BULK) I.mx = -Math.sign(me.x); else { I.mx = dx / h; I.mz = dz / h; } I.run = 1; } return I; };
    while (t < 150 && G.mode === 'play' && !out) { g.step(1); t = G.t; G.foes.length = 0; if (T.z > BULK + .55 || T.room !== 'd_drain') out = t; if (T.st === 'down') break; }
    return { ok: !!out && T.st !== 'down', t: +t.toFixed(1), hp: `${Math.round(hp0)} to ${Math.round(T.hp)}`, seen: seen.join(' > '), beam: level_() ? 'level' : Post.who('beam') ? Post.who('beam').id : '', st: T.st };
  };
  const int0 = Game.intent, T = (n, v, ok) => out.push([ok ? 'ok  ' : 'FAIL', n, JSON.stringify(v)].join(' '));
  for (const d of ['gentle', 'normal', 'hard', 'grim']) {
    let v = run(d, ['walt'], {}); T(`${d}, alone, at once`, v, v.ok && v.hp.split(' to ')[0] === v.hp.split(' to ')[1] && /Try the door > Lift/.test(v.seen));
    v = run(d, ['walt'], { wait: 1.05 }); T(`${d}, alone, only when it is over their mouth`, v, v.ok);
    v = run(d, ['june', 'tom'], { far: 'd_turb' }); T(`${d}, a partner two rooms off hangs the weight back`, v, v.ok);
    v = run(d, ['june', 'tom'], { far: 'd_gate', stay: 1 }); T(`${d}, a partner told to wait at the gate: out by themselves, and it hurts`, v, v.ok);
    v = run(d, ['june', 'tom'], { who: 1, far: 'd_ctrl' }); T(`${d}, the partner is the one shut in, and nobody comes`, v, v.ok);
  }
  /* somebody is down in there: a weight goes back on, the door goes up, and somebody goes in after them */
  const down = (diff, party, far, z) => {
    Game.start({ scn: 'dam', diff, seed: 11, party: party.map((id, i) => ({ id, ctl: i ? 'ai' : 'me' })) }); const G = g.G, me = G.me; G.foes.length = 0; Object.assign(G.flags, { power3: 1, motherdead: 1, brk: 1 }); Stage.get('d_drain').bar = 0; G.party.forEach((a, i) => { a.room = i ? far : 'd_drain'; a.x = i ? 0 : -.6; a.z = i ? 0 : z; a.path = null; a.order = 'follow'; if (i) a.inv = [null, null, null, null, null, null]; }); Bench.lay('beam').sol.forEach((h, i) => Bench.own('beam')[i] = h); G.v.bk = Bench.lay('beam').sol.slice(); G.v.gate = 0; burst_(me); G.foes.length = 0; me.hp = 0; Act.set(me, 'down'); let up = 0, t = 0, how = '';
    Game.intent = () => { const I = { mx: 0, mz: 0 }; if (me.st !== 'free') return I; if (!gateUp()) { const q = promptFor(me); if (q && /^Lift/.test(q.label)) q.fn(me); return I; } const dx = (me.z < BULK && Math.abs(me.x) > .5 ? 0 : -.1) - me.x, dz = (me.z < BULK && Math.abs(me.x) > .5 ? me.z : -1.2) - me.z, h = Math.hypot(dx, dz) || 1; I.mx = dx / h; I.mz = dz / h; I.run = 1; return I; };
    while (t < 120 && G.mode === 'play') { g.step(1); t = G.t; G.foes.length = 0; if (!up && me.st === 'free') up = t; const h = Post.who('beam'), s = h ? h.id + ' at the beam' : level_() ? 'level' : ''; if (s && !how.includes(s)) how += (how ? ', ' : '') + s; if (up && G.party.every(a => !inPit(a) && a.z > BULK + .55)) break; }
    return { ok: !!up && t < 119 && G.party.every(a => !inPit(a) && able(a)), upAt: +up.toFixed(1), allOut: +t.toFixed(1), how, hp: G.party.map(a => a.id + ' ' + Math.round(a.hp)).join(', ') };
  };
  for (const d of ['gentle', 'normal', 'grim']) { let v = down(d, ['june', 'tom'], 'd_turb', -5.6); T(`${d}, down behind the door, one partner two rooms off`, v, v.ok); v = down(d, ['june', 'tom', 'ada'], 'd_ctrl', -5.6); T(`${d}, down behind the door, two partners upstairs`, v, v.ok); }
  /* a walker behind the door is no business of anybody in front of it, and the other way about */
  { Game.start({ scn: 'dam', diff: 'normal', seed: 3, party: [{ id: 'dov', ctl: 'me' }, { id: 'cal', ctl: 'ai' }] }); const G = g.G, me = G.me, c = G.party[1]; G.foes.length = 0; Object.assign(G.flags, { power3: 1, motherdead: 1, brk: 1, burst: 1, in_keyred: 1 }); for (const [a, x] of [[me, -.2], [c, .5]]) { a.room = 'd_drain'; a.x = x; a.z = -2.5; a.yaw = Math.PI; a.path = null; } G.items = G.items.filter(i => i.k !== 'keyred'); G.v.gate = 0; c.order = 'wait'; g.step(2); const f = newFoe('walker', 'd_drain', -.2, -3.6, { st: 'chase', hunt: 1 }), h0 = f.hp, p0 = [me.hp, c.hp]; let mv = 0; Game.intent = () => ({ mx: 0, mz: 0 }); g.step(60); for (let i = 0; i < 12; i++) { me.st = 'free'; me.cool = 0; me.yaw = Math.PI; Act.strike(me); g.step(50); } for (let i = 0; i < 3; i++) { me.spT = 0; me.st = 'free'; me.yaw = Math.PI; Act.special(me); g.step(60); }
    T('a walker behind the door: blows do not reach it, and it reaches nobody', { foe: [Math.round(h0), Math.round(f.hp), f.st], people: [p0, [me.hp, c.hp]], x: +f.z.toFixed(1), aim: !!aimAt(me) }, f.hp === h0 && me.hp === p0[0] && c.hp === p0[1] && !aimAt(me) && f.z < BULK);
    c.order = 'follow'; me.room = 'd_turb'; me.x = 0; me.z = 3.5; g.step(60 * 14); T('and the partner does not stay behind to stare at it', { partner: c.room, order: c.order }, c.room === 'd_turb' || c.order === 'scout'); }
  Game.intent = int0; return out;
});
console.log(R.join('\n')); console.log(R.some(l => l.startsWith('FAIL')) ? 'SOMETHING FAILED' : 'ALL PASSED'); await b.close(); process.exitCode = R.some(l => l.startsWith('FAIL')) ? 1 : 0;
