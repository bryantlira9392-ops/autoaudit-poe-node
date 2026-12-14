import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, '../../vehiculos.sqlite');

class Database {
    #db;

    constructor() {
        this.#db = new sqlite3.Database(dbPath, (err) => {
            if (err) console.error('[DB Error]:', err.message);
        });
    }

    init() {
        return new Promise((resolve, reject) => {
            const sql = `
                CREATE TABLE IF NOT EXISTS vehiculos (
                    id TEXT PRIMARY KEY,
                    tipo TEXT NOT NULL,
                    marca TEXT NOT NULL,
                    modelo TEXT NOT NULL,
                    anio INTEGER NOT NULL,
                    precio REAL NOT NULL,
                    kilometraje INTEGER NOT NULL,
                    riesgo_score REAL DEFAULT 0,
                    diagnostico TEXT,
                    oferta_estado TEXT,
                    estado TEXT DEFAULT 'DISPONIBLE',
                    comprador TEXT,
                    precio_venta_final REAL,
                    ganancia REAL DEFAULT 0
                )
            `;
            this.#db.run(sql, (err) => (err ? reject(err) : resolve()));
        });
    }

    run(sql, params = []) {
        return new Promise((resolve, reject) => {
            this.#db.run(sql, params, function (err) {
                if (err) reject(err);
                else resolve({ id: this.lastID, changes: this.changes });
            });
        });
    }

    all(sql, params = []) {
        return new Promise((resolve, reject) => {
            this.#db.all(sql, params, (err, rows) => (err ? reject(err) : resolve(rows)));
        });
    }

    close() {
        this.#db.close();
    }
}

export default new Database();
