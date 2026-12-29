// Carga de las piezas del escenario y de los modelos de los enemigos, y arranque del juego
const CARGA = {};
const cargaJs = u => CARGA[u] || (CARGA[u] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = () => { s.remove(); CARGA[u] = null; no(new Error(u)); }; document.head.append(s); }));
function loadPieces() {
  if (CARGA.todo) return CARGA.todo; const L = ['coloso-datos', 'taller', 'muros', 'muebles', 'roca', 'casas', 'pasos', 'armas', 'interior', 'salas', 'enseres', 'lote', 'obras', 'fortaleza', 'ajuar', 'atrezo', 'huesos', 'tormento', 'minas', 'cripta', 'barrio'];
  return CARGA.todo = L.reduce((p, n) => p.then(() => cargaJs(`js/piezas/${n}.js`)), Promise.resolve()).then(() => { ['rock', 'brick', 'tile', 'roof', 'wood', 'plain'].map(pmat); window.PIEZAS_OK = true; }).catch(e => { CARGA.todo = null; throw e; });
}
// Pone a un enemigo de guardia en el escenario
function uniforme(id, kind) { const o = chars[id], n = figure(kind); scene.remove(o); scene.add(chars[id] = n); }
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
