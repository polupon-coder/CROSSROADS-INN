// CROSSROADS INN en Cloudflare: los archivos estáticos los sirve Cloudflare directamente (gratis y sin límite
// de ancho de banda). Este Worker solo atiende /fantasy-armies/ws, el enlace de las partidas en línea, con un
// Durable Object que reenvía los mensajes entre los dos jugadores de cada sala (mismo protocolo que servidor.js).
import { DurableObject } from 'cloudflare:workers';

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/fantasy-armies/ws' || url.pathname === '/ws') {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('Se esperaba WebSocket', { status: 426 });
      return env.SALAS.get(env.SALAS.idFromName('global')).fetch(req);
    }
    if (url.pathname === '/salud' || url.pathname === '/fantasy-armies/salud') return new Response('ok');
    return env.ASSETS.fetch(req);
  },
};

const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export class Salas extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    // latido del cliente sin despertar al objeto
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('{"t":"ping"}', '{"t":"pong"}'));
  }
  async fetch() {
    const [cliente, servidor] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(servidor);
    servidor.serializeAttachment({ sala: null, rol: null });
    return new Response(null, { status: 101, webSocket: cliente });
  }
  datos(ws) { return ws.deserializeAttachment() || {}; }
  buscar(sala, rol) { return this.ctx.getWebSockets().find(w => { const d = this.datos(w); return d.sala === sala && d.rol === rol; }); }
  json(ws, o) { if (ws) try { ws.send(JSON.stringify(o)); } catch (e) {} }
  nuevoCodigo() {
    const usados = new Set(this.ctx.getWebSockets().map(w => this.datos(w).sala));
    let k; do { k = ''; for (let i = 0; i < 5; i++) k += LETRAS[crypto.getRandomValues(new Uint32Array(1))[0] % LETRAS.length]; } while (usados.has(k));
    return k;
  }
  async webSocketMessage(ws, txt) {
    if (typeof txt !== 'string') txt = new TextDecoder().decode(txt);
    let m; try { m = JSON.parse(txt); } catch (e) { return; }
    if (m.t === 'crear') {
      this.salir(ws);
      const codigo = this.nuevoCodigo();
      ws.serializeAttachment({ sala: codigo, rol: 'anfitrion' });
      return this.json(ws, { t: 'sala', codigo });
    }
    if (m.t === 'unirse') {
      const codigo = String(m.codigo || '').toUpperCase().trim();
      const anf = this.buscar(codigo, 'anfitrion');
      if (!anf) return this.json(ws, { t: 'error', texto: 'No existe ninguna sala con ese código.' });
      if (this.buscar(codigo, 'invitado')) return this.json(ws, { t: 'error', texto: 'La sala ya está completa.' });
      this.salir(ws);
      ws.serializeAttachment({ sala: codigo, rol: 'invitado' });
      this.json(ws, { t: 'unido', codigo });
      return this.json(anf, { t: 'rival', conectado: true });
    }
    if (m.t === 'salir') return this.salir(ws);
    const d = this.datos(ws);
    if (!d.sala) return;
    const otro = this.buscar(d.sala, d.rol === 'anfitrion' ? 'invitado' : 'anfitrion');
    if (otro) try { otro.send(txt); } catch (e) {}
  }
  salir(ws) {
    const d = this.datos(ws);
    if (d.sala) {
      const otro = this.buscar(d.sala, d.rol === 'anfitrion' ? 'invitado' : 'anfitrion');
      this.json(otro, { t: 'rival', conectado: false });
      if (d.rol === 'anfitrion' && otro) otro.serializeAttachment({ sala: null, rol: null });
    }
    try { ws.serializeAttachment({ sala: null, rol: null }); } catch (e) {}
  }
  async webSocketClose(ws) { this.salir(ws); try { ws.close(1000); } catch (e) {} }
  async webSocketError(ws) { this.salir(ws); }
}
