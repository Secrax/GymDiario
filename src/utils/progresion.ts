import type { GrupoMuscular, TipoEjercicio, UnidadEjercicio } from '@/db/catalogo';
import type { SerieInput } from '@/db/repo';
import { formatoKg } from './numeros';

export interface RangoReps {
  min: number;
  max: number;
}

export const RANGOS_PREDEFINIDOS: Record<UnidadEjercicio, [number, number][]> = {
  reps: [
    [4, 6],
    [6, 8],
    [6, 10],
    [8, 10],
    [8, 12],
    [10, 12],
    [12, 15],
    [15, 20],
  ],
  tiempo: [
    [20, 30],
    [30, 45],
    [45, 60],
    [60, 90],
  ],
  metros: [
    [10, 20],
    [20, 30],
    [30, 40],
    [40, 50],
  ],
};

/** Parsea una cadena tipo "6-10", "8–12" o "10" a un rango { min, max } limpio. */
export function parsearRango(
  raw: string | null | undefined,
  unidad: UnidadEjercicio = 'reps'
): RangoReps {
  const txt = (raw ?? '').trim();
  const par = txt.match(/(\d+)\s*[-–aA]\s*(\d+)/);
  if (par) {
    const a = Math.max(1, parseInt(par[1], 10));
    const b = Math.max(1, parseInt(par[2], 10));
    return { min: Math.min(a, b), max: Math.max(a, b) };
  }
  const uno = txt.match(/(\d+)/);
  if (uno) {
    const n = Math.max(1, parseInt(uno[1], 10));
    if (unidad === 'tiempo') return { min: n, max: n + 15 };
    if (unidad === 'metros') return { min: n, max: n + 10 };
    if (n <= 4) return { min: n, max: n + 2 };
    return { min: Math.max(1, n - 2), max: n };
  }
  if (unidad === 'tiempo') return { min: 30, max: 60 };
  if (unidad === 'metros') return { min: 20, max: 30 };
  return { min: 8, max: 10 };
}

export function formatearRango(min: number, max: number): string {
  const a = Math.max(1, Math.round(min));
  const b = Math.max(a, Math.round(max));
  return a === b ? String(a) : `${a}–${b}`;
}

export function etiquetaUnidadCorta(u: UnidadEjercicio): string {
  if (u === 'tiempo') return 'seg';
  if (u === 'metros') return 'm';
  return 'reps';
}

/**
 * Incremento sugerido al completar el tope del rango en todas las series:
 * - +5 kg en compuestos de piernas y espalda
 * - +2,5 kg en tren superior y ejercicios de aislamiento
 */
export function incrementoPesoSugerido(
  grupo: GrupoMuscular | string,
  tipo: TipoEjercicio,
  pesoCorporal = false
): number {
  if (pesoCorporal) return 2.5;
  if ((grupo === 'Piernas' || grupo === 'Espalda') && tipo === 'compuesto') return 5;
  return 2.5;
}

export interface SugerenciaProgresion {
  tipo: 'primera_vez' | 'subir_reps' | 'subir_peso';
  titulo: string;
  detalle: string;
  pesoActual: number;
  pesoSugerido?: number;
  incrementoKg?: number;
  repsReset?: number;
  repsObjetivoPorSerie?: number[];
  rangoMin: number;
  rangoMax: number;
  todasEnTope: boolean;
}

function resumenCantidad(series: SerieInput[], u: UnidadEjercicio): string {
  const suf = etiquetaUnidadCorta(u);
  const vals = series.map((s) => s.reps);
  const todasIguales = vals.every((v) => v === vals[0]);
  if (todasIguales) return `${series.length} × ${vals[0]} ${suf}`;
  return `${vals.join(' / ')} ${suf}`;
}

