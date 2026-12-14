// Cada juego corre dentro de su Durable Object con su propio contexto (almacén, listados de archivos,
// servidor Socket.IO y servidor HTTP). AsyncLocalStorage lo mantiene también en temporizadores y promesas.
import { AsyncLocalStorage } from 'node:async_hooks';
export const als = new AsyncLocalStorage();
export const actual = () => als.getStore();

// En Node los temporizadores son objetos con unref()/ref(); en Workers son números. Se envuelven.
const st = globalThis.setTimeout, si = globalThis.setInterval, ct = globalThis.clearTimeout, ci = globalThis.clearInterval;
class Temporizador {
  constructor(id) { this.id = id; }
  unref() { return this; }
  ref() { return this; }
  hasRef() { return true; }
  refresh() { return this; }
  [Symbol.toPrimitive]() { return this.id; }
}
const id = (t) => (t && typeof t === 'object' ? t.id : t);
globalThis.setTimeout = (fn, ms, ...a) => new Temporizador(st(fn, ms, ...a));
globalThis.setInterval = (fn, ms, ...a) => new Temporizador(si(fn, ms, ...a));
globalThis.clearTimeout = (t) => ct(id(t));
globalThis.clearInterval = (t) => ci(id(t));
