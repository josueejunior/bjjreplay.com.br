/**
 * Retirar do ar uma entrega já feita (Lucas 18/12): a luta errada, ou de outra pessoa, some do atleta e de toda
 * listagem, e o site para de assinar URL para ela. O registro e o vídeo no R2 ficam, para auditoria e para restaurar.
 * Usado pelo Mac (PATCH /api/service/entregas/:id) e pelo admin (/api/admin/entregas).
 */
import type Database from 'better-sqlite3';
import { z } from 'zod';

export const LIMITE_PADRAO = 200;
export const LIMITE_MAXIMO = 500;

/** Corpo comum aos dois PATCH: retirar pede motivo, restaurar não. */
export const retiradaSchema = z
  .object({
    retirada: z.boolean().optional(),
    motivo: z.string().trim().min(3, 'Informe o motivo').max(280).optional(),
  })
  .refine((b) => b.retirada !== true || b.motivo, { message: 'Informe o motivo da retirada', path: ['motivo'] });

/** Quem retirou, para a auditoria: `servico:<rótulo do token>` ou `admin:<e-mail>`. */
export function autorRetirada(origem: 'servico' | 'admin', quem: string | undefined): string {
  if (!quem) throw Object.assign(new Error('Sem identidade para registrar a retirada'), { statusCode: 401 });
  return `${origem}:${quem}`;
}

export interface EstadoRetirada {
  id: number;
  retirada: boolean;
  motivo: string | null;
  retiradaEm: string | null;
  retiradaPor: string | null;
}

interface Linha {
  id_luta: number;
  retirada_em: string | null;
  retirada_motivo: string | null;
  retirada_por: string | null;
}

function buscarLinha(db: Database.Database, id: number): Linha | undefined {
  return db
    .prepare('SELECT id_luta, retirada_em, retirada_motivo, retirada_por FROM biblioteca_lutas WHERE id_luta = ?')
    .get(id) as Linha | undefined;
}

const estado = (l: Linha): EstadoRetirada => ({
  id: l.id_luta,
  retirada: l.retirada_em !== null,
  motivo: l.retirada_motivo,
  retiradaEm: l.retirada_em,
  retiradaPor: l.retirada_por,
});

/** Estado atual da retirada, ou null se a entrega não existe. */
export function lerRetirada(db: Database.Database, id: number): EstadoRetirada | null {
  const l = buscarLinha(db, id);
  return l ? estado(l) : null;
}

/**
 * Retira (`retirada: true`) ou restaura (`false`). Idempotente: retirar de novo não troca data, motivo nem autor.
 * Devolve o estado relido do banco, ou null se a entrega não existe.
 */
export function definirRetirada(
  db: Database.Database,
  id: number,
  { retirada, motivo, por, agora = new Date() }: { retirada: boolean; motivo?: string | null; por: string; agora?: Date },
): EstadoRetirada | null {
  const atual = buscarLinha(db, id);
  if (!atual) return null;
  if (retirada && atual.retirada_em === null) {
    db.prepare('UPDATE biblioteca_lutas SET retirada_em = ?, retirada_motivo = ?, retirada_por = ? WHERE id_luta = ?')
      .run(agora.toISOString(), motivo ?? null, por, id);
  } else if (!retirada && atual.retirada_em !== null) {
    db.prepare('UPDATE biblioteca_lutas SET retirada_em = NULL, retirada_motivo = NULL, retirada_por = NULL WHERE id_luta = ?')
      .run(id);
  }
  return lerRetirada(db, id);
}

export interface EntregaAdmin {
  id: number;
  atletaId: string;
  atleta: string;
  data: string;
  entregueEm: string;
  luta: string | null;
  tatame: string | null;
  titulo: string | null;
  versao: number;
  retirada: boolean;
  motivo: string | null;
  retiradaEm: string | null;
  retiradaPor: string | null;
}

/** Entregas para a tela do admin: só as no ar ou só as retiradas, com busca por atleta, luta ou nº. */
export function listarEntregasAdmin(
  db: Database.Database,
  { retiradas, busca = '', limite = LIMITE_PADRAO }: { retiradas: boolean; busca?: string; limite?: number },
): EntregaAdmin[] {
  const teto = Math.min(Math.max(limite || LIMITE_PADRAO, 1), LIMITE_MAXIMO);
  const termo = busca.trim();
  const linhas = db
    .prepare(
      `SELECT b.id_luta, b.aluno_id, u.name AS aluno_nome, b.data, b.queued_at, b.match_label, b.mat, b.event_name,
              b.versao, b.retirada_em, b.retirada_motivo, b.retirada_por
       FROM biblioteca_lutas b JOIN users u ON u.id = b.aluno_id
       WHERE (b.retirada_em IS NOT NULL) = @retiradas
         AND (@termo = '' OR u.name LIKE @like OR b.match_label LIKE @like OR CAST(b.id_luta AS TEXT) = @termo)
       ORDER BY b.queued_at DESC LIMIT @teto`,
    )
    .all({ retiradas: retiradas ? 1 : 0, termo, like: `%${termo}%`, teto }) as (Linha & {
    aluno_id: string; aluno_nome: string; data: string; queued_at: string; match_label: string | null;
    mat: string | null; event_name: string | null; versao: number | null;
  })[];
  return linhas.map((l) => ({
    ...estado(l),
    atletaId: l.aluno_id,
    atleta: l.aluno_nome,
    data: l.data,
    entregueEm: l.queued_at,
    luta: l.match_label,
    tatame: l.mat,
    titulo: l.event_name,
    versao: l.versao ?? 1,
  }));
}
