import React, { useState, useEffect } from 'react';
import { Cpu, HardDrive, Wifi, GitBranch } from 'lucide-react';
import { useTerminalStore } from '../store/terminalStore';

const StatusBar: React.FC = () => {
  const { tabs, activeTabId } = useTerminalStore();
  const [time, setTime] = useState(new Date());
  const activeTab = tabs.find(t => t.id === activeTabId);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="status-bar flex items-center justify-between px-4 py-1 bg-black/30 backdrop-blur-xl border-t border-white/5 text-xs text-gray-400">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1">
          <Wifi size={12} className="text-green-400" />
          <span>Connected</span>
        </div>
        <div className="flex items-center gap-1">
          <GitBranch size={12} />
          <span>main</span>
        </div>
        {activeTab && (
          <div className="flex items-center gap-1">
            <span className="text-blue-400">Tab:</span>
            <span>{activeTab.title}</span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1">
          <Cpu size={12} />
          <span>CPU: 12%</span>
        </div>
        <div className="flex items-center gap-1">
          <HardDrive size={12} />
          <span>MEM: 2.4GB</span>
        </div>
        <div className="text-gray-300">
          {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </div>
  );
};

export default StatusBar;