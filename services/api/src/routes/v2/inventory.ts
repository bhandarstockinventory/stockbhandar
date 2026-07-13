import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { ReceiveStockSchema, AdjustStockSchema, ErrorSchema, NotFoundErrorSchema, ConflictErrorSchema } from '@app/validation';
import { verifyAuth } from '../../plugins/auth';

export default async function (fastify: FastifyInstance) {
  fastify.addHook('preHandler', verifyAuth);

  const { receiveStock, adjustStock } = fastify.registry;

  // Receive Stock
  fastify.post('/receive', {
    schema: { tags: ['Inventory'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, body: ReceiveStockSchema }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    const userId = request.user!.userId;
    try {
      const result = await receiveStock.execute({
        businessId: bId,
        productId: (request.body as any).productId,
        locationId: (request.body as any).locationId,
        quantity: (request.body as any).quantity,
        referenceType: (request.body as any).referenceType,
        referenceId: (request.body as any).referenceId,
        reason: (request.body as any).reason,
        userId
      });
      return reply.code(201).send(result);
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: err.message || 'Failed to receive stock' });
    }
  });

  // Adjust Stock
  fastify.post('/adjust', {
    schema: { tags: ['Inventory'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, body: AdjustStockSchema }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    const userId = request.user!.userId;
    try {
      const result = await adjustStock.execute({
        businessId: bId,
        productId: (request.body as any).productId,
        locationId: (request.body as any).locationId,
        quantityAdjusted: (request.body as any).quantityAdjusted,
        reason: (request.body as any).reason,
        userId
      });
      return reply.code(201).send(result);
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: err.message || 'Failed to adjust stock' });
    }
  });
}
