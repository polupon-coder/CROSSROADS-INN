// Copia en la nube de los escenarios creados con el editor (solo en la versión de prueba publicada
// en claude.ai, que ofrece una base de datos). Así los mapas propios pueden incorporarse al juego.
const leer = () => { try { return JSON.parse(localStorage.getItem('fa_mapas') || '{}'); } catch (e) { return {}; } };
const huella = t => { let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return t.length + ':' + h; };
let ocupado = false;
export async function subirMapasPropios() {
  if (ocupado || !window.claude || !window.claude.use) return;
  ocupado = true;
  try {
    const db = await window.claude.use('db'); if (!db) return;
    for (const [id, mapa] of Object.entries(leer())) {
      const clave = String(id).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 80) || 'mapa';
      const json = JSON.stringify(mapa), firma = huella(json);
      const ref = db.doc('mapas/' + clave), prev = await ref.get();
      if (prev.exists && prev.data().firma === firma) continue;
      const trozo = 200000, n = Math.ceil(json.length / trozo);
      for (let k = 0; k < n; k++) await db.doc('partes/' + clave + '_' + k).set({ d: json.slice(k * trozo, (k + 1) * trozo) });
      await ref.set({ nombre: String(mapa.nombre || id).slice(0, 120), firma, partes: n, t: Date.now() });
    }
  } catch (e) { /* sin nube: los mapas siguen en este navegador */ }
  finally { ocupado = false; }
}
