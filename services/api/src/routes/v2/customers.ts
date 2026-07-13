import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { ErrorSchema } from '@app/validation';
import { verifyAuth } from '../../plugins/auth';

const CreateCustomerSchema = z.object({
  name: z.string().min(1),
  phone: z.string().optional(),
  email: z.string().email().optional(),
});

export default async function (fastify: FastifyInstance) {
  fastify.addHook('preHandler', verifyAuth);

  fastify.post('/', {
    schema: { 
      tags: ['CRM'], 
      response: { 400: ErrorSchema, 500: ErrorSchema }, 
      body: CreateCustomerSchema 
    }
  }, async (request, reply) => {
    const businessId = request.user!.businessId;
    try {
      const customer = await fastify.registry.createCustomer.execute({
        businessId,
        ...(request.body as any)
      });
      return reply.code(201).send(customer);
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: err.message || 'Failed to create customer' });
    }
  });
}
