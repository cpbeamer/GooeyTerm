import React, { useEffect, useRef, useState } from 'react';
import { Terminal as XTerm } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import { SearchAddon } from '@xterm/addon-search';
import { WebLinksAddon } from '@xterm/addon-web-links';
import { useSettingsStore } from '../store/settingsStore';
import { colorSchemes } from '../config/colorSchemes';
import '@xterm/xterm/css/xterm.css';

interface TerminalProps {
  tabId: string;
}

const Terminal: React.FC<TerminalProps> = ({ tabId }) => {
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<XTerm | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);
  const [isReady, setIsReady] = useState(false);
  const settings = useSettingsStore();

  useEffect(() => {
    if (!terminalRef.current) return;

    // Get the selected color scheme
    const selectedScheme = colorSchemes.find(s => s.name === settings.colorScheme) || colorSchemes[0];

    // Create terminal with initial size
    const term = new XTerm({
      fontSize: settings.fontSize,
      fontFamily: settings.fontFamily,
      theme: selectedScheme.colors,
      cursorStyle: settings.cursorStyle,
      cursorBlink: settings.cursorBlink,
      scrollback: settings.scrollback,
      allowTransparency: true,
      convertEol: true,
      cols: 80,
      rows: 24
    });

    // Create addons
    const fitAddon = new FitAddon();
    const searchAddon = new SearchAddon();
    const webLinksAddon = new WebLinksAddon();

    // Load addons
    term.loadAddon(fitAddon);
    term.loadAddon(searchAddon);
    term.loadAddon(webLinksAddon);

    // Open terminal in DOM
    term.open(terminalRef.current);

    // Store refs
    xtermRef.current = term;
    fitAddonRef.current = fitAddon;

    // Setup IPC communication
    window.electronAPI.terminal.create(tabId);

    // Handle data from backend
    window.electronAPI.terminal.onData(tabId, (data: string) => {
      if (term) {
        term.write(data);
      }
    });

    // Handle terminal exit
    window.electronAPI.terminal.onExit(tabId, () => {
      if (term) {
        term.write('\r\n[Process exited]\r\n');
      }
    });

    // Handle prompt updates when theme changes
    window.electronAPI.terminal.onPromptUpdate(tabId, (prompt: string) => {
      if (term) {
        // Clear current line and write new prompt
        term.write('\r\x1b[K' + prompt);
      }
    });

    // Send data to backend
    term.onData((data) => {
      // Don't send the DEL character (0x7F) directly - it will be handled by backend
      if (data.charCodeAt(0) !== 0x7F) {
        window.electronAPI.terminal.write(tabId, data);
      } else {
        // Send backspace character instead
        window.electronAPI.terminal.write(tabId, '\x08');
      }
    });

    // Handle resize
    term.onResize(({ cols, rows }) => {
      if (cols && rows) {
        window.electronAPI.terminal.resize(tabId, cols, rows);
      }
    });

    // Fit terminal after DOM is ready
    const fitTerminal = () => {
      try {
        if (fitAddon && terminalRef.current && terminalRef.current.offsetWidth > 0) {
          fitAddon.fit();
          setIsReady(true);
        }
      } catch (e) {
        console.warn('Fit error:', e);
      }
    };

    // Initial fit with delay
    const fitTimer = setTimeout(fitTerminal, 100);

    // Handle window resize
    const handleResize = () => {
      fitTerminal();
    };

    window.addEventListener('resize', handleResize);

    // Handle menu commands
    const handleCommand = (command: string) => {
      switch (command) {
        case 'clear-terminal':
          term.clear();
          break;
        case 'clear-scrollback':
          term.clear();
          term.scrollToBottom();
          break;
        case 'find':
          const searchTerm = prompt('Search for:');
          if (searchTerm) {
            searchAddon.findNext(searchTerm);
          }
          break;
        case 'zoom-in':
          term.options.fontSize = (term.options.fontSize || 14) + 2;
          fitTerminal();
          break;
        case 'zoom-out':
          term.options.fontSize = Math.max((term.options.fontSize || 14) - 2, 8);
          fitTerminal();
          break;
        case 'zoom-reset':
          term.options.fontSize = settings.fontSize;
          fitTerminal();
          break;
      }
    };

    window.electronAPI.menu.onCommand(handleCommand);

    // Cleanup
    return () => {
      clearTimeout(fitTimer);
      window.removeEventListener('resize', handleResize);
      window.electronAPI.terminal.removeListeners(tabId);
      window.electronAPI.terminal.destroy(tabId);
      term.dispose();
    };
  }, [tabId]);

  // Update terminal options when settings change
  useEffect(() => {
    if (xtermRef.current && isReady) {
      // Update color scheme
      const selectedScheme = colorSchemes.find(s => s.name === settings.colorScheme) || colorSchemes[0];
      console.log('Applying color scheme:', selectedScheme.name);
      
      // Apply theme - need to set it properly
      if (xtermRef.current.options) {
        xtermRef.current.options.theme = selectedScheme.colors;
      }
      
      // Update other options
      xtermRef.current.options.fontSize = settings.fontSize;
      xtermRef.current.options.fontFamily = settings.fontFamily;
      xtermRef.current.options.cursorStyle = settings.cursorStyle;
      xtermRef.current.options.cursorBlink = settings.cursorBlink;
      
      // Force a refresh by writing an empty string
      xtermRef.current.write('');
      
      // Refit after options change
      if (fitAddonRef.current) {
        setTimeout(() => {
          try {
            fitAddonRef.current?.fit();
          } catch (e) {
            console.warn('Fit error on settings change:', e);
          }
        }, 50);
      }
    }
  }, [settings.colorScheme, settings.fontSize, settings.fontFamily, settings.cursorStyle, settings.cursorBlink, isReady]);

  // Refresh prompt when prompt theme changes
  useEffect(() => {
    if (isReady) {
      // Trigger a prompt refresh to show the new theme
      window.electronAPI.terminal.refreshPrompt(tabId).catch((err) => {
        console.warn('Could not refresh prompt - restart app to enable live updates:', err);
      });
    }
  }, [settings.promptTheme, settings.showPromptIcons, isReady, tabId]);

  return (
    <div className="terminal-container h-full p-4">
      <div 
        ref={terminalRef} 
        className="h-full rounded-lg overflow-hidden shadow-2xl"
        style={{
          backgroundColor: 'rgba(10, 10, 10, 0.95)',
          backdropFilter: 'blur(20px)',
          minHeight: '400px'
        }}
      />
    </div>
  );
};

export default Terminal;