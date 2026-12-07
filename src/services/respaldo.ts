import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import type { SQLiteDatabase } from 'expo-sqlite';
import type { UnidadEjercicio } from '@/db/catalogo';
import { hoyISO } from '@/utils/fecha';
import { parsearRango } from '@/utils/progresion';

interface RespaldoData {
  app: 'GymDiario';
  version: number;
  exportado: string;
  tablas: {
    ejercicio: Record<string, unknown>[];
    dia_rutina: Record<string, unknown>[];
    rutina_ejercicio: Record<string, unknown>[];
    sesion: Record<string, unknown>[];
    serie: Record<string, unknown>[];
    peso_corporal_log?: Record<string, unknown>[];
    ajustes: Record<string, unknown>[];
  };
}

function migrarGrupoLegacy(grupo: string, subgrupo: string): [string, string] {
  if (grupo === 'Bíceps') return ['Brazos', subgrupo || 'Bíceps'];
  if (grupo === 'Tríceps') return ['Brazos', subgrupo || 'Tríceps'];
  if (grupo === 'Glúteos') return ['Piernas', subgrupo || 'Glúteos'];
  if (grupo === 'Pantorrillas') return ['Piernas', subgrupo || 'Pantorrillas'];
  return [grupo || 'Otros', subgrupo];
}

export async function exportarRespaldo(db: SQLiteDatabase): Promise<void> {
  const data: RespaldoData = {
    app: 'GymDiario',
    version: 6,
    exportado: new Date().toISOString(),
    tablas: {
      ejercicio: await db.getAllAsync('SELECT * FROM ejercicio'),
      dia_rutina: await db.getAllAsync('SELECT * FROM dia_rutina'),
      rutina_ejercicio: await db.getAllAsync('SELECT * FROM rutina_ejercicio'),
      sesion: await db.getAllAsync('SELECT * FROM sesion'),
      serie: await db.getAllAsync('SELECT * FROM serie'),
      peso_corporal_log: await db.getAllAsync('SELECT * FROM peso_corporal_log'),
      ajustes: await db.getAllAsync('SELECT * FROM ajustes'),
    },
  };

  const nombre = `GymDiario-respaldo-${hoyISO()}.json`;
  const archivo = new File(Paths.cache, nombre);
  await archivo.write(JSON.stringify(data, null, 2));

  const disponible = await Sharing.isAvailableAsync();
  if (!disponible) {
    throw new Error('No se puede compartir archivos en este dispositivo.');
  }
  await Sharing.shareAsync(archivo.uri, {
    mimeType: 'application/json',
    dialogTitle: 'Guardar respaldo de GymDiario',
    UTI: 'public.json',
  });
}

