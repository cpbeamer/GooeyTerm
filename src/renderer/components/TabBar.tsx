import React from 'react';
import { motion } from 'framer-motion';
import { X, Plus, Terminal, Settings, Menu, ChevronDown } from 'lucide-react';
import { Tab } from '../store/terminalStore';
import { useSettingsStore } from '../store/settingsStore';

interface TabBarProps {
  tabs: Tab[];
  activeTabId: string | null;
  onTabSelect: (id: string) => void;
  onTabClose: (id: string) => void;
  onNewTab: () => void;
  showSidebarToggle?: boolean;
  onSidebarToggle?: () => void;
}

const TabBar: React.FC<TabBarProps> = ({
  tabs,
  activeTabId,
  onTabSelect,
  onTabClose,
  onNewTab,
  showSidebarToggle,
  onSidebarToggle
}) => {
  const { openSettings } = useSettingsStore();
  
  return (
    <div className="tab-bar flex items-center px-2 pt-2 pb-1 bg-black/20 backdrop-blur-xl border-b border-white/5">
      {/* Sidebar Toggle */}
      {showSidebarToggle && (
        <button
          onClick={onSidebarToggle}
          className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors mr-2"
          title="Toggle Sidebar (Ctrl+B)"
        >
          <Menu size={18} />
        </button>
      )}
      
      <div className="flex items-center gap-1 flex-1 overflow-x-auto scrollbar-hide">
        {tabs.map((tab) => (
          <motion.div
            key={tab.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className={`
              tab group flex items-center gap-2 px-3 py-1.5 rounded-lg cursor-pointer
              transition-all duration-200 min-w-[120px] max-w-[200px]
              ${tab.id === activeTabId 
                ? 'bg-white/10 text-white shadow-lg shadow-blue-500/20' 
                : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'}
            `}
            onClick={() => onTabSelect(tab.id)}
          >
            <Terminal size={14} className="flex-shrink-0" />
            <span className="flex-1 text-sm truncate">{tab.title}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onTabClose(tab.id);
              }}
              className="flex-shrink-0 opacity-0 group-hover:opacity-100 hover:bg-white/20 rounded p-0.5 transition-all"
            >
              <X size={14} />
            </button>
          </motion.div>
        ))}
      </div>
      
      <div className="flex items-center gap-2 ml-2">
        <button
          onClick={onNewTab}
          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all"
          title="New Tab (Ctrl+T)"
        >
          <Plus size={18} />
        </button>
        
        <button
          onClick={openSettings}
          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all"
          title="Settings (Ctrl+,)"
        >
          <Settings size={18} />
        </button>
      </div>
    </div>
  );
};

export default TabBar;