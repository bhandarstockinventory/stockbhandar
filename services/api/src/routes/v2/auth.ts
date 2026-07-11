import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const LoginSchema = z.object({
  phone: z.string(),
  password: z.string()
});

export default async function (fastify: FastifyInstance) {
  fastify.post('/login', {
    schema: {
      body: LoginSchema
    }
  }, async (request, reply) => {
    const { phone, password } = request.body;

    try {
      const { rows } = await fastify.dbPool.query(
        `SELECT u.*, b.name as business_name
         FROM users u
         JOIN businesses b ON u.business_id = b.id
         WHERE u.phone = $1`,
        [phone]
      );

      if (rows.length === 0) {
        return reply.status(401).send({ error: 'Invalid phone or password.' });
      }

      const user = rows[0];

      const valid = await bcrypt.compare(password, user.password_hash);
      if (!valid) {
        return reply.status(401).send({ error: 'Invalid phone or password.' });
      }

      const token = jwt.sign(
        { userId: user.id, businessId: user.business_id, role: user.role },
        process.env.JWT_SECRET || 'stockbhandar_secret_mvp',
        { expiresIn: '30d' }
      );

      // Dummy modules/subscription for Fastify MVP - ideally move this to a repository
      const modules = { billing: true, inventory: true, crm: true, reports: true };
      const subscription = { plan: 'pro', status: 'active' };

      return {
        message: 'Login successful',
        token,
        user: {
          id: user.id,
          name: user.name,
          phone: user.phone,
          role: user.role,
          businessId: user.business_id,
          businessName: user.business_name,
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
