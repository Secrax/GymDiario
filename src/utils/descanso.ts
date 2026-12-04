import type { TipoEjercicio } from '@/db/catalogo';
import type { ObjetivoUsuario } from './analisisRutina';

export interface InfoDescanso {
  rangoTexto: string;
  segundosDefecto: number;
  etiquetaObjetivo: string;
  nota: string;
}

/**
 * Tiempos de descanso respaldados por evidencia (Schoenfeld et al., 2016; Grgic et al., 2018; NSCA)
 * según el objetivo elegido y si el ejercicio es compuesto o de aislamiento.
 */
export function descansoRecomendado(
  objetivo: ObjetivoUsuario,
  tipo: TipoEjercicio | string
): InfoDescanso {
  const esCompuesto = tipo === 'compuesto';

  if (objetivo === 'fuerza') {
    return esCompuesto
      ? {
          rangoTexto: '3–5 min',
          segundosDefecto: 240,
          etiquetaObjetivo: 'Fuerza',
          nota: 'Descanso largo para recuperar ATP y sistema nervioso en cargas pesadas.',
        }
      : {
          rangoTexto: '2–3 min',
          segundosDefecto: 150,
          etiquetaObjetivo: 'Fuerza',
          nota: 'Suficiente para mantener alta calidad técnica en accesorios.',
        };
  }

  if (objetivo === 'salud') {
    return esCompuesto
      ? {
          rangoTexto: '1–2 min',
          segundosDefecto: 90,
          etiquetaObjetivo: 'Salud',
          nota: 'Buen equilibrio entre recuperación y ritmo cardiovascular.',
        }
      : {
          rangoTexto: '60–90 seg',
          segundosDefecto: 75,
          etiquetaObjetivo: 'Salud',
          nota: 'Mantiene la sesión ágil y constante.',
        };
  }

  // Hipertrofia (defecto)
  return esCompuesto
    ? {
        rangoTexto: '2–3 min',
        segundosDefecto: 150,
        etiquetaObjetivo: 'Hipertrofia',
        nota: 'Permite recuperar fuerza para sostener más repeticiones efectivas en compuestos.',
      }
    : {
        rangoTexto: '1–2 min',
        segundosDefecto: 90,
        etiquetaObjetivo: 'Hipertrofia',
        nota: 'En ejercicios de aislamiento el músculo se recupera más rápido.',
      };
}

export function formatoReloj(segundos: number): string {
  const s = Math.max(0, Math.floor(segundos));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}
