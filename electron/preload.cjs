const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('cmlb', {
  auth: {
    status: () => ipcRenderer.invoke('auth:status'),
    setup: (credentials) => ipcRenderer.invoke('auth:setup', credentials),
    migrateLegacy: (credentials) => ipcRenderer.invoke('auth:migrate-legacy', credentials),
    login: (credentials) => ipcRenderer.invoke('auth:login', credentials),
    update: (credentials) => ipcRenderer.invoke('auth:update', credentials),
  },
  violations: {
    list: () => ipcRenderer.invoke('violations:list'),
    importLegacy: (violations) =>
      ipcRenderer.invoke('violations:import-legacy', violations),
    add: (violation) => ipcRenderer.invoke('violations:add', violation),
    resolve: (id) => ipcRenderer.invoke('violations:resolve', id),
  },
});