export async function importarRespaldo(db: SQLiteDatabase): Promise<boolean> {
  const res = await DocumentPicker.getDocumentAsync({
    type: ['application/json', 'text/plain', '*/*'],
    copyToCacheDirectory: true,
  });
  if (res.canceled || !res.assets?.[0]) return false;

  const archivo = new File(res.assets[0].uri);
  const texto = await archivo.text();
  let data: RespaldoData;
  try {
    data = JSON.parse(texto);
  } catch {
    throw new Error('El archivo seleccionado no es un JSON válido.');
  }

  if (data?.app !== 'GymDiario' || !data.tablas) {
    throw new Error('Este archivo no corresponde a un respaldo de GymDiario.');
  }

  const { ejercicio, dia_rutina, rutina_ejercicio, sesion, serie, peso_corporal_log, ajustes } = data.tablas;
  if (!Array.isArray(ejercicio) || !Array.isArray(dia_rutina)) {
    throw new Error('El respaldo está incompleto o dañado.');
  }

  await db.execAsync('PRAGMA foreign_keys = OFF;');
  try {
    await db.withTransactionAsync(async () => {
      await db.execAsync(`
        DELETE FROM serie;
        DELETE FROM sesion;
        DELETE FROM rutina_ejercicio;
        DELETE FROM dia_rutina;
        DELETE FROM ejercicio;
        DELETE FROM peso_corporal_log;
        DELETE FROM ajustes;
      `);

      for (const e of ejercicio) {
        const [grp, sub] = migrarGrupoLegacy(String(e.grupo ?? 'Otros'), String(e.subgrupo ?? ''));
        const u = String(e.unidad ?? 'reps');
        const pm =
          e.permite_metros !== undefined && e.permite_metros !== null
            ? Number(e.permite_metros)
            : u === 'metros'
              ? 1
              : 0;
        await db.runAsync(
          `INSERT INTO ejercicio
            (id, nombre, grupo, subgrupo, enfoque, tipo, unidad, permite_metros, imagen, musculos, peso_corporal, instrucciones, cuidados, variantes, personalizado, archivado)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          Number(e.id),
          String(e.nombre ?? ''),
          grp,
          sub,
          String(e.enfoque ?? ''),
          String(e.tipo ?? 'aislamiento'),
          u,
          pm,
          String(e.imagen ?? ''),
          String(e.musculos ?? ''),
          Number(e.peso_corporal ?? 0),
          String(e.instrucciones ?? ''),
          String(e.cuidados ?? ''),
          String(e.variantes ?? ''),
          Number(e.personalizado ?? 0),
          Number(e.archivado ?? 0)
        );
      }

      for (const d of dia_rutina) {
        await db.runAsync(
          'INSERT INTO dia_rutina (dia, nombre, activo) VALUES (?, ?, ?)',
          Number(d.dia),
          String(d.nombre ?? ''),
          Number(d.activo ?? 0)
        );
      }

      for (const re of rutina_ejercicio ?? []) {
        const uStr = String(re.unidad ?? 'reps');
        const u: UnidadEjercicio = uStr === 'tiempo' || uStr === 'metros' ? uStr : 'reps';
        const rango = parsearRango(String(re.reps_obj ?? '8-10'), u);
        const rMin =
          re.reps_min !== undefined && re.reps_min !== null ? Number(re.reps_min) : rango.min;
        const rMax =
          re.reps_max !== undefined && re.reps_max !== null ? Number(re.reps_max) : rango.max;
        await db.runAsync(
          'INSERT INTO rutina_ejercicio (id, dia, ejercicio_id, orden, series_obj, reps_obj, reps_min, reps_max, unidad, kg_obj, series_detalle, notas) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          Number(re.id),
          Number(re.dia),
          Number(re.ejercicio_id),
          Number(re.orden ?? 0),
          Number(re.series_obj ?? 3),
          String(re.reps_obj ?? `${rMin}-${rMax}`),
          rMin,
          rMax,
          u,
          re.kg_obj === null || re.kg_obj === undefined ? null : Number(re.kg_obj),
          String(re.series_detalle ?? ''),
          String(re.notas ?? '')
        );
      }

      for (const s of sesion ?? []) {
        await db.runAsync(
          'INSERT INTO sesion (id, fecha, dia, nombre, notas, duracion_seg, creado) VALUES (?, ?, ?, ?, ?, ?, ?)',
          Number(s.id),
          String(s.fecha),
          s.dia === null || s.dia === undefined ? null : Number(s.dia),
          String(s.nombre ?? ''),
          String(s.notas ?? ''),
          Number(s.duracion_seg ?? 0),
          String(s.creado ?? new Date().toISOString())
        );
      }

      for (const sr of serie ?? []) {
        await db.runAsync(
          'INSERT INTO serie (id, sesion_id, ejercicio_id, orden_ejercicio, numero, kg, reps, unidad, es_calentamiento, rir) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          Number(sr.id),
          Number(sr.sesion_id),
          Number(sr.ejercicio_id),
          Number(sr.orden_ejercicio ?? 0),
          Number(sr.numero ?? 1),
          Number(sr.kg ?? 0),
          Number(sr.reps ?? 0),
          String(sr.unidad ?? 'reps'),
          Number(sr.es_calentamiento ?? 0),
          sr.rir === null || sr.rir === undefined ? null : Number(sr.rir)
        );
      }

      for (const pc of peso_corporal_log ?? []) {
        await db.runAsync(
          'INSERT INTO peso_corporal_log (id, fecha, peso_kg, cintura_cm, brazo_cm, pierna_cm, pecho_cm, notas) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          Number(pc.id),
          String(pc.fecha),
          Number(pc.peso_kg),
          pc.cintura_cm === null || pc.cintura_cm === undefined ? null : Number(pc.cintura_cm),
          pc.brazo_cm === null || pc.brazo_cm === undefined ? null : Number(pc.brazo_cm),
          pc.pierna_cm === null || pc.pierna_cm === undefined ? null : Number(pc.pierna_cm),
          pc.pecho_cm === null || pc.pecho_cm === undefined ? null : Number(pc.pecho_cm),
          String(pc.notas ?? '')
        );
      }

      for (const a of ajustes ?? []) {
        await db.runAsync(
          'INSERT INTO ajustes (clave, valor) VALUES (?, ?)',
          String(a.clave),
          String(a.valor)
        );
      }
    });
  } finally {
    await db.execAsync('PRAGMA foreign_keys = ON;');
  }

  return true;
}
