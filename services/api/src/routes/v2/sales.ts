import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { ErrorSchema } from '@app/validation';
import { verifyAuth } from '../../plugins/auth';

const CheckoutPayloadSchema = z.object({
  customerId: z.number().nullable().optional(),
  registerSessionId: z.string(),
  terminalId: z.string().nullable().optional(),
  businessTransactionId: z.string(),
  idempotencyKey: z.string(),
  items: z.array(
    z.object({
      productId: z.number(),
      quantity: z.number().positive(),
      unitPrice: z.number().min(0),
      taxAmount: z.number().min(0),
      discountAmount: z.number().min(0),
    })
  ).min(1),
  payments: z.array(
    z.object({
      method: z.string(),
      amount: z.number().positive(),
      provider: z.string().nullable().optional(),
      referenceNumber: z.string().nullable().optional(),
      notes: z.string().nullable().optional(),
    })
  ).min(1),
  discountTotal: z.number().min(0).optional(),
});

export default async function (fastify: FastifyInstance) {
  fastify.addHook('preHandler', verifyAuth);

  fastify.post('/checkout', {
    schema: { 
      tags: ['Sales'], 
      response: { 400: ErrorSchema, 500: ErrorSchema }, 
      body: CheckoutPayloadSchema 
    }
  }, async (request, reply) => {
    const businessId = request.user!.businessId;
    const userId = request.user!.userId;
    try {
      const receipt = await fastify.registry.completeSaleWorkflow.execute({
        businessId,
        userId,
        ...request.body as any,
      });
      return reply.code(201).send(receipt);
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: err.message || 'Failed to complete checkout' });
    }
  });

  // Keep existing endpoints if any... (e.g. GET /)
}
