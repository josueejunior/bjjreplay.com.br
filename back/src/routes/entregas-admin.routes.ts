/** Admin: lista as entregas dos atletas e retira/restaura uma do ar (Lucas 18/12; regra em lib/retirada-entrega.ts). */
import type { FastifyInstance } from 'fastify';
import { db } from '../lib/db.js';
import { autorRetirada, definirRetirada, listarEntregasAdmin, retiradaSchema } from '../lib/retirada-entrega.js';
import type { JwtPayload } from '../plugins/auth.js';

export async function entregasAdminRoutes(app: FastifyInstance) {
  app.get<{ Querystring: { retiradas?: string; busca?: string; limite?: string } }>(
    '/api/admin/entregas',
    { preHandler: [app.requireAdmin] },
    async (request) =>
      listarEntregasAdmin(db, {
        retiradas: request.query.retiradas === '1',
        busca: request.query.busca,
        limite: Number(request.query.limite),
      }),
  );

  app.patch<{ Params: { id: string } }>('/api/admin/entregas/:id', { preHandler: [app.requireAdmin] }, async (request, reply) => {
    const body = retiradaSchema.parse(request.body ?? {});
    if (body.retirada === undefined) return reply.code(400).send({ detail: 'Informe retirada: true ou false' });
    const id = Number(request.params.id);
    const r = Number.isInteger(id)
      ? definirRetirada(db, id, { retirada: body.retirada, motivo: body.motivo, por: autorRetirada('admin', (request.user as JwtPayload).email) })
      : null;
    if (!r) return reply.code(404).send({ detail: 'Entrega não encontrada' });
    return r;
  });
}
