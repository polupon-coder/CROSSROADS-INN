// Estrategias de la IA, una por modo de juego. Todas usan las mismas utilidades de IA.js.
const DISTANCIA = ['arqueros', 'arcanistas', 'artilleria'];

// ================= DESTRUCCIÓN TOTAL =================
// Avanza en línea de batalla (cuerpo a cuerpo delante, tiradores detrás, artillería atrás,
// caballería en los flancos) y elimina al enemigo eligiendo buenas contrapartidas.
export class EstrategiaAniquilacion {
  constructor(ia) { this.ia = ia; }
  pensar() { this.batalla(this.ia.tropas); }

  // Lógica de combate reutilizable por otras estrategias.
  batalla(tropas, opciones = {}) {
    const ia = this.ia; if (!tropas.length) return;
    const enem = ia.enemigas;
    const yo = ia.centroide(tropas), ellos = opciones.objetivo || ia.frenteEnemigo();
    const dir = Math.atan2(ellos.x - yo.x, ellos.z - yo.z);
    const d = ia.dist(yo, ellos);
    const avance = enem.length ? Math.max(0, d - 26) : Math.min(d - 8, 30);
    const frente = opciones.frente || { x: yo.x + Math.sin(dir) * avance, z: yo.z + Math.cos(dir) * avance };
    this.linea(tropas, frente, dir, enem, opciones);
  }

  linea(tropas, frente, dir, enem, op = {}) {
    const ia = this.ia, m = ia.mundo.mapa;
    const fx = Math.sin(dir), fz = Math.cos(dir), rx = Math.cos(dir), rz = -Math.sin(dir);
    const lat = f => (f.centro.x - frente.x) * rx + (f.centro.z - frente.z) * rz;
    const cac = tropas.filter(f => !DISTANCIA.includes(f.cat) && f.cat !== 'caballeria').sort((a, b) => lat(a) - lat(b));
    const dist = tropas.filter(f => f.cat === 'arqueros' || f.cat === 'arcanistas').sort((a, b) => lat(a) - lat(b));
    const art = tropas.filter(f => f.cat === 'artilleria');
    const cab = tropas.filter(f => f.cat === 'caballeria').sort((a, b) => lat(a) - lat(b));
    const colocar = (lista, atras, hueco) => {
      const ancho = lista.reduce((s, f) => s + f.anchura() + hueco, 0);
      let x = -ancho / 2;
      for (const f of lista) {
        const w = f.anchura() + hueco, l = x + w / 2; x += w;
        const p = m.puntoLibre(frente.x + rx * l - fx * atras, frente.z + rz * l - fz * atras);
        f._puesto = p;
      }
      return ancho;
    };
    const anchoFrente = colocar(cac, 0, 4);
    colocar(dist, 10, 3); colocar(art, 20, 5);
    cab.forEach((f, k) => {
      const lado = k % 2 === 0 ? 1 : -1, l = lado * (Math.max(anchoFrente, 20) / 2 + 14 + Math.floor(k / 2) * 12);
      f._puesto = m.puntoLibre(frente.x + rx * l + fx * 4, frente.z + rz * l + fz * 4);
    });
    // en difícil, la tropa de choque del extremo rodea al enemigo por una ruta alternativa
    if (ia.dif.experto && enem.length && cac.length > 2 && !op.sinFlanqueo) {
      const ext = cac[cac.length - 1], ec = ia.centroide(enem), d = ia.dist(ext.centro, ec);
      if (d > 30 && d < 80 && !ext.enCombate) {
        const w = Math.max(...enem.map(g => g.anchura())) / 2 + 26;
        const p = m.puntoEnRegion(ec.x + rx * w - fx * 6, ec.z + rz * w - fz * 6, m.regionDe(ext.centro.x, ext.centro.z));
        if (Math.abs((p.x - ec.x) * rx + (p.z - ec.z) * rz) > w * 0.6) ext._puesto = p, ext._flanco = true;
      } else ext._flanco = false;
    }
    for (const f of tropas) f._puesto = this.ajustarPuesto(f, f._puesto, fx, fz);
    for (const f of tropas) this.actuar(f, enem, dir, op);
  }

