export interface ElectronAPI {
  terminal: {
    create: (id: string) => Promise<{ success: boolean }>;
    write: (id: string, data: string) => Promise<{ success: boolean }>;
    resize: (id: string, cols: number, rows: number) => Promise<{ success: boolean }>;
    destroy: (id: string) => Promise<{ success: boolean }>;
    refreshPrompt: (id: string) => Promise<{ success: boolean }>;
    onData: (id: string, callback: (data: string) => void) => void;
    onExit: (id: string, callback: () => void) => void;
    onPromptUpdate: (id: string, callback: (prompt: string) => void) => void;
    removeListeners: (id: string) => void;
  };
  settings: {
    get: () => Promise<any>;
    save: (settings: any) => Promise<{ success: boolean }>;
  };
  menu: {
    onCommand: (callback: (command: string) => void) => void;
  };
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}