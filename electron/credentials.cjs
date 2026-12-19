const fs = require('node:fs/promises');
const path = require('node:path');
const { safeStorage } = require('electron');

const PROVIDERS = new Set(['openai', 'anthropic', 'google']);
let credentialsPath;

function initializeCredentials(userDataPath) {
  credentialsPath = path.join(userDataPath, 'ai-provider-credentials.json');
}

async function readStore() {
  if (!credentialsPath) throw new Error('Armazenamento de credenciais não inicializado.');
  try { return JSON.parse(await fs.readFile(credentialsPath, 'utf8')); }
  catch (error) { if (error.code === 'ENOENT') return {}; throw error; }
}

async function writeStore(store) {
  await fs.mkdir(path.dirname(credentialsPath), { recursive: true });
  await fs.writeFile(credentialsPath, JSON.stringify(store, null, 2), { mode: 0o600 });
}

async function listCredentialStatuses() {
  const store = await readStore();
  return Object.fromEntries([...PROVIDERS].map(provider => [provider, Boolean(store[provider])]));
}

async function saveCredential(provider, apiKey) {
  if (!PROVIDERS.has(provider)) throw new Error('Fornecedor não suportado.');
  if (typeof apiKey !== 'string' || apiKey.trim().length < 12 || apiKey.length > 500) throw new Error('A chave parece inválida. Verifica o valor introduzido.');
  if (!safeStorage.isEncryptionAvailable()) throw new Error('A encriptação segura do sistema não está disponível. A chave não foi guardada.');
  const store = await readStore();
  store[provider] = safeStorage.encryptString(apiKey.trim()).toString('base64');
  await writeStore(store);
  return true;
}

async function removeCredential(provider) {
  if (!PROVIDERS.has(provider)) throw new Error('Fornecedor não suportado.');
  const store = await readStore();
  delete store[provider];
  await writeStore(store);
  return true;
}

module.exports = { initializeCredentials, listCredentialStatuses, saveCredential, removeCredential };
