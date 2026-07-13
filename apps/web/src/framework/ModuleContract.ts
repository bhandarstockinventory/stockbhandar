import { BaseProjection } from '@app/platform';

export interface NavigationItem {
  id: string;
  label: string;
  path: string;
  icon: any; // React.ComponentType
  permission?: string;
  badge?: () => React.ReactNode;
}

export interface ShortcutDefinition {
  id: string;
  key: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  shiftKey?: boolean;
  action: () => void;
  description: string;
  context?: string;
  priority?: number;
}

export interface CommandDefinition {
  id: string;
  title: string;
  action: () => void;
  shortcutHint?: string;
}

export interface EventHandlerRegistration {
  eventType: string;
  handler: (event: any) => Promise<void>;
}

export interface RetailModule {
  id: string;
  name: string;
  version: string;
  dependencies: string[]; // IDs of modules this depends on

  routes: any[]; // Tanstack Router definitions
  navigation: NavigationItem[];

  shortcuts: ShortcutDefinition[];
  commandPalette: CommandDefinition[];

  permissions?: string[];
  
  projections?: BaseProjection[];
  eventHandlers?: EventHandlerRegistration[];
  searchProviders?: any[]; // For Global Search integration
  widgets?: any[];

  // Lifecycle Hooks
  init?(): Promise<void>;
  dispose?(): Promise<void>;
  onUserChanged?(): Promise<void>;
  onStoreChanged?(): Promise<void>;
  onReconnect?(): Promise<void>;
}
