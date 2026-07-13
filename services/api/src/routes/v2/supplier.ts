import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { SupplierSchema, CreatePOSchema, ErrorSchema, NotFoundErrorSchema, ConflictErrorSchema } from '@app/validation';
import { verifyAuth } from '../../plugins/auth';

export default async function (fastify: FastifyInstance) {
  fastify.addHook('preHandler', verifyAuth);

  const { supplierRepo } = fastify.registry;

  // Create Supplier
  fastify.post('/', {
    schema: { tags: ['Supplier'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, body: SupplierSchema }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    try {
      const supplier = await supplierRepo.createSupplier(bId, request.body);
      return reply.code(201).send(supplier);
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to create supplier' });
    }
  });

  // Get Suppliers
  fastify.get('/', async (request, reply) => {
    const bId = request.user!.businessId;
    try {
      const suppliers = await supplierRepo.getSuppliers(bId);
      return suppliers;
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to fetch suppliers' });
    }
  });

  // Get Supplier by ID
  fastify.get('/:id', {
    schema: { tags: ['Supplier'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, params: z.object({ id: z.coerce.number() }) }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    try {
      const supplier = await supplierRepo.getSupplierById(request.params.id, bId);
      if (!supplier) return reply.status(404).send({ error: 'Supplier not found' });
      return supplier;
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to fetch supplier' });
    }
  });

  // Update Supplier
  fastify.put('/:id', {
    schema: { tags: ['Supplier'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, 
      params: z.object({ id: z.coerce.number() }),
      body: SupplierSchema
    }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    try {
      const supplier = await supplierRepo.updateSupplier(request.params.id, bId, request.body);
      if (!supplier) return reply.status(404).send({ error: 'Supplier not found' });
      return supplier;
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to update supplier' });
    }
  });

  // Create PO
  fastify.post('/po', {
    schema: { tags: ['Supplier'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, body: CreatePOSchema }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    const userId = request.user!.userId;
    try {
      const po = await supplierRepo.createPO(bId, userId, request.body);
      return reply.code(201).send(po);
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: err.message });
    }
  });

  // Get POs
  fastify.get('/po', {
    schema: { tags: ['Supplier'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema },
      querystring: z.object({
        status: z.string().optional(),
        limit: z.coerce.number().optional().default(50),
        offset: z.coerce.number().optional().default(0)
      })
    }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    try {
      const pos = await supplierRepo.getPOs(bId, request.query.status, request.query.limit, request.query.offset);
      return pos;
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to fetch POs' });
    }
  });

  // Get PO by ID
  fastify.get('/po/:id', {
    schema: { tags: ['Supplier'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, params: z.object({ id: z.coerce.number() }) }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    try {
      const po = await supplierRepo.getPOById(request.params.id, bId);
      if (!po) return reply.status(404).send({ error: 'PO not found' });
      return po;
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to fetch PO' });
    }
  });

  // Receive PO
  fastify.post('/po/:id/receive', {
    schema: { tags: ['Supplier'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, params: z.object({ id: z.coerce.number() }) }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    try {
      const success = await supplierRepo.receivePO(request.params.id, bId);
      if (!success) return reply.status(404).send({ error: 'PO not found or already received' });
      return { message: 'PO received, stock updated' };
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: err.message });
    }
  });
}
