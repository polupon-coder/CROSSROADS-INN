// Zonas de despliegue según el número de ejércitos.
// Con dos ejércitos se usan las del mapa; con más, se reparten en corona alrededor del centro
// (la primera, la tuya, donde estaba la zona del jugador) sobre suelo firme y conectado.
import { CELDA } from './mapa.js';

export function zonasParaEjercitos(mapa, n) {
  const orig = mapa.zonas.despliegue;
  if (n <= 2) return orig.slice(0, 2);
  const W = mapa.ancho, H = mapa.alto, cx = W / 2, cz = H / 2;
  const z0 = orig[0], a0 = Math.atan2(z0.x + z0.w / 2 - cx, z0.z + z0.h / 2 - cz);
  const lado = mapa.zonas.ladoEj || ladoEjercito(z0);
  const ref = mapa.puntoLibre(z0.x + z0.w / 2, z0.z + z0.h / 2), reg = mapa.regionDe(ref.x, ref.z);
  // proporción de la zona en suelo firme, alcanzable y de una pieza (sin grietas, agua ni puentes que la partan)
  const firme = (x, z, s) => {
    const i0 = Math.ceil(x / CELDA), j0 = Math.ceil(z / CELDA), n = Math.floor(s / CELDA), tot = n * n;
    const ok = (i, j) => mapa.transitableCelda(i, j) && !mapa.esPuente[j * mapa.gw + i] && mapa.regionDe((i + 0.5) * CELDA, (j + 0.5) * CELDA) === reg;
    const vis = new Uint8Array(tot); let mejor = 0;
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) { // la mayor mancha continua dentro del rectángulo
      if (vis[b * n + a] || !ok(i0 + a, j0 + b)) continue;
      let c = 0; const cola = [[a, b]]; vis[b * n + a] = 1;
      while (cola.length) { const [u, v] = cola.pop(); c++; for (const [du, dv] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const uu = u + du, vv = v + dv; if (uu < 0 || vv < 0 || uu >= n || vv >= n || vis[vv * n + uu] || !ok(i0 + uu, j0 + vv)) continue; vis[vv * n + uu] = 1; cola.push([uu, vv]); } }
      mejor = Math.max(mejor, c);
    }
    return tot ? mejor / tot : 0;
  };
  const elegir = (k, otras) => {
    let mejor = null, mv = -Infinity;
    // la zona no se reduce: si no cabe, primero se acerca al centro y solo al final se estrecha el hueco entre ejércitos
    for (const [s, gap] of [[lado, HUECO], [lado, HUECO * 0.66], [lado, HUECO * 0.33], [lado * 0.85, 6]]) { if (mejor) break; for (const enc of [1, 0.92, 0.84, 0.76, 0.68, 0.6, 0.52]) for (const da of [0, 0.08, -0.08, 0.16, -0.16, 0.24, -0.24, 0.34, -0.34]) {
      const rx = (W / 2 - s / 2 - 5) * enc, rz = (H / 2 - s / 2 - 5) * enc;
      const a = anguloArco(rx, rz, a0, k / n + da / (Math.PI * 2)); // repartidas a la misma distancia por el contorno, no por ángulo
      for (const [ox, oz] of DESPLAZ) { // también algo corrida, para salir de una grieta, un río o un puente
        const x = Math.min(Math.max(cx + Math.sin(a) * rx - s / 2 + ox * s, 3), W - s - 3), z = Math.min(Math.max(cz + Math.cos(a) * rz - s / 2 + oz * s, 3), H - s - 3);
        const choca = otras.some(q => Math.hypot(Math.max(0, Math.max(x, q.x) - Math.min(x + s, q.x + q.w)), Math.max(0, Math.max(z, q.z) - Math.min(z + s, q.z + q.h))) < gap);
        if (choca) continue;
        const fi = firme(x, z, s), v = fi * 4 - Math.max(0, 0.93 - fi) * 30 + enc * 0.6 - Math.abs(da) * 1.5 - Math.hypot(ox, oz) * 0.6 + s / lado * 0.8; // sin grietas, ríos ni puentes dentro: pesa mucho más que la simetría
        if (v > mv) { mv = v; mejor = { x: Math.round(x), z: Math.round(z), w: Math.round(s), h: Math.round(s) }; }
      }
    } }
    return mejor || { ...orig[k % 2] };
  };
  const zonas = [];
  for (let k = 0; k < n; k++) zonas.push(elegir(k, zonas));
  // segunda y tercera pasada: cada zona se recoloca sabiendo dónde quedaron todas las demás (la última ya no se queda sin sitio)
  for (let vuelta = 0; vuelta < 2; vuelta++) for (let k = 0; k < n; k++) zonas[k] = elegir(k, zonas.filter((_, q) => q !== k));
  return zonas;
}

