import type { GrupoMuscular } from '@/db/catalogo';
import type { DiaRutina, RutinaEjercicio } from '@/db/repo';
import { DIAS } from './fecha';

export type NivelUsuario = 'principiante' | 'intermedio' | 'avanzado';
export type ObjetivoUsuario = 'hipertrofia' | 'fuerza' | 'salud';

export interface PerfilEntrenamiento {
  nivel: NivelUsuario;
  objetivo: ObjetivoUsuario;
  mostrarRecomendaciones: boolean;
}

export const PERFIL_DEFECTO: PerfilEntrenamiento = {
  nivel: 'intermedio',
  objetivo: 'hipertrofia',
  mostrarRecomendaciones: true,
};

export interface AvisoRutina {
  id: string;
  severidad: 'advertencia' | 'sugerencia' | 'ok';
  titulo: string;
  detalle: string;
}

export interface ResumenMusculoSemanal {
  clave: string;
  nombre: string;
  esPequeno: boolean;
  seriesSemanales: number;
  frecuencia: number;
  dias: number[];
  rangoMin: number;
  rangoMax: number;
  estado: 'bajo' | 'optimo' | 'alto';
  estimuloIndirecto?: string;
}

export interface AnalisisSemanal {
  musculos: ResumenMusculoSemanal[];
  avisos: AvisoRutina[];
  indirectos: string[];
  totalSeriesSemana: number;
  diasActivos: number;
}

/**
 * Grupos funcionales de análisis (separa Bíceps/Tríceps/Antebrazos y Cuádriceps/Isquios/Glúteos/Pantorrillas
 * para dar recomendaciones precisas según la literatura científica).
 */
function categoriaAnalisis(grupo: GrupoMuscular | string, subgrupo: string): {
  clave: string;
  nombre: string;
  esPequeno: boolean;
} {
  if (grupo === 'Pecho') return { clave: 'pecho', nombre: 'Pecho', esPequeno: false };
  if (grupo === 'Espalda') return { clave: 'espalda', nombre: 'Espalda', esPequeno: false };
  if (grupo === 'Hombros') return { clave: 'hombros', nombre: 'Hombros', esPequeno: true };
  if (grupo === 'Brazos') {
    if (subgrupo === 'Tríceps') return { clave: 'triceps', nombre: 'Tríceps', esPequeno: true };
    if (subgrupo === 'Antebrazos') return { clave: 'antebrazos', nombre: 'Antebrazos', esPequeno: true };
    return { clave: 'biceps', nombre: 'Bíceps', esPequeno: true };
  }
  if (grupo === 'Piernas') {
    if (subgrupo === 'Isquios') return { clave: 'isquios', nombre: 'Isquios', esPequeno: false };
    if (subgrupo === 'Glúteos') return { clave: 'gluteos', nombre: 'Glúteos', esPequeno: false };
    if (subgrupo === 'Pantorrillas') return { clave: 'pantorrillas', nombre: 'Pantorrillas', esPequeno: true };
    if (subgrupo === 'Aductores') return { clave: 'aductores', nombre: 'Aductores', esPequeno: true };
    return { clave: 'cuadriceps', nombre: 'Cuádriceps', esPequeno: false };
  }
  if (grupo === 'Core') return { clave: 'core', nombre: 'Core / Abdomen', esPequeno: true };
  if (grupo === 'Pliometría') return { clave: 'pliometria', nombre: 'Pliometría / Potencia', esPequeno: true };
  return { clave: 'otros', nombre: 'Cuerpo completo', esPequeno: false };
}

/**
 * Rangos de series directas semanales basados en meta-análisis (Schoenfeld et al. 2017;
 * Baz-Valle et al. 2022; Pelland et al. 2024) ajustados por nivel y objetivo.
 */
