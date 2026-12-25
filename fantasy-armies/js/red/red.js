// Conexión con el servidor de salas (WebSocket). El servidor solo reenvía mensajes: los del anfitrión a los
// invitados (a todos o a uno, con «a: plaza») y los de cada invitado al anfitrión (con «de: plaza»).
export function direccionServidor() {
  let guardada = '';
  try { guardada = localStorage.getItem('fa_servidor') || ''; } catch (e) {}
  if (guardada) return aWs(guardada);
  // fuera de nuestro propio servidor (itch.io y otras webs de juegos) se usa el servidor de salas oficial
  if (!/(^|\.)workers\.dev$|onrender\.com$|^localhost$|^127\.|^192\.168\./.test(location.hostname)) return 'wss://crossroads-inn.polupon.workers.dev/fantasy-armies/ws';
  return (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + location.pathname.replace(/[^/]*$/, '') + 'ws';
}
export function guardarServidor(url) { try { if (url) localStorage.setItem('fa_servidor', url); else localStorage.removeItem('fa_servidor'); } catch (e) {} }
function aWs(u) {
  u = u.trim().replace(/\/+$/, '');
  if (!/^wss?:\/\//.test(u)) u = u.replace(/^http/, 'ws');
  if (!/^wss?:\/\//.test(u)) u = 'wss://' + u;
  return /\/ws$/.test(u) ? u : u + '/ws';
}

export class Red {
  constructor() { this.oyentes = {}; this.ws = null; this.rol = null; this.codigo = null; }
  on(t, fn) { (this.oyentes[t] ||= []).push(fn); return this; }
  off(t) { delete this.oyentes[t]; }
  emitir(t, d) { for (const fn of this.oyentes[t] || []) fn(d); for (const fn of this.oyentes['*'] || []) fn(d); }
  conectar() {
    return new Promise((ok, mal) => {
      let ws;
      try { ws = new WebSocket(direccionServidor()); } catch (e) { return mal(e); }
      const t = setTimeout(() => { ws.close(); mal(new Error('El servidor no responde.')); }, 9000);
      ws.onopen = () => { clearTimeout(t); this.ws = ws; clearInterval(this.latido); this.latido = setInterval(() => this.enviar({ t: 'ping' }), 30000); ok(this); };
      ws.onerror = () => { clearTimeout(t); mal(new Error('No se pudo conectar con el servidor de partidas en línea.')); };
      ws.onclose = () => { clearInterval(this.latido); this.ws = null; this.emitir('cerrada', {}); };
      ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (er) { return; } if (m.t === 'pong') return; this.emitir(m.t, m); };
    });
  }
  enviar(o) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(o)); }
  get abierta() { return !!(this.ws && this.ws.readyState === 1); }
  crearSala(plazas = 6) { this.rol = 'anfitrion'; return new Promise(ok => { this.on('sala', m => { this.codigo = m.codigo; ok(m.codigo); }); this.enviar({ t: 'crear', plazas }); }); }
  unirse(codigo) {
    this.rol = 'invitado';
    return new Promise((ok, mal) => {
      this.on('unido', m => { this.codigo = m.codigo; this.plaza = m.plaza || 1; ok(m.codigo); });
      this.on('error', m => mal(new Error(m.texto)));
      this.enviar({ t: 'unirse', codigo });
    });
  }
  cerrar() { try { this.enviar({ t: 'salir' }); this.ws && this.ws.close(); } catch (e) {} this.ws = null; }
}
