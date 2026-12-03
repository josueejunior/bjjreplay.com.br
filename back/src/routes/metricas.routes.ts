import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { optionalUser } from '../plugins/auth.js';
import { registrarEvento, resumoMetricas } from '../lib/metricas.db.js';

const visitaSchema = z.object({
  pagina: z.string().max(200).regex(/^\//, 'pagina deve começar com /'),
});

const resumoSchema = z.object({
  dias: z.coerce.number().int().min(7).max(90).default(30),
});

export async function metricasRoutes(app: FastifyInstance) {
  // Público e sem resposta útil: o front chama a cada troca de página.
  app.post('/api/metricas/visita', async (request, reply) => {
    const body = visitaSchema.safeParse(request.body);
    if (!body.success) return reply.code(204).send();
    const user = await optionalUser(request);
    registrarEvento(request, 'visita', { userId: user?.id, pagina: body.data.pagina });
    return reply.code(204).send();
  });

  app.get('/api/admin/metricas', { preHandler: [app.requireAdmin] }, async (request) => {
    const { dias } = resumoSchema.parse(request.query);
    return resumoMetricas(dias);
  });
}
