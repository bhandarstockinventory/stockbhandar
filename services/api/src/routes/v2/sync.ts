import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { verifyAuth } from '../../plugins/auth';

export default async function (fastify: FastifyInstance) {
  fastify.addHook('preHandler', verifyAuth);

  fastify.get('/pull', {
    schema: {
      querystring: z.object({
        since: z.string().optional().default('0'),
        tables: z.string().optional().default('products,customers,sales')
      })
    }
  }, async (request, reply) => {
    const { since, tables } = request.query;
    const sinceSeq = parseInt(since, 10);
    const tablesList = tables.split(',').map(t => t.trim());
    const businessId = request.user!.businessId;

    try {
      const changes = await fastify.registry.syncRepo.getChangedRecords(businessId, sinceSeq, tablesList);
      const currentSequence = await fastify.registry.syncRepo.getCurrentSequence(businessId);

      return {
        sequence: currentSequence,
        changes
      };
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to pull sync data' });
    }
  });

  const SyncBatchItemSchema = z.object({
    queue_id: z.number().optional(),
    idempotency_key: z.string().optional(),
    action: z.string(),
    payload: z.any()
  });

  fastify.post('/batch', {
    schema: {
      body: z.array(SyncBatchItemSchema)
    }
  }, async (request, reply) => {
    const actions = request.body;
    const results: any[] = [];
    const businessId = request.user!.businessId;
    const userId = request.user!.userId;
    const { productRepo, customerRepo, checkoutService, inventoryService, syncRepo } = fastify.registry;

    for (const item of actions) {
      const key = item.idempotency_key || `legacy_queue_${item.queue_id}`;
      
      if (key) {
        const existingResult = await syncRepo.checkIdempotencyKey(businessId, key);
        if (existingResult) {
          results.push({ ...existingResult, status: 'success', cached: true });
          continue;
        }
      }

      try {
        let resultData: any = null;

        switch (item.action) {
          case 'create_product':
            resultData = await productRepo.create({ ...item.payload, businessId });
            break;
          case 'update_product':
            resultData = await productRepo.update(item.payload.id, businessId, item.payload);
            break;
          case 'create_sale':
            resultData = await checkoutService.checkout(businessId, userId, item.payload);
            break;
          case 'create_customer':
            resultData = await customerRepo.create({ ...item.payload, businessId });
            break;
          case 'adjust_stock':
            resultData = await inventoryService.adjustStock(businessId, userId, item.payload);
            break;
          default:
            throw new Error(`Unknown action: ${item.action}`);
        }

        const successResult = {
          queue_id: item.queue_id,
          idempotency_key: key,
          action: item.action,
          remote_id: resultData?.id,
          status: 'success'
        };
        
        if (key) {
           await syncRepo.recordIdempotencyKey(businessId, key, successResult);
        }
        
        results.push(successResult);
        
      } catch (err: any) {
        fastify.log.error(`Batch action ${item.action} failed: ${err.message}`);
        results.push({
          queue_id: item.queue_id,
          idempotency_key: key,
          action: item.action,
          status: 'error',
          error: err.message
        });
      }
    }

    return { results };
  });

  fastify.get('/status', async (request, reply) => {
    try {
      const currentSequence = await fastify.registry.syncRepo.getCurrentSequence(request.user!.businessId);
      return { sequence: currentSequence };
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to get sync status' });
    }
  });
}