  // Lee el terreno: el puesto debe ser alcanzable a pie; los tiradores buscan altura (o bosque);
  // nadie espera al enemigo sobre un puente o un vado.
  ajustarPuesto(f, p, fx, fz) {
    if (!p) return p;
    const ia = this.ia, m = ia.mundo.mapa, reg = m.regionDe(f.centro.x, f.centro.z);
    p = m.puntoEnRegion(p.x, p.z, reg);
    const malo = q => m.enPuente(q.x, q.z) || m.tipoSuelo(q.x, q.z).clave === 'pantano';
    if (f.esDistancia && ia.dif.id !== 'facil') {
      const valor = q => m.altura(q.x, q.z) + (f.cat === 'arqueros' && m.tipoSuelo(q.x, q.z).clave === 'bosque' ? 0.8 : 0) - (malo(q) ? 5 : 0);
      let mejor = p, mv = valor(p) + 1;
      for (const r of [7, 13]) for (let k = 0; k < 10; k++) {
        const a = k / 10 * Math.PI * 2, q = { x: p.x + Math.cos(a) * r, z: p.z + Math.sin(a) * r };
        if (!m.transitable(q.x, q.z) || m.regionDe(q.x, q.z) !== reg) continue;
        const v = valor(q) - r * 0.04 - Math.max(0, -(Math.cos(a) * fx + Math.sin(a) * fz)) * 0.4; // sin retroceder demasiado
        if (v > mv) { mv = v; mejor = q; }
      }
      return mejor;
    }
    for (let k = 1; k <= 6 && malo(p); k++) { // retroceder hasta tierra firme
      const q = m.puntoLibre(p.x - fx * 4 * k, p.z - fz * 4 * k);
      if (!malo(q) && m.regionDe(q.x, q.z) === reg) return q;
    }
    return p;
  }

  // Decide para una formación: atacar, retroceder (si es tirador acosado) o ir a su puesto.
  actuar(f, enem, dir, op = {}) {
    const ia = this.ia;
    const radio = op.radio || (f.cat === 'caballeria' ? 40 : f.esDistancia ? f.s.alc + 8 : 24);
    const cerca = enem.filter(g => ia.dist(g.centro, f.centro) < radio + g.anchura() / 2);
    // tiradores: retroceder si el cuerpo a cuerpo enemigo se acerca (dificultad alta)
    if (f.esDistancia && ia.dif.flanqueo) {
      const amenaza = enem.find(g => !g.esDistancia && ia.dist(g.centro, f.centro) < 11 && g.cat !== 'artilleria');
      if (amenaza && !f.enCombate) {
        const dx = f.centro.x - amenaza.centro.x, dz = f.centro.z - amenaza.centro.z, l = Math.hypot(dx, dz) || 1;
        const p = ia.mundo.mapa.puntoLibre(f.centro.x + dx / l * 16, f.centro.z + dz / l * 16);
        ia.mover(f, p.x, p.z, Math.atan2(-dx, -dz));
        return;
      }
    }
    if (cerca.length) {
      const g = ia.mejorObjetivo(f, cerca, op.extra);
      // caballería con flanqueo: rodear antes de cargar
      if (f.cat === 'caballeria' && ia.dif.flanqueo && !f.enCombate && g && ia.dist(g.centro, f.centro) > 25 && !g.esDistancia) {
        const gx = Math.sin(g.dir), gz = Math.cos(g.dir);
        const p = ia.mundo.mapa.puntoLibre(g.centro.x - gx * 14 + gz * 10, g.centro.z - gz * 14 - gx * 10);
        if (ia.dist(p, f.centro) > 8 && !(f.orden && f.orden.tipo === 'atacar' && f.orden.objetivo === g)) {
          if (!(f.orden && f.orden.tipo === 'mover')) { ia.mundo.ordenar(f, { tipo: 'mover', x: p.x, z: p.z }); ia.mundo.ordenar(f, { tipo: 'atacar', objetivo: g }, true); }
          return;
        }
      }
      if (g) { ia.atacar(f, g); return; }
    }
    if (f.orden && f.orden.tipo === 'atacar' && f.orden.objetivo.viva && ia.dist(f.orden.objetivo.centro, f.centro) < radio * 1.4) return;
    if (f._puesto) ia.mover(f, f._puesto.x, f._puesto.z, dir);
  }
}

