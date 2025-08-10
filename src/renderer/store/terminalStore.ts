import { create } from 'zustand';

export interface Tab {
  id: string;
  title: string;
  isActive: boolean;
}

interface TerminalStore {
  tabs: Tab[];
  activeTabId: string | null;
  addTab: () => void;
  removeTab: (id: string) => void;
  setActiveTab: (id: string) => void;
  updateTabTitle: (id: string, title: string) => void;
}

export const useTerminalStore = create<TerminalStore>((set) => ({
  tabs: [],
  activeTabId: null,

  addTab: () => {
    const id = `tab-${Date.now()}`;
    const newTab: Tab = {
      id,
      title: 'Terminal',
      isActive: true
    };

    set((state) => ({
      tabs: [...state.tabs.map(t => ({ ...t, isActive: false })), newTab],
      activeTabId: id
    }));
  },

  removeTab: (id: string) => {
    set((state) => {
      const newTabs = state.tabs.filter(t => t.id !== id);
      let newActiveId = state.activeTabId;

      if (state.activeTabId === id && newTabs.length > 0) {
        const removedIndex = state.tabs.findIndex(t => t.id === id);
        const newIndex = Math.min(removedIndex, newTabs.length - 1);
        newActiveId = newTabs[newIndex].id;
        newTabs[newIndex].isActive = true;
      }

      return {
        tabs: newTabs,
        activeTabId: newTabs.length > 0 ? newActiveId : null
      };
    });
  },

  setActiveTab: (id: string) => {
    set((state) => ({
      tabs: state.tabs.map(t => ({ ...t, isActive: t.id === id })),
      activeTabId: id
    }));
  },

  updateTabTitle: (id: string, title: string) => {
    set((state) => ({
      tabs: state.tabs.map(t => t.id === id ? { ...t, title } : t)
    }));
  }
}));