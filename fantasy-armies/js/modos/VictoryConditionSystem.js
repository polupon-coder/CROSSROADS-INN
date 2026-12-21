// Comprueba en cada paso las condiciones de victoria registradas por el modo y, al agotarse el
// tiempo, aplica sus criterios de desempate. Resultado: { ganador: 0 | 1 | null (empate), motivo }.
export class VictoryConditionSystem {
  constructor(mundo, duracion) {
    this.mundo = mundo; this.duracion = duracion; // segundos; 0 = sin límite
    this.condiciones = []; this.desempates = [];
    this.resultado = null;
  }
  // fn() → resultado | null
  agregarCondicion(nombre, fn) { this.condiciones.push({ nombre, fn }); }
  // fn() → resultado | null; se prueban en orden cuando se agota el tiempo
  agregarDesempate(nombre, fn) { this.desempates.push({ nombre, fn }); }

  get restante() { return this.duracion ? Math.max(0, this.duracion - this.mundo.t) : Infinity; }

  alPaso() {
    if (this.resultado) return;
    for (const c of this.condiciones) {
      const r = c.fn();
      if (r) return this.terminar(r);
    }
    if (this.duracion && this.mundo.t >= this.duracion) {
      for (const d of this.desempates) { const r = d.fn(); if (r) return this.terminar({ ...r, tiempo: true }); }
      this.terminar({ ganador: null, motivo: 'Se ha agotado el tiempo. Empate.', tiempo: true });
    }
  }
  terminar(r) {
    this.resultado = r; this.mundo.terminado = r;
    this.mundo.emit('fin', r);
  }
}

// Condición común: un ejército sin tropas vivas pierde.
// Con más de dos ejércitos (todos contra todos) gana el último en pie; si caen todos los ejércitos
// de jugadores humanos, la batalla acaba para ellos (gana el bot más fuerte que quede).
export function condicionAniquilacion(mundo, incluirGeneral = true) {
  return () => {
    const n = mundo.equipos.length;
    const vivos = [];
    for (let e = 0; e < n; e++) if (mundo.formaciones.some(f => f.equipo === e && f.viva && (incluirGeneral || !f.esGeneral))) vivos.push(e);
    if (n === 2) {
      if (!vivos.length) return { ganador: null, motivo: 'Ambos ejércitos han sido aniquilados.' };
      if (!vivos.includes(0)) return { ganador: 1, motivo: 'Ejército aniquilado.' };
      if (!vivos.includes(1)) return { ganador: 0, motivo: 'Ejército enemigo aniquilado.' };
      return null;
    }
    return resultadoVarios(mundo, vivos);
  };
}

// Varios ejércitos: anota los que caen y decide cuándo termina la batalla.
export function resultadoVarios(mundo, vivos) {
  mundo.eliminados ||= [];
  for (let e = 0; e < mundo.equipos.length; e++) if (!vivos.includes(e) && !mundo.eliminados.includes(e)) { mundo.eliminados.push(e); mundo.emit('ejercitoEliminado', { equipo: e }); }
  if (!vivos.length) return { ganador: null, motivo: 'Todos los ejércitos han sido aniquilados.' };
  if (vivos.length === 1) return { ganador: vivos[0], motivo: 'Último ejército en pie.' };
  const humanos = mundo.humanos || [0];
  if (!humanos.some(e => vivos.includes(e))) return { ganador: mejorPorValor(mundo, vivos), motivo: 'Ejército aniquilado.' };
  return null;
}
function mejorPorValor(mundo, equipos) { return equipos.reduce((a, b) => (mundo.valorSuperviviente(b) > mundo.valorSuperviviente(a) ? b : a)); }

// Desempate común: valor de las tropas supervivientes.
export function desempateValor(mundo, margen = 0.5) {
  return () => {
    const n = mundo.equipos.length;
    if (n > 2) {
      const vals = mundo.equipos.map((_, e) => ({ e, v: mundo.valorSuperviviente(e) })).filter(x => !(mundo.eliminados || []).includes(x.e)).sort((a, b) => b.v - a.v);
      if (!vals.length) return null;
      if (vals.length > 1 && vals[0].v - vals[1].v < margen) return { ganador: null, motivo: 'Tiempo agotado. Empate en valor de tropas.' };
      return { ganador: vals[0].e, motivo: `Tiempo agotado. Mayor valor superviviente: ${vals[0].v.toFixed(1)}.` };
    }
    const v0 = mundo.valorSuperviviente(0), v1 = mundo.valorSuperviviente(1);
    const txt = `Valor superviviente ${v0.toFixed(1)} contra ${v1.toFixed(1)}.`;
    if (Math.abs(v0 - v1) < margen) return { ganador: null, motivo: 'Tiempo agotado. ' + txt + ' Empate.' };
    return { ganador: v0 > v1 ? 0 : 1, motivo: 'Tiempo agotado. ' + txt };
  };
}