export function calcularSugerenciaProgresion(params: {
  grupo: GrupoMuscular | string;
  tipo: TipoEjercicio;
  pesoCorporal: boolean;
  unidad: UnidadEjercicio;
  repsMin: number;
  repsMax: number;
  ultima: { fecha: string; unidad: UnidadEjercicio; series: SerieInput[] } | null;
}): SugerenciaProgresion {
  const { grupo, tipo, pesoCorporal, unidad, ultima } = params;
  const rMin = Math.max(1, Math.round(params.repsMin));
  const rMax = Math.max(rMin, Math.round(params.repsMax));
  const rangoTxt = formatearRango(rMin, rMax);
  const suf = etiquetaUnidadCorta(unidad);

  if (!ultima || ultima.series.length === 0 || ultima.unidad !== unidad) {
    return {
      tipo: 'primera_vez',
      titulo: `Objetivo: ${rangoTxt} ${suf}`,
      detalle: `Aún no tienes un registro previo en ${suf}. Completa tus series dentro del rango **${rangoTxt} ${suf}** con buena técnica y la próxima semana te guiaré para progresar.`,
      pesoActual: 0,
      rangoMin: rMin,
      rangoMax: rMax,
      todasEnTope: false,
    };
  }

  const series = ultima.series;
  const pesoActual = Math.max(...series.map((s) => s.kg));
  const todasEnTope = series.every((s) => s.reps >= rMax);
  const inc = incrementoPesoSugerido(grupo, tipo, pesoCorporal && pesoActual === 0);

  if (todasEnTope) {
    const pesoSugerido = Math.round((pesoActual + inc) * 10) / 10;
    const fueLastreCero = pesoCorporal && pesoActual === 0;
    return {
      tipo: 'subir_peso',
      titulo: fueLastreCero
        ? `¡Tope alcanzado! Agrega +${formatoKg(pesoSugerido)} kg`
        : `¡Tope alcanzado! Sube a ${formatoKg(pesoSugerido)} kg`,
      detalle: fueLastreCero
        ? `La última vez completaste todas las series en **${rMax}+ ${suf}** (${resumenCantidad(series, unidad)}). Puedes activar **+${formatoKg(pesoSugerido)} kg de lastre** y bajar a ==${rMin} ${suf}==, o mantener peso corporal esta semana.`
        : `La última vez lograste el tope (**${rMax} ${suf}**) en todas tus series con **${formatoKg(pesoActual)} kg**. Te sugiero subir **+${formatoKg(inc)} kg** (==${formatoKg(pesoSugerido)} kg × ${rMin} ${suf}==) y volver a escalar, o mantener tu peso actual si prefieres consolidarlo.`,
      pesoActual,
      pesoSugerido,
      incrementoKg: inc,
      repsReset: rMin,
      repsObjetivoPorSerie: series.map(() => rMin),
      rangoMin: rMin,
      rangoMax: rMax,
      todasEnTope: true,
    };
  }

  // Aún dentro del rango: progresar en repeticiones / segundos / metros
  const paso = unidad === 'reps' ? 1 : 5;
  const repsObj = series.map((s) => Math.min(rMax, s.reps + paso));
  const todasIgualesObj = repsObj.every((v) => v === repsObj[0]);
  const etiquetaPeso = pesoActual > 0 ? `${formatoKg(pesoActual)} kg × ` : '';

  const metaCorta = todasIgualesObj
    ? `${etiquetaPeso}${repsObj[0]} ${suf}`
    : `${etiquetaPeso}${repsObj.join(' / ')} ${suf}`;

  const textoAnterior = `${resumenCantidad(series, unidad)}${
    pesoActual > 0 ? ` con **${formatoKg(pesoActual)} kg**` : ''
  }`;

  return {
    tipo: 'subir_reps',
    titulo: `Meta hoy: ${metaCorta}`,
    detalle:
      unidad === 'reps'
        ? `La última vez hiciste **${textoAnterior}**. Intenta sumar ==+1 repetición== hasta llegar a **${rMax} reps** bien hechas en todas tus series (rango ${rangoTxt}).`
        : `La última vez hiciste **${textoAnterior}**. Intenta sumar ==+${paso} ${suf}== hasta completar **${rMax} ${suf}** en todas las series (rango ${rangoTxt}).`,
    pesoActual,
    repsObjetivoPorSerie: repsObj,
    rangoMin: rMin,
    rangoMax: rMax,
    todasEnTope: false,
  };
}

export interface ComparacionSesion {
  tipo: 'mejora' | 'igual' | 'menor' | 'nuevo';
  texto: string;
}

/** Compara lo realizado hoy en un ejercicio frente a su última sesión para el resumen final. */
export function compararConAnterior(
  seriesHoy: SerieInput[],
  ultima: { fecha: string; unidad: UnidadEjercicio; series: SerieInput[] } | null,
  unidad: UnidadEjercicio
): ComparacionSesion {
  if (!ultima || ultima.series.length === 0 || ultima.unidad !== unidad) {
    return { tipo: 'nuevo', texto: 'Primera marca' };
  }
  const suf = etiquetaUnidadCorta(unidad);
  const maxKgHoy = Math.max(...seriesHoy.map((s) => s.kg));
  const maxKgAnt = Math.max(...ultima.series.map((s) => s.kg));
  const totalRepsHoy = seriesHoy.reduce((acc, s) => acc + s.reps, 0);
  const totalRepsAnt = ultima.series.reduce((acc, s) => acc + s.reps, 0);

  if (maxKgHoy > maxKgAnt + 0.01) {
    return {
      tipo: 'mejora',
      texto: `↑ +${formatoKg(maxKgHoy - maxKgAnt)} kg`,
    };
  }
  if (Math.abs(maxKgHoy - maxKgAnt) <= 0.01 && totalRepsHoy > totalRepsAnt) {
    const diff = totalRepsHoy - totalRepsAnt;
    return {
      tipo: 'mejora',
      texto: `↑ +${diff} ${suf} totales`,
    };
  }
  if (Math.abs(maxKgHoy - maxKgAnt) <= 0.01 && totalRepsHoy === totalRepsAnt) {
    return { tipo: 'igual', texto: '= Misma marca' };
  }
  if (maxKgHoy < maxKgAnt - 0.01) {
    return { tipo: 'menor', texto: `${formatoKg(maxKgHoy)} kg (ant. ${formatoKg(maxKgAnt)} kg)` };
  }
  return { tipo: 'menor', texto: `${totalRepsHoy} ${suf} (ant. ${totalRepsAnt})` };
}
