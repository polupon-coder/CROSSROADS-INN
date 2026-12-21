// FANTASY ARMIES — servidor para jugar en línea.
// Sirve los archivos del juego y hace de enlace (WebSocket) entre los jugadores de cada sala.
// La partida la simula el navegador del anfitrión; el servidor solo reenvía mensajes.
// Sin dependencias: node servidor.js  (puerto en la variable PORT, 8080 por defecto)
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const RAIZ = __dirname;
const PUERTO = +process.env.PORT || 8080;
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json',
  '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.png': 'image/png', '.ttf': 'font/ttf', '.ico': 'image/x-icon', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };

// ---------- archivos ----------
function servir(req, res) {
  let ruta = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (ruta === '/salud') { res.writeHead(200, { 'Content-Type': 'text/plain' }); return res.end('ok'); }
  if (ruta.endsWith('/')) ruta += 'index.html';
  const f = path.normalize(path.join(RAIZ, ruta));
  if (!f.startsWith(RAIZ) || f.includes(`${path.sep}.`) || /servidor\.js$|package\.json$/.test(f)) { res.writeHead(404); return res.end(); }
  fs.stat(f, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('No encontrado'); }
    const ext = path.extname(f);
    res.writeHead(200, { 'Content-Type': TIPOS[ext] || 'application/octet-stream', 'Content-Length': st.size,
      'Cache-Control': ['.glb', '.webp', '.png', '.ttf'].includes(ext) ? 'public, max-age=86400' : 'no-cache' });
    fs.createReadStream(f).pipe(res);
  });
}

// ---------- WebSocket mínimo (RFC 6455) ----------
function aceptar(req, socket) {
  const clave = req.headers['sec-websocket-key'];
  if (!clave) return socket.destroy();
  const resp = crypto.createHash('sha1').update(clave + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + resp + '\r\n\r\n');
  socket.setNoDelay(true);
  const c = { socket, buf: Buffer.alloc(0), frag: [], vivo: true, sala: null, rol: null, enviar: t => trama(socket, 1, Buffer.from(t)) };
  socket.on('data', d => { c.buf = Buffer.concat([c.buf, d]); leer(c); });
  socket.on('close', () => cerrar(c));
  socket.on('error', () => cerrar(c));
  return c;
}
function trama(socket, op, datos) {
  if (socket.destroyed) return;
  const n = datos.length;
  let cab;
  if (n < 126) cab = Buffer.from([0x80 | op, n]);
  else if (n < 65536) { cab = Buffer.alloc(4); cab[0] = 0x80 | op; cab[1] = 126; cab.writeUInt16BE(n, 2); }
  else { cab = Buffer.alloc(10); cab[0] = 0x80 | op; cab[1] = 127; cab.writeBigUInt64BE(BigInt(n), 2); }
  socket.write(Buffer.concat([cab, datos]));
}
function leer(c) {
  for (;;) {
    const b = c.buf; if (b.length < 2) return;
    const fin = b[0] & 0x80, op = b[0] & 0x0f, masc = b[1] & 0x80;
    let n = b[1] & 0x7f, p = 2;
    if (n === 126) { if (b.length < 4) return; n = b.readUInt16BE(2); p = 4; }
    else if (n === 127) { if (b.length < 10) return; n = Number(b.readBigUInt64BE(2)); p = 10; }
    if (n > 4e6) return c.socket.destroy();
    const total = p + (masc ? 4 : 0) + n; if (b.length < total) return;
    let datos = b.subarray(p + (masc ? 4 : 0), total);
    if (masc) { const m = b.subarray(p, p + 4); datos = Buffer.from(datos); for (let i = 0; i < datos.length; i++) datos[i] ^= m[i & 3]; }
    c.buf = b.subarray(total);
    if (op === 8) { trama(c.socket, 8, Buffer.alloc(0)); c.socket.end(); return; }
    if (op === 9) { trama(c.socket, 10, datos); continue; }
    if (op === 10) { c.vivo = true; continue; }
    if (op === 0 || op === 1 || op === 2) {
      c.frag.push(datos);
      if (fin) { const txt = Buffer.concat(c.frag).toString('utf8'); c.frag = []; mensaje(c, txt); }
    }
  }
}

