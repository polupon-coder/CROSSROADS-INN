// Arrastrar un cuerpo: se agacha, le coge las muñecas o los tobillos (lo que tenga más cerca), tira hacia arriba y camina de espaldas con él a rastras.
// sim.js lleva el reloj (asir) y las posiciones; aquí se colocan manos y cuerpo después de poner las posturas
const ARRA = { v: Array.from({ length: 9 }, () => new THREE.Vector3()), q: new THREE.Quaternion(), p: new THREE.Quaternion(), y: new THREE.Vector3(0, 1, 0) };
// Lleva la punta de un miembro de dos huesos hasta T (mundo) con peso k; codo: hacia dónde se dobla
function arraMiembro(b, x, y, z, T, codo, k) {
  if (k < .004) return; const [S, E, W, D, P, N, a, c] = ARRA.v, q = ARRA.q; b[x].updateWorldMatrix(true, true); b[x].getWorldPosition(S); b[y].getWorldPosition(E); b[z].getWorldPosition(W);
  const la = E.distanceTo(S), lb = W.distanceTo(E); D.lerpVectors(W, T, k).sub(S); const d = clamp(D.length(), Math.abs(la - lb) + .02, (la + lb) * .995); D.normalize(); P.copy(codo).addScaledVector(D, -codo.dot(D)); if (P.lengthSq() < 1e-4) P.set(0, -1, 0); P.normalize();
  const ca = clamp((la * la + d * d - lb * lb) / (2 * la * d), -1, 1); N.copy(S).addScaledVector(D, ca * la).addScaledVector(P, Math.sqrt(1 - ca * ca) * la); const M = ARRA.v[8].copy(S).addScaledVector(D, d);
  const gira = (h, de, a_, b_) => { a.copy(a_).sub(de).normalize(); c.copy(b_).sub(de).normalize(); q.setFromUnitVectors(a, c); const p = h.parent.getWorldQuaternion(ARRA.p); h.quaternion.premultiply(p).premultiply(q).premultiply(p.invert()); h.updateWorldMatrix(false, true); };
  gira(b[x], S, E, N); b[y].getWorldPosition(E); b[z].getWorldPosition(W); gira(b[y], E, W, M);
}
// Con física: la mano del héroe sujeta la muñeca (o el tobillo) y el resto del cuerpo la sigue por su propio peso
function arrastraFisica(g, c, R_) {
  const u = c.userData, b = u.b, e = who(R_.e), h = chars[e.id], hu = h?.userData, on = e.drag === g.id && !!hu?.b?.fL; R_.gx = g.x; R_.gy = g.y; if (!on) { fisSuelta(u); u.arra = null; return; }
  const n = e.asir ?? 9, v = (x, y, z) => new V3(x, y, z), F = v(Math.cos(hu.w.dir), 0, Math.sin(hu.w.dir)), D = v(-F.z, 0, F.x), eh = h.scale.y, una_ = hu.kind === 'es' || !!hu.b.wR, manos = una_ ? [['L', -.35]] : [['L', -1], ['R', 1]], paso = e.mov ? Math.sin((hu.w.cf || 0) * 12.566) * .02 : 0, P = v(e.x, h.position.y + (.62 + paso) * eh, e.y).addScaledVector(F, .4 * eh), pun = R_.pies ? 't' : 'h', W = l => b[pun + l].getWorldPosition(v());
  if (R_.cruz === undefined) { const k = l => { const q = W(l); return (q.x - e.x) * D.x + (q.z - e.y) * D.z; }; R_.cruz = k('L') > k('R') ? 1 : 0; } const de = l => R_.cruz ? (l === 'R' ? 'L' : 'R') : l;
  if (n > .42) fisTira(u, manos.map(([l, m]) => [de(l), P.clone().addScaledVector(D, m * .13 * eh)]), R_.pies, smooth(.5, 1.05, n));
  const km = smooth(.1, .42, n); h.updateMatrixWorld(true); if (una_) { const s_ = hu.b.aR, p = s_.parent.getWorldQuaternion(ARRA.p); s_.quaternion.premultiply(p).premultiply(ARRA.q.setFromAxisAngle(ARRA.y, -1.3 * km)).premultiply(p.invert()); s_.updateMatrixWorld(true); }
  for (const [l, m] of manos) { const G = W(de(l)); G.y += .03; const fu = v(0, 0, 0).addScaledVector(D, m).addScaledVector(F, -.4); fu.y = -.5; arraMiembro(hu.b, 'a' + l, 'f' + l, 'h' + l, G, fu, km); }
}
function arrastraVista(dt) {
  for (const g of S.guards) { const c = chars[g.id], u = c?.userData; if (!u?.arra) continue; if (g.st !== 'dead' || Math.hypot(g.x - u.arra.gx, g.y - u.arra.gy) > 1.2) u.arra = null; }
  for (const e of S.elves) { const g = e.drag && who(e.drag), c = g && chars[g.id], u = c?.userData; if (!u?.b?.hip || u.arra || !u.b.fL || !c.visible) continue; /* empieza: qué extremo queda más a mano */
    c.updateMatrixWorld(true); const H_ = u.b.hip.getWorldPosition(new V3()), K = u.b.head.getWorldPosition(new V3()); u.arra = { x: H_.x, z: H_.z, yaw: 0, k: 0, sube: 0, pies: (e.x - H_.x) * (K.x - H_.x) + (e.y - H_.z) * (K.z - H_.z) < 0 ? 1 : 0, e: e.id, armas: [] }; for (const n of ['wR', 'wL']) if (u.b[n] && !(n === 'wL' && u.farol)) u.arra.armas.push([n, u.b[n].matrixWorld.clone()]); }
  for (const g of S.guards) {
    const c = chars[g.id], u = c?.userData, R_ = u?.arra; if (!R_ || !c.visible) continue; if (u.fis) { arrastraFisica(g, c, R_); continue; } const e = who(R_.e), h = chars[e.id], hu = h?.userData, on = e.drag === g.id && !!hu?.b?.fL, n = on ? e.asir ?? 9 : 0, b = u.b, v = (x, y, z) => new V3(x, y, z); R_.gx = g.x; R_.gy = g.y;
    if (on) R_.k = smooth(.42, .56, n); else R_.k = Math.max(0, R_.k - dt * 5); const sube = on ? smooth(.52, 1.05, n) : 0; R_.sube = on ? sube : Math.max(0, R_.sube - dt * 4.5);
    c.updateMatrixWorld(true); const Ar = u.farol ? [...R_.armas, ['wL', b.wL.matrixWorld.clone()]] : R_.armas, H_ = b.hip.getWorldPosition(v()), K = b.head.getWorldPosition(v()), base = c.position.clone(), a0 = Math.atan2(K.z - H_.z, K.x - H_.x), pies = R_.pies, esc = c.scale.y, lar = pies ? (b.sL.position.length() + b.tL.position.length()) * 1.03 : b.aL.position.y + b.torso.position.y + (b.fL.position.length() + b.hL.position.length()), L = lar * esc;
    // Dónde tiene las manos quien tira
    const F = v(Math.cos(hu?.w.dir ?? 0), 0, Math.sin(hu?.w.dir ?? 0)), D = v(-F.z, 0, F.x), eh = h?.scale.y || 1, suelo = c.position.y, paso = on && e.mov ? Math.sin((hu.w.cf || 0) * 12.566) * .02 : 0, una_ = hu?.kind === 'es' || !!hu?.b?.wR, manos = una_ ? [['L', -.35]] : [['L', -1], ['R', 1]], P = v(e.x, suelo + (.6 + paso) * eh, e.y).addScaledVector(F, .42 * eh);
    if (on && n > .5) { /* tira del cuerpo: solo se mueve cuando la cuerda está tensa, y se va alineando */
      const dx = R_.x - P.x, dz = R_.z - P.z, d = Math.hypot(dx, dz) || 1, t = sube, m = d > L ? (d - L) * t : 0; R_.x -= dx / d * m; R_.z -= dz / d * m; const qu = Math.atan2(P.z - R_.z, P.x - R_.x) - a0 + (pies ? Math.PI : 0); let q = Math.atan2(Math.sin(qu + R_.yaw), Math.cos(qu + R_.yaw)); R_.yaw -= q * (1 - Math.exp(-dt * (e.mov ? 7 : 5) * t)); }
    // Cuerpo: girado sobre la cadera y con el extremo cogido algo en alto
    const Q = new THREE.Quaternion().setFromAxisAngle(ARRA.y, R_.yaw); c.position.sub(H_).applyQuaternion(Q); c.position.x += R_.x; c.position.y = base.y; c.position.z += R_.z; c.quaternion.premultiply(Q);
    const an = a0 - R_.yaw, U_ = v(Math.cos(an), 0, Math.sin(an)), s = pies ? -1 : 1, al = R_.sube * (pies ? .3 : .27), piv = v(R_.x, suelo, R_.z).addScaledVector(U_, -s * (pies ? .5 : .8) * esc); if (al > .001) { const T_ = new THREE.Quaternion().setFromAxisAngle(v(-U_.z * -s, 0, U_.x * -s), -al); c.position.sub(piv).applyQuaternion(T_).add(piv); c.quaternion.premultiply(T_); }
    c.updateMatrixWorld(true); const pun = pies ? 't' : 'h', me = pies ? ['l', 's', 't'] : ['a', 'f', 'h'], W = { L: b[pun + 'L'].getWorldPosition(v()), R: b[pun + 'R'].getWorldPosition(v()) }, lado = q => (q.x - e.x) * D.x + (q.z - e.y) * D.z;
    if (R_.cruz === undefined && on) R_.cruz = lado(W.L) > lado(W.R) ? 1 : 0; /* cada mano coge lo que tiene delante */
    for (const [mano, m] of manos) { const suyo = R_.cruz ? (mano === 'R' ? 'L' : 'R') : mano, w = W[suyo], en = P.clone().addScaledVector(D, m * .15 * eh), G = w.clone().lerp(en, on ? sube : R_.sube); G.y = Math.max(G.y, suelo + .07); W['g' + mano] = [suyo, G]; }
    if (R_.k > 0) for (const [mano] of manos) { const [suyo, G] = W['g' + mano]; arraMiembro(b, me[0] + suyo, me[1] + suyo, me[2] + suyo, G, v(0, -1, 0), R_.k); W['r' + mano] = b[pun + suyo].getWorldPosition(v()); }
    for (const [n, M_] of Ar) { /* lo que soltó al caer se queda donde cayó */ const w_ = b[n]; w_.parent.updateWorldMatrix(true, false); w_.matrix.copy(w_.parent.matrixWorld).invert().multiply(M_).decompose(w_.position, w_.quaternion, w_.scale); w_.updateMatrixWorld(true); }
    if (on) { const km = smooth(.1, .42, n); h.updateMatrixWorld(true); if (una_) { /* con el arma en la diestra tira con la otra, y la hoja va hacia fuera */ const s_ = hu.b.aR, p = s_.parent.getWorldQuaternion(ARRA.p); s_.quaternion.premultiply(p).premultiply(ARRA.q.setFromAxisAngle(ARRA.y, -1.3 * km)).premultiply(p.invert()); s_.updateMatrixWorld(true); }
      for (const [mano, m] of manos) { const G = (W['r' + mano] || W['g' + mano][1]).clone(); G.y += .03; const fu = v(0, 0, 0).addScaledVector(D, m).addScaledVector(F, -.4); fu.y = -.5; arraMiembro(hu.b, 'a' + mano, 'f' + mano, 'h' + mano, G, fu, km); } }
  }
}
