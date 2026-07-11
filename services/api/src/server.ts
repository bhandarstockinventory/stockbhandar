import Fastify from 'fastify';
import cors from '@fastify/cors';
import { serializerCompiler, validatorCompiler, ZodTypeProvider } from 'fastify-type-provider-zod';

import dbPlugin from './plugins/db';
import authPlugin from './plugins/auth';
import registryPlugin from './registry';

// Import Routes
import syncRoutes from './routes/v2/sync';
import authRoutes from './routes/v2/auth';

const fastify = Fastify({
  logger: true
}).withTypeProvider<ZodTypeProvider>();

// Set up Zod compiler for native Fastify validation
fastify.setValidatorCompiler(validatorCompiler);
fastify.setSerializerCompiler(serializerCompiler);

// Register Core Plugins
fastify.register(cors, { origin: '*' });
fastify.register(dbPlugin);
fastify.register(authPlugin);
fastify.register(registryPlugin); // Must be after dbPlugin

// Register Routes
fastify.register(authRoutes, { prefix: '/v2/auth' });
fastify.register(syncRoutes, { prefix: '/v2/sync' });

// Start Server
const start = async () => {
  try {
    await fastify.listen({ port: 3001, host: '0.0.0.0' });
    fastify.log.info(`🚀 Fastify API v2 running on port 3001`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
