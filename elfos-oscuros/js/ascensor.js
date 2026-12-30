// Ascensores: plataformas que suben y bajan entre dos alturas. NIV.ascensores: [{ id, x0, y0, x1, y1, bajo, alto, z: altura de partida }]
// El suelo de sus casillas (FL) sale siempre de S.asc: mientras no está a la altura de un borde, por ahí no se pasa
const ASC = { ve: .95, espera: 7 };
const ascNuevo = () => Object.fromEntries((NIV.ascensores || []).map(A => [A.id, { z: A.z, va: null, esp: 0 }]));
const ascDentro = (A, e, m = 0) => e.x > A.x0 - m && e.x < A.x1 + 1 + m && e.y > A.y0 - m && e.y < A.y1 + 1 + m;
// En marcha con alguien encima: nadie se baja hasta que llegue
function ascLleva(e) { return (NIV.ascensores || []).some(A => S.asc?.[A.id]?.va != null && ascDentro(A, e)); }
const ascFalta = (A, e) => e.aux && !e.cap && e.hp > 0 && !ascDentro(A, e, -.1);
// c.nivel: palanca de llamada desde un borde; sin él, la palanca que va en la propia plataforma
function ascensor(e, c) {
  const A = NIV.ascensores.find(q => q.id === c.asc), s = S.asc[c.asc]; if (s.va != null || s.esp) return;
  const a = c.nivel ?? (Math.abs(s.z - A.bajo) < .1 ? A.alto : A.bajo); if (Math.abs(a - s.z) < .05) return; hooks.sound('trinquete');
  if (c.nivel === undefined) { s.esp = ASC.espera; s.a = a; } else { s.va = a; hooks.say('El ascensor viene'); } noise(e.x, e.y, 5);
}
function ascPaso(dt) {
  if (!NIV.ascensores) return; S.asc ||= ascNuevo();
  for (const A of NIV.ascensores) {
    const s = S.asc[A.id]; if (s.esp) { s.esp -= dt; if (!ascDentro(A, jefe())) s.esp = 0; else if (s.esp <= 0 || !S.elves.some(e => ascFalta(A, e))) { s.esp = 0; s.va = s.a; hooks.sound('asc'); } }
    if (s.va != null) { const d = s.va - s.z, p = ASC.ve * dt * clamp(Math.min(Math.abs(d) * 3 + .25, 1), 0, 1); s.ru = (s.ru || 0) - dt; if (s.ru <= 0) { s.ru = .55; hooks.sound('cadena'); } if (Math.abs(d) <= p) { s.z = s.va; s.va = null; hooks.sound('tope'); } else s.z += Math.sign(d) * p; }
    for (let y = A.y0; y <= A.y1; y++) for (let x = A.x0; x <= A.x1; x++) FL[y * W + x - WX] = s.z;
    if (s.va != null) for (const L of [S.elves, S.guards]) for (const e of L) if (e.st !== 'off' && !e.high && ascDentro(A, e)) { e.z = s.z; e.path = null; if (e.order && e.order.k !== 'forzar') e.order = null; }
  }
  for (const c of S.cosas) if (c.asc) { const s = S.asc[c.asc]; c.hecho = s.va != null || s.esp > 0 || c.nivel !== undefined && Math.abs(s.z - c.nivel) < .05; }
}
// Quien va de acompañante se sube en cuanto se lo piden, y se coloca sin estorbar
function aborda(e, dt) {
  const A = (NIV.ascensores || []).find(q => S.asc?.[q.id]?.esp > 0); if (!A || !ascFalta(A, e)) return false; const k = S.elves.filter(q => q.aux && !q.cap).indexOf(e), x = (A.x0 + A.x1 + 1) / 2 + [-.75, .75, 0, -.75][k % 4], y = (A.y0 + A.y1 + 1) / 2 + [.55, .55, -.8, -.6][k % 4];
  if ((e.rp = (e.rp || 0) - dt) <= 0 || !e.path) { e.rp = .4; e.path = findPath(e, x, y); } if (!e.path) return false; e.run = true; follow(e, 4.2, dt); return true;
}
