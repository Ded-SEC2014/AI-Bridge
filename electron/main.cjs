const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const fs = require('node:fs/promises');
const path = require('node:path');
const { initializeDatabase, loadProjects, saveProjects } = require('./database.cjs');
const { initializeCredentials, listCredentialStatuses, saveCredential, removeCredential } = require('./credentials.cjs');
const { initializeAIChat, sendAIMessage } = require('./ai-chat.cjs');

const IGNORED_DIRECTORIES = new Set([
  '.git', 'node_modules', 'dist', 'build', 'release', '.next', '.nuxt',
  'coverage', '.cache', '.venv', 'venv', '__pycache__', 'vendor'
]);
const MAX_ENTRIES = 2500;
const MAX_DEPTH = 6;

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1000,
    minHeight: 650,
    backgroundColor: '#09090f',
    title: 'AI Bridge',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  if (!app.isPackaged) {
    mainWindow.loadURL('http://127.0.0.1:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

ipcMain.handle('dialog:select-project-folder', async () => {
  const result = await dialog.showOpenDialog({
    title: 'Selecionar pasta do projeto',
    properties: ['openDirectory']
  });
  if (result.canceled || !result.filePaths.length) return null;
  return result.filePaths[0];
});

ipcMain.handle('database:load-projects', () => loadProjects());
ipcMain.handle('database:save-projects', (_event, projects) => saveProjects(projects));
ipcMain.handle('credentials:list-statuses', () => listCredentialStatuses());
ipcMain.handle('credentials:save', (_event, provider, apiKey) => saveCredential(provider, apiKey));
ipcMain.handle('credentials:remove', (_event, provider) => removeCredential(provider));
ipcMain.handle('ai:send-message', sendAIMessage);
ipcMain.handle('ai:test-connection', async (_event, provider, model) => {
  const result = await sendAIMessage(null, {
    provider, model,
    messages: [{ role: 'user', content: 'Responde apenas com: Ligação ao AI Bridge confirmada.' }]
  });
  return { success: true, model: result.model, preview: result.text.slice(0, 160) };
});

// Lista nomes e tipos de ficheiros; não abre nem lê o conteúdo dos ficheiros.
ipcMain.handle('project:scan-folder', async (_event, folderPath) => {
  if (typeof folderPath !== 'string' || !folderPath.trim()) {
    throw new Error('Caminho da pasta inválido.');
  }

  const root = await fs.realpath(folderPath);
  const rootInfo = await fs.stat(root);
  if (!rootInfo.isDirectory()) throw new Error('O caminho escolhido não é uma pasta.');

  const entries = [];
  let totalFiles = 0;
  let totalFolders = 0;
  let truncated = false;

  async function walk(currentPath, relativePath, depth) {
    if (depth > MAX_DEPTH || entries.length >= MAX_ENTRIES) {
      truncated = true;
      return;
    }

    const children = await fs.readdir(currentPath, { withFileTypes: true });
    children.sort((a, b) => a.name.localeCompare(b.name));

    for (const child of children) {
      if (entries.length >= MAX_ENTRIES) {
        truncated = true;
        return;
      }
      if (child.isSymbolicLink()) continue;

      const childRelative = relativePath ? path.join(relativePath, child.name) : child.name;
      if (child.isDirectory()) {
        if (IGNORED_DIRECTORIES.has(child.name.toLowerCase())) continue;
        entries.push({ path: childRelative.replace(/\\/g, '/'), type: 'folder' });
        totalFolders += 1;
        if (depth < MAX_DEPTH) {
          await walk(path.join(currentPath, child.name), childRelative, depth + 1);
        } else {
          truncated = true;
        }
      } else if (child.isFile()) {
        entries.push({ path: childRelative.replace(/\\/g, '/'), type: 'file' });
        totalFiles += 1;
      }
    }
  }

  await walk(root, '', 1);
  return {
    rootPath: root,
    scannedAt: new Date().toISOString(),
    entries,
    totalFiles,
    totalFolders,
    truncated
  };
});

app.whenReady().then(async () => {
  try {
    await initializeDatabase(app.getPath('userData'));
    initializeCredentials(app.getPath('userData'));
    initializeAIChat(app.getPath('userData'));
    createWindow();
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  } catch (error) {
    console.error('Falha ao inicializar a base de dados do AI Bridge:', error);
    dialog.showErrorBox(
      'Erro na base de dados',
      'Não foi possível inicializar a base de dados local. Verifica a instalação e reinicia a aplicação.\n\n' + String(error)
    );
    app.quit();
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
