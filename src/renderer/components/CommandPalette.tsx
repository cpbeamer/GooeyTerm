import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, Terminal, Settings, Plus, Globe, 
  Command, FileText, Package, Palette, 
  Keyboard, Copy, Scissors, ClipboardPaste,
  Split, X, ChevronRight, Star, Clock
} from 'lucide-react';
import { useTerminalStore } from '../store/terminalStore';
import { useSettingsStore } from '../store/settingsStore';
import { useProfilesStore } from '../store/profilesStore';

interface CommandItem {
  id: string;
  name: string;
  description?: string;
  icon: React.ReactNode;
  category: string;
  action: () => void;
  shortcut?: string;
  keywords?: string[];
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose }) => {
  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  
  const addTab = useTerminalStore(state => state.addTab);
  const openSettings = useSettingsStore(state => state.openSettings);
  const profiles = useProfilesStore(state => state.profiles);

  const commands: CommandItem[] = [
    // Terminal commands
    {
      id: 'new-tab',
      name: 'New Tab',
      description: 'Open a new terminal tab',
      icon: <Plus size={18} />,
      category: 'Terminal',
      action: () => {
        addTab();
        onClose();
      },
      shortcut: 'Ctrl+T',
      keywords: ['terminal', 'tab', 'new', 'open']
    },
    {
      id: 'split-horizontal',
      name: 'Split Horizontally',
      description: 'Split current pane horizontally',
      icon: <Split size={18} className="rotate-90" />,
      category: 'Terminal',
      action: () => {
        console.log('Split horizontal');
        onClose();
      },
      shortcut: 'Ctrl+Shift+D',
      keywords: ['split', 'pane', 'horizontal']
    },
    {
      id: 'split-vertical',
      name: 'Split Vertically',
      description: 'Split current pane vertically',
      icon: <Split size={18} />,
      category: 'Terminal',
      action: () => {
        console.log('Split vertical');
        onClose();
      },
      shortcut: 'Ctrl+D',
      keywords: ['split', 'pane', 'vertical']
    },
    
    // Connection commands
    {
      id: 'ssh-connect',
      name: 'SSH Connect',
      description: 'Open SSH connection dialog',
      icon: <Globe size={18} />,
      category: 'Connections',
      action: () => {
        console.log('Open SSH dialog');
        onClose();
      },
      keywords: ['ssh', 'remote', 'connect', 'server']
    },
    
    // Profile commands
    ...profiles.map(profile => ({
      id: `profile-${profile.id}`,
      name: `Open ${profile.name}`,
      description: profile.host || profile.type,
      icon: profile.type === 'ssh' ? <Globe size={18} /> : <Terminal size={18} />,
      category: 'Profiles',
      action: () => {
        console.log(`Open profile: ${profile.name}`);
        onClose();
      },
      keywords: [profile.name, profile.type, profile.host || ''].filter(Boolean)
    })),
    
    // Settings commands
    {
      id: 'settings',
      name: 'Settings',
      description: 'Open settings',
      icon: <Settings size={18} />,
      category: 'Settings',
      action: () => {
        openSettings();
        onClose();
      },
      shortcut: 'Ctrl+,',
      keywords: ['settings', 'preferences', 'config']
    },
    {
      id: 'theme-selector',
      name: 'Change Theme',
      description: 'Select a color theme',
      icon: <Palette size={18} />,
      category: 'Settings',
      action: () => {
        openSettings();
        onClose();
      },
      keywords: ['theme', 'color', 'appearance', 'dark', 'light']
    },
    {
      id: 'keyboard-shortcuts',
      name: 'Keyboard Shortcuts',
      description: 'View and edit keyboard shortcuts',
      icon: <Keyboard size={18} />,
      category: 'Settings',
      action: () => {
        console.log('Open keyboard shortcuts');
        onClose();
      },
      shortcut: 'Ctrl+K Ctrl+S',
      keywords: ['keyboard', 'shortcuts', 'hotkeys', 'keybindings']
    },
    
    // Edit commands
    {
      id: 'copy',
      name: 'Copy',
      description: 'Copy selected text',
      icon: <Copy size={18} />,
      category: 'Edit',
      action: () => {
        document.execCommand('copy');
        onClose();
      },
      shortcut: 'Ctrl+C',
      keywords: ['copy', 'clipboard']
    },
    {
      id: 'paste',
      name: 'Paste',
      description: 'Paste from clipboard',
      icon: <ClipboardPaste size={18} />,
      category: 'Edit',
      action: () => {
        document.execCommand('paste');
        onClose();
      },
      shortcut: 'Ctrl+V',
      keywords: ['paste', 'clipboard']
    },
    
    // View commands
    {
      id: 'toggle-sidebar',
      name: 'Toggle Sidebar',
      description: 'Show/hide sidebar',
      icon: <FileText size={18} />,
      category: 'View',
      action: () => {
        console.log('Toggle sidebar');
        onClose();
      },
      shortcut: 'Ctrl+B',
      keywords: ['sidebar', 'toggle', 'view']
    },
    {
      id: 'command-palette',
      name: 'Command Palette',
      description: 'Show command palette',
      icon: <Command size={18} />,
      category: 'View',
      action: () => {
        // Already open
      },
      shortcut: 'Ctrl+Shift+P',
      keywords: ['command', 'palette', 'search']
    }
  ];

  const filteredCommands = commands.filter(cmd => {
    const searchLower = search.toLowerCase();
    return (
      cmd.name.toLowerCase().includes(searchLower) ||
      cmd.description?.toLowerCase().includes(searchLower) ||
      cmd.category.toLowerCase().includes(searchLower) ||
      cmd.keywords?.some(k => k.toLowerCase().includes(searchLower))
    );
  });

  const groupedCommands = filteredCommands.reduce((acc, cmd) => {
    if (!acc[cmd.category]) acc[cmd.category] = [];
    acc[cmd.category].push(cmd);
    return acc;
  }, {} as Record<string, CommandItem[]>);

  useEffect(() => {
    if (isOpen) {
      searchRef.current?.focus();
      setSearch('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [search]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const flatCommands = filteredCommands;
    
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(i => Math.min(i + 1, flatCommands.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(i => Math.max(i - 1, 0));
        break;
      case 'Enter':
        e.preventDefault();
        if (flatCommands[selectedIndex]) {
          flatCommands[selectedIndex].action();
        }
        break;
      case 'Escape':
        e.preventDefault();
        onClose();
        break;
    }
  };

  useEffect(() => {
    // Scroll selected item into view
    if (listRef.current) {
      const selectedElement = listRef.current.querySelector(`[data-index="${selectedIndex}"]`);
      selectedElement?.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  let commandIndex = 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-start justify-center pt-20"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="bg-gray-900 rounded-xl shadow-2xl w-full max-w-2xl max-h-[60vh] overflow-hidden border border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Search Input */}
            <div className="p-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <Search size={20} className="text-gray-400" />
                <input
                  ref={searchRef}
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Type a command or search..."
                  className="flex-1 bg-transparent text-white placeholder-gray-500 outline-none text-lg"
                />
                <button
                  onClick={onClose}
                  className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Commands List */}
            <div ref={listRef} className="overflow-y-auto max-h-[calc(60vh-80px)]">
              {Object.entries(groupedCommands).map(([category, cmds]) => (
                <div key={category} className="p-2">
                  <div className="text-xs text-gray-500 uppercase tracking-wider px-3 py-1">
                    {category}
                  </div>
                  {cmds.map((cmd) => {
                    const index = commandIndex++;
                    const isSelected = index === selectedIndex;
                    
                    return (
                      <button
                        key={cmd.id}
                        data-index={index}
                        onClick={cmd.action}
                        onMouseEnter={() => setSelectedIndex(index)}
                        className={`
                          w-full flex items-center gap-3 px-3 py-2 rounded-lg
                          transition-colors text-left
                          ${isSelected 
                            ? 'bg-blue-500/20 text-white' 
                            : 'text-gray-300 hover:bg-white/5 hover:text-white'
                          }
                        `}
                      >
                        <div className="text-gray-400">{cmd.icon}</div>
                        <div className="flex-1">
                          <div className="font-medium">{cmd.name}</div>
                          {cmd.description && (
                            <div className="text-xs text-gray-500">{cmd.description}</div>
                          )}
                        </div>
                        {cmd.shortcut && (
                          <div className="text-xs text-gray-500 bg-gray-800 px-2 py-1 rounded">
                            {cmd.shortcut}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
              
              {filteredCommands.length === 0 && (
                <div className="p-8 text-center text-gray-500">
                  No commands found for "{search}"
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CommandPalette;