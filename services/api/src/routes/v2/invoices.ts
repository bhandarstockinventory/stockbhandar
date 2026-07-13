import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { CreateInvoiceSchema, ErrorSchema, NotFoundErrorSchema, ConflictErrorSchema } from '@app/validation';
import { verifyAuth } from '../../plugins/auth';

export default async function (fastify: FastifyInstance) {
  fastify.addHook('preHandler', verifyAuth);

  const { invoiceRepo } = fastify.registry;

  // Create Invoice
  fastify.post('/', {
    schema: { tags: ['Invoices'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, body: CreateInvoiceSchema }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    try {
      const invoice = await invoiceRepo.createInvoice(bId, request.body);
      return reply.code(201).send(invoice);
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: err.message || 'Failed to create invoice' });
    }
  });

  // Get Invoices
  fastify.get('/', {
    schema: { tags: ['Invoices'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema },
      querystring: z.object({
        status: z.string().optional(),
        limit: z.coerce.number().optional().default(50),
        offset: z.coerce.number().optional().default(0)
      })
    }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    try {
      const invoices = await invoiceRepo.getInvoices(bId, request.query.status, request.query.limit, request.query.offset);
      return invoices;
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to fetch invoices' });
    }
  });

  // Get Invoice Detail
  fastify.get('/:id', {
    schema: { tags: ['Invoices'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, params: z.object({ id: z.coerce.number() }) }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    try {
      const invoice = await invoiceRepo.getInvoiceById(request.params.id, bId);
      if (!invoice) return reply.status(404).send({ error: 'Invoice not found' });
      return invoice;
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to fetch invoice details' });
    }
  });

  // Generate Invoice from Sale
  fastify.post('/generate-from-sale/:saleId', {
    schema: { tags: ['Invoices'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, params: z.object({ saleId: z.coerce.number() }) }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    try {
      const invoice = await invoiceRepo.generateFromSale(request.params.saleId, bId);
      return reply.code(201).send(invoice);
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(err.message === 'Sale not found' ? 404 : 500)
        .send({ error: err.message || 'Failed to generate invoice' });
    }
  });
}
