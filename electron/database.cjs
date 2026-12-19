const fs = require('node:fs/promises');
const path = require('node:path');
const initSqlJs = require('sql.js');

let database;
let databasePath;

async function persistDatabase() {
  const bytes = Buffer.from(database.export());
  const temporaryPath = `${databasePath}.tmp`;
  await fs.writeFile(temporaryPath, bytes);
  await fs.rename(temporaryPath, databasePath);
}

async function initializeDatabase(userDataPath) {
  databasePath = path.join(userDataPath, 'ai-bridge.sqlite');
  const wasmPath = require.resolve('sql.js/dist/sql-wasm.wasm');
  const wasmBinary = await fs.readFile(wasmPath);
  const SQL = await initSqlJs({ wasmBinary });

  try {
    const existing = await fs.readFile(databasePath);
    database = new SQL.Database(existing);
  } catch (error) {
    if (error && error.code !== 'ENOENT') throw error;
    database = new SQL.Database();
  }

  database.run(`
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY NOT NULL,
      data TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);
  await persistDatabase();
}

function loadProjects() {
  const result = database.exec('SELECT data FROM projects ORDER BY updated_at ASC');
  if (!result.length || !result[0].values.length) return [];
  return result[0].values.map(row => JSON.parse(row[0]));
}

async function saveProjects(projects) {
  if (!Array.isArray(projects)) throw new TypeError('A lista de projetos é inválida.');
  const normalized = projects.map(project => {
    if (!project || (typeof project.id !== 'string' && typeof project.id !== 'number') || typeof project.name !== 'string') {
      throw new TypeError('Foi encontrado um projeto com dados inválidos.');
    }
    return project;
  });

  database.run('BEGIN TRANSACTION');
  try {
    database.run('DELETE FROM projects');
    const statement = database.prepare('INSERT INTO projects (id, data, updated_at) VALUES (?, ?, ?)');
    try {
      for (const project of normalized) {
        statement.run([String(project.id), JSON.stringify(project), new Date().toISOString()]);
      }
    } finally {
      statement.free();
    }
    database.run('COMMIT');
    await persistDatabase();
  } catch (error) {
    database.run('ROLLBACK');
    throw error;
  }
  return { saved: normalized.length };
}

module.exports = { initializeDatabase, loadProjects, saveProjects };
