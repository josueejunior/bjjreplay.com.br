'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BarChart3 } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/lib/hooks/useAuth';
import { getMetricasAdmin } from '@/lib/api/endpoints';
import { cn } from '@/lib/utils/cn';
import type { MetricasResumo } from '@/types';

const PERIODOS = [7, 30, 90];

/** 2026-12-02 → 02/12 (o dia já vem no fuso local do back). */
const diaCurto = (dia: string) => `${dia.slice(8, 10)}/${dia.slice(5, 7)}`;
const SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const diaSemana = (dia: string) => SEMANA[new Date(`${dia}T12:00:00Z`).getUTCDay()];
const quando = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', { timeZone: 'America/Fortaleza', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

export default function AcessosAdminPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [dias, setDias] = useState(30);
  const [dados, setDados] = useState<MetricasResumo | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && user && !user.isAdmin) router.replace('/dashboard');
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user?.isAdmin) return;
    let ativo = true;
    getMetricasAdmin(dias)
      .then((d) => { if (ativo) { setDados(d); setErro(null); } })
      .catch(() => { if (ativo) setErro('Não consegui carregar os acessos.'); });
    return () => { ativo = false; };
  }, [user, dias]);

  const maxVisitantes = Math.max(1, ...(dados?.dias.map((d) => d.visitantes) ?? [1]));
  // tabela só com dias que tiveram movimento; o gráfico mostra o período inteiro
  const recentes = dados ? [...dados.dias].reverse().filter((d) => d.visitantes || d.logins || d.loginsFalhos || d.novasContas) : [];

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-3 text-3xl font-extrabold text-white">
              <BarChart3 className="h-7 w-7 text-neon" /> Acessos
            </h1>
            <p className="mt-2 text-base text-zinc-300">Quem entrou no site e quem fez login, dia a dia.</p>
          </div>
          <div role="group" aria-label="Período" className="flex rounded-full border border-zinc-800 bg-surface p-1">
            {PERIODOS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setDias(p)}
                aria-pressed={dias === p}
                className={cn(
                  'min-h-11 rounded-full px-4 text-base transition-colors',
                  dias === p ? 'bg-neon/15 font-semibold text-neon' : 'text-zinc-300 hover:text-white',
                )}
              >
                {p} dias
              </button>
            ))}
          </div>
        </div>

        {erro && <p role="alert" className="mt-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-base text-red-200">{erro}</p>}

        {!dados && !erro && <p className="mt-6 text-base text-zinc-400">Carregando…</p>}

        {dados && (
          <>
            <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Numero rotulo="Visitantes" valor={dados.totais.visitantes} detalhe={`${dados.totais.visualizacoes} páginas vistas`} />
              <Numero rotulo="Logins" valor={dados.totais.logins} detalhe="entradas com senha certa" />
              <Numero rotulo="Pessoas que entraram" valor={dados.totais.pessoasLogadas} detalhe="contas diferentes com login" />
              <Numero rotulo="Contas novas" valor={dados.totais.novasContas} detalhe={`${dados.totais.contas} no total`} />
            </div>

            <Card className="mt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-white">Por dia</h2>
                <div className="flex gap-4 text-sm text-zinc-300">
                  <span className="flex items-center gap-2"><i className="h-3 w-3 rounded-sm bg-zinc-500" /> visitantes</span>
                  <span className="flex items-center gap-2"><i className="h-3 w-3 rounded-sm bg-neon" /> logins</span>
                </div>
              </div>
              <div className="mt-4 flex h-44 items-end gap-[2px] sm:gap-1" aria-hidden>
                {dados.dias.map((d) => (
                  <div key={d.dia} className="group relative flex h-full flex-1 flex-col justify-end" title={`${diaCurto(d.dia)}: ${d.visitantes} visitantes, ${d.logins} logins`}>
                    <div className="relative w-full rounded-t-sm bg-zinc-600 group-hover:bg-zinc-400" style={{ height: `${(d.visitantes / maxVisitantes) * 100}%` }}>
                      <div className="absolute bottom-0 left-1/4 w-1/2 rounded-t-sm bg-neon" style={{ height: d.visitantes ? `${Math.min(100, (d.logins / d.visitantes) * 100)}%` : 0 }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-2 flex justify-between text-sm text-zinc-400">
                <span>{diaCurto(dados.desde)}</span>
                <span>{diaCurto(dados.ate)}</span>
              </div>
            </Card>

            <div className="mt-4 grid gap-4 lg:grid-cols-3">
              <Card className="p-0 lg:col-span-2 sm:overflow-x-auto">
                <table className="w-full text-left text-base">
                  <thead className="text-sm text-zinc-400">
                    <tr>
                      <th className="p-3 sm:p-4">Dia</th>
                      <th className="p-3 text-right sm:p-4">Visitantes</th>
                      <th className="hidden p-4 text-right sm:table-cell">Páginas</th>
                      <th className="p-3 text-right sm:p-4">Logins</th>
                      <th className="hidden p-4 text-right sm:table-cell">Senha errada</th>
                      <th className="p-3 text-right sm:p-4">Contas novas</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentes.length === 0 && (
                      <tr className="border-t border-zinc-800"><td colSpan={6} className="p-4 text-zinc-300">Nenhum acesso neste período.</td></tr>
                    )}
                    {recentes.map((d) => (
                      <tr key={d.dia} className="border-t border-zinc-800">
                        <td className="p-3 sm:p-4"><span className="text-zinc-100">{diaCurto(d.dia)}</span> <span className="text-sm text-zinc-400">{diaSemana(d.dia)}</span></td>
                        <td className="p-3 text-right tabular-nums sm:p-4">{d.visitantes}</td>
                        <td className="hidden p-4 text-right tabular-nums sm:table-cell">{d.visualizacoes}</td>
                        <td className="p-3 text-right tabular-nums sm:p-4">{d.logins}</td>
                        <td className="hidden p-4 text-right tabular-nums sm:table-cell">{d.loginsFalhos}</td>
                        <td className="p-3 text-right tabular-nums sm:p-4">{d.novasContas}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>

              <Card>
                <h2 className="text-lg font-bold text-white">Últimos logins</h2>
                {dados.ultimosLogins.length === 0 ? (
                  <p className="mt-3 text-base text-zinc-300">Ninguém entrou desde que a contagem começou. Assim que alguém fizer login, aparece aqui.</p>
                ) : (
                  <ul className="mt-3 divide-y divide-zinc-800">
                    {dados.ultimosLogins.map((l) => (
                      <li key={l.email} className="py-2.5">
                        <div className="truncate text-base text-zinc-100">{l.nome}</div>
                        <div className="flex justify-between gap-2 text-sm text-zinc-400">
                          <span className="truncate">{l.email}</span>
                          <span className="shrink-0 tabular-nums">{quando(l.quando)}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>

            <p className="mt-4 text-sm text-zinc-400">
              Visitante é contado por aparelho (rede + navegador), sem robôs. A mesma pessoa no celular e no computador conta duas vezes. Dias sem nenhum acesso ficam fora da tabela.
              {dados.inicioDosDados && ` Dados desde ${diaCurto(dados.inicioDosDados)}.`}
            </p>
          </>
        )}
      </div>
    </AppShell>
  );
}

function Numero({ rotulo, valor, detalhe }: { rotulo: string; valor: number; detalhe: string }) {
  return (
    <Card className="p-4 sm:p-5">
      <div className="text-sm text-zinc-400">{rotulo}</div>
      <div className="mt-1 text-3xl font-extrabold tabular-nums text-white">{valor.toLocaleString('pt-BR')}</div>
      <div className="mt-1 text-sm text-zinc-400">{detalhe}</div>
    </Card>
  );
}
