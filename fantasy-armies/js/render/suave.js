// Texturas suaves para niebla, humo y polvo: varias manchas redondas con degradado que se funden entre sí
// (bordes difusos, sin aristas) y se apagan antes de llegar al borde de la imagen.
import * as THREE from 'three';

const CACHE = new Map();
export function texSuave(variante = 0, tam = 128, manchas = 6) {
  const k = variante + '_' + tam + '_' + manchas;
  if (CACHE.has(k)) return CACHE.get(k);
  const c = document.createElement('canvas'); c.width = c.height = tam; const x = c.getContext('2d'), m = tam / 2;
  let s = (variante + 1) * 9301 + tam; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < manchas; i++) {
    const a = r() * 6.283, d = r() * m * 0.32, rad = m * (0.38 + r() * 0.3), cx = m + Math.cos(a) * d, cy = m + Math.sin(a) * d, al = 0.35 + r() * 0.3;
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, Math.min(rad, m - 1 - d));
    g.addColorStop(0, `rgba(255,255,255,${al})`); g.addColorStop(0.45, `rgba(255,255,255,${al * 0.6})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, tam, tam);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; CACHE.set(k, t); return t;
}
