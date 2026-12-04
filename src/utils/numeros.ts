import type { UnidadEjercicio } from '@/db/catalogo';

/** Formatea números al estilo chileno: coma decimal y punto de miles. */
export function formatoNum(n: number, decimales = 1) {
  const fijo = Number.isInteger(n) ? n.toFixed(0) : n.toFixed(decimales);
  const [ent, dec] = fijo.split('.');
  const miles = ent.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return dec && Number(dec) !== 0 ? `${miles},${dec.replace(/0+$/, '')}` : miles;
}

export function formatoKg(n: number) {
  return `${formatoNum(n, 2)} kg`;
}

/** Formatea segundos a formato legible: "45 seg" o "1:30 min" */
export function formatoTiempoSeg(seg: number) {
  const s = Math.max(0, Math.round(seg));
  if (s < 60) return `${s} seg`;
  const m = Math.floor(s / 60);
  const r = s % 60;
  return r === 0 ? `${m} min` : `${m}:${String(r).padStart(2, '0')} min`;
}

export function sufijoUnidad(unidad: UnidadEjercicio = 'reps') {
  if (unidad === 'tiempo') return 'seg';
  if (unidad === 'metros') return 'm';
  return 'reps';
}

export function nombreColumnaUnidad(unidad: UnidadEjercicio = 'reps') {
  if (unidad === 'tiempo') return 'Tiempo (seg)';
  if (unidad === 'metros') return 'Distancia (m)';
  return 'Repeticiones';
}

export function formatoValorUnidad(valor: number, unidad: UnidadEjercicio = 'reps') {
  if (unidad === 'tiempo') return formatoTiempoSeg(valor);
  if (unidad === 'metros') return `${formatoNum(valor, 1)} m`;
  return `${valor} reps`;
}

/** Formatea el peso de una serie considerando si el ejercicio es de peso corporal. */
export function formatoPesoSerie(kg: number, pesoCorporal: boolean | number) {
  if (pesoCorporal) {
    return kg > 0 ? `Corporal +${formatoNum(kg, 2)} kg` : 'Peso corporal';
  }
  return formatoKg(kg);
}

/** Versión compacta para resúmenes (ej: "60×10", "Corp.×45s", "40×30m"). */
export function formatoSerieCorta(
  kg: number,
  valor: number,
  pesoCorporal: boolean | number,
  unidad: UnidadEjercicio = 'reps'
) {
  const suf = unidad === 'tiempo' ? 's' : unidad === 'metros' ? 'm' : '';
  if (pesoCorporal) {
    return kg > 0 ? `+${numATexto(kg)}×${valor}${suf}` : `Corp.×${valor}${suf}`;
  }
  return `${numATexto(kg)}×${valor}${suf}`;
}

/** Acepta "62,5" o "62.5". Devuelve NaN si no es válido. */
export function parseNum(texto: string) {
  const t = texto.trim().replace(',', '.');
  if (t === '') return NaN;
  return Number(t);
}

/** Texto de input: número -> "62,5" */
export function numATexto(n: number | null | undefined) {
  if (n === null || n === undefined || Number.isNaN(n)) return '';
  return String(n).replace('.', ',');
}
