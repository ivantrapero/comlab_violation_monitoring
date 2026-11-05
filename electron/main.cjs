const { app, BrowserWindow, Menu, dialog, ipcMain } = require('electron');
const path = require('path');
const { fileURLToPath } = require('url');
const { autoUpdater } = require('electron-updater');
const { createDatabase } = require('./database.cjs');

let database;

function assertTrustedRenderer(event) {
  if (event.senderFrame !== event.sender.mainFrame) {
    throw new Error('Database access is only available to the main application window.');
  }

  const url = event.senderFrame.url;
  const trustedUrl = app.isPackaged
    ? path.resolve(fileURLToPath(url)) === path.resolve(__dirname, '../dist/index.html')
    : /^http:\/\/(localhost|127\.0\.0\.1):5173\/?(?:#.*)?$/.test(url);

  if (!trustedUrl) {
    throw new Error('Database access is not available from this renderer.');
  }
}

function registerDatabaseHandlers() {
  const register = (channel, handler) => {
    ipcMain.handle(channel, (event, ...args) => {
      assertTrustedRenderer(event);
      return handler(...args);
    });
  };

  register('violations:list', () => database.listViolations());
  register('violations:import-legacy', (records) =>
    database.importLegacyViolations(records)
  );
  register('violations:add', (violation) => database.addViolation(violation));
  register('violations:resolve', (id) => database.resolveViolation(id));
  register('auth:status', () => database.auth.status());
  register('auth:setup', (credentials) =>
    database.auth.setup(credentials?.username, credentials?.password)
  );
  register('auth:migrate-legacy', (credentials) =>
    database.auth.migrateLegacy(credentials?.username, credentials?.password)
  );
  register('auth:login', (credentials) =>
    database.auth.authenticate(credentials?.username, credentials?.password)
  );
  register('auth:update', (credentials) =>
    database.auth.update(
      credentials?.currentPassword,
      credentials?.newUsername ?? null,
      credentials?.newPassword ?? null
    )
  );
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    title: 'CMLB',
    icon: path.join(__dirname, '../public/icon.png'),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, 'preload.cjs')
    }
  });

  Menu.setApplicationMenu(null);

  const isDev = !app.isPackaged;

  if (isDev) {
    win.loadURL('http://localhost:5173');
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

function checkForUpdates() {
  if (!app.isPackaged) {
    return;
  }

  autoUpdater.checkForUpdatesAndNotify();

  autoUpdater.on('update-available', () => {
    console.log('CMLB update available.');
  });

  autoUpdater.on('update-downloaded', () => {
    dialog
      .showMessageBox({
        type: 'info',
        title: 'CMLB Update Available',
        message: 'A new version of CMLB has been downloaded.',
        detail: 'Restart CMLB now to install the update.',
        buttons: ['Restart Now', 'Later'],
        defaultId: 0
      })
      .then((result) => {
        if (result.response === 0) {
          autoUpdater.quitAndInstall();
        }
      });
  });

  autoUpdater.on('error', (error) => {
    console.error('CMLB updater error:', error);
  });
}

app.whenReady().then(() => {
  database = createDatabase(path.join(app.getPath('userData'), 'cmlb.sqlite'));
  registerDatabaseHandlers();
  createWindow();

  checkForUpdates();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  database?.close();
});
