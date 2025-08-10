import { app, BrowserWindow, ipcMain, Menu, shell } from 'electron';
import * as path from 'path';
import { spawn, exec, execSync } from 'child_process';
import Store from 'electron-store';
import * as os from 'os';
import * as fs from 'fs';

const store = new Store();
const isDev = !app.isPackaged;

interface Terminal {
  id: string;
  process: any;
  currentLine: string;
  currentDir: string;
}

const terminals = new Map<string, Terminal>();

// Helper function to get git branch
function getGitBranch(dir: string): string {
  try {
    const branch = execSync('git rev-parse --abbrev-ref HEAD', { 
      cwd: dir, 
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'ignore']
    }).trim();
    return branch;
  } catch {
    return '';
  }
}

// Helper function to format the prompt based on theme
function formatPrompt(dir: string, settings: any): string {
  const promptTheme = settings.promptTheme || 'Default';
  const showIcons = settings.showPromptIcons !== false;
  const gitBranch = getGitBranch(dir);
  const time = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
  const user = os.userInfo().username;
  const hostname = os.hostname();
  const shortDir = dir.replace(os.homedir(), '~').replace(/\\/g, '/');
  
  // ANSI color codes
  const colors = {
    reset: '\x1b[0m',
    bold: '\x1b[1m',
    blue: '\x1b[34m',
    green: '\x1b[32m',
    cyan: '\x1b[36m',
    yellow: '\x1b[33m',
    magenta: '\x1b[35m',
    red: '\x1b[31m',
    white: '\x1b[37m',
    bgBlue: '\x1b[44m',
    bgGreen: '\x1b[42m',
    bgYellow: '\x1b[43m',
    bgMagenta: '\x1b[45m',
    bgCyan: '\x1b[46m',
    bgRed: '\x1b[41m',
    bgBlack: '\x1b[40m'
  };
  
  let prompt = '';
  
  switch (promptTheme) {
    case 'Powerlevel10k Classic':
      prompt = `${colors.bgBlack}${colors.white} ${showIcons ? '👤 ' : ''}${user} ${colors.reset}`;
      prompt += `${colors.bgBlue}${colors.white} ${showIcons ? '📁 ' : ''}${shortDir} ${colors.reset}`;
      if (gitBranch) {
        prompt += `${colors.bgGreen}${colors.white} ${showIcons ? '🔀 ' : 'git:'}${gitBranch} ${colors.reset}`;
      }
      prompt += `${colors.cyan}❯${colors.reset} `;
      break;
      
    case 'Powerlevel10k Rainbow':
      prompt = `${colors.bgMagenta}${colors.white} ${showIcons ? '⚡ ' : ''}${user} ${colors.reset}`;
      prompt += `${colors.bgCyan}${colors.white} ${showIcons ? '📂 ' : ''}${shortDir} ${colors.reset}`;
      if (gitBranch) {
        prompt += `${colors.bgGreen}${colors.white} ${showIcons ? '🌿 ' : ''}${gitBranch} ${colors.reset}`;
      }
      prompt += `${colors.magenta}❯❯${colors.reset} `;
      break;
      
    case 'Powerlevel10k Minimal':
      prompt = `${colors.cyan}${shortDir}${colors.reset}`;
      if (gitBranch) {
        prompt += ` ${colors.green}${gitBranch}${colors.reset}`;
      }
      prompt += ` ${colors.blue}❯${colors.reset} `;
      break;
      
    case 'Powerlevel10k Lean':
      prompt = `${colors.blue}${shortDir}${colors.reset}`;
      if (gitBranch) {
        prompt += ` ${colors.green}git:${gitBranch}${colors.reset}`;
      }
      prompt += `\r\n${colors.cyan}❯${colors.reset} `;
      break;
      
    case 'Pure':
      prompt = `${colors.blue}${shortDir}${colors.reset}\r\n${colors.magenta}❯${colors.reset} `;
      break;
      
    case 'Starship':
      prompt = `${colors.cyan}${colors.bold}${showIcons ? '📁 ' : 'in '}${shortDir}${colors.reset}`;
      if (gitBranch) {
        prompt += ` ${colors.magenta}${showIcons ? 'on  ' : 'on '}${gitBranch}${colors.reset}`;
      }
      prompt += ` ${colors.green}❯${colors.reset} `;
      break;
      
    case 'Oh My Posh':
      prompt = `${colors.bgMagenta}${colors.white} ${user} ${colors.reset}`;
      prompt += `${colors.bgRed}${colors.white} ${shortDir} ${colors.reset}`;
      if (gitBranch) {
        prompt += `${colors.bgYellow}${colors.white} ${gitBranch} ${colors.reset}`;
      }
      prompt += ` ${colors.cyan}❯${colors.reset} `;
      break;
      
    case 'Agnoster':
      prompt = `${colors.bgBlack}${colors.white} ${user} ${colors.reset}`;
      prompt += `${colors.bgBlue}${colors.white} ${shortDir} ${colors.reset}`;
      if (gitBranch) {
        prompt += `${colors.bgGreen}${colors.white} ± ${gitBranch} ${colors.reset}`;
      }
      prompt += ` ❯ `;
      break;
      
    case 'Spaceship':
      prompt = `${colors.blue}${colors.bold}${showIcons ? 'in ' : ''}${shortDir}${colors.reset}`;
      if (gitBranch) {
        prompt += ` ${colors.magenta}${showIcons ? 'on 🚀 ' : 'on '}${gitBranch}${colors.reset}`;
      }
      prompt += ` ${colors.cyan}${showIcons ? '🕐 ' : ''}${time}${colors.reset}`;
      prompt += `\r\n${colors.green}❯${colors.reset} `;
      break;
      
    default:
      prompt = `${shortDir}> `;
      break;
  }
  
  return prompt;
}

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 400,
    minHeight: 300,
    frame: process.platform === 'darwin',
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    trafficLightPosition: { x: 15, y: 15 },
    backgroundColor: '#0a0a0a',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    terminals.forEach(term => {
      if (term.process && !term.process.killed) {
        term.process.kill();
      }
    });
    terminals.clear();
  });

  createMenu();
}

