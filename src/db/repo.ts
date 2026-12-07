import type { SQLiteDatabase } from 'expo-sqlite';
import type { GrupoMuscular, TipoEjercicio, UnidadEjercicio } from './catalogo';
import { hoyISO } from '@/utils/fecha';
import { parsearRango } from '@/utils/progresion';
import { normalizarTexto } from '@/utils/texto';
import type { PlantillaRutina } from '@/utils/plantillasRutina';
import {
  PERFIL_DEFECTO,
  type NivelUsuario,
  type ObjetivoUsuario,
  type PerfilEntrenamiento,
} from '@/utils/analisisRutina';

export interface Ejercicio {
  id: number;
  nombre: string;
  grupo: GrupoMuscular;
  subgrupo: string;
  enfoque: string;
  tipo: TipoEjercicio;
  unidad: UnidadEjercicio;
  permite_metros: number;
  imagen: string;
  musculos: string;
  peso_corporal: number;
  instrucciones: string;
  cuidados: string;
  variantes: string;
  personalizado: number;
  archivado: number;
}

export interface EjercicioInput {
  nombre: string;
  grupo: GrupoMuscular;
  subgrupo?: string;
  enfoque?: string;
  tipo: TipoEjercicio;
  unidad?: UnidadEjercicio;
  permiteMetros?: boolean;
  imagen?: string;
  musculos?: string;
  pesoCorporal?: boolean;
  instrucciones?: string;
  cuidados?: string;
  variantes?: string;
}

export interface DiaRutina {
  dia: number;
  nombre: string;
  activo: number;
}

export interface SerieInput {
  kg: number;
  reps: number; // cantidad: reps, segundos o metros según `unidad`
  esCalentamiento?: boolean;
  rir?: number | null;
}

export interface RutinaEjercicio {
  id: number;
  dia: number;
  ejercicio_id: number;
  orden: number;
  series_obj: number;
  reps_obj: string;
  reps_min: number;
  reps_max: number;
  unidad: UnidadEjercicio;
  kg_obj: number | null;
  series_detalle: string;
  notas: string;
  nombre: string;
  grupo: GrupoMuscular;
  subgrupo: string;
  enfoque: string;
  tipo: TipoEjercicio;
  permite_metros: number;
  imagen: string;
  musculos: string;
  peso_corporal: number;
  instrucciones: string;
  cuidados: string;
  variantes: string;
}

export interface Sesion {
  id: number;
  fecha: string;
  dia: number | null;
  nombre: string;
  notas: string;
  duracion_seg: number;
}

export interface SesionResumen extends Sesion {
  ejercicios: number;
  series: number;
  volumen: number;
}

export interface Serie {
  id: number;
  sesion_id: number;
  ejercicio_id: number;
  orden_ejercicio: number;
  numero: number;
  kg: number;
  reps: number;
  unidad: UnidadEjercicio;
  es_calentamiento: number;
  rir: number | null;
}

export function normalizarUnidad(u: string | null | undefined): UnidadEjercicio {
  if (u === 'tiempo' || u === 'metros') return u;
  return 'reps';
}

export function parseSeriesDetalle(raw: string | null | undefined): SerieInput[] {
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr
      .filter((x) => x && typeof x.reps === 'number' && x.reps > 0)
      .map((x) => ({ kg: typeof x.kg === 'number' ? x.kg : 0, reps: x.reps }));
  } catch {
    return [];
  }
}

/* ---------------- Ejercicios ---------------- */

export function listarEjercicios(db: SQLiteDatabase) {
  return db.getAllAsync<Ejercicio>(
    'SELECT * FROM ejercicio WHERE archivado = 0 ORDER BY grupo, subgrupo, nombre COLLATE NOCASE'
  );
}

export function obtenerEjercicio(db: SQLiteDatabase, id: number) {
  return db.getFirstAsync<Ejercicio>('SELECT * FROM ejercicio WHERE id = ?', id);
}

