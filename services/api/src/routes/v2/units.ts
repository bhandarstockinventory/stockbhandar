import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { CreateUnitSchema, UpdateUnitSchema, ErrorSchema, NotFoundErrorSchema, ConflictErrorSchema } from '@app/validation';
import { verifyAuth } from '../../plugins/auth';

export default async function (fastify: FastifyInstance) {
  fastify.addHook('preHandler', verifyAuth);

  const { searchUnits, getUnit, createUnit, updateUnit, archiveUnit } = fastify.registry;

  // List Units / Search
  fastify.get('/', {
    schema: { 
      tags: ['Units'], 
      response: { 400: ErrorSchema, 401: ErrorSchema, 500: ErrorSchema },
      querystring: z.object({
        q: z.string().optional()
      })
    }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    const { q } = request.query as any;
    try {
      const units = await searchUnits.execute(bId, q);
      // Mocking the { data, total } expected by EntityFramework
      return { data: units, total: units.length };
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to fetch units' });
    }
  });

  // Get Unit by ID
  fastify.get('/:id', {
    schema: { 
      tags: ['Units'], 
      response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 500: ErrorSchema }, 
      params: z.object({ id: z.coerce.number() }) 
    }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    const { id } = request.params as any;
    try {
      const unit = await getUnit.execute(id, bId);
      return unit;
    } catch (err: any) {
      fastify.log.error(err);
      if (err.message.includes('not found')) {
        return reply.status(404).send({ error: 'Unit not found' });
      }
      return reply.status(500).send({ error: 'Failed to fetch unit' });
    }
  });

  // Create Unit
  fastify.post('/', {
    schema: { 
      tags: ['Units'], 
      response: { 400: ErrorSchema, 401: ErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, 
      body: CreateUnitSchema 
    }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    const uId = request.user!.userId;
    try {
      const unit = await createUnit.execute(bId, uId, request.body as any);
      return reply.code(201).send(unit);
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to create unit' });
    }
  });

  // Update Unit
  fastify.put('/:id', {
    schema: { 
      tags: ['Units'], 
      response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 500: ErrorSchema }, 
      params: z.object({ id: z.coerce.number() }),
      body: UpdateUnitSchema
    }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    const uId = request.user!.userId;
    const { id } = request.params as any;
    try {
      const unit = await updateUnit.execute(id, bId, uId, request.body as any);
      return unit;
    } catch (err: any) {
      fastify.log.error(err);
      if (err.message.includes('not found')) {
        return reply.status(404).send({ error: 'Unit not found' });
      }
      return reply.status(500).send({ error: 'Failed to update unit' });
    }
  });

  // Archive Unit
  fastify.delete('/:id', {
    schema: { 
      tags: ['Units'], 
      response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 500: ErrorSchema }, 
      params: z.object({ id: z.coerce.number() }) 
    }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    const uId = request.user!.userId;
    const { id } = request.params as any;
    try {
      await archiveUnit.execute(id, bId, uId);
      return reply.code(204).send();
    } catch (err: any) {
      fastify.log.error(err);
      if (err.message.includes('not found')) {
        return reply.status(404).send({ error: 'Unit not found' });
      }
      return reply.status(500).send({ error: 'Failed to archive unit' });
    }
  });
}
