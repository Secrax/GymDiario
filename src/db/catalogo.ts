export type GrupoMuscular =
  | 'Pecho'
  | 'Espalda'
  | 'Hombros'
  | 'Brazos'
  | 'Piernas'
  | 'Core'
  | 'Otros';

export const GRUPOS: GrupoMuscular[] = [
  'Pecho',
  'Espalda',
  'Hombros',
  'Brazos',
  'Piernas',
  'Core',
  'Otros',
];

export const SUBGRUPOS: Record<GrupoMuscular, string[]> = {
  Pecho: ['Pecho medio', 'Pecho superior', 'Pecho inferior', 'Pecho general'],
  Espalda: ['Dorsales', 'Espalda media', 'Trapecio', 'Lumbares', 'Espalda general'],
  Hombros: ['Deltoides anterior', 'Deltoides lateral', 'Deltoides posterior', 'Hombros general'],
  Brazos: ['Bíceps', 'Tríceps', 'Antebrazos'],
  Piernas: ['Cuádriceps', 'Isquios', 'Glúteos', 'Aductores', 'Pantorrillas', 'Piernas general'],
  Core: ['Abdominales', 'Oblicuos', 'Estabilidad'],
  Otros: ['Cuerpo completo', 'Fuerza / Agarre'],
};

/** compuesto = multiarticular; aislamiento = monoarticular */
export type TipoEjercicio = 'compuesto' | 'aislamiento';

export interface CatalogoItem {
  nombre: string;
  grupo: GrupoMuscular;
  subgrupo: string;
  enfoque: string;
  tipo: TipoEjercicio;
  pesoCorporal?: boolean;
  guiaKey: string;
}

const e = (
  nombre: string,
  grupo: GrupoMuscular,
  subgrupo: string,
  enfoque: string,
  tipo: TipoEjercicio,
  guiaKey: string,
  pesoCorporal = false
): CatalogoItem => ({ nombre, grupo, subgrupo, enfoque, tipo, guiaKey, pesoCorporal });

