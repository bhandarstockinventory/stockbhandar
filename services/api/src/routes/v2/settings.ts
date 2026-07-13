import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { BusinessProfileSchema, PosSettingsSchema, ProductSettingsSchema, InvoiceSettingsSchema, ErrorSchema, NotFoundErrorSchema, ConflictErrorSchema } from '@app/validation';
import { verifyAuth } from '../../plugins/auth';

export default async function (fastify: FastifyInstance) {
  fastify.addHook('preHandler', verifyAuth);
  
  const { settingsRepo } = fastify.registry;

  // Business Profile
  fastify.get('/business-profile', async (request, reply) => {
    const bId = request.user!.businessId;
    try {
      const profile = await settingsRepo.getBusinessProfile(bId);
      if (!profile) return reply.status(404).send({ error: 'Business not found' });
      return profile;
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to fetch business profile' });
    }
  });

  fastify.put('/business-profile', {
    schema: { tags: ['Settings'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, body: BusinessProfileSchema }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    try {
      const updated = await settingsRepo.updateBusinessProfile(bId, request.body);
      return updated;
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to update business profile' });
    }
  });

  // Subscription Details
  fastify.get('/subscription', async (request, reply) => {
    const bId = request.user!.businessId;
    try {
      const details = await settingsRepo.getSubscriptionDetails(bId);
      return details;
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to fetch subscription details' });
    }
  });

  // POS Settings
  fastify.get('/pos', async (request, reply) => {
    const bId = request.user!.businessId;
    try {
      const settings = await settingsRepo.getPosSettings(bId);
      return settings;
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to fetch POS settings' });
    }
  });

  fastify.put('/pos', {
    schema: { tags: ['Settings'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, body: PosSettingsSchema }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    try {
      const updated = await settingsRepo.updatePosSettings(bId, request.body);
      return updated;
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to update POS settings' });
    }
  });

  // Product Settings
  fastify.get('/product', async (request, reply) => {
    const bId = request.user!.businessId;
    try {
      const settings = await settingsRepo.getProductSettings(bId);
      return settings;
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to fetch product settings' });
    }
  });

  fastify.put('/product', {
    schema: { tags: ['Settings'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, body: ProductSettingsSchema }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    try {
      const updated = await settingsRepo.updateProductSettings(bId, request.body);
      return updated;
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to update product settings' });
    }
  });

  // Invoice Settings
  fastify.get('/invoice', async (request, reply) => {
    const bId = request.user!.businessId;
    try {
      const settings = await settingsRepo.getInvoiceSettings(bId);
      return settings;
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to fetch invoice settings' });
    }
  });

  fastify.put('/invoice', {
    schema: { tags: ['Settings'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, body: InvoiceSettingsSchema }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    try {
      const updated = await settingsRepo.updateInvoiceSettings(bId, request.body);
      return updated;
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to update invoice settings' });
    }
  });
}
