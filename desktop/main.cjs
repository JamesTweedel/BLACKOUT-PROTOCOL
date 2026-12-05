const { app, BrowserWindow, dialog } = require('electron');
const path = require('node:path');
const http = require('node:http');
const os = require('node:os');
const fs = require('node:fs');
const express = require('express');
const { Server: SocketServer } = require('socket.io');

let serverInstance = null;
let mainWindow = null;

function getLanIp() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return '127.0.0.1';
}

function resolveAppPaths() {
  const baseDir = app.isPackaged ? app.getAppPath() : path.resolve(__dirname, '..');
  const distDir = path.join(baseDir, 'artifacts', 'blackout-protocol', 'dist');
  const opsPath = path.join(baseDir, 'artifacts', 'api-server', 'dist', 'lib', 'operations.cjs');
  return { baseDir, distDir, opsPath };
}

async function startLocalServer() {
  const { distDir, opsPath } = resolveAppPaths();
  const expressApp = express();
  expressApp.use(express.json());

  let opsModule = null;
  try {
    if (fs.existsSync(opsPath)) {
      opsModule = require(opsPath);
    } else {
      console.error('operations.cjs not found at:', opsPath);
    }
  } catch (err) {
    console.error('Failed to load operations.cjs:', err);
  }

  expressApp.get('/api/healthz', (_req, res) => {
    const lanIp = getLanIp();
    const address = serverInstance?.address();
    const port = typeof address === 'object' && address ? address.port : 4173;
    res.json({
      status: opsModule ? 'online' : 'degraded',
      lanIp,
      lanUrl: `http://${lanIp}:${port}`,
    });
  });

  expressApp.get('/api/operation/config', (_req, res) => {
    if (opsModule && typeof opsModule.getOperationConfig === 'function') {
      res.json(opsModule.getOperationConfig());
      return;
    }
    res.json({
      minimumPlayers: 2,
      maximumPlayers: 4,
      roomCodeLength: 6,
      roles: [],
    });
  });

  if (fs.existsSync(distDir)) {
    expressApp.use(express.static(distDir));
  }

  expressApp.get('*', (_req, res) => {
    const indexHtml = path.join(distDir, 'index.html');
    if (fs.existsSync(indexHtml)) {
      res.sendFile(indexHtml);
    } else {
      res.status(500).send(`Frontend dist not found at ${indexHtml}`);
    }
  });

  const httpServer = http.createServer(expressApp);
  const io = new SocketServer(httpServer, {
    path: '/socket.io',
    cors: { origin: '*' },
  });

  if (opsModule && typeof opsModule.registerOperationHandlers === 'function') {
    opsModule.registerOperationHandlers(io);
  }

  await new Promise((resolve, reject) => {
    httpServer.once('error', reject);
    httpServer.listen(0, '0.0.0.0', () => resolve());
  });

  serverInstance = httpServer;
  const addr = httpServer.address();
  const port = typeof addr === 'object' && addr ? addr.port : 4173;
  return `http://127.0.0.1:${port}`;
}

async function createWindow() {
  const url = await startLocalServer();

  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    title: 'BLACKOUT PROTOCOL',
    backgroundColor: '#070b0e',
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.webContents.on('did-fail-load', (_event, errorCode, errorDescription) => {
    dialog.showErrorBox('Load Error', `Failed to load UI (${errorCode}): ${errorDescription}`);
  });

  await mainWindow.loadURL(url);
}

app.whenReady().then(createWindow).catch((err) => {
  dialog.showErrorBox('Startup Error', err?.stack || String(err));
  app.quit();
});

app.on('window-all-closed', () => {
  if (serverInstance) {
    serverInstance.close();
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
