// Socket.IO mínimo (protocolo Engine.IO 4 / Socket.IO 5, solo WebSocket, espacio de nombres "/")
// para ejecutar sin cambios los servidores de los juegos dentro de un Durable Object.
// Cubre lo que usan: io.on('connection'), io.to(sala).emit, io.sockets.sockets / adapter.rooms,
// socket.on / emit (con acuses), join / leave, data, handshake, disconnect.
import { actual } from './contexto.js';

const PING = 25000;
const nuevoId = () => crypto.randomUUID().replace(/-/g, '').slice(0, 20);

class Grupo {
  constructor(io, salas, excepto) { this.io = io; this.salas = salas; this.excepto = excepto; }
  to(s) { return new Grupo(this.io, [...this.salas, ...[].concat(s)], this.excepto); }
  in(s) { return this.to(s); }
  except(s) { return new Grupo(this.io, this.salas, new Set([...(this.excepto || []), ...[].concat(s)])); }
  emit(ev, ...a) { for (const s of this.io._destino(this.salas, this.excepto)) s.emit(ev, ...a); return true; }
  fetchSockets() { return Promise.resolve(this.io._destino(this.salas, this.excepto)); }
  disconnectSockets() { for (const s of this.io._destino(this.salas, this.excepto)) s.disconnect(); }
}

export class Server {
  constructor() {
    this.oyentes = {};
    this.sockets = { sockets: new Map(), adapter: { rooms: new Map() }, emit: (...a) => this.emit(...a), on: (...a) => this.on(...a), to: (s) => this.to(s) };
    this.engine = { on() {}, clientsCount: 0 };
    const c = actual(); if (c) c.io = this;
  }
  on(ev, f) { (this.oyentes[ev] ||= []).push(f); return this; }
  use() { return this; }
  of() { return this; }
  attach() { return this; }
  listen() { return this; }
  close() {}
  to(s) { return new Grupo(this, [].concat(s)); }
  in(s) { return this.to(s); }
  except(s) { return new Grupo(this, [], new Set([].concat(s))); }
  emit(ev, ...a) { for (const s of this.sockets.sockets.values()) s.emit(ev, ...a); return true; }
  fetchSockets() { return Promise.resolve([...this.sockets.sockets.values()]); }
  _destino(salas, excepto) {
    const ids = new Set();
    if (!salas.length) for (const id of this.sockets.sockets.keys()) ids.add(id);
    for (const r of salas) for (const id of this.sockets.adapter.rooms.get(r) || []) ids.add(id);
    const out = [];
    for (const id of ids) { const s = this.sockets.sockets.get(id); if (s && !(excepto && excepto.has(id))) out.push(s); }
    return out;
  }
  // Una conexión WebSocket nueva (la crea el Durable Object).
  _abrir(ws, request) { return new Socket(this, ws, request); }
}

