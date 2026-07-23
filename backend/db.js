const path = require("path");
const fs = require("fs");
const sqlite3 = require("sqlite3").verbose();

const dbDir = path.join(__dirname, "db");
const legacyDbPath = path.join(__dirname, "db", "enade.db");
const rebuiltDbCandidates = fs.existsSync(dbDir)
  ? fs
      .readdirSync(dbDir)
      .filter((fileName) => /^enade_rebuilt(?:_pending)?\.db$/i.test(fileName))
      .map((fileName) => path.join(dbDir, fileName))
      .filter((filePath) => fs.existsSync(filePath))
      .sort((left, right) => fs.statSync(right).mtimeMs - fs.statSync(left).mtimeMs)
  : [];
const dbPath = rebuiltDbCandidates[0] ?? legacyDbPath;

if (!fs.existsSync(dbPath)) {
  console.error(`[ERRO BANCO DE DADOS] O arquivo do banco de dados SQLite não foi encontrado em: ${dbPath}`);
}

const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READWRITE, (err) => {
  if (err) {
    console.error(`[ERRO BANCO DE DADOS] Falha ao abrir o banco SQLite (${dbPath}):`, err.message);
  }
});

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
}

module.exports = { db, all, get };
