// Instalar el juego como app (pantalla completa, con icono en el móvil).
// Añade el manifiesto si falta, registra un service worker mínimo y muestra un botón «Instalar app»
// mientras no se esté usando ya como app.
(function () {
  var d = document, n = navigator;
  var guion = d.currentScript;
  var base = guion && guion.src ? guion.src.replace(/[^/]*(\?.*)?$/, '') : '/';
  var app = matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches || n.standalone === true;
  var en = !/^es|^ca|^gl|^eu/i.test(n.language || 'es');

  function meta(nombre, valor) { if (d.querySelector('meta[name="' + nombre + '"]')) return; var m = d.createElement('meta'); m.name = nombre; m.content = valor; d.head.appendChild(m); }
  function enlace(rel, href) { if (d.querySelector('link[rel="' + rel + '"]')) return; var l = d.createElement('link'); l.rel = rel; l.href = href; d.head.appendChild(l); }
  enlace('manifest', base + 'manifest-app.webmanifest');
  enlace('apple-touch-icon', base + 'icono-app-192.png');
  meta('mobile-web-app-capable', 'yes');
  meta('apple-mobile-web-app-capable', 'yes');
  meta('apple-mobile-web-app-status-bar-style', 'black-translucent');
  if ('serviceWorker' in n) n.serviceWorker.register(base + 'sw-app.js').catch(function () {});
  if (app) return;

  var aviso = null, boton = null;
  var ios = /iphone|ipad|ipod/i.test(n.userAgent) || (n.platform === 'MacIntel' && n.maxTouchPoints > 1);
  var android = /android/i.test(n.userAgent);
  var estilo = 'position:absolute;z-index:2;left:16px;font:inherit;font-size:15px;color:var(--texto,#f6e7c1);background:rgba(20,14,9,.92);border:1px solid var(--borde,#5a4a37);border-radius:6px;box-shadow:0 2px 8px rgba(0,0,0,.4);';

  // En el portal: botón pequeño, solo icono, arriba a la izquierda (estilo en index.html, clase .instalar)
  function mostrar() {
    if (boton || app) return;
    boton = d.createElement('button');
    boton.type = 'button';
    boton.className = 'instalar';
    boton.title = en ? 'Install app' : 'Instalar app';
    boton.setAttribute('aria-label', boton.title);
    boton.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M6 10l6 6 6-6M4 21h16"/></svg>';
    boton.addEventListener('click', function (e) {
      e.stopPropagation();
      if (aviso) { aviso.prompt(); aviso.userChoice.then(function (r) { aviso = null; if (r && r.outcome === 'accepted') quitar(); }); }
      else ayuda();
    });
    d.body.appendChild(boton);
  }
  function quitar() { if (boton) { boton.remove(); boton = null; } }
  function ayuda() {
    var c = d.createElement('div');
    c.setAttribute('style', estilo + 'top:54px;padding:8px 12px;display:flex;align-items:center;gap:10px;white-space:nowrap;');
    c.innerHTML = (ios ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 12v8h14v-8"/></svg>'
        : '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>') +
      '<span style="color:var(--oro,#d9b26a)">→</span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/></svg>' +
      '<span>' + (d.documentElement.lang === 'en' ? (ios ? 'Add to Home Screen' : 'Install app') : (ios ? 'Añadir a pantalla de inicio' : 'Instalar aplicación')) + '</span>';
    d.body.appendChild(c);
    setTimeout(function () { c.remove(); }, 6000);
    c.addEventListener('click', function () { c.remove(); });
  }
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); aviso = e; if (d.body) mostrar(); else addEventListener('DOMContentLoaded', mostrar); });
  addEventListener('appinstalled', function () { app = true; quitar(); });
  // En Android el navegador no siempre ofrece la instalación (p. ej. tras rechazarla): el botón sale igual y, sin aviso, muestra cómo hacerlo desde el menú
  if (ios || android) { if (d.body) mostrar(); else addEventListener('DOMContentLoaded', mostrar); }
})();
