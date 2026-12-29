// Cámara de estrategia: desplazamiento (WASD, flechas, bordes de pantalla, botón central),
// zoom con la rueda y giro con Q/E o arrastrando con el botón central + Alt.
export class CamaraRTS {
  constructor(camara, lienzo, mapa) {
    this.c = camara; this.lienzo = lienzo; this.mapa = mapa;
    this.obj = { x: mapa.ancho / 2, z: mapa.alto * 0.72 };
    this.dist = 170; this.yaw = 0; this.min = 78; this.max = 300; // el acercamiento máximo: tropas y casas enteras a la vista
    this.teclas = new Set(); this.raton = { x: -1, y: -1, dentro: false };
    this.bordes = true; this.activa = true;
    addEventListener('keydown', e => { if (!e.target.closest || !e.target.closest('input,select,textarea')) this.teclas.add(e.code); });
    addEventListener('keyup', e => this.teclas.delete(e.code));
    addEventListener('blur', () => this.teclas.clear());
    lienzo.addEventListener('wheel', e => { e.preventDefault(); this.zoom(e.deltaY); }, { passive: false });
    lienzo.addEventListener('mousemove', e => { this.raton = { x: e.offsetX, y: e.offsetY, dentro: true }; });
    lienzo.addEventListener('mouseleave', () => { this.raton.dentro = false; });
    // arrastre con botón central
    let arr = null;
    lienzo.addEventListener('mousedown', e => { if (e.button === 1) { e.preventDefault(); arr = { x: e.clientX, y: e.clientY, girar: e.altKey || e.ctrlKey }; } });
    addEventListener('mousemove', e => {
      if (!arr) return;
      const dx = e.clientX - arr.x, dy = e.clientY - arr.y; arr.x = e.clientX; arr.y = e.clientY;
      if (arr.girar) { this.yaw -= dx * 0.006; }
      else { const k = this.dist / 1500; this.mover(-dx * k, -dy * k); }
    });
    addEventListener('mouseup', e => { if (e.button === 1) arr = null; });
    // toque: un dedo desplaza, dos dedos hacen zoom
    let toques = null;
    lienzo.addEventListener('touchstart', e => { toques = [...e.touches].map(t => ({ x: t.clientX, y: t.clientY })); }, { passive: true });
    lienzo.addEventListener('touchmove', e => {
      const ts = [...e.touches].map(t => ({ x: t.clientX, y: t.clientY }));
      if (toques && ts.length === 2 && toques.length === 2) {
        const d0 = Math.hypot(toques[0].x - toques[1].x, toques[0].y - toques[1].y), d1 = Math.hypot(ts[0].x - ts[1].x, ts[0].y - ts[1].y);
        this.dist = Math.min(this.max, Math.max(this.min, this.dist * d0 / d1));
      } else if (toques && ts.length === 1 && toques.length === 1 && this.arrastreTactil) {
        const k = this.dist / 1300; this.mover(-(ts[0].x - toques[0].x) * k, -(ts[0].y - toques[0].y) * k);
      }
      toques = ts;
    }, { passive: true });
  }
  zoom(d) { this.dist = Math.min(this.max, Math.max(this.min, this.dist * (1 + Math.sign(d) * 0.12))); }
  // desplaza en coordenadas de pantalla (derecha, abajo)
  mover(dr, da) {
    const s = Math.sin(this.yaw), c = Math.cos(this.yaw);
    this.obj.x += c * dr + s * da;
    this.obj.z += -s * dr + c * da;
    this.limitar();
  }
  limitar() {
    // el centro de la vista no sale del campo (no se ve más allá del bosque exterior)
    this.obj.x = Math.min(Math.max(this.obj.x, 6), this.mapa.ancho - 6);
    this.obj.z = Math.min(Math.max(this.obj.z, 6), this.mapa.alto - 6);
  }
  centrarEn(x, z) { this.obj.x = x; this.obj.z = z; this.ir = null; this.limitar(); }
  // Desplazamiento suave hacia un punto (f = fracción del camino: 1 lo centra del todo)
  acercarA(x, z, f = 0.5) { this.ir = { x: this.obj.x + (x - this.obj.x) * f, z: this.obj.z + (z - this.obj.z) * f }; }
  actualizar(dt) {
    if (this.ir) { const k = Math.min(1, dt * 6); this.obj.x += (this.ir.x - this.obj.x) * k; this.obj.z += (this.ir.z - this.obj.z) * k; this.limitar(); if (Math.hypot(this.ir.x - this.obj.x, this.ir.z - this.obj.z) < 0.05) this.ir = null; }
    if (!this.activa) return;
    const v = this.dist * 0.42 * dt * (this.teclas.has('ShiftLeft') || this.teclas.has('ShiftRight') ? 2 : 1);
    const T = this.teclas;
    if (T.has('KeyW') || T.has('ArrowUp')) this.mover(0, -v);
    if (T.has('KeyS') || T.has('ArrowDown')) this.mover(0, v);
    if (T.has('KeyA') || T.has('ArrowLeft')) this.mover(-v, 0);
    if (T.has('KeyD') || T.has('ArrowRight')) this.mover(v, 0);
    if (T.has('KeyQ')) this.yaw += dt * 1.6;
    if (T.has('KeyE')) this.yaw -= dt * 1.6;
    if (T.has('PageUp') || T.has('Equal') || T.has('NumpadAdd')) this.dist = Math.max(this.min, this.dist - dt * 160);
    if (T.has('PageDown') || T.has('Minus') || T.has('NumpadSubtract')) this.dist = Math.min(this.max, this.dist + dt * 160);
    if (this.bordes && this.raton.dentro) {
      const w = this.lienzo.clientWidth, h = this.lienzo.clientHeight, b = 8;
      if (this.raton.x < b) this.mover(-v, 0); else if (this.raton.x > w - b) this.mover(v, 0);
      if (this.raton.y < b) this.mover(0, -v); else if (this.raton.y > h - b) this.mover(0, v);
    }
    // vista casi axonométrica: ángulo alto casi fijo y focal larga (poca perspectiva)
    const pitch = 0.78 + 0.16 * (this.dist - 40) / (this.max - 40); // (inclinación de siempre a cada distancia)
    const y0 = this.mapa.altura(Math.min(Math.max(this.obj.x, 0), this.mapa.ancho), Math.min(Math.max(this.obj.z, 0), this.mapa.alto));
    const hd = Math.cos(pitch) * this.dist, hy = Math.sin(pitch) * this.dist;
    this.c.position.set(this.obj.x + Math.sin(this.yaw) * hd, y0 + hy, this.obj.z + Math.cos(this.yaw) * hd);
    this.c.lookAt(this.obj.x, y0, this.obj.z);
    if (this.alCambiar) this.alCambiar(this.dist);
  }
}