function rangosSemanales(
  perfil: PerfilEntrenamiento,
  esPequeno: boolean
): { min: number; max: number; maxPorSesion: number; maxEjerciciosSesion: number } {
  const tablaGrande: Record<NivelUsuario, Record<ObjetivoUsuario, [number, number]>> = {
    principiante: { hipertrofia: [6, 12], fuerza: [6, 10], salud: [4, 10] },
    intermedio: { hipertrofia: [10, 18], fuerza: [8, 14], salud: [6, 12] },
    avanzado: { hipertrofia: [12, 22], fuerza: [10, 16], salud: [8, 14] },
  };
  const tablaPequeno: Record<NivelUsuario, Record<ObjetivoUsuario, [number, number]>> = {
    principiante: { hipertrofia: [4, 10], fuerza: [3, 8], salud: [3, 8] },
    intermedio: { hipertrofia: [6, 14], fuerza: [4, 10], salud: [4, 10] },
    avanzado: { hipertrofia: [8, 16], fuerza: [6, 12], salud: [6, 12] },
  };

  const [min, max] = esPequeno
    ? tablaPequeno[perfil.nivel][perfil.objetivo]
    : tablaGrande[perfil.nivel][perfil.objetivo];

  const maxPorSesion = esPequeno
    ? perfil.nivel === 'avanzado'
      ? 9
      : 8
    : perfil.nivel === 'avanzado'
      ? 12
      : 10;

  const maxEjerciciosSesion = esPequeno ? 2 : 3;

  return { min, max, maxPorSesion, maxEjerciciosSesion };
}

/**
 * Análisis en vivo para UN SOLO DÍA de rutina (detecta excesos como 4 ejercicios de bíceps,
 * demasiadas series por músculo en una sesión, o sesión excesivamente larga).
 */
export function analizarDiaRutina(
  ejercicios: RutinaEjercicio[],
  perfil: PerfilEntrenamiento
): AvisoRutina[] {
  if (ejercicios.length === 0) return [];

  const avisos: AvisoRutina[] = [];
  const porMusculo = new Map<
    string,
    { nombre: string; esPequeno: boolean; ejercicios: number; series: number }
  >();

  let totalSeries = 0;
  let tienePechoCompuesto = false;
  let tieneEspaldaCompuesto = false;

  for (const ej of ejercicios) {
    const cat = categoriaAnalisis(ej.grupo, ej.subgrupo);
    const s = Math.max(1, ej.series_obj || 3);
    totalSeries += s;
    const prev = porMusculo.get(cat.clave) ?? {
      nombre: cat.nombre,
      esPequeno: cat.esPequeno,
      ejercicios: 0,
      series: 0,
    };
    prev.ejercicios += 1;
    prev.series += s;
    porMusculo.set(cat.clave, prev);

    if (ej.grupo === 'Pecho' && ej.tipo === 'compuesto') tienePechoCompuesto = true;
    if (ej.grupo === 'Espalda' && ej.tipo === 'compuesto') tieneEspaldaCompuesto = true;
  }

  for (const [clave, m] of porMusculo.entries()) {
    if (clave === 'otros') continue;
    const { maxPorSesion, maxEjerciciosSesion } = rangosSemanales(perfil, m.esPequeno);

    // Exceso de ejercicios distintos para un músculo pequeño (ej. 3-4 ejercicios de bíceps en 1 día)
    if (m.esPequeno && m.ejercicios > maxEjerciciosSesion) {
      const notaIndirecta =
        clave === 'biceps' && tieneEspaldaCompuesto
          ? ' Además, tus ejercicios de espalda de hoy ya trabajan el bíceps indirectamente.'
          : clave === 'triceps' && tienePechoCompuesto
            ? ' Además, tus presses de pecho de hoy ya estimulan el tríceps indirectamente.'
            : '';
      avisos.push({
        id: `dia_ej_${clave}`,
        severidad: 'advertencia',
        titulo: `Demasiados ejercicios de ${m.nombre} hoy (${m.ejercicios})`,
        detalle:
          `Para un músculo pequeño como ${m.nombre}, hacer **1–2 ejercicios** bien enfocados (4–8 series) suele rendir mejor que meter ${m.ejercicios} ejercicios (${m.series} series) el mismo día.${notaIndirecta} Si quieres más volumen, repártelo en otro día.`,
      });
    } else if (m.series > maxPorSesion) {
      avisos.push({
        id: `dia_ser_${clave}`,
        severidad: 'advertencia',
        titulo: `Muchas series de ${m.nombre} en una sola sesión (${m.series})`,
        detalle:
          `Superar las **${maxPorSesion} series** para ${m.nombre} en un mismo día suele generar __volumen basura__ (más fatiga sin más ganancia). Conviene mover parte de esas series a un segundo día de la semana.`,
      });
    } else if (!m.esPequeno && m.ejercicios > maxEjerciciosSesion + 1) {
      avisos.push({
        id: `dia_ejg_${clave}`,
        severidad: 'sugerencia',
        titulo: `Varios ejercicios de ${m.nombre} hoy (${m.ejercicios})`,
        detalle:
          `Con **2–3 ejercicios** bien elegidos por sesión suele ser suficiente para cubrir distintos ángulos de ${m.nombre} con alta calidad.`,
      });
    }
  }

  if (totalSeries > 25) {
    avisos.push({
      id: 'dia_total',
      severidad: 'advertencia',
      titulo: `Sesión muy larga (${totalSeries} series totales)`,
      detalle:
        'A partir de ~22–25 series en un mismo entrenamiento la fatiga del sistema nervioso reduce mucho la calidad de los últimos ejercicios. Evalúa recortar series o dividir el día.',
    });
  }

  if (avisos.length === 0) {
    avisos.push({
      id: 'dia_ok',
      severidad: 'ok',
      titulo: `Día bien estructurado (${totalSeries} series)`,
      detalle:
        'La cantidad de ejercicios y series por músculo en esta sesión está dentro de rangos efectivos sin caer en volumen basura.',
    });
  }

  return avisos;
}

