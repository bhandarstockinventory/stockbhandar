import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { CreateReturnSchema, ErrorSchema, NotFoundErrorSchema, ConflictErrorSchema } from '@app/validation';
import { verifyAuth } from '../../plugins/auth';

export default async function (fastify: FastifyInstance) {
  fastify.addHook('preHandler', verifyAuth);

  const { returnRepo } = fastify.registry;

  // Create Return
  fastify.post('/', {
    schema: { tags: ['Returns'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, body: CreateReturnSchema }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    const userId = request.user!.userId;
    try {
      const returnData = await returnRepo.createReturn(bId, userId, request.body);
      return reply.code(201).send(returnData);
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(err.message.includes('not found') || err.message.includes('Cannot return') ? 400 : 500)
        .send({ error: err.message || 'Failed to create return' });
    }
  });

  // Get Returns
  fastify.get('/', {
    schema: { tags: ['Returns'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema },
      querystring: z.object({
        limit: z.coerce.number().optional().default(50),
        offset: z.coerce.number().optional().default(0)
      })
    }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    try {
      const returns = await returnRepo.getReturns(bId, request.query.limit, request.query.offset);
      return returns;
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to fetch returns' });
    }
  });

  // Get Return Detail
  fastify.get('/:id', {
    schema: { tags: ['Returns'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, params: z.object({ id: z.coerce.number() }) }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    try {
      const returnDetail = await returnRepo.getReturnDetail(request.params.id, bId);
      if (!returnDetail) return reply.status(404).send({ error: 'Return not found' });
      return returnDetail;
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to fetch return details' });
    }
  });
}
