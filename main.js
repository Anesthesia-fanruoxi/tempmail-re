const { app, BrowserWindow, ipcMain, clipboard } = require('electron');
const path = require('path');
const fs = require('fs');

const configPath = path.join(__dirname, '.config.json');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 500,
    height: 720,
    resizable: false,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    hasShadow: false,
    icon: path.join(__dirname, 'icon.ico'),
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  mainWindow.loadFile('index.html');
  
  // 修复 Windows 透明窗口切换时的白边问题
  mainWindow.on('blur', () => {
    mainWindow.setBackgroundColor('#00000000');
  });
  mainWindow.on('focus', () => {
    mainWindow.setBackgroundColor('#00000000');
  });
}

// 禁用硬件加速，修复透明窗口问题
app.disableHardwareAcceleration();

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  app.quit();
});

// IPC 处理
ipcMain.handle('copy', (event, text) => {
  clipboard.writeText(text);
  return true;
});

ipcMain.handle('minimize', () => {
  mainWindow.minimize();
});

ipcMain.handle('close', () => {
  app.quit();
});

// 读取配置
ipcMain.handle('loadConfig', () => {
  try {
    if (fs.existsSync(configPath)) {
      return JSON.parse(fs.readFileSync(configPath, 'utf8'));
    }
  } catch (e) {}
  return { registerDomain: 'example.com' };
});

// 保存配置
ipcMain.handle('saveConfig', (event, config) => {
  try {
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
    return true;
  } catch (e) {
    return false;
  }
});
