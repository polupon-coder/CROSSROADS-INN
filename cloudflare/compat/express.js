// express mínimo: solo las rutas GET/POST que definen los servidores (los archivos los sirve Cloudflare).
function adornar(res) {
  res.status = (c) => { res.statusCode = c; return res; };
  res.set = res.header = (k, v) => { res.setHeader(k, v); return res; };
  res.type = (t) => { res.setHeader('Content-Type', t === 'html' ? 'text/html; charset=utf-8' : t === 'json' ? 'application/json' : t); return res; };
  res.json = (o) => { if (!res.getHeader('content-type')) res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(o)); return res; };
  res.send = (b) => {
    if (b !== null && typeof b === 'object' && !(b instanceof Uint8Array)) return res.json(b);
    if (!res.getHeader('content-type')) res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.end(b == null ? '' : typeof b === 'number' ? String(b) : b); return res;
  };
  res.sendStatus = (c) => { res.statusCode = c; res.end(String(c)); return res; };
  res.sendFile = () => { res.statusCode = 404; res.end('No encontrado'); return res; };
  res.redirect = (a, b) => { res.statusCode = typeof a === 'number' ? a : 302; res.setHeader('Location', typeof a === 'number' ? b : a); res.end(); return res; };
  return res;
}
function express() {
  const rutas = [];
  const app = (req, res) => {
    adornar(res);
    const url = new URL(req.url, 'http://x');
    req.path = url.pathname; req.query = Object.fromEntries(url.searchParams);
    req.get = (h) => req.headers[String(h).toLowerCase()];
    req.protocol = 'https';
    for (const r of rutas) {
      if (r.metodo !== 'ALL' && r.metodo !== req.method) continue;
      if (typeof r.ruta === 'string' ? r.ruta !== url.pathname : !r.ruta.test(url.pathname)) continue;
      return r.manejador(req, res, () => {});
    }
    res.statusCode = 404; res.end('No encontrado');
  };
  const registrar = (metodo) => (ruta, ...m) => { if (typeof ruta !== 'function') rutas.push({ metodo, ruta, manejador: m[m.length - 1] }); return app; };
  app.get = registrar('GET'); app.post = registrar('POST'); app.put = registrar('PUT'); app.delete = registrar('DELETE'); app.all = registrar('ALL');
  app.use = () => app; app.set = () => app; app.disable = () => app; app.enable = () => app;
  app.listen = (...a) => { const cb = a.find((x) => typeof x === 'function'); if (cb) cb(); return { close() {} }; };
  return app;
}
express.static = () => (req, res, next) => next();
express.json = () => (req, res, next) => next();
express.urlencoded = () => (req, res, next) => next();
express.Router = () => express();
module.exports = express;
module.exports.default = express;