// ================= CAPTURA DE BANDERA =================
// Reparte el ejército en defensa, incursión, escolta, recuperación y ataque.
export class EstrategiaBandera extends EstrategiaAniquilacion {
  constructor(ia, modo) { super(ia); this.modo = modo; this.roles = new Map(); this.rutas = new Map(); }
  asignarRoles() {
    const tropas = this.ia.tropas;
    for (const f of [...this.roles.keys()]) if (!f.viva) this.roles.delete(f);
    const cuenta = r => [...this.roles.values()].filter(x => x === r).length;
    for (const f of tropas) {
      if (this.roles.has(f)) continue;
      let r;
      if (f.cat === 'caballeria') r = 'incursion';
      else if (f.cat === 'artilleria' || f.cat === 'colosos' || f.cat === 'lanceros') r = 'defensa';
      else if (f.cat === 'arqueros') r = cuenta('defensa') < 3 ? 'defensa' : 'ataque';
      else if (f.cat === 'arcanistas') r = cuenta('escolta') < 1 ? 'escolta' : 'ataque';
      else r = cuenta('incursion') < 1 ? 'incursion' : cuenta('escolta') < 1 ? 'escolta' : 'ataque';
      this.roles.set(f, r);
    }
    // si no queda nadie para incursiones, se reasigna el más rápido
    if (!cuenta('incursion')) {
      const libres = tropas.filter(f => this.modo.sistemas.portadores.puedePortar(f)).sort((a, b) => b.s.vel - a.s.vel);
      if (libres[0]) this.roles.set(libres[0], 'incursion');
    }
  }
  pensar() {
    const ia = this.ia, m = ia.mundo, e = ia.equipo;
    this.asignarRoles();
    const fs = this.modo.sistemas.banderas, bs = this.modo.sistemas.bases;
    const mia = fs.bandera(e), suya = fs.bandera(ia.rival), base = bs.base(e), baseR = bs.base(ia.rival);
    const enem = ia.enemigas;
    const tropas = ia.tropas;
    const dirEnemigo = Math.atan2(baseR.x - base.x, baseR.z - base.z);
    const hechos = new Set();

    // 1) Portador propio: volver a casa con escolta
    if (suya.estado === 'portada' && suya.portador.f.equipo === e) {
      const pf = suya.portador.f; hechos.add(pf);
      ia.mover(pf, base.x, base.z);
      for (const f of tropas) if (this.roles.get(f) === 'escolta' || (this.roles.get(f) === 'incursion' && f !== pf)) {
        hechos.add(f);
        const amenaza = enem.find(g => ia.dist(g.centro, pf.centro) < 20);
        if (amenaza) ia.atacar(f, amenaza); else ia.mover(f, pf.centro.x + Math.sin(f.id) * 6, pf.centro.z + Math.cos(f.id) * 6);
      }
    }
    // 2) Nuestra bandera robada o caída: recuperarla
    if (mia.estado === 'portada') {
      const ladron = mia.portador.f;
      const cazadores = tropas.filter(f => !hechos.has(f) && (this.roles.get(f) !== 'defensa' || ia.dist(f.centro, ladron.centro) < 45))
        .sort((a, b) => ia.dist(a.centro, ladron.centro) / a.s.vel - ia.dist(b.centro, ladron.centro) / b.s.vel).slice(0, 3);
      for (const f of cazadores) { ia.atacar(f, ladron); hechos.add(f); }
    } else if (mia.estado === 'caida') {
      const f = tropas.filter(f => !hechos.has(f)).sort((a, b) => ia.dist(a.centro, mia) - ia.dist(b.centro, mia))[0];
      if (f) { ia.mover(f, mia.x, mia.z); hechos.add(f); }
    }
    // 3) Incursión: ir a por la bandera enemiga por una ruta lateral
    for (const f of tropas) {
      if (hechos.has(f) || this.roles.get(f) !== 'incursion') continue;
      hechos.add(f);
      const obj = suya.estado === 'portada' ? null : suya;
      if (!obj) continue;
      const bloqueo = enem.find(g => ia.dist(g.centro, f.centro) < 10 + g.anchura() / 2);
      if (bloqueo && f.enCombate) { ia.atacar(f, bloqueo); continue; }
      if (!this.rutas.has(f)) {
        const lado = (f.id % 2 ? 1 : -1), rx = Math.cos(dirEnemigo), rz = -Math.sin(dirEnemigo);
        const mx = (base.x + baseR.x) / 2, mz = (base.z + baseR.z) / 2;
        const p = m.mapa.puntoLibre(mx + rx * lado * m.mapa.ancho * 0.32, mz + rz * lado * m.mapa.ancho * 0.32);
        this.rutas.set(f, { p, hecho: false });
      }
      const r = this.rutas.get(f);
      if (!r.hecho && ia.dist(f.centro, r.p) < 12) r.hecho = true;
      if (!r.hecho && ia.dist(f.centro, obj) > ia.dist(r.p, obj)) ia.mover(f, r.p.x, r.p.z);
      else ia.mover(f, obj.x, obj.z);
    }
    // 4) Defensa alrededor de la bandera propia
    const def = tropas.filter(f => !hechos.has(f) && this.roles.get(f) === 'defensa');
    if (def.length) {
      const frente = { x: mia.base.x + Math.sin(dirEnemigo) * 16, z: mia.base.z + Math.cos(dirEnemigo) * 16 };
      const cercaBase = enem.filter(g => ia.dist(g.centro, mia.base) < 50);
      this.linea(def, frente, dirEnemigo, cercaBase, { radio: 40 });
      def.forEach(f => hechos.add(f));
    }
    // 5) Escolta sin portador: acompañar a la incursión
    const inc = tropas.filter(f => this.roles.get(f) === 'incursion');
    for (const f of tropas) {
      if (hechos.has(f) || this.roles.get(f) !== 'escolta') continue;
      hechos.add(f);
      const guia = inc[0];
      const amenaza = enem.find(g => ia.dist(g.centro, f.centro) < 25);
      if (amenaza) ia.atacar(f, amenaza);
      else if (guia) ia.mover(f, guia.centro.x, guia.centro.z);
    }
    // 6) Ataque: controlar el centro del mapa y frenar al enemigo
    const resto = tropas.filter(f => !hechos.has(f));
    if (resto.length) {
      const medio = { x: (base.x + baseR.x) / 2, z: (base.z + baseR.z) / 2 };
      const yo = ia.centroide(resto);
      const destino = { x: yo.x + (medio.x - yo.x) * 0.8, z: yo.z + (medio.z - yo.z) * 0.8 };
      this.linea(resto, enem.length ? { x: (destino.x + medio.x) / 2, z: (destino.z + medio.z) / 2 } : medio, dirEnemigo, enem, {});
    }
  }
}

