import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { CreateProductSchema, UpdateProductSchema, ProductQuerySchema, ErrorSchema, NotFoundErrorSchema, ConflictErrorSchema } from '@app/validation';
import { verifyAuth } from '../../plugins/auth';

export default async function (fastify: FastifyInstance) {
  fastify.addHook('preHandler', verifyAuth);

  const { productRepo } = fastify.registry;

  // Search Products
  fastify.get('/search', {
    schema: { tags: ['Products'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, querystring: z.object({ q: z.string().min(1) }) }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    const { q } = request.query as any;
    try {
      return await productRepo.search(q, bId);
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Search failed' });
    }
  });

  // Get Stats
  fastify.get('/stats', async (request, reply) => {
    const bId = request.user!.businessId;
    try {
      return await productRepo.getStats(bId);
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to fetch stats' });
    }
  });

  // Get Categories
  fastify.get('/categories', async (request, reply) => {
    const bId = request.user!.businessId;
    try {
      return await productRepo.getCategories(bId);
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to fetch categories' });
    }
  });

  // Get by Barcode
  fastify.get('/barcode/:barcode', {
    schema: { tags: ['Products'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, params: z.object({ barcode: z.string() }) }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    const { barcode } = request.params as any;
    try {
      const product = await productRepo.findByBarcode(barcode, bId);
      if (!product) return reply.status(404).send({ error: 'Product not found' });
      return product;
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to fetch product' });
    }
  });

  // Get All Products
  fastify.get('/', {
    schema: { tags: ['Products'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, querystring: ProductQuerySchema }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    try {
      return await productRepo.findAll(bId, request.query as any);
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to fetch products' });
    }
  });

  // Get Product
  fastify.get('/:id', {
    schema: { tags: ['Products'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, params: z.object({ id: z.coerce.number() }) }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    const { id } = request.params as any;
    try {
      const product = await productRepo.findById(id, bId);
      if (!product) return reply.status(404).send({ error: 'Product not found' });
      return product;
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to fetch product' });
    }
  });

  // Create Product
  fastify.post('/', {
    schema: { tags: ['Products'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, body: CreateProductSchema }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    const userId = request.user!.userId;
    try {
      const { createProduct } = fastify.registry;
      const product = await createProduct.execute({
        businessId: bId,
        userId: userId,
        ...(request.body as any)
      });
      return reply.code(201).send(product);
    } catch (err: any) {
      fastify.log.error(err);
      if (err.code === '23505') {
        return reply.status(409).send({ error: 'A product with this SKU or barcode already exists.' });
      }
      return reply.status(500).send({ error: 'Failed to create product' });
    }
  });

  // Update Product
  fastify.put('/:id', {
    schema: { tags: ['Products'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, 
      params: z.object({ id: z.coerce.number() }),
      body: UpdateProductSchema 
    }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    const userId = request.user!.userId;
    const { id } = request.params as any;
    try {
      const { updateProduct } = fastify.registry;
      const product = await updateProduct.execute({
        productId: id,
        businessId: bId,
        userId: userId,
        details: request.body as any,
        barcodes: (request.body as any).barcodes,
        prices: (request.body as any).prices
      });
      return product;
    } catch (err: any) {
      fastify.log.error(err);
      if (err.message === 'Product not found') {
        return reply.status(404).send({ error: 'Product not found' });
      }
      if (err.code === '23505') {
        return reply.status(409).send({ error: 'A product with this SKU or barcode already exists.' });
      }
      return reply.status(500).send({ error: 'Failed to update product' });
    }
  });

  // Bulk Status
  fastify.put('/bulk-status', {
    schema: { tags: ['Products'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, body: z.object({ ids: z.array(z.number()), status: z.string() }) }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    const { ids, status } = request.body as any;
    try {
      const count = await productRepo.bulkUpdateStatus(ids, bId, status);
      return { message: `Updated ${count} products` };
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to update products' });
    }
  });

  // Bulk Delete
  fastify.post('/bulk-delete', {
    schema: { tags: ['Products'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, body: z.object({ ids: z.array(z.number()) }) }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    const { ids } = request.body as any;
    try {
      const count = await productRepo.bulkDelete(ids, bId);
      return { message: `Deleted ${count} products` };
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to delete products' });
    }
  });

  // Delete Product
  fastify.delete('/:id', {
    schema: { tags: ['Products'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, params: z.object({ id: z.coerce.number() }) }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    const { id } = request.params as any;
    try {
      const deleted = await productRepo.delete(id, bId);
      if (!deleted) return reply.status(404).send({ error: 'Product not found' });
      return { message: 'Deleted successfully' };
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to delete product' });
    }
  });
}
