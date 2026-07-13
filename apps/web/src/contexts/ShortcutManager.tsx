import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';

export type ShortcutAction = () => void;

export interface ShortcutDefinition {
  key: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  shiftKey?: boolean;
  action: ShortcutAction;
  description: string;
  context?: string; // e.g. 'global', 'pos', 'modal'
  priority?: number;
}

interface ShortcutContextType {
  register: (id: string, shortcut: ShortcutDefinition) => void;
  unregister: (id: string) => void;
}

const ShortcutContext = createContext<ShortcutContextType | null>(null);

export function ShortcutProvider({ children }: { children: ReactNode }) {
  const [shortcuts, setShortcuts] = useState<Map<string, ShortcutDefinition>>(new Map());

  const register = (id: string, shortcut: ShortcutDefinition) => {
    setShortcuts((prev) => {
      const next = new Map(prev);
      next.set(id, shortcut);
      return next;
    });
  };

  const unregister = (id: string) => {
    setShortcuts((prev) => {
      const next = new Map(prev);
      next.delete(id);
      return next;
    });
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Find matching shortcuts
      const matches = Array.from(shortcuts.values()).filter((s) => {
        return (
          e.key?.toLowerCase() === s.key?.toLowerCase() &&
          !!s.ctrlKey === e.ctrlKey &&
          !!s.metaKey === e.metaKey &&
          !!s.shiftKey === e.shiftKey
        );
      });

      if (matches.length > 0) {
        // Sort by priority, highest first
        matches.sort((a, b) => (b.priority || 0) - (a.priority || 0));
        e.preventDefault();
        matches[0].action();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shortcuts]);

  return (
    <ShortcutContext.Provider value={{ register, unregister }}>
      {children}
    </ShortcutContext.Provider>
  );
}

export function useShortcut(id: string, def: ShortcutDefinition) {
  const context = useContext(ShortcutContext);
  if (!context) throw new Error("useShortcut must be used within ShortcutProvider");

  useEffect(() => {
    context.register(id, def);
    return () => context.unregister(id);
  }, [id, def.key, def.ctrlKey, def.metaKey, def.shiftKey]); // omit action to avoid constant reregistration 
}
