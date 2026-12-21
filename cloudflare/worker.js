// CROSSROADS INN en Cloudflare. Los archivos estáticos los sirve Cloudflare directamente (gratis y sin
// límite de ancho de banda). Este Worker atiende lo que no es un archivo:
//  · /fantasy-armies/ws: enlace de las partidas en línea de FANTASY ARMIES (Durable Object Salas).
//  · Los juegos con servidor propio (PIRATAS, HÉROES, ESCUELA DE MAGIA, REGIUM, IMPERIO, MANA,
//    BOSQUE ENCANTADO): cada uno corre su servidor de siempre, sin cambios, dentro de su Durable
//    Object, gracias a las piezas de cloudflare/compat (Socket.IO, express, http y fs mínimos).
//    Sus páginas están en la carpeta pública de cada juego (public/, dist/client/…).
import { DurableObject } from 'cloudflare:workers';
import { als } from './compat/contexto.js';
import { atender } from './compat/http.js';
import LISTADOS from './generado/listados.js';

// carpeta: { clase del Durable Object, carpeta pública dentro de la del juego, cómo se carga su servidor }
const JUEGOS = {
  piratas: { clase: 'PIRATAS', publico: 'public', cargar: () => require('../piratas/src/server.js') },
  heroes: { clase: 'HEROES', publico: 'public', cargar: () => require('../heroes/src/server.js') },
  'escuela-de-magia': { clase: 'ESCUELA', publico: 'public', cargar: () => require('../escuela-de-magia/src/server.js') },
  regium: { clase: 'REGIUM', publico: 'dist/client', cargar: () => import('../regium/src/server/index.ts') },
  imperio: { clase: 'IMPERIO', publico: 'dist/client', cargar: () => import('../imperio/src/server/index.ts') },
  mana: { clase: 'MANA', publico: 'sitio', cargar: () => require('../mana/servidor/servidor.js'), archivos: { '/jugar.html': '', '/jugar-en.html': '' } },
  'bosque-encantado': { clase: 'BOSQUE', publico: 'publico', cargar: () => require('../bosque-encantado/servidor.js') },
};

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/fantasy-armies/ws' || url.pathname === '/ws') {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('Se esperaba WebSocket', { status: 426 });
      return env.SALAS.get(env.SALAS.idFromName('global')).fetch(req);
    }
    if (url.pathname === '/salud' || url.pathname === '/fantasy-armies/salud') return new Response('ok');
    const [, carpeta, ...resto] = url.pathname.split('/');
    const j = JUEGOS[carpeta];
    if (!j) return env.ASSETS.fetch(req);
    if (resto.length === 0) return Response.redirect(`${url.origin}/${carpeta}/${url.search}`, 301);
    let sub = '/' + resto.join('/');
    if (carpeta === 'mana') sub = sub.replace(/^\/en(?=\/api\/)/, '');
    if (req.headers.get('Upgrade') === 'websocket' || /^\/(socket\.io|api)\//.test(sub) || sub === '/healthz') {
      const ns = env[j.clase];
      const u = new URL(req.url); u.pathname = sub;
      return ns.get(ns.idFromName('global')).fetch(new Request(u, req));
    }
    // página o archivo del juego, desde su carpeta pública
    if (sub.endsWith('/index.html')) sub = sub.slice(0, -10);
    const u = new URL(req.url); u.pathname = `/${carpeta}/${j.publico}${sub}`;
    const r = await env.ASSETS.fetch(new Request(u, req));
    const destino = r.headers.get('Location');
    if (r.status >= 300 && r.status < 400 && destino) {
      // las redirecciones de la carpeta pública (p. ej. añadir «/») se traducen a la dirección del juego
      const d = new URL(destino, u);
      d.pathname = d.pathname.replace(`/${carpeta}/${j.publico}`, `/${carpeta}`);
      return Response.redirect(d.toString(), r.status);
    }
    return r;
  },
};

