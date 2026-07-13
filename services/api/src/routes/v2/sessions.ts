import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { OpenSessionSchema, CloseSessionSchema, CashInOutSchema, ErrorSchema, NotFoundErrorSchema, ConflictErrorSchema } from '@app/validation';
import { verifyAuth } from '../../plugins/auth';

export default async function (fastify: FastifyInstance) {
  fastify.addHook('preHandler', verifyAuth);

  const { sessionRepo } = fastify.registry;

  // Open Session
  fastify.post('/open', {
    schema: { tags: ['Sessions'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, body: OpenSessionSchema }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    const userId = request.user!.userId;
    try {
      const session = await sessionRepo.openSession({
        businessId: bId,
        userId,
        openingCash: request.body.openingCash
      });
      return reply.code(201).send(session);
    } catch (err: any) {
      fastify.log.error(err);
      if (err.message === 'There is already an active session for this user.') {
        return reply.status(409).send({ error: err.message });
      }
      return reply.status(500).send({ error: 'Failed to open session' });
    }
  });

  // Get Active Session
  fastify.get('/active', async (request, reply) => {
    const bId = request.user!.businessId;
    const userId = request.user!.userId;
    try {
      const session = await sessionRepo.getActiveSession(bId, userId);
      return session || null;
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to get active session' });
    }
  });

  // Get Session Summary
  fastify.get('/summary', async (request, reply) => {
    const bId = request.user!.businessId;
    const userId = request.user!.userId;
    try {
      const session = await sessionRepo.getActiveSession(bId, userId);
      if (!session) return reply.status(404).send({ error: 'No active session found' });

      const summary = await sessionRepo.getSessionSummary(session.id);
      return summary;
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to get session summary' });
    }
  });

  // Cash In/Out
  fastify.post('/cash-io', {
    schema: { tags: ['Sessions'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, body: CashInOutSchema }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    const userId = request.user!.userId;
    try {
      const session = await sessionRepo.getActiveSession(bId, userId);
      if (!session) return reply.status(400).send({ error: 'No active session found' });

      await sessionRepo.recordCashInOut({
        sessionId: session.id,
        type: request.body.type,
        amount: request.body.amount,
        reason: request.body.reason
      });
      return reply.code(201).send({ message: 'Cash operation recorded' });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to record cash operation' });
    }
  });

  // Close Session
  fastify.post('/close', {
    schema: { tags: ['Sessions'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, body: CloseSessionSchema }
  }, async (request, reply) => {
    try {
      const session = await sessionRepo.closeSession(
        request.body.sessionId,
        request.body.closingCash,
        request.body.closingNote
      );
      return session;
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to close session' });
    }
  });
}
