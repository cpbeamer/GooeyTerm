import { useEffect } from 'react';
import { useTerminalStore } from '../store/terminalStore';
import { useSettingsStore } from '../store/settingsStore';

export const useKeyboardShortcuts = () => {
  const { addTab, removeTab, activeTabId, tabs, setActiveTab } = useTerminalStore();
  const { openSettings } = useSettingsStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const cmdOrCtrl = isMac ? e.metaKey : e.ctrlKey;

      if (cmdOrCtrl && e.key === 't') {
        e.preventDefault();
        addTab();
      }

      if (cmdOrCtrl && e.key === 'w') {
        e.preventDefault();
        if (activeTabId) {
          removeTab(activeTabId);
        }
      }

      if (cmdOrCtrl && e.key === ',') {
        e.preventDefault();
        openSettings();
      }

      if (cmdOrCtrl && e.key >= '1' && e.key <= '9') {
        e.preventDefault();
        const tabIndex = parseInt(e.key) - 1;
        if (tabs[tabIndex]) {
          setActiveTab(tabs[tabIndex].id);
        }
      }

      if (cmdOrCtrl && e.key === 'Tab') {
        e.preventDefault();
        const currentIndex = tabs.findIndex(t => t.id === activeTabId);
        const nextIndex = e.shiftKey 
          ? (currentIndex - 1 + tabs.length) % tabs.length
          : (currentIndex + 1) % tabs.length;
        if (tabs[nextIndex]) {
          setActiveTab(tabs[nextIndex].id);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTabId, tabs, addTab, removeTab, setActiveTab, openSettings]);
};

export default useKeyboardShortcuts;