export async function crearEjercicio(db: SQLiteDatabase, d: EjercicioInput) {
  const unidad = d.unidad ?? 'reps';
  const permiteMetros = (d.permiteMetros ?? unidad === 'metros') ? 1 : 0;
  const r = await db.runAsync(
    `INSERT INTO ejercicio
      (nombre, grupo, subgrupo, enfoque, tipo, unidad, permite_metros, imagen, musculos, peso_corporal, instrucciones, cuidados, variantes, personalizado)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
    d.nombre.trim(),
    d.grupo,
    (d.subgrupo ?? '').trim(),
    (d.enfoque ?? '').trim(),
    d.tipo,
    unidad,
    permiteMetros,
    (d.imagen ?? '').trim(),
    (d.musculos ?? '').trim(),
    d.pesoCorporal ? 1 : 0,
    (d.instrucciones ?? '').trim(),
    (d.cuidados ?? '').trim(),
    (d.variantes ?? '').trim()
  );
  return r.lastInsertRowId;
}

export async function editarEjercicio(db: SQLiteDatabase, id: number, d: EjercicioInput) {
  const unidad = d.unidad ?? 'reps';
  const permiteMetros = (d.permiteMetros ?? unidad === 'metros') ? 1 : 0;
  await db.runAsync(
    `UPDATE ejercicio
        SET nombre = ?, grupo = ?, subgrupo = ?, enfoque = ?, tipo = ?, unidad = ?,
            permite_metros = ?, imagen = ?, musculos = ?, peso_corporal = ?,
            instrucciones = ?, cuidados = ?, variantes = ?
      WHERE id = ?`,
    d.nombre.trim(),
    d.grupo,
    (d.subgrupo ?? '').trim(),
    (d.enfoque ?? '').trim(),
    d.tipo,
    unidad,
    permiteMetros,
    (d.imagen ?? '').trim(),
    (d.musculos ?? '').trim(),
    d.pesoCorporal ? 1 : 0,
    (d.instrucciones ?? '').trim(),
    (d.cuidados ?? '').trim(),
    (d.variantes ?? '').trim(),
    id
  );
}

/** Si el ejercicio tiene historial se archiva (para no perder el progreso); si no, se borra. */
export async function eliminarEjercicio(db: SQLiteDatabase, id: number) {
  const usado = await db.getFirstAsync<{ n: number }>(
    'SELECT COUNT(*) AS n FROM serie WHERE ejercicio_id = ?',
    id
  );
  if ((usado?.n ?? 0) > 0) {
    await db.runAsync('UPDATE ejercicio SET archivado = 1 WHERE id = ?', id);
    await db.runAsync('DELETE FROM rutina_ejercicio WHERE ejercicio_id = ?', id);
  } else {
    await db.runAsync('DELETE FROM ejercicio WHERE id = ?', id);
  }
}

/* ---------------- Rutina semanal ---------------- */

export function listarDias(db: SQLiteDatabase) {
  return db.getAllAsync<DiaRutina>('SELECT * FROM dia_rutina ORDER BY dia');
}

export function obtenerDia(db: SQLiteDatabase, dia: number) {
  return db.getFirstAsync<DiaRutina>('SELECT * FROM dia_rutina WHERE dia = ?', dia);
}

export async function guardarDia(db: SQLiteDatabase, dia: number, nombre: string, activo: boolean) {
  await db.runAsync(
    'UPDATE dia_rutina SET nombre = ?, activo = ? WHERE dia = ?',
    nombre.trim(),
    activo ? 1 : 0,
    dia
  );
}

export function listarRutinaDia(db: SQLiteDatabase, dia: number) {
  return db.getAllAsync<RutinaEjercicio>(
    `SELECT re.*, e.nombre, e.grupo, e.subgrupo, e.enfoque, e.tipo, e.permite_metros, e.imagen, e.musculos,
            e.peso_corporal, e.instrucciones, e.cuidados, e.variantes
       FROM rutina_ejercicio re JOIN ejercicio e ON e.id = re.ejercicio_id
      WHERE re.dia = ? ORDER BY re.orden, re.id`,
    dia
  );
}

export async function listarTodaRutina(db: SQLiteDatabase): Promise<Record<number, RutinaEjercicio[]>> {
  const rows = await db.getAllAsync<RutinaEjercicio>(
    `SELECT re.*, e.nombre, e.grupo, e.subgrupo, e.enfoque, e.tipo, e.permite_metros, e.imagen, e.musculos,
            e.peso_corporal, e.instrucciones, e.cuidados, e.variantes
       FROM rutina_ejercicio re JOIN ejercicio e ON e.id = re.ejercicio_id
      ORDER BY re.dia, re.orden, re.id`
  );
  const mapa: Record<number, RutinaEjercicio[]> = {};
  for (const r of rows) {
    if (!mapa[r.dia]) mapa[r.dia] = [];
    mapa[r.dia].push(r);
  }
  return mapa;
}

export async function contarEjerciciosPorDia(db: SQLiteDatabase) {
  const rows = await db.getAllAsync<{ dia: number; n: number }>(
    'SELECT dia, COUNT(*) AS n FROM rutina_ejercicio GROUP BY dia'
  );
  const m: Record<number, number> = {};
  rows.forEach((r) => (m[r.dia] = r.n));
  return m;
}

export async function agregarARutina(
  db: SQLiteDatabase,
  dia: number,
  ejercicioId: number,
  series = 3,
  reps = '8-10',
  kgObj: number | null = null,
  unidad: UnidadEjercicio = 'reps',
  repsMin?: number,
  repsMax?: number
) {
  const parsed = parsearRango(reps, unidad);
  const rMin = Math.max(1, Math.round(repsMin ?? parsed.min));
  const rMax = Math.max(rMin, Math.round(repsMax ?? parsed.max));
  const repsObj = rMin === rMax ? String(rMin) : `${rMin}-${rMax}`;

  const max = await db.getFirstAsync<{ m: number | null }>(
    'SELECT MAX(orden) AS m FROM rutina_ejercicio WHERE dia = ?',
    dia
  );
  await db.runAsync(
    'INSERT INTO rutina_ejercicio (dia, ejercicio_id, orden, series_obj, reps_obj, reps_min, reps_max, unidad, kg_obj) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    dia,
    ejercicioId,
    (max?.m ?? -1) + 1,
    series,
    repsObj,
    rMin,
    rMax,
    unidad,
    kgObj
  );
}

export async function editarRutinaEjercicio(
  db: SQLiteDatabase,
  id: number,
  series: number,
  reps: string,
  notas: string,
  kgObj: number | null,
  seriesDetalle?: SerieInput[] | null,
  unidad: UnidadEjercicio = 'reps',
  repsMin?: number,
  repsMax?: number
) {
  const parsed = parsearRango(reps, unidad);
  const rMin = Math.max(1, Math.round(repsMin ?? parsed.min));
  const rMax = Math.max(rMin, Math.round(repsMax ?? parsed.max));
  const repsObj = rMin === rMax ? String(rMin) : `${rMin}-${rMax}`;

  if (seriesDetalle !== undefined) {
    await db.runAsync(
      'UPDATE rutina_ejercicio SET series_obj = ?, reps_obj = ?, reps_min = ?, reps_max = ?, unidad = ?, notas = ?, kg_obj = ?, series_detalle = ? WHERE id = ?',
      series,
      repsObj,
      rMin,
      rMax,
      unidad,
      notas,
      kgObj,
      seriesDetalle && seriesDetalle.length > 0 ? JSON.stringify(seriesDetalle) : '',
      id
    );
  } else {
    await db.runAsync(
      'UPDATE rutina_ejercicio SET series_obj = ?, reps_obj = ?, reps_min = ?, reps_max = ?, unidad = ?, notas = ?, kg_obj = ? WHERE id = ?',
      series,
      repsObj,
      rMin,
      rMax,
      unidad,
      notas,
      kgObj,
      id
    );
  }
}

export async function eliminarRutinaEjercicio(db: SQLiteDatabase, id: number) {
  await db.runAsync('DELETE FROM rutina_ejercicio WHERE id = ?', id);
}

export async function reordenarRutina(db: SQLiteDatabase, idsEnOrden: number[]) {
  await db.withTransactionAsync(async () => {
    for (let i = 0; i < idsEnOrden.length; i++) {
      await db.runAsync('UPDATE rutina_ejercicio SET orden = ? WHERE id = ?', i, idsEnOrden[i]);
    }
  });
}

/** Duplica la rutina completa de un día a otro día de la semana (sobrescribe el destino). */
export async function duplicarDiaRutina(
  db: SQLiteDatabase,
  diaOrigen: number,
  diaDestino: number
): Promise<number> {
  if (diaOrigen === diaDestino) return 0;
  const [info, lista] = await Promise.all([
    obtenerDia(db, diaOrigen),
    listarRutinaDia(db, diaOrigen),
  ]);
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'UPDATE dia_rutina SET nombre = ?, activo = 1 WHERE dia = ?',
      info?.nombre ?? '',
      diaDestino
    );
    await db.runAsync('DELETE FROM rutina_ejercicio WHERE dia = ?', diaDestino);
    for (let i = 0; i < lista.length; i++) {
      const r = lista[i];
      await db.runAsync(
        `INSERT INTO rutina_ejercicio
          (dia, ejercicio_id, orden, series_obj, reps_obj, reps_min, reps_max, unidad, kg_obj, series_detalle, notas)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        diaDestino,
        r.ejercicio_id,
        i,
        r.series_obj,
        r.reps_obj,
        r.reps_min,
        r.reps_max,
        r.unidad,
        r.kg_obj,
        r.series_detalle,
        r.notas
      );
    }
  });
  return lista.length;
}