// Ángulo del punto de la elipse (rx, rz) que está a la fracción fr del perímetro, contando desde el ángulo a0.
function anguloArco(rx, rz, a0, fr) {
  const N = 256, L = [0];
  for (let i = 1; i <= N; i++) { const a = a0 + (i / N) * Math.PI * 2, b = a0 + ((i - 1) / N) * Math.PI * 2; L.push(L[i - 1] + Math.hypot(rx * (Math.sin(a) - Math.sin(b)), rz * (Math.cos(a) - Math.cos(b)))); }
  const obj = (((fr % 1) + 1) % 1) * L[N];
  let i = 1; while (i < N && L[i] < obj) i++;
  const t = (obj - L[i - 1]) / Math.max(1e-9, L[i] - L[i - 1]);
  return a0 + ((i - 1 + t) / N) * Math.PI * 2;
}

// Prepara el mapa para n ejércitos: zonas de despliegue y bases.
export function prepararZonas(mapa, n) {
  if (n <= 2) return;
  const zs = zonasParaEjercitos(mapa, n);
  mapa.zonas = { ...mapa.zonas, despliegue: zs, base: zs.map(z => ({ x: z.x + z.w / 2, z: z.z + z.h / 2 })) };
}

// Lado de la zona cuadrada de cada ejército cuando hay más de dos: la misma superficie que la franja original (acotada).
const DESPLAZ = [[0, 0], ...[-0.5, -0.25, 0.25, 0.5].flatMap(o => [[o, 0], [0, o]]), [0.25, 0.25], [-0.25, 0.25], [0.25, -0.25], [-0.25, -0.25]]; // corrimientos de prueba (en lados de zona)
const HUECO = 36; // metros libres entre zonas de despliegue vecinas
export function ladoEjercito(z) { return Math.round(Math.max(36, Math.min(52, Math.sqrt(z.w * z.h)))); }

// Mapa más grande cuantos más ejércitos: lo justo para que las n zonas quepan en corona con HUECO entre ellas
// y, como mínimo, un 12 % más de lado por cada rival añadido.
export function factorMapa(n, d) {
  if (n <= 2) return 1;
  const z = d && d.zonas && d.zonas.despliegue && d.zonas.despliegue[0], s = z ? ladoEjercito(z) : 40;
  const W = d ? d.ancho : 160, H = d ? d.alto : 120, falta = n * (s * 1.45 + HUECO) / (2 * Math.PI);
  let f = 1 + 0.12 * (n - 2);
  for (; f < 3; f += 0.02) { const rx = W * f / 2 - s / 2 - 5, rz = H * f / 2 - s / 2 - 5; if (Math.sqrt((rx * rx + rz * rz) / 2) >= falta) break; }
  return f;
}

