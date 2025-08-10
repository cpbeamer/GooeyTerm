export interface PromptSegment {
  type: 'text' | 'path' | 'git' | 'time' | 'user' | 'hostname' | 'status' | 'node' | 'python' | 'custom';
  content?: string;
  bgColor?: string;
  fgColor?: string;
  bold?: boolean;
  icon?: string;
  position?: 'left' | 'right';
}

export interface PromptTheme {
  name: string;
  description: string;
  leftSegments: PromptSegment[];
  rightSegments: PromptSegment[];
  separator: string;
  endSymbol: string;
  showIcons: boolean;
}

export const promptThemes: PromptTheme[] = [
  {
    name: 'Powerlevel10k Classic',
    description: 'Classic Powerlevel10k style with powerline symbols',
    leftSegments: [
      { type: 'user', bgColor: '#3a3a3a', fgColor: '#ffffff', icon: '👤' },
      { type: 'hostname', bgColor: '#4a4a4a', fgColor: '#ffffff', icon: '💻' },
      { type: 'path', bgColor: '#0087af', fgColor: '#ffffff', icon: '📁' },
      { type: 'git', bgColor: '#2e8b57', fgColor: '#ffffff', icon: '🔀' }
    ],
    rightSegments: [
      { type: 'status', bgColor: '#5f0000', fgColor: '#ffffff', icon: '✓' },
      { type: 'time', bgColor: '#5a5a5a', fgColor: '#ffffff', icon: '🕐' }
    ],
    separator: '',
    endSymbol: '❯',
    showIcons: true
  },
  {
    name: 'Powerlevel10k Rainbow',
    description: 'Colorful Powerlevel10k theme',
    leftSegments: [
      { type: 'user', bgColor: '#ff0080', fgColor: '#ffffff', icon: '⚡' },
      { type: 'path', bgColor: '#00aaff', fgColor: '#ffffff', icon: '📂' },
      { type: 'git', bgColor: '#00ff00', fgColor: '#000000', icon: '🌿' }
    ],
    rightSegments: [
      { type: 'node', bgColor: '#68a063', fgColor: '#ffffff', icon: '⬢' },
      { type: 'python', bgColor: '#4584b6', fgColor: '#ffde57', icon: '🐍' },
      { type: 'time', bgColor: '#ffaa00', fgColor: '#000000', icon: '⏰' }
    ],
    separator: '',
    endSymbol: '❯❯',
    showIcons: true
  },
  {
    name: 'Powerlevel10k Minimal',
    description: 'Minimal Powerlevel10k style',
    leftSegments: [
      { type: 'path', bgColor: 'transparent', fgColor: '#00aaff', icon: '', bold: true },
      { type: 'git', bgColor: 'transparent', fgColor: '#00ff00', icon: '' }
    ],
    rightSegments: [],
    separator: ' ',
    endSymbol: '❯',
    showIcons: false
  },
  {
    name: 'Powerlevel10k Lean',
    description: 'Lean theme with two lines',
    leftSegments: [
      { type: 'path', bgColor: 'transparent', fgColor: '#87afff', icon: '' },
      { type: 'git', bgColor: 'transparent', fgColor: '#87ffaf', icon: 'git:' }
    ],
    rightSegments: [
      { type: 'time', bgColor: 'transparent', fgColor: '#afafaf', icon: '' }
    ],
    separator: ' ',
    endSymbol: '❯',
    showIcons: false
  },
  {
    name: 'Pure',
    description: 'Pure prompt style',
    leftSegments: [
      { type: 'path', bgColor: 'transparent', fgColor: '#5f87ff', icon: '' }
    ],
    rightSegments: [],
    separator: '',
    endSymbol: '❯',
    showIcons: false
  },
  {
    name: 'Starship',
    description: 'Starship-inspired prompt',
    leftSegments: [
      { type: 'path', bgColor: 'transparent', fgColor: '#00d7ff', icon: '📁 ', bold: true },
      { type: 'git', bgColor: 'transparent', fgColor: '#ff5fff', icon: 'on ' }
    ],
    rightSegments: [
      { type: 'node', bgColor: 'transparent', fgColor: '#68a063', icon: 'via ⬢ ' },
      { type: 'python', bgColor: 'transparent', fgColor: '#4584b6', icon: 'via 🐍 ' }
    ],
    separator: ' ',
    endSymbol: '❯',
    showIcons: true
  },
  {
    name: 'Oh My Posh',
    description: 'Oh My Posh style prompt',
    leftSegments: [
      { type: 'user', bgColor: '#c386f1', fgColor: '#ffffff', icon: '' },
      { type: 'path', bgColor: '#ff479c', fgColor: '#ffffff', icon: '' },
      { type: 'git', bgColor: '#fffb38', fgColor: '#193549', icon: '' }
    ],
    rightSegments: [
      { type: 'time', bgColor: '#83769c', fgColor: '#ffffff', icon: '' }
    ],
    separator: '',
    endSymbol: '❯',
    showIcons: true
  },
  {
    name: 'Agnoster',
    description: 'Agnoster theme',
    leftSegments: [
      { type: 'user', bgColor: '#000000', fgColor: '#ffffff', icon: '' },
      { type: 'path', bgColor: '#0087af', fgColor: '#ffffff', icon: '' },
      { type: 'git', bgColor: '#2e8b57', fgColor: '#ffffff', icon: '±' }
    ],
    rightSegments: [],
    separator: '',
    endSymbol: '❯',
    showIcons: false
  },
  {
    name: 'Spaceship',
    description: 'Spaceship prompt theme',
    leftSegments: [
      { type: 'path', bgColor: 'transparent', fgColor: '#5fafff', icon: 'in ', bold: true },
      { type: 'git', bgColor: 'transparent', fgColor: '#ff5fff', icon: 'on  ' },
      { type: 'node', bgColor: 'transparent', fgColor: '#87ff00', icon: '⬢ ' }
    ],
    rightSegments: [
      { type: 'time', bgColor: 'transparent', fgColor: '#ffaf00', icon: '🕐 ' }
    ],
    separator: ' ',
    endSymbol: '❯',
    showIcons: true
  },
  {
    name: 'Default',
    description: 'Simple default prompt',
    leftSegments: [
      { type: 'path', bgColor: 'transparent', fgColor: '#ffffff', icon: '' }
    ],
    rightSegments: [],
    separator: '',
    endSymbol: '>',
    showIcons: false
  }
];

