// Joins src/*.js into one offline HTML file: dist/brinefall.html
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url)), src = path.join(root, 'src');
const js = fs.readdirSync(src).filter(f => f.endsWith('.js')).sort().map(f => `/* ===== ${f} ===== */\n` + fs.readFileSync(path.join(src, f), 'utf8')).join('\n');
if (js.includes('</script')) throw new Error('script end tag inside source');
const html = fs.readFileSync(path.join(src, 'page.html'), 'utf8').replace('/*CSS*/', () => fs.readFileSync(path.join(src, 'style.css'), 'utf8')).replace('/*JS*/', () => js);
fs.mkdirSync(path.join(root, 'dist'), { recursive: true }); fs.writeFileSync(path.join(root, 'dist', 'brinefall.html'), html); console.log('dist/brinefall.html', (html.length / 1024).toFixed(0) + ' KB');
