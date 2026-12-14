// Se ejecuta en cada despliegue (build de wrangler.jsonc) y se puede lanzar a mano: node cloudflare/preparar.js
// 1) Listados de imágenes que algunos servidores leen con fs.readdirSync (HÉROES, ESCUELA DE MAGIA).
// 2) Página de MANA lista para servir desde /mana/ (la misma que genera mana/web/construir.js,
//    con el aviso de que hay servidor y las rutas de la API dentro de /mana/).
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const RAIZ = path.join(__dirname, '..');

const listados = {};
for (const juego of ['heroes', 'escuela-de-magia']) {
  const img = path.join(RAIZ, juego, 'public', 'img');
  const l = (listados[juego] = { '/public/img': [] });
  if (!fs.existsSync(img)) continue;
  for (const d of fs.readdirSync(img).sort()) {
    const p = path.join(img, d);
    l['/public/img'].push(d);
    if (fs.statSync(p).isDirectory()) l['/public/img/' + d] = fs.readdirSync(p).sort();
  }
}
fs.mkdirSync(path.join(__dirname, 'generado'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'generado', 'listados.js'), '// Generado por cloudflare/preparar.js\nexport default ' + JSON.stringify(listados) + ';\n');

const MANA = path.join(RAIZ, 'mana');
const SITIO = path.join(MANA, 'sitio');
const APP = path.join(MANA, 'app-instalable');
const pagina = (archivo, en) => {
  let h = fs.readFileSync(path.join(MANA, archivo), 'utf8');
  h = h.replace('<head>', '<head>\n<script>window.MANA_SERVIDOR = true;</script>\n<script src="instalar-app.js" defer></script>');
  h = h.split("fetch('/api/").join("fetch('/mana/api/").split("EventSource('/api/").join("EventSource('/mana/api/");
  h = en ? h.replace("window.MANA_SERVIDOR ? '/' :", "window.MANA_SERVIDOR ? '../' :") : h.replace("window.MANA_SERVIDOR ? '/en' :", "window.MANA_SERVIDOR ? 'en/' :");
  return h;
};
for (const [dir, archivo, en] of [[SITIO, 'jugar.html', false], [path.join(SITIO, 'en'), 'jugar-en.html', true]]) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), pagina(archivo, en));
  for (const f of fs.readdirSync(APP)) fs.copyFileSync(path.join(APP, f), path.join(dir, f));
}
console.log('preparado:', Object.keys(listados).map((j) => `${j} ${Object.keys(listados[j]).length - 1} carpetas`).join(', '), '· mana/sitio');
