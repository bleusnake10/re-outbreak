// Joins src/*.js into one offline HTML file: dist/longshift.html
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url)), src = path.join(root, 'src');
const js = fs.readdirSync(src).filter(f => f.endsWith('.js')).sort().map(f => `/* ===== ${f} ===== */\n` + fs.readFileSync(path.join(src, f), 'utf8')).join('\n');
if (js.includes('</script')) throw new Error('script end tag inside source');
const font = (n, w, f) => `@font-face{font-family:"${n}";font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${fs.readFileSync(path.join(root, 'fonts', f)).toString('base64')}) format("woff2")}`;
const fonts = [font('Special Elite', 400, 'special-elite-latin-400-normal.woff2'), font('Barlow Condensed', 500, 'barlow-condensed-latin-500-normal.woff2'), font('Barlow Condensed', 600, 'barlow-condensed-latin-600-normal.woff2')].join('\n');
/* people: shapes, skins and clothes from assets/, as text the page unpacks when it needs them (asset() in 28-human.js). Thirteen bits go into two characters: a twelfth less than base64 */
const C91 = []; for (let c = 33; c < 127; c++) if (c !== 60 && c !== 38 && c !== 92) C91.push(c);
const text = u => { const o = Buffer.alloc(Math.ceil(u.length * 8 / 13) * 2); let b = 0, k = 0, n = 0; const put = v => { o[n++] = C91[v % 91]; o[n++] = C91[v / 91 | 0]; }; for (const v of u) { b |= v << k; k += 8; if (k >= 13) { put(b & 8191); b >>>= 13; k -= 13; } } if (k) put(b & 8191); return o.toString('latin1', 0, n); };
const dir = path.join(root, 'assets'), assets = fs.readdirSync(dir).filter(f => /\.(webp|mesh)$/.test(f)).sort().map(f => { const u = fs.readFileSync(path.join(dir, f)); return `<script type="text/plain" id="A_${f.replace(/\.\w+$/, '')}" data-n="${u.length}">${text(u)}</script>`; }).join('\n');
/* two pictures of the page itself (the title; the prints the rooms' surfaces are made from), as data addresses */
const page = f => 'data:image/webp;base64,' + fs.readFileSync(path.join(dir, 'page', f)).toString('base64');
const css = fs.readFileSync(path.join(src, 'style.css'), 'utf8').replace(/url\(page:([\w.]+)\)/g, (_, f) => `url(${page(f)})`);
const html = fs.readFileSync(path.join(src, 'page.html'), 'utf8').replace('/*FONTS*/', () => fonts).replace('/*CSS*/', () => css).replace('<!--NEGATIVES-->', () => `<script type="text/plain" id="material-negatives">${page('negatives.webp')}</script>`).replace('<!--ASSETS-->', () => assets).replace('/*JS*/', () => js);
const out = process.argv[2] || path.join(root, 'dist', 'longshift.html'); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, html); const size = Buffer.byteLength(html); console.log(path.relative(root, out), (size / 1024).toFixed(0) + ' KB'); if (size > 60e6) throw new Error('over 60 MB: too heavy for one file');
