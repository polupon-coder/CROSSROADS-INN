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
export function condicionAniquilacion(mundo, incluirGeneral = true) {
  return () => {
    const vivos = [0, 1].map(e => mundo.formaciones.some(f => f.equipo === e && f.viva && (incluirGeneral || !f.esGeneral)));
    if (!vivos[0] && !vivos[1]) return { ganador: null, motivo: 'Ambos ejércitos han sido aniquilados.' };
    if (!vivos[0]) return { ganador: 1, motivo: 'Ejército aniquilado.' };
    if (!vivos[1]) return { ganador: 0, motivo: 'Ejército enemigo aniquilado.' };
    return null;
  };
}

// Desempate común: valor de las tropas supervivientes.
export function desempateValor(mundo, margen = 0.5) {
  return () => {
    const v0 = mundo.valorSuperviviente(0), v1 = mundo.valorSuperviviente(1);
    const txt = `Valor superviviente ${v0.toFixed(1)} contra ${v1.toFixed(1)}.`;
    if (Math.abs(v0 - v1) < margen) return { ganador: null, motivo: 'Tiempo agotado. ' + txt + ' Empate.' };
    return { ganador: v0 > v1 ? 0 : 1, motivo: 'Tiempo agotado. ' + txt };
  };
}
