// Ruinas de cada raza: se levanta el edificio de esa raza pieza a pieza y se derrumba. Cada pieza (sillar,
// muro, teja, columna) que queda por encima de una línea de derrumbe irregular cae y deja cascotes al pie;
// la que la cruza se corta por esa línea (su corona queda rota); los cristales quedan como huecos oscuros
// y algunas caras toman musgo. Misma escala que el edificio entero de la raza.
import { PROCEDURALES } from './activos.js';
import { Casa, casa, PLANOS_CASA, PIEDRA, PIEDRA_OSC } from './casas.js';
import { PLANOS } from './pueblos.js';
import { OBJETO } from './datos.js';

function azar(sem) { let s = sem >>> 0 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const hash = (x, y, z) => { const v = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return v - Math.floor(v); };

class CasaRota extends Casa {
  constructor(sem) { super(sem); this.prims = []; this.grabando = true; }
  meter(...a) { const i0 = this.pos.length; super.meter(...a); if (this.grabando) this.prims.push([i0, this.pos.length]); }
  tri(...a) { const i0 = this.pos.length; super.tri(...a); if (this.grabando) this.prims.push([i0, this.pos.length]); }
  // o: { alto (fracción de la altura que queda en pie), brecha (fracción de la vuelta que se hunde),
  //      altoFinal (altura del edificio entero en el juego), cascotes, musgo, sem }
  derrumbar(o) {
    const P = this.pos, C = this.col, r = azar(o.sem || 7);
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, H = 0;
    for (let i = 0; i < P.length; i += 3) { x0 = Math.min(x0, P[i]); x1 = Math.max(x1, P[i]); H = Math.max(H, P[i + 1]); z0 = Math.min(z0, P[i + 2]); z1 = Math.max(z1, P[i + 2]); }
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, R = Math.max(x1 - x0, z1 - z0) / 2;
    const f1 = r() * 6.28, f2 = r() * 6.28, fb = r() * 6.28, brecha = o.brecha ?? 0.22;
    // línea de derrumbe: alta y baja alrededor del edificio, con una brecha honda hacia un lado
    const corona = (x, z) => {
      const a = Math.atan2(z - cz, x - cx), d = Math.hypot(x - cx, z - cz) / Math.max(R, 0.1);
      let h = o.alto + 0.16 * Math.sin(2 * a + f1) + 0.07 * Math.sin(5 * a + f2) + 0.04 * Math.sin(x * 1.9 + z * 1.4)
        + 0.09 * (hash(Math.floor((a + 3.2) * 2.6), o.sem || 1, 3) - 0.5); // dientes: tramos de muro que aguantan más o menos
      const db = Math.abs(Math.atan2(Math.sin(a - fb), Math.cos(a - fb)));
      if (db < brecha * Math.PI) h -= (o.alto * 0.75) * (1 - db / (brecha * Math.PI)) * Math.min(1, d * 1.6);
      return Math.max(0.05, h) * H;
    };
    const nP = [], nC = [], caidas = [];
    // apoyo: rejilla con la altura de lo que sigue en pie (nada queda flotando sobre lo que ha caído)
    const CEL = 0.6, apoyo = new Map(), kc = (x, z) => Math.floor(x / CEL) + ',' + Math.floor(z / CEL);
    const prims = this.prims.map(([i0, i1]) => {
      let mY = 1e9, MY = -1e9, sx = 0, sy = 0, sz = 0, n = 0, cr = 0, cg = 0, cb = 0, cm = 0, cM = -1e9;
      for (let i = i0; i < i1; i += 3) { const c = corona(P[i], P[i + 2]); cm += c; cM = Math.max(cM, c); mY = Math.min(mY, P[i + 1]); MY = Math.max(MY, P[i + 1]); sx += P[i]; sy += P[i + 1]; sz += P[i + 2]; cr += C[i]; cg += C[i + 1]; cb += C[i + 2]; n++; }
      // ¿es de cubierta? (caras sobre todo inclinadas: tejas, faldones, conos) — los muros y los anillos no
      let aInc = 0, aTot = 0;
      for (let t = i0; t < i1; t += 9) { const ux = P[t + 3] - P[t], uy = P[t + 4] - P[t + 1], uz = P[t + 5] - P[t + 2], vx = P[t + 6] - P[t], vy = P[t + 7] - P[t + 1], vz = P[t + 8] - P[t + 2];
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, a = Math.hypot(nx, ny, nz); if (!a) continue; const c = Math.abs(ny) / a; aTot += a; if (c > 0.25 && c < 0.97) aInc += a; }
      // ¿viga tumbada? (larga y fina, no vertical): si la corta el derrumbe, cae entera (cortada se queda en rayita)
      let viga = false;
      if (n && n <= 72) { let L = 0, dy = 0; for (let i = i0; i < i1; i += 3) for (let j = i + 3; j < i1; j += 3) { const d = Math.hypot(P[i] - P[j], P[i + 1] - P[j + 1], P[i + 2] - P[j + 2]); if (d > L) { L = d; dy = Math.abs(P[i + 1] - P[j + 1]); } }
        viga = L > 1.2 && aTot / 2 / (L * L) < 0.3 && dy / L < 0.85; }
      return n ? { i0, i1, mY, MY, sx: sx / n, sy: sy / n, sz: sz / n, cr: cr / n, cg: cg / n, cb: cb / n, cm: cm / n, cM, cubierta: aInc > aTot * 0.45, viga } : null;
    }).filter(Boolean).sort((a, b) => a.mY - b.mY);
    for (const q of prims) {
      const { i0, i1, mY, MY, sx, sy, sz, cr, cg, cb } = q;
      // cae: entera por encima de la línea, o una pieza corta (teja, faldón del tejado) con el centro por encima
      let cae = mY > q.cM - 0.04 * H || (MY - mY < H * 0.45 && sy > q.cm) || (q.viga && MY > q.cm);
      if (!cae && mY > 0.35) { // y lo que no se apoya en nada de lo que sigue en pie
        let sop = false;
        for (let i = i0; i < i1 && !sop; i += 3) { const h = apoyo.get(kc(P[i], P[i + 2])); if (h !== undefined && h > mY - 0.45) sop = true; }
        if (!sop) cae = true;
      }
      if (cae) { if (MY - mY < H * 0.5) caidas.push([sx, sz, MY - mY, cr, cg, cb]); continue; }
      const vidrio = cb > cr + 0.12 && cb > 0.3 && cr < 0.4; // las ventanas: huecos oscuros
      const musgo = o.musgo && r() < o.musgo;
      for (let t = i0; t < i1; t += 9) {
        // tapa de arriba de un bloque cortado: fuera (queda hueco por dentro, se ven los muros rotos)
        const ux = P[t + 3] - P[t], uy = P[t + 4] - P[t + 1], uz = P[t + 5] - P[t + 2], vx = P[t + 6] - P[t], vy = P[t + 7] - P[t + 1], vz = P[t + 8] - P[t + 2];
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, nl = Math.hypot(nx, ny, nz) || 1;
        let cortados = 0; for (let v = 0; v < 9; v += 3) if (P[t + v + 1] > corona(P[t + v], P[t + v + 2])) cortados++;
        if (cortados >= 1 && (q.cubierta || (Math.abs(ny) / nl > 0.45 && Math.min(P[t + 1], P[t + 4], P[t + 7]) > 0.6))) continue; // y lo que cubría (tapas, faldones de cubiertas cónicas)
        const Y = [0, 3, 6].map(v => { const x = P[t + v], y = P[t + v + 1], z = P[t + v + 2], c = corona(x, z);
          return y > c ? Math.max(mY + 0.03, c - hash(Math.round(x * 20), 0, Math.round(z * 20)) * 0.35) : y; });
        if (cortados) { // aplastado hasta quedar en una astilla: fuera (si no, salen rayitas)
          const wy = Y[1] - Y[0], zy = Y[2] - Y[0], area = Math.hypot(wy * vz - uz * zy, uz * vx - ux * vz, ux * zy - wy * vx);
          const lado = Math.max(Math.hypot(ux, wy, uz), Math.hypot(vx, zy, vz), Math.hypot(vx - ux, zy - wy, vz - uz));
          const lado0 = Math.max(Math.hypot(ux, uy, uz), Math.hypot(vx, vy, vz), Math.hypot(vx - ux, vy - uy, vz - uz));
          if (area < nl * 0.2 || area / lado < 0.25 || nl / lado0 < 0.25) continue;
        }
        for (let i = t; i < t + 9; i += 3) {
          const x = P[i], z = P[i + 2], yy = Y[(i - t) / 3], y = P[i + 1];
          const k = kc(x, z); apoyo.set(k, Math.max(apoyo.get(k) ?? -1, yy));
          nP.push(x, yy, z);
          let rr = C[i], gg = C[i + 1], bb = C[i + 2];
          if (vidrio) { rr *= 0.25; gg *= 0.25; bb *= 0.22; }
          else { const k = 0.88 + hash(t, 1, 2) * 0.08; rr *= k; gg *= k; bb *= k * 0.96; // gastado por el tiempo
            if (musgo && y < H * 0.5) { rr = rr * 0.78 + 0.03; gg = gg * 0.82 + 0.08; bb = bb * 0.72 + 0.01; } }
          nC.push(rr, gg, bb);
        }
      }
    }
    this.pos = nP; this.col = nC; this.grabando = false;
    // lo caído: trozos del mismo color al pie, algo hacia fuera, y cascotes de piedra
    const nCa = Math.min(o.cascotes ?? 26, caidas.length);
    for (let k = 0; k < nCa; k++) {
      const [sx, sz, h, cr, cg, cb] = caidas[Math.floor(r() * caidas.length)];
      const a = Math.atan2(sz - cz, sx - cx) + (r() - 0.5) * 0.9, d = Math.min(R * 1.25, Math.hypot(sx - cx, sz - cz) + 0.4 + r() * 1.6);
      const t = Math.min(1.3, 0.35 + h * 0.4 + r() * 0.5);
      this.caja(t, Math.min(0.5, t * 0.45), t * (0.6 + r() * 0.5), cx + Math.cos(a) * d, t * 0.18, cz + Math.sin(a) * d, [cr * 0.85, cg * 0.85, cb * 0.82], { ry: r() * 6.28, rx: (r() - 0.5) * 0.6, rz: (r() - 0.5) * 0.6, tor: 0.1, varia: 0.2 });
    }
    for (let k = 0; k < (o.piedras ?? 10); k++) {
      const a = r() * 6.28, d = R * (0.7 + r() * 0.6), s = 0.2 + r() * 0.35;
      this.bola(s, cx + Math.cos(a) * d, s * 0.35, cz + Math.sin(a) * d, r() < 0.4 ? PIEDRA_OSC : PIEDRA, { sy: 0.6, tor: 0.05 });
    }
    // la misma escala que el edificio entero en el juego
    if (o.altoFinal) { const e = o.altoFinal / H; for (let i = 0; i < this.pos.length; i++) this.pos[i] *= e; }
  }
}

// clave: [edificio de origen, semilla, opciones]
const RUINAS = {
  ruina_humana: ['casa_humana_02', 3, { alto: 0.3 }],
  ruina_humana_02: ['casa_humana', 5, { alto: 0.24, brecha: 0.3 }],
  ruina_humana_03: ['casa_humana_03', 9, { alto: 0.34 }],
  ruina_elfa: ['casa_elfa_03', 11, { alto: 0.2, brecha: 0.3, musgo: 0.2 }],
  ruina_elfa_02: ['torre_elfa', 13, { alto: 0.32, brecha: 0.16, musgo: 0.2 }],
  ruina_elfa_03: ['casa_elfa', 17, { alto: 0.22, musgo: 0.25 }],
  ruina_elfa_04: ['arco_elfo', 19, { alto: 0.62, brecha: 0.3, musgo: 0.3 }],
  ruina_enana: ['casa_enana', 23, { alto: 0.34 }],
  ruina_enana_02: ['torre_enana', 29, { alto: 0.34 }],
  ruina_enana_03: ['forja_enana', 31, { alto: 0.3 }],
  ruina_orca: ['choza_orca', 37, { alto: 0.3 }],
  ruina_orca_02: ['torre_orca', 41, { alto: 0.36 }],
  ruina_orca_03: ['totem_orco', 43, { alto: 0.4, brecha: 0.4 }],
  ruina_bestial: ['tienda_bestial', 47, { alto: 0.26, brecha: 0.35 }],
  ruina_bestial_02: ['totem_bestial', 53, { alto: 0.45, brecha: 0.3 }],
  ruina_bestial_03: ['tienda_bestial', 59, { alto: 0.18, brecha: 0.25 }],
  ruina_gnoma: ['casa_gnoma', 61, { alto: 0.24 }],
  ruina_gnoma_02: ['casa_gnoma_04', 67, { alto: 0.26 }],
  ruina_gnoma_03: ['torre_engranaje', 71, { alto: 0.34, brecha: 0.2 }],
  ruina_silvana: ['hogar_silvano', 73, { alto: 0.42, musgo: 0.35 }],
  ruina_silvana_02: ['casa_seta', 79, { alto: 0.3, musgo: 0.35 }],
  ruina_silvana_03: ['hogar_silvano', 83, { alto: 0.28, brecha: 0.3, musgo: 0.4 }],
};
for (const [clave, [base, sem, o]] of Object.entries(RUINAS)) {
  PROCEDURALES[clave] = () => {
    const def = OBJETO[base], opc = { ...o, sem, altoFinal: def && def.alto };
    let c;
    if (PLANOS_CASA[base]) { const [s, W, D, oc] = PLANOS_CASA[base]; let hecha = null;
      class Rota extends CasaRota { constructor(x) { super(x); hecha = this; } }
      casa(s, W, D, { ...oc, Clase: Rota }); c = hecha; }
    else { const [s, f] = PLANOS[base]; c = new CasaRota(s); f(c, c.r); }
    c.derrumbar(opc);
    const partes = c.partes(); for (const p of partes) p.mat.side = 2; // DoubleSide: el interior de los muros huecos
    return partes;
  };
}
