import * as fs from 'fs';
import * as path from 'path';

const basePath = path.resolve(__dirname, '..');

const generateUseCase = (entity: string, uc: string) => {
  const Entity = entity;
  const lowerEntity = entity.toLowerCase();
  
  if (uc === 'Create') {
    return `import type { I${Entity}Repository } from "@app/repositories";
import { EVENTS } from "@app/events";
import type { IEventBus } from "@app/events";

export class Create${Entity} {
  constructor(
    private readonly repo: I${Entity}Repository,
    private readonly eventBus: IEventBus
  ) {}

  async execute(businessId: number, userId: number, data: any) {
    const result = await this.repo.create(businessId, data);
    
    this.eventBus.publish(EVENTS.${Entity.toUpperCase()}_CREATED, {
      ${lowerEntity}Id: result.id,
      businessId,
      userId
    });
    
    return result;
  }
}
`;
  } else if (uc === 'Update') {
    return `import type { I${Entity}Repository } from "@app/repositories";
import { EVENTS } from "@app/events";
import type { IEventBus } from "@app/events";

export class Update${Entity} {
  constructor(
    private readonly repo: I${Entity}Repository,
    private readonly eventBus: IEventBus
  ) {}

  async execute(id: number, businessId: number, userId: number, data: any) {
    const existing = await this.repo.findById(id, businessId);
    if (!existing) throw new Error('${Entity} not found');

    const result = await this.repo.update(id, businessId, data);
    
    this.eventBus.publish(EVENTS.${Entity.toUpperCase()}_UPDATED, {
      ${lowerEntity}Id: id,
      businessId,
      userId,
      changes: data
    });
    
    return result;
  }
}
`;
  } else if (uc === 'Archive') {
    return `import type { I${Entity}Repository } from "@app/repositories";
import { EVENTS } from "@app/events";
import type { IEventBus } from "@app/events";

export class Archive${Entity} {
  constructor(
    private readonly repo: I${Entity}Repository,
    private readonly eventBus: IEventBus
  ) {}

  async execute(id: number, businessId: number, userId: number) {
    const existing = await this.repo.findById(id, businessId);
    if (!existing) throw new Error('${Entity} not found');

    await this.repo.archive(id, businessId);
    
    this.eventBus.publish(EVENTS.${Entity.toUpperCase()}_ARCHIVED, {
      ${lowerEntity}Id: id,
      businessId,
      userId
    });
    
    return true;
  }
}
`;
  } else if (uc === 'Get') {
    return `import type { I${Entity}Repository } from "@app/repositories";

export class Get${Entity} {
  constructor(private readonly repo: I${Entity}Repository) {}

  async execute(id: number, businessId: number) {
    const result = await this.repo.findById(id, businessId);
    if (!result) throw new Error('${Entity} not found');
    return result;
  }
}
`;
  } else if (uc === 'Search') {
    // Note: Search -> SearchBrands etc.
    // However, the script creates SearchBrands.ts, but inside it exports class SearchBrands
    return `import type { I${Entity}Repository } from "@app/repositories";

export class Search${Entity}s {
  constructor(private readonly repo: I${Entity}Repository) {}

  async execute(businessId: number, query?: string) {
    return await this.repo.findAll(businessId, query);
  }
}
`;
  }
};

const entities = ['Brand', 'TaxRate', 'PriceList'];
const useCases = ['Create', 'Update', 'Archive', 'Get', 'Search'];

entities.forEach(entity => {
  useCases.forEach(uc => {
    const isList = uc === 'Search';
    const name = isList ? 'Search' + entity + 's' : uc + entity;
    const filePath = path.join(basePath, 'packages/master-data/src/use-cases', name + '.ts');
    
    fs.writeFileSync(filePath, generateUseCase(entity, uc) || '');
    console.log(`Hydrated ${filePath}`);
  });
});

console.log("Done hydrating use cases.");