// Devuelve una copia de los datos del mapa ampliada: relieve y suelos reescalados (las colinas y los ríos se ensanchan),
// objetos recolocados, puentes más largos para cruzar los ríos más anchos y algo más de vegetación y rocas para que no quede vacío.
export function ampliarDatos(d, n) {
  const f = factorMapa(n, d);
  if (f <= 1 || d.fortaleza || !d.alturas) return d;
  const gw = Math.round(d.ancho / CELDA), gh = Math.round(d.alto / CELDA);
  const GW = Math.round(gw * f), GH = Math.round(gh * f), fx = GW / gw, fz = GH / gh;
  const A = (i, j) => d.alturas[Math.min(gh, Math.max(0, j)) * (gw + 1) + Math.min(gw, Math.max(0, i))];
  const alturas = new Array((GW + 1) * (GH + 1));
  for (let j = 0; j <= GH; j++) for (let i = 0; i <= GW; i++) {
    const u = i / fx, v = j / fz, i0 = Math.floor(u), j0 = Math.floor(v), a = u - i0, b = v - j0;
    alturas[j * (GW + 1) + i] = +((A(i0, j0) * (1 - a) + A(i0 + 1, j0) * a) * (1 - b) + (A(i0, j0 + 1) * (1 - a) + A(i0 + 1, j0 + 1) * a) * b).toFixed(3);
  }
  const s0 = String(d.suelo || ''), sueloEn = (i, j) => s0[Math.min(gh - 1, Math.max(0, j)) * gw + Math.min(gw - 1, Math.max(0, i))] || '0';
  let suelo = '';
  for (let J = 0; J < GH; J++) for (let I = 0; I < GW; I++) suelo += sueloEn(Math.floor((I + 0.5) / fx), Math.floor((J + 0.5) / fz));
  const objetos = (d.objetos || []).map(o => {
    const p = { ...o, x: +(o.x * fx).toFixed(2), z: +(o.z * fz).toFixed(2) };
    if (/puente/.test(o.t)) { const k = Math.max(fx, fz); p.s = +((o.s || 1) * k).toFixed(3); p.a = +((o.a || 1) / k).toFixed(3); } // más largo, igual de ancho
    return p;
  });
  // relleno: copias de árboles, plantas y rocas sueltas cerca de las suyas, sobre el mismo suelo
  let sem = 0; for (const c of (d.nombre || '') + n) sem = (sem * 31 + c.charCodeAt(0)) >>> 0;
  const rnd = () => { sem = (sem + 0x6D2B79F5) >>> 0; let t = sem; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const deco = objetos.filter(o => /^(arbol_(normal|tipo|diferente)|seco_|planta_|piedra_|roca_tipo_b)/.test(o.t));
  const extra = Math.round(deco.length * (f * f - 1)), nuevo = [];
  const celdaN = (x, z) => suelo[Math.min(GH - 1, Math.max(0, Math.floor(z / CELDA))) * GW + Math.min(GW - 1, Math.max(0, Math.floor(x / CELDA)))];
  const libre = (x, z) => ![...objetos, ...nuevo].some(o => Math.hypot(o.x - x, o.z - z) < (/puente/.test(o.t) ? 12 : 2.6));
  for (let k = 0, intentos = 0; k < extra && intentos < extra * 8; intentos++) {
    const o = deco[Math.floor(rnd() * deco.length)]; if (!o) break;
    const ang = rnd() * Math.PI * 2, r = 3 + rnd() * 9 * f, x = o.x + Math.sin(ang) * r, z = o.z + Math.cos(ang) * r;
    if (x < 4 || z < 4 || x > GW * CELDA - 4 || z > GH * CELDA - 4) continue;
    const t = celdaN(x, z); if (t !== celdaN(o.x, o.z) || t === '7' || t === '8' || !libre(x, z)) continue;
    nuevo.push({ ...o, x: +x.toFixed(2), z: +z.toFixed(2), r: +(rnd() * 6.28).toFixed(2), s: +((o.s || 1) * (0.85 + rnd() * 0.3)).toFixed(2) }); k++;
  }
  const esc = q => q && ({ ...q, x: q.x * fx, z: q.z * fz, ...(q.w != null ? { w: q.w * fx, h: q.h * fz } : {}) });
  const zonas = d.zonas ? Object.fromEntries(Object.entries(d.zonas).map(([k, v]) => [k, Array.isArray(v) ? v.map(esc) : v && typeof v === 'object' && 'x' in v ? esc(v) : v])) : d.zonas;
  if (zonas && zonas.despliegue && zonas.despliegue[0]) zonas.ladoEj = ladoEjercito(d.zonas.despliegue[0]); // tamaño de zona sin ampliar
  return { ...d, ancho: GW * CELDA, alto: GH * CELDA, alturas, suelo, objetos: [...objetos, ...nuevo], zonas };
}
