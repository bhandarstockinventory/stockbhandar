import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { 
  CreateTaxRateSchema, UpdateTaxRateSchema, 
  ErrorSchema, NotFoundErrorSchema, ConflictErrorSchema 
} from '@app/validation';
import { verifyAuth } from '../../plugins/auth';

export default async function (fastify: FastifyInstance) {
  fastify.addHook('preHandler', verifyAuth);

  const { searchTaxRates, getTaxRate, createTaxRate, updateTaxRate, archiveTaxRate } = fastify.registry;

  fastify.get('/', {
    schema: {
      tags: ['TaxRates'],
      summary: 'Search taxrates',
      querystring: z.object({ search: z.string().optional() })
    }
  }, async (request, reply) => {
    const { search } = request.query as { search?: string };
    const results = await searchTaxRates.execute(request.user.businessId, search);
    return { data: results };
  });

  fastify.get('/:id', {
    schema: {
      tags: ['TaxRates'],
      summary: 'Get TaxRate by ID',
      params: z.object({ id: z.coerce.number() }),
      response: {
        200: z.any(),
        404: NotFoundErrorSchema
      }
    }
  }, async (request, reply) => {
    const { id } = request.params as { id: number };
    try {
      const result = await getTaxRate.execute(id, request.user.businessId);
      return { data: result };
    } catch (e: any) {
      if (e.message.includes('not found')) return reply.status(404).send({ error: e.message });
      throw e;
    }
  });

  fastify.post('/', {
    schema: {
      tags: ['TaxRates'],
      summary: 'Create TaxRate',
      body: CreateTaxRateSchema,
      response: {
        201: z.any(),
        409: ConflictErrorSchema
      }
    }
  }, async (request, reply) => {
    try {
      const result = await createTaxRate.execute(request.user.businessId, request.user.id, request.body);
      return reply.status(201).send({ data: result });
    } catch (e: any) {
      if (e.message.includes('already exists')) return reply.status(409).send({ error: e.message });
      throw e;
    }
  });

  fastify.put('/:id', {
    schema: {
      tags: ['TaxRates'],
      summary: 'Update TaxRate',
      params: z.object({ id: z.coerce.number() }),
      body: UpdateTaxRateSchema,
      response: {
        200: z.any(),
        404: NotFoundErrorSchema
      }
    }
  }, async (request, reply) => {
    const { id } = request.params as { id: number };
    try {
      const result = await updateTaxRate.execute(id, request.user.businessId, request.user.id, request.body);
      return { data: result };
    } catch (e: any) {
      if (e.message.includes('not found')) return reply.status(404).send({ error: e.message });
      throw e;
    }
  });

  fastify.delete('/:id', {
    schema: {
      tags: ['TaxRates'],
      summary: 'Archive TaxRate',
      params: z.object({ id: z.coerce.number() }),
      response: {
        200: z.object({ success: z.boolean() }),
        404: NotFoundErrorSchema
      }
    }
  }, async (request, reply) => {
    const { id } = request.params as { id: number };
    try {
      await archiveTaxRate.execute(id, request.user.businessId, request.user.id);
      return { success: true };
    } catch (e: any) {
      if (e.message.includes('not found')) return reply.status(404).send({ error: e.message });
      throw e;
    }
  });
}
