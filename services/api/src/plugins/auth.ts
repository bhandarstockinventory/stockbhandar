import fp from 'fastify-plugin';
import jwt from 'jsonwebtoken';

declare module 'fastify' {
  interface FastifyRequest {
    user?: {
      userId: number;
      businessId: number;
      role: string;
      businessPlan: string;
    };
  }
}

export default fp(async (fastify, opts) => {
  fastify.decorateRequest('user', null);

  fastify.addHook('preHandler', async (request, reply) => {
    // Some routes might not need auth, but we'll apply this globally or per-route
    // For now, we export a helper function that routes can use, or we hook it globally for specific prefixes.
  });
});

export const verifyAuth = async (request: any, reply: any) => {
  const authHeader = request.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    // DEVELOPMENT MVP FALLBACK
    request.user = { userId: 1, businessId: 1, role: 'admin', businessPlan: 'free' };
    return;
  }

  const token = authHeader.split(' ')[1];
  const JWT_SECRET = process.env.JWT_SECRET || 'stockbhandar_secret_mvp';

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    request.user = decoded;
  } catch (error) {
    return reply.status(401).send({ error: 'Invalid or expired token' });
  }
};
