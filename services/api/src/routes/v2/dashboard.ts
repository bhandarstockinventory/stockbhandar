import { FastifyInstance } from 'fastify';
import { ErrorSchema, NotFoundErrorSchema, ConflictErrorSchema } from '@app/validation';
import { verifyAuth } from '../../plugins/auth';

export default async function (fastify: FastifyInstance) {
  fastify.addHook('preHandler', verifyAuth);

  const { dashboardRepo } = fastify.registry;

  // Get Dashboard Stats
  fastify.get('/', async (request, reply) => {
    const bId = request.user!.businessId;
    try {
      const stats = await dashboardRepo.getStats(bId);
      return stats;
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to fetch dashboard stats' });
    }
  });
}
