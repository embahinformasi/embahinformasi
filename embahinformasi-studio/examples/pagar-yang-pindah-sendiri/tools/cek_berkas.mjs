// Helper for tools/cek.sh: checks that every file the episode needs is really there.
// usage: node tools/cek_berkas.mjs <episode folder>      prints "ok|ng<TAB>message" lines
import fs from 'fs'; import path from 'path';
const root = path.resolve(process.argv[2] || '.');
const say = (ok, msg) => console.log((ok ? 'ok' : 'ng') + '\t' + msg);
const has = (p) => fs.existsSync(path.join(root, p));

// 1. every relative import in the page's own JavaScript points at a file that exists
const skip = new Set(['node_modules', 'stills', 'out', '.git']);
const js = []; (function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { if (skip.has(f.name)) continue; const p = path.join(d, f.name); f.isDirectory() ? walk(p) : /\.m?js$/.test(f.name) && js.push(p); } })(root);
const bad = [];
for (const f of js) for (const m of fs.readFileSync(f, 'utf8').matchAll(/(?:from\s+|import\s*\(\s*|import\s+)['"](\.{1,2}\/[^'"]+)['"]/g)) { const t = path.resolve(path.dirname(f), m[1]); if (!fs.existsSync(t)) bad.push(path.relative(root, f) + ' -> ' + m[1]); }
say(!bad.length, bad.length ? 'import yang tidak ketemu: ' + bad.join('; ') : `semua import antar-berkas lengkap (${js.length} berkas JavaScript)`);

// 2. the files the story reads
const need = ['index.html', 'main.js', 'art.js', 'story.js', 'story2.js', 'pages.js', 'sets.js', 'hud.js', 'events.json', 'timeline.json', 'engine/lib.js', 'engine/paper.js', 'engine/book.js', 'engine/cutmesh.js', 'engine/post.js'];
const miss = need.filter(f => !has(f)); say(!miss.length, miss.length ? 'berkas episode hilang: ' + miss.join(', ') : 'berkas episode lengkap');

// 3. textures and models (Poly Haven, CC0); glTF models are opened to check their .bin and texture files
const tex = ['walnut_diff.jpg', 'walnut_nor.jpg', 'walnut_rough.jpg'].map(f => 'assets/' + f).filter(f => !has(f));
say(!tex.length, tex.length ? 'tekstur kayu hilang: ' + tex.join(', ') : 'tekstur kayu walnut ada');
for (const m of ['desk_lamp_arm_01', 'tea_set_01']) {
  const g = `assets/${m}/${m}.gltf`; if (!has(g)) { say(false, `model ${m} hilang (${g})`); continue; }
  let j; try { j = JSON.parse(fs.readFileSync(path.join(root, g), 'utf8')); } catch { say(false, `${g} bukan glTF yang sah`); continue; }
  const uris = [...(j.buffers || []), ...(j.images || [])].map(x => x.uri).filter(u => u && !u.startsWith('data:'));
  const gone = uris.filter(u => !has(`assets/${m}/${decodeURI(u)}`)); say(!gone.length, gone.length ? `model ${m}: berkas pendukung hilang: ${gone.join(', ')}` : `model ${m} lengkap (${uris.length} berkas pendukung)`);
}

// 4. fonts
if (!has('fonts/fonts.css')) say(false, 'fonts/fonts.css hilang');
else { const css = fs.readFileSync(path.join(root, 'fonts/fonts.css'), 'utf8'); const f = [...new Set([...css.matchAll(/url\(([^)]+)\)/g)].map(m => m[1].replace(/['"]/g, '')).filter(u => !u.startsWith('data:')))]; const gone = f.filter(u => !has('fonts/' + u)); say(!gone.length, gone.length ? 'font hilang: ' + gone.join(', ') : `font lengkap (${f.length} berkas)`); }