export const CATALOGO: CatalogoItem[] = [
  // ================= PECHO =================
  e('Press banca con barra', 'Pecho', 'Pecho medio', 'Empuje horizontal · fuerza y masa general de pecho', 'compuesto', 'press_banca_barra'),
  e('Press banca con mancuernas', 'Pecho', 'Pecho medio', 'Empuje horizontal · mayor estiramiento y simetría', 'compuesto', 'press_banca_manc'),
  e('Press banca unilateral con mancuerna', 'Pecho', 'Pecho medio', 'Empuje unilateral · corrige asimetrías y activa core', 'compuesto', 'press_banca_uni'),
  e('Press inclinado con barra', 'Pecho', 'Pecho superior', 'Empuje inclinado · énfasis en haz clavicular (pecho alto)', 'compuesto', 'press_inclinado'),
  e('Press inclinado con mancuernas', 'Pecho', 'Pecho superior', 'Empuje inclinado · pecho alto con rango libre', 'compuesto', 'press_inclinado'),
  e('Press inclinado en máquina', 'Pecho', 'Pecho superior', 'Empuje guiado · pecho superior con alta estabilidad', 'compuesto', 'press_maquina_pecho'),
  e('Press declinado con barra', 'Pecho', 'Pecho inferior', 'Empuje declinado · énfasis en fibras inferiores del pecho', 'compuesto', 'press_declinado'),
  e('Press declinado con mancuernas', 'Pecho', 'Pecho inferior', 'Empuje declinado · pecho bajo con recorrido natural', 'compuesto', 'press_declinado'),
  e('Press en máquina (pecho)', 'Pecho', 'Pecho medio', 'Empuje guiado · ideal para acercarse al fallo seguro', 'compuesto', 'press_maquina_pecho'),
  e('Press en máquina unilateral (pecho)', 'Pecho', 'Pecho medio', 'Empuje guiado unilateral · foco en cada pectoral por separado', 'compuesto', 'press_maquina_pecho'),
  e('Fondos en paralelas (pecho)', 'Pecho', 'Pecho inferior', 'Empuje con peso corporal · pecho bajo y estiramiento profundo', 'compuesto', 'fondos_pecho', true),
  e('Flexiones de brazos', 'Pecho', 'Pecho medio', 'Empuje horizontal corporal · pecho, tríceps y core', 'compuesto', 'flexiones', true),
  e('Flexiones inclinadas', 'Pecho', 'Pecho inferior', 'Empuje corporal manos elevadas · más accesible y pecho bajo', 'compuesto', 'flexiones', true),
  e('Flexiones declinadas', 'Pecho', 'Pecho superior', 'Empuje corporal pies elevados · foco en pecho superior y hombros', 'compuesto', 'flexiones', true),
  e('Flexiones diamante', 'Pecho', 'Pecho medio', 'Empuje manos juntas · pecho interno y fuerte trabajo de tríceps', 'compuesto', 'flexiones', true),
  e('Aperturas con mancuernas', 'Pecho', 'Pecho medio', 'Aducción horizontal · máximo estiramiento del pectoral', 'aislamiento', 'aperturas_manc'),
  e('Aperturas inclinadas con mancuernas', 'Pecho', 'Pecho superior', 'Aducción inclinada · estiramiento del pecho superior', 'aislamiento', 'aperturas_manc'),
  e('Aperturas en máquina (pec deck)', 'Pecho', 'Pecho medio', 'Aducción guiada · tensión constante en todo el recorrido', 'aislamiento', 'pec_deck'),
  e('Cruce de poleas', 'Pecho', 'Pecho medio', 'Aducción en cable · tensión continua en estiramiento y contracción', 'aislamiento', 'cruce_poleas'),
  e('Cruce de poleas alto', 'Pecho', 'Pecho inferior', 'Aducción de arriba hacia abajo · énfasis en pecho inferior', 'aislamiento', 'cruce_poleas'),
  e('Cruce de poleas bajo', 'Pecho', 'Pecho superior', 'Aducción de abajo hacia arriba · énfasis en pecho superior', 'aislamiento', 'cruce_poleas'),
  e('Apertura unilateral en polea', 'Pecho', 'Pecho medio', 'Aducción a un brazo · permite cruzar la línea media para máxima contracción', 'aislamiento', 'cruce_poleas'),

  // ================= ESPALDA =================
  e('Peso muerto convencional', 'Espalda', 'Espalda general', 'Bisagra de cadera · cadena posterior completa (espalda, glúteos, isquios)', 'compuesto', 'peso_muerto'),
  e('Dominadas', 'Espalda', 'Dorsales', 'Tracción vertical corporal · amplitud de espalda', 'compuesto', 'dominadas', true),
  e('Dominadas supinas (chin-ups)', 'Espalda', 'Dorsales', 'Tracción vertical agarre supino · dorsales + fuerte estímulo de bíceps', 'compuesto', 'dominadas', true),
  e('Dominadas agarre neutro', 'Espalda', 'Dorsales', 'Tracción vertical palmas enfrentadas · amigable con hombros y codos', 'compuesto', 'dominadas', true),
  e('Dominadas australianas (remo invertido)', 'Espalda', 'Espalda media', 'Tracción horizontal corporal · romboides, trapecio medio y dorsales', 'compuesto', 'remo_invertido', true),
  e('Jalón al pecho', 'Espalda', 'Dorsales', 'Tracción vertical en polea · amplitud de espalda y control de carga', 'compuesto', 'jalon'),
  e('Jalón agarre estrecho', 'Espalda', 'Dorsales', 'Tracción vertical cerrada · mayor recorrido y foco en dorsal bajo', 'compuesto', 'jalon'),
  e('Jalón agarre neutro', 'Espalda', 'Dorsales', 'Tracción vertical agarre neutro · tracción limpia y cómoda para hombros', 'compuesto', 'jalon'),
  e('Jalón unilateral en polea', 'Espalda', 'Dorsales', 'Tracción vertical a una mano · máxima contracción e igualación bilateral', 'compuesto', 'jalon'),
  e('Remo con barra', 'Espalda', 'Espalda media', 'Tracción horizontal libre · densidad de espalda y estabilidad lumbar', 'compuesto', 'remo_barra'),
  e('Remo con barra agarre supino', 'Espalda', 'Dorsales', 'Tracción horizontal supina · codos pegados, énfasis en dorsal bajo', 'compuesto', 'remo_barra'),
  e('Remo Pendlay', 'Espalda', 'Espalda media', 'Remo explosivo desde el suelo · potencia de espalda alta y media', 'compuesto', 'remo_barra'),
  e('Remo con mancuerna a una mano', 'Espalda', 'Dorsales', 'Tracción horizontal unilateral · gran rango de movimiento sin fatigar lumbar', 'compuesto', 'remo_mancuerna'),
  e('Remo con mancuernas en banco inclinado', 'Espalda', 'Espalda media', 'Remo con pecho apoyado · aísla espalda sin impulso ni carga lumbar', 'compuesto', 'remo_mancuerna'),
  e('Remo en polea baja', 'Espalda', 'Espalda media', 'Tracción horizontal en cable · tensión constante en dorsales y romboides', 'compuesto', 'remo_polea'),
  e('Remo unilateral en polea', 'Espalda', 'Dorsales', 'Tracción horizontal a un brazo · estiramiento profundo del dorsal', 'compuesto', 'remo_polea'),
  e('Remo en máquina', 'Espalda', 'Espalda media', 'Tracción guiada con apoyo de pecho · foco puro en espalda', 'compuesto', 'remo_maquina'),
  e('Remo unilateral en máquina', 'Espalda', 'Dorsales', 'Tracción guiada a un brazo · corrige desbalances entre lados', 'compuesto', 'remo_maquina'),
  e('Remo en barra T', 'Espalda', 'Espalda media', 'Tracción horizontal pesada · gran densidad en espalda media y trapecio', 'compuesto', 'remo_barra'),
  e('Pullover en polea', 'Espalda', 'Dorsales', 'Extensión de hombro · aísla el dorsal sin que el bíceps limite', 'aislamiento', 'pullover'),
  e('Pullover con mancuerna', 'Espalda', 'Dorsales', 'Extensión de hombro en banco · gran estiramiento de dorsal y serrato', 'aislamiento', 'pullover'),
  e('Hiperextensiones lumbares', 'Espalda', 'Lumbares', 'Extensión de columna/cadera · fortalece espalda baja y glúteos', 'aislamiento', 'hiperextensiones', true),
  e('Encogimientos (trapecio)', 'Espalda', 'Trapecio', 'Elevación escapular · foco directo en trapecio superior', 'aislamiento', 'encogimientos'),

  // ================= HOMBROS =================
  e('Press militar con barra', 'Hombros', 'Deltoides anterior', 'Empuje vertical de pie · fuerza de hombros, tríceps y core', 'compuesto', 'press_militar_barra'),
  e('Press militar con mancuernas', 'Hombros', 'Deltoides anterior', 'Empuje vertical libre · mayor rango natural y simetría de hombros', 'compuesto', 'press_militar_manc'),
  e('Press militar unilateral con mancuerna', 'Hombros', 'Deltoides anterior', 'Empuje vertical a un brazo · hombros + fuerte estabilización de core', 'compuesto', 'press_militar_manc'),
  e('Press militar sentado con barra', 'Hombros', 'Deltoides anterior', 'Empuje vertical con respaldo · elimina impulso de piernas', 'compuesto', 'press_militar_barra'),
  e('Press de hombros con mancuernas', 'Hombros', 'Deltoides anterior', 'Empuje vertical sentado · control cómodo y seguro para hombros', 'compuesto', 'press_militar_manc'),
  e('Press Arnold', 'Hombros', 'Hombros general', 'Empuje vertical con rotación · activa deltoides anterior y lateral', 'compuesto', 'press_arnold'),
  e('Press de hombros en máquina', 'Hombros', 'Deltoides anterior', 'Empuje vertical guiado · alta estabilidad para progresar seguro', 'compuesto', 'press_militar_manc'),
  e('Flexiones en pica (pike push-ups)', 'Hombros', 'Deltoides anterior', 'Empuje vertical corporal · fortalece hombros sin equipamiento', 'compuesto', 'flexiones_pica', true),
  e('Elevaciones laterales con mancuernas', 'Hombros', 'Deltoides lateral', 'Abducción de hombro · da amplitud visual a los hombros', 'aislamiento', 'elev_laterales'),
  e('Elevaciones laterales en polea', 'Hombros', 'Deltoides lateral', 'Abducción en cable · tensión fuerte desde el inicio del movimiento', 'aislamiento', 'elev_laterales'),
  e('Elevaciones laterales unilaterales en polea', 'Hombros', 'Deltoides lateral', 'Abducción a un brazo · máxima tensión en estiramiento del deltoides medio', 'aislamiento', 'elev_laterales'),
  e('Elevaciones laterales en máquina', 'Hombros', 'Deltoides lateral', 'Abducción guiada · evita balanceo y aísla el deltoides lateral', 'aislamiento', 'elev_laterales'),
  e('Elevaciones frontales', 'Hombros', 'Deltoides anterior', 'Flexión de hombro · trabajo directo de la parte frontal del hombro', 'aislamiento', 'elev_frontales'),
  e('Elevaciones frontales con disco', 'Hombros', 'Deltoides anterior', 'Flexión de hombro con agarre neutro · cómodo para las muñecas', 'aislamiento', 'elev_frontales'),
  e('Pájaros (deltoides posterior)', 'Hombros', 'Deltoides posterior', 'Abducción horizontal · parte trasera del hombro y salud postural', 'aislamiento', 'pajaros'),
  e('Pájaros en máquina (reverse pec deck)', 'Hombros', 'Deltoides posterior', 'Abducción horizontal guiada · gran aislamiento del deltoides posterior', 'aislamiento', 'pajaros'),
  e('Pájaros en polea', 'Hombros', 'Deltoides posterior', 'Cruce posterior en cable · tensión constante sin puntos muertos', 'aislamiento', 'pajaros'),
  e('Face pull', 'Hombros', 'Deltoides posterior', 'Tracción a la cara con rotación externa · deltoides posterior y manguito rotador', 'aislamiento', 'face_pull'),
  e('Remo al mentón', 'Hombros', 'Deltoides lateral', 'Tracción vertical · deltoides lateral y trapecio superior', 'compuesto', 'remo_menton'),

  // ================= BRAZOS =================
  e('Curl con barra', 'Brazos', 'Bíceps', 'Flexión de codo supina · constructor clásico de masa en bíceps', 'aislamiento', 'curl_barra'),
  e('Curl con barra Z', 'Brazos', 'Bíceps', 'Flexión de codo barra curva · reduce estrés en muñecas y antebrazos', 'aislamiento', 'curl_barra'),
  e('Curl con mancuernas', 'Brazos', 'Bíceps', 'Flexión de codo con supinación · trabajo completo de ambas cabezas', 'aislamiento', 'curl_manc'),
  e('Curl alterno con mancuernas', 'Brazos', 'Bíceps', 'Flexión alterna · permite máxima concentración brazo por brazo', 'aislamiento', 'curl_manc'),
  e('Curl martillo', 'Brazos', 'Antebrazos', 'Agarre neutro · énfasis en braquial, braquiorradial (antebrazo) y bíceps', 'aislamiento', 'curl_martillo'),
  e('Curl martillo en polea con cuerda', 'Brazos', 'Antebrazos', 'Agarre neutro en cable · tensión continua en braquial y antebrazo', 'aislamiento', 'curl_martillo'),
  e('Curl predicador (banco Scott)', 'Brazos', 'Bíceps', 'Brazos apoyados al frente · cero balanceo, foco en porción corta y estiramiento', 'aislamiento', 'curl_predicador'),
  e('Curl predicador unilateral', 'Brazos', 'Bíceps', 'Banco Scott a un brazo · corrige asimetrías y máximo control', 'aislamiento', 'curl_predicador'),
  e('Curl concentrado', 'Brazos', 'Bíceps', 'Codo apoyado en muslo · aislamiento total del pico del bíceps', 'aislamiento', 'curl_manc'),
  e('Curl en polea', 'Brazos', 'Bíceps', 'Flexión en cable · tensión constante de abajo hasta arriba', 'aislamiento', 'curl_polea'),
  e('Curl unilateral en polea (Bayesian)', 'Brazos', 'Bíceps', 'Brazo detrás del torso · estiramiento extremo de la cabeza larga del bíceps', 'aislamiento', 'curl_polea'),
  e('Curl inclinado con mancuernas', 'Brazos', 'Bíceps', 'Banco a 45° · estira al máximo la cabeza larga del bíceps', 'aislamiento', 'curl_inclinado'),
  e('Curl spider', 'Brazos', 'Bíceps', 'Pecho apoyado en banco inclinado · máxima tensión en la contracción final', 'aislamiento', 'curl_predicador'),
  e('Curl invertido con barra', 'Brazos', 'Antebrazos', 'Agarre prono (palmas abajo) · extensores del antebrazo y braquial', 'aislamiento', 'curl_invertido'),

  e('Press francés', 'Brazos', 'Tríceps', 'Extensión de codo acostado · foco en cabeza larga del tríceps', 'aislamiento', 'press_frances'),
  e('Press francés con mancuernas', 'Brazos', 'Tríceps', 'Extensión acostado con agarre neutro · menos estrés en codos', 'aislamiento', 'press_frances'),
  e('Extensión de tríceps en polea', 'Brazos', 'Tríceps', 'Empuje en cable (pushdown) · cabeza lateral y medial del tríceps', 'aislamiento', 'ext_triceps_polea'),
  e('Extensión de tríceps con cuerda', 'Brazos', 'Tríceps', 'Pushdown con cuerda · permite abrir al final para mayor contracción', 'aislamiento', 'ext_triceps_polea'),
  e('Extensión de tríceps unilateral en polea', 'Brazos', 'Tríceps', 'Extensión a un brazo · gran conexión mente-músculo y simetría', 'aislamiento', 'ext_triceps_polea'),
  e('Extensión sobre la cabeza con mancuerna', 'Brazos', 'Tríceps', 'Brazo elevado · máximo estiramiento de la cabeza larga del tríceps', 'aislamiento', 'ext_triceps_cabeza'),
  e('Extensión sobre la cabeza unilateral', 'Brazos', 'Tríceps', 'A una mano tras nuca · estira profundo la cabeza larga sin compensar', 'aislamiento', 'ext_triceps_cabeza'),
  e('Extensión sobre la cabeza en polea', 'Brazos', 'Tríceps', 'En cable por encima de la cabeza · estiramiento + tensión constante', 'aislamiento', 'ext_triceps_cabeza'),
  e('Patada de tríceps', 'Brazos', 'Tríceps', 'Extensión en posición acortada · foco en la contracción máxima final', 'aislamiento', 'patada_triceps'),
  e('Fondos en banco', 'Brazos', 'Tríceps', 'Empuje corporal en banco · práctico para tríceps', 'compuesto', 'fondos_triceps', true),
  e('Fondos en paralelas (tríceps)', 'Brazos', 'Tríceps', 'Torso vertical en paralelas · gran sobrecarga en tríceps', 'compuesto', 'fondos_triceps', true),
  e('Fondos en máquina', 'Brazos', 'Tríceps', 'Empuje sentado guiado · carga exacta para tríceps sin balanceo', 'compuesto', 'fondos_triceps'),
  e('Press banca agarre cerrado', 'Brazos', 'Tríceps', 'Empuje pesado manos cerradas · fuerza máxima de tríceps y pecho', 'compuesto', 'press_cerrado'),

  // ================= PIERNAS =================
  e('Sentadilla con barra', 'Piernas', 'Cuádriceps', 'Dominante de rodilla · cuádriceps, glúteos y fuerza general', 'compuesto', 'sentadilla_barra'),
  e('Sentadilla frontal', 'Piernas', 'Cuádriceps', 'Barra al frente · torso muy vertical, máximo foco en cuádriceps y core', 'compuesto', 'sentadilla_frontal'),
  e('Sentadilla goblet', 'Piernas', 'Cuádriceps', 'Mancuerna al pecho · excelente para aprender profundidad y cuidar espalda', 'compuesto', 'sentadilla_goblet'),
  e('Sentadilla búlgara', 'Piernas', 'Cuádriceps', 'Unilateral pie atrás elevado · adaptable a cuádriceps o glúteo según inclinación', 'compuesto', 'sentadilla_bulgara'),
  e('Sentadilla hack', 'Piernas', 'Cuádriceps', 'Sentadilla guiada · elimina fatiga lumbar y aísla brutalmente el cuádriceps', 'compuesto', 'sentadilla_hack'),
  e('Sentadilla sumo', 'Piernas', 'Aductores', 'Piernas abiertas y puntas afuera · énfasis en aductores, glúteos y cuádriceps', 'compuesto', 'sentadilla_sumo'),
  e('Sentadilla libre (peso corporal)', 'Piernas', 'Cuádriceps', 'Patrón básico corporal · resistencia y movilidad de piernas', 'compuesto', 'sentadilla_goblet', true),
  e('Sentadilla a una pierna (pistol squat)', 'Piernas', 'Cuádriceps', 'Unilateral avanzada corporal · fuerza, equilibrio y movilidad de tobillo', 'compuesto', 'sentadilla_bulgara', true),
  e('Prensa de piernas', 'Piernas', 'Cuádriceps', 'Empuje guiado de piernas · permite mover altas cargas cuidando la espalda', 'compuesto', 'prensa'),
  e('Prensa a una pierna (unilateral)', 'Piernas', 'Cuádriceps', 'Empuje guiado unilateral · iguala fuerza entre pierna izquierda y derecha', 'compuesto', 'prensa'),
  e('Zancadas (estocadas)', 'Piernas', 'Cuádriceps', 'Unilateral dinámica · cuádriceps, glúteos y estabilidad de cadera', 'compuesto', 'zancadas'),
  e('Zancadas caminando', 'Piernas', 'Glúteos', 'Zancadas continuas · gran demanda metabólica en glúteos y cuádriceps', 'compuesto', 'zancadas'),
  e('Zancadas inversas', 'Piernas', 'Glúteos', 'Paso hacia atrás · más amigables con las rodillas y mayor foco en glúteo', 'compuesto', 'zancadas'),
  e('Peso muerto rumano', 'Piernas', 'Isquios', 'Bisagra de cadera · estiramiento profundo de isquios y glúteos', 'compuesto', 'peso_muerto_rumano'),
  e('Peso muerto rumano con mancuernas', 'Piernas', 'Isquios', 'Bisagra con mancuernas · trayectoria cómoda pegada a las piernas', 'compuesto', 'peso_muerto_rumano'),
  e('Peso muerto rumano a una pierna', 'Piernas', 'Isquios', 'Bisagra unilateral · isquios, glúteo medio y equilibrio', 'compuesto', 'peso_muerto_rumano'),
  e('Peso muerto piernas rígidas', 'Piernas', 'Isquios', 'Rodillas casi extendidas · máxima tensión en isquiotibiales', 'compuesto', 'peso_muerto_rumano'),
  e('Extensión de cuádriceps', 'Piernas', 'Cuádriceps', 'Extensión de rodilla guiada · aísla el cuádriceps (incluyendo recto femoral)', 'aislamiento', 'ext_cuadriceps'),
  e('Extensión de cuádriceps a una pierna', 'Piernas', 'Cuádriceps', 'Extensión unilateral · corrige diferencias de fuerza en rodilla', 'aislamiento', 'ext_cuadriceps'),
  e('Curl femoral acostado', 'Piernas', 'Isquios', 'Flexión de rodilla acostado · aísla isquios en posición de cadera extendida', 'aislamiento', 'curl_femoral'),
  e('Curl femoral sentado', 'Piernas', 'Isquios', 'Flexión de rodilla sentado · isquios estirados desde la cadera (altísima hipertrofia)', 'aislamiento', 'curl_femoral'),
  e('Curl femoral a una pierna', 'Piernas', 'Isquios', 'Flexión de rodilla unilateral · foco independiente en cada isquiotibial', 'aislamiento', 'curl_femoral'),
  e('Aductores en máquina', 'Piernas', 'Aductores', 'Aducción de cadera · cara interna del muslo y estabilidad en sentadillas', 'aislamiento', 'aductores'),
  e('Hip thrust con barra', 'Piernas', 'Glúteos', 'Extensión de cadera con espalda apoyada · máxima activación del glúteo mayor', 'compuesto', 'hip_thrust'),
  e('Hip thrust en máquina', 'Piernas', 'Glúteos', 'Empuje de cadera guiado · montaje rápido y tensión estable en glúteos', 'compuesto', 'hip_thrust'),
  e('Hip thrust a una pierna', 'Piernas', 'Glúteos', 'Empuje unilateral · glúteo mayor y estabilizadores de pelvis', 'compuesto', 'hip_thrust'),
  e('Puente de glúteos', 'Piernas', 'Glúteos', 'Extensión de cadera desde el suelo · activación directa de glúteos sin carga lumbar', 'compuesto', 'hip_thrust', true),
  e('Puente de glúteos a una pierna', 'Piernas', 'Glúteos', 'Puente unilateral corporal · gran estímulo de glúteo sin barra', 'compuesto', 'hip_thrust', true),
  e('Abductores en máquina', 'Piernas', 'Glúteos', 'Abducción de cadera · glúteo medio y zona superior/lateral del glúteo', 'aislamiento', 'abductores'),
  e('Abducción de cadera en polea', 'Piernas', 'Glúteos', 'Abducción de pie en cable · glúteo medio con tensión continua', 'aislamiento', 'abductores'),
  e('Patada de glúteo en polea', 'Piernas', 'Glúteos', 'Extensión de cadera en cable · aislamiento preciso del glúteo', 'aislamiento', 'patada_gluteo'),
  e('Patada de glúteo en máquina', 'Piernas', 'Glúteos', 'Extensión guiada · contracción pura de glúteo con soporte corporal', 'aislamiento', 'patada_gluteo'),
  e('Step-up al cajón', 'Piernas', 'Glúteos', 'Subida unilateral al cajón · glúteos y cuádriceps con bajo impacto', 'compuesto', 'step_up'),
  e('Peso muerto sumo', 'Piernas', 'Glúteos', 'Postura ancha · más glúteo, aductores y cuádriceps con menos palanca lumbar', 'compuesto', 'peso_muerto_sumo'),
  e('Elevación de talones de pie', 'Piernas', 'Pantorrillas', 'Rodilla extendida · énfasis principal en el gastrocnemio (gemelo)', 'aislamiento', 'pantorrillas'),
  e('Elevación de talones a una pierna', 'Piernas', 'Pantorrillas', 'Unilateral corporal · máxima sobrecarga sin máquina', 'aislamiento', 'pantorrillas', true),
  e('Elevación de talones sentado', 'Piernas', 'Pantorrillas', 'Rodilla flexionada a 90° · foco directo en el sóleo (músculo profundo)', 'aislamiento', 'pantorrillas'),
  e('Elevación de talones en prensa', 'Piernas', 'Pantorrillas', 'Empuje de puntas en prensa · sobrecarga progresiva cómoda sin cargar hombros', 'aislamiento', 'pantorrillas'),

  // ================= CORE =================
  e('Plancha', 'Core', 'Estabilidad', 'Anti-extensión isométrica · transverso abdominal y estabilidad lumbar', 'aislamiento', 'plancha', true),
  e('Plancha lateral', 'Core', 'Oblicuos', 'Anti-flexión lateral · oblicuos y cuadrado lumbar', 'aislamiento', 'plancha_lateral', true),
  e('Crunch abdominal', 'Core', 'Abdominales', 'Flexión de tronco · recto abdominal (zona frontal)', 'aislamiento', 'crunch', true),
  e('Crunch bicicleta', 'Core', 'Oblicuos', 'Flexión con rotación · oblicuos y recto abdominal', 'aislamiento', 'crunch', true),
  e('Crunch en polea', 'Core', 'Abdominales', 'Flexión de tronco con cable · permite cargar peso de forma progresiva', 'aislamiento', 'crunch_polea'),
  e('Crunch en máquina', 'Core', 'Abdominales', 'Flexión guiada · sobrecarga controlada del recto abdominal', 'aislamiento', 'crunch_polea'),
  e('Elevación de piernas colgado', 'Core', 'Abdominales', 'Retroversión pélvica colgado · énfasis en porción inferior del abdomen', 'aislamiento', 'elev_piernas', true),
  e('Elevación de rodillas colgado', 'Core', 'Abdominales', 'Versión más controlada · abdomen inferior sin exceso de flexores de cadera', 'aislamiento', 'elev_piernas', true),
  e('Rueda abdominal', 'Core', 'Estabilidad', 'Anti-extensión dinámica · tensión brutal en todo el core', 'aislamiento', 'rueda_abs', true),
  e('Russian twist', 'Core', 'Oblicuos', 'Rotación de tronco · oblicuos y control rotacional', 'aislamiento', 'russian_twist', true),
  e('Pallof press', 'Core', 'Estabilidad', 'Anti-rotación en polea · fortalece oblicuos y protege la columna', 'aislamiento', 'pallof'),
  e('Leñador en polea (woodchopper)', 'Core', 'Oblicuos', 'Rotación diagonal en cable · potencia de oblicuos y core funcional', 'aislamiento', 'woodchopper'),
  e('Dead bug', 'Core', 'Estabilidad', 'Estabilidad lumbo-pélvica · enseña a activar el abdomen sin arquear la espalda', 'aislamiento', 'dead_bug', true),

  // ================= OTROS =================
  e('Farmer walk (paseo del granjero)', 'Otros', 'Fuerza / Agarre', 'Transporte pesado · agarre, trapecios, core y acondicionamiento', 'compuesto', 'farmer_walk'),
  e('Clean (cargada)', 'Otros', 'Cuerpo completo', 'Levantamiento olímpico · potencia explosiva de cadera, espalda y hombros', 'compuesto', 'clean'),
  e('Kettlebell swing', 'Otros', 'Cuerpo completo', 'Bisagra explosiva · potencia de glúteos, isquios y cardio', 'compuesto', 'kb_swing'),
  e('Burpees', 'Otros', 'Cuerpo completo', 'Acondicionamiento corporal · resistencia cardiovascular y cuerpo completo', 'compuesto', 'burpees', true),
];
