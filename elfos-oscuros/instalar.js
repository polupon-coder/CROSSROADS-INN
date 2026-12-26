// Botón pequeño en la pantalla de inicio para poner el icono del juego en el móvil. Solo en el portal; sale siempre, menos al abrir el juego desde su propio icono (?app).
(() => {
  const n = navigator, $ = s => document.querySelector(s);
  if ('serviceWorker' in n) n.serviceWorker.register('sw-app.js').catch(() => {});
  // Como app puede ser la nuestra o la del portal, que abre dentro todas sus carpetas: en esa no se puede instalar y hay que salir al navegador
  const app = n.standalone === true || ['fullscreen', 'standalone', 'minimal-ui'].some(m => matchMedia(`(display-mode: ${m})`).matches);
  if (/[?&]app\b/.test(location.search)) return;
  const ios = /iphone|ipad|ipod/i.test(n.userAgent) || n.platform === 'MacIntel' && n.maxTouchPoints > 1, android = /android/i.test(n.userAgent);
  let aviso = null, b = null, pista = null;
  document.head.insertAdjacentHTML('beforeend', `<style>#app{position:absolute;z-index:2;right:calc(12px + var(--sr));top:calc(12px + var(--st))}body #app{width:52px;height:48px;color:var(--teal);filter:drop-shadow(0 0 10px #5fe0cc55)}#app svg{width:27px;height:27px}#app::after{inset:-8px}
#pista{position:absolute;z-index:2;right:calc(76px + var(--sr));top:calc(10px + var(--st));max-width:min(300px,60%);padding:10px 14px;border:1px solid #b98d72;border-radius:6px;background:#15111fee;color:var(--bone);font-size:16px;line-height:1.35;text-align:left}#copia{margin:6px 0;padding:9px 12px;border:1px solid var(--teal);border-radius:5px;color:var(--teal);font:inherit;font-weight:700}#copia.ok{background:#5fe0cc22}#pista b{color:var(--teal);font-weight:700}</style>`);
  const pon = () => {
    if (b) return; b = document.createElement('button'); b.id = 'app'; b.className = 'mini'; b.title = 'Poner el icono en el móvil'; b.setAttribute('aria-label', b.title);
    b.innerHTML = '<i><svg viewBox="0 0 24 24"><path d="M12 3v11M7.500 10l4.500 4.500 4.500-4.500M4.500 16v4.500h15V16"/></svg></i>';
    b.onclick = async e => {
      e.stopPropagation(); if (pista) { pista.remove(); pista = null; return; }
      if (aviso) { const a = aviso; aviso = null; a.prompt(); if ((await a.userChoice).outcome === 'accepted') quita(); return; }
      pista = document.createElement('div'); pista.id = 'pista'; pista.setAttribute('role', 'status'); pista.onclick = e => e.stopPropagation();
      const casa = 'https://' + location.host + location.pathname;
      pista.innerHTML = app && ios ? 'Abre esta dirección en <b>Safari</b>: ' + casa : app && android ? 'Estás dentro de la app de la Posada. Para poner el icono:<br><button id="copia">1. Copiar la dirección</button><br>2. Abre <b>Chrome</b> y pégala arriba.<br>3. Toca allí este mismo botón.' : !ios && !android ? 'Abre esta misma dirección en el móvil, o usa <b>Instalar</b> en el menú del navegador.' : ios ? 'Toca <b>Compartir</b> y luego <b>Añadir a pantalla de inicio</b>.' : 'Abre el menú <b>⋮</b> del navegador y toca <b>Añadir a pantalla de inicio</b> o <b>Instalar aplicación</b>.'; $('#brief').append(pista);
      // Dentro de una app, Chrome no deja saltar al navegador con un enlace: se copia la dirección y se pega a mano
      const c = pista.querySelector('#copia'); if (c) c.onclick = async e => { e.stopPropagation(); try { await n.clipboard.writeText(casa); } catch { const t = document.createElement('textarea'); t.value = casa; pista.append(t); t.select(); document.execCommand('copy'); t.remove(); } c.textContent = '1. Dirección copiada'; c.className = 'ok'; };
    };
    $('#brief').append(b);
  }, quita = () => { b?.remove(); pista?.remove(); };
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); aviso = e; pon(); });
  addEventListener('appinstalled', quita);
  pon();
})();
