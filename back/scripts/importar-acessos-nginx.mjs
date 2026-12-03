// Importa o histórico de acessos do log do nginx para metricas_eventos (aba Acessos do admin).
// O nginx guarda ~14 dias e mistura bjjreplay com campeonato: separa pelo referer.
// Uso (no servidor, dentro de back/):
//   zcat -f /var/log/nginx/access.log* | node scripts/importar-acessos-nginx.mjs [--aplicar]
// Sem --aplicar só mostra o que entraria. Só importa linhas ANTERIORES ao primeiro evento do
// próprio site (horário exato, não o dia), então não conta duas vezes a mesma visita.
import Database from 'better-sqlite3';
import { createHash } from 'node:crypto';
import { createInterface } from 'node:readline';
import { join } from 'node:path';

const aplicar = process.argv.includes('--aplicar');
const db = new Database(join(process.cwd(), 'data', 'volt.db'));
db.exec(`
  CREATE TABLE IF NOT EXISTS metricas_eventos (
    id INTEGER PRIMARY KEY AUTOINCREMENT, tipo TEXT NOT NULL, dia TEXT NOT NULL,
    aparelho TEXT NOT NULL, user_id TEXT, pagina TEXT, origem TEXT NOT NULL DEFAULT 'site',
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_metricas_dia ON metricas_eventos(dia, tipo);
`);

const primeiroSite = db.prepare("SELECT MIN(created_at) AS t FROM metricas_eventos WHERE origem = 'site'").get().t;
const corte = primeiroSite ? new Date(primeiroSite) : null;
const jaImportado = db.prepare("SELECT COUNT(*) AS n FROM metricas_eventos WHERE origem = 'nginx'").get().n;
if (jaImportado > 0) {
  console.log(`já há ${jaImportado} eventos importados do nginx; nada a fazer`);
  process.exit(0);
}

const LINHA = /^(\S+) \S+ \S+ \[([^\]]+)\] "(\S+) (\S+)[^"]*" (\d{3}) \S+ "([^"]*)" "([^"]*)"/;
const DOMINIO = /^https:\/\/(www\.)?bjjreplay\.com\.br(\/|$)/;
const ROBO = /bot|crawl|spider|slurp|preview|monitor|uptime|headless|curl|wget|python|go-http/i;
const MES = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };

function quando(s) {
  // 02/Dec/2026:23:44:08 +0000
  const m = s.match(/^(\d{2})\/(\w{3})\/(\d{4}):(\d{2}):(\d{2}):(\d{2})/);
  return new Date(Date.UTC(+m[3], MES[m[2]], +m[1], +m[4], +m[5], +m[6]));
}
const diaLocal = (d) => new Date(d.getTime() - 3 * 3600_000).toISOString().slice(0, 10);
const aparelho = (ip, ua) => createHash('sha256').update(`${ip}|${ua}`).digest('hex').slice(0, 16);

const visitas = new Map(); // dia|aparelho -> primeiro horário
const logins = [];
const rl = createInterface({ input: process.stdin });
for await (const linha of rl) {
  const m = linha.match(LINHA);
  if (!m) continue;
  const [, ip, data, metodo, caminho, status, referer, ua] = m;
  if (!DOMINIO.test(referer)) continue;
  const t = quando(data);
  const dia = diaLocal(t);
  if (corte && t >= corte) continue;
  const ap = aparelho(ip, ua);
  if (metodo === 'POST' && caminho.startsWith('/api/auth/login')) {
    if (status === '200') logins.push({ tipo: 'login', dia, ap, t });
    else if (status === '401') logins.push({ tipo: 'login_falhou', dia, ap, t });
    continue;
  }
  if (ROBO.test(ua)) continue;
  const k = `${dia}|${ap}`;
  if (!visitas.has(k)) visitas.set(k, t);
}

const ins = db.prepare(`INSERT INTO metricas_eventos (tipo, dia, aparelho, user_id, pagina, origem, created_at)
  VALUES (?, ?, ?, NULL, NULL, 'nginx', ?)`);
const porDia = {};
for (const [k, t] of visitas) { const d = k.split('|')[0]; (porDia[d] ??= { v: 0, l: 0 }).v++; }
for (const l of logins) if (l.tipo === 'login') (porDia[l.dia] ??= { v: 0, l: 0 }).l++;
for (const d of Object.keys(porDia).sort()) console.log(d, 'visitantes', porDia[d].v, 'logins', porDia[d].l);
console.log(`total: ${visitas.size} visitas (aparelho/dia), ${logins.length} tentativas de login`);

if (!aplicar) { console.log('ensaio: rode com --aplicar para gravar'); process.exit(0); }
db.transaction(() => {
  for (const [k, t] of visitas) { const [dia, ap] = k.split('|'); ins.run('visita', dia, ap, t.toISOString()); }
  for (const l of logins) ins.run(l.tipo, l.dia, l.ap, l.t.toISOString());
})();
console.log('gravado');