class Socket {
  constructor(io, ws, request) {
    this.io = io; this.ws = ws; this.id = nuevoId(); this.data = {}; this.rooms = new Set();
    this.oyentes = {}; this.acuses = new Map(); this.nAcuse = 0; this.connected = false; this.cerrado = false;
    const url = new URL(request.url);
    this.handshake = {
      headers: Object.fromEntries(request.headers), address: request.headers.get('cf-connecting-ip') || '',
      query: Object.fromEntries(url.searchParams), auth: {}, time: new Date().toString(), issued: Date.now(), url: url.pathname + url.search, secure: true,
    };
    this.conn = { remoteAddress: this.handshake.address, transport: { name: 'websocket' } };
    this.broadcast = new Grupo(io, [], new Set([this.id]));
    this.enviar('0' + JSON.stringify({ sid: nuevoId(), upgrades: [], pingInterval: PING, pingTimeout: 20000, maxPayload: 1e6 }));
    this.latido = setInterval(() => this.enviar('2'), PING);
  }
  on(ev, f) { (this.oyentes[ev] ||= []).push(f); return this; }
  once(ev, f) { const g = (...a) => { this.off(ev, g); f(...a); }; return this.on(ev, g); }
  off(ev, f) { this.oyentes[ev] = (this.oyentes[ev] || []).filter((x) => x !== f); return this; }
  removeListener(ev, f) { return this.off(ev, f); }
  removeAllListeners(ev) { if (ev) delete this.oyentes[ev]; else this.oyentes = {}; return this; }
  onAny() { return this; }
  use() { return this; }
  emit(ev, ...a) {
    if (!this.connected) return false;
    let id = '';
    if (typeof a[a.length - 1] === 'function') { id = String(++this.nAcuse); this.acuses.set(id, a.pop()); }
    this.enviar('42' + id + JSON.stringify([ev, ...a]));
    return true;
  }
  send(...a) { return this.emit('message', ...a); }
  timeout() { return this; }
  join(s) {
    for (const r of [].concat(s)) {
      this.rooms.add(r);
      const m = this.io.sockets.adapter.rooms;
      if (!m.has(r)) m.set(r, new Set());
      m.get(r).add(this.id);
    }
  }
  leave(r) {
    this.rooms.delete(r);
    const m = this.io.sockets.adapter.rooms, set = m.get(r);
    if (set) { set.delete(this.id); if (!set.size) m.delete(r); }
  }
  to(s) { return new Grupo(this.io, [].concat(s), new Set([this.id])); }
  in(s) { return this.to(s); }
  except(s) { return this.broadcast.except(s); }
  disconnect() { if (this.connected) this.enviar('41'); this.cerrar('server namespace disconnect'); try { this.ws.close(1000); } catch (e) {} return this; }
  enviar(t) { try { this.ws.send(t); } catch (e) {} }
  disparar(ev, ...a) {
    for (const f of [...(this.oyentes[ev] || [])]) {
      try { const r = f(...a); if (r && r.catch) r.catch((e) => console.error(e)); } catch (e) { console.error(e); }
    }
  }
  cerrar(motivo) {
    if (this.cerrado) return;
    this.cerrado = true;
    const estaba = this.connected;
    clearInterval(this.latido);
    if (estaba) this.disparar('disconnecting', motivo);
    this.connected = false;
    for (const r of [...this.rooms]) this.leave(r);
    this.io.sockets.sockets.delete(this.id);
    this.io.engine.clientsCount = this.io.sockets.sockets.size;
    if (estaba) this.disparar('disconnect', motivo);
  }
  // Paquete de texto recibido del navegador.
  mensaje(t) {
    if (t === '3') return;
    if (t === '2') return this.enviar('3');
    if (t === '1') return this.cerrar('transport close');
    if (t[0] !== '4') return;
    const p = t.slice(1), tipo = p[0];
    let i = 1;
    if (p[i] === '/') { const c = p.indexOf(',', i); i = c < 0 ? p.length : c + 1; }
    let id = '';
    while (i < p.length && p[i] >= '0' && p[i] <= '9') id += p[i++];
    const json = p.slice(i);
    if (tipo === '0') {
      if (json) try { this.handshake.auth = JSON.parse(json) || {}; } catch (e) {}
      if (this.connected) return;
      this.connected = true;
      this.io.sockets.sockets.set(this.id, this);
      this.io.engine.clientsCount = this.io.sockets.sockets.size;
      this.join(this.id);
      this.enviar('40' + JSON.stringify({ sid: this.id }));
      for (const f of [...(this.io.oyentes.connection || []), ...(this.io.oyentes.connect || [])]) {
        try { f(this); } catch (e) { console.error(e); }
      }
      return;
    }
    if (tipo === '1') return this.cerrar('client namespace disconnect');
    if (tipo === '2') {
      let datos; try { datos = JSON.parse(json); } catch (e) { return; }
      if (!Array.isArray(datos) || typeof datos[0] !== 'string') return;
      const [ev, ...args] = datos;
      if (id) { let hecho = false; args.push((...r) => { if (hecho) return; hecho = true; this.enviar('43' + id + JSON.stringify(r)); }); }
      return this.disparar(ev, ...args);
    }
    if (tipo === '3') {
      const f = this.acuses.get(id);
      if (!f) return;
      this.acuses.delete(id);
      let r = []; try { r = JSON.parse(json); } catch (e) {}
      try { f(...r); } catch (e) { console.error(e); }
    }
  }
}

export default { Server };
