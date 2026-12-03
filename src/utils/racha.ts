import { aISO, desdeISO, diaSemana, hoyISO, inicioSemana, sumarDias } from './fecha';

export interface EstadisticasRacha {
  totalSesiones: number;
  diasUnicos: number;
  estaSemana: number;
  metaEstaSemana: number;
  esteMes: number;
  rachaActual: number;
  rachaMaxima: number;
  semanasRacha: number;
}

/**
 * Calcula la racha basada en la rutina semanal (con compensación semanal):
 * - Los días de descanso (fuera de tu rutina) nunca cortan la racha.
 * - Si faltas a un día fijo pero vas otro día de la misma semana para compensar, la racha sigue viva.
 * - Los días extra también suman días entrenados a la racha.
 * - Si aún no hay días fijos configurados, usa días consecutivos tradicionales.
 */
export function calcularRacha(
  fechasUnicasAsc: string[],
  totalSesiones: number,
  diasActivos: number[] = [],
  fechaInicio?: string
): EstadisticasRacha {
  const hoy = new Date();
  const hoySinHora = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  const hoyStr = hoyISO();
  const ayerStr = aISO(sumarDias(hoySinHora, -1));
  const lunActual = inicioSemana(hoySinHora);
  const lunStr = aISO(lunActual);
  const mesPrefijo = hoyStr.slice(0, 7);

  const setFechas = new Set(fechasUnicasAsc);
  const setActivos = new Set(diasActivos);

  let estaSemana = 0;
  let esteMes = 0;
  for (const f of fechasUnicasAsc) {
    if (f >= lunStr && f <= hoyStr) estaSemana++;
    if (f.startsWith(mesPrefijo)) esteMes++;
  }

  // Fallback si el usuario aún no activó días fijos en su rutina
  if (setActivos.size === 0) {
    let rachaActual = 0;
    let cursor = setFechas.has(hoyStr)
      ? hoySinHora
      : setFechas.has(ayerStr)
        ? sumarDias(hoySinHora, -1)
        : null;
    while (cursor && setFechas.has(aISO(cursor))) {
      rachaActual++;
      cursor = sumarDias(cursor, -1);
    }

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
      metaEstaSemana: 0,
      esteMes,
      rachaActual,
      rachaMaxima,
      semanasRacha: 0,
    };
  }

  // Determinar inicio efectivo (el menor entre fechaInicio y la primera sesión)
  let inicioStr = fechaInicio || hoyStr;
  if (fechasUnicasAsc.length > 0 && fechasUnicasAsc[0] < inicioStr) {
    inicioStr = fechasUnicasAsc[0];
  }
  if (inicioStr > hoyStr) inicioStr = hoyStr;

  let cursorLun = inicioSemana(desdeISO(inicioStr));
  let corrida = 0;
  let semanasCorrida = 0;
  let rachaMaxima = 0;
  let rachaActual = 0;
  let semanasRacha = 0;
  let metaEstaSemana = setActivos.size;

  while (aISO(cursorLun) <= lunStr) {
    const esSemanaActual = aISO(cursorLun) === lunStr;
    let metaSemana = 0;
    let hechosSemana = 0;
    let diasRestantes = 0;

    for (let i = 0; i < 7; i++) {
      const d = sumarDias(cursorLun, i);
      const iso = aISO(d);
      const entreno = setFechas.has(iso);
      if (entreno && iso <= hoyStr) hechosSemana++;
      if (iso >= inicioStr && setActivos.has(diaSemana(d))) metaSemana++;
      if (esSemanaActual && iso >= hoyStr && !entreno) diasRestantes++;
    }

    if (!esSemanaActual) {
      if (metaSemana === 0 || hechosSemana >= metaSemana) {
        corrida += hechosSemana;
        if (metaSemana > 0) semanasCorrida += 1;
        if (corrida > rachaMaxima) rachaMaxima = corrida;
      } else {
        corrida = 0;
        semanasCorrida = 0;
      }
    } else {
      metaEstaSemana = metaSemana;
      const puedeCumplir = hechosSemana + diasRestantes >= metaSemana;
      if (puedeCumplir) {
        rachaActual = corrida + hechosSemana;
        semanasRacha = semanasCorrida + (metaSemana > 0 && hechosSemana >= metaSemana ? 1 : 0);
        if (rachaActual > rachaMaxima) rachaMaxima = rachaActual;
      } else {
        // Ya no alcanza a completar los días de rutina de esta semana
        rachaActual = 0;
        semanasRacha = 0;
      }
    }

    cursorLun = sumarDias(cursorLun, 7);
  }

  return {
    totalSesiones,
    diasUnicos: fechasUnicasAsc.length,
    estaSemana,
    metaEstaSemana,
    esteMes,
    rachaActual,
    rachaMaxima,
    semanasRacha,
  };
}
