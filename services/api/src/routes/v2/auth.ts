import { FastifyInstance } from 'fastify';
import { ErrorSchema, NotFoundErrorSchema, ConflictErrorSchema } from '@app/validation';
import { z } from 'zod';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const LoginSchema = z.object({
  phone: z.string(),
  password: z.string()
});

export default async function (fastify: FastifyInstance) {
  fastify.post('/login', {
    schema: { tags: ['Auth'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema },
      body: LoginSchema
    }
  }, async (request, reply) => {
    const { phone, password } = request.body;

    try {
      const user = await fastify.registry.userRepo.findByPhone(phone);

      if (!user) {
        return reply.status(401).send({ error: 'Invalid phone or password.' });
      }

      const valid = await bcrypt.compare(password, user.password_hash);
      if (!valid) {
        return reply.status(401).send({ error: 'Invalid phone or password.' });
      }

      const token = jwt.sign(
        { userId: user.id, businessId: user.business_id, role: user.role },
        process.env.JWT_SECRET || 'stockbhandar_secret_mvp',
        { expiresIn: '30d' }
      );

      // Fetch business and subscription details using settingsRepo
      const business = await fastify.registry.settingsRepo.getBusinessProfile(user.business_id);
      const subDetails = await fastify.registry.settingsRepo.getSubscriptionDetails(user.business_id);

      // In MVP, we can assume all modules are true or fetch them from db
      const modules = subDetails?.modules?.length ? subDetails.modules : { billing: true, inventory: true, crm: true, reports: true };
      const subscription = subDetails?.subscription || { plan: 'pro', status: 'active' };

      return {
        message: 'Login successful',
        token,
        user: {
          id: user.id,
          name: user.name,
          phone: user.phone,
          role: user.role,
          businessId: user.business_id,
          businessName: business?.name || 'My Store',
          modules,
          subscription,
        },
      };
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Login failed.' });
    }
  });
}
