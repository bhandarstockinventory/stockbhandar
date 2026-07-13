import Fastify from 'fastify';
import cors from '@fastify/cors';
import { serializerCompiler, validatorCompiler, ZodTypeProvider } from 'fastify-type-provider-zod';

import dbPlugin from './plugins/db';
import authPlugin from './plugins/auth';
import registryPlugin from './registry';

// Import Routes
import syncRoutes from './routes/v2/sync';
import authRoutes from './routes/v2/auth';
import teamRoutes from './routes/v2/team';
import supplierRoutes from './routes/v2/supplier';
import settingsRoutes from './routes/v2/settings';
import returnsRoutes from './routes/v2/returns';
import reportsRoutes from './routes/v2/reports';
import invoicesRoutes from './routes/v2/invoices';
import expensesRoutes from './routes/v2/expenses';
import productsRoutes from './routes/v2/products';
import salesRoutes from './routes/v2/sales';
import inventoryRoutes from './routes/v2/inventory';
import customersRoutes from './routes/v2/customers';
import sessionsRoutes from './routes/v2/sessions';
import dashboardRoutes from './routes/v2/dashboard';
import unitsRoutes from './routes/v2/units';
import categoriesRoutes from './routes/v2/categories';
import brandsRoutes from './routes/v2/brands';
import taxratesRoutes from './routes/v2/taxrates';
import pricelistsRoutes from './routes/v2/pricelists';
import procurementRoutes from './routes/v2/procurement';

const fastify = Fastify({
  logger: true
}).withTypeProvider<ZodTypeProvider>();

// Set up Zod compiler for native Fastify validation
fastify.setValidatorCompiler(validatorCompiler);
fastify.setSerializerCompiler(serializerCompiler);

import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import { jsonSchemaTransform } from 'fastify-type-provider-zod';

import auditPlugin from './plugins/audit';

// Register Core Plugins
fastify.register(cors, { origin: '*' });
fastify.register(dbPlugin);
fastify.register(authPlugin);
fastify.register(registryPlugin); // Must be after dbPlugin
fastify.register(auditPlugin); // Must be after registryPlugin

// Register Swagger OpenAPI 3.0
fastify.register(fastifySwagger, {
  openapi: {
    info: {
      title: 'Custom POS API',
      description: 'API documentation for Custom POS Retail OS',
      version: '2.0.0',
    },
    servers: [
      { url: 'http://localhost:3001', description: 'Local Development' }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  transform: jsonSchemaTransform,
});

fastify.register(fastifySwaggerUi, {
  routePrefix: '/v2/docs',
  uiConfig: {
    docExpansion: 'list',
    deepLinking: false
  },
});

// Register Routes
fastify.register(authRoutes, { prefix: '/v2/auth' });
fastify.register(syncRoutes, { prefix: '/v2/sync' });
fastify.register(teamRoutes, { prefix: '/v2/team' });
fastify.register(supplierRoutes, { prefix: '/v2/supplier' });
fastify.register(settingsRoutes, { prefix: '/v2/settings' });
fastify.register(returnsRoutes, { prefix: '/v2/returns' });
fastify.register(reportsRoutes, { prefix: '/v2/reports' });
fastify.register(invoicesRoutes, { prefix: '/v2/invoices' });
fastify.register(expensesRoutes, { prefix: '/v2/expenses' });
fastify.register(productsRoutes, { prefix: '/v2/products' });
fastify.register(salesRoutes, { prefix: '/v2/sales' });
fastify.register(inventoryRoutes, { prefix: '/v2/inventory' });
fastify.register(customersRoutes, { prefix: '/v2/customers' });
fastify.register(sessionsRoutes, { prefix: '/v2/sessions' });
fastify.register(dashboardRoutes, { prefix: '/v2/dashboard' });
fastify.register(unitsRoutes, { prefix: '/v2/units' });
fastify.register(categoriesRoutes, { prefix: '/v2/categories' });
fastify.register(brandsRoutes, { prefix: '/v2/brands' });
fastify.register(taxratesRoutes, { prefix: '/v2/taxrates' });
fastify.register(pricelistsRoutes, { prefix: '/v2/pricelists' });
fastify.register(procurementRoutes, { prefix: '/v2/procurement' });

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
