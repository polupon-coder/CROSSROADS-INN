// Lo que exige a los tres: trampas explosivas de Malvek, tiros de Nyra y campeones que solo Draek puede vencer. Y los monstruos de las grutas.
// cu: cuerpo que sobresale; bi: bicho (no llama a nadie ni mira cadáveres); ciego: solo oye; duro: golpes que aguanta en duelo; coraza: solo la rompe una explosión
const BICHOS = {
  ra: { bi: 1, cu: .5, R: 5.6, near: 3.6, fov: .8, oido: 6, sp: 1.02 }, co: { bi: 1, cu: .35, R: 4.4, near: 3.4, fov: .7, oido: 3.2, sp: .7 },
  pt: { bi: 1, cu: .5, R: 7.5, near: 4.2, fov: .5, oido: 5.5, sp: 1.15 }, lg: { bi: 1, cu: .5, R: 6, near: 3.8, fov: .6, oido: 4.5, sp: .95 }, eb: { bi: 1, cu: .6, R: 4.5, near: 3.4, fov: .6, oido: 4, sp: .7 }, mu: { bi: 1, ciego: 1, cu: .15, R: .1, near: 0, oido: 6.5, sp: 1.1 }, bs: { bi: 1, cu: .8, R: 9, near: 5.5, fov: .7, oido: 7, sp: .82, duro: 4, coraza: 3 },
  mt: { bi: 1, ciego: 1, cu: .1, R: .1, near: 0, oido: 6, sp: .74 }, gp: { bi: 1, inmune: 1, cu: .6, R: 9, near: 5.6, fov: .6, oido: 6.5, sp: .74 }
};
const enSuelo = k => k === 'humo' || k === 'trampa' || k === 'paso', relojDe = (e, k) => k === e.skill2 ? 'cd2' : 'cd';
const MINA = { r: 2.8, onda: 3.2, cebo: 2, mecha: .5, max: 3, dura: 10 };   /* salta si pasan a menos de `cebo`; dura diez segundos */
// Revienta en un punto: abate a quien pille a la vista, resquebraja corazas y atrae a los demás
function explota(x, y, r = MINA.r) {
  FX.push({ k: 'boom', x, y, z: FL[ix(x, y)], r }); hooks.sound('boom'); hooks.golpe?.(1);
  for (const g of S.guards) { const d = hyp(g.x - x, g.y - y); if (!vivo_(g) || g.high || d > r + (g.cu || 0) || (d > .8 && !clear(x, y, g.x, g.y, true))) continue; suelta(g.id); if (g.inmune) { if (g.st !== 'alza') { aturde(g, 6); encaja(g, { x, y }, 1.6); hooks.say('El guardián se tambalea'); } continue; }
    if (g.coraza > 0) { g.coraza--; aturde(g, 2.6); encaja(g, { x, y }, 1.5, 3); hooks.say(g.coraza ? `La coraza se resquebraja. ${g.coraza === 1 ? 'Una vez más' : 'Aún aguanta'}` : 'Malvek: «¡Sin coraza! ¡Ahora, Draek!»'); } else if (g.duro > 2) { g.duro -= 2; aturde(g, 2.6); encaja(g, { x, y }, 1.6, 3); } else { kill(g); g.fall = Math.atan2(g.y - y, g.x - x); } }
  rompe(x, y, r + .4); noise(x, y, 10, 1);
}
// Rompe barriles y cajas a la vista. ruido: hasta dónde se oye
function rompe(x, y, r, ruido) { let n = 0; ROMPE.forEach((c, i) => { if (S.rotos?.[i] || hyp(c.x - x, c.y - y) > r || !clear(x, y, c.x, c.y, true)) return; (S.rotos ||= {})[i] = 1; n++; FX.push({ k: 'roto', x: c.x, y: c.y, z: FL[c.c[1] * W + c.c[0] - WX], a: Math.atan2(c.y - y, c.x - x) }); }); if (n && ruido) { hooks.sound('rompe'); noise(x, y, ruido); } return n; }
function aturde(g, t) { g.st = 'stun'; g.t = t; g.path = null; g.det = 0; g.tos = 0; }
function stepMinas(dt) {
  for (const m of S.minas) { m.t += dt; if (m.t < .9) continue; if (m.f) { if ((m.f += dt) > MINA.mecha) { m.fin = 1; explota(m.x, m.y, MINA.onda); } } else if (S.guards.some(g => awake(g) && !g.high && hyp(g.x - m.x, g.y - m.y) < MINA.cebo + (g.cu || 0) * .6 && clear(m.x, m.y, g.x, g.y, true))) { m.f = 1e-3; hooks.sound('mina'); } else if (m.t > MINA.dura) { m.fin = 1; FX.push({ k: 'chispas', x: m.x, y: m.y, z: FL[ix(m.x, m.y)] + .15, n: 7, suelo: FL[ix(m.x, m.y)] + .03 }); hooks.say('La trampa se ha apagado'); } } if (S.minas.some(m => m.fin)) S.minas = S.minas.filter(m => !m.fin);
  for (const m of S.mechas) if ((m.t -= dt) <= 0) { m.fin = 1; if (m.reja) S.rejas[m.reja] = true; explota(m.x, m.y, m.r || 3); if (m.dice) hooks.say(m.dice); } if (S.mechas.some(m => m.fin)) S.mechas = S.mechas.filter(m => !m.fin);
  // Quien pasa un buen rato sin pelear recupera el aliento
  if (NIV.cura && !S.guards.some(g => g.st === 'alert')) for (const e of S.elves) if (e.hp > 0 && e.hp < 3 && S.t - (e.ult || 0) > NIV.cura) { e.hp++; e.ult = S.t; }
}
// Si alcanzan a Nyra o a Malvek, Draek se pone delante
function relevo(e, g) { const d = S.elves[0]; if (!NIV.trio || !g.duro || e === d || d.cap || d.hp <= 0 || dist(d, e) > 8) return false; for (const q of [e, d]) { q.order = q.path = q.drag = q.cola = q.coge = null; q.run = false; q.rp = 0; } S.lid = d.duo = e.duo = null; e.aux = true; d.aux = false; g.tgt = d.id; g.tx = d.x; g.ty = d.y; d.order = { k: 'kill', t: g.id }; hooks.say('Draek se pone delante'); return true; }
// Campeones y corazas: ni la daga ni la sorpresa bastan
// Los que acuden a la alarma vienen prevenidos: de frente paran la daga, la danza y el paso de sombra. Queda huir, esconderse, las trampas o la espalda
const prevenido = g => !!g.fuerte && (g.st === 'alert' || g.st === 'search');
function aguanta(e, g, k) {
  if (prevenido(g) && (k === 'dagger' || k === 'chain' || k === 'sombra')) { if (k === 'dagger') { golpe_(e, 'lanza'); FX.push({ k: 'bolt', x: e.x, y: e.y, z: e.z + 1.2, X: g.x, Y: g.y, Z: g.z + 1.1, d: .14, c: 0 }); } if (SKILLS[k]) e[relojDe(e, k)] = SKILLS[k].cd / 2; gest(g, 'para'); choca(e, g); hooks.say('Lo ha parado. Estos vienen preparados', 1); if (g.st !== 'alert') alarm(g, e); if (k !== 'dagger' && dist(e, g) < 1.9) lucha(e, g); else e.act = .3; return true; }
  if (!g.duro && !(g.coraza > 0) && !g.inmune) return false; e.dir = to(e, g); const lejos = k === 'dagger' || k === 'chain'; if (g.inmune) { if (k === 'dagger') e.cd = SKILLS.dagger.cd / 2; choca(e, g); hooks.say('La piedra no siente el acero', 1); if (g.st !== 'stun') lejos ? suspect(g, e.x, e.y) : alarm(g, e); return true; }
  if (g.coraza > 0 || lejos) { if (k === 'dagger') { e.cd = SKILLS.dagger.cd / 2; golpe_(e, 'lanza'); FX.push({ k: 'bolt', x: e.x, y: e.y, z: e.z + 1.2, X: g.x, Y: g.y, Z: g.z + 1.1, d: .14, c: 0 }); } choca(e, g); hooks.say(g.coraza > 0 ? 'El cristal no cede: hay que reventarlo' : k === 'dagger' ? 'La daga rebota en su armadura' : 'Su armadura aguanta. Tendrá que ser en duelo', 1); if (k !== 'dagger') { e.act = .3; if (g.st !== 'stun') alarm(g, e); } else if (awake(g)) suspect(g, e.x, e.y); return true; }
  if (e.id !== 'es') { hooks.say('Solo Draek puede vencer a ese', 1); return true; } Object.assign(g, { st: 'alert', det: 1, tgt: e.id, tx: e.x, ty: e.y, shout: 0, path: null, t: 0, wt: 0, hit: .8 }); lucha(e, g); return true;
}