/** Reemplaza la semana actual con una plantilla prearmada usando los ejercicios del catálogo local. */
export async function aplicarPlantillaRutina(
  db: SQLiteDatabase,
  plantilla: PlantillaRutina
): Promise<{ diasConfigurados: number; ejerciciosAgregados: number }> {
  const todos = await db.getAllAsync<{ id: number; nombre: string; unidad: string; peso_corporal: number }>(
    'SELECT id, nombre, unidad, peso_corporal FROM ejercicio WHERE archivado = 0'
  );
  const mapaEj = new Map<string, { id: number; unidad: UnidadEjercicio; pesoCorporal: boolean }>();
  for (const e of todos) {
    mapaEj.set(normalizarTexto(e.nombre), {
      id: e.id,
      unidad: normalizarUnidad(e.unidad),
      pesoCorporal: e.peso_corporal === 1,
    });
  }

  let ejerciciosAgregados = 0;
  const diasPlantilla = new Map(plantilla.dias.map((d) => [d.dia, d]));

  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM rutina_ejercicio');
    for (let dia = 1; dia <= 7; dia++) {
      const dp = diasPlantilla.get(dia);
      if (!dp) {
        await db.runAsync('UPDATE dia_rutina SET nombre = ?, activo = 0 WHERE dia = ?', '', dia);
        continue;
      }
      await db.runAsync('UPDATE dia_rutina SET nombre = ?, activo = 1 WHERE dia = ?', dp.nombre, dia);
      let orden = 0;
      for (const ejP of dp.ejercicios) {
        const encontrado = mapaEj.get(normalizarTexto(ejP.nombre));
        if (!encontrado) continue;
        const u = ejP.unidad ?? encontrado.unidad;
        const repsObj = ejP.repsMin === ejP.repsMax ? String(ejP.repsMin) : `${ejP.repsMin}-${ejP.repsMax}`;
        await db.runAsync(
          `INSERT INTO rutina_ejercicio
            (dia, ejercicio_id, orden, series_obj, reps_obj, reps_min, reps_max, unidad, kg_obj)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          dia,
          encontrado.id,
          orden++,
          ejP.series,
          repsObj,
          ejP.repsMin,
          ejP.repsMax,
          u,
          encontrado.pesoCorporal ? 0 : null
        );
        ejerciciosAgregados++;
      }
    }
  });

  return { diasConfigurados: plantilla.dias.length, ejerciciosAgregados };
}

/* ---------------- Sesiones / entrenamientos ---------------- */

export interface EjercicioSesionInput {
  ejercicioId: number;
  unidad: UnidadEjercicio;
  series: SerieInput[];
}

export async function guardarSesion(
  db: SQLiteDatabase,
  datos: {
    id?: number | null;
    fecha: string;
    dia: number | null;
    nombre: string;
    notas: string;
    duracionSeg?: number;
    ejercicios: EjercicioSesionInput[];
    actualizarRutina?: boolean;
  }
): Promise<number> {
  let sesionId = datos.id ?? null;
  const esNueva = !sesionId;
  const duracion = Math.max(0, Math.round(datos.duracionSeg ?? 0));

  await db.withTransactionAsync(async () => {
    if (sesionId) {
      await db.runAsync(
        'UPDATE sesion SET fecha = ?, dia = ?, nombre = ?, notas = ?, duracion_seg = CASE WHEN ? > 0 THEN ? ELSE duracion_seg END WHERE id = ?',
        datos.fecha,
        datos.dia,
        datos.nombre,
        datos.notas,
        duracion,
        duracion,
        sesionId
      );
      await db.runAsync('DELETE FROM serie WHERE sesion_id = ?', sesionId);
    } else {
      const r = await db.runAsync(
        'INSERT INTO sesion (fecha, dia, nombre, notas, duracion_seg) VALUES (?, ?, ?, ?, ?)',
        datos.fecha,
        datos.dia,
        datos.nombre,
        datos.notas,
        duracion
      );
      sesionId = r.lastInsertRowId;
    }

    for (let i = 0; i < datos.ejercicios.length; i++) {
      const ej = datos.ejercicios[i];
      let n = 1;
      for (const s of ej.series) {
        await db.runAsync(
          'INSERT INTO serie (sesion_id, ejercicio_id, orden_ejercicio, numero, kg, reps, unidad, es_calentamiento, rir) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
          sesionId,
          ej.ejercicioId,
          i,
          n++,
          s.kg,
          s.reps,
          ej.unidad,
          s.esCalentamiento ? 1 : 0,
          s.rir === undefined || s.rir === null ? null : s.rir
        );
      }

      if ((datos.actualizarRutina ?? esNueva) && datos.dia !== null && ej.series.length > 0) {
        const efectivas = ej.series.filter((s) => !s.esCalentamiento);
        const base = efectivas.length > 0 ? efectivas : ej.series;
        const maxKg = Math.max(...base.map((s) => s.kg));
        // Actualizamos peso y detalle de series EFECTIVAS sin sobrescribir reps_min / reps_max
        await db.runAsync(
          `UPDATE rutina_ejercicio
              SET series_obj = ?,
                  unidad = ?,
                  kg_obj = ?,
                  series_detalle = ?
            WHERE dia = ? AND ejercicio_id = ?`,
          base.length,
          ej.unidad,
          maxKg,
          JSON.stringify(base.map((s) => ({ kg: s.kg, reps: s.reps }))),
          datos.dia,
          ej.ejercicioId
        );
      }
    }

    const fi = await db.getFirstAsync<{ valor: string }>(
      "SELECT valor FROM ajustes WHERE clave = 'fecha_inicio'"
    );
    if (!fi || datos.fecha < fi.valor) {
      await db.runAsync(
        "INSERT INTO ajustes (clave, valor) VALUES ('fecha_inicio', ?) ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor",
        datos.fecha
      );
    }
  });
  return sesionId!;
}

export async function eliminarSesion(db: SQLiteDatabase, id: number) {
  await db.runAsync('DELETE FROM serie WHERE sesion_id = ?', id);
  await db.runAsync('DELETE FROM sesion WHERE id = ?', id);
}

export function obtenerSesion(db: SQLiteDatabase, id: number) {
  return db.getFirstAsync<Sesion>(
    'SELECT id, fecha, dia, nombre, notas, duracion_seg FROM sesion WHERE id = ?',
    id
  );
}

export function seriesDeSesion(db: SQLiteDatabase, id: number) {
  return db.getAllAsync<
    Serie & {
      nombre: string;
      grupo: GrupoMuscular;
      subgrupo: string;
      enfoque: string;
      tipo: TipoEjercicio;
      permite_metros: number;
      imagen: string;
      musculos: string;
      peso_corporal: number;
      instrucciones: string;
      cuidados: string;
      variantes: string;
    }
  >(
    `SELECT s.*, e.nombre, e.grupo, e.subgrupo, e.enfoque, e.tipo, e.permite_metros, e.imagen, e.musculos,
            e.peso_corporal, e.instrucciones, e.cuidados, e.variantes
       FROM serie s JOIN ejercicio e ON e.id = s.ejercicio_id
      WHERE s.sesion_id = ? ORDER BY s.orden_ejercicio, s.numero`,
    id
  );
}

export function listarSesiones(db: SQLiteDatabase) {
  return db.getAllAsync<SesionResumen>(
    `SELECT se.id, se.fecha, se.dia, se.nombre, se.notas, se.duracion_seg,
            COUNT(DISTINCT s.ejercicio_id) AS ejercicios,
            COALESCE(SUM(CASE WHEN s.es_calentamiento = 0 THEN 1 ELSE 0 END), 0) AS series,
            COALESCE(SUM(CASE WHEN s.es_calentamiento = 0 THEN s.kg * s.reps ELSE 0 END), 0) AS volumen
       FROM sesion se LEFT JOIN serie s ON s.sesion_id = se.id
      GROUP BY se.id ORDER BY se.fecha DESC, se.id DESC`
  );
}

export async function fechasEntrenadas(db: SQLiteDatabase): Promise<string[]> {
  const rows = await db.getAllAsync<{ fecha: string }>('SELECT DISTINCT fecha FROM sesion ORDER BY fecha');
  return rows.map((r) => r.fecha);
}

export async function contarSesiones(db: SQLiteDatabase): Promise<number> {
  const r = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM sesion');
  return r?.n ?? 0;
}

/** Series efectivas (sin calentamiento) de la última sesión anterior en que se hizo el ejercicio. */
export async function ultimasSeries(
  db: SQLiteDatabase,
  ejercicioId: number,
  excluirSesion?: number | null
): Promise<{ fecha: string; unidad: UnidadEjercicio; series: SerieInput[] } | null> {
  const ult = await db.getFirstAsync<{ id: number; fecha: string }>(
    `SELECT se.id, se.fecha FROM sesion se JOIN serie s ON s.sesion_id = se.id
      WHERE s.ejercicio_id = ? AND se.id != ? AND s.es_calentamiento = 0
      ORDER BY se.fecha DESC, se.id DESC LIMIT 1`,
    ejercicioId,
    excluirSesion ?? -1
  );
  if (!ult) return null;
  const rows = await db.getAllAsync<{ kg: number; reps: number; unidad: string; rir: number | null }>(
    'SELECT kg, reps, unidad, rir FROM serie WHERE sesion_id = ? AND ejercicio_id = ? AND es_calentamiento = 0 ORDER BY numero',
    ult.id,
    ejercicioId
  );
  return {
    fecha: ult.fecha,
    unidad: normalizarUnidad(rows[0]?.unidad),
    series: rows.map((r) => ({ kg: r.kg, reps: r.reps, rir: r.rir })),
  };
}

/* ---------------- Progreso ---------------- */

export interface PuntoProgreso {
  sesion_id: number;
  fecha: string;
  unidad: UnidadEjercicio;
  max_kg: number;
  reps_en_max: number;
  max_reps: number;
  mejor_1rm: number;
}

/** Por cada sesión: peso máximo, máx. reps/seg/metros y 1RM estimado (solo para reps). */
export async function progresoEjercicio(db: SQLiteDatabase, ejercicioId: number) {
  const rows = await db.getAllAsync<{
    sesion_id: number;
    fecha: string;
    kg: number;
    reps: number;
    unidad: string;
  }>(
    `SELECT se.id AS sesion_id, se.fecha, s.kg, s.reps, s.unidad
       FROM serie s JOIN sesion se ON se.id = s.sesion_id
      WHERE s.ejercicio_id = ? AND s.es_calentamiento = 0
      ORDER BY se.fecha, se.id, s.numero`,
    ejercicioId
  );
  const puntos: PuntoProgreso[] = [];
  let actual: PuntoProgreso | null = null;
  for (const r of rows) {
    const u = normalizarUnidad(r.unidad);
    if (!actual || actual.sesion_id !== r.sesion_id) {
      actual = {
        sesion_id: r.sesion_id,
        fecha: r.fecha,
        unidad: u,
        max_kg: 0,
        reps_en_max: 0,
        max_reps: 0,
        mejor_1rm: 0,
      };
      puntos.push(actual);
    }
    if (r.kg > actual.max_kg || (r.kg === actual.max_kg && r.reps > actual.reps_en_max)) {
      actual.max_kg = r.kg;
      actual.reps_en_max = r.reps;
    }
    if (r.reps > actual.max_reps) actual.max_reps = r.reps;
    if (u === 'reps') {
      actual.mejor_1rm = Math.max(actual.mejor_1rm, estimar1RM(r.kg, r.reps));
    }
  }
  return puntos;
}

/** 1RM estimado con la fórmula de Epley. */
export function estimar1RM(kg: number, reps: number) {
  if (reps <= 0 || kg <= 0) return 0;
  if (reps === 1) return kg;
  return kg * (1 + reps / 30);
}

export interface ResumenRecord {
  ejercicio_id: number;
  nombre: string;
  grupo: GrupoMuscular;
  subgrupo: string;
  unidad: UnidadEjercicio;
  peso_corporal: number;
  max_kg: number;
  max_reps: number;
  mejor_1rm: number;
  sesiones: number;
  ultima: string;
}

export function recordsPorEjercicio(db: SQLiteDatabase) {
  return db.getAllAsync<ResumenRecord>(
    `SELECT e.id AS ejercicio_id, e.nombre, e.grupo, e.subgrupo, e.unidad, e.peso_corporal,
            MAX(s.kg) AS max_kg,
            MAX(s.reps) AS max_reps,
            MAX(CASE WHEN s.unidad = 'reps' AND s.reps = 1 THEN s.kg
                     WHEN s.unidad = 'reps' AND s.reps > 1 THEN s.kg * (1 + s.reps / 30.0)
                     ELSE 0 END) AS mejor_1rm,
            COUNT(DISTINCT s.sesion_id) AS sesiones,
            MAX(se.fecha) AS ultima
       FROM serie s JOIN ejercicio e ON e.id = s.ejercicio_id JOIN sesion se ON se.id = s.sesion_id
      WHERE s.es_calentamiento = 0
      GROUP BY e.id ORDER BY MAX(se.fecha) DESC, e.nombre`
  );
}

/* ---------------- Ajustes y preferencias ---------------- */

export async function leerAjustes(db: SQLiteDatabase): Promise<Record<string, string>> {
  const rows = await db.getAllAsync<{ clave: string; valor: string }>('SELECT * FROM ajustes');
  const r: Record<string, string> = {};
  rows.forEach((x) => (r[x.clave] = x.valor));
  return r;
}

export async function guardarAjuste(db: SQLiteDatabase, clave: string, valor: string | null) {
  if (valor === null) {
    await db.runAsync('DELETE FROM ajustes WHERE clave = ?', clave);
  } else {
    await db.runAsync(
      'INSERT INTO ajustes (clave, valor) VALUES (?, ?) ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor',
      clave,
      valor
    );
  }
}

export async function leerAjuste(db: SQLiteDatabase, clave: string) {
  const r = await db.getFirstAsync<{ valor: string }>('SELECT valor FROM ajustes WHERE clave = ?', clave);
  return r?.valor ?? null;
}

export async function obtenerFechaInicio(db: SQLiteDatabase): Promise<string> {
  const v = await leerAjuste(db, 'fecha_inicio');
  return v || hoyISO();
}

export type SeccionProgreso = 'resumen' | 'calendario' | 'corporal' | 'records';

export interface VisibilidadProgreso {
  resumen: boolean;
  calendario: boolean;
  corporal: boolean;
  records: boolean;
}

export async function leerVisibilidadProgreso(db: SQLiteDatabase): Promise<VisibilidadProgreso> {
  const a = await leerAjustes(db);
  return {
    resumen: a.prog_resumen !== '0',
    calendario: a.prog_calendario !== '0',
    corporal: a.prog_corporal !== '0',
    records: a.prog_records !== '0',
  };
}

export async function guardarVisibilidadProgreso(
  db: SQLiteDatabase,
  seccion: SeccionProgreso,
  visible: boolean
) {
  await guardarAjuste(db, `prog_${seccion}`, visible ? '1' : '0');
}

export interface PreferenciasEntreno {
  autoDescanso: boolean;
  mostrarRir: boolean;
  barraDefectoKg: number;
}

export const PREFS_ENTRENO_DEFECTO: PreferenciasEntreno = {
  autoDescanso: false,
  mostrarRir: false,
  barraDefectoKg: 20,
};

export async function leerPreferenciasEntreno(db: SQLiteDatabase): Promise<PreferenciasEntreno> {
  const a = await leerAjustes(db);
  const barra = Number(a.pref_barra_kg);
  return {
    autoDescanso: a.pref_auto_descanso === '1',
    mostrarRir: a.pref_mostrar_rir === '1',
    barraDefectoKg: !Number.isNaN(barra) && barra >= 0 ? barra : 20,
  };
}

export async function guardarPreferenciasEntreno(
  db: SQLiteDatabase,
  parcial: Partial<PreferenciasEntreno>
) {
  if (parcial.autoDescanso !== undefined) {
    await guardarAjuste(db, 'pref_auto_descanso', parcial.autoDescanso ? '1' : '0');
  }
  if (parcial.mostrarRir !== undefined) {
    await guardarAjuste(db, 'pref_mostrar_rir', parcial.mostrarRir ? '1' : '0');
  }
  if (parcial.barraDefectoKg !== undefined) {
    await guardarAjuste(db, 'pref_barra_kg', String(parcial.barraDefectoKg));
  }
}

/* ---------------- Peso corporal y medidas ---------------- */

export interface RegistroCorporal {
  id: number;
  fecha: string;
  peso_kg: number;
  cintura_cm: number | null;
  brazo_cm: number | null;
  pierna_cm: number | null;
  pecho_cm: number | null;
  notas: string;
}

export interface RegistroCorporalInput {
  id?: number | null;
  fecha: string;
  pesoKg: number;
  cinturaCm?: number | null;
  brazoCm?: number | null;
  piernaCm?: number | null;
  pechoCm?: number | null;
  notas?: string;
}

export function listarRegistrosCorporales(db: SQLiteDatabase) {
  return db.getAllAsync<RegistroCorporal>(
    'SELECT * FROM peso_corporal_log ORDER BY fecha ASC, id ASC'
  );
}

export async function guardarRegistroCorporal(db: SQLiteDatabase, d: RegistroCorporalInput) {
  if (d.id) {
    await db.runAsync(
      `UPDATE peso_corporal_log
          SET fecha = ?, peso_kg = ?, cintura_cm = ?, brazo_cm = ?, pierna_cm = ?, pecho_cm = ?, notas = ?
        WHERE id = ?`,
      d.fecha,
      d.pesoKg,
      d.cinturaCm ?? null,
      d.brazoCm ?? null,
      d.piernaCm ?? null,
      d.pechoCm ?? null,
      (d.notas ?? '').trim(),
      d.id
    );
    return d.id;
  }
  const r = await db.runAsync(
    `INSERT INTO peso_corporal_log
      (fecha, peso_kg, cintura_cm, brazo_cm, pierna_cm, pecho_cm, notas)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    d.fecha,
    d.pesoKg,
    d.cinturaCm ?? null,
    d.brazoCm ?? null,
    d.piernaCm ?? null,
    d.pechoCm ?? null,
    (d.notas ?? '').trim()
  );
  return r.lastInsertRowId;
}

export async function eliminarRegistroCorporal(db: SQLiteDatabase, id: number) {
  await db.runAsync('DELETE FROM peso_corporal_log WHERE id = ?', id);
}

/* ---------------- Borrador autoguardado de entrenamiento en curso ---------------- */

export interface EstadoDescansoPersistido {
  key: number;
  finMs: number;
  totalBase: number;
  pausado: boolean;
  restantePausado: number;
  minimizado: boolean;
  etiqueta: string;
  rangoTexto: string;
  objetivoTexto: string;
}

export interface BorradorEntrenamiento {
  version: number;
  fecha: string;
  diaAsociado: number | null;
  nombre: string;
  notas: string;
  inicioMs: number;
  actualizadoMs: number;
  indiceActual: number;
  paso: 'ejercicios' | 'resumen';
  descanso: EstadoDescansoPersistido | null;
  ejercicios: unknown[];
}

const CLAVE_BORRADOR = 'borrador_entrenamiento';

export async function leerBorradorEntrenamiento(
  db: SQLiteDatabase
): Promise<BorradorEntrenamiento | null> {
  const raw = await leerAjuste(db, CLAVE_BORRADOR);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as BorradorEntrenamiento;
    if (!parsed || !Array.isArray(parsed.ejercicios)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function guardarBorradorEntrenamiento(
  db: SQLiteDatabase,
  borrador: BorradorEntrenamiento
): Promise<void> {
  await guardarAjuste(db, CLAVE_BORRADOR, JSON.stringify(borrador));
}

export async function borrarBorradorEntrenamiento(db: SQLiteDatabase): Promise<void> {
  await guardarAjuste(db, CLAVE_BORRADOR, null);
}

export async function leerPerfilEntrenamiento(db: SQLiteDatabase): Promise<PerfilEntrenamiento> {
  const a = await leerAjustes(db);
  const nivel: NivelUsuario =
    a.perfil_nivel === 'principiante' || a.perfil_nivel === 'avanzado' ? a.perfil_nivel : PERFIL_DEFECTO.nivel;
  const objetivo: ObjetivoUsuario =
    a.perfil_objetivo === 'fuerza' || a.perfil_objetivo === 'salud'
      ? a.perfil_objetivo
      : PERFIL_DEFECTO.objetivo;
  return {
    nivel,
    objetivo,
    mostrarRecomendaciones: a.perfil_recs !== '0',
  };
}

export async function guardarPerfilEntrenamiento(
  db: SQLiteDatabase,
  parcial: Partial<PerfilEntrenamiento>
) {
  if (parcial.nivel !== undefined) await guardarAjuste(db, 'perfil_nivel', parcial.nivel);
  if (parcial.objetivo !== undefined) await guardarAjuste(db, 'perfil_objetivo', parcial.objetivo);
  if (parcial.mostrarRecomendaciones !== undefined) {
    await guardarAjuste(db, 'perfil_recs', parcial.mostrarRecomendaciones ? '1' : '0');
  }
}
