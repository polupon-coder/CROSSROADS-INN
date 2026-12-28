// Los doce vecinos de la ciudad: gente corriente, sin armas. Cada cual espera a su manera, pasea, huye y se asusta.
Object.assign(FIG, { v1: 'tendera', v2: 'tratante', v3: 'tejedora', v4: 'herrero', v5: 'tintorera', v6: 'aprendiz', v7: 'anciano', v8: 'cantora', v9: 'galan', vm: 'mecanica', vk: 'cocinero', vj: 'mensajera', vp: 'cautivo', z1: 'picador', z2: 'carretillero', z3: 'porteadora', z4: 'seleccionadora', z5: 'viejo', z6: 'cautiva', p1: 'cautiva', p2: 'cautivo', p3: 'viejo', pm: 'cautivo' });
// Posturas de brazos: ángulos resueltos para que las manos lleguen a su sitio
const MANOS = {
  juntas: { aR: [-.15, 1.15, -.09], fR: [-.57], hR: [-.35, .19, .3], aL: [-.13, -1.1, .13], fL: [-.64], hL: [-.31, -.2, -.37] },
  bolsillos: { aR: [.47, .65, -.29], fR: [-.99], hR: [.45, -.31, -.04], aL: [.47, -.65, .29], fL: [-.99], hL: [.45, .31, .04] },
  cruzados: { aR: [-1.22, 1.17, .72], fR: [-1.08], hR: [-.46, -.51, .27], aL: [-1.23, -1.11, -.75], fL: [-.81], hL: [-.29, .49, -.79] },
  espalda: { aR: [.01, 1.33, .42], fR: [-.27, .02, -.05], hR: [-.49, .75, -.41], aL: [.03, -1.41, -.44], fL: [-.27, -.02, .05], hL: [-.46, -.73, .51] },
  cadera: { aR: [-.02, .16, -.07], fR: [-.15], hR: [-.06, -.05, -.03], aL: [.98, -.75, .95], fL: [-1.48], hL: [-.33, .2, .36] },
  sueltos: { aR: [.03, .1, -.09], fR: [-.2], hR: [.05], aL: [.05, -.1, .09], fL: [-.24], hL: [.05] },
  susto: { aR: [-.91, .41, .06], fR: [-1.89], hR: [-.43, 1.71, 0], aL: [-.91, -.41, -.06], fL: [-1.89], hL: [-.43, -1.71, 0] }
};
// Piernas en descanso: rectas, con el peso en una, o cruzadas por delante
const PIES = {
  firme: { lL: [-.02, .16, .03], sL: [.03], lR: [-.02, -.16, -.03], sR: [.03] },
  ancho: { lL: [-.03, .3, .12], sL: [.04], lR: [-.03, -.3, -.12], sR: [.04] },
  peso: { hip: [0, .06, -.035], lL: [-.14, .28, .1], sL: [.2], lR: [.02, -.12, .015], sR: [.02] },
  cruce: { hip: [0, -.05, .03], lL: [-.2, .1, -.15], sL: [.22], lR: [.05, -.12, .03], sR: [.0] }
};
{
  const respira = (t, v, f, y = .25) => ({ torso: [.01 + S_(t * 1.5 + f) * .018, y * .3, 0], head: [.01 + S_(t * .6 + f) * .03, y * .5 + wob(t + f * 3, .42, .19) * v, S_(t * .37 + f) * .04] });
  const vecino = (k, m, p, o = {}, x = {}) => STYLE[k] = { cr: .06, lean: .1, amp: .4, ramp: .8, sn: [.02, .1, -.32], ru: [-.2, .16, -1.45], swing: .62, tw: .16, roll: .03, bob: .018, wide: .02, fall: -1, dur: 1.5, rl: .24, vecino: 1,
    idle: t => ({ ...MANOS[m], ...PIES[p], ...respira(t, x.mira || .24, k.charCodeAt(1), x.y), ...(x.idle ? x.idle(t) : {}), c: 0 }),
    atk: [[.1, { ...MANOS.susto, torso: [-.2, .12, 0], head: [-.12, .1, .06], c: .25, step: -.35 }], [.2, { ...MANOS.susto, torso: [.2, .2, .04], head: [.18, .15, .08], c: .6, step: -.4 }], [.86, { ...MANOS.susto, torso: [.24, .22, .04], head: [.12, -.1, .08], c: .66, step: -.4 }]], ...o };
  vecino('v1', 'juntas', 'firme', { amp: .34, roll: .035 }, { idle: t => ({ head: [-.05, .3 + wob(t, .4, .2) * .25, .07] }) });
  vecino('v2', 'bolsillos', 'cruce', { amp: .44, roll: .05, sn: [.06, .1, -.25] }, { y: .4 });
  vecino('v3', 'sueltos', 'firme', { amp: .36, tw: .1 }, { y: .3, mira: .3 });
  vecino('v4', 'cruzados', 'ancho', { amp: .38, wide: .07, roll: .06, tw: .22 }, { y: .1 });
  vecino('v5', 'juntas', 'firme', { amp: .3, ramp: .6 }, { idle: t => ({ head: [-.04, .22 + wob(t, .3, .17) * .25, .1] }) });
  vecino('v6', 'bolsillos', 'cruce', { amp: .44, bob: .035, roll: .05 }, { idle: t => ({ head: [-.03, -.2 + wob(t, .6, .3) * .35, -.12], tapL: Math.max(0, S_(t * 4)) * .2 * (S_(t * .3) > .3 ? 1 : 0) }) });
  vecino('vp', 'juntas', 'firme', { cr: .2, lean: .8, amp: .2, ramp: .36, sn: [.1, .06, -.3], tw: .06, bob: .01, rl: .5 }, { idle: t => ({ torso: [.4 + S_(t * 1.1) * .025, wob(t, .2, .1) * .1, .03], head: [-.02 + S_(t * .4) * .1, wob(t, .27, .12) * .5, S_(t * .3) * .06], lL: [-.12, .2, .04], sL: [.2], lR: [-.06, -.2, -.04], sR: [.16] }) });
  vecino('v7', 'espalda', 'firme', { cr: .22, lean: .9, amp: .24, ramp: .42, sn: [.1, .06, -.3], tw: .08, bob: .01, rl: .5 }, { idle: t => ({ torso: [.42 + S_(t * 1.2) * .02, .06, 0], head: [-.2 + S_(t * .5) * .06, wob(t, .3, .14) * .4, S_(t * .3) * .05], lL: [-.1, .2, .04], sL: [.16], lR: [-.02, -.2, -.04], sR: [.1] }) });
  vecino('v8', 'sueltos', 'peso', { amp: .38, tw: .2 }, { y: -.35, mira: .35 });
  vecino('v9', 'bolsillos', 'cruce', { amp: .42, roll: .05, tw: .2 }, { y: -.3 });
  vecino('vm', 'cadera', 'peso', { amp: .46, roll: .05, tw: .24 }, { y: .3 });
  vecino('vk', 'cruzados', 'ancho', { amp: .36, wide: .09, roll: .07, bob: .03 }, { y: .15 });
  vecino('vj', 'sueltos', 'peso', { amp: .52, ramp: .98, swing: .9, tw: .26, roll: .04, bob: .03 }, { mira: .5 });
  // Esclavos de las minas: cada uno en su faena. No huyen: se encogen
  const pica = t => { const u = (t * .42) % 1, k = u < .5 ? smooth(0, .5, u) : 1 - smooth(.5, .62, u), g = u > .6 && u < .72 ? 1 : 0; return { torso: [.5 - k * .62 + g * .06, -.12 + k * .3, 0], head: [-.2 + k * .3, .1 - k * .25, 0], hip: [0, .12, 0], aR: [-.75 - k * 1.55, .1, .1], fR: [-.5 - k * .9], hR: [.3 - k * .5, 0, 0], aL: [-.95 - k * 1.3, -.55, -.35], fL: [-.45 - k * 1.05], hL: [0, 0, 0], lL: [-.42 - (1 - k) * .1, .2, .12], sL: [.42 + (1 - k) * .14], lR: [.2, -.25, -.12], sR: [.22 + (1 - k) * .1] }; };
  const quieto = { dur: 1.6, sn: [.1, .06, -.3] };
  vecino('z1', 'sueltos', 'ancho', quieto, { idle: pica }); STYLE.z1.faena = 1;
  vecino('z2', 'sueltos', 'ancho', quieto, { idle: t => ({ torso: [.34 + S_(t * 1.3) * .02, wob(t, .2, .1) * .05, 0], head: [-.1, wob(t, .3, .14) * .3, 0], aR: [-.62, 0, -.04], fR: [-.1], hR: [.5], aL: [-.62, 0, .04], fL: [-.1], hL: [.5], lL: [-.36, .1, .06], sL: [.3], lR: [.28, -.1, -.06], sR: [.16] }) }); STYLE.z2.faena = 1;
  vecino('z3', 'sueltos', 'firme', { ...quieto, lean: 1.6, cr: .2, amp: .2, ramp: .36 }, { idle: t => ({ torso: [.3 + S_(t * 1.1) * .025, wob(t, .2, .1) * .06, .02], head: [-.08, wob(t, .27, .12) * .35, 0], aR: [-.5, .5, -.2], fR: [-2.05], hR: [-.2], aL: [-.5, -.5, .2], fL: [-2.05], hL: [-.2], lL: [-.3, .15, .04], sL: [.3], lR: [.12, -.15, -.02], sR: [.16] }) });
  vecino('z4', 'sueltos', 'firme', quieto, { idle: t => ({ torso: [.16 + S_(t * 1.1) * .02, .1, 0], head: [.22 + S_(t * .4) * .06, -.05 + wob(t, .23, .11) * .15, .05], aR: [-.62, .5, .12], fR: [-1.75], hR: [-.3 + S_(t * .5) * .15, .3 + S_(t * .5) * .3, 0], aL: [-.62, -.6, -.12], fL: [-1.65], hL: [-.3], lL: [-1.5, .18, .1], sL: [1.55], lR: [.12, -.1, -.03], sR: [1.45], tR: [.5] }) }); STYLE.z4.faena = 1;
  vecino('z5', 'sueltos', 'firme', quieto, { idle: t => ({ torso: [.42 + S_(t * .9) * .025, .04, 0], head: [.42 + S_(t * .35) * .1, wob(t, .2, .1) * .12, .04], aR: [-1.12, .55, .3], fR: [-.8], hR: [.1, 0, 0], aL: [-1.12, -.55, -.3], fL: [-.75], hL: [.1], lL: [-2.15, .16, .12], sL: [1.75], lR: [-2.1, -.16, -.12], sR: [1.68] }) }); STYLE.z5.faena = 1;
  // Presos: abrazada a las rodillas, agarrado a los barrotes, sentado contra la pared. pm es un muerto
  vecino('p1', 'sueltos', 'firme', quieto, { idle: t => ({ torso: [.62 + S_(t * .8) * .03, wob(t, .12, .07) * .05, 0], head: [.34 + S_(t * .27) * .16, wob(t, .19, .09) * .3, .05], aR: [-1.15, .42, .12], fR: [-.95], hR: [.1], aL: [-1.15, -.42, -.12], fL: [-.95], hL: [.1], lL: [-2.38, .14, .06], sL: [2.22], lR: [-2.34, -.14, -.06], sR: [2.2] }) }); STYLE.p1.faena = 1;
  vecino('p2', 'sueltos', 'firme', quieto, { idle: t => ({ torso: [.16 + S_(t * 1.1) * .02, wob(t, .2, .1) * .05, .03], head: [.1 + S_(t * .31) * .1, wob(t, .26, .12) * .4, .05], aR: [-1.3, .12, -.02], fR: [-.72], hR: [-.35], aL: [-1.16, -.1, .02], fL: [-.62], hL: [-.35], lL: [-.16, .14, .05], sL: [.22], lR: [.1, -.12, -.03], sR: [.12] }) }); STYLE.p2.faena = 1;
  vecino('p3', 'sueltos', 'firme', quieto, { idle: t => ({ torso: [-.2 + S_(t * .9) * .025, .06, .04], head: [.42 + S_(t * .23) * .14, .1 + wob(t, .15, .08) * .3, .12], aR: [-.62, .1, -.22], fR: [-.42], hR: [.1], aL: [-1.0, -.2, .1], fL: [-.5], hL: [.3], lL: [-2.3, .16, .1], sL: [2.1], lR: [-1.5, -.2, -.12], sR: [.12] }) }); STYLE.p3.faena = 1;
  vecino('pm', 'sueltos', 'firme', quieto); STYLE.pm.faena = 1;
  vecino('z6', 'juntas', 'firme', { ...quieto, amp: .26, ramp: .5 }, { idle: t => ({ torso: [.1 + S_(t * 1.1) * .02, 0, 0], head: [.2 + S_(t * .4) * .06, -.12 + wob(t, .22, .1) * .3, .06], aR: [-.42, .75, .06], fR: [-.5], hR: [-.1, .1, .1], aL: [-.42, -.75, -.06], fL: [-.5], hL: [-.1, -.1, -.1] }) });
}