export interface BackgroundOption {
  name: string;
  type: 'solid' | 'gradient' | 'image' | 'animated';
  value: string;
  opacity?: number;
}

export const backgroundOptions: BackgroundOption[] = [
  { name: 'Solid Black', type: 'solid', value: '#000000' },
  { name: 'Solid Dark', type: 'solid', value: '#0a0a0a' },
  { name: 'Ocean Gradient', type: 'gradient', value: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
  { name: 'Sunset Gradient', type: 'gradient', value: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' },
  { name: 'Forest Gradient', type: 'gradient', value: 'linear-gradient(135deg, #134e5e 0%, #71b280 100%)' },
  { name: 'Aurora', type: 'gradient', value: 'linear-gradient(135deg, #43cea2 0%, #185a9d 100%)' },
  { name: 'Cyberpunk', type: 'gradient', value: 'linear-gradient(135deg, #f953c6 0%, #b91d73 100%)' },
  { name: 'Deep Space', type: 'gradient', value: 'linear-gradient(135deg, #000428 0%, #004e92 100%)' },
  { name: 'Matrix', type: 'animated', value: 'matrix' },
  { name: 'Stars', type: 'animated', value: 'stars' },
  { name: 'Particles', type: 'animated', value: 'particles' },
  { name: 'Custom Image', type: 'image', value: '' }
];

export interface TerminalEffects {
  blur: number;
  brightness: number;
  contrast: number;
  saturate: number;
  glowIntensity: number;
  scanlines: boolean;
  crtEffect: boolean;
  noiseEffect: boolean;
}

export const defaultEffects: TerminalEffects = {
  blur: 0,
  brightness: 100,
  contrast: 100,
  saturate: 100,
  glowIntensity: 0,
  scanlines: false,
  crtEffect: false,
  noiseEffect: false
};