import * as fs from 'fs';
import * as path from 'path';

const basePath = path.resolve(__dirname, '..');

const generateRoutes = (entitySingular: string, entityPlural: string, routeName: string) => {
  const Entity = entitySingular;
  const Entities = entityPlural;
  const lowerEntity = entitySingular.toLowerCase();
  
  return `import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { 
  Create${Entity}Schema, Update${Entity}Schema, 
  ErrorSchema, NotFoundErrorSchema, ConflictErrorSchema 
} from '@app/validation';
import { verifyAuth } from '../../plugins/auth';

export default async function (fastify: FastifyInstance) {
  fastify.addHook('preHandler', verifyAuth);

  const { search${Entities}, get${Entity}, create${Entity}, update${Entity}, archive${Entity} } = fastify.registry;

  fastify.get('/', {
    schema: {
      tags: ['${Entity}s'],
      summary: 'Search ${routeName}',
      querystring: z.object({ search: z.string().optional() })
    }
  }, async (request, reply) => {
    const { search } = request.query as { search?: string };
    const results = await search${Entities}.execute(request.user.businessId, search);
    return { data: results };
  });

  fastify.get('/:id', {
    schema: {
      tags: ['${Entity}s'],
      summary: 'Get ${Entity} by ID',
      params: z.object({ id: z.coerce.number() }),
      response: {
        200: z.any(),
        404: NotFoundErrorSchema
      }
    }
  }, async (request, reply) => {
    const { id } = request.params as { id: number };
    try {
      const result = await get${Entity}.execute(id, request.user.businessId);
      return { data: result };
    } catch (e: any) {
      if (e.message.includes('not found')) return reply.status(404).send({ error: e.message });
      throw e;
    }
  });

  fastify.post('/', {
    schema: {
      tags: ['${Entity}s'],
      summary: 'Create ${Entity}',
      body: Create${Entity}Schema,
      response: {
        201: z.any(),
        409: ConflictErrorSchema
      }
    }
  }, async (request, reply) => {
    try {
      const result = await create${Entity}.execute(request.user.businessId, request.user.id, request.body);
      return reply.status(201).send({ data: result });
    } catch (e: any) {
      if (e.message.includes('already exists')) return reply.status(409).send({ error: e.message });
      throw e;
    }
  });

  fastify.put('/:id', {
    schema: {
      tags: ['${Entity}s'],
      summary: 'Update ${Entity}',
      params: z.object({ id: z.coerce.number() }),
      body: Update${Entity}Schema,
      response: {
        200: z.any(),
        404: NotFoundErrorSchema
      }
    }
  }, async (request, reply) => {
    const { id } = request.params as { id: number };
    try {
      const result = await update${Entity}.execute(id, request.user.businessId, request.user.id, request.body);
      return { data: result };
    } catch (e: any) {
      if (e.message.includes('not found')) return reply.status(404).send({ error: e.message });
      throw e;
    }
  });

  fastify.delete('/:id', {
    schema: {
      tags: ['${Entity}s'],
      summary: 'Archive ${Entity}',
      params: z.object({ id: z.coerce.number() }),
      response: {
        200: z.object({ success: z.boolean() }),
        404: NotFoundErrorSchema
      }
    }
  }, async (request, reply) => {
    const { id } = request.params as { id: number };
    try {
      await archive${Entity}.execute(id, request.user.businessId, request.user.id);
      return { success: true };
    } catch (e: any) {
      if (e.message.includes('not found')) return reply.status(404).send({ error: e.message });
      throw e;
    }
  });
}
`;
};

const domains = [
  { singular: 'Brand', plural: 'Brands', route: 'brands' },
  { singular: 'TaxRate', plural: 'TaxRates', route: 'taxrates' },
  { singular: 'PriceList', plural: 'PriceLists', route: 'pricelists' }
];

domains.forEach(({ singular, plural, route }) => {
  const filePath = path.join(basePath, 'services/api/src/routes/v2', route + '.ts');
  fs.writeFileSync(filePath, generateRoutes(singular, plural, route));
  console.log('Hydrated ' + filePath);
});

console.log("Done hydrating routes.");
