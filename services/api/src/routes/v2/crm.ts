import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';

const CreateCustomerSchema = z.object({
  name: z.string().min(1),
  phone: z.string().optional(),
  email: z.string().email().optional(),
});

const crmRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.post('/customers', {
    schema: {
      tags: ['CRM'],
      summary: 'Create a new customer quickly',
    },
  }, async (request, reply) => {
    const businessId = (request.user as any).businessId;
    
    const data = CreateCustomerSchema.parse(request.body);

    const customer = await fastify.registry.createCustomer.execute({
      businessId,
      name: data.name,
      phone: data.phone,
      email: data.email,
    });

    return reply.status(201).send(customer);
  });
};

export default crmRoutes;
