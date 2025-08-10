import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Terminal, Globe, Server, HardDrive, Clock, Star,
  ChevronRight, ChevronDown, Plus, Settings, Search,
  FolderOpen, Cpu, Wifi, Database, Package, Edit,
  Trash2, Copy, MoreVertical, Filter, SortAsc
} from 'lucide-react';
import { useProfilesStore } from '../store/profilesStore';
import { useTerminalStore } from '../store/terminalStore';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onToggle }) => {
  const [expandedSections, setExpandedSections] = useState<string[]>(['quick', 'profiles']);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProfile, setSelectedProfile] = useState<string | null>(null);
  
  const profiles = useProfilesStore(state => state.profiles);
  const recentProfiles = useProfilesStore(state => state.recentProfiles);
  const favoriteProfiles = useProfilesStore(state => state.favoriteProfiles);
  const toggleFavorite = useProfilesStore(state => state.toggleFavorite);
  const deleteProfile = useProfilesStore(state => state.deleteProfile);
  const addTab = useTerminalStore(state => state.addTab);

  const toggleSection = (section: string) => {
    setExpandedSections(prev =>
      prev.includes(section)
        ? prev.filter(s => s !== section)
        : [...prev, section]
    );
  };

  const getProfileIcon = (type: string) => {
    switch (type) {
      case 'ssh': return <Globe size={16} />;
      case 'serial': return <Cpu size={16} />;
      case 'telnet': return <Wifi size={16} />;
      case 'wsl': return <Database size={16} />;
      case 'powershell': return <Terminal size={16} className="text-blue-400" />;
      default: return <Terminal size={16} />;
    }
  };

  const handleProfileClick = (profile: typeof profiles[0]) => {
    console.log('Opening profile:', profile.name);
    // TODO: Implement profile connection
    addTab();
  };

  const handleProfileAction = (action: string, profileId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    switch (action) {
      case 'edit':
        console.log('Edit profile:', profileId);
        break;
      case 'duplicate':
        console.log('Duplicate profile:', profileId);
        break;
      case 'delete':
        deleteProfile(profileId);
        break;
      case 'favorite':
        toggleFavorite(profileId);
        break;
    }
  };

  const filteredProfiles = profiles.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.host && p.host.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const groupedProfiles = {
    favorites: filteredProfiles.filter(p => favoriteProfiles.includes(p.id)),
    recent: filteredProfiles.filter(p => recentProfiles.includes(p.id)),
    ssh: filteredProfiles.filter(p => p.type === 'ssh'),
    local: filteredProfiles.filter(p => ['local', 'powershell', 'cmd', 'wsl'].includes(p.type)),
    other: filteredProfiles.filter(p => ['serial', 'telnet'].includes(p.type))
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ x: -300, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -300, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="fixed left-0 top-0 h-full w-80 bg-gray-900 border-r border-white/10 z-40 flex flex-col"
        >
          {/* Header */}
          <div className="p-4 border-b border-white/10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">Connections</h2>
              <div className="flex gap-2">
                <button
                  className="p-1.5 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                  title="Add connection"
                >
                  <Plus size={18} />
                </button>
                <button
                  className="p-1.5 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                  title="Filter"
                >
                  <Filter size={18} />
                </button>
                <button
                  className="p-1.5 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                  title="Sort"
                >
                  <SortAsc size={18} />
                </button>
              </div>
            </div>
            
            {/* Search */}
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                placeholder="Search connections..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-gray-800 border border-white/10 rounded-lg text-white placeholder-gray-500 text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Connections List */}
          <div className="flex-1 overflow-y-auto">
            {/* Quick Access */}
            <div className="p-2">
              <button
                onClick={() => toggleSection('quick')}
                className="w-full flex items-center gap-2 p-2 hover:bg-white/5 rounded-lg text-gray-400 hover:text-white transition-colors"
              >
                {expandedSections.includes('quick') ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                <span className="text-sm font-medium">Quick Access</span>
              </button>
              
              {expandedSections.includes('quick') && (
                <div className="mt-2 space-y-1">
                  <button
                    onClick={() => handleProfileClick(profiles[0])}
                    className="w-full flex items-center gap-3 p-2 pl-8 hover:bg-white/5 rounded-lg text-gray-300 hover:text-white transition-colors"
                  >
                    <Terminal size={16} />
                    <span className="text-sm">Local Terminal</span>
                  </button>
                  <button
                    onClick={() => console.log('New SSH')}
                    className="w-full flex items-center gap-3 p-2 pl-8 hover:bg-white/5 rounded-lg text-gray-300 hover:text-white transition-colors"
                  >
                    <Globe size={16} />
                    <span className="text-sm">New SSH Connection</span>
                  </button>
                </div>
              )}
            </div>

            {/* Favorites */}
            {groupedProfiles.favorites.length > 0 && (
              <div className="p-2">
                <button
                  onClick={() => toggleSection('favorites')}
                  className="w-full flex items-center gap-2 p-2 hover:bg-white/5 rounded-lg text-gray-400 hover:text-white transition-colors"
                >
                  {expandedSections.includes('favorites') ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  <Star size={16} />
                  <span className="text-sm font-medium">Favorites</span>
                  <span className="ml-auto text-xs text-gray-500">{groupedProfiles.favorites.length}</span>
                </button>
                
                {expandedSections.includes('favorites') && (
                  <div className="mt-2 space-y-1">
                    {groupedProfiles.favorites.map(profile => (
                      <ProfileItem
                        key={profile.id}
                        profile={profile}
                        selected={selectedProfile === profile.id}
                        onSelect={() => setSelectedProfile(profile.id)}
                        onClick={() => handleProfileClick(profile)}
                        onAction={handleProfileAction}
                        getIcon={getProfileIcon}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Recent */}
            {groupedProfiles.recent.length > 0 && (
              <div className="p-2">
                <button
                  onClick={() => toggleSection('recent')}
                  className="w-full flex items-center gap-2 p-2 hover:bg-white/5 rounded-lg text-gray-400 hover:text-white transition-colors"
                >
                  {expandedSections.includes('recent') ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  <Clock size={16} />
                  <span className="text-sm font-medium">Recent</span>
                  <span className="ml-auto text-xs text-gray-500">{groupedProfiles.recent.length}</span>
                </button>
                
                {expandedSections.includes('recent') && (
                  <div className="mt-2 space-y-1">
                    {groupedProfiles.recent.map(profile => (
                      <ProfileItem
                        key={profile.id}
                        profile={profile}
                        selected={selectedProfile === profile.id}
                        onSelect={() => setSelectedProfile(profile.id)}
                        onClick={() => handleProfileClick(profile)}
                        onAction={handleProfileAction}
                        getIcon={getProfileIcon}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Profiles by Type */}
            <div className="p-2">
              <button
                onClick={() => toggleSection('profiles')}
                className="w-full flex items-center gap-2 p-2 hover:bg-white/5 rounded-lg text-gray-400 hover:text-white transition-colors"
              >
                {expandedSections.includes('profiles') ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                <FolderOpen size={16} />
                <span className="text-sm font-medium">All Profiles</span>
                <span className="ml-auto text-xs text-gray-500">{profiles.length}</span>
              </button>
              
              {expandedSections.includes('profiles') && (
                <div className="mt-2 space-y-2">
                  {/* Local Terminals */}
                  {groupedProfiles.local.length > 0 && (
                    <div>
                      <div className="text-xs text-gray-500 uppercase tracking-wider px-8 py-1">Local</div>
                      {groupedProfiles.local.map(profile => (
                        <ProfileItem
                          key={profile.id}
                          profile={profile}
                          selected={selectedProfile === profile.id}
                          onSelect={() => setSelectedProfile(profile.id)}
                          onClick={() => handleProfileClick(profile)}
                          onAction={handleProfileAction}
                          getIcon={getProfileIcon}
                        />
                      ))}
                    </div>
                  )}
                  
                  {/* SSH Connections */}
                  {groupedProfiles.ssh.length > 0 && (
                    <div>
                      <div className="text-xs text-gray-500 uppercase tracking-wider px-8 py-1">SSH</div>
                      {groupedProfiles.ssh.map(profile => (
                        <ProfileItem
                          key={profile.id}
                          profile={profile}
                          selected={selectedProfile === profile.id}
                          onSelect={() => setSelectedProfile(profile.id)}
                          onClick={() => handleProfileClick(profile)}
                          onAction={handleProfileAction}
                          getIcon={getProfileIcon}
                        />
                      ))}
                    </div>
                  )}
                  
                  {/* Other Connections */}
                  {groupedProfiles.other.length > 0 && (
                    <div>
                      <div className="text-xs text-gray-500 uppercase tracking-wider px-8 py-1">Other</div>
                      {groupedProfiles.other.map(profile => (
                        <ProfileItem
                          key={profile.id}
                          profile={profile}
                          selected={selectedProfile === profile.id}
                          onSelect={() => setSelectedProfile(profile.id)}
                          onClick={() => handleProfileClick(profile)}
                          onAction={handleProfileAction}
                          getIcon={getProfileIcon}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-white/10">
            <button
              onClick={() => console.log('Manage profiles')}
              className="w-full flex items-center justify-center gap-2 p-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
            >
              <Settings size={16} />
              <span className="text-sm font-medium">Manage Profiles</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Profile Item Component
const ProfileItem: React.FC<{
  profile: any;
  selected: boolean;
  onSelect: () => void;
  onClick: () => void;
  onAction: (action: string, id: string, e: React.MouseEvent) => void;
  getIcon: (type: string) => React.ReactNode;
}> = ({ profile, selected, onSelect, onClick, onAction, getIcon }) => {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <div
      className={`
        group relative w-full flex items-center gap-3 p-2 pl-8 rounded-lg
        transition-colors cursor-pointer
        ${selected ? 'bg-blue-500/10 text-white' : 'hover:bg-white/5 text-gray-300 hover:text-white'}
      `}
      onClick={() => {
        onSelect();
        onClick();
      }}
    >
      {getIcon(profile.type)}
      <div className="flex-1 min-w-0">
        <div className="text-sm truncate">{profile.name}</div>
        {profile.host && (
          <div className="text-xs text-gray-500 truncate">{profile.username}@{profile.host}</div>
        )}
      </div>
      
      <div className="opacity-0 group-hover:opacity-100 flex gap-1">
        {profile.favorite && (
          <Star size={14} className="text-yellow-500 fill-yellow-500" />
        )}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowMenu(!showMenu);
          }}
          className="p-1 rounded hover:bg-white/10 transition-colors"
        >
          <MoreVertical size={14} />
        </button>
      </div>
      
      {showMenu && (
        <div className="absolute right-0 top-full mt-1 bg-gray-800 border border-white/10 rounded-lg shadow-xl z-50 py-1 min-w-[150px]">
          <button
            onClick={(e) => onAction('edit', profile.id, e)}
            className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-white/10 text-sm text-gray-300 hover:text-white"
          >
            <Edit size={14} />
            Edit
          </button>
          <button
            onClick={(e) => onAction('duplicate', profile.id, e)}
            className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-white/10 text-sm text-gray-300 hover:text-white"
          >
            <Copy size={14} />
            Duplicate
          </button>
          <button
            onClick={(e) => onAction('favorite', profile.id, e)}
            className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-white/10 text-sm text-gray-300 hover:text-white"
          >
            <Star size={14} />
            {profile.favorite ? 'Unfavorite' : 'Favorite'}
          </button>
          <hr className="my-1 border-white/10" />
          <button
            onClick={(e) => onAction('delete', profile.id, e)}
            className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-white/10 text-sm text-red-400 hover:text-red-300"
          >
            <Trash2 size={14} />
            Delete
          </button>
        </div>
      )}
    </div>
  );
};

export default Sidebar;