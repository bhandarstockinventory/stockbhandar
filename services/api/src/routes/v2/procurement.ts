import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { ProcessGoodsReceiptWorkflow, ProcessGoodsReceiptCommand } from '@app/procurement';
import { IEventBus } from '@app/events';
import { IDocumentGeneratorGateway, IInventoryTransactionGateway, IProcurementRepository } from '@app/procurement';

// We'll wire up the implementation using fastify plugin DI later in registry.ts.
// For now, we extract them from fastify instance
export default async function (fastify: FastifyInstance) {
  
  const GRNRequestSchema = z.object({
    supplierId: z.number(),
    purchaseOrderId: z.number().nullable(),
    idempotencyKey: z.string().min(1),
    items: z.array(z.object({
      productId: z.number(),
      purchaseOrderItemId: z.number().nullable(),
      quantity: z.number().min(0.001),
      unitCost: z.number().min(0)
    })).min(1),
    notes: z.string().optional()
  });

  type GRNRequestType = z.infer<typeof GRNRequestSchema>;

  fastify.post(
    '/grn',
    {
      schema: {
        description: 'Process a Goods Receipt Note (GRN) to receive inventory',
        tags: ['Procurement'],
        body: GRNRequestSchema,
        response: {
          201: z.object({
            id: z.number(),
            documentNumber: z.string(),
            status: z.string()
          }),
        },
      },
    },
    async (request: FastifyRequest<{ Body: GRNRequestType }>, reply: FastifyReply) => {
      // In a real implementation, extract user and business ID from JWT
      const businessId = (request.user as any)?.businessId || 1;
      const userId = (request.user as any)?.id || 1;

      // Ensure use cases and gateways are wired up in Fastify context
      const workflow = fastify.registry.processGoodsReceiptWorkflow;

      const command: ProcessGoodsReceiptCommand = {
        businessId,
        userId,
        ...request.body
      };

      try {
        const grn = await workflow.execute(command);
        return reply.status(201).send({
          id: grn.id,
          documentNumber: grn.documentNumber,
          status: grn.status
        });
      } catch (error: any) {
        fastify.log.error(error);
        return reply.status(400).send({ error: error.message || 'Failed to process GRN' });
      }
    }
  );
}
