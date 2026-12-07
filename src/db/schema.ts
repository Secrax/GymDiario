import type { SQLiteDatabase } from 'expo-sqlite';
import { CATALOGO, type UnidadEjercicio } from './catalogo';
import { GUIAS } from './guias';
import { hoyISO } from '@/utils/fecha';
import { normalizarTexto } from '@/utils/texto';
import { parsearRango } from '@/utils/progresion';

export const DB_NAME = 'gymdiario.db';
const DB_VERSION = 7;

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
        subgrupo TEXT NOT NULL DEFAULT '',
        enfoque TEXT NOT NULL DEFAULT '',
        tipo TEXT NOT NULL DEFAULT 'aislamiento',
        unidad TEXT NOT NULL DEFAULT 'reps',
        permite_metros INTEGER NOT NULL DEFAULT 0,
        imagen TEXT NOT NULL DEFAULT '',
        musculos TEXT NOT NULL DEFAULT '',
        peso_corporal INTEGER NOT NULL DEFAULT 0,
        instrucciones TEXT NOT NULL DEFAULT '',
        cuidados TEXT NOT NULL DEFAULT '',
        variantes TEXT NOT NULL DEFAULT '',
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
        reps_obj TEXT NOT NULL DEFAULT '8-10',
        reps_min INTEGER NOT NULL DEFAULT 8,
        reps_max INTEGER NOT NULL DEFAULT 10,
        unidad TEXT NOT NULL DEFAULT 'reps',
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
        duracion_seg INTEGER NOT NULL DEFAULT 0,
        creado TEXT NOT NULL DEFAULT (datetime('now','localtime'))
      );
      CREATE TABLE IF NOT EXISTS serie (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sesion_id INTEGER NOT NULL REFERENCES sesion(id) ON DELETE CASCADE,
        ejercicio_id INTEGER NOT NULL REFERENCES ejercicio(id) ON DELETE CASCADE,
        orden_ejercicio INTEGER NOT NULL DEFAULT 0,
        numero INTEGER NOT NULL DEFAULT 1,
        kg REAL NOT NULL DEFAULT 0,
        reps INTEGER NOT NULL DEFAULT 0,
        unidad TEXT NOT NULL DEFAULT 'reps',
        es_calentamiento INTEGER NOT NULL DEFAULT 0,
        rir INTEGER
      );
      CREATE TABLE IF NOT EXISTS peso_corporal_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        fecha TEXT NOT NULL,
        peso_kg REAL NOT NULL,
        cintura_cm REAL,
        brazo_cm REAL,
        pierna_cm REAL,
        pecho_cm REAL,
        notas TEXT NOT NULL DEFAULT ''
      );
      CREATE TABLE IF NOT EXISTS ajustes (
        clave TEXT PRIMARY KEY,
        valor TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_serie_ejercicio ON serie(ejercicio_id);
      CREATE INDEX IF NOT EXISTS idx_serie_sesion ON serie(sesion_id);
      CREATE INDEX IF NOT EXISTS idx_sesion_fecha ON sesion(fecha);
      CREATE INDEX IF NOT EXISTS idx_peso_corp_fecha ON peso_corporal_log(fecha);
    `);

    for (let d = 1; d <= 7; d++) {
      await db.runAsync('INSERT OR IGNORE INTO dia_rutina (dia, nombre, activo) VALUES (?, ?, 0)', d, '');
    }
    const cuenta = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM ejercicio');
    if ((cuenta?.n ?? 0) === 0) {
      await db.withTransactionAsync(async () => {
        for (const item of CATALOGO) {
          const g = GUIAS[item.guiaKey];
          await db.runAsync(
            `INSERT INTO ejercicio
              (nombre, grupo, subgrupo, enfoque, tipo, unidad, permite_metros, imagen, musculos, peso_corporal, instrucciones, cuidados, variantes, personalizado)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
            item.nombre,
            item.grupo,
            item.subgrupo,
            item.enfoque,
            item.tipo,
            item.unidad,
            item.permiteMetros ? 1 : 0,
            item.imagen,
            item.musculos,
            item.pesoCorporal ? 1 : 0,
            g?.instrucciones ?? '',
            g?.cuidados ?? '',
            g?.variantes ?? ''
          );
        }
      });
    }
    version = 7;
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
    version = 2;
  }

  if (version < 3) {
    if (!(await columnaExiste(db, 'ejercicio', 'subgrupo'))) {
      await db.execAsync("ALTER TABLE ejercicio ADD COLUMN subgrupo TEXT NOT NULL DEFAULT '';");
    }
    if (!(await columnaExiste(db, 'ejercicio', 'enfoque'))) {
      await db.execAsync("ALTER TABLE ejercicio ADD COLUMN enfoque TEXT NOT NULL DEFAULT '';");
    }
    if (!(await columnaExiste(db, 'ejercicio', 'cuidados'))) {
      await db.execAsync("ALTER TABLE ejercicio ADD COLUMN cuidados TEXT NOT NULL DEFAULT '';");
    }
    if (!(await columnaExiste(db, 'ejercicio', 'variantes'))) {
      await db.execAsync("ALTER TABLE ejercicio ADD COLUMN variantes TEXT NOT NULL DEFAULT '';");
    }
    await db.execAsync(`
      UPDATE ejercicio SET grupo = 'Brazos', subgrupo = 'Bíceps' WHERE grupo = 'Bíceps';
      UPDATE ejercicio SET grupo = 'Brazos', subgrupo = 'Tríceps' WHERE grupo = 'Tríceps';
      UPDATE ejercicio SET grupo = 'Piernas', subgrupo = 'Glúteos' WHERE grupo = 'Glúteos';
      UPDATE ejercicio SET grupo = 'Piernas', subgrupo = 'Pantorrillas' WHERE grupo = 'Pantorrillas';
    `);
    version = 3;
  }

  if (version < 4) {
    if (!(await columnaExiste(db, 'ejercicio', 'unidad'))) {
      await db.execAsync("ALTER TABLE ejercicio ADD COLUMN unidad TEXT NOT NULL DEFAULT 'reps';");
    }
    if (!(await columnaExiste(db, 'ejercicio', 'imagen'))) {
      await db.execAsync("ALTER TABLE ejercicio ADD COLUMN imagen TEXT NOT NULL DEFAULT '';");
    }
    if (!(await columnaExiste(db, 'ejercicio', 'musculos'))) {
      await db.execAsync("ALTER TABLE ejercicio ADD COLUMN musculos TEXT NOT NULL DEFAULT '';");
    }
    if (!(await columnaExiste(db, 'rutina_ejercicio', 'unidad'))) {
      await db.execAsync("ALTER TABLE rutina_ejercicio ADD COLUMN unidad TEXT NOT NULL DEFAULT 'reps';");
    }
    if (!(await columnaExiste(db, 'serie', 'unidad'))) {
      await db.execAsync("ALTER TABLE serie ADD COLUMN unidad TEXT NOT NULL DEFAULT 'reps';");
    }

    // Sincronizar catálogo completo (170 ejercicios, combinaciones musculares, unidades y corrección de Peso muerto)
    const existentes = await db.getAllAsync<{ id: number; nombre: string; personalizado: number }>(
      'SELECT id, nombre, personalizado FROM ejercicio'
    );
    const porNombre = new Map<string, { id: number; personalizado: number }>();
    for (const e of existentes) {
      porNombre.set(normalizarTexto(e.nombre), { id: e.id, personalizado: e.personalizado });
    }

    await db.withTransactionAsync(async () => {
      for (const item of CATALOGO) {
        const g = GUIAS[item.guiaKey];
        const clave = normalizarTexto(item.nombre);
        const ex = porNombre.get(clave);
        if (ex) {
          if (ex.personalizado === 0) {
            await db.runAsync(
              `UPDATE ejercicio
                  SET grupo = ?, subgrupo = ?, enfoque = ?, tipo = ?, unidad = ?,
                      imagen = ?, musculos = ?, peso_corporal = ?,
                      instrucciones = ?, cuidados = ?, variantes = ?
                WHERE id = ?`,
              item.grupo,
              item.subgrupo,
              item.enfoque,
              item.tipo,
              item.unidad,
              item.imagen,
              item.musculos,
              item.pesoCorporal ? 1 : 0,
              g?.instrucciones ?? '',
              g?.cuidados ?? '',
              g?.variantes ?? '',
              ex.id
            );
            // Actualizar unidad en rutina_ejercicio si era 'reps' por defecto y el ejercicio ahora es tiempo/metros
            if (item.unidad !== 'reps') {
              await db.runAsync(
                "UPDATE rutina_ejercicio SET unidad = ? WHERE ejercicio_id = ? AND unidad = 'reps'",
                item.unidad,
                ex.id
              );
            }
          }
        } else {
          await db.runAsync(
            `INSERT INTO ejercicio
              (nombre, grupo, subgrupo, enfoque, tipo, unidad, imagen, musculos, peso_corporal, instrucciones, cuidados, variantes, personalizado)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
            item.nombre,
            item.grupo,
            item.subgrupo,
            item.enfoque,
            item.tipo,
            item.unidad,
            item.imagen,
            item.musculos,
            item.pesoCorporal ? 1 : 0,
            g?.instrucciones ?? '',
            g?.cuidados ?? '',
            g?.variantes ?? ''
          );
        }
      }
    });

    version = 4;
  }

  if (version < 5) {
    if (!(await columnaExiste(db, 'ejercicio', 'permite_metros'))) {
      await db.execAsync('ALTER TABLE ejercicio ADD COLUMN permite_metros INTEGER NOT NULL DEFAULT 0;');
    }
    if (!(await columnaExiste(db, 'rutina_ejercicio', 'reps_min'))) {
      await db.execAsync('ALTER TABLE rutina_ejercicio ADD COLUMN reps_min INTEGER NOT NULL DEFAULT 8;');
    }
    if (!(await columnaExiste(db, 'rutina_ejercicio', 'reps_max'))) {
      await db.execAsync('ALTER TABLE rutina_ejercicio ADD COLUMN reps_max INTEGER NOT NULL DEFAULT 10;');
    }

    // Backfill de rangos (reps_min / reps_max) para rutinas existentes
    const rutinas = await db.getAllAsync<{ id: number; reps_obj: string; unidad: string }>(
      'SELECT id, reps_obj, unidad FROM rutina_ejercicio'
    );
    await db.withTransactionAsync(async () => {
      for (const r of rutinas) {
        const u: UnidadEjercicio =
          r.unidad === 'tiempo' || r.unidad === 'metros' ? r.unidad : 'reps';
        const rango = parsearRango(r.reps_obj, u);
        await db.runAsync(
          'UPDATE rutina_ejercicio SET reps_min = ?, reps_max = ?, reps_obj = ? WHERE id = ?',
          rango.min,
          rango.max,
          rango.min === rango.max ? String(rango.min) : `${rango.min}-${rango.max}`,
          r.id
        );
      }
    });

    // Asegurar permite_metros=1 en personalizados creados en metros
    await db.execAsync("UPDATE ejercicio SET permite_metros = 1 WHERE unidad = 'metros';");

    // Sincronizar catálogo completo (Pliometría, Plancha Copenhague, Flexiones explosivas, permite_metros y guías corregidas)
    const existentes = await db.getAllAsync<{ id: number; nombre: string; personalizado: number }>(
      'SELECT id, nombre, personalizado FROM ejercicio'
    );
    const porNombre = new Map<string, { id: number; personalizado: number }>();
    for (const e of existentes) {
      porNombre.set(normalizarTexto(e.nombre), { id: e.id, personalizado: e.personalizado });
    }

    await db.withTransactionAsync(async () => {
      for (const item of CATALOGO) {
        const g = GUIAS[item.guiaKey];
        const clave = normalizarTexto(item.nombre);
        const ex = porNombre.get(clave);
        if (ex) {
          if (ex.personalizado === 0) {
            await db.runAsync(
              `UPDATE ejercicio
                  SET grupo = ?, subgrupo = ?, enfoque = ?, tipo = ?, unidad = ?,
                      permite_metros = ?, imagen = ?, musculos = ?, peso_corporal = ?,
                      instrucciones = ?, cuidados = ?, variantes = ?
                WHERE id = ?`,
              item.grupo,
              item.subgrupo,
              item.enfoque,
              item.tipo,
              item.unidad,
              item.permiteMetros ? 1 : 0,
              item.imagen,
              item.musculos,
              item.pesoCorporal ? 1 : 0,
              g?.instrucciones ?? '',
              g?.cuidados ?? '',
              g?.variantes ?? '',
              ex.id
            );
          }
        } else {
          await db.runAsync(
            `INSERT INTO ejercicio
              (nombre, grupo, subgrupo, enfoque, tipo, unidad, permite_metros, imagen, musculos, peso_corporal, instrucciones, cuidados, variantes, personalizado)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
            item.nombre,
            item.grupo,
            item.subgrupo,
            item.enfoque,
            item.tipo,
            item.unidad,
            item.permiteMetros ? 1 : 0,
            item.imagen,
            item.musculos,
            item.pesoCorporal ? 1 : 0,
            g?.instrucciones ?? '',
            g?.cuidados ?? '',
            g?.variantes ?? ''
          );
        }
      }
    });

    version = 5;
  }

  if (version < 6) {
    // Actualizar imágenes 3D combinadas (incl. cuadriceps_gluteos_pantorrillas en Pliometría)
    const existentes = await db.getAllAsync<{ id: number; nombre: string; personalizado: number }>(
      'SELECT id, nombre, personalizado FROM ejercicio'
    );
    const porNombre = new Map<string, { id: number; personalizado: number }>();
    for (const e of existentes) {
      porNombre.set(normalizarTexto(e.nombre), { id: e.id, personalizado: e.personalizado });
    }
    await db.withTransactionAsync(async () => {
      for (const item of CATALOGO) {
        const ex = porNombre.get(normalizarTexto(item.nombre));
        if (ex && ex.personalizado === 0) {
          await db.runAsync(
            'UPDATE ejercicio SET imagen = ?, musculos = ? WHERE id = ?',
            item.imagen,
            item.musculos,
            ex.id
          );
        }
      }
    });
    version = 6;
  }

  if (version < 7) {
    if (!(await columnaExiste(db, 'sesion', 'duracion_seg'))) {
      await db.execAsync('ALTER TABLE sesion ADD COLUMN duracion_seg INTEGER NOT NULL DEFAULT 0;');
    }
    if (!(await columnaExiste(db, 'serie', 'es_calentamiento'))) {
      await db.execAsync('ALTER TABLE serie ADD COLUMN es_calentamiento INTEGER NOT NULL DEFAULT 0;');
    }
    if (!(await columnaExiste(db, 'serie', 'rir'))) {
      await db.execAsync('ALTER TABLE serie ADD COLUMN rir INTEGER;');
    }
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS peso_corporal_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        fecha TEXT NOT NULL,
        peso_kg REAL NOT NULL,
        cintura_cm REAL,
        brazo_cm REAL,
        pierna_cm REAL,
        pecho_cm REAL,
        notas TEXT NOT NULL DEFAULT ''
      );
      CREATE INDEX IF NOT EXISTS idx_peso_corp_fecha ON peso_corporal_log(fecha);
    `);
    version = 7;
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
