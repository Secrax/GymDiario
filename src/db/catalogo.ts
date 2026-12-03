export type GrupoMuscular =
  | 'Pecho'
  | 'Espalda'
  | 'Hombros'
  | 'Bíceps'
  | 'Tríceps'
  | 'Piernas'
  | 'Glúteos'
  | 'Pantorrillas'
  | 'Core'
  | 'Otros';

export const GRUPOS: GrupoMuscular[] = [
  'Pecho',
  'Espalda',
  'Hombros',
  'Bíceps',
  'Tríceps',
  'Piernas',
  'Glúteos',
  'Pantorrillas',
  'Core',
  'Otros',
];

/** compuesto = multiarticular (clave para sobrecarga progresiva); aislamiento = monoarticular */
export type TipoEjercicio = 'compuesto' | 'aislamiento';

type Item = [nombre: string, grupo: GrupoMuscular, tipo: TipoEjercicio];

export const CATALOGO: Item[] = [
  // Pecho
  ['Press banca con barra', 'Pecho', 'compuesto'],
  ['Press banca con mancuernas', 'Pecho', 'compuesto'],
  ['Press inclinado con barra', 'Pecho', 'compuesto'],
  ['Press inclinado con mancuernas', 'Pecho', 'compuesto'],
  ['Press declinado con barra', 'Pecho', 'compuesto'],
  ['Press en máquina (pecho)', 'Pecho', 'compuesto'],
  ['Fondos en paralelas (pecho)', 'Pecho', 'compuesto'],
  ['Flexiones de brazos', 'Pecho', 'compuesto'],
  ['Aperturas con mancuernas', 'Pecho', 'aislamiento'],
  ['Aperturas en máquina (pec deck)', 'Pecho', 'aislamiento'],
  ['Cruce de poleas', 'Pecho', 'aislamiento'],
  // Espalda
  ['Peso muerto convencional', 'Espalda', 'compuesto'],
  ['Dominadas', 'Espalda', 'compuesto'],
  ['Dominadas supinas (chin-ups)', 'Espalda', 'compuesto'],
  ['Jalón al pecho', 'Espalda', 'compuesto'],
  ['Jalón agarre estrecho', 'Espalda', 'compuesto'],
  ['Remo con barra', 'Espalda', 'compuesto'],
  ['Remo con mancuerna a una mano', 'Espalda', 'compuesto'],
  ['Remo en polea baja', 'Espalda', 'compuesto'],
  ['Remo en máquina', 'Espalda', 'compuesto'],
  ['Remo en barra T', 'Espalda', 'compuesto'],
  ['Pullover en polea', 'Espalda', 'aislamiento'],
  ['Hiperextensiones lumbares', 'Espalda', 'aislamiento'],
  ['Encogimientos (trapecio)', 'Espalda', 'aislamiento'],
  // Hombros
  ['Press militar con barra', 'Hombros', 'compuesto'],
  ['Press de hombros con mancuernas', 'Hombros', 'compuesto'],
  ['Press Arnold', 'Hombros', 'compuesto'],
  ['Press de hombros en máquina', 'Hombros', 'compuesto'],
  ['Elevaciones laterales con mancuernas', 'Hombros', 'aislamiento'],
  ['Elevaciones laterales en polea', 'Hombros', 'aislamiento'],
  ['Elevaciones frontales', 'Hombros', 'aislamiento'],
  ['Pájaros (deltoides posterior)', 'Hombros', 'aislamiento'],
  ['Face pull', 'Hombros', 'aislamiento'],
  ['Remo al mentón', 'Hombros', 'compuesto'],
  // Bíceps
  ['Curl con barra', 'Bíceps', 'aislamiento'],
  ['Curl con barra Z', 'Bíceps', 'aislamiento'],
  ['Curl con mancuernas', 'Bíceps', 'aislamiento'],
  ['Curl martillo', 'Bíceps', 'aislamiento'],
  ['Curl predicador (banco Scott)', 'Bíceps', 'aislamiento'],
  ['Curl concentrado', 'Bíceps', 'aislamiento'],
  ['Curl en polea', 'Bíceps', 'aislamiento'],
  ['Curl inclinado con mancuernas', 'Bíceps', 'aislamiento'],
  // Tríceps
  ['Press francés', 'Tríceps', 'aislamiento'],
  ['Extensión de tríceps en polea', 'Tríceps', 'aislamiento'],
  ['Extensión de tríceps con cuerda', 'Tríceps', 'aislamiento'],
  ['Extensión sobre la cabeza con mancuerna', 'Tríceps', 'aislamiento'],
  ['Patada de tríceps', 'Tríceps', 'aislamiento'],
  ['Fondos en banco', 'Tríceps', 'compuesto'],
  ['Fondos en paralelas (tríceps)', 'Tríceps', 'compuesto'],
  ['Press banca agarre cerrado', 'Tríceps', 'compuesto'],
  // Piernas
  ['Sentadilla con barra', 'Piernas', 'compuesto'],
  ['Sentadilla frontal', 'Piernas', 'compuesto'],
  ['Sentadilla goblet', 'Piernas', 'compuesto'],
  ['Sentadilla búlgara', 'Piernas', 'compuesto'],
  ['Sentadilla hack', 'Piernas', 'compuesto'],
  ['Prensa de piernas', 'Piernas', 'compuesto'],
  ['Zancadas (estocadas)', 'Piernas', 'compuesto'],
  ['Peso muerto rumano', 'Piernas', 'compuesto'],
  ['Peso muerto piernas rígidas', 'Piernas', 'compuesto'],
  ['Extensión de cuádriceps', 'Piernas', 'aislamiento'],
  ['Curl femoral acostado', 'Piernas', 'aislamiento'],
  ['Curl femoral sentado', 'Piernas', 'aislamiento'],
  ['Aductores en máquina', 'Piernas', 'aislamiento'],
  // Glúteos
  ['Hip thrust con barra', 'Glúteos', 'compuesto'],
  ['Puente de glúteos', 'Glúteos', 'compuesto'],
  ['Abductores en máquina', 'Glúteos', 'aislamiento'],
  ['Patada de glúteo en polea', 'Glúteos', 'aislamiento'],
  ['Step-up al cajón', 'Glúteos', 'compuesto'],
  // Pantorrillas
  ['Elevación de talones de pie', 'Pantorrillas', 'aislamiento'],
  ['Elevación de talones sentado', 'Pantorrillas', 'aislamiento'],
  ['Elevación de talones en prensa', 'Pantorrillas', 'aislamiento'],
  // Core
  ['Plancha', 'Core', 'aislamiento'],
  ['Crunch abdominal', 'Core', 'aislamiento'],
  ['Crunch en polea', 'Core', 'aislamiento'],
  ['Elevación de piernas colgado', 'Core', 'aislamiento'],
  ['Rueda abdominal', 'Core', 'aislamiento'],
  ['Russian twist', 'Core', 'aislamiento'],
  ['Pallof press', 'Core', 'aislamiento'],
  // Otros
  ['Farmer walk (paseo del granjero)', 'Otros', 'compuesto'],
  ['Clean (cargada)', 'Otros', 'compuesto'],
  ['Kettlebell swing', 'Otros', 'compuesto'],
];
