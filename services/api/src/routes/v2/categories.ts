import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { CreateCategorySchema, UpdateCategorySchema, ErrorSchema } from '@app/validation'; 
import { verifyAuth } from '../../plugins/auth';

export default async function (fastify: FastifyInstance) {
  fastify.addHook('preHandler', verifyAuth);

  const { searchCategories, getCategory, createCategory, updateCategory, archiveCategory } = fastify.registry;

  // Search
  fastify.get('/', {
    schema: {
      querystring: z.object({ q: z.string().optional() })
    }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    const { q } = request.query as any;
    try {
      const results = await searchCategories.execute(bId, q);
      return { data: results, total: results.length };
    } catch (err: any) {
      fastify.log.error(err);
      return reply.code(500).send({ error: err.message });
    }
  });

  // Get One
  fastify.get('/:id', {
    schema: {
      params: z.object({ id: z.coerce.number() })
    }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    const { id } = request.params as any;
    try {
      const result = await getCategory.execute(id, bId);
      if (!result) return reply.code(404).send({ error: 'Not found' });
      return result;
    } catch (err: any) {
      fastify.log.error(err);
      return reply.code(500).send({ error: err.message });
    }
  });

  // Create
  fastify.post('/', {
    schema: {
      body: CreateCategorySchema,
      response: { 201: z.any(), 400: ErrorSchema }
    }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    const uId = request.user!.userId;
    try {
      const result = await createCategory.execute(bId, uId, request.body as any);
      return reply.code(201).send(result);
    } catch (err: any) {
      fastify.log.error(err);
      return reply.code(400).send({ error: err.message });
    }
  });

  // Update
  fastify.put('/:id', {
    schema: {
      params: z.object({ id: z.coerce.number() }),
      body: UpdateCategorySchema,
      response: { 200: z.any(), 400: ErrorSchema }
    }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    const uId = request.user!.userId;
    const { id } = request.params as any;
    try {
      const result = await updateCategory.execute(id, bId, uId, request.body as any);
      return result;
    } catch (err: any) {
      fastify.log.error(err);
      return reply.code(400).send({ error: err.message });
    }
  });

  // Archive (Delete)
  fastify.delete('/:id', {
    schema: {
      params: z.object({ id: z.coerce.number() }),
      response: { 204: z.any(), 400: ErrorSchema }
    }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    const uId = request.user!.userId;
    const { id } = request.params as any;
    try {
      await archiveCategory.execute(id, bId, uId);
      return reply.code(204).send();
    } catch (err: any) {
      fastify.log.error(err);
      return reply.code(400).send({ error: err.message });
    }
  });
}
