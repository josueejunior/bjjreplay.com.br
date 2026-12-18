/**
 * Retirar do ar uma entrega já feita (Lucas 18/12): a luta errada, ou de outra pessoa, some do atleta e de toda
 * listagem, e o site para de assinar URL para ela. O registro e o vídeo no R2 ficam, para auditoria e para restaurar.
 * Usado pelo Mac (PATCH /api/service/entregas/:id) e pelo admin (PATCH /api/admin/entregas/:id).
 */
import type Database from 'better-sqlite3';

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

const estado = (l: Linha): EstadoRetirada => ({
  id: l.id_luta,
  retirada: l.retirada_em !== null,
  motivo: l.retirada_motivo,
  retiradaEm: l.retirada_em,
  retiradaPor: l.retirada_por,
});

/**
 * Retira (`retirada: true`) ou restaura (`false`). Idempotente: retirar de novo não troca data, motivo nem autor.
 * Devolve null se a entrega não existe.
 */
export function definirRetirada(
  db: Database.Database,
  id: number,
  { retirada, motivo, por, agora = new Date() }: { retirada: boolean; motivo?: string | null; por: string; agora?: Date },
): EstadoRetirada | null {
  const atual = db
    .prepare('SELECT id_luta, retirada_em, retirada_motivo, retirada_por FROM biblioteca_lutas WHERE id_luta = ?')
    .get(id) as Linha | undefined;
  if (!atual) return null;
  if (retirada && atual.retirada_em === null) {
    db.prepare('UPDATE biblioteca_lutas SET retirada_em = ?, retirada_motivo = ?, retirada_por = ? WHERE id_luta = ?')
      .run(agora.toISOString(), motivo ?? null, por, id);
  } else if (!retirada && atual.retirada_em !== null) {
    db.prepare('UPDATE biblioteca_lutas SET retirada_em = NULL, retirada_motivo = NULL, retirada_por = NULL WHERE id_luta = ?')
      .run(id);
  }
  return estado(db.prepare('SELECT id_luta, retirada_em, retirada_motivo, retirada_por FROM biblioteca_lutas WHERE id_luta = ?').get(id) as Linha);
}
