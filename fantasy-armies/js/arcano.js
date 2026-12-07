// Piezas arcanas modeladas por código (plataforma arcana orca): obeliscos con cristal flotante,
// grupo de cristales y círculo de runas que brilla en el suelo.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/addons/utils/BufferGeometryUtils.js';
import { PROCEDURALES, textura } from './activos.js';

const piedra = () => new THREE.MeshStandardMaterial({ map: textura('tex/granito_claro.webp'), color: new THREE.Color().setRGB(0.42, 0.38, 0.42, THREE.SRGBColorSpace), roughness: 0.95, flatShading: true });
const cristal = () => new THREE.MeshStandardMaterial({ color: 0xb86cff, emissive: 0x8a2cff, emissiveIntensity: 1.6, roughness: 0.25, flatShading: true, transparent: true, opacity: 0.92 });
const runa = () => new THREE.MeshBasicMaterial({ color: 0xc58cff, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
const nidx = g => (g.index ? g.toNonIndexed() : g);
const juntar = (lista, mat) => { const g = mergeGeometries(lista.map(nidx)); g.computeVertexNormals(); return { geo: g, mat }; };

// Obelisco: base escalonada, fuste afilado de cuatro caras y un cristal que corona la punta
PROCEDURALES.obelisco_arcano = () => {
  const P = [], C = [];
  P.push(new THREE.BoxGeometry(2.6, 0.5, 2.6).translate(0, 0.25, 0), new THREE.BoxGeometry(2, 0.5, 2).translate(0, 0.75, 0));
  P.push(new THREE.CylinderGeometry(0.45, 0.8, 5.2, 4, 1).rotateY(Math.PI / 4).translate(0, 3.6, 0));
  P.push(new THREE.CylinderGeometry(0.02, 0.45, 0.6, 4, 1).rotateY(Math.PI / 4).translate(0, 6.5, 0));
  C.push(new THREE.OctahedronGeometry(0.7, 0).scale(0.8, 1.5, 0.8).translate(0, 7.9, 0));
  for (let k = 0; k < 4; k++) C.push(new THREE.BoxGeometry(0.08, 0.9, 0.08).translate(0, 2.8 + k * 0.05, 0).translate(Math.cos(k * Math.PI / 2) * 0.62, 0, Math.sin(k * Math.PI / 2) * 0.62)); // vetas de runas
  return [juntar(P, piedra()), juntar(C, cristal())];
};
// Grupo de cristales sobre un pedestal de roca
PROCEDURALES.cristal_arcano = () => {
  const P = [], C = [];
  P.push(new THREE.CylinderGeometry(2.4, 3, 1, 7).translate(0, 0.5, 0), new THREE.CylinderGeometry(1.8, 2.3, 0.6, 7).translate(0, 1.3, 0));
  const pinchos = [[0, 0, 5.5, 0, 0], [1.1, 0.3, 3.4, 0.35, 0.2], [-1, 0.6, 3.8, -0.3, 0.3], [0.2, -1.2, 3, 0.1, -0.4], [-0.6, -0.8, 2.4, -0.3, -0.3], [1.2, -0.7, 2.2, 0.4, -0.3]];
  for (const [x, z, h, rx, rz] of pinchos) C.push(new THREE.OctahedronGeometry(1, 0).scale(0.45 * h / 4 + 0.25, h / 2, 0.45 * h / 4 + 0.25).rotateZ(-rx).rotateX(rz).translate(x, 1.5 + h * 0.42, z));
  return [juntar(P, piedra()), juntar(C, cristal())];
};
// Círculo de runas plano (no bloquea el paso)
PROCEDURALES.circulo_runas = () => {
  const R = [];
  R.push(new THREE.RingGeometry(9.4, 10, 64), new THREE.RingGeometry(7, 7.3, 64), new THREE.RingGeometry(3, 3.3, 48));
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; R.push(new THREE.PlaneGeometry(0.35, 1.3).rotateZ(-a).translate(Math.cos(a) * 8.35, Math.sin(a) * 8.35, 0)); }
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, b = a + Math.PI * 2 / 3; const ax = Math.cos(a) * 7, ay = Math.sin(a) * 7, bx = Math.cos(b) * 7, by = Math.sin(b) * 7, l = Math.hypot(bx - ax, by - ay);
    R.push(new THREE.PlaneGeometry(l, 0.22).rotateZ(Math.atan2(by - ay, bx - ax)).translate((ax + bx) / 2, (ay + by) / 2, 0)); } // estrella de seis puntas
  const g = mergeGeometries(R.map(nidx)); g.rotateX(-Math.PI / 2); g.translate(0, 0.45, 0);
  // piedras rúnicas bajas en el borde (también fijan la base del modelo en el suelo)
  const P = [];
  for (let k = 0; k < 8; k++) { const a = (k + 0.5) / 8 * Math.PI * 2; P.push(new THREE.BoxGeometry(0.9, 0.9, 0.5).rotateY(-a).translate(Math.cos(a) * 10.6, 0.3, Math.sin(a) * 10.6)); }
  P.push(new THREE.BoxGeometry(0.01, 0.01, 0.01).translate(0, -0.3, 0));
  return [{ geo: g, mat: runa() }, juntar(P, piedra())];
};
