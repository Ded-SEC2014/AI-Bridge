const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('aiBridge', {
  getAppName: () => 'AI Bridge',
  getAppVersion: () => '1.0.0',
  selectProjectFolder: () => ipcRenderer.invoke('dialog:select-project-folder'),
  scanProjectFolder: (folderPath) => ipcRenderer.invoke('project:scan-folder', folderPath),
  loadProjects: () => ipcRenderer.invoke('database:load-projects'),
  saveProjects: (projects) => ipcRenderer.invoke('database:save-projects', projects),
  listCredentialStatuses: () => ipcRenderer.invoke('credentials:list-statuses'),
  saveCredential: (provider, apiKey) => ipcRenderer.invoke('credentials:save', provider, apiKey),
  removeCredential: (provider) => ipcRenderer.invoke('credentials:remove', provider),
  sendAIMessage: (payload) => ipcRenderer.invoke('ai:send-message', payload),
  testAIConnection: (provider, model) => ipcRenderer.invoke('ai:test-connection', provider, model)
});
