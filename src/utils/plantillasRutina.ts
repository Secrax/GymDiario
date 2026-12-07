import type { UnidadEjercicio } from '@/db/catalogo';

export interface EjercicioPlantilla {
  nombre: string;
  series: number;
  repsMin: number;
  repsMax: number;
  unidad?: UnidadEjercicio;
}

export interface DiaPlantilla {
  dia: number; // 1 = lunes ... 7 = domingo
  nombre: string;
  ejercicios: EjercicioPlantilla[];
}

export interface PlantillaRutina {
  id: string;
  titulo: string;
  subtitulo: string;
  nivel: string;
  descripcion: string;
  dias: DiaPlantilla[];
}

export const PLANTILLAS_RUTINA: PlantillaRutina[] = [
  {
    id: 'fullbody_3',
    titulo: 'Full Body · 3 días',
    subtitulo: 'Lunes · Miércoles · Viernes',
    nivel: 'Principiante / Intermedio',
    descripcion:
      'Trabaja todo el cuerpo 3 veces por semana con ejercicios compuestos y 48 h de recuperación entre sesiones. Ideal si entrenas 3 días.',
    dias: [
      {
        dia: 1,
        nombre: 'Full Body A',
        ejercicios: [
          { nombre: 'Sentadilla con barra', series: 3, repsMin: 6, repsMax: 8 },
          { nombre: 'Press banca con barra', series: 3, repsMin: 6, repsMax: 10 },
          { nombre: 'Jalón al pecho', series: 3, repsMin: 8, repsMax: 12 },
          { nombre: 'Elevaciones laterales con mancuernas', series: 3, repsMin: 12, repsMax: 15 },
          { nombre: 'Curl con mancuernas', series: 2, repsMin: 10, repsMax: 12 },
          { nombre: 'Plancha', series: 3, repsMin: 30, repsMax: 60, unidad: 'tiempo' },
        ],
      },
      {
        dia: 3,
        nombre: 'Full Body B',
        ejercicios: [
          { nombre: 'Peso muerto rumano', series: 3, repsMin: 6, repsMax: 10 },
          { nombre: 'Press inclinado con mancuernas', series: 3, repsMin: 8, repsMax: 12 },
          { nombre: 'Remo Gironda (en polea baja)', series: 3, repsMin: 8, repsMax: 12 },
          { nombre: 'Press militar con mancuernas', series: 3, repsMin: 8, repsMax: 10 },
          { nombre: 'Extensión de tríceps con cuerda', series: 2, repsMin: 10, repsMax: 15 },
          { nombre: 'Elevación de talones de pie', series: 3, repsMin: 10, repsMax: 15 },
        ],
      },
      {
        dia: 5,
        nombre: 'Full Body C',
        ejercicios: [
          { nombre: 'Prensa de piernas', series: 3, repsMin: 8, repsMax: 12 },
          { nombre: 'Curl femoral sentado', series: 3, repsMin: 10, repsMax: 12 },
          { nombre: 'Press en máquina (pecho)', series: 3, repsMin: 8, repsMax: 12 },
          { nombre: 'Remo con mancuerna a una mano', series: 3, repsMin: 8, repsMax: 12 },
          { nombre: 'Face pull', series: 3, repsMin: 12, repsMax: 15 },
          { nombre: 'Crunch en polea', series: 3, repsMin: 10, repsMax: 15 },
        ],
      },
    ],
  },
  {
    id: 'torso_pierna_4',
    titulo: 'Torso / Pierna · 4 días',
    subtitulo: 'Lun · Mar · Jue · Vie',
    nivel: 'Intermedio (Frecuencia 2)',
    descripcion:
      'División clásica respaldada por evidencia: entrena cada grupo muscular 2 veces por semana con excelente recuperación y equilibrio entre empuje, tracción y piernas.',
    dias: [
      {
        dia: 1,
        nombre: 'Torso A (Fuerza / Empuje)',
        ejercicios: [
          { nombre: 'Press banca con barra', series: 4, repsMin: 6, repsMax: 8 },
          { nombre: 'Remo con barra', series: 4, repsMin: 6, repsMax: 10 },
          { nombre: 'Press inclinado con mancuernas', series: 3, repsMin: 8, repsMax: 12 },
          { nombre: 'Jalón al pecho', series: 3, repsMin: 8, repsMax: 12 },
          { nombre: 'Elevaciones laterales con mancuernas', series: 3, repsMin: 12, repsMax: 15 },
          { nombre: 'Extensión de tríceps con cuerda', series: 3, repsMin: 10, repsMax: 14 },
        ],
      },
      {
        dia: 2,
        nombre: 'Pierna A (Cuádriceps)',
        ejercicios: [
          { nombre: 'Sentadilla con barra', series: 4, repsMin: 6, repsMax: 8 },
          { nombre: 'Peso muerto rumano', series: 3, repsMin: 8, repsMax: 10 },
          { nombre: 'Prensa de piernas', series: 3, repsMin: 10, repsMax: 12 },
          { nombre: 'Extensión de cuádriceps', series: 3, repsMin: 10, repsMax: 15 },
          { nombre: 'Elevación de talones de pie', series: 3, repsMin: 10, repsMax: 15 },
          { nombre: 'Plancha', series: 3, repsMin: 40, repsMax: 60, unidad: 'tiempo' },
        ],
      },
      {
        dia: 4,
        nombre: 'Torso B (Hipertrofia / Tracción)',
        ejercicios: [
          { nombre: 'Dominadas', series: 3, repsMin: 6, repsMax: 10 },
          { nombre: 'Press militar con mancuernas', series: 3, repsMin: 8, repsMax: 10 },
          { nombre: 'Remo Gironda unilateral', series: 3, repsMin: 8, repsMax: 12 },
          { nombre: 'Cruce de poleas', series: 3, repsMin: 10, repsMax: 15 },
          { nombre: 'Face pull', series: 3, repsMin: 12, repsMax: 15 },
          { nombre: 'Curl con barra Z', series: 3, repsMin: 8, repsMax: 12 },
        ],
      },
      {
        dia: 5,
        nombre: 'Pierna B (Isquios y Glúteos)',
        ejercicios: [
          { nombre: 'Hip thrust con barra', series: 4, repsMin: 8, repsMax: 12 },
          { nombre: 'Sentadilla búlgara', series: 3, repsMin: 8, repsMax: 10 },
          { nombre: 'Curl femoral sentado', series: 3, repsMin: 10, repsMax: 14 },
          { nombre: 'Aductores en máquina', series: 3, repsMin: 12, repsMax: 15 },
          { nombre: 'Elevación de talones sentado', series: 3, repsMin: 12, repsMax: 16 },
          { nombre: 'Elevación de piernas colgado', series: 3, repsMin: 8, repsMax: 12 },
        ],
      },
    ],
  },
  {
    id: 'ppl_6',
    titulo: 'Empuje / Tirón / Pierna (PPL) · 6 días',
    subtitulo: 'Lunes a Sábado (Descanso Domingo)',
    nivel: 'Intermedio / Avanzado',
    descripcion:
      'Sesiones enfocadas y eficientes con Frecuencia 2 real en todo el cuerpo, evitando acumular volumen basura en un solo día.',
    dias: [
      {
        dia: 1,
        nombre: 'Empuje A (Pecho · Hombro · Tríceps)',
        ejercicios: [
          { nombre: 'Press banca con barra', series: 3, repsMin: 6, repsMax: 8 },
          { nombre: 'Press inclinado con mancuernas', series: 3, repsMin: 8, repsMax: 12 },
          { nombre: 'Elevaciones laterales con mancuernas', series: 3, repsMin: 12, repsMax: 15 },
          { nombre: 'Cruce de poleas', series: 2, repsMin: 12, repsMax: 15 },
          { nombre: 'Extensión de tríceps con cuerda', series: 3, repsMin: 10, repsMax: 14 },
        ],
      },
      {
        dia: 2,
        nombre: 'Tirón A (Espalda · Deltoides post. · Bíceps)',
        ejercicios: [
          { nombre: 'Jalón al pecho', series: 3, repsMin: 8, repsMax: 12 },
          { nombre: 'Remo con barra', series: 3, repsMin: 6, repsMax: 10 },
          { nombre: 'Remo Gironda unilateral', series: 3, repsMin: 8, repsMax: 12 },
          { nombre: 'Face pull', series: 3, repsMin: 12, repsMax: 15 },
          { nombre: 'Curl con barra Z', series: 3, repsMin: 8, repsMax: 12 },
        ],
      },
      {
        dia: 3,
        nombre: 'Piernas A (Cuádriceps)',
        ejercicios: [
          { nombre: 'Sentadilla con barra', series: 3, repsMin: 6, repsMax: 8 },
          { nombre: 'Prensa de piernas', series: 3, repsMin: 10, repsMax: 12 },
          { nombre: 'Curl femoral sentado', series: 3, repsMin: 10, repsMax: 14 },
          { nombre: 'Extensión de cuádriceps', series: 3, repsMin: 12, repsMax: 15 },
          { nombre: 'Elevación de talones de pie', series: 3, repsMin: 10, repsMax: 15 },
        ],
      },
      {
        dia: 4,
        nombre: 'Empuje B (Hombro · Pecho · Tríceps)',
        ejercicios: [
          { nombre: 'Press militar con mancuernas', series: 3, repsMin: 6, repsMax: 10 },
          { nombre: 'Press banca con mancuernas', series: 3, repsMin: 8, repsMax: 12 },
          { nombre: 'Aperturas en máquina (pec deck)', series: 3, repsMin: 10, repsMax: 15 },
          { nombre: 'Elevaciones laterales en polea', series: 3, repsMin: 12, repsMax: 16 },
          { nombre: 'Extensión sobre la cabeza en polea', series: 3, repsMin: 10, repsMax: 14 },
        ],
      },
      {
        dia: 5,
        nombre: 'Tirón B (Espalda · Bíceps · Antebrazos)',
        ejercicios: [
          { nombre: 'Dominadas', series: 3, repsMin: 6, repsMax: 10 },
          { nombre: 'Remo en máquina', series: 3, repsMin: 8, repsMax: 12 },
          { nombre: 'Pullover en polea', series: 3, repsMin: 10, repsMax: 14 },
          { nombre: 'Pájaros en máquina (reverse pec deck)', series: 3, repsMin: 12, repsMax: 15 },
          { nombre: 'Curl martillo', series: 3, repsMin: 10, repsMax: 14 },
        ],
      },
      {
        dia: 6,
        nombre: 'Piernas B (Glúteos · Isquios · Core)',
        ejercicios: [
          { nombre: 'Peso muerto rumano', series: 3, repsMin: 6, repsMax: 10 },
          { nombre: 'Hip thrust con barra', series: 3, repsMin: 8, repsMax: 12 },
          { nombre: 'Sentadilla búlgara', series: 3, repsMin: 8, repsMax: 10 },
          { nombre: 'Curl femoral acostado', series: 3, repsMin: 10, repsMax: 14 },
          { nombre: 'Elevación de talones sentado', series: 3, repsMin: 12, repsMax: 16 },
          { nombre: 'Crunch en polea', series: 3, repsMin: 10, repsMax: 15 },
        ],
      },
    ],
  },
];
