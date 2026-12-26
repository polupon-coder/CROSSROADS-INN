// Botón pequeño en la pantalla de inicio para poner el icono del juego en el móvil. Solo en el portal; desaparece al abrirlo desde el icono.
(() => {
  const n = navigator, $ = s => document.querySelector(s);
  if ('serviceWorker' in n) n.serviceWorker.register('sw-app.js').catch(() => {});
  if (matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches || n.standalone) return;
  const ios = /iphone|ipad|ipod/i.test(n.userAgent) || n.platform === 'MacIntel' && n.maxTouchPoints > 1, android = /android/i.test(n.userAgent);
  let aviso = null, b = null, pista = null;
  document.head.insertAdjacentHTML('beforeend', `<style>#app{position:absolute;z-index:2;right:calc(12px + var(--sr));top:calc(12px + var(--st))}#app svg{width:21px;height:21px}#app::after{inset:-8px}
#pista{position:absolute;z-index:2;right:calc(62px + var(--sr));top:calc(10px + var(--st));max-width:min(300px,60%);padding:10px 14px;border:1px solid #b98d72;border-radius:6px;background:#15111fee;color:var(--bone);font-size:16px;line-height:1.35;text-align:left}#pista b{color:var(--teal);font-weight:700}</style>`);
  const pon = () => {
    if (b) return; b = document.createElement('button'); b.id = 'app'; b.className = 'mini'; b.title = 'Poner el icono en el móvil'; b.setAttribute('aria-label', b.title);
    b.innerHTML = '<i><svg viewBox="0 0 24 24"><path d="M12 3v11M7.500 10l4.500 4.500 4.500-4.500M4.500 16v4.500h15V16"/></svg></i>';
    b.onclick = async e => {
      e.stopPropagation(); if (pista) { pista.remove(); pista = null; return; }
      if (aviso) { const a = aviso; aviso = null; a.prompt(); if ((await a.userChoice).outcome === 'accepted') quita(); return; }
      pista = document.createElement('div'); pista.id = 'pista'; pista.setAttribute('role', 'status'); pista.onclick = e => e.stopPropagation();
      pista.innerHTML = ios ? 'Toca <b>Compartir</b> y luego <b>Añadir a pantalla de inicio</b>.' : 'Abre el menú <b>⋮</b> del navegador y toca <b>Añadir a pantalla de inicio</b> o <b>Instalar aplicación</b>.'; $('#brief').append(pista);
    };
    $('#brief').append(b);
  }, quita = () => { b?.remove(); pista?.remove(); };
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); aviso = e; pon(); });
  addEventListener('appinstalled', quita);
  if (ios || android) pon();
})();
