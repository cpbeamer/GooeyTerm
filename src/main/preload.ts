import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  terminal: {
    create: (id: string) => ipcRenderer.invoke('terminal-create', id),
    write: (id: string, data: string) => ipcRenderer.invoke('terminal-write', id, data),
    resize: (id: string, cols: number, rows: number) => ipcRenderer.invoke('terminal-resize', id, cols, rows),
    destroy: (id: string) => ipcRenderer.invoke('terminal-destroy', id),
    refreshPrompt: (id: string) => ipcRenderer.invoke('terminal-refresh-prompt', id),
    onData: (id: string, callback: (data: string) => void) => {
      ipcRenderer.on(`terminal-data-${id}`, (_, data) => callback(data));
    },
    onExit: (id: string, callback: () => void) => {
      ipcRenderer.on(`terminal-exit-${id}`, callback);
    },
    onPromptUpdate: (id: string, callback: (prompt: string) => void) => {
      ipcRenderer.on(`terminal-prompt-update-${id}`, (_, prompt) => callback(prompt));
    },
    removeListeners: (id: string) => {
      ipcRenderer.removeAllListeners(`terminal-data-${id}`);
      ipcRenderer.removeAllListeners(`terminal-exit-${id}`);
      ipcRenderer.removeAllListeners(`terminal-prompt-update-${id}`);
    }
  },
  settings: {
    get: () => ipcRenderer.invoke('get-settings'),
    save: (settings: any) => ipcRenderer.invoke('save-settings', settings)
  },
  menu: {
    onCommand: (callback: (command: string) => void) => {
      const commands = [
        'new-tab', 'close-tab', 'clear-terminal', 'clear-scrollback',
        'find', 'zoom-in', 'zoom-out', 'zoom-reset', 'open-settings'
      ];
      commands.forEach(cmd => {
        ipcRenderer.on(cmd, () => callback(cmd));
      });
    }
  }
});