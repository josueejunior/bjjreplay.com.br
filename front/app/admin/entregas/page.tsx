'use client';

import { Fragment, useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { EyeOff } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/lib/hooks/useAuth';
import { definirRetiradaEntrega, getEntregasAdmin, type EntregaAdmin } from '@/lib/api/endpoints';
import { dataHora } from '@/lib/chamados-rotulos';
import { cn } from '@/lib/utils/cn';

/** Espera depois da última tecla da busca antes de consultar. */
const ESPERA_BUSCA_MS = 250;
const MOTIVO_MINIMO = 3;
const campo = 'h-11 rounded-lg border border-zinc-700 bg-surface-raised px-3 text-base text-zinc-100';

/** Retirar do ar uma entrega errada (Lucas 18/12): some do atleta, o vídeo fica guardado e dá para restaurar. */
export default function EntregasAdminPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [retiradas, setRetiradas] = useState(false);
  const [busca, setBusca] = useState('');
  const [linhas, setLinhas] = useState<EntregaAdmin[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [aberta, setAberta] = useState<number | null>(null);
  const [motivo, setMotivo] = useState('');
  const [salvando, setSalvando] = useState(false);

  const carregar = useCallback(async () => {
    try {
      setLinhas(await getEntregasAdmin({ retiradas, busca: busca.trim() }));
      setErro(null);
    } catch {
      setErro('Não consegui carregar as entregas.');
    }
  }, [retiradas, busca]);

  useEffect(() => {
    if (!authLoading && user && !user.isAdmin) router.replace('/dashboard');
  }, [authLoading, user, router]);
  useEffect(() => {
    if (!user?.isAdmin) return;
    const t = setTimeout(() => void carregar(), ESPERA_BUSCA_MS);
    return () => clearTimeout(t);
  }, [user, carregar]);

  const salvar = async (id: number, body: { retirada: boolean; motivo?: string }, falha: string) => {
    setSalvando(true);
    try {
      await definirRetiradaEntrega(id, body);
      setAberta(null);
      setMotivo('');
      await carregar();
    } catch (err) {
      const detalhe = (err as { response?: { data?: { detail?: string } } }).response?.data?.detail;
      setErro(detalhe ? `${falha} ${detalhe}` : falha);
    } finally {
      setSalvando(false);
    }
  };
  const retirar = (id: number) => salvar(id, { retirada: true, motivo: motivo.trim() }, 'Não consegui retirar a entrega.');
  const restaurar = (id: number) => salvar(id, { retirada: false }, 'Não consegui restaurar a entrega.');

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <h1 className="flex items-center gap-3 text-3xl font-extrabold text-white">
          <EyeOff className="h-7 w-7 text-neon" /> Entregas
        </h1>
        <p className="mt-2 text-base text-zinc-300">
          Luta errada ou de outra pessoa? Retire a entrega: ela some da biblioteca do atleta na hora. O vídeo continua guardado e dá para restaurar.
        </p>
        {erro && <p role="alert" className="mt-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-base text-red-200">{erro}</p>}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <div role="tablist" aria-label="Quais entregas" className="flex rounded-lg border border-zinc-700 p-1">
            {[false, true].map((r) => (
              <button key={String(r)} type="button" role="tab" aria-selected={retiradas === r} onClick={() => { setRetiradas(r); setAberta(null); }}
                className={cn('h-9 rounded-md px-4 text-base font-medium', retiradas === r ? 'bg-neon/15 text-white' : 'text-zinc-400 hover:text-zinc-200')}>
                {r ? 'Retiradas' : 'No ar'}
              </button>
            ))}
          </div>
          <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar atleta, luta ou nº" aria-label="Buscar" className={cn(campo, 'w-full sm:w-72')} />
        </div>

        <Card className="mt-4 p-0 sm:overflow-x-auto">
          {!linhas ? (
            <p className="p-5 text-base text-zinc-400">Carregando…</p>
          ) : linhas.length === 0 ? (
            <p className="p-5 text-base text-zinc-300">{retiradas ? 'Nenhuma entrega retirada.' : 'Nenhuma entrega encontrada.'}</p>
          ) : (
            <table className="block w-full text-left text-base sm:table">
              <thead className="hidden text-sm text-zinc-400 sm:table-header-group">
                <tr><th className="p-4">Nº</th><th className="p-4">Atleta</th><th className="p-4">Luta</th><th className="p-4">{retiradas ? 'Retirada' : 'Entregue em'}</th><th className="p-4">Ação</th></tr>
              </thead>
              <tbody className="block sm:table-row-group">
                {linhas.map((e) => (
                  <Fragment key={e.id}>
                    <tr className="block border-t border-zinc-800 align-top sm:table-row">
                      <td className="block px-4 pt-3 text-sm text-zinc-400 sm:table-cell sm:p-4">#{e.id}</td>
                      <td className="block px-4 py-1 font-semibold text-white sm:table-cell sm:p-4">{e.atleta}</td>
                      <td className="block px-4 py-1 text-zinc-300 sm:table-cell sm:p-4">
                        {[e.titulo, e.luta, e.tatame].filter(Boolean).join(' · ') || '—'}{e.versao > 1 ? ` · v${e.versao}` : ''}
                      </td>
                      <td className="block px-4 py-1 text-zinc-300 sm:table-cell sm:p-4">
                        {retiradas ? (
                          <>
                            <div>{e.retiradaEm ? dataHora(e.retiradaEm) : '—'}</div>
                            <div className="text-sm text-zinc-400">{e.motivo}{e.retiradaPor ? ` · ${e.retiradaPor}` : ''}</div>
                          </>
                        ) : dataHora(e.entregueEm)}
                      </td>
                      <td className="block px-4 pb-3 pt-1 sm:table-cell sm:p-4">
                        {retiradas ? (
                          <Button type="button" variant="secondary" disabled={salvando} onClick={() => void restaurar(e.id)}>Restaurar</Button>
                        ) : (
                          <Button type="button" variant="secondary" onClick={() => { setAberta(aberta === e.id ? null : e.id); setMotivo(''); }}>
                            {aberta === e.id ? 'Cancelar' : 'Retirar entrega'}
                          </Button>
                        )}
                      </td>
                    </tr>
                    {aberta === e.id && (
                      <FormMotivoRetirada id={e.id} motivo={motivo} onMotivo={setMotivo} salvando={salvando} onRetirar={() => void retirar(e.id)} />
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>
    </AppShell>
  );
}

function FormMotivoRetirada({ id, motivo, onMotivo, salvando, onRetirar }: {
  id: number; motivo: string; onMotivo: (m: string) => void; salvando: boolean; onRetirar: () => void;
}) {
  return (
    <tr className="block bg-surface-raised/50 sm:table-row">
      <td colSpan={5} className="block p-5 sm:table-cell">
        <label htmlFor={`m-${id}`} className="block text-base font-medium text-zinc-200">Motivo da retirada</label>
        <input id={`m-${id}`} value={motivo} maxLength={280} onChange={(ev) => onMotivo(ev.target.value)}
          placeholder="Ex.: a dupla do vídeo é de outra pessoa" className={cn(campo, 'mt-2 w-full')} />
        <Button type="button" className="mt-3" disabled={salvando || motivo.trim().length < MOTIVO_MINIMO} onClick={onRetirar}>
          Retirar do ar
        </Button>
      </td>
    </tr>
  );
}