// ---------- salas ----------
const salas = new Map();
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function nuevoCodigo() { let k; do { k = ''; for (let i = 0; i < 5; i++) k += LETRAS[crypto.randomInt(LETRAS.length)]; } while (salas.has(k)); return k; }
const json = (c, o) => c && c.enviar(JSON.stringify(o));

// una sala: un anfitrión y hasta 6 invitados, cada uno en su plaza (1…6)
function mensaje(c, txt) {
  let m; try { m = JSON.parse(txt); } catch (e) { return; }
  if (m.t === 'crear') {
    salir(c);
    const codigo = nuevoCodigo();
    salas.set(codigo, { anfitrion: c, invitados: new Map(), max: Math.max(1, Math.min(6, +m.plazas || 1)), cerrada: false, creada: Date.now() });
    c.sala = codigo; c.rol = 'anfitrion';
    return json(c, { t: 'sala', codigo });
  }
  if (m.t === 'unirse') {
    const codigo = String(m.codigo || '').toUpperCase().trim();
    const s = salas.get(codigo);
    if (!s) return json(c, { t: 'error', texto: 'No existe ninguna sala con ese código.' });
    let plaza = 1; while (s.invitados.has(plaza)) plaza++;
    if (s.cerrada || plaza > s.max) return json(c, { t: 'error', texto: 'La sala ya está completa.' });
    salir(c);
    s.invitados.set(plaza, c); c.sala = codigo; c.rol = 'invitado'; c.plaza = plaza;
    json(c, { t: 'unido', codigo, plaza });
    return json(s.anfitrion, { t: 'rival', conectado: true, plaza });
  }
  if (m.t === 'salir') return salir(c);
  const s = c.sala && salas.get(c.sala);
  if (!s) return;
  if (c.rol === 'anfitrion') {
    if (m.t === 'cerrarSala') { s.cerrada = true; return; }
    if (m.t === 'plazas') { s.max = Math.max(1, Math.min(6, +m.n || 1)); return; }
    for (const [p, o] of s.invitados) if (m.a == null || p === m.a) o.enviar(txt); // a un invitado (a: plaza) o a todos
    return;
  }
  m.de = c.plaza; json(s.anfitrion, m); // de un invitado: al anfitrión, con su plaza
}
function salir(c) {
  const s = c.sala && salas.get(c.sala);
  if (s) {
    if (c.rol === 'anfitrion') { for (const o of s.invitados.values()) { json(o, { t: 'rival', conectado: false, plaza: 0 }); o.sala = null; } salas.delete(c.sala); }
    else { s.invitados.delete(c.plaza); json(s.anfitrion, { t: 'rival', conectado: false, plaza: c.plaza }); }
  }
  c.sala = null; c.rol = null;
}
function cerrar(c) { if (c.cerrado) return; c.cerrado = true; salir(c); }

const servidor = http.createServer(servir);
const conexiones = new Set();
servidor.on('upgrade', (req, socket) => {
  if (new URL(req.url, 'http://x').pathname !== '/ws') return socket.destroy();
  const c = aceptar(req, socket); if (!c) return;
  conexiones.add(c); socket.on('close', () => conexiones.delete(c));
});
// latidos para mantener viva la conexión y limpiar salas abandonadas
setInterval(() => {
  for (const c of conexiones) { if (!c.vivo) { c.socket.destroy(); continue; } c.vivo = false; trama(c.socket, 9, Buffer.alloc(0)); }
  for (const [k, s] of salas) if (!s.invitados.size && Date.now() - s.creada > 3 * 3600e3) salas.delete(k);
}, 25000);
servidor.listen(PUERTO, () => console.log(`FANTASY ARMIES en http://localhost:${PUERTO}`));
