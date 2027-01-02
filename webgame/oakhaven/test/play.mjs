// node test/play.mjs <estate> <gentle|normal|hard|grim> <seeds, comma> <party, comma> [most minutes]
// The computer plays whole nights by the plans in plans.js, without drawing. The first of the party is the player, the rest are partners.
// SLOW=1 stops 14 to 40 seconds after every step, like somebody reading and looking round. PATIENT=1 looks for everything first.
// ASK=road:out,port:up answers those questions in that way; otherwise it goes by the seed.
// RELOAD=1 saves and loads again at every doorway and lists anything that came back different. LS=<file> tests another build.
import { createRequire } from 'module'; import fs from 'fs'; const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const [scn, diff, seeds, party, maxM = 25] = process.argv.slice(2);
const plans = fs.readFileSync(new URL('./plans.js', import.meta.url), 'utf8');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.setDefaultNavigationTimeout(180000);
const errs = {}; p.on('pageerror', e => { const k = e.message.slice(0, 200) + ' @ ' + (e.stack || '').split('\n').slice(1, 3).join(' | ').slice(0, 220); errs[k] = (errs[k] || 0) + 1; });
await p.addInitScript(() => { window.__shot = 1; }); await p.goto('file://' + (process.env.LS || new URL('../dist/oakhaven.html', import.meta.url).pathname)); await p.waitForFunction(() => window.__game && document.body.classList.contains('ready'), null, { timeout: 60000 });
await p.addScriptTag({ content: plans }); await p.evaluate(v => { window.PATIENT = v; }, !!process.env.PATIENT); await p.evaluate(v => { window.SLOW = v; }, !!process.env.SLOW); await p.evaluate(v => { window.RELOAD = v; }, !!process.env.RELOAD); await p.evaluate(v => { window.WARY = v; }, !!process.env.WARY); await p.evaluate(v => { window.ASK = v; }, Object.fromEntries((process.env.ASK || '').split(',').filter(Boolean).map(s => s.split(':'))));
for (const seed of seeds.split(',')) { const t = Date.now(); const r = await p.evaluate(([scn, diff, seed, party, maxM]) => runBot(scn, diff, +seed, party.split(','), +maxM), [scn, diff, seed, party, maxM]); console.log(scn, diff, seed, party, JSON.stringify(r), ((Date.now() - t) / 1000).toFixed(0) + 's'); }
for (const k in errs) console.log('ERR x' + errs[k], k); await b.close();
