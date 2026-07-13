import React, { createContext, useContext, useState, ReactNode } from 'react';

type PanelId = string;

interface WindowState {
  drawers: { id: PanelId; content: ReactNode; title: string }[];
  dialogs: { id: PanelId; content: ReactNode; title: string }[];
}

interface WindowManagerContextType {
  openDrawer: (id: PanelId, title: string, content: ReactNode) => void;
  closeDrawer: (id: PanelId) => void;
  openDialog: (id: PanelId, title: string, content: ReactNode) => void;
  closeDialog: (id: PanelId) => void;
}

const WindowManagerContext = createContext<WindowManagerContextType | null>(null);

export function WindowManagerProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<WindowState>({ drawers: [], dialogs: [] });

  const openDrawer = (id: PanelId, title: string, content: ReactNode) => {
    setState(s => ({ ...s, drawers: [...s.drawers.filter(d => d.id !== id), { id, title, content }] }));
  };
  
  const closeDrawer = (id: PanelId) => {
    setState(s => ({ ...s, drawers: s.drawers.filter(d => d.id !== id) }));
  };

  const openDialog = (id: PanelId, title: string, content: ReactNode) => {
    setState(s => ({ ...s, dialogs: [...s.dialogs.filter(d => d.id !== id), { id, title, content }] }));
  };
  
  const closeDialog = (id: PanelId) => {
    setState(s => ({ ...s, dialogs: s.dialogs.filter(d => d.id !== id) }));
  };

  return (
    <WindowManagerContext.Provider value={{ openDrawer, closeDrawer, openDialog, closeDialog }}>
      {children}
      {/* Drawer Container */}
      {state.drawers.length > 0 && (
        <div className="fixed inset-0 z-40 flex justify-end bg-black/50 transition-opacity">
          {state.drawers.map(drawer => (
            <div key={drawer.id} className="w-1/3 h-full bg-retail-surface border-l border-retail-border shadow-2xl flex flex-col transform transition-transform">
              <div className="flex justify-between items-center p-4 border-b border-retail-border">
                <h2 className="text-lg font-bold">{drawer.title}</h2>
                <button onClick={() => closeDrawer(drawer.id)} className="text-neutral-400 hover:text-white">✕</button>
              </div>
              <div className="flex-1 overflow-auto p-4">{drawer.content}</div>
            </div>
          ))}
        </div>
      )}
      {/* Dialog Container */}
      {state.dialogs.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          {state.dialogs.map(dialog => (
            <div key={dialog.id} className="bg-retail-surface border border-retail-border rounded-lg shadow-2xl w-full max-w-md">
              <div className="flex justify-between items-center p-4 border-b border-retail-border">
                <h2 className="text-lg font-bold">{dialog.title}</h2>
                <button onClick={() => closeDialog(dialog.id)} className="text-neutral-400 hover:text-white">✕</button>
              </div>
              <div className="p-4">{dialog.content}</div>
            </div>
          ))}
        </div>
      )}
    </WindowManagerContext.Provider>
  );
}

export function useWindowManager() {
  const context = useContext(WindowManagerContext);
  if (!context) throw new Error("useWindowManager must be used within WindowManagerProvider");
  return context;
}