/**
 * Análisis semanal completo de toda la rutina activa (frecuencia, volumen semanal,
 * recuperación < 48h, balance muscular y mención de estímulo indirecto).
 */
export function analizarRutinaSemanal(
  dias: DiaRutina[],
  ejerciciosPorDia: Record<number, RutinaEjercicio[]>,
  perfil: PerfilEntrenamiento
): AnalisisSemanal {
  const diasActivosLista = dias.filter((d) => d.activo === 1).map((d) => d.dia);
  const avisos: AvisoRutina[] = [];
  const indirectos: string[] = [];

  const mapa = new Map<
    string,
    {
      nombre: string;
      esPequeno: boolean;
      series: number;
      diasSet: Set<number>;
      maxEnUnDia: number;
      maxEjEnUnDia: number;
    }
  >();

  let totalSeriesSemana = 0;
  let seriesPechoComp = 0;
  let seriesEspaldaComp = 0;
  let seriesEmpuje = 0;
  let seriesTraccion = 0;
  let tienePierna = false;
  let tieneSuperior = false;

  for (const dia of diasActivosLista) {
    const lista = ejerciciosPorDia[dia] ?? [];
    const seriesDiaPorCat = new Map<string, { series: number; ejercicios: number }>();

    for (const ej of lista) {
      const cat = categoriaAnalisis(ej.grupo, ej.subgrupo);
      const s = Math.max(1, ej.series_obj || 3);
      totalSeriesSemana += s;

      if (ej.grupo === 'Piernas') tienePierna = true;
      if (['Pecho', 'Espalda', 'Hombros', 'Brazos'].includes(ej.grupo)) tieneSuperior = true;
      if (ej.grupo === 'Pecho' && ej.tipo === 'compuesto') seriesPechoComp += s;
      if (ej.grupo === 'Espalda' && ej.tipo === 'compuesto') seriesEspaldaComp += s;
      if (ej.grupo === 'Pecho' || (ej.grupo === 'Hombros' && ej.subgrupo !== 'Deltoides posterior')) {
        seriesEmpuje += s;
      }
      if (ej.grupo === 'Espalda' || ej.subgrupo === 'Deltoides posterior') {
        seriesTraccion += s;
      }

      const prev = mapa.get(cat.clave) ?? {
        nombre: cat.nombre,
        esPequeno: cat.esPequeno,
        series: 0,
        diasSet: new Set<number>(),
        maxEnUnDia: 0,
        maxEjEnUnDia: 0,
      };
      prev.series += s;
      prev.diasSet.add(dia);
      mapa.set(cat.clave, prev);

      const dPrev = seriesDiaPorCat.get(cat.clave) ?? { series: 0, ejercicios: 0 };
      dPrev.series += s;
      dPrev.ejercicios += 1;
      seriesDiaPorCat.set(cat.clave, dPrev);
    }

    for (const [clave, dStat] of seriesDiaPorCat.entries()) {
      const entry = mapa.get(clave)!;
      if (dStat.series > entry.maxEnUnDia) entry.maxEnUnDia = dStat.series;
      if (dStat.ejercicios > entry.maxEjEnUnDia) entry.maxEjEnUnDia = dStat.ejercicios;
    }
  }

  const musculos: ResumenMusculoSemanal[] = [];

  for (const [clave, m] of mapa.entries()) {
    if (clave === 'otros') continue;
    const diasOrdenados = Array.from(m.diasSet).sort((a, b) => a - b);
    const freq = diasOrdenados.length;
    const { min, max, maxPorSesion, maxEjerciciosSesion } = rangosSemanales(perfil, m.esPequeno);

    const estado: 'bajo' | 'optimo' | 'alto' =
      m.series < min ? 'bajo' : m.series > max ? 'alto' : 'optimo';

    let estimuloIndirecto: string | undefined;
    if (clave === 'triceps' && seriesPechoComp > 0) {
      estimuloIndirecto = `+ trabajo indirecto desde Pecho (${seriesPechoComp} series compuestas)`;
    } else if (clave === 'biceps' && seriesEspaldaComp > 0) {
      estimuloIndirecto = `+ trabajo indirecto desde Espalda (${seriesEspaldaComp} series compuestas)`;
    } else if (clave === 'hombros' && (seriesPechoComp > 0 || seriesEspaldaComp > 0)) {
      estimuloIndirecto = '+ trabajo indirecto desde Pecho (deltoides ant.) y Espalda (post.)';
    }

    musculos.push({
      clave,
      nombre: m.nombre,
      esPequeno: m.esPequeno,
      seriesSemanales: m.series,
      frecuencia: freq,
      dias: diasOrdenados,
      rangoMin: min,
      rangoMax: max,
      estado,
      estimuloIndirecto,
    });

    // 1. Días consecutivos del mismo músculo (< 48h de descanso, incluyendo Domingo -> Lunes)
    for (let i = 0; i < diasOrdenados.length; i++) {
      const d1 = diasOrdenados[i];
      const d2 = diasOrdenados[(i + 1) % diasOrdenados.length];
      if (diasOrdenados.length > 1 && (d2 === d1 + 1 || (d1 === 7 && d2 === 1))) {
        avisos.push({
          id: `cons_${clave}_${d1}`,
          severidad: 'advertencia',
          titulo: `${m.nombre} en días seguidos (${DIAS[d1 - 1]} y ${DIAS[d2 - 1]})`,
          detalle:
            `Entrenar **${m.nombre}** sin al menos __48 horas de descanso__ puede impedir que se recupere bien y bajar tu rendimiento en la segunda sesión.`,
        });
        break;
      }
    }

    // 2. Exceso en un solo día (ej. 4 ejercicios de bíceps o >10 series en frecuencia 1)
    if (m.esPequeno && m.maxEjEnUnDia > maxEjerciciosSesion) {
      avisos.push({
        id: `maxej_${clave}`,
        severidad: 'advertencia',
        titulo: `Muchos ejercicios de ${m.nombre} en un solo día (${m.maxEjEnUnDia})`,
        detalle:
          `Tienes ${m.maxEjEnUnDia} ejercicios de **${m.nombre}** concentrados en una sola sesión. Lo más efectivo para músculos pequeños es **1–2 ejercicios por día** y, si necesitas más series, trabajarlo **2 veces por semana**.`,
      });
    } else if (freq === 1 && m.series >= maxPorSesion + 1) {
      avisos.push({
        id: `freq1_${clave}`,
        severidad: 'sugerencia',
        titulo: `${m.nombre}: ${m.series} series en 1 solo día (Frecuencia 1)`,
        detalle:
          `Según la evidencia (Schoenfeld et al.), cuando superas ~10 series semanales conviene ==dividir ${m.nombre} en 2 días por semana== (ej. ${Math.ceil(m.series / 2)} + ${Math.floor(m.series / 2)} series) para que cada serie tenga mayor calidad y menos fatiga.`,
      });
    } else if (!m.esPequeno && freq === 1 && perfil.objetivo === 'hipertrofia' && diasActivosLista.length >= 3) {
      avisos.push({
        id: `freq1_sug_${clave}`,
        severidad: 'sugerencia',
        titulo: `${m.nombre} se trabaja solo 1 vez por semana`,
        detalle:
          `Frecuencia 1 sirve, pero entrenar **${m.nombre} 2 veces por semana** suele optimizar la síntesis proteica y el progreso de cargas.`,
      });
    }

    // 3. Volumen semanal muy alto o muy bajo
    if (estado === 'alto') {
      avisos.push({
        id: `alto_${clave}`,
        severidad: 'advertencia',
        titulo: `Volumen semanal alto en ${m.nombre} (${m.series} series)`,
        detalle:
          `Para tu perfil (${perfil.nivel} · ${perfil.objetivo}), el rango recomendado para ${m.nombre} es **${min}–${max} series directas/semana**. Más allá aumenta el riesgo de fatiga acumulada.`,
      });
    } else if (estado === 'bajo') {
      avisos.push({
        id: `bajo_${clave}`,
        severidad: 'sugerencia',
        titulo: `Volumen semanal bajo en ${m.nombre} (${m.series} series)`,
        detalle:
          `Para progresar bien en tu perfil se sugieren **${min}–${max} series directas/semana** en ${m.nombre} (actualmente tienes ${m.series}).`,
      });
    }
  }

  // 4. Balance muscular (Empuje vs Tracción, Cuádriceps vs Isquios)
  if (seriesEmpuje >= 6 && seriesTraccion === 0) {
    avisos.push({
      id: 'bal_traccion',
      severidad: 'advertencia',
      titulo: 'Falta trabajo de Espalda / Tracción',
      detalle:
        'Tienes varias series de empuje (pecho/hombros) pero **0 series de espalda**. Equilibrar empuje y tracción protege tus hombros y postura.',
    });
  } else if (seriesEmpuje > 0 && seriesTraccion > 0 && seriesEmpuje > seriesTraccion * 2) {
    avisos.push({
      id: 'bal_empuje_trac',
      severidad: 'sugerencia',
      titulo: 'Mucho más Empuje que Tracción',
      detalle:
        `Haces **${seriesEmpuje} series** de empuje vs. **${seriesTraccion}** de espalda/tracción. Intenta acercarte a una relación **1:1** para cuidar los hombros.`,
    });
  }

  const quad = mapa.get('cuadriceps')?.series ?? 0;
  const isq = mapa.get('isquios')?.series ?? 0;
  if (quad >= 6 && isq === 0) {
    avisos.push({
      id: 'bal_isquios',
      severidad: 'sugerencia',
      titulo: 'Falta trabajo directo de Isquios',
      detalle:
        'Tienes cuádriceps en tu rutina pero **0 ejercicios enfocados en isquios** (como Peso muerto rumano o Curl femoral). Equilibrarlos cuida tus rodillas.',
    });
  }

  if (tieneSuperior && !tienePierna && diasActivosLista.length >= 2) {
    avisos.push({
      id: 'bal_piernas',
      severidad: 'sugerencia',
      titulo: 'No tienes días de Piernas en tu rutina',
      detalle: 'Recuerda incluir al menos 1–2 sesiones con piernas para un desarrollo equilibrado.',
    });
  }

  // 5. Notas aparte de estímulo indirecto
  if (seriesPechoComp > 0) {
    indirectos.push(
      `• **Tríceps y Hombro anterior:** ya reciben estímulo indirecto de tus **${seriesPechoComp} series** compuestas de pecho (presses y fondos). No hace falta saturarlos con 3–4 ejercicios aislados extra.`
    );
  }
  if (seriesEspaldaComp > 0) {
    indirectos.push(
      `• **Bíceps y Deltoides posterior:** ya trabajan de forma indirecta en tus **${seriesEspaldaComp} series** de remos, dominadas y jalones.`
    );
  }

  // Ordenar: advertencias primero, luego sugerencias
  avisos.sort((a, b) => (a.severidad === b.severidad ? 0 : a.severidad === 'advertencia' ? -1 : 1));
  musculos.sort((a, b) => b.seriesSemanales - a.seriesSemanales);

  return {
    musculos,
    avisos,
    indirectos,
    totalSeriesSemana,
    diasActivos: diasActivosLista.length,
  };
}

