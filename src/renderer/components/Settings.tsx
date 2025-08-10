import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  X, Monitor, Type, Palette, Sliders, Bell, Eye, Sparkles, 
  Moon, Sun, Terminal, Image, Layers, Zap, Code, Wand2, 
  ChevronRight, ChevronDown 
} from 'lucide-react';
import { useSettingsStore } from '../store/settingsStore';
import { colorSchemes } from '../config/colorSchemes';
import { promptThemes, backgroundOptions } from '../config/promptThemes';

interface SettingsProps {
  onClose: () => void;
}

const Settings: React.FC<SettingsProps> = ({ onClose }) => {
  const settings = useSettingsStore();
  const [activeTab, setActiveTab] = useState('appearance');
  const [expandedSection, setExpandedSection] = useState<string | null>('themes');

  const fontFamilies = [
    'Cascadia Code, Menlo, monospace',
    'Fira Code, monospace',
    'JetBrains Mono, monospace',
    'SF Mono, Monaco, monospace',
    'Consolas, monospace',
    'MesloLGS NF, monospace', // Nerd Font for Powerlevel10k
    'Hack Nerd Font, monospace',
    'Source Code Pro, monospace'
  ];

  const tabs = [
    { id: 'appearance', label: 'Appearance', icon: <Palette size={18} /> },
    { id: 'terminal', label: 'Terminal', icon: <Monitor size={18} /> },
    { id: 'prompt', label: 'Prompt', icon: <Terminal size={18} /> },
    { id: 'effects', label: 'Effects', icon: <Wand2 size={18} /> },
    { id: 'advanced', label: 'Advanced', icon: <Code size={18} /> }
  ];

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const renderPromptPreview = (theme: typeof promptThemes[0]) => {
    return (
      <div className="bg-black/50 rounded p-2 font-mono text-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            {theme.leftSegments.map((seg, i) => (
              <span 
                key={i} 
                className="px-1"
                style={{ 
                  backgroundColor: seg.bgColor !== 'transparent' ? seg.bgColor : undefined,
                  color: seg.fgColor 
                }}
              >
                {seg.icon && theme.showIcons && seg.icon}
                {seg.type === 'path' && '~/projects'}
                {seg.type === 'git' && 'main'}
                {seg.type === 'user' && 'user'}
                {seg.type === 'hostname' && 'spectral'}
                {seg.type === 'time' && '17:42'}
              </span>
            ))}
            <span className="text-blue-400 ml-1">{theme.endSymbol}</span>
          </div>
          {theme.rightSegments.length > 0 && (
            <div className="flex items-center">
              {theme.rightSegments.map((seg, i) => (
                <span 
                  key={i}
                  className="px-1"
                  style={{ 
                    backgroundColor: seg.bgColor !== 'transparent' ? seg.bgColor : undefined,
                    color: seg.fgColor 
                  }}
                >
                  {seg.icon && theme.showIcons && seg.icon}
                  {seg.type === 'time' && '17:42'}
                  {seg.type === 'status' && '✓'}
                  {seg.type === 'node' && 'v18.0.0'}
                  {seg.type === 'python' && '3.11'}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-8 z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-gray-900 rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Sliders size={24} />
            Settings
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex h-[calc(90vh-88px)]">
          {/* Sidebar */}
          <div className="w-56 border-r border-white/10 p-4">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg mb-2 transition-all ${
                  activeTab === tab.id
                    ? 'bg-blue-500 text-white'
                    : 'text-gray-400 hover:bg-white/10 hover:text-white'
                }`}
              >
                {tab.icon}
                <span className="text-sm">{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="flex-1 p-6 overflow-y-auto">
            {activeTab === 'appearance' && (
              <div className="space-y-4">
                {/* Themes Section */}
                <div className="bg-white/5 rounded-lg p-4">
                  <button
                    onClick={() => toggleSection('themes')}
                    className="w-full flex items-center justify-between text-white mb-4"
                  >
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                      <Sparkles size={18} />
                      Color Themes
                    </h3>
                    {expandedSection === 'themes' ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                  </button>
                  
                  {expandedSection === 'themes' && (
                    <div className="grid grid-cols-2 gap-3">
                      {colorSchemes.map(scheme => (
                        <button
                          key={scheme.name}
                          onClick={() => settings.updateSetting('colorScheme', scheme.name)}
                          className={`group relative p-3 rounded-lg border-2 transition-all ${
                            settings.colorScheme === scheme.name
                              ? 'border-blue-500 bg-white/10'
                              : 'border-white/10 hover:border-white/20 hover:bg-white/5'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex -space-x-1">
                              {[scheme.colors.background, scheme.colors.blue, scheme.colors.green, scheme.colors.red].map((color, i) => (
                                <div 
                                  key={i}
                                  className="w-4 h-4 rounded-full border border-white/20"
                                  style={{ backgroundColor: color }}
                                />
                              ))}
                            </div>
                            <span className="text-sm text-white">{scheme.name}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Background Section */}
                <div className="bg-white/5 rounded-lg p-4">
                  <button
                    onClick={() => toggleSection('background')}
                    className="w-full flex items-center justify-between text-white mb-4"
                  >
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                      <Image size={18} />
                      Background
                    </h3>
                    {expandedSection === 'background' ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                  </button>
                  
                  {expandedSection === 'background' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-3 gap-2">
                        {backgroundOptions.map(bg => (
                          <button
                            key={bg.name}
                            onClick={() => {
                              settings.updateSetting('backgroundType', bg.type);
                              settings.updateSetting('backgroundValue', bg.value);
                            }}
                            className={`p-2 rounded-lg border transition-all ${
                              settings.backgroundValue === bg.value
                                ? 'border-blue-500 bg-white/10'
                                : 'border-white/10 hover:border-white/20'
                            }`}
                          >
                            <div 
                              className="w-full h-12 rounded mb-1"
                              style={{ 
                                background: bg.type === 'gradient' ? bg.value : bg.value,
                                backgroundColor: bg.type === 'solid' ? bg.value : undefined
                              }}
                            />
                            <span className="text-xs text-white">{bg.name}</span>
                          </button>
                        ))}
                      </div>
                      
                      <div>
                        <label className="block text-sm text-gray-400 mb-2">Background Opacity</label>
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.05"
                          value={settings.backgroundOpacity}
                          onChange={(e) => settings.updateSetting('backgroundOpacity', parseFloat(e.target.value))}
                          className="w-full"
                        />
                        <span className="text-xs text-gray-500">{Math.round(settings.backgroundOpacity * 100)}%</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Window Options */}
                <div className="bg-white/5 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Layers size={18} />
                    Window
                  </h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm text-gray-400 mb-2">Window Opacity</label>
                      <input
                        type="range"
                        min="0.5"
                        max="1"
                        step="0.05"
                        value={settings.opacity}
                        onChange={(e) => settings.updateSetting('opacity', parseFloat(e.target.value))}
                        className="w-full"
                      />
                      <span className="text-xs text-gray-500">{Math.round(settings.opacity * 100)}%</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <label className="text-sm text-gray-400">Acrylic Effect</label>
                      <button
                        onClick={() => settings.updateSetting('acrylic', !settings.acrylic)}
                        className={`w-12 h-6 rounded-full transition-colors ${
                          settings.acrylic ? 'bg-blue-500' : 'bg-white/20'
                        }`}
                      >
                        <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                          settings.acrylic ? 'translate-x-6' : 'translate-x-0.5'
                        }`} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'prompt' && (
              <div className="space-y-6">
                {/* Prompt Theme Selection */}
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Zap size={18} />
                    Prompt Style (Powerlevel10k Compatible)
                  </h3>
                  
                  <div className="space-y-3">
                    {promptThemes.map(theme => (
                      <button
                        key={theme.name}
                        onClick={() => settings.updateSetting('promptTheme', theme.name)}
                        className={`w-full p-4 rounded-lg border-2 transition-all ${
                          settings.promptTheme === theme.name
                            ? 'border-blue-500 bg-white/10'
                            : 'border-white/10 hover:border-white/20 hover:bg-white/5'
                        }`}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div className="text-left">
                            <h4 className="text-white font-medium">{theme.name}</h4>
                            <p className="text-xs text-gray-400">{theme.description}</p>
                          </div>
                          {settings.promptTheme === theme.name && (
                            <span className="text-blue-400 text-sm">Active</span>
                          )}
                        </div>
                        {renderPromptPreview(theme)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Prompt Options */}
                <div className="bg-white/5 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-white mb-4">Prompt Options</h3>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="text-sm text-gray-400">Show Icons</label>
                      <button
                        onClick={() => settings.updateSetting('showPromptIcons', !settings.showPromptIcons)}
                        className={`w-12 h-6 rounded-full transition-colors ${
                          settings.showPromptIcons ? 'bg-blue-500' : 'bg-white/20'
                        }`}
                      >
                        <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                          settings.showPromptIcons ? 'translate-x-6' : 'translate-x-0.5'
                        }`} />
                      </button>
                    </div>

                    <div>
                      <label className="block text-sm text-gray-400 mb-2">Prompt Position</label>
                      <div className="flex gap-2">
                        {['single-line', 'two-line'].map((pos) => (
                          <button
                            key={pos}
                            onClick={() => settings.updateSetting('promptPosition', pos as any)}
                            className={`flex-1 p-2 rounded-lg capitalize transition-all ${
                              settings.promptPosition === pos
                                ? 'bg-blue-500 text-white'
                                : 'bg-white/10 text-gray-400 hover:bg-white/20 hover:text-white'
                            }`}
                          >
                            {pos.replace('-', ' ')}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                  <p className="text-sm text-blue-300">
                    💡 <strong>Tip:</strong> For best Powerlevel10k experience, install a Nerd Font like "MesloLGS NF" or "Hack Nerd Font" and select it in the Terminal settings.
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'terminal' && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Font Family</label>
                  <select
                    value={settings.fontFamily}
                    onChange={(e) => settings.updateSetting('fontFamily', e.target.value)}
                    className="w-full p-2 rounded-lg bg-white/10 text-white border border-white/10 focus:border-blue-500 outline-none"
                  >
                    {fontFamilies.map((font) => (
                      <option key={font} value={font}>{font.split(',')[0]}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">Font Size</label>
                  <input
                    type="range"
                    min="10"
                    max="24"
                    value={settings.fontSize}
                    onChange={(e) => settings.updateSetting('fontSize', parseInt(e.target.value))}
                    className="w-full"
                  />
                  <span className="text-xs text-gray-500">{settings.fontSize}px</span>
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">Cursor Style</label>
                  <div className="flex gap-2">
                    {['block', 'underline', 'bar'].map((style) => (
                      <button
                        key={style}
                        onClick={() => settings.updateSetting('cursorStyle', style as any)}
                        className={`flex-1 p-2 rounded-lg capitalize transition-all ${
                          settings.cursorStyle === style
                            ? 'bg-blue-500 text-white'
                            : 'bg-white/10 text-gray-400 hover:bg-white/20 hover:text-white'
                        }`}
                      >
                        {style}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <label className="text-sm text-gray-400">Cursor Blink</label>
                  <button
                    onClick={() => settings.updateSetting('cursorBlink', !settings.cursorBlink)}
                    className={`w-12 h-6 rounded-full transition-colors ${
                      settings.cursorBlink ? 'bg-blue-500' : 'bg-white/20'
                    }`}
                  >
                    <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                      settings.cursorBlink ? 'translate-x-6' : 'translate-x-0.5'
                    }`} />
                  </button>
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">Scrollback Lines</label>
                  <input
                    type="number"
                    min="100"
                    max="50000"
                    value={settings.scrollback}
                    onChange={(e) => settings.updateSetting('scrollback', parseInt(e.target.value))}
                    className="w-full p-2 rounded-lg bg-white/10 text-white border border-white/10 focus:border-blue-500 outline-none"
                  />
                </div>
              </div>
            )}

            {activeTab === 'effects' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Wand2 size={18} />
                  Visual Effects
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Glow Intensity</label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={settings.glowIntensity}
                      onChange={(e) => settings.updateSetting('glowIntensity', parseInt(e.target.value))}
                      className="w-full"
                    />
                    <span className="text-xs text-gray-500">{settings.glowIntensity}%</span>
                  </div>

                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Blur</label>
                    <input
                      type="range"
                      min="0"
                      max="20"
                      value={settings.blur}
                      onChange={(e) => settings.updateSetting('blur', parseInt(e.target.value))}
                      className="w-full"
                    />
                    <span className="text-xs text-gray-500">{settings.blur}px</span>
                  </div>

                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Brightness</label>
                    <input
                      type="range"
                      min="50"
                      max="150"
                      value={settings.brightness}
                      onChange={(e) => settings.updateSetting('brightness', parseInt(e.target.value))}
                      className="w-full"
                    />
                    <span className="text-xs text-gray-500">{settings.brightness}%</span>
                  </div>

                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Contrast</label>
                    <input
                      type="range"
                      min="50"
                      max="150"
                      value={settings.contrast}
                      onChange={(e) => settings.updateSetting('contrast', parseInt(e.target.value))}
                      className="w-full"
                    />
                    <span className="text-xs text-gray-500">{settings.contrast}%</span>
                  </div>

                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Saturation</label>
                    <input
                      type="range"
                      min="0"
                      max="200"
                      value={settings.saturate}
                      onChange={(e) => settings.updateSetting('saturate', parseInt(e.target.value))}
                      className="w-full"
                    />
                    <span className="text-xs text-gray-500">{settings.saturate}%</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <label className="text-sm text-gray-400">Scanlines</label>
                    <button
                      onClick={() => settings.updateSetting('scanlines', !settings.scanlines)}
                      className={`w-12 h-6 rounded-full transition-colors ${
                        settings.scanlines ? 'bg-blue-500' : 'bg-white/20'
                      }`}
                    >
                      <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                        settings.scanlines ? 'translate-x-6' : 'translate-x-0.5'
                      }`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <label className="text-sm text-gray-400">CRT Effect</label>
                    <button
                      onClick={() => settings.updateSetting('crtEffect', !settings.crtEffect)}
                      className={`w-12 h-6 rounded-full transition-colors ${
                        settings.crtEffect ? 'bg-blue-500' : 'bg-white/20'
                      }`}
                    >
                      <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                        settings.crtEffect ? 'translate-x-6' : 'translate-x-0.5'
                      }`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <label className="text-sm text-gray-400">Noise Effect</label>
                    <button
                      onClick={() => settings.updateSetting('noiseEffect', !settings.noiseEffect)}
                      className={`w-12 h-6 rounded-full transition-colors ${
                        settings.noiseEffect ? 'bg-blue-500' : 'bg-white/20'
                      }`}
                    >
                      <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                        settings.noiseEffect ? 'translate-x-6' : 'translate-x-0.5'
                      }`} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'advanced' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Code size={18} />
                  Advanced Customization
                </h3>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">Custom CSS</label>
                  <textarea
                    value={settings.customCSS}
                    onChange={(e) => settings.updateSetting('customCSS', e.target.value)}
                    placeholder="/* Add your custom CSS here */
.terminal-container {
  /* Your styles */
}"
                    className="w-full h-64 p-3 rounded-lg bg-black/50 text-white border border-white/10 focus:border-blue-500 outline-none font-mono text-sm"
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    Add custom CSS to further customize the terminal appearance
                  </p>
                </div>

                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
                  <p className="text-sm text-yellow-300">
                    ⚠️ <strong>Warning:</strong> Custom CSS can affect terminal performance and stability. Use with caution.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Settings;