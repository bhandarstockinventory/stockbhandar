import { FastifyInstance } from 'fastify';
import { ErrorSchema } from '@app/validation';
import { z } from 'zod';
import { verifyAuth } from '../../plugins/auth';
import { ReplicationApplicationService } from '../../services/ReplicationApplicationService';

export default async function (fastify: FastifyInstance) {
  fastify.addHook('preHandler', verifyAuth);

  const replicationService = new ReplicationApplicationService();

  const SyncReplicationPayloadSchema = z.object({
    deviceId: z.string(),
    storeId: z.string(),
    tenantId: z.string(),
    lastServerSequence: z.number(),
    events: z.array(z.any())
  });

  fastify.post('/push', {
    schema: {
      tags: ['Sync'],
      body: SyncReplicationPayloadSchema,
    }
  }, async (request, reply) => {
    try {
      const payload = request.body as any;
      
      // Inject tenant ID from auth
      payload.tenantId = request.user!.businessId.toString();

      const result = await replicationService.processBatch(payload);
      return result;
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Replication failed', details: err.message });
    }
  });

  fastify.get('/status', async (request, reply) => {
    try {
      return { sequence: Date.now() }; // MVP
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to get sync status' });
    }
  });
}
