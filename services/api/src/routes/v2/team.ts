import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { InviteUserSchema, ChangeRoleSchema, ErrorSchema, NotFoundErrorSchema, ConflictErrorSchema } from '@app/validation';
import { verifyAuth } from '../../plugins/auth';
import bcrypt from 'bcrypt';

export default async function (fastify: FastifyInstance) {
  fastify.addHook('preHandler', verifyAuth);

  // Invite user
  fastify.post('/invite', {
    schema: { tags: ['Team'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, body: InviteUserSchema }
  }, async (request, reply) => {
    const { name, phone, role, password } = request.body;
    const bId = request.user!.businessId;
    const inviterId = request.user!.userId;
    const { userRepo, teamRepo } = fastify.registry;

    try {
      const existing = await userRepo.findByPhone(phone, bId);
      if (existing) {
        return reply.status(409).send({ error: 'User with this phone already exists' });
      }

      const hash = await bcrypt.hash(password || '1234', 10);
      const newUser = await userRepo.create({ businessId: bId, name, phone, passwordHash: hash, role, inviterId });

      await teamRepo.logActivity(bId, inviterId, 'USER_INVITED', 'user', newUser.id, { name, role }, request.ip);
      
      return reply.code(201).send(newUser);
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to invite user.' });
    }
  });

  // Get users
  fastify.get('/users', async (request, reply) => {
    const bId = request.user!.businessId;
    try {
      const users = await fastify.registry.userRepo.findAllByBusiness(bId);
      return users;
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to fetch users.' });
    }
  });

  // Change Role
  fastify.put('/users/:id/role', {
    schema: { tags: ['Team'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema },
      params: z.object({ id: z.coerce.number() }),
      body: ChangeRoleSchema
    }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    const userId = request.user!.userId;
    const targetId = request.params.id;
    const { role } = request.body;

    if (targetId === userId) return reply.status(400).send({ error: 'Cannot change your own role' });

    try {
      const updated = await fastify.registry.userRepo.updateRole(targetId, bId, role);
      if (!updated) return reply.status(404).send({ error: 'User not found' });

      await fastify.registry.teamRepo.logActivity(bId, userId, 'ROLE_CHANGED', 'user', targetId, { newRole: role }, request.ip);
      return updated;
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to update role.' });
    }
  });

  // Toggle Active
  fastify.put('/users/:id/toggle', {
    schema: { tags: ['Team'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, params: z.object({ id: z.coerce.number() }) }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    const userId = request.user!.userId;
    const targetId = request.params.id;

    if (targetId === userId) return reply.status(400).send({ error: 'Cannot deactivate yourself' });

    try {
      const updated = await fastify.registry.userRepo.toggleActive(targetId, bId);
      if (!updated) return reply.status(404).send({ error: 'User not found' });

      await fastify.registry.teamRepo.logActivity(bId, userId, updated.is_active ? 'USER_ACTIVATED' : 'USER_DEACTIVATED', 'user', targetId, {}, request.ip);
      return updated;
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to toggle user.' });
    }
  });

  // Get Audit Logs
  fastify.get('/audit-logs', {
    schema: { tags: ['Team'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema },
      querystring: z.object({
        limit: z.coerce.number().optional().default(50),
        offset: z.coerce.number().optional().default(0),
        action: z.string().optional(),
        userId: z.coerce.number().optional()
      })
    }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    const { limit, offset, action, userId } = request.query;

    try {
      const logs = await fastify.registry.teamRepo.getAuditLogs(bId, limit, offset, action, userId);
      return logs;
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to fetch audit logs.' });
    }
  });
}
