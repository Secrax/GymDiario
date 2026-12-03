import type { SQLiteDatabase } from 'expo-sqlite';
import { CATALOGO } from './catalogo';

export const DB_NAME = 'gymdiario.db';
const DB_VERSION = 1;

/** Crea/migra la base de datos local. Se ejecuta al abrir la app. */
export async function migrarDb(db: SQLiteDatabase) {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let version = row?.user_version ?? 0;

  if (version < 1) {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS ejercicio (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        grupo TEXT NOT NULL,
        tipo TEXT NOT NULL DEFAULT 'aislamiento',
        personalizado INTEGER NOT NULL DEFAULT 0,
        archivado INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS dia_rutina (
        dia INTEGER PRIMARY KEY,           -- 1 = lunes ... 7 = domingo
        nombre TEXT NOT NULL DEFAULT '',
        activo INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS rutina_ejercicio (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        dia INTEGER NOT NULL REFERENCES dia_rutina(dia) ON DELETE CASCADE,
        ejercicio_id INTEGER NOT NULL REFERENCES ejercicio(id) ON DELETE CASCADE,
        orden INTEGER NOT NULL DEFAULT 0,
        series_obj INTEGER NOT NULL DEFAULT 3,
        reps_obj TEXT NOT NULL DEFAULT '10',
        notas TEXT NOT NULL DEFAULT ''
      );
      CREATE TABLE IF NOT EXISTS sesion (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        fecha TEXT NOT NULL,                -- AAAA-MM-DD (hora local)
        dia INTEGER,                        -- rutina usada (puede ser NULL = libre)
        nombre TEXT NOT NULL DEFAULT '',
        notas TEXT NOT NULL DEFAULT '',
        creado TEXT NOT NULL DEFAULT (datetime('now','localtime'))
      );
      CREATE TABLE IF NOT EXISTS serie (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sesion_id INTEGER NOT NULL REFERENCES sesion(id) ON DELETE CASCADE,
        ejercicio_id INTEGER NOT NULL REFERENCES ejercicio(id) ON DELETE CASCADE,
        orden_ejercicio INTEGER NOT NULL DEFAULT 0,
        numero INTEGER NOT NULL DEFAULT 1,
        kg REAL NOT NULL DEFAULT 0,
        reps INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS ajustes (
        clave TEXT PRIMARY KEY,
        valor TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_serie_ejercicio ON serie(ejercicio_id);
      CREATE INDEX IF NOT EXISTS idx_serie_sesion ON serie(sesion_id);
      CREATE INDEX IF NOT EXISTS idx_sesion_fecha ON sesion(fecha);
    `);

    for (let d = 1; d <= 7; d++) {
      await db.runAsync('INSERT OR IGNORE INTO dia_rutina (dia, nombre, activo) VALUES (?, ?, 0)', d, '');
    }
    const cuenta = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM ejercicio');
    if ((cuenta?.n ?? 0) === 0) {
      await db.withTransactionAsync(async () => {
        for (const [nombre, grupo, tipo] of CATALOGO) {
          await db.runAsync(
            'INSERT INTO ejercicio (nombre, grupo, tipo, personalizado) VALUES (?, ?, ?, 0)',
            nombre,
            grupo,
            tipo
          );
        }
      });
    }
    version = 1;
  }

  // Futuras migraciones: if (version < 2) { ... version = 2; }

  await db.execAsync(`PRAGMA user_version = ${DB_VERSION}`);
}
