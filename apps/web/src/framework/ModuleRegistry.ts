import { RetailModule } from './ModuleContract';
import { eventBus } from '@app/platform';

export class ModuleRegistry {
  private static instance: ModuleRegistry;
  private modules: Map<string, RetailModule> = new Map();
  private initialized: boolean = false;

  private constructor() {}

  static getInstance(): ModuleRegistry {
    if (!ModuleRegistry.instance) {
      ModuleRegistry.instance = new ModuleRegistry();
    }
    return ModuleRegistry.instance;
  }

  register(module: RetailModule) {
    if (this.modules.has(module.id)) {
      throw new Error(`Module ${module.id} is already registered.`);
    }
    this.modules.set(module.id, module);
  }

  getModules(): RetailModule[] {
    return Array.from(this.modules.values());
  }

  getModule(id: string): RetailModule | undefined {
    return this.modules.get(id);
  }

  async initializeAll() {
    if (this.initialized) return;

    // 1. Sort modules by dependencies (Topological sort simplified)
    const sortedModules = this.sortModulesByDependencies();

    // 2. Initialize each module
    for (const module of sortedModules) {
      console.log(`[ModuleRegistry] Initializing ${module.name} (v${module.version})...`);
      
      // Wire Event Handlers
      if (module.eventHandlers) {
        for (const { eventType, handler } of module.eventHandlers) {
          eventBus.subscribe(eventType, handler);
        }
      }

      // Wire Projections to EventBus
      if (module.projections) {
        for (const projection of module.projections) {
          // Typically projections listen to everything they care about via a dispatch
          // For simplicity, we assume they hook into the event stream directly or via EventBus
        }
      }

      // Execute module specific init
      if (module.init) {
        await module.init();
      }
    }

    this.initialized = true;
  }

  private sortModulesByDependencies(): RetailModule[] {
    const sorted: RetailModule[] = [];
    const visited = new Map<string, 'visiting' | 'visited'>();

    const visit = (module: RetailModule) => {
      const state = visited.get(module.id);
      if (state === 'visiting') {
        throw new Error(`Circular dependency detected involving module: ${module.id}`);
      }
      if (state === 'visited') return;

      visited.set(module.id, 'visiting');

      for (const depId of module.dependencies || []) {
        const depModule = this.modules.get(depId);
        if (depModule) {
          visit(depModule);
        } else {
          console.warn(`[ModuleRegistry] Module ${module.id} depends on missing module ${depId}`);
        }
      }

      visited.set(module.id, 'visited');
      sorted.push(module);
    };

    for (const module of this.modules.values()) {
      if (!visited.has(module.id)) {
        visit(module);
      }
    }

    return sorted;
  }

  // Helper for UI to aggregate navigation
  getGlobalNavigation() {
    return this.getModules().flatMap(m => m.navigation);
  }

  // Helper for UI to aggregate commands
  getGlobalCommands() {
    return this.getModules().flatMap(m => m.commandPalette);
  }
}

export const registry = ModuleRegistry.getInstance();
