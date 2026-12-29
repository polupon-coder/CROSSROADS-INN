// Cielo: cúpula facetada (cada triángulo de un solo color, del horizonte brumoso al azul de arriba), el disco
// del sol donde está la luz y nubes triangulares que derivan despacio. Solo se ve cuando la cámara mira
// hacia el horizonte (la presentación a pie de tropa); desde arriba no se dibuja.
import * as THREE from 'three';

const CENIT = { manana: 0x8fb4e0, dia: 0x6f9fd8, atardecer: 0x8a7fa8, noche: 0x1c2648 };

export class Cielo {
  constructor(E) {
    this.E = E;
    const g = new THREE.IcosahedronGeometry(1, 3).toNonIndexed(), p = g.attributes.position, n = p.count;
    const cen = new Float32Array(n * 3), v = new THREE.Vector3();
    for (let i = 0; i < n; i += 3) { // dirección del centro de cada cara: el color se calcula con ella (facetas planas)
      v.set(0, 0, 0); for (let k = 0; k < 3; k++) v.x += p.getX(i + k), v.y += p.getY(i + k), v.z += p.getZ(i + k);
      v.normalize(); for (let k = 0; k < 3; k++) cen.set([v.x, v.y, v.z], (i + k) * 3);
    }
    g.setAttribute('aCen', new THREE.BufferAttribute(cen, 3));
    this.u = { uHor: { value: new THREE.Color() }, uCen: { value: new THREE.Color() }, uSol: { value: new THREE.Vector3(0, 1, 0) }, uSolCol: { value: new THREE.Color() } };
    const mat = new THREE.ShaderMaterial({
      uniforms: this.u, side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: `attribute vec3 aCen; varying vec3 vCen; varying vec3 vDir;
void main() { vCen = aCen; vDir = position; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_Position.z = gl_Position.w * 0.99999; }`,
      fragmentShader: `uniform vec3 uHor, uCen, uSol, uSolCol; varying vec3 vCen; varying vec3 vDir;
void main() {
  float t = clamp(vCen.y, 0.0, 1.0);
  vec3 c = mix(uHor, uCen, pow(t, 0.6)) * (1.0 + 0.04 * fract(sin(dot(vCen.xz, vec2(12.9, 78.2))) * 43758.5)); // un leve matiz por faceta
  float s = dot(normalize(vCen), uSol);
  c += uSolCol * 0.35 * pow(max(s, 0.0), 12.0); // resplandor alrededor del sol, también facetado
  float d = dot(normalize(vDir), uSol);
  c = mix(c, uSolCol * 1.6, smoothstep(0.9975, 0.9985, d)); // disco del sol
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`,
    });
    this.cupula = new THREE.Mesh(g, mat); this.cupula.frustumCulled = false; this.cupula.renderOrder = -10; this.cupula.scale.setScalar(1500);
    this.nubes = this.crearNubes();
    this.grupo = new THREE.Group(); this.grupo.add(this.cupula, this.nubes); this.grupo.visible = false;
    E.escena.add(this.grupo);
  }

  crearNubes() {
    const pos = [], col = []; // alrededor del centro del mapa (la malla se coloca allí)
    let s = 9173; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const v = new THREE.Vector3();
    for (let k = 0; k < 22; k++) {
      const a = r() * Math.PI * 2, d = 520 + r() * 520, y = 150 + r() * 170, x0 = Math.cos(a) * d, z0 = Math.sin(a) * d;
      const piezas = 3 + Math.floor(r() * 4), largo = 40 + r() * 70;
      for (let j = 0; j < piezas; j++) {
        const b = new THREE.IcosahedronGeometry(1, 0).toNonIndexed(), p = b.attributes.position;
        const sx = (0.6 + r() * 0.5) * largo * 0.5, sy = sx * (0.28 + r() * 0.12), sz = sx * (0.5 + r() * 0.3);
        const ox = (j / (piezas - 1 || 1) - 0.5) * largo + (r() - 0.5) * 12, oy = (r() - 0.3) * sy * 0.6, oz = (r() - 0.5) * 16;
        for (let i = 0; i < p.count; i += 3) {
          // tono por cara según hacia dónde mira: arriba blanca, abajo en sombra
          const pts = [0, 1, 2].map(q => v.set(p.getX(i + q), p.getY(i + q), p.getZ(i + q)).clone());
          const nrm = new THREE.Vector3().crossVectors(pts[1].clone().sub(pts[0]), pts[2].clone().sub(pts[0])).normalize();
          const l = 0.62 + 0.38 * Math.max(0, nrm.y) + 0.08 * r();
          for (const q of pts) { pos.push(x0 + Math.cos(a) * (q.x * sx + ox) - Math.sin(a) * (q.z * sz + oz), y + q.y * sy + oy, z0 + Math.sin(a) * (q.x * sx + ox) + Math.cos(a) * (q.z * sz + oz)); col.push(l, l, l); }
        }
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    this.matNube = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, transparent: true, opacity: 0.92, depthWrite: false });
    const m = new THREE.Mesh(g, this.matNube); m.frustumCulled = false; m.renderOrder = -9;
    return m;
  }

  // colores según la hora, la bruma de ese momento y la luz del sol
  actualizar(dt) {
    const E = this.E, C = E.camara, dir = C.getWorldDirection(this._d ||= new THREE.Vector3());
    const ver = dir.y > -0.45; // mirando al horizonte (la presentación): desde arriba no se ve el cielo
    this.grupo.visible = ver; if (!ver) return;
    const hora = E.clima ? E.clima.hora : 'dia', tiempo = E.clima ? E.clima.tiempo : 'despejado';
    const fog = E.escena.fog.color, sol = E.sol;
    this.u.uHor.value.copy(fog);
    this.u.uCen.value.setHex(CENIT[hora] || CENIT.dia).lerp(fog, tiempo === 'despejado' ? 0.35 : 0.75);
    this.u.uSol.value.copy(sol.position).sub(sol.target.position).normalize();
    this.u.uSolCol.value.copy(sol.color).multiplyScalar(tiempo === 'lluvia' ? 0 : tiempo === 'despejado' ? 1 : 0.45);
    this.matNube.color.copy(fog).lerp(new THREE.Color(1, 1, 1), tiempo === 'despejado' ? 0.55 : 0.2).multiplyScalar(hora === 'noche' ? 0.45 : 1);
    if (hora === 'atardecer') this.matNube.color.lerp(sol.color, 0.25);
    this.cupula.position.copy(C.position);
    this.nubes.rotation.y += dt * 0.004; // derivan despacio
    const M = E.mapa; this.nubes.position.set(M.ancho / 2, 0, M.alto / 2);
  }
}
