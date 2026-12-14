// node:fs mínimo para los servidores de los juegos. Lo que escriben (partidas guardadas) va a la base de
// datos SQLite del Durable Object; los listados de imágenes se generan al desplegar (cloudflare/preparar.js).
import { actual } from './contexto.js';

const norm = (p) => String(p).replace(/\\/g, '/').replace(/\/+/g, '/').replace(/(.)\/$/, '$1');
const error = (code, p) => Object.assign(new Error(`${code}: ${p}`), { code });
const ctx = () => actual() || { kv: null, listados: {}, archivos: {} };
const kv = () => { const k = ctx().kv; if (!k) throw error('EACCES', 'sin almacén'); return k; };
const leer = (p) => {
  const c = ctx(); p = norm(p);
  if (p in (c.archivos || {})) return c.archivos[p];
  return c.kv ? c.kv.get(p) : undefined;
};

export function existsSync(p) {
  const c = ctx(); p = norm(p);
  if (c.listados[p] || p in (c.archivos || {})) return true;
  if (!c.kv) return false;
  return c.kv.get(p) !== undefined || c.kv.hay(p + '/');
}
export function statSync(p) {
  if (!existsSync(p)) throw error('ENOENT', p);
  const archivo = leer(p) !== undefined;
  return { isFile: () => archivo, isDirectory: () => !archivo, size: archivo ? String(leer(p)).length : 0, mtime: new Date(), mtimeMs: Date.now() };
}
export function mkdirSync() {}
export function readFileSync(p, opciones) {
  const v = leer(p);
  if (v === undefined) throw error('ENOENT', norm(p));
  return opciones ? v : Buffer.from(v);
}
export function writeFileSync(p, datos) { kv().put(norm(p), typeof datos === 'string' ? datos : Buffer.from(datos).toString('utf8')); }
export function appendFileSync(p, datos) { const v = leer(p) ?? ''; writeFileSync(p, v + datos); }
export function renameSync(a, b) {
  a = norm(a); b = norm(b);
  const v = kv().get(a);
  if (v === undefined) throw error('ENOENT', a);
  kv().put(b, v); kv().delete(a);
}
export function unlinkSync(p) { kv().delete(norm(p)); }
export function rmSync(p) { kv().delete(norm(p)); }
export function readdirSync(p) {
  const c = ctx(); p = norm(p);
  if (c.listados[p]) return [...c.listados[p]];
  return c.kv ? c.kv.hijos(p + '/') : [];
}
export function readFile(p, a, b) {
  const cb = typeof a === 'function' ? a : b;
  try { const v = readFileSync(p, typeof a === 'function' ? undefined : a); queueMicrotask(() => cb(null, v)); } catch (e) { queueMicrotask(() => cb(e)); }
}
export function createReadStream() { throw error('ENOENT', 'stream'); }
export function stat(p, cb) { try { const s = statSync(p); queueMicrotask(() => cb(null, s)); } catch (e) { queueMicrotask(() => cb(e)); } }
export const promises = {
  readFile: async (p, o) => readFileSync(p, o), writeFile: async (p, d) => writeFileSync(p, d), mkdir: async () => {},
  readdir: async (p) => readdirSync(p), unlink: async (p) => unlinkSync(p), rename: async (a, b) => renameSync(a, b),
};
export default { existsSync, statSync, mkdirSync, readFileSync, writeFileSync, appendFileSync, renameSync, unlinkSync, rmSync, readdirSync, readFile, createReadStream, stat, promises };