// ================= ASESINATO DEL GENERAL =================
// Protege al general propio con una guardia y busca ocasiones de matar al general rival.
export class EstrategiaGeneral extends EstrategiaAniquilacion {
  constructor(ia, modo) { super(ia); this.modo = modo; }
  pensar() {
    const ia = this.ia, m = ia.mundo;
    const gs = this.modo.sistemas.generales;
    const g = gs.general(ia.equipo), eg = gs.general(ia.rival);
    const egVisible = eg && eg.viva && m.esVisible(ia.equipo, eg);
    const enem = ia.enemigas;
    const tropas = ia.tropas;
    const extra = x => (x === eg ? 0.35 : 1);
    if (!tropas.length && g && g.viva) { // solo queda el general: huir del enemigo
      const amenaza = enem[0];
      if (amenaza) { const dx = g.centro.x - amenaza.centro.x, dz = g.centro.z - amenaza.centro.z, l = Math.hypot(dx, dz) || 1; const p = m.mapa.puntoLibre(g.centro.x + dx / l * 20, g.centro.z + dz / l * 20); ia.mover(g, p.x, p.z); }
      return;
    }
    const yo = ia.centroide(tropas);
    let ellos = ia.frenteEnemigo();
    // sin enemigos a la vista: batir el terreno hacia donde se oculta el general rival
    if (!enem.some(x => !x.esGeneral) && eg && eg.viva) ellos = { x: eg.centro.x + Math.sin(m.t * 0.1) * 12, z: eg.centro.z + Math.cos(m.t * 0.1) * 12 };
    const dir = Math.atan2(ellos.x - yo.x, ellos.z - yo.z);
    // guardia: lanceros (o una infantería) junto al general
    let guardia = tropas.filter(f => f.cat === 'lanceros').slice(0, 2);
    if (!guardia.length) guardia = tropas.filter(f => f.cat === 'infanteria').slice(0, 1);
    const asalto = tropas.filter(f => f.cat === 'caballeria');
    const resto = tropas.filter(f => !guardia.includes(f) && !asalto.includes(f));

    // ¿todo el ejército a por el general rival? (si está al alcance y poco protegido)
    let todos = false;
    if (egVisible) {
      const escolta = enem.filter(x => x !== eg && ia.dist(x.centro, eg.centro) < 16).length;
      const cerca = ia.dist(eg.centro, yo) < 60;
      todos = ia.dif.experto ? escolta <= 1 && cerca : escolta === 0 && cerca && ia.dif.flanqueo;
    }
    // resto del ejército: línea de batalla con prioridad al general rival
    if (resto.length) {
      if (todos) for (const f of resto) ia.atacar(f, eg);
      else this.batalla(resto, { extra, objetivo: ellos });
    }
    // asalto: caballería contra el general rival si es viable
    for (const f of asalto) {
      if (egVisible && (todos || ia.dif.flanqueo || enem.filter(x => x !== eg && ia.dist(x.centro, eg.centro) < 15).length <= 1)) ia.atacar(f, eg);
      else this.actuar(f, enem, dir, { extra });
    }
    if (!g || !g.viva) return;
    // general: detrás de la línea, huye si le amenazan
    const amenazas = enem.filter(x => ia.dist(x.centro, g.centro) < 20 && !x.esGeneral);
    let puesto;
    if (amenazas.length) {
      const a = ia.centroide(amenazas), dx = g.centro.x - a.x, dz = g.centro.z - a.z, l = Math.hypot(dx, dz) || 1;
      puesto = m.mapa.puntoLibre(g.centro.x + dx / l * 18, g.centro.z + dz / l * 18);
    } else {
      const atras = resto.length ? 20 : 8;
      const ref = resto.length ? ia.centroide(resto) : yo;
      puesto = m.mapa.puntoLibre(ref.x - Math.sin(dir) * atras, ref.z - Math.cos(dir) * atras);
    }
    if (eg && egVisible && todos && ia.dif.experto && g.fraccion > 0.7 && ia.dist(eg.centro, g.centro) < 25) ia.atacar(g, eg);
    else ia.mover(g, puesto.x, puesto.z, dir);
    // habilidad: cuando hay tropas combatiendo cerca o el general sufre
    if (gs.listo(g)) {
      const aliados = tropas.filter(f => ia.dist(f.centro, g.centro) < g.habilidad.radio && f.enCombate).length;
      if (aliados >= 2 || (g.fraccion < 0.6 && ['silvanos', 'enanos'].includes(g.raza)) || (g.raza === 'gnomos' && tropas.some(f => f.s.mecanica && f.enemigosCerca.length))) gs.activar(g);
    }
    // guardia: entre el general y el enemigo; ataca lo que se acerque
    guardia.forEach((f, k) => {
      const amenaza = enem.filter(x => ia.dist(x.centro, g.centro) < 26).sort((a, b) => ia.dist(a.centro, g.centro) - ia.dist(b.centro, g.centro))[0];
      if (amenaza) { ia.atacar(f, amenaza); return; }
      const lado = guardia.length > 1 ? (k ? 1 : -1) * 7 : 0;
      const p = m.mapa.puntoLibre(g.pos.x + Math.sin(dir) * 8 + Math.cos(dir) * lado, g.pos.z + Math.cos(dir) * 8 - Math.sin(dir) * lado);
      ia.mover(f, p.x, p.z, dir);
    });
  }
}
