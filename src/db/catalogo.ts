export type GrupoMuscular =
  | 'Pecho'
  | 'Espalda'
  | 'Hombros'
  | 'Brazos'
  | 'Piernas'
  | 'Core'
  | 'Pliometría'
  | 'Otros';

export const GRUPOS: GrupoMuscular[] = [
  'Pecho',
  'Espalda',
  'Hombros',
  'Brazos',
  'Piernas',
  'Core',
  'Pliometría',
  'Otros',
];

export const SUBGRUPOS: Record<GrupoMuscular, string[]> = {
  Pecho: ['Pecho medio', 'Pecho superior', 'Pecho inferior', 'Pecho general'],
  Espalda: ['Dorsales', 'Espalda media', 'Trapecio', 'Lumbares', 'Espalda general'],
  Hombros: ['Deltoides anterior', 'Deltoides lateral', 'Deltoides posterior', 'Hombros general'],
  Brazos: ['Bíceps', 'Tríceps', 'Antebrazos'],
  Piernas: ['Cuádriceps', 'Isquios', 'Glúteos', 'Aductores', 'Pantorrillas', 'Piernas general'],
  Core: ['Abdominales', 'Oblicuos', 'Estabilidad'],
  Pliometría: ['Saltos verticales', 'Saltos horizontales', 'Potencia tren superior', 'Agilidad'],
  Otros: ['Cuerpo completo', 'Fuerza / Agarre'],
};

/** compuesto = multiarticular; aislamiento = monoarticular */
export type TipoEjercicio = 'compuesto' | 'aislamiento';

/** Unidad de medición de cada serie */
export type UnidadEjercicio = 'reps' | 'tiempo' | 'metros';

/**
 * Claves de imágenes reutilizables por músculo o combinación de músculos en `assets/musculos/`.
 * Los ejercicios que trabajan exactamente los mismos músculos comparten la misma imagen 3D.
 */
export type ClaveImagenMusculo =
  // Músculos individuales (aislamiento)
  | 'pecho_medio'
  | 'pecho_superior'
  | 'pecho_inferior'
  | 'dorsales'
  | 'espalda_media'
  | 'trapecio'
  | 'lumbares'
  | 'deltoides_anterior'
  | 'deltoides_lateral'
  | 'deltoides_posterior'
  | 'biceps'
  | 'triceps'
  | 'antebrazos'
  | 'cuadriceps'
  | 'isquios'
  | 'gluteos'
  | 'aductores'
  | 'pantorrillas'
  | 'abdominales'
  // Combinaciones de 2 o 3 grupos musculares
  | 'pecho_deltoides_anterior'
  | 'pecho_triceps'
  | 'dorsales_espalda_media'
  | 'deltoides_anterior_lateral'
  | 'deltoides_posterior_espalda_media'
  | 'biceps_antebrazos'
  | 'cuadriceps_gluteos'
  | 'cuadriceps_gluteos_aductores'
  | 'cuadriceps_gluteos_pantorrillas'
  | 'gluteos_isquios_lumbares'
  | 'abdominales_oblicuos'
  | 'cuerpo_completo';

export interface CatalogoItem {
  nombre: string;
  grupo: GrupoMuscular;
  subgrupo: string;
  enfoque: string;
  tipo: TipoEjercicio;
  unidad: UnidadEjercicio;
  permiteMetros?: boolean;
  imagen: ClaveImagenMusculo;
  musculos: string;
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
  imagen: ClaveImagenMusculo,
  musculos: string,
  opts?: { pesoCorporal?: boolean; unidad?: UnidadEjercicio; permiteMetros?: boolean }
): CatalogoItem => ({
  nombre,
  grupo,
  subgrupo,
  enfoque,
  tipo,
  guiaKey,
  imagen,
  musculos,
  pesoCorporal: opts?.pesoCorporal ?? false,
  unidad: opts?.unidad ?? 'reps',
  permiteMetros: opts?.permiteMetros ?? opts?.unidad === 'metros',
});

