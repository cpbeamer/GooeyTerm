import { create } from 'zustand';

export interface Settings {
  theme: 'dark' | 'light' | 'auto';
  colorScheme: string;
  promptTheme: string;
  backgroundType: 'solid' | 'gradient' | 'image' | 'animated';
  backgroundValue: string;
  backgroundOpacity: number;
  fontSize: number;
  fontFamily: string;
  cursorStyle: 'block' | 'underline' | 'bar';
  cursorBlink: boolean;
  scrollback: number;
  bellSound: boolean;
  opacity: number;
  acrylic: boolean;
  tabWidth: number;
  glowIntensity: number;
  blur: number;
  brightness: number;
  contrast: number;
  saturate: number;
  scanlines: boolean;
  crtEffect: boolean;
  noiseEffect: boolean;
  customCSS: string;
  showPromptIcons: boolean;
  promptPosition: 'single-line' | 'two-line';
}

interface SettingsStore extends Settings {
  isSettingsOpen: boolean;
  openSettings: () => void;
  closeSettings: () => void;
  updateSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  loadSettings: () => Promise<void>;
  saveSettings: () => Promise<void>;
}

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  theme: 'dark',
  colorScheme: 'Spectral Dark',
  promptTheme: 'Powerlevel10k Classic',
  backgroundType: 'solid',
  backgroundValue: '#0a0a0a',
  backgroundOpacity: 0.95,
  fontSize: 14,
  fontFamily: 'Cascadia Code, Menlo, monospace',
  cursorStyle: 'block',
  cursorBlink: true,
  scrollback: 10000,
  bellSound: false,
  opacity: 0.95,
  acrylic: true,
  tabWidth: 4,
  glowIntensity: 0,
  blur: 0,
  brightness: 100,
  contrast: 100,
  saturate: 100,
  scanlines: false,
  crtEffect: false,
  noiseEffect: false,
  customCSS: '',
  showPromptIcons: true,
  promptPosition: 'single-line',
  isSettingsOpen: false,

  openSettings: () => set({ isSettingsOpen: true }),
  closeSettings: () => set({ isSettingsOpen: false }),

  updateSetting: (key, value) => {
    set({ [key]: value });
    get().saveSettings();
  },

  loadSettings: async () => {
    const settings = await window.electronAPI.settings.get();
    set(settings);
  },

  saveSettings: async () => {
    const state = get();
    const settings = {
      theme: state.theme,
      colorScheme: state.colorScheme,
      promptTheme: state.promptTheme,
      backgroundType: state.backgroundType,
      backgroundValue: state.backgroundValue,
      backgroundOpacity: state.backgroundOpacity,
      fontSize: state.fontSize,
      fontFamily: state.fontFamily,
      cursorStyle: state.cursorStyle,
      cursorBlink: state.cursorBlink,
      scrollback: state.scrollback,
      bellSound: state.bellSound,
      opacity: state.opacity,
      acrylic: state.acrylic,
      tabWidth: state.tabWidth,
      glowIntensity: state.glowIntensity,
      blur: state.blur,
      brightness: state.brightness,
      contrast: state.contrast,
      saturate: state.saturate,
      scanlines: state.scanlines,
      crtEffect: state.crtEffect,
      noiseEffect: state.noiseEffect,
      customCSS: state.customCSS,
      showPromptIcons: state.showPromptIcons,
      promptPosition: state.promptPosition
    };
    await window.electronAPI.settings.save(settings);
  }
}));