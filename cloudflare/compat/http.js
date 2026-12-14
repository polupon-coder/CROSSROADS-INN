// node:http mínimo: createServer guarda el manejador para que el Durable Object le pase las peticiones.
import { actual } from './contexto.js';
export function createServer(a, b) {
  const manejador = typeof a === 'function' ? a : b;
  const s = {
    manejador,
    listen(...x) { const cb = x.find((y) => typeof y === 'function'); if (cb) queueMicrotask(cb); return s; },
    on() { return s; }, once() { return s; }, close(cb) { if (cb) cb(); return s; }, address() { return { port: 0 }; },
  };
  const c = actual(); if (c) c.servidorHttp = s;
  return s;
}
export const STATUS_CODES = {};
export default { createServer, STATUS_CODES };

// Convierte una petición de Cloudflare en req/res al estilo de Node (incluidos los Server-Sent Events).
export async function atender(manejador, request, ruta) {
  const oyentes = {};
  const emitir = (ev, ...a) => { for (const f of oyentes[ev] || []) f(...a); };
  const req = {
    method: request.method, url: ruta, headers: Object.fromEntries(request.headers),
    socket: { remoteAddress: request.headers.get('cf-connecting-ip') || '' },
    on(ev, f) { (oyentes[ev] ||= []).push(f); return req; }, once(ev, f) { return req.on(ev, f); },
    off() { return req; }, removeListener() { return req; }, destroy() {}, setEncoding() {},
  };
  req.connection = req.socket;
  let resolver; const lista = new Promise((r) => { resolver = r; });
  const { readable, writable } = new TransformStream();
  const w = writable.getWriter(); const cod = new TextEncoder();
  const cab = new Headers(); let empezado = false, cerrado = false;
  const empezar = () => {
    if (empezado) return; empezado = true; res.headersSent = true;
    const sinCuerpo = [101, 204, 205, 304].includes(res.statusCode);
    resolver(new Response(sinCuerpo ? null : readable, { status: res.statusCode, headers: cab }));
  };
  const cerrar = () => { if (!cerrado) { cerrado = true; emitir('close'); } };
  w.closed.catch(cerrar);
  const res = {
    statusCode: 200, headersSent: false, writableEnded: false,
    setHeader(k, v) { cab.set(k, Array.isArray(v) ? v.join(', ') : String(v)); return res; },
    getHeader(k) { return cab.get(k) ?? undefined; }, removeHeader(k) { cab.delete(k); }, hasHeader(k) { return cab.has(k); },
    writeHead(c, a, b) { res.statusCode = c; const h = typeof a === 'object' ? a : b; if (h) for (const k in h) res.setHeader(k, h[k]); return res; },
    write(d) { empezar(); if (d != null && !cerrado) w.write(typeof d === 'string' ? cod.encode(d) : d).catch(cerrar); return true; },
    end(d) { if (d != null) res.write(d); else empezar(); res.writableEnded = true; w.close().catch(() => {}); return res; },
    flushHeaders() { empezar(); }, on() { return res; }, once() { return res; },
  };
  try {
    const r = manejador(req, res);
    const cuerpo = new Uint8Array(await request.arrayBuffer());
    if (cuerpo.length) emitir('data', Buffer.from(cuerpo));
    emitir('end');
    await r;
  } catch (e) {
    if (!empezado) { res.statusCode = 500; res.end(String(e && e.message || e)); }
  }
  return lista;
}
