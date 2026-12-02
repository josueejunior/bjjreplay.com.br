/**
 * Acessos e logins por dia, para a aba Acessos do admin (Lucas, 02/12/2026:
 * "como posso ver os acessos do site, quantas pessoas, se estão entrando com login").
 * O site não tinha analytics; aqui fica só o necessário para contar:
 * dia (horário de Fortaleza), um hash do aparelho (IP + navegador, nunca o IP cru),
 * o usuário quando há login e a página. Nada de terceiro, nada de cookie.
 */
import { createHash } from 'node:crypto';
import type { FastifyRequest } from 'fastify';
import { db } from './db.js';

export type MetricaTipo = 'visita' | 'login' | 'login_falhou';

db.exec(`
  CREATE TABLE IF NOT EXISTS metricas_eventos (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    tipo       TEXT NOT NULL,
    dia        TEXT NOT NULL,
    aparelho   TEXT NOT NULL,
    user_id    TEXT,
    pagina     TEXT,
    origem     TEXT NOT NULL DEFAULT 'site',
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_metricas_dia ON metricas_eventos(dia, tipo);
`);

/** Dia no fuso do Piauí/Ceará (UTC-3, sem horário de verão). */
export function diaLocal(d: Date = new Date()): string {
  return new Date(d.getTime() - 3 * 3600_000).toISOString().slice(0, 10);
}

export function hashAparelho(ip: string, userAgent: string): string {
  return createHash('sha256').update(`${ip}|${userAgent}`).digest('hex').slice(0, 16);
}

/** IP real do visitante: o nginx manda X-Real-IP; sem ele, o do socket. */
export function ipDaRequisicao(request: FastifyRequest): string {
  const real = request.headers['x-real-ip'];
  if (typeof real === 'string' && real) return real;
  const fwd = request.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd) return fwd.split(',')[0].trim();
  return request.ip;
}

const ROBO = /bot|crawl|spider|slurp|preview|monitor|uptime|headless|curl|wget|python|go-http/i;

export function ehRobo(userAgent: string): boolean {
  return !userAgent || ROBO.test(userAgent);
}

const inserir = db.prepare(`
  INSERT INTO metricas_eventos (tipo, dia, aparelho, user_id, pagina, origem, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

export function registrarEvento(
  request: FastifyRequest,
  tipo: MetricaTipo,
  opts: { userId?: string | null; pagina?: string | null } = {},
): void {
  const ua = String(request.headers['user-agent'] ?? '');
  if (tipo === 'visita' && ehRobo(ua)) return;
  const agora = new Date();
  try {
    inserir.run(
      tipo,
      diaLocal(agora),
      hashAparelho(ipDaRequisicao(request), ua),
      opts.userId ?? null,
      opts.pagina ? opts.pagina.slice(0, 200) : null,
      'site',
      agora.toISOString(),
    );
  } catch {
    // contar acesso nunca pode derrubar login nem página
  }
}

export interface MetricasDia {
  dia: string;
  visitantes: number;
  visualizacoes: number;
  logins: number;
  pessoasLogadas: number;
  loginsFalhos: number;
  novasContas: number;
}

export interface UltimoLogin {
  nome: string;
  email: string;
  quando: string;
}

export interface MetricasResumo {
  desde: string;
  ate: string;
  dias: MetricasDia[];
  totais: {
    visitantes: number;
    visualizacoes: number;
    logins: number;
    pessoasLogadas: number;
    novasContas: number;
    contas: number;
  };
  ultimosLogins: UltimoLogin[];
  /** Primeiro dia com dado: antes disso o período aparece zerado. */
  inicioDosDados: string | null;
}

export function resumoMetricas(numDias: number): MetricasResumo {
  const ate = diaLocal();
  const desde = diaLocal(new Date(Date.now() - (numDias - 1) * 86400_000));

  const porDia = db.prepare(`
    SELECT dia,
      COUNT(DISTINCT CASE WHEN tipo = 'visita' THEN aparelho END) AS visitantes,
      SUM(tipo = 'visita') AS visualizacoes,
      SUM(tipo = 'login') AS logins,
      COUNT(DISTINCT CASE WHEN tipo = 'login' THEN COALESCE(user_id, aparelho) END) AS pessoasLogadas,
      SUM(tipo = 'login_falhou') AS loginsFalhos
    FROM metricas_eventos WHERE dia BETWEEN ? AND ? GROUP BY dia
  `).all(desde, ate) as Omit<MetricasDia, 'novasContas'>[];

  // created_at é ISO em UTC: desloca 3 h para cair no mesmo dia local
  const contasPorDia = db.prepare(`
    SELECT substr(datetime(created_at, '-3 hours'), 1, 10) AS dia, COUNT(*) AS n
    FROM users GROUP BY 1 HAVING dia BETWEEN ? AND ?
  `).all(desde, ate) as { dia: string; n: number }[];

  const mapa = new Map(porDia.map((d) => [d.dia, d]));
  const contas = new Map(contasPorDia.map((c) => [c.dia, c.n]));
  const dias: MetricasDia[] = [];
  for (let i = numDias - 1; i >= 0; i--) {
    const dia = diaLocal(new Date(Date.now() - i * 86400_000));
    const d = mapa.get(dia);
    dias.push({
      dia,
      visitantes: d?.visitantes ?? 0,
      visualizacoes: d?.visualizacoes ?? 0,
      logins: d?.logins ?? 0,
      pessoasLogadas: d?.pessoasLogadas ?? 0,
      loginsFalhos: d?.loginsFalhos ?? 0,
      novasContas: contas.get(dia) ?? 0,
    });
  }

  const tot = db.prepare(`
    SELECT
      COUNT(DISTINCT CASE WHEN tipo = 'visita' THEN aparelho END) AS visitantes,
      SUM(tipo = 'visita') AS visualizacoes,
      SUM(tipo = 'login') AS logins,
      COUNT(DISTINCT CASE WHEN tipo = 'login' THEN COALESCE(user_id, aparelho) END) AS pessoasLogadas
    FROM metricas_eventos WHERE dia BETWEEN ? AND ?
  `).get(desde, ate) as { visitantes: number; visualizacoes: number | null; logins: number | null; pessoasLogadas: number };

  const ultimosLogins = db.prepare(`
    SELECT u.name AS nome, u.email AS email, MAX(e.created_at) AS quando
    FROM metricas_eventos e JOIN users u ON u.id = e.user_id
    WHERE e.tipo = 'login' GROUP BY e.user_id ORDER BY quando DESC LIMIT 15
  `).all() as UltimoLogin[];

  const inicio = db.prepare('SELECT MIN(dia) AS dia FROM metricas_eventos').get() as { dia: string | null };
  const totalContas = db.prepare('SELECT COUNT(*) AS n FROM users').get() as { n: number };

  return {
    desde,
    ate,
    dias,
    totais: {
      visitantes: tot.visitantes ?? 0,
      visualizacoes: tot.visualizacoes ?? 0,
      logins: tot.logins ?? 0,
      pessoasLogadas: tot.pessoasLogadas ?? 0,
      novasContas: dias.reduce((s, d) => s + d.novasContas, 0),
      contas: totalContas.n,
    },
    ultimosLogins,
    inicioDosDados: inicio.dia,
  };
}
