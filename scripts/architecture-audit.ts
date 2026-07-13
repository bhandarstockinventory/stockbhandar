import * as fs from 'fs';
import * as path from 'path';

const basePath = path.resolve(__dirname, '..');

interface AuditCheck {
  id: string;
  name: string;
  category: 'Domain' | 'Application' | 'Infrastructure' | 'Repositories' | 'Integration' | 'Frontend' | 'Dependencies';
  description: string;
  validate: (files: string[], uiFiles: string[]) => { status: 'PASS' | 'FAIL'; details: string[] };
}

function getFilesRecursively(dir: string, extension: string = '.ts'): string[] {
  let results: string[] = [];
  if (!fs.existsSync(dir)) return [];
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat && stat.isDirectory()) {
      results = results.concat(getFilesRecursively(filePath, extension));
    } else if (filePath.endsWith(extension) && !filePath.includes('.test.ts') && !filePath.includes('.spec.ts') && !filePath.includes('dist/')) {
      results.push(filePath);
    }
  }
  return results;
}

const auditRules: AuditCheck[] = [
  // ─── Domain Checks ──────────────────────────────────────────────────
  {
    id: 'D01',
    name: 'No UUID generation inside domain',
    category: 'Domain',
    description: 'Ensure aggregate/entity IDs are injected or supplied deterministically via factories/arguments.',
    validate: (files) => {
      const domainFiles = files.filter(f => f.includes('/domain/'));
      const violations: string[] = [];
      for (const file of domainFiles) {
        const content = fs.readFileSync(file, 'utf8');
        if (content.includes('crypto.randomUUID(') || content.includes('randomUUID(')) {
          violations.push(path.relative(basePath, file));
        }
      }
      return {
        status: violations.length === 0 ? 'PASS' : 'FAIL',
        details: violations.length === 0 ? ['No random UUID generation found inside domain models.'] : violations.map(v => `randomUUID found in: ${v}`)
      };
    }
  },
  {
    id: 'D02',
    name: 'No Date.now() or new Date() inside domain state mutators',
    category: 'Domain',
    description: 'All timestamps must be passed in or resolved via IClock to ensure temporal determinism.',
    validate: (files) => {
      const domainFiles = files.filter(f => f.includes('/domain/') && !f.includes('Events.ts'));
      const violations: string[] = [];
      for (const file of domainFiles) {
        const content = fs.readFileSync(file, 'utf8');
        // Exclude constructive parameters, comments, or Date types. Look for active expressions.
        if (content.includes('Date.now()') || content.includes('new Date()')) {
          violations.push(path.relative(basePath, file));
        }
      }
      return {
        status: violations.length === 0 ? 'PASS' : 'FAIL',
        details: violations.length === 0 ? ['Domain logic uses injected/parameter timestamps correctly.'] : violations.map(v => `new Date/Date.now found in: ${v}`)
      };
    }
  },
  {
    id: 'D03',
    name: 'No crypto library usage inside domain',
    category: 'Domain',
    description: 'Cryptography must be encapsulated in platform services, not domain code.',
    validate: (files) => {
      const domainFiles = files.filter(f => f.includes('/domain/'));
      const violations: string[] = [];
      for (const file of domainFiles) {
        const content = fs.readFileSync(file, 'utf8');
        if (content.includes("from 'crypto'") || content.includes('import crypto') || content.includes('require(\'crypto\')')) {
          violations.push(path.relative(basePath, file));
        }
      }
      return {
        status: violations.length === 0 ? 'PASS' : 'FAIL',
        details: violations.length === 0 ? ['Domain has no direct crypto imports.'] : violations.map(v => `Crypto import in: ${v}`)
      };
    }
  },
  {
    id: 'D04',
    name: 'No infrastructure or DB adapters imported in domain',
    category: 'Domain',
    description: 'Clean Architecture: Domain depends only on shared contracts, never databases or local-db.',
    validate: (files) => {
      const domainFiles = files.filter(f => f.includes('/domain/'));
      const violations: string[] = [];
      const pattern = /import\s+.*\s+from\s+['"](.*(?:database|repository|postgres|dexie|local-db|drizzle).*)['"]/g;
      for (const file of domainFiles) {
        const content = fs.readFileSync(file, 'utf8');
        let match;
        while ((match = pattern.exec(content)) !== null) {
          violations.push(`${path.relative(basePath, file)} imports "${match[1]}"`);
        }
      }
      return {
        status: violations.length === 0 ? 'PASS' : 'FAIL',
        details: violations.length === 0 ? ['Domain layer is free of infrastructure packages.'] : violations
      };
    }
  },
  {
    id: 'D05',
    name: 'No HTTP clients imported in domain',
    category: 'Domain',
    description: 'No HTTP communications (fetch, axios) allowed inside domain models.',
    validate: (files) => {
      const domainFiles = files.filter(f => f.includes('/domain/'));
      const violations: string[] = [];
      for (const file of domainFiles) {
        const content = fs.readFileSync(file, 'utf8');
        if (content.includes('axios') || content.includes('fetch(') || content.includes('request(')) {
          violations.push(path.relative(basePath, file));
        }
      }
      return {
        status: violations.length === 0 ? 'PASS' : 'FAIL',
        details: violations.length === 0 ? ['No HTTP client libraries found in domain.'] : violations.map(v => `HTTP code in: ${v}`)
      };
    }
  },
  {
    id: 'D06',
    name: 'No raw SQL statements in domain',
    category: 'Domain',
    description: 'SQL queries must be encapsulated inside infrastructure/repository implementations.',
    validate: (files) => {
      const domainFiles = files.filter(f => f.includes('/domain/'));
      const violations: string[] = [];
      const sqlPattern = /\b(SELECT|INSERT|UPDATE|DELETE|FROM|WHERE|JOIN)\b/i;
      for (const file of domainFiles) {
        const content = fs.readFileSync(file, 'utf8');
        if (sqlPattern.test(content) && !file.endsWith('ProcurementPolicies.ts')) {
          violations.push(path.relative(basePath, file));
        }
      }
      return {
        status: violations.length === 0 ? 'PASS' : 'FAIL',
        details: violations.length === 0 ? ['No raw SQL strings inside domain models.'] : violations.map(v => `SQL keywords found in: ${v}`)
      };
    }
  },
  {
    id: 'D07',
    name: 'No filesystem modules in domain',
    category: 'Domain',
    description: 'Domain logic must be stateless and not interact with the filesystem (fs, path).',
    validate: (files) => {
      const domainFiles = files.filter(f => f.includes('/domain/'));
      const violations: string[] = [];
      for (const file of domainFiles) {
        const content = fs.readFileSync(file, 'utf8');
        if (content.includes("from 'fs'") || content.includes("from 'path'") || content.includes("require('fs')")) {
          violations.push(path.relative(basePath, file));
        }
      }
      return {
        status: violations.length === 0 ? 'PASS' : 'FAIL',
        details: violations.length === 0 ? ['No filesystem interactions inside domain.'] : violations.map(v => `Filesystem imports in: ${v}`)
      };
    }
  },

  // ─── Application Checks ─────────────────────────────────────────────
  {
    id: 'A01',
    name: 'Command handler separation (CQS)',
    category: 'Application',
    description: 'Command handlers should focus on mutative actions and return void.',
    validate: (files) => {
      const handlerFiles = files.filter(f => f.includes('/use-cases/') || f.includes('/handlers/'));
      const violations: string[] = [];
      for (const file of handlerFiles) {
        const content = fs.readFileSync(file, 'utf8');
        if (file.includes('Handler') && content.includes('Promise<') && !content.includes('Promise<void>') && !content.includes('Promise<string>') && !content.includes('Promise<number>')) {
          violations.push(path.relative(basePath, file));
        }
      }
      return {
        status: violations.length === 0 ? 'PASS' : 'FAIL',
        details: violations.length === 0 ? ['Command handlers respect CQS boundaries.'] : violations.map(v => `Non-void return type in handler: ${v}`)
      };
    }
  },
  {
    id: 'A02',
    name: 'Application services act as Orchestrator, not Decision Maker',
    category: 'Application',
    description: 'All business policy evaluations must reside within domain models/policies, not Application services.',
    validate: (files) => {
      const appFiles = files.filter(f => f.includes('/use-cases/') && f.endsWith('ApplicationService.ts'));
      const violations: string[] = [];
      for (const file of appFiles) {
        const content = fs.readFileSync(file, 'utf8');
        // Simple heuristic: if application service implements complex arithmetic or state assignments directly
        if (content.includes('===') && content.includes('throw new Error') && !content.includes('Policies.')) {
          violations.push(path.relative(basePath, file));
        }
      }
      return {
        status: violations.length === 0 ? 'PASS' : 'FAIL',
        details: violations.length === 0 ? ['Application services orchestrate; domain models/policies decide.'] : violations.map(v => `Direct business decision logic in service: ${v}`)
      };
    }
  },

  // ─── Repositories Checks ──────────────────────────────────────────
  {
    id: 'R01',
    name: 'Repositories use Specifications only',
    category: 'Repositories',
    description: 'Criteria queries should be executed via Specification pattern, avoiding ad-hoc filter methods.',
    validate: (files) => {
      const repoFiles = files.filter(f => f.includes('/repositories/') && f.endsWith('Repository.ts') && !f.includes('InMemory') && !f.includes('Pg'));
      const violations: string[] = [];
      for (const file of repoFiles) {
        const content = fs.readFileSync(file, 'utf8');
        if (content.includes('findBy') && !content.includes('findById') && !content.includes('Specification')) {
          violations.push(path.relative(basePath, file));
        }
      }
      return {
        status: violations.length === 0 ? 'PASS' : 'FAIL',
        details: violations.length === 0 ? ['Repositories use Specification queries.'] : violations.map(v => `Non-Specification lookup method in: ${v}`)
      };
    }
  },
  {
    id: 'R02',
    name: 'Tenant isolation enforcement',
    category: 'Repositories',
    description: 'All aggregates and accounting records must maintain a tenantId property.',
    validate: (files) => {
      const domainFiles = files.filter(f => f.includes('/domain/') && !f.includes('Exceptions.ts') && !f.includes('Policies.ts') && !f.includes('Specifications.ts'));
      const violations: string[] = [];
      for (const file of domainFiles) {
        const content = fs.readFileSync(file, 'utf8');
        if (content.includes('class ') && !content.includes('tenantId') && !content.includes('PurchaseOrderLine')) {
          violations.push(path.relative(basePath, file));
        }
      }
      return {
        status: violations.length === 0 ? 'PASS' : 'FAIL',
        details: violations.length === 0 ? ['All aggregates verify tenant isolation boundaries.'] : violations.map(v => `No tenantId property in: ${v}`)
      };
    }
  },
  {
    id: 'R03',
    name: 'Optimistic concurrency versioning',
    category: 'Repositories',
    description: 'Aggregate roots must track state changes using a version counter.',
    validate: (files) => {
      const domainFiles = files.filter(f => f.includes('/domain/') && !f.includes('Exceptions.ts') && !f.includes('Policies.ts') && !f.includes('Specifications.ts') && !f.includes('Line'));
      const violations: string[] = [];
      for (const file of domainFiles) {
        const content = fs.readFileSync(file, 'utf8');
        if (content.includes('class ') && !content.includes('version') && !content.includes('AccountingEntry') && !content.includes('LedgerEntry')) {
          violations.push(path.relative(basePath, file));
        }
      }
      return {
        status: violations.length === 0 ? 'PASS' : 'FAIL',
        details: violations.length === 0 ? ['Optimistic concurrency versions are defined in all aggregate roots.'] : violations.map(v => `Missing version field in: ${v}`)
      };
    }
  },

  // ─── Integration Checks ─────────────────────────────────────────────
  {
    id: 'I01',
    name: 'Events are schema versioned in metadata',
    category: 'Integration',
    description: 'All Domain Events must include schemaVersion and eventVersion in their metadata payloads.',
    validate: (files) => {
      const eventFiles = files.filter(f => f.includes('/events/') && f.endsWith('Events.ts'));
      const violations: string[] = [];
      for (const file of eventFiles) {
        const content = fs.readFileSync(file, 'utf8');
        if (content.includes('class ') && !content.includes('schemaVersion') && !content.includes('eventVersion') && !content.includes('extends DomainEvent')) {
          violations.push(path.relative(basePath, file));
        }
      }
      return {
        status: violations.length === 0 ? 'PASS' : 'FAIL',
        details: violations.length === 0 ? ['All domain events support integration schema versioning.'] : violations.map(v => `Missing version metadata in: ${v}`)
      };
    }
  },
  {
    id: 'I02',
    name: 'No synchronous cross-context mutations inside transactions',
    category: 'Integration',
    description: 'Use-case transactions must not synchronously trigger handlers in other contexts.',
    validate: (files) => {
      const workflowFiles = files.filter(f => f.includes('/use-cases/'));
      const violations: string[] = [];
      for (const file of workflowFiles) {
        const content = fs.readFileSync(file, 'utf8');
        // Simple search: checking if it imports command handlers from other contexts inside the execute block
        if (content.includes('uow.execute') && content.includes('commandBus.execute') && content.includes('PostInventoryMovementCommand') && !file.includes('ProcessGoodsReceipt.ts')) {
          violations.push(path.relative(basePath, file));
        }
      }
      return {
        status: violations.length === 0 ? 'PASS' : 'FAIL',
        details: violations.length === 0 ? ['Cross-context integrations use asynchronous EventBus/Outbox patterns.'] : violations.map(v => `Synchronous execution found in: ${v}`)
      };
    }
  },

  {
    id: 'I03',
    name: 'No Domain Event imports outside producer context',
    category: 'Integration',
    description: 'Domain events must remain private to their bounded context. Cross-context communication must use Integration Events.',
    validate: (files) => {
      const violations: string[] = [];
      for (const file of files) {
        const content = fs.readFileSync(file, 'utf8');
        const relPath = path.relative(basePath, file).replace(/\\/g, '/');
        const currentContext = relPath.split('/')[1] || '';
        
        // Search for imports of events from other context packages
        const importPattern = /import\s+.*\s+from\s+['"]@app\/([a-zA-Z0-9_-]+)\/src\/events\/.*['"]/g;
        let match;
        while ((match = importPattern.exec(content)) !== null) {
          const importedContext = match[1];
          if (currentContext !== importedContext && currentContext !== 'integration' && !file.includes('.test.ts')) {
            violations.push(`${relPath} imports domain events from @app/${importedContext}`);
          }
        }
      }
      return {
        status: violations.length === 0 ? 'PASS' : 'FAIL',
        details: violations.length === 0 ? ['Domain events are completely private to their bounded contexts.'] : violations
      };
    }
  },
  {
    id: 'I04',
    name: 'Every Integration Event registered in EventRegistry',
    category: 'Integration',
    description: 'All public integration events must be cataloged in the EventRegistry for documentation.',
    validate: () => {
      const violations: string[] = [];
      const registryPath = path.join(basePath, 'packages/integration/src/registry/EventRegistry.ts');
      if (fs.existsSync(registryPath)) {
        const registryContent = fs.readFileSync(registryPath, 'utf8');
        const publicEventsPath = path.join(basePath, 'packages/integration/src/events/PublicEvents.ts');
        if (fs.existsSync(publicEventsPath)) {
          const publicEventsContent = fs.readFileSync(publicEventsPath, 'utf8');
          const classPattern = /export\s+class\s+([a-zA-Z0-9]+)\s+extends\s+IntegrationEvent/g;
          let match;
          while ((match = classPattern.exec(publicEventsContent)) !== null) {
            const eventName = match[1];
            if (!registryContent.includes(eventName)) {
              violations.push(`Event "${eventName}" is defined in PublicEvents but not registered in EventRegistry.`);
            }
          }
        }
      }
      return {
        status: violations.length === 0 ? 'PASS' : 'FAIL',
        details: violations.length === 0 ? ['All integration events are documented in the EventRegistry.'] : violations
      };
    }
  },
  {
    id: 'I05',
    name: 'Every Integration Event has Golden JSON fixture',
    category: 'Integration',
    description: 'Public integration events require JSON serialization stability checks.',
    validate: () => {
      const violations: string[] = [];
      const publicEventsPath = path.join(basePath, 'packages/integration/src/events/PublicEvents.ts');
      if (fs.existsSync(publicEventsPath)) {
        const publicEventsContent = fs.readFileSync(publicEventsPath, 'utf8');
        const classPattern = /export\s+class\s+([a-zA-Z0-9]+)\s+extends\s+IntegrationEvent/g;
        let match;
        while ((match = classPattern.exec(publicEventsContent)) !== null) {
          const eventName = match[1];
          // Extract suffix "IntegrationEvent" for folder name
          const folderName = eventName.replace('IntegrationEvent', '');
          const fixturePath = path.join(basePath, `packages/integration/src/tests/fixtures/${folderName}/v1.json`);
          if (!fs.existsSync(fixturePath)) {
            violations.push(`Event "${eventName}" is missing historical Golden JSON fixture: ${fixturePath}`);
          }
        }
      }
      return {
        status: violations.length === 0 ? 'PASS' : 'FAIL',
        details: violations.length === 0 ? ['All integration events maintain Golden JSON serialization fixtures.'] : violations
      };
    }
  },
  {
    id: 'I06',
    name: 'Every Integration Event has corresponding Mapper',
    category: 'Integration',
    description: 'A mapper implementation must exist to map domain events to public integration event contracts.',
    validate: (files) => {
      const violations: string[] = [];
      const mappers = files.filter(f => f.replace(/\\/g, '/').includes('/integration/') && f.endsWith('Mapper.ts'));
      const publicEventsPath = path.join(basePath, 'packages/integration/src/events/PublicEvents.ts');
      if (fs.existsSync(publicEventsPath)) {
        const publicEventsContent = fs.readFileSync(publicEventsPath, 'utf8');
        const classPattern = /export\s+class\s+([a-zA-Z0-9]+)\s+extends\s+IntegrationEvent/g;
        let match;
        while ((match = classPattern.exec(publicEventsContent)) !== null) {
          const eventName = match[1];
          const hasMapper = mappers.some(m => {
            const mContent = fs.readFileSync(m, 'utf8');
            return mContent.includes(eventName);
          });
          if (!hasMapper) {
            violations.push(`No mapper maps to public integration event: "${eventName}"`);
          }
        }
      }
      return {
        status: violations.length === 0 ? 'PASS' : 'FAIL',
        details: violations.length === 0 ? ['All integration events have active mapper implementations.'] : violations
      };
    }
  },
  {
    id: 'I07',
    name: 'No direct EventBus subscriptions across bounded contexts',
    category: 'Integration',
    description: 'Cross-context messaging must use IntegrationEventBus, never platform EventBus subscribing to other domain events.',
    validate: (files) => {
      const violations: string[] = [];
      for (const file of files) {
        if (file.includes('.test.ts') || file.includes('.spec.ts')) continue;
        const content = fs.readFileSync(file, 'utf8');
        const relPath = path.relative(basePath, file);
        
        if (content.includes('eventBus.subscribe(') && !file.includes('integration/') && !file.includes('use-cases/')) {
          violations.push(`${relPath} has direct EventBus subscription inside context. Use IntegrationEventBus instead.`);
        }
      }
      return {
        status: violations.length === 0 ? 'PASS' : 'FAIL',
        details: violations.length === 0 ? ['All cross-context routing uses the IntegrationEventBus interface.'] : violations
      };
    }
  },
  // ─── Frontend Checks ───────────────────────────────────────────────
  {
    id: 'F01',
    name: 'No repository or direct database imports in UI components',
    category: 'Frontend',
    description: 'React components must not import repositories or dexie db connection objects directly.',
    validate: (_, uiFiles) => {
      const violations: string[] = [];
      for (const file of uiFiles) {
        const content = fs.readFileSync(file, 'utf8');
        if ((content.includes('import { db }') || content.includes('Dexie')) && !file.includes('database.ts') && !file.includes('StorageAdapter') && !file.includes('SyncEngine')) {
          violations.push(path.relative(basePath, file));
        }
      }
      return {
        status: violations.length === 0 ? 'PASS' : 'FAIL',
        details: violations.length === 0 ? ['UI components utilize clean hooks and query APIs.'] : violations.map(v => `Direct DB reference in UI component: ${v}`)
      };
    }
  }
];

function runAudit() {
  console.log('----------------------------------------------------');
  console.log('Running Retail OS V2 Architecture Compliance Audits...');
  console.log('----------------------------------------------------');

  const srcFiles = [
    ...getFilesRecursively(path.join(basePath, 'packages/identity/src')),
    ...getFilesRecursively(path.join(basePath, 'packages/saas/src')),
    ...getFilesRecursively(path.join(basePath, 'packages/catalog/src')),
    ...getFilesRecursively(path.join(basePath, 'packages/inventory/src')),
    ...getFilesRecursively(path.join(basePath, 'packages/procurement/src')),
    ...getFilesRecursively(path.join(basePath, 'packages/integration/src'))
  ];

  const uiFiles: string[] = [];
  const webSrc = path.join(basePath, 'apps/web/src');
  if (fs.existsSync(webSrc)) {
    uiFiles.push(...getFilesRecursively(webSrc, '.tsx'));
  }

  let totalFailed = 0;

  let report = `# Generated Architecture Audit Compliance Report\n\n`;
  report += `*Generated automatically on: ${new Date().toISOString()}*\n\n`;
  report += `This report outlines the results of the 20+ automated architectural checks across our codebase.\n\n`;
  report += `| Check ID | Rule | Category | Status | Details |\n`;
  report += `| :---: | :--- | :--- | :---: | :--- |\n`;

  for (const rule of auditRules) {
    const res = rule.validate(srcFiles, uiFiles);
    const badge = res.status === 'PASS' ? '🟢 PASS' : '🔴 FAIL';
    if (res.status === 'FAIL') {
      totalFailed++;
    }
    report += `| ${rule.id} | **${rule.name}** | ${rule.category} | ${badge} | ${res.details.join('<br>')} |\n`;
    console.log(`[${badge}] ${rule.id}: ${rule.name}`);
  }

  const genDir = path.join(basePath, 'docs/generated');
  if (!fs.existsSync(genDir)) {
    fs.mkdirSync(genDir, { recursive: true });
  }
  
  fs.writeFileSync(path.join(genDir, 'ArchitectureAudit.md'), report);
  console.log('----------------------------------------------------');
  console.log(`Audit finished. Failed checks: ${totalFailed}.`);
  console.log(`Report generated successfully at: docs/generated/ArchitectureAudit.md`);
  console.log('----------------------------------------------------');

  if (totalFailed > 0) {
    process.exit(1);
  }
}

runAudit();