export const FUNDAMENTOS_CIENTIFICOS =
  '• ==Frecuencia semanal (Schoenfeld et al., 2016 y 2019)==: entrenar cada grupo muscular **2 veces por semana** suele rendir mejor que 1 vez cuando el volumen supera ~8–10 series semanales, porque reparte el trabajo con mayor calidad y menos fatiga.\n' +
  '• ==Volumen semanal óptimo (Schoenfeld et al., 2017; Baz-Valle et al., 2022)==: la mayoría de las personas progresa al máximo entre **10 y 20 series directas/semana** en músculos grandes (6–12 en principiantes) y **6 a 14 series** en músculos pequeños.\n' +
  '• ==Límite por sesión / "Volumen basura" (Pelland et al., 2024)==: acumular más de **8–12 series** (o 3–4 ejercicios distintos en músculos pequeños como bíceps/tríceps) en un solo día genera rendimientos decrecientes y fatiga innecesaria.\n' +
  '• ==Estímulo indirecto==: los ejercicios compuestos (press banca, remos, dominadas, sentadillas) ya estimulan significativamente **tríceps, bíceps, hombros y core**, por lo que necesitan menos trabajo aislado.\n' +
  '• ==Recuperación==: dejar al menos __48 horas__ entre sesiones del mismo grupo muscular permite recuperar el tejido y rendir más en la siguiente sesión.';