function createMenu() {
  const template: any[] = [
    {
      label: 'Spectral',
      submenu: [
        { label: 'About Spectral Terminal', role: 'about' },
        { type: 'separator' },
        { label: 'Preferences', accelerator: 'CmdOrCtrl+,', click: () => sendToRenderer('open-settings') },
        { type: 'separator' },
        { label: 'Quit', accelerator: 'CmdOrCtrl+Q', role: 'quit' }
      ]
    },
    {
      label: 'Shell',
      submenu: [
        { label: 'New Tab', accelerator: 'CmdOrCtrl+T', click: () => sendToRenderer('new-tab') },
        { label: 'Close Tab', accelerator: 'CmdOrCtrl+W', click: () => sendToRenderer('close-tab') },
        { type: 'separator' },
        { label: 'Clear', accelerator: 'CmdOrCtrl+K', click: () => sendToRenderer('clear-terminal') },
        { label: 'Clear Scrollback', accelerator: 'CmdOrCtrl+Shift+K', click: () => sendToRenderer('clear-scrollback') }
      ]
    },
    {
      label: 'Edit',
      submenu: [
        { label: 'Copy', accelerator: 'CmdOrCtrl+C', role: 'copy' },
        { label: 'Paste', accelerator: 'CmdOrCtrl+V', role: 'paste' },
        { label: 'Select All', accelerator: 'CmdOrCtrl+A', role: 'selectAll' },
        { type: 'separator' },
        { label: 'Find', accelerator: 'CmdOrCtrl+F', click: () => sendToRenderer('find') }
      ]
    },
    {
      label: 'View',
      submenu: [
        { label: 'Zoom In', accelerator: 'CmdOrCtrl+Plus', click: () => sendToRenderer('zoom-in') },
        { label: 'Zoom Out', accelerator: 'CmdOrCtrl+-', click: () => sendToRenderer('zoom-out') },
        { label: 'Reset Zoom', accelerator: 'CmdOrCtrl+0', click: () => sendToRenderer('zoom-reset') },
        { type: 'separator' },
        { label: 'Toggle Full Screen', role: 'togglefullscreen' }
      ]
    },
    {
      label: 'Window',
      submenu: [
        { label: 'Minimize', role: 'minimize' },
        { label: 'Close', role: 'close' }
      ]
    }
  ];

  if (process.platform === 'darwin') {
    template[0].submenu[0] = { label: `About ${app.getName()}`, role: 'about' };
  }

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

function sendToRenderer(channel: string, data?: any) {
  const windows = BrowserWindow.getAllWindows();
  if (windows.length > 0) {
    windows[0].webContents.send(channel, data);
  }
}

ipcMain.handle('terminal-create', (event, id: string) => {
  const cwd = process.env.HOME || process.env.USERPROFILE || process.cwd();
  const settings = store.get('settings', {}) as any;
  
  // For Windows, we'll simulate a terminal since we can't use node-pty
  if (process.platform === 'win32') {
    const terminal: Terminal = {
      id,
      process: null,
      currentLine: '',
      currentDir: cwd
    };
    
    terminals.set(id, terminal);
    
    // Send initial prompt with theme
    const prompt = formatPrompt(cwd, settings);
    const initialText = `Microsoft Windows [Version ${os.release()}]\r\n(c) Microsoft Corporation. All rights reserved.\r\n\r\n${prompt}`;
    event.sender.send(`terminal-data-${id}`, initialText);
    
    return { success: true };
  }
  
  // For Unix-like systems, use bash
  const shell = process.env.SHELL || '/bin/bash';
  const ptyProcess = spawn(shell, [], {
    cwd,
    env: { ...process.env, TERM: 'xterm-256color' } as any,
    shell: false
  });

  terminals.set(id, { id, process: ptyProcess, currentLine: '', currentDir: cwd });

  ptyProcess.stdout?.setEncoding('utf8');
  ptyProcess.stdout?.on('data', (data) => {
    event.sender.send(`terminal-data-${id}`, data);
  });

  ptyProcess.stderr?.setEncoding('utf8');
  ptyProcess.stderr?.on('data', (data) => {
    event.sender.send(`terminal-data-${id}`, data);
  });

  ptyProcess.on('close', () => {
    terminals.delete(id);
    event.sender.send(`terminal-exit-${id}`);
  });

  return { success: true };
});

ipcMain.handle('terminal-write', (event, id: string, data: string) => {
  const terminal = terminals.get(id);
  if (!terminal) {
    return { success: false, error: 'Terminal not found' };
  }

  // For Windows simulation
  if (process.platform === 'win32' && !terminal.process) {
    // Handle special characters
    if (data === '\r' || data === '\n') {
      // Execute command
      const command = terminal.currentLine.trim();
      event.sender.send(`terminal-data-${id}`, '\r\n');
      
      if (command) {
        const settings = store.get('settings', {}) as any;
        // Check if it's a cd command
        const cdMatch = command.match(/^cd\s+(.+)$/i);
        if (cdMatch) {
          const targetPath = cdMatch[1].replace(/"/g, '').trim();
          let newDir: string;
          
          // Handle different cd patterns
          if (targetPath === '..') {
            newDir = path.dirname(terminal.currentDir);
          } else if (targetPath === '~' || targetPath === '%USERPROFILE%') {
            newDir = process.env.USERPROFILE || terminal.currentDir;
          } else if (path.isAbsolute(targetPath)) {
            newDir = targetPath;
          } else {
            newDir = path.join(terminal.currentDir, targetPath);
          }
          
          // Check if directory exists
          try {
            if (fs.existsSync(newDir) && fs.statSync(newDir).isDirectory()) {
              terminal.currentDir = path.resolve(newDir);
              // Show the new prompt with theme
              const prompt = formatPrompt(terminal.currentDir, settings);
              event.sender.send(`terminal-data-${id}`, prompt);
            } else {
              const prompt = formatPrompt(terminal.currentDir, settings);
              event.sender.send(`terminal-data-${id}`, `The system cannot find the path specified.\r\n\r\n${prompt}`);
            }
          } catch (err) {
            const prompt = formatPrompt(terminal.currentDir, settings);
            event.sender.send(`terminal-data-${id}`, `The system cannot find the path specified.\r\n\r\n${prompt}`);
          }
        } else {
          // Execute other commands
          const child = spawn('cmd.exe', ['/c', command], {
            cwd: terminal.currentDir,
            env: process.env as any,
            shell: false
          });
          
          child.stdout?.setEncoding('utf8');
          child.stdout?.on('data', (chunk) => {
            event.sender.send(`terminal-data-${id}`, chunk);
          });
          
          child.stderr?.setEncoding('utf8');
          child.stderr?.on('data', (chunk) => {
            event.sender.send(`terminal-data-${id}`, chunk);
          });
          
          child.on('close', () => {
            const prompt = formatPrompt(terminal.currentDir, settings);
            event.sender.send(`terminal-data-${id}`, `\r\n${prompt}`);
          });
        }
      } else {
        const settings = store.get('settings', {}) as any;
        const prompt = formatPrompt(terminal.currentDir, settings);
        event.sender.send(`terminal-data-${id}`, prompt);
      }
      
      terminal.currentLine = '';
    } else if (data === '\x7f' || data === '\b' || data === '\x08') {
      // Handle backspace - don't echo the backspace character itself
      if (terminal.currentLine.length > 0) {
        terminal.currentLine = terminal.currentLine.slice(0, -1);
        // Send the proper escape sequence to move cursor back, write space, move back again
        event.sender.send(`terminal-data-${id}`, '\x08 \x08');
      }
      return { success: true };
    } else if (data === '\x03') {
      // Handle Ctrl+C
      terminal.currentLine = '';
      const settings = store.get('settings', {}) as any;
      const prompt = formatPrompt(terminal.currentDir, settings);
      event.sender.send(`terminal-data-${id}`, '^C\r\n');
      event.sender.send(`terminal-data-${id}`, prompt);
    } else {
      // Regular character - echo it back
      event.sender.send(`terminal-data-${id}`, data);
      terminal.currentLine += data;
    }
    
    return { success: true };
  }
  
  // For Unix-like systems
  if (terminal.process && terminal.process.stdin) {
    terminal.process.stdin.write(data);
    return { success: true };
  }
  
  return { success: false, error: 'Terminal not available' };
});

ipcMain.handle('terminal-resize', (event, id: string, cols: number, rows: number) => {
  // Resize is not supported without node-pty, but we'll keep the interface
  return { success: true };
});

ipcMain.handle('terminal-destroy', (event, id: string) => {
  const terminal = terminals.get(id);
  if (terminal) {
    if (terminal.process && !terminal.process.killed) {
      terminal.process.kill();
    }
    terminals.delete(id);
    return { success: true };
  }
  return { success: false, error: 'Terminal not found' };
});

ipcMain.handle('terminal-refresh-prompt', (event, id: string) => {
  const terminal = terminals.get(id);
  if (terminal && terminal.currentDir) {
    const settings = store.get('settings', {}) as any;
    const prompt = formatPrompt(terminal.currentDir, settings);
    event.sender.send(`terminal-data-${id}`, `\r${prompt}`);
    return { success: true };
  }
  return { success: false, error: 'Terminal not found' };
});

ipcMain.handle('get-settings', () => {
  return store.get('settings', {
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
    promptPosition: 'single-line'
  });
});

ipcMain.handle('save-settings', (event, settings) => {
  const oldSettings = store.get('settings', {}) as any;
  store.set('settings', settings);
  
  // If prompt theme changed, update all existing terminals
  if (oldSettings.promptTheme !== settings.promptTheme || 
      oldSettings.showPromptIcons !== settings.showPromptIcons) {
    terminals.forEach((terminal, id) => {
      if (terminal.currentDir) {
        const prompt = formatPrompt(terminal.currentDir, settings);
        event.sender.send(`terminal-prompt-update-${id}`, prompt);
      }
    });
  }
  
  return { success: true };
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});