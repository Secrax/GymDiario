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

type Item = [
  nombre: string,
  grupo: GrupoMuscular,
  tipo: TipoEjercicio,
  pesoCorporal?: boolean,
];

export const CATALOGO: Item[] = [
  // Pecho
  ['Press banca con barra', 'Pecho', 'compuesto'],
  ['Press banca con mancuernas', 'Pecho', 'compuesto'],
  ['Press banca unilateral con mancuerna', 'Pecho', 'compuesto'],
  ['Press inclinado con barra', 'Pecho', 'compuesto'],
  ['Press inclinado con mancuernas', 'Pecho', 'compuesto'],
  ['Press inclinado en máquina', 'Pecho', 'compuesto'],
  ['Press declinado con barra', 'Pecho', 'compuesto'],
  ['Press declinado con mancuernas', 'Pecho', 'compuesto'],
  ['Press en máquina (pecho)', 'Pecho', 'compuesto'],
  ['Press en máquina unilateral (pecho)', 'Pecho', 'compuesto'],
  ['Fondos en paralelas (pecho)', 'Pecho', 'compuesto', true],
  ['Flexiones de brazos', 'Pecho', 'compuesto', true],
  ['Flexiones inclinadas', 'Pecho', 'compuesto', true],
  ['Flexiones declinadas', 'Pecho', 'compuesto', true],
  ['Flexiones diamante', 'Pecho', 'compuesto', true],
  ['Aperturas con mancuernas', 'Pecho', 'aislamiento'],
  ['Aperturas inclinadas con mancuernas', 'Pecho', 'aislamiento'],
  ['Aperturas en máquina (pec deck)', 'Pecho', 'aislamiento'],
  ['Cruce de poleas', 'Pecho', 'aislamiento'],
  ['Cruce de poleas alto', 'Pecho', 'aislamiento'],
  ['Cruce de poleas bajo', 'Pecho', 'aislamiento'],
  ['Apertura unilateral en polea', 'Pecho', 'aislamiento'],

  // Espalda
  ['Peso muerto convencional', 'Espalda', 'compuesto'],
  ['Dominadas', 'Espalda', 'compuesto', true],
  ['Dominadas supinas (chin-ups)', 'Espalda', 'compuesto', true],
  ['Dominadas agarre neutro', 'Espalda', 'compuesto', true],
  ['Dominadas australianas (remo invertido)', 'Espalda', 'compuesto', true],
  ['Jalón al pecho', 'Espalda', 'compuesto'],
  ['Jalón agarre estrecho', 'Espalda', 'compuesto'],
  ['Jalón agarre neutro', 'Espalda', 'compuesto'],
  ['Jalón unilateral en polea', 'Espalda', 'compuesto'],
  ['Remo con barra', 'Espalda', 'compuesto'],
  ['Remo con barra agarre supino', 'Espalda', 'compuesto'],
  ['Remo Pendlay', 'Espalda', 'compuesto'],
  ['Remo con mancuerna a una mano', 'Espalda', 'compuesto'],
  ['Remo con mancuernas en banco inclinado', 'Espalda', 'compuesto'],
  ['Remo en polea baja', 'Espalda', 'compuesto'],
  ['Remo unilateral en polea', 'Espalda', 'compuesto'],
  ['Remo en máquina', 'Espalda', 'compuesto'],
  ['Remo unilateral en máquina', 'Espalda', 'compuesto'],
  ['Remo en barra T', 'Espalda', 'compuesto'],
  ['Pullover en polea', 'Espalda', 'aislamiento'],
  ['Pullover con mancuerna', 'Espalda', 'aislamiento'],
  ['Hiperextensiones lumbares', 'Espalda', 'aislamiento', true],
  ['Encogimientos (trapecio)', 'Espalda', 'aislamiento'],

  // Hombros
  ['Press militar con barra', 'Hombros', 'compuesto'],
  ['Press militar con mancuernas', 'Hombros', 'compuesto'],
  ['Press militar unilateral con mancuerna', 'Hombros', 'compuesto'],
  ['Press militar sentado con barra', 'Hombros', 'compuesto'],
  ['Press de hombros con mancuernas', 'Hombros', 'compuesto'],
  ['Press Arnold', 'Hombros', 'compuesto'],
  ['Press de hombros en máquina', 'Hombros', 'compuesto'],
  ['Flexiones en pica (pike push-ups)', 'Hombros', 'compuesto', true],
  ['Elevaciones laterales con mancuernas', 'Hombros', 'aislamiento'],
  ['Elevaciones laterales en polea', 'Hombros', 'aislamiento'],
  ['Elevaciones laterales unilaterales en polea', 'Hombros', 'aislamiento'],
  ['Elevaciones laterales en máquina', 'Hombros', 'aislamiento'],
  ['Elevaciones frontales', 'Hombros', 'aislamiento'],
  ['Elevaciones frontales con disco', 'Hombros', 'aislamiento'],
  ['Pájaros (deltoides posterior)', 'Hombros', 'aislamiento'],
  ['Pájaros en máquina (reverse pec deck)', 'Hombros', 'aislamiento'],
  ['Pájaros en polea', 'Hombros', 'aislamiento'],
  ['Face pull', 'Hombros', 'aislamiento'],
  ['Remo al mentón', 'Hombros', 'compuesto'],

  // Bíceps
  ['Curl con barra', 'Bíceps', 'aislamiento'],
  ['Curl con barra Z', 'Bíceps', 'aislamiento'],
  ['Curl con mancuernas', 'Bíceps', 'aislamiento'],
  ['Curl alterno con mancuernas', 'Bíceps', 'aislamiento'],
  ['Curl martillo', 'Bíceps', 'aislamiento'],
  ['Curl martillo en polea con cuerda', 'Bíceps', 'aislamiento'],
  ['Curl predicador (banco Scott)', 'Bíceps', 'aislamiento'],
  ['Curl predicador unilateral', 'Bíceps', 'aislamiento'],
  ['Curl concentrado', 'Bíceps', 'aislamiento'],
  ['Curl en polea', 'Bíceps', 'aislamiento'],
  ['Curl unilateral en polea (Bayesian)', 'Bíceps', 'aislamiento'],
  ['Curl inclinado con mancuernas', 'Bíceps', 'aislamiento'],
  ['Curl spider', 'Bíceps', 'aislamiento'],
  ['Curl invertido con barra', 'Bíceps', 'aislamiento'],

  // Tríceps
  ['Press francés', 'Tríceps', 'aislamiento'],
  ['Press francés con mancuernas', 'Tríceps', 'aislamiento'],
  ['Extensión de tríceps en polea', 'Tríceps', 'aislamiento'],
  ['Extensión de tríceps con cuerda', 'Tríceps', 'aislamiento'],
  ['Extensión de tríceps unilateral en polea', 'Tríceps', 'aislamiento'],
  ['Extensión sobre la cabeza con mancuerna', 'Tríceps', 'aislamiento'],
  ['Extensión sobre la cabeza unilateral', 'Tríceps', 'aislamiento'],
  ['Extensión sobre la cabeza en polea', 'Tríceps', 'aislamiento'],
  ['Patada de tríceps', 'Tríceps', 'aislamiento'],
  ['Fondos en banco', 'Tríceps', 'compuesto', true],
  ['Fondos en paralelas (tríceps)', 'Tríceps', 'compuesto', true],
  ['Fondos en máquina', 'Tríceps', 'compuesto'],
  ['Press banca agarre cerrado', 'Tríceps', 'compuesto'],

  // Piernas
  ['Sentadilla con barra', 'Piernas', 'compuesto'],
  ['Sentadilla frontal', 'Piernas', 'compuesto'],
  ['Sentadilla goblet', 'Piernas', 'compuesto'],
  ['Sentadilla búlgara', 'Piernas', 'compuesto'],
  ['Sentadilla hack', 'Piernas', 'compuesto'],
  ['Sentadilla sumo', 'Piernas', 'compuesto'],
  ['Sentadilla libre (peso corporal)', 'Piernas', 'compuesto', true],
  ['Sentadilla a una pierna (pistol squat)', 'Piernas', 'compuesto', true],
  ['Prensa de piernas', 'Piernas', 'compuesto'],
  ['Prensa a una pierna (unilateral)', 'Piernas', 'compuesto'],
  ['Zancadas (estocadas)', 'Piernas', 'compuesto'],
  ['Zancadas caminando', 'Piernas', 'compuesto'],
  ['Zancadas inversas', 'Piernas', 'compuesto'],
  ['Peso muerto rumano', 'Piernas', 'compuesto'],
  ['Peso muerto rumano con mancuernas', 'Piernas', 'compuesto'],
  ['Peso muerto rumano a una pierna', 'Piernas', 'compuesto'],
  ['Peso muerto piernas rígidas', 'Piernas', 'compuesto'],
  ['Extensión de cuádriceps', 'Piernas', 'aislamiento'],
  ['Extensión de cuádriceps a una pierna', 'Piernas', 'aislamiento'],
  ['Curl femoral acostado', 'Piernas', 'aislamiento'],
  ['Curl femoral sentado', 'Piernas', 'aislamiento'],
  ['Curl femoral a una pierna', 'Piernas', 'aislamiento'],
  ['Aductores en máquina', 'Piernas', 'aislamiento'],

  // Glúteos
  ['Hip thrust con barra', 'Glúteos', 'compuesto'],
  ['Hip thrust en máquina', 'Glúteos', 'compuesto'],
  ['Hip thrust a una pierna', 'Glúteos', 'compuesto'],
  ['Puente de glúteos', 'Glúteos', 'compuesto', true],
  ['Puente de glúteos a una pierna', 'Glúteos', 'compuesto', true],
  ['Abductores en máquina', 'Glúteos', 'aislamiento'],
  ['Abducción de cadera en polea', 'Glúteos', 'aislamiento'],
  ['Patada de glúteo en polea', 'Glúteos', 'aislamiento'],
  ['Patada de glúteo en máquina', 'Glúteos', 'aislamiento'],
  ['Step-up al cajón', 'Glúteos', 'compuesto'],
  ['Peso muerto sumo', 'Glúteos', 'compuesto'],

  // Pantorrillas
  ['Elevación de talones de pie', 'Pantorrillas', 'aislamiento'],
  ['Elevación de talones a una pierna', 'Pantorrillas', 'aislamiento', true],
  ['Elevación de talones sentado', 'Pantorrillas', 'aislamiento'],
  ['Elevación de talones en prensa', 'Pantorrillas', 'aislamiento'],

  // Core
  ['Plancha', 'Core', 'aislamiento', true],
  ['Plancha lateral', 'Core', 'aislamiento', true],
  ['Crunch abdominal', 'Core', 'aislamiento', true],
  ['Crunch bicicleta', 'Core', 'aislamiento', true],
  ['Crunch en polea', 'Core', 'aislamiento'],
  ['Crunch en máquina', 'Core', 'aislamiento'],
  ['Elevación de piernas colgado', 'Core', 'aislamiento', true],
  ['Elevación de rodillas colgado', 'Core', 'aislamiento', true],
  ['Rueda abdominal', 'Core', 'aislamiento', true],
  ['Russian twist', 'Core', 'aislamiento', true],
  ['Pallof press', 'Core', 'aislamiento'],
  ['Leñador en polea (woodchopper)', 'Core', 'aislamiento'],
  ['Dead bug', 'Core', 'aislamiento', true],

  // Otros
  ['Farmer walk (paseo del granjero)', 'Otros', 'compuesto'],
  ['Clean (cargada)', 'Otros', 'compuesto'],
  ['Kettlebell swing', 'Otros', 'compuesto'],
  ['Burpees', 'Otros', 'compuesto', true],
];
