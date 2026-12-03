import { aISO, desdeISO, hoyISO, inicioSemana, sumarDias } from './fecha';

export interface EstadisticasRacha {
  totalSesiones: number;
  diasUnicos: number;
  estaSemana: number;
  esteMes: number;
  rachaActual: number;
  rachaMaxima: number;
}

/**
 * Calcula rachas de días consecutivos entrenados (o si entrenó hoy/ayer)
 * y conteos de la semana y mes actuales.
 */
export function calcularRacha(fechasUnicasAsc: string[], totalSesiones: number): EstadisticasRacha {
  const hoy = new Date();
  const hoyStr = hoyISO();
  const ayerStr = aISO(sumarDias(hoy, -1));
  const lunStr = aISO(inicioSemana(hoy));
  const mesPrefijo = hoyStr.slice(0, 7);

  const setFechas = new Set(fechasUnicasAsc);

  let estaSemana = 0;
  let esteMes = 0;
  for (const f of fechasUnicasAsc) {
    if (f >= lunStr && f <= hoyStr) estaSemana++;
    if (f.startsWith(mesPrefijo)) esteMes++;
  }

  // Racha actual: días seguidos terminando hoy o ayer
  let rachaActual = 0;
  let cursor = setFechas.has(hoyStr) ? hoy : setFechas.has(ayerStr) ? sumarDias(hoy, -1) : null;
  while (cursor && setFechas.has(aISO(cursor))) {
    rachaActual++;
    cursor = sumarDias(cursor, -1);
  }

  // Racha máxima histórica
  let rachaMaxima = 0;
  let corrida = 0;
  let anterior: Date | null = null;
  for (const f of fechasUnicasAsc) {
    const d = desdeISO(f);
    if (anterior) {
      const diff = Math.round((d.getTime() - anterior.getTime()) / 86400000);
      corrida = diff === 1 ? corrida + 1 : 1;
    } else {
      corrida = 1;
    }
    if (corrida > rachaMaxima) rachaMaxima = corrida;
    anterior = d;
  }

  return {
    totalSesiones,
    diasUnicos: fechasUnicasAsc.length,
    estaSemana,
    esteMes,
    rachaActual,
    rachaMaxima,
  };
}
