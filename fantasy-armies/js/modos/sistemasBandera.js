// BaseSystem, FlagSystem y FlagCarrierSystem: los sistemas de CAPTURA DE BANDERA.

// ---------- BaseSystem: bases y zonas de entrega ----------
export class BaseSystem {
  constructor(mundo) {
    this.mundo = mundo;
    const zb = mundo.mapa.zonas.base;
    this.bases = [0, 1].map(e => ({ equipo: e, x: zb[e].x, z: zb[e].z, radioEntrega: 8 }));
  }
  base(e) { return this.bases[e]; }
  enZonaEntrega(e, x, z) { const b = this.bases[e]; return (x - b.x) ** 2 + (z - b.z) ** 2 <= b.radioEntrega ** 2; }
}

// ---------- FlagSystem: estado de cada bandera ----------
export const TIEMPO_RETORNO = 20;
export class FlagSystem {
  constructor(mundo, bases) {
    this.mundo = mundo;
    this.banderas = bases.bases.map(b => ({ equipo: b.equipo, base: { x: b.x, z: b.z }, x: b.x, z: b.z, estado: 'base', portador: null, tCaida: 0 }));
  }
  bandera(e) { return this.banderas[e]; }
  alPaso(dt) {
    for (const b of this.banderas) {
      if (b.estado === 'portada' && b.portador) { b.x = b.portador.x; b.z = b.portador.z; }
      else if (b.estado === 'caida') {
        b.tCaida += dt;
        if (b.tCaida >= TIEMPO_RETORNO) { this.devolver(b, 'tiempo'); }
      }
    }
  }
  devolver(b, motivo) {
    b.estado = 'base'; b.x = b.base.x; b.z = b.base.z; b.portador = null; b.tCaida = 0;
    this.mundo.emit('bandera', { tipo: 'devuelta', bandera: b, motivo });
  }
  soltar(b) {
    const p = b.portador;
    if (p) { p.f.velMult = 1; p.carga = null; }
    b.estado = 'caida'; b.portador = null; b.tCaida = 0;
    this.mundo.emit('bandera', { tipo: 'caida', bandera: b });
  }
}

// ---------- FlagCarrierSystem: recoger, transportar, perder y entregar ----------
export const CATEGORIAS_PORTADORAS = ['infanteria', 'lanceros', 'caballeria', 'arqueros', 'arcanistas'];
export const PENALIZACION_PORTADOR = 0.85;
const RADIO_RECOGIDA = 2.2;

export class FlagCarrierSystem {
  constructor(mundo, banderas, bases) {
    this.mundo = mundo; this.fs = banderas; this.bs = bases;
    mundo.on('muerte', ({ obj }) => {
      for (const b of this.fs.banderas) if (b.portador === obj) { b.x = obj.x; b.z = obj.z; this.fs.soltar(b); }
    });
  }
  puedePortar(f) { return CATEGORIAS_PORTADORAS.includes(f.cat); }
  portadorDe(f) { return this.fs.banderas.find(b => b.portador && b.portador.f === f) || null; }
  alPaso() {
    const m = this.mundo;
    for (const b of this.fs.banderas) {
      if (b.estado === 'portada') {
        const p = b.portador;
        p.f.velMult = PENALIZACION_PORTADOR;
        // entrega: el portador llega a la zona de su propia base y su bandera está en su sitio
        const propia = this.fs.bandera(p.f.equipo);
        if (this.bs.enZonaEntrega(p.f.equipo, p.x, p.z) && propia.estado === 'base') {
          m.emit('bandera', { tipo: 'capturada', bandera: b, equipo: p.f.equipo });
          this.capturada = { equipo: p.f.equipo };
        }
        continue;
      }
      // bandera en su base o caída: ¿quién la toca?
      let toca = null, md = RADIO_RECOGIDA ** 2;
      m.rejilla.cerca(b.x, b.z, RADIO_RECOGIDA, s => {
        if (!s.vivo) return;
        const d = (s.x - b.x) ** 2 + (s.z - b.z) ** 2;
        if (d > md) return;
        if (s.f.equipo === b.equipo) { if (b.estado === 'caida') { toca = s; md = d; } }
        else if (this.puedePortar(s.f) && !this.portadorDe(s.f)) { toca = s; md = d; }
      });
      if (!toca) continue;
      if (toca.f.equipo === b.equipo) { this.fs.devolver(b, 'recuperada'); m.emit('bandera', { tipo: 'recuperada', bandera: b, equipo: b.equipo }); }
      else {
        b.estado = 'portada'; b.portador = toca; b.tCaida = 0; toca.carga = b;
        toca.f.velMult = PENALIZACION_PORTADOR;
        m.emit('bandera', { tipo: 'robada', bandera: b, equipo: toca.f.equipo });
      }
    }
  }
}
