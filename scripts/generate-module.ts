import * as fs from 'fs';
import * as path from 'path';

const [moduleName] = process.argv.slice(2);

if (!moduleName) {
  console.error("Usage: pnpm generate:context <name>");
  console.error("Example: pnpm generate:context crm");
  process.exit(1);
}

const basePath = path.resolve(__dirname, '..');
const targetDir = path.join(basePath, 'packages', moduleName.toLowerCase());

function writeJson(filePath: string, data: any) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n');
}

function scaffoldModule() {
  console.log(`Scaffolding new Bounded Context: "${moduleName}" at packages/${moduleName}...`);

  if (fs.existsSync(targetDir)) {
    console.error(`[🔴 FAIL] Package directory packages/${moduleName} already exists.`);
    process.exit(1);
  }

  const dirs = [
    'src/domain',
    'src/application',
    'src/events',
    'src/exceptions',
    'src/repositories',
    'src/services',
    'src/integration',
    'src/tests'
  ];

  for (const dir of dirs) {
    fs.mkdirSync(path.join(targetDir, dir), { recursive: true });
  }

  const capName = moduleName.charAt(0).toUpperCase() + moduleName.slice(1);
  const lowerName = moduleName.toLowerCase();

  // 1. package.json
  writeJson(path.join(targetDir, 'package.json'), {
    name: `@app/${lowerName}`,
    version: '1.0.0',
    private: true,
    main: 'src/index.ts',
    types: 'src/index.ts',
    scripts: {
      build: "tsup src/index.ts --format cjs --clean --no-dts && tsc --emitDeclarationOnly --outDir dist",
      dev: "tsup src/index.ts --format cjs --watch",
      test: "vitest run"
    },
    dependencies: {
      "@app/platform": "workspace:*",
      "@app/shared": "workspace:*",
      "@app/integration": "workspace:*"
    },
    devDependencies: {
      "tsup": "^8.5.1",
      "typescript": "^5.7.3",
      "vitest": "^4.1.10"
    }
  });

  // 2. tsconfig.json
  writeJson(path.join(targetDir, 'tsconfig.json'), {
    compilerOptions: {
      target: "es2022",
      module: "commonjs",
      lib: ["es2022"],
      strict: true,
      esModuleInterop: true,
      skipLibCheck: true,
      forceConsistentCasingInFileNames: true,
      declaration: true,
      outDir: "./dist"
    },
    include: ["src/**/*"]
  });

  // 3. src/index.ts
  fs.writeFileSync(path.join(targetDir, 'src/index.ts'), `// Export Domain Layers
export * from './domain/${capName}';
export * from './domain/${capName}Policies';
export * from './domain/${capName}Specifications';
export * from './exceptions/${capName}Exceptions';

// Export Repository Interfaces
export * from './repositories/I${capName}Repository';

// Export Application/Use-Cases
export * from './application/Create${capName}Command';

// Export Events & Integration Mappers
export * from './events/${capName}Events';
export * from './integration/${capName}EventMapper';
`);

  // 4. src/domain/Aggregate.ts
  fs.writeFileSync(path.join(targetDir, `src/domain/${capName}.ts`), `import { AggregateRoot, ConflictPolicy } from '@app/platform';
import { ${capName}Created } from '../events/${capName}Events';

export interface ${capName}State {
  readonly tenantId: string;
  readonly businessId: string;
  readonly name: string;
  readonly version: number;
}

export class ${capName} implements AggregateRoot<${capName}State> {
  private _domainEvents: any[] = [];

  constructor(
    public readonly id: string,
    public version: number,
    public readonly isDeleted: boolean,
    public readonly createdAt: number,
    public readonly updatedAt: number,
    private _state: ${capName}State
  ) {}

  public tenantId() { return this._state.tenantId; }
  public businessId() { return this._state.businessId; }
  public name() { return this._state.name; }

  public static create(
    id: string,
    tenantId: string,
    businessId: string,
    name: string,
    eventId: string,
    now: number
  ): ${capName} {
    const aggregate = new ${capName}(id, 1, false, now, now, {
      tenantId,
      businessId,
      name,
      version: 1
    });
    aggregate._domainEvents.push(new ${capName}Created(id, tenantId, name, eventId));
    return aggregate;
  }

  getDomainEvents() { return this._domainEvents; }
  clearDomainEvents() { this._domainEvents = []; }
  toSnapshot(): ${capName}State { return { ...this._state }; }
  conflictPolicy(): ConflictPolicy { return 'Merge'; }
}
`);

  // 5. src/domain/Policies.ts
  fs.writeFileSync(path.join(targetDir, `src/domain/${capName}Policies.ts`), `import { ${capName} } from './${capName}';
import { Invalid${capName}StateException } from '../exceptions/${capName}Exceptions';

export class ${capName}Policies {
  public static validateState(aggregate: ${capName}): void {
    if (aggregate.isDeleted) {
      throw new Invalid${capName}StateException(aggregate.id, 'Cannot modify archived aggregate.');
    }
  }
}
`);

  // 6. src/domain/Specifications.ts
  fs.writeFileSync(path.join(targetDir, `src/domain/${capName}Specifications.ts`), `import { Specification } from '@app/platform';
import { ${capName} } from './${capName}';

export class ${capName}NameSpecification extends Specification<${capName}> {
  constructor(public readonly name: string) {
    super();
  }
  toExpression() {
    return { field: 'name', operator: 'EQ' as const, value: this.name };
  }
}
`);

  // 7. src/exceptions/Exceptions.ts
  fs.writeFileSync(path.join(targetDir, `src/exceptions/${capName}Exceptions.ts`), `export class Invalid${capName}StateException extends Error {
  constructor(public readonly id: string, message: string) {
    super(message);
    this.name = 'Invalid${capName}StateException';
  }
}

export class ${capName}NotFoundException extends Error {
  constructor(public readonly id: string) {
    super(\`${capName} with ID \${id} not found.\`);
    this.name = '${capName}NotFoundException';
  }
}
`);

  // 8. src/repositories/IRepository.ts
  fs.writeFileSync(path.join(targetDir, `src/repositories/I${capName}Repository.ts`), `import { IRepository, Specification } from '@app/platform';
import { ${capName} } from '../domain/${capName}';

export interface I${capName}Repository extends IRepository<${capName}> {
  find(spec: Specification<${capName}>): Promise<${capName}[]>;
  findOne(spec: Specification<${capName}>): Promise<${capName} | null>;
}
`);

  // 9. src/repositories/InMemoryRepository.ts
  fs.writeFileSync(path.join(targetDir, `src/repositories/InMemory${capName}Repository.ts`), `import { I${capName}Repository } from './I${capName}Repository';
import { ${capName} } from '../domain/${capName}';
import { Specification } from '@app/platform';

export class InMemory${capName}Repository implements I${capName}Repository {
  public store = new Map<string, ${capName}>();

  async findById(id: string): Promise<${capName} | null> {
    return this.store.get(id) || null;
  }

  async find(spec: Specification<${capName}>): Promise<${capName}[]> {
    // Add custom filter logic in production mocks
    return Array.from(this.store.values());
  }

  async findOne(spec: Specification<${capName}>): Promise<${capName} | null> {
    const list = await this.find(spec);
    return list.length > 0 ? list[0] : null;
  }

  async save(aggregate: ${capName}, expectedVersion?: number, tx?: any): Promise<void> {
    if (expectedVersion !== undefined && aggregate.version !== expectedVersion) {
      throw new Error('ConcurrencyException');
    }
    this.store.set(aggregate.id, aggregate);
  }

  async exists(id: string): Promise<boolean> { return this.store.has(id); }
  async delete(id: string): Promise<void> { this.store.delete(id); }
  async count(): Promise<number> { return this.store.size; }
  async *stream(): AsyncIterable<${capName}> {}
}
`);

  // 10. src/application/CommandHandler.ts
  fs.writeFileSync(path.join(targetDir, `src/application/Create${capName}Command.ts`), `import { ICommandHandler, PipelineContext } from '@app/platform';
import { I${capName}Repository } from '../repositories/I${capName}Repository';
import { ${capName} } from '../domain/${capName}';

export interface Create${capName}Command {
  readonly id: string;
  readonly tenantId: string;
  readonly businessId: string;
  readonly name: string;
}

export class Create${capName}CommandHandler implements ICommandHandler<any, void> {
  constructor(private readonly repo: I${capName}Repository) {}

  public async handle(command: Create${capName}Command, context: PipelineContext<any>): Promise<void> {
    const aggregate = ${capName}.create(
      command.id,
      command.tenantId,
      command.businessId,
      command.name,
      'evt-1',
      Date.now()
    );
    await this.repo.save(aggregate);
  }
}
`);

  // 11. src/events/Events.ts
  fs.writeFileSync(path.join(targetDir, `src/events/${capName}Events.ts`), `import { DomainEvent } from '@app/shared';

export class ${capName}Created extends DomainEvent {
  constructor(id: string, public readonly tenantId: string, public readonly name: string, eventId: string) {
    super('${capName}Created', id, eventId, new Date(), {
      eventId,
      aggregateId: id,
      aggregateType: '${capName}',
      aggregateVersion: 1,
      correlationId: eventId,
      causationId: eventId,
      timestamp: Date.now(),
      schemaVersion: 1,
      eventVersion: 1,
      producedBy: '${lowerName}'
    });
  }
}
`);

  // 12. src/integration/EventMapper.ts
  fs.writeFileSync(path.join(targetDir, `src/integration/${capName}EventMapper.ts`), `import { IIntegrationEventMapper, IntegrationEvent } from '@app/integration';
import { ${capName}Created } from '../events/${capName}Events';

export class ${capName}EventMapper implements IIntegrationEventMapper {
  canMap(domainEvent: any): boolean {
    return domainEvent instanceof ${capName}Created;
  }

  map(domainEvent: any): IntegrationEvent {
    // Map internal event to public contract
    return domainEvent as unknown as IntegrationEvent;
  }

  supportedVersion(): number {
    return 1;
  }
}
`);

  // 13. src/tests/module.test.ts
  fs.writeFileSync(path.join(targetDir, `src/tests/${lowerName}.test.ts`), `import { describe, it, expect } from 'vitest';
import { ${capName} } from '../domain/${capName}';

describe('${capName} Bounded Context Tests', () => {
  it('should successfully create an aggregate', () => {
    const aggregate = ${capName}.create('id-1', 'tenant-1', 'business-1', 'Test Name', 'evt-1', Date.now());
    expect(aggregate.name()).toBe('Test Name');
    expect(aggregate.version).toBe(1);
  });
});
`);

  // 14. Documents
  fs.writeFileSync(path.join(targetDir, 'README.md'), `# ${capName} Bounded Context\n\nGoverns the ${lowerName} business logic rules and operations.\n`);
  fs.writeFileSync(path.join(targetDir, 'ARCHITECTURE.md'), `# ${capName} Architecture Rules\n\n1. Strictly layered directories.\n2. Injected clock and ID generators.\n`);
  fs.writeFileSync(path.join(targetDir, 'CHECKLIST.md'), `# ${capName} Certification Checklist

- [ ] Domain models fully isolated (no direct UI or infra dependencies)
- [ ] Concurrency version properties configured on all aggregate roots
- [ ] Specification queries only inside Repository contracts
- [ ] Integration events versioned inside metadata payloads
- [ ] All unit/integration Vitest certification tests pass
- [ ] Full monorepo builds compiles cleanly
`);

  console.log(`[✓] Certified module scaffolding completed at packages/${lowerName}.`);
}

scaffoldModule();
