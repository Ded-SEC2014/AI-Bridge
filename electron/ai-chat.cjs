const { safeStorage } = require('electron');
const fs = require('node:fs/promises');
const path = require('node:path');

const ALLOWED = new Set(['openai', 'anthropic', 'google']);
const DEFAULT_MODELS = {
  openai: 'gpt-4o-mini',
  anthropic: 'claude-3-5-haiku-latest',
  google: 'gemini-2.0-flash'
};
let credentialsPath;

function initializeAIChat(userDataPath) {
  credentialsPath = path.join(userDataPath, 'ai-provider-credentials.json');
}

async function getApiKey(provider) {
  if (!ALLOWED.has(provider)) throw new Error('Fornecedor não suportado.');
  if (!safeStorage.isEncryptionAvailable()) throw new Error('A encriptação segura não está disponível neste computador.');
  let store = {};
  try { store = JSON.parse(await fs.readFile(credentialsPath, 'utf8')); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  if (!store[provider]) throw new Error('Ainda não existe uma credencial guardada para este fornecedor. Abre o AI Manager para a configurar.');
  try { return safeStorage.decryptString(Buffer.from(store[provider], 'base64')); }
  catch { throw new Error('Não foi possível desbloquear a credencial guardada. Remove-a e configura-a novamente no AI Manager.'); }
}

async function sendAIMessage(_event, payload) {
  if (!payload || !ALLOWED.has(payload.provider)) throw new Error('Fornecedor inválido.');
  const model = typeof payload.model === 'string' ? payload.model.trim().slice(0, 100) : '';
  const messages = Array.isArray(payload.messages) ? payload.messages : [];
  if (!model) throw new Error('Indica um modelo válido.');
  if (!messages.length || messages.length > 40) throw new Error('A conversa deve conter entre 1 e 40 mensagens.');
  const cleanMessages = messages.map(message => {
    if (!message || !['user', 'assistant'].includes(message.role) || typeof message.content !== 'string') throw new Error('Formato de mensagem inválido.');
    if (message.content.length > 30000) throw new Error('Uma mensagem excede o limite de 30 000 caracteres.');
    return { role: message.role, content: message.content };
  });
  const apiKey = await getApiKey(payload.provider);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 90000);
  try {
    let response;
    if (payload.provider === 'openai') {
      response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST', signal: controller.signal,
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, messages: cleanMessages, temperature: 0.4 })
      });
    } else if (payload.provider === 'anthropic') {
      response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST', signal: controller.signal,
        headers: { 'x-api-key': apiKey, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        body: JSON.stringify({ model, max_tokens: 2048, messages: cleanMessages })
      });
    } else {
      const contents = cleanMessages.map(message => ({ role: message.role === 'assistant' ? 'model' : 'user', parts: [{ text: message.content }] }));
      response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`, {
        method: 'POST', signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents, generationConfig: { temperature: 0.4, maxOutputTokens: 2048 } })
      });
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const detail = data?.error?.message || data?.message || `O fornecedor respondeu com o estado ${response.status}.`;
      throw new Error(String(detail).slice(0, 700));
    }
    let text;
    if (payload.provider === 'openai') text = data?.choices?.[0]?.message?.content;
    else if (payload.provider === 'anthropic') text = (data?.content || []).filter(item => item.type === 'text').map(item => item.text).join('\n');
    else text = (data?.candidates?.[0]?.content?.parts || []).map(item => item.text || '').join('\n');
    if (typeof text !== 'string' || !text.trim()) throw new Error('O fornecedor não devolveu uma resposta de texto.');
    return { text: text.trim(), model };
  } catch (error) {
    if (error.name === 'AbortError') throw new Error('O pedido demorou demasiado tempo. Tenta novamente.');
    throw error;
  } finally { clearTimeout(timer); }
}

module.exports = { initializeAIChat, sendAIMessage, DEFAULT_MODELS };
