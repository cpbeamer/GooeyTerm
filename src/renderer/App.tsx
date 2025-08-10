import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import TabBar from './components/TabBar';
import Terminal from './components/Terminal';
import Settings from './components/Settings';
import StatusBar from './components/StatusBar';
import WelcomeScreen from './components/WelcomeScreen';
import CommandPalette from './components/CommandPalette';
import Sidebar from './components/Sidebar';
import SplitPane from './components/SplitPane';
import { useTerminalStore } from './store/terminalStore';
import { useSettingsStore } from './store/settingsStore';
import useKeyboardShortcuts from './hooks/useKeyboardShortcuts';

function App() {
  const { tabs, activeTabId, addTab, removeTab, setActiveTab } = useTerminalStore();
  const { isSettingsOpen, closeSettings, theme, loadSettings } = useSettingsStore();
  const [showWelcome, setShowWelcome] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [splitMode, setSplitMode] = useState<'none' | 'horizontal' | 'vertical'>('none');
  const [splitTerminals, setSplitTerminals] = useState<[string | null, string | null]>([null, null]);
  
  useKeyboardShortcuts();
  
  useEffect(() => {
    loadSettings();
  }, []);

  useEffect(() => {
    if (tabs.length === 0) {
      setShowWelcome(true);
    } else {
      setShowWelcome(false);
    }
  }, [tabs]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Command Palette (Ctrl+Shift+P or Cmd+Shift+P)
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'P') {
        e.preventDefault();
        setShowCommandPalette(true);
      }
      
      // Toggle Sidebar (Ctrl+B or Cmd+B)
      if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
        e.preventDefault();
        setShowSidebar(prev => !prev);
      }
      
      // Split Horizontal (Ctrl+Shift+D)
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'D') {
        e.preventDefault();
        handleSplit('horizontal');
      }
      
      // Split Vertical (Ctrl+D)
      if ((e.ctrlKey || e.metaKey) && e.key === 'd' && !e.shiftKey) {
        e.preventDefault();
        handleSplit('vertical');
      }
      
      // Close Split (Ctrl+Shift+W)
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'W') {
        e.preventDefault();
        setSplitMode('none');
        setSplitTerminals([null, null]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    window.electronAPI.menu.onCommand((command: string) => {
      switch (command) {
        case 'new-tab':
          addTab();
          break;
        case 'close-tab':
          if (activeTabId) removeTab(activeTabId);
          break;
        case 'open-settings':
          useSettingsStore.getState().openSettings();
          break;
      }
    });
  }, [activeTabId]);

  const handleNewTab = () => {
    addTab();
    setShowWelcome(false);
  };

  const handleSplit = (mode: 'horizontal' | 'vertical') => {
    if (splitMode === 'none' && activeTabId) {
      const newTabId = Date.now().toString();
      addTab();
      setSplitMode(mode);
      setSplitTerminals([activeTabId, newTabId]);
    }
  };

  const renderTerminalContent = () => {
    if (splitMode !== 'none' && splitTerminals[0] && splitTerminals[1]) {
      return (
        <SplitPane
          split={splitMode}
          minSize={200}
          defaultSize={50}
        >
          <Terminal tabId={splitTerminals[0]} />
          <Terminal tabId={splitTerminals[1]} />
        </SplitPane>
      );
    }

    return (
      <div className="h-full">
        {tabs.map(tab => (
          <div
            key={tab.id}
            className={`h-full ${tab.id === activeTabId ? 'block' : 'hidden'}`}
          >
            <Terminal tabId={tab.id} />
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className={`app ${theme}`}>
      <div className="flex h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950">
        {/* Sidebar */}
        <Sidebar isOpen={showSidebar} onToggle={() => setShowSidebar(!showSidebar)} />
        
        {/* Main Content */}
        <div className={`flex-1 flex flex-col transition-all duration-300 ${showSidebar ? 'ml-80' : ''}`}>
          <div className="window-controls-spacer" />
          
          {tabs.length > 0 && (
            <TabBar
              tabs={tabs}
              activeTabId={activeTabId}
              onTabSelect={setActiveTab}
              onTabClose={removeTab}
              onNewTab={addTab}
              showSidebarToggle={!showSidebar}
              onSidebarToggle={() => setShowSidebar(!showSidebar)}
            />
          )}

          <div className="flex-1 relative overflow-hidden">
            <AnimatePresence mode="wait">
              {showWelcome ? (
                <WelcomeScreen 
                  key="welcome" 
                  onDismiss={() => {
                    if (tabs.length > 0) {
                      setShowWelcome(false);
                    } else {
                      handleNewTab();
                    }
                  }} 
                />
              ) : (
                <div key="terminals" className="h-full">
                  {renderTerminalContent()}
                </div>
              )}
            </AnimatePresence>
          </div>

          {tabs.length > 0 && <StatusBar />}
        </div>

        {/* Overlays */}
        <AnimatePresence>
          {isSettingsOpen && <Settings onClose={closeSettings} />}
        </AnimatePresence>

        <CommandPalette 
          isOpen={showCommandPalette} 
          onClose={() => setShowCommandPalette(false)} 
        />
      </div>
    </div>
  );
}

export default App;