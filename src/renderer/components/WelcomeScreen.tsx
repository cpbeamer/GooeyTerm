import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Terminal, Zap, Globe, Server, HardDrive, Plus, 
  ChevronRight, Settings, BookOpen, Github, Clock,
  FolderOpen, Cpu, Database, Cloud, Lock, Wifi,
  Command, FileCode, Package, Layers
} from 'lucide-react';
import { useTerminalStore } from '../store/terminalStore';
import { useSettingsStore } from '../store/settingsStore';

interface QuickConnectTile {
  id: string;
  type: 'local' | 'ssh' | 'serial' | 'telnet' | 'wsl';
  name: string;
  icon: React.ReactNode;
  description: string;
  color: string;
  host?: string;
  port?: number;
  username?: string;
}

interface WelcomeScreenProps {
  onDismiss: () => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onDismiss }) => {
  const addTab = useTerminalStore((state) => state.addTab);
  const openSettings = useSettingsStore((state) => state.openSettings);
  const [hoveredTile, setHoveredTile] = useState<string | null>(null);
  const [recentConnections, setRecentConnections] = useState<QuickConnectTile[]>([]);

  const quickConnectTiles: QuickConnectTile[] = [
    {
      id: 'local',
      type: 'local',
      name: 'Local Terminal',
      icon: <Terminal size={24} />,
      description: 'Open a local terminal session',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      id: 'powershell',
      type: 'local',
      name: 'PowerShell',
      icon: <Command size={24} />,
      description: 'Open PowerShell terminal',
      color: 'from-blue-600 to-blue-400'
    },
    {
      id: 'wsl',
      type: 'wsl',
      name: 'WSL Ubuntu',
      icon: <Layers size={24} />,
      description: 'Connect to WSL Ubuntu',
      color: 'from-orange-500 to-red-500'
    },
    {
      id: 'ssh-new',
      type: 'ssh',
      name: 'SSH Connection',
      icon: <Globe size={24} />,
      description: 'Create new SSH connection',
      color: 'from-green-500 to-emerald-500'
    },
    {
      id: 'serial',
      type: 'serial',
      name: 'Serial Port',
      icon: <Cpu size={24} />,
      description: 'Connect to serial device',
      color: 'from-purple-500 to-pink-500'
    },
    {
      id: 'telnet',
      type: 'telnet',
      name: 'Telnet',
      icon: <Wifi size={24} />,
      description: 'Telnet connection',
      color: 'from-yellow-500 to-orange-500'
    }
  ];

  const handleQuickConnect = (tile: QuickConnectTile) => {
    if (tile.type === 'local' || tile.type === 'powershell') {
      addTab();
      onDismiss();
    } else if (tile.type === 'ssh') {
      // TODO: Open SSH connection dialog
      console.log('Opening SSH connection dialog...');
    } else {
      // TODO: Handle other connection types
      console.log(`Connecting to ${tile.type}...`);
    }
  };

  const features = [
    { icon: <Zap size={20} />, text: 'Lightning fast performance' },
    { icon: <Lock size={20} />, text: 'Secure SSH connections' },
    { icon: <Package size={20} />, text: 'Plugin ecosystem' },
    { icon: <FileCode size={20} />, text: 'Customizable themes' }
  ];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 z-50 overflow-y-auto"
      >
        {/* Background decoration */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
        </div>

        <div className="relative min-h-full flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-center mb-8"
          >
            <div className="flex items-center justify-center mb-3">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl shadow-2xl">
                <Terminal size={36} className="text-white" />
              </div>
            </div>
            <h1 className="text-4xl font-bold text-white mb-2 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Spectral Terminal
            </h1>
            <p className="text-gray-400 text-base">Your powerful, customizable terminal emulator</p>
          </motion.div>

          {/* Quick Connect Grid */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="w-full max-w-4xl mb-6"
          >
            <h2 className="text-white text-lg font-semibold mb-3 flex items-center gap-2">
              <Zap size={18} />
              Quick Connect
            </h2>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {quickConnectTiles.map((tile, index) => (
                <motion.button
                  key={tile.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.05 }}
                  onMouseEnter={() => setHoveredTile(tile.id)}
                  onMouseLeave={() => setHoveredTile(null)}
                  onClick={() => handleQuickConnect(tile)}
                  className="group relative"
                >
                  <div className={`
                    relative overflow-hidden rounded-lg border border-white/10 
                    bg-gradient-to-br ${tile.color} p-0.5
                    transform transition-all duration-300
                    ${hoveredTile === tile.id ? 'scale-105 shadow-xl' : 'scale-100'}
                  `}>
                    <div className="bg-gray-900/90 backdrop-blur rounded-lg p-4 h-full">
                      <div className="flex flex-col items-center gap-2">
                        <div className="text-white opacity-90">
                          {tile.icon}
                        </div>
                        <div className="text-center">
                          <h3 className="text-white font-medium text-sm">{tile.name}</h3>
                          <p className="text-gray-400 text-xs mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            {tile.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {hoveredTile === tile.id && (
                    <motion.div
                      layoutId="hover-glow"
                      className="absolute inset-0 bg-gradient-to-br from-white/5 to-white/0 rounded-xl pointer-events-none"
                    />
                  )}
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* Recent Connections */}
          {recentConnections.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="w-full max-w-6xl mb-8"
            >
              <h2 className="text-white text-xl font-semibold mb-4 flex items-center gap-2">
                <Clock size={20} />
                Recent Connections
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {recentConnections.map((conn) => (
                  <button
                    key={conn.id}
                    onClick={() => handleQuickConnect(conn)}
                    className="flex items-center gap-3 p-4 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
                  >
                    {conn.icon}
                    <div className="text-left">
                      <div className="text-white font-medium">{conn.name}</div>
                      <div className="text-gray-400 text-sm">{conn.host || conn.description}</div>
                    </div>
                    <ChevronRight size={16} className="text-gray-400 ml-auto" />
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Features */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="flex flex-wrap gap-4 mb-6 justify-center"
          >
            {features.map((feature, index) => (
              <div key={index} className="flex items-center gap-1.5 text-gray-400">
                {React.cloneElement(feature.icon as React.ReactElement, { size: 16 })}
                <span className="text-xs">{feature.text}</span>
              </div>
            ))}
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="flex flex-wrap gap-3 justify-center"
          >
            <button
              onClick={() => {
                addTab();
                onDismiss();
              }}
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
            >
              <Terminal size={16} />
              Open Terminal
            </button>
            
            <button
              onClick={() => {
                openSettings();
                onDismiss();
              }}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
            >
              <Settings size={16} />
              Settings
            </button>
            
            <button
              onClick={() => window.open('https://github.com/spectral-terminal/spectral', '_blank')}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
            >
              <Github size={16} />
              Documentation
            </button>
          </motion.div>

          {/* Skip button */}
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            onClick={onDismiss}
            className="absolute top-8 right-8 text-gray-400 hover:text-white transition-colors"
          >
            Skip →
          </motion.button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default WelcomeScreen;