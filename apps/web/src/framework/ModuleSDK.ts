import { RetailModule } from './ModuleContract';

// The Module SDK ensures consistency and reduces boilerplate when defining modules.
export function createRetailModule(config: Partial<RetailModule> & { id: string; name: string; }): RetailModule {
  return {
    version: '1.0.0', // Default version if not specified
    dependencies: [],
    routes: [],
    navigation: [],
    shortcuts: [],
    commandPalette: [],
    projections: [],
    eventHandlers: [],
    searchProviders: [],
    widgets: [],
    ...config,
  };
}
