// Servidor de la carrera de observación. Node 18 o superior, sin dependencias.
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const J = require('./juego.js');
const PUERTO = process.env.PORT || 3000;
const ARCHIVOS = { '/': ['index.html', 'text/html'], '/index.html': ['index.html', 'text/html'], '/juego.js': ['juego.js', 'text/javascript'], '/qr.js': ['qr.js', 'text/javascript'] };
const salas = new Map(); // sala -> { clave, s, jug: Map(pid -> nombre), con: Set, uso }
const HOST = new Set(['empezar', 'listo', 'ayuda', 'siguiente', 'atras', 'reiniciar', 'lista']), JUG = new Set(['listo', 'ayuda']);

const ip = () => { for (const l of Object.values(os.networkInterfaces())) for (const i of l || []) if (i.family === 'IPv4' && !i.internal) return i.address; };
const json = (r, c, d) => { r.writeHead(c, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); r.end(JSON.stringify(d)); };
const cuerpo = q => new Promise((ok, mal) => { let t = ''; q.setEncoding('utf8'); q.on('data', c => { t += c; if (t.length > 80000) { mal(new Error('grande')); q.destroy(); } }); q.on('end', () => { try { const d = JSON.parse(t); d && typeof d === 'object' ? ok(d) : mal(new Error('json')); } catch (e) { mal(e); } }); q.on('error', mal); });
const nombres = S => [...new Set([...S.con].filter(c => c.pid).map(c => c.pid))].map(p => S.jug.get(p)).filter(Boolean);
const envia = S => { const n = nombres(S), pub = J.publica(S.s, n), full = { ...pub, s: S.s }; for (const c of S.con) c.r.write(`data: ${JSON.stringify(c.pid ? pub : full)}\n\n`); };

http.createServer(async (q, r) => {
  const u = new URL(q.url, 'http://x');
  try {
    if (q.method === 'GET' && u.pathname === '/api/ping') return json(r, 200, { carrera: true, ip: ip() });
    if (q.method === 'GET' && u.pathname === '/api/eventos') {
      const S = salas.get(u.searchParams.get('sala')), k = u.searchParams.get('clave'), pid = u.searchParams.get('pid');
      if (!S || (k ? k !== S.clave : !S.jug.has(pid))) return json(r, 404, {});
      r.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache, no-transform', 'X-Accel-Buffering': 'no' });
      const c = { r, pid: k ? null : pid }; S.con.add(c); S.uso = Date.now(); envia(S);
      q.on('close', () => { S.con.delete(c); envia(S); });
      return;
    }
    if (q.method === 'POST' && u.pathname.startsWith('/api/')) {
      const d = await cuerpo(q), id = String(d.sala || '').slice(0, 12); let S = salas.get(id);
      if (u.pathname === '/api/crear') { // la pantalla o el organizador; también recupera la partida si el servidor se reinició
        const k = String(d.clave || ''); if (!/^[A-Z0-9]{4,12}$/.test(id) || k.length < 8 || k.length > 40) return json(r, 400, {});
        if (S && S.clave !== k) return json(r, 403, {});
        if (!S) { if (!d.s) return json(r, 404, {}); if (salas.size > 200) return json(r, 503, {}); S = { clave: k, s: J.limpia(d.s), jug: new Map(), con: new Set(), uso: 0 }; salas.set(id, S); }
        else if (d.s && +d.s.v > S.s.v) { S.s = J.limpia(d.s); envia(S); }
        S.uso = Date.now(); return json(r, 200, {});
      }
      if (!S) return json(r, 404, {});
      S.uso = Date.now();
      if (u.pathname === '/api/unirse') {
        const pid = String(d.pid || ''), n = String(d.nombre || '').trim().slice(0, 18);
        if (pid.length < 10 || pid.length > 40 || !n || (S.jug.size > 100 && !S.jug.has(pid))) return json(r, 400, {});
        S.jug.set(pid, n); envia(S); return json(r, 200, {});
      }
      if (u.pathname === '/api/accion') {
        const a = d.a || {}, host = d.clave && d.clave === S.clave;
        if (!(host ? HOST.has(a.t) : S.jug.has(d.pid) && JUG.has(a.t))) return json(r, 403, {});
        if (J.aplica(S.s, a, host ? '' : S.jug.get(d.pid))) envia(S);
        return json(r, 200, {});
      }
    }
    const f = q.method === 'GET' && ARCHIVOS[u.pathname];
    if (!f) return json(r, 404, {});
    r.writeHead(200, { 'Content-Type': f[1] + '; charset=utf-8', 'Cache-Control': 'no-cache' });
    fs.createReadStream(path.join(__dirname, f[0])).pipe(r);
  } catch (e) { if (!r.headersSent) json(r, 400, {}); }
}).listen(PUERTO, () => console.log(`Carrera lista en http://localhost:${PUERTO}  (en el wifi: http://${ip() || 'tu-ip'}:${PUERTO})`));

setInterval(() => { for (const S of salas.values()) for (const c of S.con) c.r.write(':\n\n'); }, 20e3);
setInterval(() => { for (const [k, S] of salas) if (!S.con.size && Date.now() - S.uso > 48 * 3600e3) salas.delete(k); }, 3600e3);
