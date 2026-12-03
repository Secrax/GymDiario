import type { SQLiteDatabase } from 'expo-sqlite';
import { CATALOGO } from './catalogo';
import { hoyISO } from '@/utils/fecha';
import { normalizarTexto } from '@/utils/texto';

export const DB_NAME = 'gymdiario.db';
const DB_VERSION = 2;

async function columnaExiste(db: SQLiteDatabase, tabla: string, col: string) {
  const cols = await db.getAllAsync<{ name: string }>(`PRAGMA table_info(${tabla})`);
  return cols.some((c) => c.name === col);
}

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
        peso_corporal INTEGER NOT NULL DEFAULT 0,
        instrucciones TEXT NOT NULL DEFAULT '',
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
        kg_obj REAL,
        series_detalle TEXT NOT NULL DEFAULT '',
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
        for (const [nombre, grupo, tipo, pesoCorporal] of CATALOGO) {
          await db.runAsync(
            'INSERT INTO ejercicio (nombre, grupo, tipo, peso_corporal, personalizado) VALUES (?, ?, ?, ?, 0)',
            nombre,
            grupo,
            tipo,
            pesoCorporal ? 1 : 0
          );
        }
      });
    }
    version = 1;
  }

  if (version < 2) {
    if (!(await columnaExiste(db, 'ejercicio', 'peso_corporal'))) {
      await db.execAsync('ALTER TABLE ejercicio ADD COLUMN peso_corporal INTEGER NOT NULL DEFAULT 0;');
    }
    if (!(await columnaExiste(db, 'ejercicio', 'instrucciones'))) {
      await db.execAsync("ALTER TABLE ejercicio ADD COLUMN instrucciones TEXT NOT NULL DEFAULT '';");
    }
    if (!(await columnaExiste(db, 'rutina_ejercicio', 'kg_obj'))) {
      await db.execAsync('ALTER TABLE rutina_ejercicio ADD COLUMN kg_obj REAL;');
    }
    if (!(await columnaExiste(db, 'rutina_ejercicio', 'series_detalle'))) {
      await db.execAsync("ALTER TABLE rutina_ejercicio ADD COLUMN series_detalle TEXT NOT NULL DEFAULT '';");
    }

    // Sincronizar nuevos ejercicios del catálogo y marcar peso_corporal sin perder datos del usuario
    const existentes = await db.getAllAsync<{ id: number; nombre: string }>('SELECT id, nombre FROM ejercicio');
    const porNombre = new Map<string, number>();
    for (const e of existentes) {
      porNombre.set(normalizarTexto(e.nombre), e.id);
    }

    await db.withTransactionAsync(async () => {
      for (const [nombre, grupo, tipo, pesoCorporal] of CATALOGO) {
        const clave = normalizarTexto(nombre);
        const idExistente = porNombre.get(clave);
        if (idExistente !== undefined) {
          if (pesoCorporal) {
            await db.runAsync('UPDATE ejercicio SET peso_corporal = 1 WHERE id = ? AND personalizado = 0', idExistente);
          }
        } else {
          await db.runAsync(
            'INSERT INTO ejercicio (nombre, grupo, tipo, peso_corporal, personalizado) VALUES (?, ?, ?, ?, 0)',
            nombre,
            grupo,
            tipo,
            pesoCorporal ? 1 : 0
          );
        }
      }
    });

    version = 2;
  }

  // Asegurar fecha_inicio para el mapa de calendario y racha (desde que usa la app)
  const inicio = await db.getFirstAsync<{ valor: string }>(
    "SELECT valor FROM ajustes WHERE clave = 'fecha_inicio'"
  );
  if (!inicio) {
    const primera = await db.getFirstAsync<{ min_fecha: string | null }>(
      'SELECT MIN(fecha) AS min_fecha FROM sesion'
    );
    await db.runAsync(
      "INSERT OR IGNORE INTO ajustes (clave, valor) VALUES ('fecha_inicio', ?)",
      primera?.min_fecha || hoyISO()
    );
  }

  await db.execAsync(`PRAGMA user_version = ${DB_VERSION}`);
}