// ---------- FANTASY ARMIES: salas en línea ----------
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
  // una sala: un anfitrión y hasta 6 invitados, cada uno en su plaza (1…6)
  anfitrion(sala) { return this.ctx.getWebSockets().find((w) => { const d = this.datos(w); return d.sala === sala && d.rol === 'anfitrion'; }); }
  invitados(sala) { return this.ctx.getWebSockets().filter((w) => { const d = this.datos(w); return d.sala === sala && d.rol === 'invitado'; }); }
  json(ws, o) { if (ws) try { ws.send(JSON.stringify(o)); } catch (e) {} }
  nuevoCodigo() {
    const usados = new Set(this.ctx.getWebSockets().map((w) => this.datos(w).sala));
    let k; do { k = ''; for (let i = 0; i < 5; i++) k += LETRAS[crypto.getRandomValues(new Uint32Array(1))[0] % LETRAS.length]; } while (usados.has(k));
    return k;
  }
  async webSocketMessage(ws, txt) {
    if (typeof txt !== 'string') txt = new TextDecoder().decode(txt);
    let m; try { m = JSON.parse(txt); } catch (e) { return; }
    if (m.t === 'crear') {
      this.salir(ws);
      const codigo = this.nuevoCodigo();
      ws.serializeAttachment({ sala: codigo, rol: 'anfitrion', max: Math.max(1, Math.min(6, +m.plazas || 1)), cerrada: false });
      return this.json(ws, { t: 'sala', codigo });
    }
    if (m.t === 'unirse') {
      const codigo = String(m.codigo || '').toUpperCase().trim();
      const anf = this.anfitrion(codigo);
      if (!anf) return this.json(ws, { t: 'error', texto: 'No existe ninguna sala con ese código.' });
      const da = this.datos(anf), ocupadas = new Set(this.invitados(codigo).map((w) => this.datos(w).plaza));
      let plaza = 1; while (ocupadas.has(plaza)) plaza++;
      if (da.cerrada || plaza > (da.max || 1)) return this.json(ws, { t: 'error', texto: 'La sala ya está completa.' });
      this.salir(ws);
      ws.serializeAttachment({ sala: codigo, rol: 'invitado', plaza });
      this.json(ws, { t: 'unido', codigo, plaza });
      return this.json(anf, { t: 'rival', conectado: true, plaza });
    }
    if (m.t === 'salir') return this.salir(ws);
    const d = this.datos(ws);
    if (!d.sala) return;
    if (d.rol === 'anfitrion') {
      if (m.t === 'cerrarSala') { ws.serializeAttachment({ ...d, cerrada: true }); return; }
      if (m.t === 'plazas') { ws.serializeAttachment({ ...d, max: Math.max(1, Math.min(6, +m.n || 1)) }); return; }
      // a un invitado concreto (a: plaza) o a todos
      for (const w of this.invitados(d.sala)) if (m.a == null || this.datos(w).plaza === m.a) try { w.send(txt); } catch (e) {}
      return;
    }
    // de un invitado: al anfitrión, con su plaza
    m.de = d.plaza;
    this.json(this.anfitrion(d.sala), m);
  }
  salir(ws) {
    const d = this.datos(ws);
    if (d.sala) {
      if (d.rol === 'anfitrion') for (const w of this.invitados(d.sala)) { this.json(w, { t: 'rival', conectado: false, plaza: 0 }); w.serializeAttachment({ sala: null, rol: null }); }
      else this.json(this.anfitrion(d.sala), { t: 'rival', conectado: false, plaza: d.plaza });
    }
    try { ws.serializeAttachment({ sala: null, rol: null }); } catch (e) {}
  }
  async webSocketClose(ws) { this.salir(ws); try { ws.close(1000); } catch (e) {} }
  async webSocketError(ws) { this.salir(ws); }
}

// ---------- Juegos con servidor propio ----------
// Almacén síncrono sobre la base de datos SQLite del Durable Object (para el fs mínimo).
function almacen(sql) {
  sql.exec('CREATE TABLE IF NOT EXISTS archivos (ruta TEXT PRIMARY KEY, datos TEXT)');
  const fin = (p) => p + '￿';
  return {
    get: (k) => { for (const f of sql.exec('SELECT datos FROM archivos WHERE ruta = ?', k)) return f.datos; return undefined; },
    put: (k, v) => { sql.exec('INSERT OR REPLACE INTO archivos (ruta, datos) VALUES (?, ?)', k, v); },
    delete: (k) => { sql.exec('DELETE FROM archivos WHERE ruta = ?', k); },
    hay: (p) => { for (const f of sql.exec('SELECT 1 AS x FROM archivos WHERE ruta >= ? AND ruta < ? LIMIT 1', p, fin(p))) return !!f; return false; },
    hijos: (p) => {
      const s = new Set();
      for (const f of sql.exec('SELECT ruta FROM archivos WHERE ruta >= ? AND ruta < ?', p, fin(p))) s.add(f.ruta.slice(p.length).split('/')[0]);
      return [...s];
    },
  };
}

class Juego extends DurableObject {
  constructor(ctx, env, carpeta) {
    super(ctx, env);
    const j = JUEGOS[carpeta];
    this.j = j;
    this.c = { juego: carpeta, kv: almacen(ctx.storage.sql), listados: LISTADOS[carpeta] || {}, archivos: j.archivos || {}, io: null, servidorHttp: null };
    this.listo = null;
  }
  cargar() {
    return (this.listo ||= als.run(this.c, () => Promise.resolve().then(() => this.j.cargar())));
  }
  async fetch(request) {
    await this.cargar();
    const url = new URL(request.url);
    if (request.headers.get('Upgrade') === 'websocket') {
      if (!this.c.io) return new Response('Sin Socket.IO', { status: 404 });
      const [cliente, servidor] = Object.values(new WebSocketPair());
      servidor.accept();
      als.run(this.c, () => {
        const s = this.c.io._abrir(servidor, request);
        servidor.addEventListener('message', (e) => als.run(this.c, () => s.mensaje(typeof e.data === 'string' ? e.data : new TextDecoder().decode(e.data))));
        servidor.addEventListener('close', () => als.run(this.c, () => s.cerrar('transport close')));
        servidor.addEventListener('error', () => als.run(this.c, () => s.cerrar('transport error')));
      });
      return new Response(null, { status: 101, webSocket: cliente });
    }
    if (url.pathname.startsWith('/socket.io/')) return new Response('Solo WebSocket', { status: 400 });
    if (!this.c.servidorHttp) return new Response('No encontrado', { status: 404 });
    return als.run(this.c, () => atender(this.c.servidorHttp.manejador, request, url.pathname + url.search));
  }
}

export class PIRATAS extends Juego { constructor(c, e) { super(c, e, 'piratas'); } }
export class HEROES extends Juego { constructor(c, e) { super(c, e, 'heroes'); } }
export class ESCUELA extends Juego { constructor(c, e) { super(c, e, 'escuela-de-magia'); } }
export class REGIUM extends Juego { constructor(c, e) { super(c, e, 'regium'); } }
export class IMPERIO extends Juego { constructor(c, e) { super(c, e, 'imperio'); } }
export class MANA extends Juego { constructor(c, e) { super(c, e, 'mana'); } }
export class BOSQUE extends Juego { constructor(c, e) { super(c, e, 'bosque-encantado'); } }
