/** Admin: lista as entregas dos atletas e retira/restaura uma do ar (Lucas 18/12; regra em lib/retirada-entrega.ts). */
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { db } from '../lib/db.js';
import { definirRetirada } from '../lib/retirada-entrega.js';
import type { JwtPayload } from '../plugins/auth.js';

interface LinhaAdmin {
  id_luta: number;
  aluno_id: string;
  aluno_nome: string;
  data: string;
  queued_at: string;
  match_label: string | null;
  mat: string | null;
  event_name: string | null;
  versao: number | null;
  retirada_em: string | null;
  retirada_motivo: string | null;
  retirada_por: string | null;
}

export async function entregasAdminRoutes(app: FastifyInstance) {
  app.get<{ Querystring: { retiradas?: string; busca?: string; limite?: string } }>(
    '/api/admin/entregas',
    { preHandler: [app.requireAdmin] },
    async (request) => {
      const retiradas = request.query.retiradas === '1';
      const busca = (request.query.busca ?? '').trim();
      const limite = Math.min(Math.max(Number(request.query.limite) || 200, 1), 500);
      const linhas = db
        .prepare(
          `SELECT b.id_luta, b.aluno_id, u.name AS aluno_nome, b.data, b.queued_at, b.match_label, b.mat, b.event_name,
                  b.versao, b.retirada_em, b.retirada_motivo, b.retirada_por
           FROM biblioteca_lutas b JOIN users u ON u.id = b.aluno_id
           WHERE (b.retirada_em IS NOT NULL) = @retiradas
             AND (@busca = '' OR u.name LIKE @like OR b.match_label LIKE @like OR CAST(b.id_luta AS TEXT) = @busca)
           ORDER BY b.queued_at DESC LIMIT @limite`,
        )
        .all({ retiradas: retiradas ? 1 : 0, busca, like: `%${busca}%`, limite }) as LinhaAdmin[];
      return linhas.map((l) => ({
        id: l.id_luta,
        atletaId: l.aluno_id,
        atleta: l.aluno_nome,
        data: l.data,
        entregueEm: l.queued_at,
        luta: l.match_label,
        tatame: l.mat,
        titulo: l.event_name,
        versao: l.versao ?? 1,
        retirada: l.retirada_em !== null,
        motivo: l.retirada_motivo,
        retiradaEm: l.retirada_em,
        retiradaPor: l.retirada_por,
      }));
    },
  );

  app.patch<{ Params: { id: string } }>('/api/admin/entregas/:id', { preHandler: [app.requireAdmin] }, async (request, reply) => {
    const body = z
      .object({ retirada: z.boolean(), motivo: z.string().trim().min(3, 'Informe o motivo').max(280).optional() })
      .refine((b) => !b.retirada || b.motivo, { message: 'Informe o motivo da retirada', path: ['motivo'] })
      .parse(request.body ?? {});
    const id = Number(request.params.id);
    const u = request.user as JwtPayload;
    const r = Number.isInteger(id)
      ? definirRetirada(db, id, { retirada: body.retirada, motivo: body.motivo, por: `admin:${u.email ?? u.sub}` })
      : null;
    if (!r) return reply.code(404).send({ detail: 'Entrega não encontrada' });
    return r;
  });
}
