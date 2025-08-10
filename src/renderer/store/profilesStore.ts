import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Profile {
  id: string;
  name: string;
  type: 'local' | 'ssh' | 'serial' | 'telnet' | 'wsl' | 'powershell' | 'cmd';
  icon?: string;
  color?: string;
  
  // Connection settings
  host?: string;
  port?: number;
  username?: string;
  password?: string;
  privateKey?: string;
  passphrase?: string;
  
  // Serial settings
  baudRate?: number;
  dataBits?: number;
  stopBits?: number;
  parity?: 'none' | 'even' | 'odd';
  
  // Terminal settings
  shell?: string;
  args?: string[];
  env?: Record<string, string>;
  cwd?: string;
  
  // Appearance
  colorScheme?: string;
  fontSize?: number;
  fontFamily?: string;
  cursorStyle?: 'block' | 'underline' | 'bar';
  
  // Advanced
  keepAliveInterval?: number;
  encoding?: string;
  lineEnding?: 'LF' | 'CRLF';
  
  // Metadata
  lastUsed?: Date;
  favorite?: boolean;
  group?: string;
}

interface ProfilesStore {
  profiles: Profile[];
  recentProfiles: string[];
  favoriteProfiles: string[];
  
  addProfile: (profile: Omit<Profile, 'id'>) => string;
  updateProfile: (id: string, updates: Partial<Profile>) => void;
  deleteProfile: (id: string) => void;
  getProfile: (id: string) => Profile | undefined;
  
  markAsRecent: (id: string) => void;
  toggleFavorite: (id: string) => void;
  
  importProfiles: (profiles: Profile[]) => void;
  exportProfiles: () => Profile[];
  
  getProfilesByType: (type: Profile['type']) => Profile[];
  getProfilesByGroup: (group: string) => Profile[];
}

export const useProfilesStore = create<ProfilesStore>()(
  persist(
    (set, get) => ({
      profiles: [
        {
          id: 'default-local',
          name: 'Local Terminal',
          type: 'local',
          shell: 'cmd.exe', // Default to cmd on Windows
          colorScheme: 'Spectral Dark',
          favorite: true
        },
        {
          id: 'default-powershell',
          name: 'PowerShell',
          type: 'powershell',
          shell: 'powershell.exe',
          args: ['-NoLogo'],
          colorScheme: 'Spectral Dark'
        }
      ],
      recentProfiles: [],
      favoriteProfiles: ['default-local'],
      
      addProfile: (profile) => {
        const id = `profile-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        const newProfile = { ...profile, id };
        set((state) => ({
          profiles: [...state.profiles, newProfile]
        }));
        return id;
      },
      
      updateProfile: (id, updates) => {
        set((state) => ({
          profiles: state.profiles.map(p => 
            p.id === id ? { ...p, ...updates } : p
          )
        }));
      },
      
      deleteProfile: (id) => {
        set((state) => ({
          profiles: state.profiles.filter(p => p.id !== id),
          recentProfiles: state.recentProfiles.filter(pid => pid !== id),
          favoriteProfiles: state.favoriteProfiles.filter(pid => pid !== id)
        }));
      },
      
      getProfile: (id) => {
        return get().profiles.find(p => p.id === id);
      },
      
      markAsRecent: (id) => {
        set((state) => {
          const recent = [id, ...state.recentProfiles.filter(pid => pid !== id)].slice(0, 10);
          const profiles = state.profiles.map(p => 
            p.id === id ? { ...p, lastUsed: new Date() } : p
          );
          return { recentProfiles: recent, profiles };
        });
      },
      
      toggleFavorite: (id) => {
        set((state) => {
          const isFavorite = state.favoriteProfiles.includes(id);
          const favoriteProfiles = isFavorite
            ? state.favoriteProfiles.filter(pid => pid !== id)
            : [...state.favoriteProfiles, id];
          const profiles = state.profiles.map(p => 
            p.id === id ? { ...p, favorite: !isFavorite } : p
          );
          return { favoriteProfiles, profiles };
        });
      },
      
      importProfiles: (profiles) => {
        set((state) => ({
          profiles: [...state.profiles, ...profiles]
        }));
      },
      
      exportProfiles: () => {
        return get().profiles;
      },
      
      getProfilesByType: (type) => {
        return get().profiles.filter(p => p.type === type);
      },
      
      getProfilesByGroup: (group) => {
        return get().profiles.filter(p => p.group === group);
      }
    }),
    {
      name: 'spectral-profiles'
    }
  )
);