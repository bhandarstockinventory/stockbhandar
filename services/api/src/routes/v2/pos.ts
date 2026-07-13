import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';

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

const posRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.post('/checkout', {
    schema: {
      tags: ['POS'],
      summary: 'Complete a sale',
      body: {
        type: 'object',
        properties: {
          // Schema definition for Swagger if needed, but we'll rely on our manual validation here for simplicity
        }
      }
    },
  }, async (request, reply) => {
    const businessId = (request.user as any).businessId;
    const userId = (request.user as any).id;
    
    // In a real app we'd use fastify-zod, but for now we manually parse
    const data = CheckoutPayloadSchema.parse(request.body);

    const receipt = await fastify.registry.completeSaleWorkflow.execute({
      businessId,
      userId,
      customerId: data.customerId ?? null,
      registerSessionId: data.registerSessionId,
      terminalId: data.terminalId ?? null,
      businessTransactionId: data.businessTransactionId,
      idempotencyKey: data.idempotencyKey,
      items: data.items,
      payments: data.payments,
      discountTotal: data.discountTotal,
    });

    return reply.status(201).send(receipt);
  });
};

export default posRoutes;