export const CATALOGO: CatalogoItem[] = [
  // ================= PECHO =================
  e('Press banca con barra', 'Pecho', 'Pecho medio', 'Empuje horizontal · fuerza y masa general de pecho', 'compuesto', 'press_banca_barra', 'pecho_deltoides_anterior', 'Pectoral mayor · Deltoides anterior · Tríceps'),
  e('Press banca con mancuernas', 'Pecho', 'Pecho medio', 'Empuje horizontal · mayor estiramiento y simetría', 'compuesto', 'press_banca_manc', 'pecho_deltoides_anterior', 'Pectoral mayor · Deltoides anterior · Tríceps'),
  e('Press banca unilateral con mancuerna', 'Pecho', 'Pecho medio', 'Empuje unilateral · corrige asimetrías y activa core', 'compuesto', 'press_banca_uni', 'pecho_deltoides_anterior', 'Pectoral mayor · Deltoides anterior · Core'),
  e('Press en multipower (Smith)', 'Pecho', 'Pecho medio', 'Empuje guiado con barra · alta estabilidad para cargar seguro', 'compuesto', 'press_banca_barra', 'pecho_deltoides_anterior', 'Pectoral mayor · Deltoides anterior · Tríceps'),
  e('Press inclinado con barra', 'Pecho', 'Pecho superior', 'Empuje inclinado · énfasis en haz clavicular (pecho alto)', 'compuesto', 'press_inclinado', 'pecho_superior', 'Pecho superior · Deltoides anterior · Tríceps'),
  e('Press inclinado con mancuernas', 'Pecho', 'Pecho superior', 'Empuje inclinado · pecho alto con rango libre', 'compuesto', 'press_inclinado', 'pecho_superior', 'Pecho superior · Deltoides anterior · Tríceps'),
  e('Press inclinado en multipower (Smith)', 'Pecho', 'Pecho superior', 'Empuje inclinado guiado · foco limpio en pecho alto sin estabilizar barra', 'compuesto', 'press_inclinado', 'pecho_superior', 'Pecho superior · Deltoides anterior'),
  e('Press inclinado en máquina', 'Pecho', 'Pecho superior', 'Empuje guiado · pecho superior con alta estabilidad', 'compuesto', 'press_maquina_pecho', 'pecho_superior', 'Pecho superior · Deltoides anterior'),
  e('Press declinado con barra', 'Pecho', 'Pecho inferior', 'Empuje declinado · énfasis en fibras inferiores del pecho', 'compuesto', 'press_declinado', 'pecho_inferior', 'Pecho inferior · Tríceps'),
  e('Press declinado con mancuernas', 'Pecho', 'Pecho inferior', 'Empuje declinado · pecho bajo con recorrido natural', 'compuesto', 'press_declinado', 'pecho_inferior', 'Pecho inferior · Tríceps'),
  e('Press en máquina (pecho)', 'Pecho', 'Pecho medio', 'Empuje guiado · ideal para acercarse al fallo seguro', 'compuesto', 'press_maquina_pecho', 'pecho_deltoides_anterior', 'Pectoral mayor · Deltoides anterior · Tríceps'),
  e('Press convergente en máquina', 'Pecho', 'Pecho medio', 'Empuje convergente · sigue el arco natural del pectoral para máxima contracción', 'compuesto', 'press_maquina_pecho', 'pecho_medio', 'Pectoral mayor · Deltoides anterior'),
  e('Press en máquina unilateral (pecho)', 'Pecho', 'Pecho medio', 'Empuje guiado unilateral · foco en cada pectoral por separado', 'compuesto', 'press_maquina_pecho', 'pecho_deltoides_anterior', 'Pectoral mayor · Deltoides anterior'),
  e('Fondos en paralelas (pecho)', 'Pecho', 'Pecho inferior', 'Empuje con peso corporal · pecho bajo y estiramiento profundo', 'compuesto', 'fondos_pecho', 'pecho_inferior', 'Pecho inferior · Deltoides anterior · Tríceps', { pesoCorporal: true }),
  e('Fondos asistidos en máquina', 'Pecho', 'Pecho inferior', 'Fondos con contrapeso · progresión controlada para pecho bajo y tríceps', 'compuesto', 'fondos_pecho', 'pecho_inferior', 'Pecho inferior · Tríceps'),
  e('Flexiones de brazos', 'Pecho', 'Pecho medio', 'Empuje horizontal corporal · pecho, tríceps y core', 'compuesto', 'flexiones', 'pecho_deltoides_anterior', 'Pectoral mayor · Deltoides anterior · Tríceps', { pesoCorporal: true }),
  e('Flexiones inclinadas', 'Pecho', 'Pecho inferior', 'Empuje corporal manos elevadas · más accesible y pecho bajo', 'compuesto', 'flexiones', 'pecho_inferior', 'Pecho inferior · Tríceps', { pesoCorporal: true }),
  e('Flexiones declinadas', 'Pecho', 'Pecho superior', 'Empuje corporal pies elevados · foco en pecho superior y hombros', 'compuesto', 'flexiones', 'pecho_superior', 'Pecho superior · Deltoides anterior', { pesoCorporal: true }),
  e('Flexiones diamante', 'Pecho', 'Pecho medio', 'Empuje manos juntas · pecho interno y fuerte trabajo de tríceps', 'compuesto', 'flexiones', 'pecho_triceps', 'Tríceps · Pecho interno', { pesoCorporal: true }),
  e('Flexiones explosivas (con aplauso)', 'Pecho', 'Pecho medio', 'Pliometría de tren superior · potencia explosiva de pecho, hombros y tríceps', 'compuesto', 'flexiones_explosivas', 'pecho_deltoides_anterior', 'Pectoral mayor · Deltoides anterior · Tríceps', { pesoCorporal: true }),
  e('Aperturas con mancuernas', 'Pecho', 'Pecho medio', 'Aducción horizontal · máximo estiramiento del pectoral', 'aislamiento', 'aperturas_manc', 'pecho_medio', 'Pectoral mayor'),
  e('Aperturas inclinadas con mancuernas', 'Pecho', 'Pecho superior', 'Aducción inclinada · estiramiento del pecho superior', 'aislamiento', 'aperturas_manc', 'pecho_superior', 'Pecho superior'),
  e('Aperturas en máquina (pec deck)', 'Pecho', 'Pecho medio', 'Aducción guiada · tensión constante en todo el recorrido', 'aislamiento', 'pec_deck', 'pecho_medio', 'Pectoral mayor'),
  e('Cruce de poleas', 'Pecho', 'Pecho medio', 'Aducción en cable · tensión continua en estiramiento y contracción', 'aislamiento', 'cruce_poleas', 'pecho_medio', 'Pectoral mayor'),
  e('Cruce de poleas alto', 'Pecho', 'Pecho inferior', 'Aducción de arriba hacia abajo · énfasis en pecho inferior', 'aislamiento', 'cruce_poleas', 'pecho_inferior', 'Pecho inferior'),
  e('Cruce de poleas bajo', 'Pecho', 'Pecho superior', 'Aducción de abajo hacia arriba · énfasis en pecho superior', 'aislamiento', 'cruce_poleas', 'pecho_superior', 'Pecho superior'),
  e('Apertura unilateral en polea', 'Pecho', 'Pecho medio', 'Aducción a un brazo · permite cruzar la línea media para máxima contracción', 'aislamiento', 'cruce_poleas', 'pecho_medio', 'Pectoral mayor'),

  // ================= ESPALDA =================
  e('Dominadas', 'Espalda', 'Dorsales', 'Tracción vertical corporal · amplitud de espalda', 'compuesto', 'dominadas', 'dorsales_espalda_media', 'Dorsales · Espalda media · Bíceps', { pesoCorporal: true }),
  e('Dominadas supinas (chin-ups)', 'Espalda', 'Dorsales', 'Tracción vertical agarre supino · dorsales + fuerte estímulo de bíceps', 'compuesto', 'dominadas', 'dorsales_espalda_media', 'Dorsales · Bíceps · Espalda media', { pesoCorporal: true }),
  e('Dominadas agarre neutro', 'Espalda', 'Dorsales', 'Tracción vertical palmas enfrentadas · amigable con hombros y codos', 'compuesto', 'dominadas', 'dorsales_espalda_media', 'Dorsales · Espalda media · Braquial', { pesoCorporal: true }),
  e('Dominadas australianas (remo invertido)', 'Espalda', 'Espalda media', 'Tracción horizontal corporal · romboides, trapecio medio y dorsales', 'compuesto', 'remo_invertido', 'dorsales_espalda_media', 'Espalda media · Dorsales · Deltoides posterior', { pesoCorporal: true }),
  e('Jalón al pecho', 'Espalda', 'Dorsales', 'Tracción vertical en polea · amplitud de espalda y control de carga', 'compuesto', 'jalon', 'dorsales_espalda_media', 'Dorsales · Espalda media · Bíceps'),
  e('Jalón agarre estrecho', 'Espalda', 'Dorsales', 'Tracción vertical cerrada · mayor recorrido y foco en dorsal bajo', 'compuesto', 'jalon', 'dorsales', 'Dorsales · Bíceps'),
  e('Jalón agarre neutro (triángulo)', 'Espalda', 'Dorsales', 'Tracción vertical agarre neutro · tracción limpia y cómoda para hombros', 'compuesto', 'jalon', 'dorsales', 'Dorsales · Bíceps · Espalda media'),
  e('Jalón supino (palmas hacia ti)', 'Espalda', 'Dorsales', 'Tracción vertical supina · codos pegados, gran activación de dorsal bajo y bíceps', 'compuesto', 'jalon', 'dorsales', 'Dorsales · Bíceps'),
  e('Jalón unilateral en polea', 'Espalda', 'Dorsales', 'Tracción vertical a una mano · máxima contracción e igualación bilateral', 'compuesto', 'jalon', 'dorsales', 'Dorsales'),
  e('Remo Gironda (en polea baja)', 'Espalda', 'Espalda media', 'Tracción horizontal sentado clásica · densidad en espalda media y dorsales', 'compuesto', 'remo_gironda', 'dorsales_espalda_media', 'Espalda media · Dorsales · Deltoides posterior'),
  e('Remo Gironda unilateral', 'Espalda', 'Dorsales', 'Remo en polea baja a una mano · estiramiento profundo y máxima contracción del dorsal', 'compuesto', 'remo_gironda', 'dorsales_espalda_media', 'Dorsales · Espalda media'),
  e('Remo con barra', 'Espalda', 'Espalda media', 'Tracción horizontal libre · densidad de espalda y estabilidad lumbar', 'compuesto', 'remo_barra', 'dorsales_espalda_media', 'Espalda media · Dorsales · Lumbares'),
  e('Remo con barra agarre supino', 'Espalda', 'Dorsales', 'Tracción horizontal supina · codos pegados, énfasis en dorsal bajo', 'compuesto', 'remo_barra', 'dorsales_espalda_media', 'Dorsales · Espalda media · Bíceps'),
  e('Remo Pendlay', 'Espalda', 'Espalda media', 'Remo explosivo desde el suelo · potencia de espalda alta y media', 'compuesto', 'remo_barra', 'dorsales_espalda_media', 'Espalda media · Dorsales · Trapecio'),
  e('Remo con mancuerna a una mano', 'Espalda', 'Dorsales', 'Tracción horizontal unilateral · gran rango de movimiento sin fatigar lumbar', 'compuesto', 'remo_mancuerna', 'dorsales_espalda_media', 'Dorsales · Espalda media'),
  e('Remo con mancuernas en banco inclinado', 'Espalda', 'Espalda media', 'Remo con pecho apoyado · aísla espalda sin impulso ni carga lumbar', 'compuesto', 'remo_mancuerna', 'espalda_media', 'Espalda media · Dorsales · Deltoides posterior'),
  e('Remo en polea baja', 'Espalda', 'Espalda media', 'Tracción horizontal en cable · tensión constante en dorsales y romboides', 'compuesto', 'remo_polea', 'dorsales_espalda_media', 'Espalda media · Dorsales'),
  e('Remo unilateral en polea', 'Espalda', 'Dorsales', 'Tracción horizontal a un brazo · estiramiento profundo del dorsal', 'compuesto', 'remo_polea', 'dorsales', 'Dorsales · Espalda media'),
  e('Remo en máquina', 'Espalda', 'Espalda media', 'Tracción guiada con apoyo de pecho · foco puro en espalda', 'compuesto', 'remo_maquina', 'dorsales_espalda_media', 'Espalda media · Dorsales'),
  e('Remo unilateral en máquina', 'Espalda', 'Dorsales', 'Tracción guiada a un brazo · corrige desbalances entre lados', 'compuesto', 'remo_maquina', 'dorsales_espalda_media', 'Dorsales · Espalda media'),
  e('Remo en barra T', 'Espalda', 'Espalda media', 'Tracción horizontal pesada · gran densidad en espalda media y trapecio', 'compuesto', 'remo_barra', 'dorsales_espalda_media', 'Espalda media · Dorsales · Trapecio'),
  e('Remo Meadows unilateral', 'Espalda', 'Espalda media', 'Remo unilateral con barra en landmine · enorme estímulo en dorsal alto y espalda media', 'compuesto', 'remo_meadows', 'dorsales_espalda_media', 'Dorsales · Espalda media · Deltoides posterior'),
  e('Pullover en polea', 'Espalda', 'Dorsales', 'Extensión de hombro · aísla el dorsal sin que el bíceps limite', 'aislamiento', 'pullover', 'dorsales', 'Dorsales'),
  e('Pullover con mancuerna', 'Espalda', 'Dorsales', 'Extensión de hombro en banco · gran estiramiento de dorsal y serrato', 'aislamiento', 'pullover', 'dorsales', 'Dorsales · Serrato'),
  e('Pullover en máquina', 'Espalda', 'Dorsales', 'Extensión guiada · tensión brutal y constante en dorsales', 'aislamiento', 'pullover', 'dorsales', 'Dorsales'),
  e('Hiperextensiones lumbares', 'Espalda', 'Lumbares', 'Extensión de columna/cadera · fortalece espalda baja y glúteos', 'aislamiento', 'hiperextensiones', 'gluteos_isquios_lumbares', 'Lumbares · Glúteos · Isquios', { pesoCorporal: true }),
  e('Encogimientos (trapecio)', 'Espalda', 'Trapecio', 'Elevación escapular · foco directo en trapecio superior', 'aislamiento', 'encogimientos', 'trapecio', 'Trapecio superior'),
  e('Colgado pasivo en barra (dead hang)', 'Espalda', 'Espalda general', 'Descompresión espinal, movilidad de hombros y fuerza de agarre por tiempo', 'aislamiento', 'dead_hang', 'antebrazos', 'Antebrazos · Agarre · Dorsales', { pesoCorporal: true, unidad: 'tiempo' }),

  // ================= HOMBROS =================
  e('Press militar con barra', 'Hombros', 'Deltoides anterior', 'Empuje vertical de pie · fuerza de hombros, tríceps y core', 'compuesto', 'press_militar_barra', 'deltoides_anterior_lateral', 'Deltoides anterior · Deltoides lateral · Tríceps'),
  e('Press militar con mancuernas', 'Hombros', 'Deltoides anterior', 'Empuje vertical libre · mayor rango natural y simetría de hombros', 'compuesto', 'press_militar_manc', 'deltoides_anterior_lateral', 'Deltoides anterior · Deltoides lateral · Tríceps'),
  e('Press militar unilateral con mancuerna', 'Hombros', 'Deltoides anterior', 'Empuje vertical a un brazo · hombros + fuerte estabilización de core', 'compuesto', 'press_militar_manc', 'deltoides_anterior_lateral', 'Deltoides anterior · Deltoides lateral · Core'),
  e('Press militar sentado con barra', 'Hombros', 'Deltoides anterior', 'Empuje vertical con respaldo · elimina impulso de piernas', 'compuesto', 'press_militar_barra', 'deltoides_anterior_lateral', 'Deltoides anterior · Deltoides lateral · Tríceps'),
  e('Press militar en multipower (Smith)', 'Hombros', 'Deltoides anterior', 'Empuje vertical guiado · máxima estabilidad para sobrecargar hombros', 'compuesto', 'press_militar_barra', 'deltoides_anterior_lateral', 'Deltoides anterior · Deltoides lateral · Tríceps'),
  e('Press de hombros con mancuernas', 'Hombros', 'Deltoides anterior', 'Empuje vertical sentado · control cómodo y seguro para hombros', 'compuesto', 'press_militar_manc', 'deltoides_anterior_lateral', 'Deltoides anterior · Deltoides lateral · Tríceps'),
  e('Press Arnold', 'Hombros', 'Hombros general', 'Empuje vertical con rotación · activa deltoides anterior y lateral', 'compuesto', 'press_arnold', 'deltoides_anterior_lateral', 'Deltoides anterior · Deltoides lateral'),
  e('Press de hombros en máquina', 'Hombros', 'Deltoides anterior', 'Empuje vertical guiado · alta estabilidad para progresar seguro', 'compuesto', 'press_militar_manc', 'deltoides_anterior_lateral', 'Deltoides anterior · Deltoides lateral · Tríceps'),
  e('Flexiones en pica (pike push-ups)', 'Hombros', 'Deltoides anterior', 'Empuje vertical corporal · fortalece hombros sin equipamiento', 'compuesto', 'flexiones_pica', 'deltoides_anterior_lateral', 'Deltoides anterior · Deltoides lateral · Tríceps', { pesoCorporal: true }),
  e('Elevaciones laterales con mancuernas', 'Hombros', 'Deltoides lateral', 'Abducción de hombro · da amplitud visual a los hombros', 'aislamiento', 'elev_laterales', 'deltoides_lateral', 'Deltoides lateral'),
  e('Elevaciones laterales en polea', 'Hombros', 'Deltoides lateral', 'Abducción en cable · tensión fuerte desde el inicio del movimiento', 'aislamiento', 'elev_laterales', 'deltoides_lateral', 'Deltoides lateral'),
  e('Elevaciones laterales unilaterales en polea', 'Hombros', 'Deltoides lateral', 'Abducción a un brazo · máxima tensión en estiramiento del deltoides medio', 'aislamiento', 'elev_laterales', 'deltoides_lateral', 'Deltoides lateral'),
  e('Elevaciones laterales inclinado en banco', 'Hombros', 'Deltoides lateral', 'De costado en banco inclinado · máxima carga en estiramiento del hombro lateral', 'aislamiento', 'elev_laterales', 'deltoides_lateral', 'Deltoides lateral'),
  e('Elevaciones laterales en máquina', 'Hombros', 'Deltoides lateral', 'Abducción guiada · evita balanceo y aísla el deltoides lateral', 'aislamiento', 'elev_laterales', 'deltoides_lateral', 'Deltoides lateral'),
  e('Elevaciones frontales', 'Hombros', 'Deltoides anterior', 'Flexión de hombro · trabajo directo de la parte frontal del hombro', 'aislamiento', 'elev_frontales', 'deltoides_anterior', 'Deltoides anterior'),
  e('Elevaciones frontales con disco', 'Hombros', 'Deltoides anterior', 'Flexión de hombro con agarre neutro · cómodo para las muñecas', 'aislamiento', 'elev_frontales', 'deltoides_anterior', 'Deltoides anterior'),
  e('Pájaros (deltoides posterior)', 'Hombros', 'Deltoides posterior', 'Abducción horizontal · parte trasera del hombro y salud postural', 'aislamiento', 'pajaros', 'deltoides_posterior', 'Deltoides posterior'),
  e('Pájaros en máquina (reverse pec deck)', 'Hombros', 'Deltoides posterior', 'Abducción horizontal guiada · gran aislamiento del deltoides posterior', 'aislamiento', 'pajaros', 'deltoides_posterior', 'Deltoides posterior'),
  e('Pájaros en polea', 'Hombros', 'Deltoides posterior', 'Cruce posterior en cable · tensión constante sin puntos muertos', 'aislamiento', 'pajaros', 'deltoides_posterior', 'Deltoides posterior'),
  e('Vuelos posteriores unilaterales en polea', 'Hombros', 'Deltoides posterior', 'Abducción horizontal a un brazo en cable · línea de tiro exacta para hombro posterior', 'aislamiento', 'pajaros', 'deltoides_posterior', 'Deltoides posterior'),
  e('Face pull', 'Hombros', 'Deltoides posterior', 'Tracción a la cara con rotación externa · deltoides posterior y manguito rotador', 'aislamiento', 'face_pull', 'deltoides_posterior_espalda_media', 'Deltoides posterior · Espalda media · Trapecio'),
  e('Remo al mentón', 'Hombros', 'Deltoides lateral', 'Tracción vertical · deltoides lateral y trapecio superior', 'compuesto', 'remo_menton', 'deltoides_anterior_lateral', 'Deltoides lateral · Trapecio superior'),

  // ================= BRAZOS =================
  e('Curl con barra', 'Brazos', 'Bíceps', 'Flexión de codo supina · constructor clásico de masa en bíceps', 'aislamiento', 'curl_barra', 'biceps', 'Bíceps braquial'),
  e('Curl con barra Z', 'Brazos', 'Bíceps', 'Flexión de codo barra curva · reduce estrés en muñecas y antebrazos', 'aislamiento', 'curl_barra', 'biceps', 'Bíceps braquial'),
  e('Curl con mancuernas', 'Brazos', 'Bíceps', 'Flexión de codo con supinación · trabajo completo de ambas cabezas', 'aislamiento', 'curl_manc', 'biceps', 'Bíceps braquial'),
  e('Curl alterno con mancuernas', 'Brazos', 'Bíceps', 'Flexión alterna · permite máxima concentración brazo por brazo', 'aislamiento', 'curl_manc', 'biceps', 'Bíceps braquial'),
  e('Curl martillo', 'Brazos', 'Bíceps', 'Agarre neutro · énfasis en braquial, braquiorradial (antebrazo) y bíceps', 'aislamiento', 'curl_martillo', 'biceps_antebrazos', 'Bíceps · Braquial · Antebrazos'),
  e('Curl martillo en polea con cuerda', 'Brazos', 'Bíceps', 'Agarre neutro en cable · tensión continua en braquial y antebrazo', 'aislamiento', 'curl_martillo', 'biceps_antebrazos', 'Bíceps · Braquial · Antebrazos'),
  e('Curl Zottman', 'Brazos', 'Bíceps', 'Sube supino y baja prono · trabaja bíceps al subir y antebrazos al bajar', 'aislamiento', 'curl_zottman', 'biceps_antebrazos', 'Bíceps · Antebrazos · Braquial'),
  e('Curl predicador (banco Scott)', 'Brazos', 'Bíceps', 'Brazos apoyados al frente · cero balanceo, foco en porción corta y estiramiento', 'aislamiento', 'curl_predicador', 'biceps', 'Bíceps braquial'),
  e('Curl predicador unilateral', 'Brazos', 'Bíceps', 'Banco Scott a un brazo · corrige asimetrías y máximo control', 'aislamiento', 'curl_predicador', 'biceps', 'Bíceps braquial'),
  e('Curl en máquina', 'Brazos', 'Bíceps', 'Flexión guiada · tensión estable de principio a fin sin trampa', 'aislamiento', 'curl_predicador', 'biceps', 'Bíceps braquial'),
  e('Curl concentrado', 'Brazos', 'Bíceps', 'Codo apoyado en muslo · aislamiento total del pico del bíceps', 'aislamiento', 'curl_manc', 'biceps', 'Bíceps braquial'),
  e('Curl en polea', 'Brazos', 'Bíceps', 'Flexión en cable · tensión constante de abajo hasta arriba', 'aislamiento', 'curl_polea', 'biceps', 'Bíceps braquial'),
  e('Curl unilateral en polea (Bayesian)', 'Brazos', 'Bíceps', 'Brazo detrás del torso · estiramiento extremo de la cabeza larga del bíceps', 'aislamiento', 'curl_polea', 'biceps', 'Bíceps (cabeza larga)'),
  e('Curl inclinado con mancuernas', 'Brazos', 'Bíceps', 'Banco a 45° · estira al máximo la cabeza larga del bíceps', 'aislamiento', 'curl_inclinado', 'biceps', 'Bíceps (cabeza larga)'),
  e('Curl spider', 'Brazos', 'Bíceps', 'Pecho apoyado en banco inclinado · máxima tensión en la contracción final', 'aislamiento', 'curl_predicador', 'biceps', 'Bíceps braquial'),
  e('Curl invertido con barra', 'Brazos', 'Antebrazos', 'Agarre prono (palmas abajo) · extensores del antebrazo y braquial', 'aislamiento', 'curl_invertido', 'biceps_antebrazos', 'Antebrazos · Braquial · Bíceps'),
  e('Curl de muñeca (antebrazos)', 'Brazos', 'Antebrazos', 'Flexión o extensión de muñeca · aislamiento directo del antebrazo', 'aislamiento', 'curl_muneca', 'antebrazos', 'Antebrazos'),

  e('Press francés', 'Brazos', 'Tríceps', 'Extensión de codo acostado · foco en cabeza larga del tríceps', 'aislamiento', 'press_frances', 'triceps', 'Tríceps braquial'),
  e('Press francés con mancuernas', 'Brazos', 'Tríceps', 'Extensión acostado con agarre neutro · menos estrés en codos', 'aislamiento', 'press_frances', 'triceps', 'Tríceps braquial'),
  e('Extensión de tríceps en polea', 'Brazos', 'Tríceps', 'Empuje en cable (pushdown) · cabeza lateral y medial del tríceps', 'aislamiento', 'ext_triceps_polea', 'triceps', 'Tríceps braquial'),
  e('Extensión de tríceps con cuerda', 'Brazos', 'Tríceps', 'Pushdown con cuerda · permite abrir al final para mayor contracción', 'aislamiento', 'ext_triceps_polea', 'triceps', 'Tríceps braquial'),
  e('Extensión de tríceps unilateral en polea', 'Brazos', 'Tríceps', 'Extensión a un brazo · gran conexión mente-músculo y simetría', 'aislamiento', 'ext_triceps_polea', 'triceps', 'Tríceps braquial'),
  e('Extensión de tríceps katana en polea', 'Brazos', 'Tríceps', 'Doble polea cruzada sobre la cabeza · estiramiento brutal y cero estrés en codos', 'aislamiento', 'ext_triceps_cabeza', 'triceps', 'Tríceps (cabeza larga)'),
  e('Extensión de tríceps en máquina', 'Brazos', 'Tríceps', 'Extensión guiada · carga estable y segura para aislar el tríceps', 'aislamiento', 'ext_triceps_polea', 'triceps', 'Tríceps braquial'),
  e('Extensión sobre la cabeza con mancuerna', 'Brazos', 'Tríceps', 'Brazo elevado · máximo estiramiento de la cabeza larga del tríceps', 'aislamiento', 'ext_triceps_cabeza', 'triceps', 'Tríceps (cabeza larga)'),
  e('Extensión sobre la cabeza unilateral', 'Brazos', 'Tríceps', 'A una mano tras nuca · estira profundo la cabeza larga sin compensar', 'aislamiento', 'ext_triceps_cabeza', 'triceps', 'Tríceps (cabeza larga)'),
  e('Extensión sobre la cabeza en polea', 'Brazos', 'Tríceps', 'En cable por encima de la cabeza · estiramiento + tensión constante', 'aislamiento', 'ext_triceps_cabeza', 'triceps', 'Tríceps (cabeza larga)'),
  e('Patada de tríceps', 'Brazos', 'Tríceps', 'Extensión en posición acortada · foco en la contracción máxima final', 'aislamiento', 'patada_triceps', 'triceps', 'Tríceps braquial'),
  e('Fondos en banco', 'Brazos', 'Tríceps', 'Empuje corporal en banco · práctico para tríceps', 'compuesto', 'fondos_triceps', 'pecho_triceps', 'Tríceps · Pecho inferior', { pesoCorporal: true }),
  e('Fondos en paralelas (tríceps)', 'Brazos', 'Tríceps', 'Torso vertical en paralelas · gran sobrecarga en tríceps', 'compuesto', 'fondos_triceps', 'pecho_triceps', 'Tríceps · Pecho inferior', { pesoCorporal: true }),
  e('Fondos en máquina', 'Brazos', 'Tríceps', 'Empuje sentado guiado · carga exacta para tríceps sin balanceo', 'compuesto', 'fondos_triceps', 'pecho_triceps', 'Tríceps · Pecho inferior'),
  e('Press banca agarre cerrado', 'Brazos', 'Tríceps', 'Empuje pesado manos cerradas · fuerza máxima de tríceps y pecho', 'compuesto', 'press_cerrado', 'pecho_triceps', 'Tríceps · Pectoral mayor'),

  // ================= PIERNAS =================
  e('Peso muerto convencional', 'Piernas', 'Isquios', 'Bisagra de cadera · cadena posterior completa (glúteos, isquios y espalda baja)', 'compuesto', 'peso_muerto', 'gluteos_isquios_lumbares', 'Glúteos · Isquios · Lumbares · Espalda'),
  e('Peso muerto con barra hexagonal (trap bar)', 'Piernas', 'Cuádriceps', 'Levantamiento neutro · híbrido entre sentadilla y peso muerto, amigable con la lumbar', 'compuesto', 'peso_muerto_trap', 'cuadriceps_gluteos', 'Cuádriceps · Glúteos · Isquios · Espalda'),
  e('Sentadilla con barra', 'Piernas', 'Cuádriceps', 'Dominante de rodilla · cuádriceps, glúteos y fuerza general', 'compuesto', 'sentadilla_barra', 'cuadriceps_gluteos', 'Cuádriceps · Glúteos · Core'),
  e('Sentadilla en multipower (Smith)', 'Piernas', 'Cuádriceps', 'Sentadilla guiada · permite adelantar los pies para enfocar cuádriceps o glúteos', 'compuesto', 'sentadilla_barra', 'cuadriceps_gluteos', 'Cuádriceps · Glúteos'),
  e('Sentadilla frontal', 'Piernas', 'Cuádriceps', 'Barra al frente · torso muy vertical, máximo foco en cuádriceps y core', 'compuesto', 'sentadilla_frontal', 'cuadriceps_gluteos', 'Cuádriceps · Glúteos · Core'),
  e('Sentadilla goblet', 'Piernas', 'Cuádriceps', 'Mancuerna al pecho · excelente para aprender profundidad y cuidar espalda', 'compuesto', 'sentadilla_goblet', 'cuadriceps_gluteos', 'Cuádriceps · Glúteos'),
  e('Sentadilla búlgara', 'Piernas', 'Cuádriceps', 'Unilateral pie atrás elevado · adaptable a cuádriceps o glúteo según inclinación', 'compuesto', 'sentadilla_bulgara', 'cuadriceps_gluteos', 'Cuádriceps · Glúteos · Estabilidad'),
  e('Sentadilla hack', 'Piernas', 'Cuádriceps', 'Sentadilla guiada · elimina fatiga lumbar y aísla brutalmente el cuádriceps', 'compuesto', 'sentadilla_hack', 'cuadriceps_gluteos', 'Cuádriceps · Glúteos'),
  e('Sentadilla péndulo', 'Piernas', 'Cuádriceps', 'Máquina en arco · profundísima flexión de rodilla sin carga en columna', 'compuesto', 'sentadilla_hack', 'cuadriceps_gluteos', 'Cuádriceps · Glúteos'),
  e('Sentadilla sumo', 'Piernas', 'Aductores', 'Piernas abiertas y puntas afuera · énfasis en aductores, glúteos y cuádriceps', 'compuesto', 'sentadilla_sumo', 'cuadriceps_gluteos_aductores', 'Aductores · Glúteos · Cuádriceps'),
  e('Sentadilla libre (peso corporal)', 'Piernas', 'Cuádriceps', 'Patrón básico corporal · resistencia y movilidad de piernas', 'compuesto', 'sentadilla_goblet', 'cuadriceps_gluteos', 'Cuádriceps · Glúteos', { pesoCorporal: true }),
  e('Sentadilla a una pierna (pistol squat)', 'Piernas', 'Cuádriceps', 'Unilateral avanzada corporal · fuerza, equilibrio y movilidad de tobillo', 'compuesto', 'sentadilla_bulgara', 'cuadriceps_gluteos', 'Cuádriceps · Glúteos', { pesoCorporal: true }),
  e('Sentadilla isométrica en pared (wall sit)', 'Piernas', 'Cuádriceps', 'Isometría por tiempo · resistencia de cuádriceps y salud del tendón rotuliano', 'aislamiento', 'wall_sit', 'cuadriceps', 'Cuádriceps', { pesoCorporal: true, unidad: 'tiempo' }),
  e('Prensa de piernas', 'Piernas', 'Cuádriceps', 'Empuje guiado de piernas · permite mover altas cargas cuidando la espalda', 'compuesto', 'prensa', 'cuadriceps_gluteos', 'Cuádriceps · Glúteos'),
  e('Prensa horizontal', 'Piernas', 'Cuádriceps', 'Empuje sentado horizontal · muy cómoda para la espalda baja', 'compuesto', 'prensa', 'cuadriceps_gluteos', 'Cuádriceps · Glúteos'),
  e('Prensa a una pierna (unilateral)', 'Piernas', 'Cuádriceps', 'Empuje guiado unilateral · iguala fuerza entre pierna izquierda y derecha', 'compuesto', 'prensa', 'cuadriceps_gluteos', 'Cuádriceps · Glúteos'),
  e('Zancadas (estocadas)', 'Piernas', 'Cuádriceps', 'Unilateral dinámica · cuádriceps, glúteos y estabilidad de cadera', 'compuesto', 'zancadas', 'cuadriceps_gluteos', 'Cuádriceps · Glúteos'),
  e('Zancadas caminando', 'Piernas', 'Glúteos', 'Zancadas continuas · gran demanda metabólica en glúteos y cuádriceps', 'compuesto', 'zancadas', 'cuadriceps_gluteos', 'Glúteos · Cuádriceps', { permiteMetros: true }),
  e('Zancadas inversas', 'Piernas', 'Glúteos', 'Paso hacia atrás · más amigables con las rodillas y mayor foco en glúteo', 'compuesto', 'zancadas', 'cuadriceps_gluteos', 'Glúteos · Cuádriceps'),
  e('Peso muerto rumano', 'Piernas', 'Isquios', 'Bisagra de cadera · estiramiento profundo de isquios y glúteos', 'compuesto', 'peso_muerto_rumano', 'gluteos_isquios_lumbares', 'Isquios · Glúteos · Lumbares'),
  e('Peso muerto rumano con mancuernas', 'Piernas', 'Isquios', 'Bisagra con mancuernas · trayectoria cómoda pegada a las piernas', 'compuesto', 'peso_muerto_rumano', 'gluteos_isquios_lumbares', 'Isquios · Glúteos · Lumbares'),
  e('Peso muerto rumano a una pierna', 'Piernas', 'Isquios', 'Bisagra unilateral · isquios, glúteo medio y equilibrio', 'compuesto', 'peso_muerto_rumano', 'gluteos_isquios_lumbares', 'Isquios · Glúteos · Lumbares'),
  e('Peso muerto piernas rígidas', 'Piernas', 'Isquios', 'Rodillas casi extendidas · máxima tensión en isquiotibiales', 'compuesto', 'peso_muerto_rumano', 'gluteos_isquios_lumbares', 'Isquios · Glúteos · Lumbares'),
  e('Buenos días (Good morning)', 'Piernas', 'Isquios', 'Bisagra con barra en espalda · gran fortaleza de isquios, glúteos y lumbares', 'compuesto', 'buenos_dias', 'gluteos_isquios_lumbares', 'Isquios · Glúteos · Lumbares'),
  e('Pull-through en polea', 'Piernas', 'Glúteos', 'Bisagra de cadera en cable · aprende extensión de cadera con cero estrés lumbar', 'compuesto', 'pull_through', 'gluteos_isquios_lumbares', 'Glúteos · Isquios'),
  e('Extensión de cuádriceps', 'Piernas', 'Cuádriceps', 'Extensión de rodilla guiada · aísla el cuádriceps (incluyendo recto femoral)', 'aislamiento', 'ext_cuadriceps', 'cuadriceps', 'Cuádriceps'),
  e('Extensión de cuádriceps a una pierna', 'Piernas', 'Cuádriceps', 'Extensión unilateral · corrige diferencias de fuerza en rodilla', 'aislamiento', 'ext_cuadriceps', 'cuadriceps', 'Cuádriceps'),
  e('Curl femoral acostado', 'Piernas', 'Isquios', 'Flexión de rodilla acostado · aísla isquios en posición de cadera extendida', 'aislamiento', 'curl_femoral', 'isquios', 'Isquiotibiales'),
  e('Curl femoral sentado', 'Piernas', 'Isquios', 'Flexión de rodilla sentado · isquios estirados desde la cadera (altísima hipertrofia)', 'aislamiento', 'curl_femoral', 'isquios', 'Isquiotibiales'),
  e('Curl femoral a una pierna', 'Piernas', 'Isquios', 'Flexión de rodilla unilateral · foco independiente en cada isquiotibial', 'aislamiento', 'curl_femoral', 'isquios', 'Isquiotibiales'),
  e('Aductores en máquina', 'Piernas', 'Aductores', 'Aducción de cadera · cara interna del muslo y estabilidad en sentadillas', 'aislamiento', 'aductores', 'aductores', 'Aductores'),
  e('Plancha Copenhague', 'Piernas', 'Aductores', 'Isometría lateral por tiempo · máxima fuerza de aductores, oblicuos y prevención de pubalgia', 'aislamiento', 'plancha_copenhague', 'aductores', 'Aductores · Oblicuos · Core lateral', { pesoCorporal: true, unidad: 'tiempo' }),
  e('Hip thrust con barra', 'Piernas', 'Glúteos', 'Extensión de cadera con espalda apoyada · máxima activación del glúteo mayor', 'compuesto', 'hip_thrust', 'gluteos', 'Glúteos · Isquios'),
  e('Hip thrust en máquina', 'Piernas', 'Glúteos', 'Empuje de cadera guiado · montaje rápido y tensión estable en glúteos', 'compuesto', 'hip_thrust', 'gluteos', 'Glúteos'),
  e('Hip thrust a una pierna', 'Piernas', 'Glúteos', 'Empuje unilateral · glúteo mayor y estabilizadores de pelvis', 'compuesto', 'hip_thrust', 'gluteos', 'Glúteos'),
  e('Puente de glúteos', 'Piernas', 'Glúteos', 'Extensión de cadera desde el suelo · activación directa de glúteos sin carga lumbar', 'compuesto', 'hip_thrust', 'gluteos', 'Glúteos', { pesoCorporal: true }),
  e('Puente de glúteos a una pierna', 'Piernas', 'Glúteos', 'Puente unilateral corporal · gran estímulo de glúteo sin barra', 'compuesto', 'hip_thrust', 'gluteos', 'Glúteos', { pesoCorporal: true }),
  e('Abductores en máquina', 'Piernas', 'Glúteos', 'Abducción de cadera · glúteo medio y zona superior/lateral del glúteo', 'aislamiento', 'abductores', 'gluteos', 'Glúteo medio'),
  e('Abducción de cadera en polea', 'Piernas', 'Glúteos', 'Abducción de pie en cable · glúteo medio con tensión continua', 'aislamiento', 'abductores', 'gluteos', 'Glúteo medio'),
  e('Patada de glúteo en polea', 'Piernas', 'Glúteos', 'Extensión de cadera en cable · aislamiento preciso del glúteo', 'aislamiento', 'patada_gluteo', 'gluteos', 'Glúteo mayor'),
  e('Patada de glúteo en máquina', 'Piernas', 'Glúteos', 'Extensión guiada · contracción pura de glúteo con soporte corporal', 'aislamiento', 'patada_gluteo', 'gluteos', 'Glúteo mayor'),
  e('Step-up al cajón', 'Piernas', 'Glúteos', 'Subida unilateral al cajón · glúteos y cuádriceps con bajo impacto', 'compuesto', 'step_up', 'cuadriceps_gluteos', 'Glúteos · Cuádriceps'),
  e('Peso muerto sumo', 'Piernas', 'Glúteos', 'Postura ancha · más glúteo, aductores y cuádriceps con menos palanca lumbar', 'compuesto', 'peso_muerto_sumo', 'cuadriceps_gluteos_aductores', 'Glúteos · Aductores · Cuádriceps · Isquios'),
  e('Elevación de talones de pie', 'Piernas', 'Pantorrillas', 'Rodilla extendida · énfasis principal en el gastrocnemio (gemelo)', 'aislamiento', 'pantorrillas', 'pantorrillas', 'Pantorrillas (gemelo)'),
  e('Elevación de talones a una pierna', 'Piernas', 'Pantorrillas', 'Unilateral corporal · máxima sobrecarga sin máquina', 'aislamiento', 'pantorrillas', 'pantorrillas', 'Pantorrillas (gemelo)', { pesoCorporal: true }),
  e('Elevación de talones sentado', 'Piernas', 'Pantorrillas', 'Rodilla flexionada a 90° · foco directo en el sóleo (músculo profundo)', 'aislamiento', 'pantorrillas', 'pantorrillas', 'Pantorrillas (sóleo)'),
  e('Elevación de talones en prensa', 'Piernas', 'Pantorrillas', 'Empuje de puntas en prensa · sobrecarga progresiva cómoda sin cargar hombros', 'aislamiento', 'pantorrillas', 'pantorrillas', 'Pantorrillas'),

  // ================= CORE =================
  e('Plancha', 'Core', 'Estabilidad', 'Anti-extensión isométrica por tiempo · transverso abdominal y estabilidad lumbar', 'aislamiento', 'plancha', 'abdominales_oblicuos', 'Abdominales · Oblicuos · Core profundo', { pesoCorporal: true, unidad: 'tiempo' }),
  e('Plancha lateral', 'Core', 'Oblicuos', 'Anti-flexión lateral por tiempo · oblicuos y cuadrado lumbar', 'aislamiento', 'plancha_lateral', 'abdominales_oblicuos', 'Oblicuos · Core lateral', { pesoCorporal: true, unidad: 'tiempo' }),
  e('Hollow body hold', 'Core', 'Estabilidad', 'Isometría gimnástica por tiempo · tensión total del core anterior', 'aislamiento', 'hollow_hold', 'abdominales_oblicuos', 'Abdominales · Core profundo', { pesoCorporal: true, unidad: 'tiempo' }),
  e('Crunch abdominal', 'Core', 'Abdominales', 'Flexión de tronco · recto abdominal (zona frontal)', 'aislamiento', 'crunch', 'abdominales', 'Recto abdominal', { pesoCorporal: true }),
  e('Abdominales en V (V-ups)', 'Core', 'Abdominales', 'Flexión simultánea de tronco y piernas · abdomen superior e inferior', 'aislamiento', 'crunch', 'abdominales', 'Recto abdominal', { pesoCorporal: true }),
  e('Crunch bicicleta', 'Core', 'Oblicuos', 'Flexión con rotación · oblicuos y recto abdominal', 'aislamiento', 'crunch', 'abdominales_oblicuos', 'Oblicuos · Recto abdominal', { pesoCorporal: true }),
  e('Crunch en polea', 'Core', 'Abdominales', 'Flexión de tronco con cable · permite cargar peso de forma progresiva', 'aislamiento', 'crunch_polea', 'abdominales', 'Recto abdominal'),
  e('Crunch en máquina', 'Core', 'Abdominales', 'Flexión guiada · sobrecarga controlada del recto abdominal', 'aislamiento', 'crunch_polea', 'abdominales', 'Recto abdominal'),
  e('Elevación de piernas colgado', 'Core', 'Abdominales', 'Retroversión pélvica colgado · énfasis en porción inferior del abdomen', 'aislamiento', 'elev_piernas', 'abdominales', 'Recto abdominal', { pesoCorporal: true }),
  e('Elevación de rodillas colgado', 'Core', 'Abdominales', 'Versión más controlada · abdomen inferior sin exceso de flexores de cadera', 'aislamiento', 'elev_piernas', 'abdominales', 'Recto abdominal', { pesoCorporal: true }),
  e('Elevación de piernas en silla romana', 'Core', 'Abdominales', 'Antebrazos apoyados · elimina fatiga de agarre y balanceo', 'aislamiento', 'elev_piernas', 'abdominales', 'Recto abdominal', { pesoCorporal: true }),
  e('Rueda abdominal', 'Core', 'Estabilidad', 'Anti-extensión dinámica · tensión brutal en todo el core', 'aislamiento', 'rueda_abs', 'abdominales_oblicuos', 'Abdominales · Oblicuos · Dorsales', { pesoCorporal: true }),
  e('Russian twist', 'Core', 'Oblicuos', 'Rotación de tronco · oblicuos y control rotacional', 'aislamiento', 'russian_twist', 'abdominales_oblicuos', 'Oblicuos · Recto abdominal', { pesoCorporal: true }),
  e('Pallof press', 'Core', 'Estabilidad', 'Anti-rotación en polea · fortalece oblicuos y protege la columna', 'aislamiento', 'pallof', 'abdominales_oblicuos', 'Oblicuos · Core profundo'),
  e('Leñador en polea (woodchopper)', 'Core', 'Oblicuos', 'Rotación diagonal en cable · potencia de oblicuos y core funcional', 'aislamiento', 'woodchopper', 'abdominales_oblicuos', 'Oblicuos · Core'),
  e('Dead bug', 'Core', 'Estabilidad', 'Estabilidad lumbo-pélvica · enseña a activar el abdomen sin arquear la espalda', 'aislamiento', 'dead_bug', 'abdominales_oblicuos', 'Core profundo · Abdominales', { pesoCorporal: true }),

  // ================= PLIOMETRÍA =================
  e('Saltos al cajón (box jump)', 'Pliometría', 'Saltos verticales', 'Salto explosivo al cajón · potencia de extensión de cadera, cuádriceps y glúteos', 'compuesto', 'box_jump', 'cuadriceps_gluteos_pantorrillas', 'Cuádriceps · Glúteos · Pantorrillas', { pesoCorporal: true }),
  e('Saltos de longitud (broad jump)', 'Pliometría', 'Saltos horizontales', 'Salto horizontal máximo · potencia explosiva de glúteos, isquios y cuádriceps', 'compuesto', 'broad_jump', 'cuadriceps_gluteos_pantorrillas', 'Cuádriceps · Glúteos · Pantorrillas', { pesoCorporal: true, permiteMetros: true }),
  e('Saltos con sentadilla (jump squat)', 'Pliometría', 'Saltos verticales', 'Sentadilla explosiva con salto · potencia vertical de piernas', 'compuesto', 'jump_squat', 'cuadriceps_gluteos_pantorrillas', 'Cuádriceps · Glúteos · Pantorrillas', { pesoCorporal: true }),
  e('Saltos con zancada alterna (lunge jumps)', 'Pliometría', 'Saltos verticales', 'Pliometría unilateral · potencia, coordinación y resistencia de piernas', 'compuesto', 'lunge_jumps', 'cuadriceps_gluteos_pantorrillas', 'Cuádriceps · Glúteos · Pantorrillas', { pesoCorporal: true }),
  e('Saltos en profundidad (depth jump)', 'Pliometría', 'Saltos verticales', 'Pliometría reactiva desde cajón · fuerza reactiva de tendón y salto vertical', 'compuesto', 'depth_jump', 'cuadriceps_gluteos_pantorrillas', 'Cuádriceps · Glúteos · Pantorrillas', { pesoCorporal: true }),
  e('Saltos laterales (skater jumps)', 'Pliometría', 'Agilidad', 'Desplazamiento lateral explosivo · glúteo medio, estabilidad de rodilla y agilidad', 'compuesto', 'skater_jumps', 'cuadriceps_gluteos_pantorrillas', 'Glúteos · Cuádriceps · Pantorrillas', { pesoCorporal: true }),
  e('Saltos a una pierna (single-leg hop)', 'Pliometría', 'Saltos horizontales', 'Salto unilateral · potencia elástica de tobillo, pantorrillas y pierna', 'compuesto', 'single_leg_hop', 'cuadriceps_gluteos_pantorrillas', 'Cuádriceps · Glúteos · Pantorrillas', { pesoCorporal: true, permiteMetros: true }),
  e('Saltos a la cuerda (comba)', 'Pliometría', 'Agilidad', 'Pliometría rítmica por tiempo · resistencia de pantorrillas, coordinación y cardio', 'aislamiento', 'salto_cuerda', 'pantorrillas', 'Pantorrillas · Core · Hombros', { pesoCorporal: true, unidad: 'tiempo' }),
  e('Lanzamiento de balón medicinal (slam)', 'Pliometría', 'Potencia tren superior', 'Lanzamiento explosivo al suelo · potencia de core, dorsales y hombros', 'compuesto', 'medball_slam', 'abdominales_oblicuos', 'Core · Dorsales · Hombros'),
  e('Pase de pecho con balón medicinal', 'Pliometría', 'Potencia tren superior', 'Empuje explosivo contra pared · potencia horizontal de pecho y tríceps', 'compuesto', 'medball_chest', 'pecho_deltoides_anterior', 'Pectoral mayor · Tríceps · Deltoides anterior'),

  // ================= OTROS =================
  e('Farmer walk (paseo del granjero)', 'Otros', 'Fuerza / Agarre', 'Transporte pesado por metros o tiempo · agarre, trapecios y core', 'compuesto', 'farmer_walk', 'cuerpo_completo', 'Antebrazos · Trapecio · Core · Piernas', { unidad: 'metros' }),
  e('Paseo de maleta unilateral (suitcase carry)', 'Otros', 'Fuerza / Agarre', 'Carga a un solo lado por metros o tiempo · oblicuos, agarre y postura', 'compuesto', 'farmer_walk', 'abdominales_oblicuos', 'Oblicuos · Antebrazos · Trapecio', { unidad: 'metros' }),
  e('Empuje de trineo (sled push)', 'Otros', 'Cuerpo completo', 'Empuje por metros · potencia de piernas y cardio sin impacto excéntrico', 'compuesto', 'trineo', 'cuadriceps_gluteos_pantorrillas', 'Cuádriceps · Glúteos · Pantorrillas', { unidad: 'metros' }),
  e('Arrastre de trineo (sled pull)', 'Otros', 'Cuerpo completo', 'Arrastre hacia atrás por metros · cuádriceps, salud de rodillas y resistencia', 'compuesto', 'trineo', 'cuadriceps_gluteos', 'Cuádriceps · Glúteos · Espalda', { unidad: 'metros' }),
  e('Clean (cargada)', 'Otros', 'Cuerpo completo', 'Levantamiento olímpico · potencia explosiva de cadera, espalda y hombros', 'compuesto', 'clean', 'cuerpo_completo', 'Piernas · Glúteos · Espalda · Hombros'),
  e('Kettlebell swing', 'Otros', 'Cuerpo completo', 'Bisagra explosiva · potencia de glúteos, isquios y cardio', 'compuesto', 'kb_swing', 'gluteos_isquios_lumbares', 'Glúteos · Isquios · Lumbares'),
  e('Burpees', 'Otros', 'Cuerpo completo', 'Acondicionamiento corporal · resistencia cardiovascular y cuerpo completo', 'compuesto', 'burpees', 'cuerpo_completo', 'Cuerpo completo', { pesoCorporal: true }),
];
