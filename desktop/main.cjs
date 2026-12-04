const { app, BrowserWindow, dialog } = require('electron');
const path = require('node:path');
const http = require('node:http');
const os = require('node:os');
const express = require('express');
const { Server: SocketServer } = require('socket.io');

const {
  registerOperationHandlers,
  getOperationConfig,
} = require('../artifacts/api-server/dist/lib/operations.cjs');

let mainWindow = null;
let serverInstance = null;

function getLocalLanIp() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name] || []) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return '127.0.0.1';
}

async function startEmbeddedServer() {
  const expressApp = express();
  expressApp.use(express.json());

  expressApp.use((_req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    next();
  });

  expressApp.get('/api/healthz', (_req, res) => {
    const address = serverInstance?.address();
    const port = typeof address === 'object' && address ? address.port : 4173;
    const lanIp = getLocalLanIp();
    res.json({
      status: 'ok',
      lanIp,
      lanUrl: `http://${lanIp}:${port}`,
    });
  });

  expressApp.get('/api/operation/config', (_req, res) => {
    res.json(getOperationConfig());
  });

  const clientDistPath = path.join(__dirname, '../artifacts/blackout-protocol/dist');
  expressApp.use(express.static(clientDistPath));

  expressApp.get('*', (_req, res) => {
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });

  const httpServer = http.createServer(expressApp);
  const io = new SocketServer(httpServer, {
    path: '/socket.io',
    cors: { origin: '*' },
  });

  registerOperationHandlers(io);

  return new Promise((resolve, reject) => {
    httpServer.listen(4173, '0.0.0.0', () => {
      serverInstance = httpServer;
      const address = httpServer.address();
      const port = typeof address === 'object' && address ? address.port : 4173;
      resolve(port);
    });

    httpServer.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        httpServer.listen(0, '0.0.0.0', () => {
          serverInstance = httpServer;
          const address = httpServer.address();
          resolve(address.port);
        });
      } else {
        reject(err);
      }
    });
  });
}

function createWindow(port) {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1100,
    minHeight: 720,
    title: 'Blackout Protocol // Incident Command',
    backgroundColor: '#070b0e',
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadURL(`http://127.0.0.1:${port}/`);

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(async () => {
  try {
    const port = await startEmbeddedServer();
    createWindow(port);
  } catch (err) {
    dialog.showErrorBox(
      'Startup Error',
      `Failed to initialize Blackout Protocol engine:\n${err.message}`,
    );
    app.quit();
  }
});

app.on('window-all-closed', () => {
  if (serverInstance) {
    serverInstance.close();
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
