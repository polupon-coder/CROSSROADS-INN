// Escenas en vídeo dentro de la partida: el tiempo ya está parado por la conversación; las frases esperan a que el personaje se asome
const ESCENAS = { nyra: { v: '#ev', habla: 4.5 }, malvek: { v: '#em', habla: .9 } }, vistas = new Set();
function cine(id) {
  const E = ESCENAS[id], v = $(E.v); if (vistas.has(id) || calma() || !v || !v.pedido) return; vistas.add(id);
  const D = S.dial, C = cine.on = { id, hecho: 0 }; UI.cine = 2; UI.tapa = true; /* el 3D se queda quieto debajo y el vídeo entra sin tirones */ hooks.calla(); document.body.classList.add('escena');
  // Empieza a hablar: vuelve a salir la primera frase, ahora sobre el vídeo
  C.habla = () => { if (UI.cine !== 2) return; UI.cine = 1; if (S.dial && S.dial === D) frase(); };
  C.fin = () => { if (C.hecho) return; C.hecho = 1; clearInterval(r); clearTimeout(q); v.onended = null; UI.tapa = false; C.habla(); UI.cine = 0; cine.on = null; document.body.classList.remove('escena'); v.classList.remove('ve'); setTimeout(() => { if (!cine.on) v.pause(); }, 800); };
  const r = setInterval(() => { if (S.mode !== 'play' || S.dial !== D && UI.cine === 2) return C.fin(); const t = v.currentTime; if (t > .02) v.classList.add('ve'); if (t >= E.habla) C.habla(); if (v.duration && t > v.duration - .15) C.fin(); }, 50), q = setTimeout(() => { if (!(v.currentTime > .05)) C.fin(); }, 3500);
  v.onended = C.fin; v.volume = .6; v.muted = UI.mute; try { v.currentTime = 0; } catch { }
  v.pedido.then(() => v.play()).catch(() => { v.muted = true; return v.play(); }).catch(C.fin);
}
// Un toque: antes de que hable, salta el vídeo; después, pasa a la frase siguiente
function cineToca() { if (UI.cine === 2) cine.on?.fin(); else if (S.dial) sigueCharla(); }
hooks.cine = cine;
