import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { 
  CreatePriceListSchema, UpdatePriceListSchema, 
  ErrorSchema, NotFoundErrorSchema, ConflictErrorSchema 
} from '@app/validation';
import { verifyAuth } from '../../plugins/auth';

export default async function (fastify: FastifyInstance) {
  fastify.addHook('preHandler', verifyAuth);

  const { searchPriceLists, getPriceList, createPriceList, updatePriceList, archivePriceList } = fastify.registry;

  fastify.get('/', {
    schema: {
      tags: ['PriceLists'],
      summary: 'Search pricelists',
      querystring: z.object({ search: z.string().optional() })
    }
  }, async (request, reply) => {
    const { search } = request.query as { search?: string };
    const results = await searchPriceLists.execute(request.user.businessId, search);
    return { data: results };
  });

  fastify.get('/:id', {
    schema: {
      tags: ['PriceLists'],
      summary: 'Get PriceList by ID',
      params: z.object({ id: z.coerce.number() }),
      response: {
        200: z.any(),
        404: NotFoundErrorSchema
      }
    }
  }, async (request, reply) => {
    const { id } = request.params as { id: number };
    try {
      const result = await getPriceList.execute(id, request.user.businessId);
      return { data: result };
    } catch (e: any) {
      if (e.message.includes('not found')) return reply.status(404).send({ error: e.message });
      throw e;
    }
  });

  fastify.post('/', {
    schema: {
      tags: ['PriceLists'],
      summary: 'Create PriceList',
      body: CreatePriceListSchema,
      response: {
        201: z.any(),
        409: ConflictErrorSchema
      }
    }
  }, async (request, reply) => {
    try {
      const result = await createPriceList.execute(request.user.businessId, request.user.id, request.body);
      return reply.status(201).send({ data: result });
    } catch (e: any) {
      if (e.message.includes('already exists')) return reply.status(409).send({ error: e.message });
      throw e;
    }
  });

  fastify.put('/:id', {
    schema: {
      tags: ['PriceLists'],
      summary: 'Update PriceList',
      params: z.object({ id: z.coerce.number() }),
      body: UpdatePriceListSchema,
      response: {
        200: z.any(),
        404: NotFoundErrorSchema
      }
    }
  }, async (request, reply) => {
    const { id } = request.params as { id: number };
    try {
      const result = await updatePriceList.execute(id, request.user.businessId, request.user.id, request.body);
      return { data: result };
    } catch (e: any) {
      if (e.message.includes('not found')) return reply.status(404).send({ error: e.message });
      throw e;
    }
  });

  fastify.delete('/:id', {
    schema: {
      tags: ['PriceLists'],
      summary: 'Archive PriceList',
      params: z.object({ id: z.coerce.number() }),
      response: {
        200: z.object({ success: z.boolean() }),
        404: NotFoundErrorSchema
      }
    }
  }, async (request, reply) => {
    const { id } = request.params as { id: number };
    try {
      await archivePriceList.execute(id, request.user.businessId, request.user.id);
      return { success: true };
    } catch (e: any) {
      if (e.message.includes('not found')) return reply.status(404).send({ error: e.message });
      throw e;
    }
  });
}
