import fp from 'fastify-plugin';

export default fp(async (fastify, opts) => {
  // Hook for logging permission denials and generic audits
  fastify.addHook('onSend', async (request, reply, payload) => {
    // We only care about explicit audits like 401/403 or specific actions
    const status = reply.statusCode;
    
    if (status === 401 || status === 403) {
      // It's a permission denial or auth failure
      try {
        const teamRepo = fastify.registry?.teamRepo;
        if (teamRepo) {
          const businessId = request.user?.businessId || 0;
          const userId = request.user?.userId || 0;
          const ip = request.ip || null;
          
          await teamRepo.logActivity(
            businessId,
            userId,
            status === 401 ? 'auth_failure' : 'permission_denied',
            'auth',
            null,
            { path: request.url, method: request.method, status },
            ip
          );
        }
      } catch (err) {
        fastify.log.error('Failed to write audit log for auth failure', err);
      }
    }
    
    return payload;
  });

  // Inject trace ID into all responses
  fastify.addHook('onSend', async (request, reply, payload) => {
    reply.header('x-trace-id', request.id);
    return payload;
  });
});
