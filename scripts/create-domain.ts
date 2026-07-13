import * as fs from 'fs';
import * as path from 'path';

const [context, pluralEntity] = process.argv.slice(2);

if (!context || !pluralEntity) {
  console.error("Usage: pnpm create-domain <context> <plural-entity>");
  console.error("Example: pnpm create-domain master-data categories");
  process.exit(1);
}

// Convert "categories" -> "category", "Categories" -> "Category" (simple assumption, you can use pluralize library for production)
const singularEntity = pluralEntity.endsWith('ies') 
  ? pluralEntity.slice(0, -3) + 'y' 
  : pluralEntity.endsWith('s') ? pluralEntity.slice(0, -1) : pluralEntity;

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const Entity = capitalize(singularEntity);
const Entities = capitalize(pluralEntity);
const entity = singularEntity.toLowerCase();
const entities = pluralEntity.toLowerCase();

const basePath = path.resolve(__dirname, '..');

// 1. Drizzle Schema stub (Manual addition instructions)
console.log(`\n[1] Add to packages/database/src/schema.ts:
export const ${entities} = pgTable("${entities}", {
  id: serial("id").primaryKey(),
  businessId: integer("business_id").notNull().references(() => businesses.id),
  // add fields
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});
`);

// 2. Validation Schema stub
const validationDir = path.join(basePath, `packages/validation/src`);
fs.writeFileSync(path.join(validationDir, `${entity}.schema.ts`), `import { z } from "zod";

export const Create${Entity}Schema = z.object({
  // define fields
  isActive: z.boolean().default(true),
});

export const Update${Entity}Schema = Create${Entity}Schema.partial();

export type Create${Entity}Input = z.infer<typeof Create${Entity}Schema>;
export type Update${Entity}Input = z.infer<typeof Update${Entity}Schema>;
`);
console.log(`[✓] Created validation schema: packages/validation/src/${entity}.schema.ts`);

// 3. Repository Interface (Manual addition instructions)
console.log(`\n[2] Add to packages/repositories/src/types.ts:
export interface I${Entity}Repository {
  create(businessId: number, data: any): Promise<any>;
  update(id: number, businessId: number, data: any): Promise<any>;
  findById(id: number, businessId: number): Promise<any>;
  findAll(businessId: number, search?: string): Promise<any[]>;
  archive(id: number, businessId: number): Promise<void>;
}
`);

// 4. Postgres Repository stub
const repoDir = path.join(basePath, `packages/repositories/src/postgres`);
fs.writeFileSync(path.join(repoDir, `Pg${Entity}Repository.ts`), `import { db, eq, and, ilike } from "@app/database"; // import ${entities}
// import type { I${Entity}Repository } from "../types";

export class Pg${Entity}Repository /* implements I${Entity}Repository */ {
  // Implement methods matching I${Entity}Repository using db instance
}
`);
console.log(`[✓] Created repository stub: packages/repositories/src/postgres/Pg${Entity}Repository.ts`);

// 5. Use Cases stub
const useCasesDir = path.join(basePath, `packages/${context}/src/use-cases`);
fs.mkdirSync(useCasesDir, { recursive: true });

const useCases = ['Create', 'Update', 'Archive', 'Search', 'Get'];
useCases.forEach(uc => {
  const isList = uc === 'Search';
  const name = isList ? `${uc}${Entities}` : `${uc}${Entity}`;
  
  fs.writeFileSync(path.join(useCasesDir, `${name}.ts`), `// import type { I${Entity}Repository } from "@app/repositories";
// import { EVENTS } from "@app/events";
// import type { IEventBus } from "@app/events";

export class ${name} {
  constructor(
    /* private readonly repo: I${Entity}Repository, */
    /* private readonly eventBus: IEventBus */
  ) {}

  async execute() {
    // Implement use case
  }
}
`);
});
console.log(`[✓] Created use cases: packages/${context}/src/use-cases/`);

// 6. Fastify Routes stub
const routesDir = path.join(basePath, `services/api/src/routes/v2`);
fs.writeFileSync(path.join(routesDir, `${entities}.ts`), `import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { ErrorSchema, NotFoundErrorSchema, ConflictErrorSchema } from '@app/validation'; // import schemas
import { verifyAuth } from '../../plugins/auth';

export default async function (fastify: FastifyInstance) {
  fastify.addHook('preHandler', verifyAuth);

  // const { search${Entities}, get${Entity}, create${Entity}, update${Entity}, archive${Entity} } = fastify.registry;

  // Implement GET /, GET /:id, POST /, PUT /:id, DELETE /:id
}
`);
console.log(`[✓] Created routes stub: services/api/src/routes/v2/${entities}.ts`);

// 7. Event stubs
const eventsDir = path.join(basePath, `packages/events/src/events/${context}`);
fs.mkdirSync(eventsDir, { recursive: true });
fs.writeFileSync(path.join(eventsDir, `${Entity}Events.ts`), `export interface ${Entity}CreatedEvent {
  ${entity}Id: number;
  businessId: number;
  userId: number;
}

export interface ${Entity}UpdatedEvent {
  ${entity}Id: number;
  businessId: number;
  userId: number;
  changes: any;
}

export interface ${Entity}ArchivedEvent {
  ${entity}Id: number;
  businessId: number;
  userId: number;
}
`);
console.log(`[✓] Created events stub: packages/events/src/events/${context}/${Entity}Events.ts`);

console.log(`\nDone! Remember to:
- Export validations in packages/validation/src/index.ts
- Export repository in packages/repositories/src/index.ts
- Export use cases in packages/${context}/src/index.ts
- Export events in packages/events/src/index.ts
- Register in services/api/src/registry.ts
- Register in services/api/src/server.ts
`);
