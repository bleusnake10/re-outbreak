// Joins src/*.js into one offline HTML file: dist/longshift.html
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url)), src = path.join(root, 'src');
const js = fs.readdirSync(src).filter(f => f.endsWith('.js')).sort().map(f => `/* ===== ${f} ===== */\n` + fs.readFileSync(path.join(src, f), 'utf8')).join('\n');
if (js.includes('</script')) throw new Error('script end tag inside source');
const font = (n, w, f) => `@font-face{font-family:"${n}";font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${fs.readFileSync(path.join(root, 'fonts', f)).toString('base64')}) format("woff2")}`;
const fonts = [font('Special Elite', 400, 'special-elite-latin-400-normal.woff2'), font('Barlow Condensed', 500, 'barlow-condensed-latin-500-normal.woff2'), font('Barlow Condensed', 600, 'barlow-condensed-latin-600-normal.woff2')].join('\n');
const html = fs.readFileSync(path.join(src, 'page.html'), 'utf8').replace('/*FONTS*/', () => fonts).replace('/*CSS*/', () => fs.readFileSync(path.join(src, 'style.css'), 'utf8')).replace('/*JS*/', () => js);
fs.mkdirSync(path.join(root, 'dist'), { recursive: true }); fs.writeFileSync(path.join(root, 'dist', 'longshift.html'), html); console.log('dist/longshift.html', (html.length / 1024).toFixed(0) + ' KB');
