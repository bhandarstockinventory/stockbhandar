import React, { useState } from 'react';
import { useShortcut } from '../../contexts/ShortcutManager';
import { Search } from 'lucide-react';

export function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');

  useShortcut('toggle-command-palette', {
    key: 'k',
    metaKey: true,
    action: () => setIsOpen(prev => !prev),
    description: 'Toggle Command Palette',
    priority: 100
  });
  
  useShortcut('close-command-palette', {
    key: 'Escape',
    action: () => setIsOpen(false),
    description: 'Close Command Palette',
    priority: 100
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh] bg-black/50">
      <div className="bg-retail-surface border border-retail-border rounded-xl shadow-2xl w-full max-w-xl overflow-hidden flex flex-col">
        <div className="flex items-center px-4 py-3 border-b border-retail-border">
          <Search className="w-5 h-5 text-retail-text-muted mr-3" />
          <input
            autoFocus
            type="text"
            className="flex-1 bg-transparent border-none outline-none text-lg text-retail-text placeholder-neutral-500"
            placeholder="Search products, customers, or type a command..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="text-xs text-retail-text-muted border border-retail-border px-1.5 py-0.5 rounded bg-neutral-900">ESC</div>
        </div>
        <div className="max-h-[60vh] overflow-y-auto p-2">
          {/* Mock Results */}
          <div className="px-3 py-2 text-xs font-semibold text-retail-text-muted uppercase tracking-wider">Commands</div>
          <button className="w-full text-left px-3 py-2 text-sm text-retail-text hover:bg-retail-primary hover:text-white rounded flex justify-between">
            <span>New Sale</span>
            <span className="text-xs opacity-50">F4</span>
          </button>
          <button className="w-full text-left px-3 py-2 text-sm text-retail-text hover:bg-retail-primary hover:text-white rounded">
            Add Product
          </button>
        </div>
      </div>
    </div>
  );
}
