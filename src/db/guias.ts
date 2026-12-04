export interface GuiaEjercicio {
  instrucciones: string;
  cuidados: string;
  variantes: string;
}

/**
 * Formato enriquecido soportado por TextoEnriquecido:
 *   **negrita**   |   __subrayado__   |   ==remarcado==   |   saltos de línea (\n)
 */
export const GUIAS: Record<string, GuiaEjercicio> = {
  /* ===================== PECHO ===================== */
  press_banca_barra: {
    instrucciones:
      '• Acuéstate con los ojos ==justo debajo de la barra==, pies firmes en el suelo y glúteos siempre pegados al banco.\n' +
      '• Junta y baja los omóplatos (**retracción escapular**) formando un ligero arco natural en la espalda.\n' +
      '• Toma la barra un poco más ancho que tus hombros, bájala controlada hasta tocar la **parte baja del pecho** (esternón) y empuja hacia arriba y levemente atrás.',
    cuidados:
      '• __No abras los codos a 90°__: mantenlos a unos **45°–60°** del torso para proteger el manguito rotador.\n' +
      '• Evita rebotar la barra en el pecho y no levantes los glúteos del banco al empujar.\n' +
      '• Mantén las muñecas **rectas** (barra alineada con el antebrazo, no doblada hacia atrás).',
    variantes:
      '• ==Agarre ancho==: acorta el recorrido y enfatiza más el **pectoral**.\n' +
      '• ==Agarre más cerrado==: aumenta el trabajo del **tríceps** y pecho interno.\n' +
      '• ==Pausa de 1 segundo en el pecho==: elimina el rebote y construye mucha fuerza real.',
  },
  press_banca_manc: {
    instrucciones:
      '• Siéntate con las mancuernas apoyadas en los muslos y recuéstate impulsándolas suavemente con las rodillas.\n' +
      '• Retrae escápulas, baja las mancuernas abriendo los codos a **45°** hasta sentir un __buen estiramiento__ a los costados del pecho.\n' +
      '• Empuja siguiendo un ligero arco hacia adentro **sin chocar** las mancuernas arriba.',
    cuidados:
      '• Al terminar la serie, sube las rodillas para bajar las mancuernas con control y __no las dejes caer__ hacia atrás con los brazos extendidos (riesgo de hombro).\n' +
      '• Controla la bajada en **2–3 segundos**; ahí está gran parte del estímulo.',
    variantes:
      '• ==Agarre prono (palmas al frente)==: énfasis clásico en **pecho medio**.\n' +
      '• ==Agarre neutro (palmas enfrentadas)==: reduce la presión en el hombro y suma más **tríceps**.\n' +
      '• ==Giro leve a 30°==: el punto más cómodo y natural para la mayoría de los hombros.',
  },
  press_banca_uni: {
    instrucciones:
      '• Igual que el press con mancuernas, pero sosteniendo **una sola mancuerna** mientras la otra mano descansa en tu abdomen o al costado.\n' +
      '• Aprieta fuerte el **core y los glúteos** para evitar rotar o caerte hacia el lado del peso.\n' +
      '• Baja profundo y empuja vertical manteniendo ambos hombros pegados al banco.',
    cuidados:
      '• __No dejes que la cadera se despegue__ del lado contrario.\n' +
      '• Empieza siempre por tu **brazo más débil** y haz exactamente las mismas repeticiones con el fuerte.',
    variantes:
      '• ==Sostener una mancuerna arriba en isométrico== mientras bajas la otra aumenta muchísimo la tensión total.\n' +
      '• ==Agarre neutro== si sientes molestia en el hombro anterior.',
  },
  press_inclinado: {
    instrucciones:
      '• Ajusta el banco a una inclinación de ==30° a 45°== (no más alto, o pasará a ser hombro).\n' +
      '• Mantén el pecho orgulloso y escápulas retraídas contra el respaldo.\n' +
      '• Baja la barra o mancuernas hacia la **parte alta del pecho** (bajo la clavícula) y empuja firme hasta extender sin perder la postura de los hombros.',
    cuidados:
      '• __Evita inclinar el banco a 60°__: ahí domina el **deltoides anterior** y casi no trabaja el pecho superior.\n' +
      '• Mantén los codos a **45°** del torso y evita adelantar los hombros al final del empuje.',
    variantes:
      '• ==Inclinación baja (15°–30°)==: equilibrio perfecto entre **pecho superior y medio** con menos carga en hombros.\n' +
      '• ==Inclinación media (45°)==: máximo enfoque en **haz clavicular** (parte alta del pecho).\n' +
      '• ==Con mancuernas vs. barra==: las mancuernas permiten mayor estiramiento abajo y ajustar el ángulo de muñeca.',
  },
  press_declinado: {
    instrucciones:
      '• Asegura bien las piernas en los rodillos del banco declinado (15°–30°).\n' +
      '• Retrae los omóplatos y baja el peso de forma controlada hacia la **parte baja del esternón**.\n' +
      '• Empuja vertical manteniendo la tensión constante en el pectoral.',
    cuidados:
      '• Usa **ayudante o topes** si entrenas pesado con barra, ya que sacar la barra declinado es más delicado.\n' +
      '• No te levantes de golpe al terminar para evitar mareos.',
    variantes:
      '• ==Mancuernas==: más seguro cuando entrenas solo y ofrece un recorrido muy natural para el **pecho inferior**.\n' +
      '• ==Agarre levemente más ancho==: acentúa el trabajo de las fibras bajas del pectoral.',
  },
  press_maquina_pecho: {
    instrucciones:
      '• Ajusta la altura del asiento para que las manillas queden a la altura de la **mitad del pecho** (nunca a la altura del cuello).\n' +
      '• Pega la espalda y los hombros atrás contra el respaldo y empuja extendiendo los brazos sin bloquear bruscamente los codos.\n' +
      '• Vuelve despacio hasta que el peso casi toque las placas para mantener tensión.',
    cuidados:
      '• __No despegues los hombros hacia adelante__ al final del empuje; imagina que acercas los bíceps entre sí.\n' +
      '• Evita que las placas golpeen entre repeticiones.',
    variantes:
      '• ==Agarre prono (horizontal)==: enfoque clásico en **pectoral**.\n' +
      '• ==Agarre neutro (vertical)==: más cómodo si tienes molestias de hombro y trabaja más el **tríceps**.\n' +
      '• ==A un brazo (unilateral)==: ideal para igualar fuerza entre ambos lados.',
  },
  fondos_pecho: {
    instrucciones:
      '• Súbete a las paralelas con los brazos extendidos e **inclina el torso hacia adelante** (~25°–35°), llevando las piernas ligeramente atrás.\n' +
      '• Baja controlado abriendo los codos un poco hacia afuera hasta que el hombro quede ligeramente debajo del codo.\n' +
      '• Empuja fuerte manteniendo la inclinación del pecho.',
    cuidados:
      '• __No bajes más allá de tu movilidad de hombro__: si sientes tirón en la parte frontal del hombro, recorta un poco la profundidad.\n' +
      '• Evita encoger los hombros hacia las orejas; mantenlos **deprimidos** (abajo).',
    variantes:
      '• ==Torso inclinado adelante + codos algo abiertos==: máximo énfasis en **pecho inferior**.\n' +
      '• ==Torso recto/vertical + codos pegados==: cambia el enfoque principal a **tríceps**.\n' +
      '• ==Con lastre (cinturón/mancuerna)==: agrega peso extra solo cuando domines 12+ reps limpias.',
  },
  flexiones: {
    instrucciones:
      '• Coloca las manos al ancho o un poco más anchas que los hombros, cuerpo en **línea recta** de cabeza a talones (aprieta abdomen y glúteos).\n' +
      '• Baja en bloque con los codos a **45°** hasta que el pecho casi roce el suelo.\n' +
      '• Empuja el suelo con fuerza hasta extender los brazos.',
    cuidados:
      '• __No dejes caer la cadera__ (espalda arqueada) ni subas demasiado los glúteos.\n' +
      '• Evita abrir los codos en "T" (90°); forma más bien una **flecha** vista desde arriba.',
    variantes:
      '• ==Flexiones inclinadas (manos en banco)==: más fáciles y enfocan **pecho inferior**.\n' +
      '• ==Flexiones declinadas (pies elevados)==: más difíciles y enfocan **pecho superior**.\n' +
      '• ==Flexiones diamante (manos juntas)==: gran enfoque en **tríceps** y pecho interno.\n' +
      '• ==Con manillas o discos==: mayor profundidad de estiramiento y menos molestia en muñecas.',
  },
  aperturas_manc: {
    instrucciones:
      '• Acuéstate con las mancuernas arriba, palmas enfrentadas y una **ligera flexión fija** en los codos (~15°–20°).\n' +
      '• Abre los brazos en un arco amplio ("como abrazando un árbol") hasta sentir un __estiramiento profundo__ en el pecho.\n' +
      '• Cierra trayendo los brazos hacia arriba apretando el pectoral.',
    cuidados:
      '• __No bajes demasiado pesado__: prioriza el control para no forzar el tendón del bíceps ni la cápsula del hombro.\n' +
      '• Mantén el ángulo del codo constante; si doblas mucho los codos, se vuelve un press.',
    variantes:
      '• ==Banco plano==: foco en **pecho medio**.\n' +
      '• ==Banco inclinado a 30°==: foco en **pecho superior**.\n' +
      '• ==En suelo (floor fly)==: el piso limita la bajada y protege hombros delicados.',
  },
  pec_deck: {
    instrucciones:
      '• Ajusta el asiento para que las manos queden a la altura del **centro del pecho**.\n' +
      '• Apoya bien espalda y cabeza, mantén los codos suavemente flexionados y junta los brazos al frente apretando **1 segundo**.\n' +
      '• Abre controlado hasta sentir estiramiento sin dejar caer los hombros hacia adelante.',
    cuidados:
      '• __No empujes con los hombros adelantados__: saca pecho durante todo el movimiento.\n' +
      '• Si notas tensión en la parte delantera del hombro, acorta un punto el rango de apertura atrás.',
    variantes:
      '• ==Unilateral (un brazo a la vez)==: permite cruzar ligeramente la línea media para una contracción brutal.\n' +
      '• ==Asiento un poco más bajo==: desplaza levemente el trabajo hacia **pecho superior**.',
  },
  cruce_poleas: {
    instrucciones:
      '• Da un paso al frente para estabilizarte, inclina apenas el torso y mantén el **pecho alto**.\n' +
      '• Con codos semiflexionados, lleva las manos al frente hasta juntarlas (o cruzarlas ligeramente) apretando el pectoral **1 segundo**.\n' +
      '• Regresa lento sintiendo cómo se estira el pecho sin que el cable te tire los hombros atrás.',
    cuidados:
      '• __No uses impulso con la espalda__ para cerrar el peso.\n' +
      '• Mantén los hombros bajos (lejos de las orejas) durante toda la serie.',
    variantes:
      '• ==Poleas altas (jalando hacia abajo)==: enfatiza el **pecho inferior**.\n' +
      '• ==Poleas a la altura del pecho==: enfatiza el **pecho medio**.\n' +
      '• ==Poleas bajas (subiendo hacia el frente)==: enfatiza el **pecho superior**.\n' +
      '• ==Unilateral==: excelente para máxima contracción cruzando el centro.',
  },

  /* ===================== ESPALDA ===================== */
  peso_muerto: {
    instrucciones:
      '• Coloca los pies al ancho de caderas con la barra justo sobre la **mitad del pie** (pegada a las canillas).\n' +
      '• Empuja la cadera atrás, toma la barra por fuera de las piernas, **saca pecho**, aprieta el abdomen (respiración abdominal) y quita la holgura de la barra antes de despegar.\n' +
      '• Empuja el suelo con las piernas y extiende cadera y rodillas a la vez manteniendo la barra **rozando tu cuerpo**.',
    cuidados:
      '• __Nunca redondees la zona lumbar__: si la espalda se dobla, baja el peso.\n' +
      '• No hiperextiendas la espalda hacia atrás arriba; basta con apretar fuerte los **glúteos** al quedar erguido.\n' +
      '• Mantén el cuello neutro (mira un punto en el suelo a 2 metros, no al techo).',
    variantes:
      '• ==Agarre prono doble (ambas palmas hacia ti)==: el más simétrico y fortalece mucho el agarre.\n' +
      '• ==Agarre mixto (una palma prono, una supino) o straps==: útil en cargas máximas para que el agarre no falle.\n' +
      '• ==Peso muerto sumo==: postura ancha, traslada más trabajo a **glúteos y piernas** y reduce la palanca lumbar.',
  },
  dominadas: {
    instrucciones:
      '• Cuélgate con los brazos extendidos, activa el abdomen y **baja primero los hombros** (depresión escapular).\n' +
      '• Tracciona pensando en ==llevar los codos hacia los bolsillos==, subiendo el pecho hacia la barra hasta pasar el mentón.\n' +
      '• Baja controlado en **2–3 segundos** hasta estirar por completo.',
    cuidados:
      '• __Evita el balanceo (kipping)__ y no estires el cuello desesperadamente para pasar la barra.\n' +
      '• No dejes los hombros sueltos arriba ni te desplomes en la bajada.',
    variantes:
      '• ==Agarre prono (palmas al frente, ancho)==: máximo foco en **dorsales** y amplitud de espalda.\n' +
      '• ==Agarre supino (chin-ups, palmas hacia ti)==: gran estímulo en **dorsal bajo y bíceps**, suele ser más fácil.\n' +
      '• ==Agarre neutro (palmas enfrentadas)==: la opción más amigable para **hombros y codos**.\n' +
      '• ==Con banda elástica o lastre==: escala fácilmente según tu nivel.',
  },
  remo_invertido: {
    instrucciones:
      '• Colócate debajo de una barra fija (o TRX), cuerpo completamente recto apoyado en los talones.\n' +
      '• Tira llevando el **pecho hacia la barra**, juntando los omóplatos al final del recorrido.\n' +
      '• Baja despacio manteniendo glúteos y abdomen firmes.',
    cuidados:
      '• __No dejes caer la cadera__ ni jales solo con los brazos; inicia retrayendo la espalda.\n' +
      '• Controla la bajada sin golpearte abajo.',
    variantes:
      '• ==Barra más alta==: más sencillo (ideal para empezar).\n' +
      '• ==Pies elevados en un banco==: mucho más desafiante.\n' +
      '• ==Agarre prono ancho== enfoca espalda alta/posterior; ==supino== involucra más **bíceps y dorsal**.',
  },
  jalon: {
    instrucciones:
      '• Ajusta los rodillos bien firmes sobre los muslos y siéntate erguido (ligerísima inclinación atrás de 10°–15°).\n' +
      '• Inicia bajando los hombros y tira de la barra hacia la **parte superior del pecho**, dirigiendo los codos hacia abajo.\n' +
      '• Sube despacio permitiendo que el dorsal se estire completo arriba.',
    cuidados:
      '• __No hagas jalón tras nuca__: fuerza innecesariamente la articulación del hombro.\n' +
      '• Evita balancearte hacia atrás como un remo; el torso se mantiene casi quieto.',
    variantes:
      '• ==Agarre prono ancho==: clásico para **amplitud de dorsales** y redondo mayor.\n' +
      '• ==Agarre estrecho o triángulo (neutro)==: mayor rango de movimiento y foco en **dorsal bajo**.\n' +
      '• ==Agarre supino (palmas hacia ti)==: codos pegados al frente, mucha activación de dorsal y **bíceps**.\n' +
      '• ==Unilateral en polea==: permite una contracción lateral profunda en cada dorsal.',
  },
  remo_barra: {
    instrucciones:
      '• Con los pies al ancho de hombros, inclina el torso hacia adelante unos **35°–45°** manteniendo la espalda completamente recta y rodillas semiflexionadas.\n' +
      '• Tira de la barra hacia tu **abdomen bajo / ombligo** juntando las escápulas.\n' +
      '• Baja controlado sin perder el ángulo del torso.',
    cuidados:
      '• __Espalda neutra siempre__: si redondeas la lumbar o pegas tirones con la espalda, reduce el peso.\n' +
      '• Mantén el cuello alineado con la columna.',
    variantes:
      '• ==Agarre prono (palmas abajo) + codos algo abiertos==: enfatiza **espalda media, romboides y trapecio**.\n' +
      '• ==Agarre supino (palmas arriba) + codos pegados==: enfatiza **dorsal bajo** y activa más el bíceps.\n' +
      '• ==Remo Pendlay (torso paralelo al suelo, apoyando la barra en cada rep)==: cero inercia, pura fuerza explosiva.\n' +
      '• ==Barra T==: permite mover cargas altas con agarre neutro muy estable.',
  },
  remo_mancuerna: {
    instrucciones:
      '• Apoya una mano y rodilla en el banco (o mano en el rack con pies firmes) con la espalda plana y paralela al suelo.\n' +
      '• En vez de tirar recto hacia el hombro, lleva la mancuerna en un **arco hacia tu cadera** ("meter la mano al bolsillo").\n' +
      '• Baja despacio dejando que el hombro se estire ligeramente sin girar el torso.',
    cuidados:
      '• __No rotes la espalda__ para subir más peso; el hombro debe quedarse nivelado.\n' +
      '• Evita encoger el trapecio hacia la oreja.',
    variantes:
      '• ==Codo pegado hacia la cadera==: máximo foco en **dorsales**.\n' +
      '• ==Codo más abierto (45°–60°) hacia el pecho==: traslada el énfasis a **espalda media y deltoides posterior**.\n' +
      '• ==Pecho apoyado en banco inclinado (dos mancuernas)==: elimina totalmente la fatiga lumbar.',
  },
  remo_polea: {
    instrucciones:
      '• Apoya los pies, rodillas ligeramente flexionadas y espalda **erguida con pecho alto**.\n' +
      '• Tira del agarre hacia el abdomen bajo llevando los codos hacia atrás y apretando las escápulas **1 segundo**.\n' +
      '• Extiende hacia adelante con control sintiendo el estiramiento del dorsal.',
    cuidados:
      '• __No te columpies hacia atrás y adelante__: el movimiento sale de los brazos y escápulas, no de la lumbar.\n' +
      '• No redondees la espalda baja al estirar adelante.',
    variantes:
      '• ==Agarre estrecho neutro (triángulo) hacia el ombligo==: foco en **dorsales**.\n' +
      '• ==Barra ancha prono hacia el pecho==: foco en **espalda alta, romboides y deltoides posterior**.\n' +
      '• ==Unilateral==: permite un giro sutil y estiramiento mucho mayor del dorsal.',
  },
  remo_maquina: {
    instrucciones:
      '• Ajusta el asiento y el soporte de pecho para alcanzar las manillas con los brazos estirados.\n' +
      '• Mantén el pecho pegado al apoyo y tira llevando los codos atrás, juntando bien los omóplatos.\n' +
      '• Controla el regreso sin perder la postura.',
    cuidados:
      '• __No despegues el pecho del almohadón__ para hacer trampa con la espalda baja.\n' +
      '• Mantén los hombros bajos (sin subirlos hacia las orejas).',
    variantes:
      '• ==Agarre neutro bajo (codos pegados)==: énfasis en **dorsales**.\n' +
      '• ==Agarre prono alto (codos abiertos)==: énfasis en **espalda alta y trapecio medio**.\n' +
      '• ==Unilateral==: excelente para corregir diferencias entre lado izquierdo y derecho.',
  },
  pullover: {
    instrucciones:
      '• Con polea alta (cuerda o barra) o mancuerna acostado en banco, mantén los brazos **casi estirados** (micro-flexión fija de codos).\n' +
      '• Lleva los brazos en arco desde arriba hasta los muslos apretando las axilas (dorsales) como si exprimieras una naranja.\n' +
      '• Vuelve despacio arriba sintiendo un gran estiramiento lateral en la espalda.',
    cuidados:
      '• __No dobles los codos al bajar__: si los flexionas y extiendes, terminas haciendo tríceps en vez de dorsal.\n' +
      '• En polea, inclina ligeramente el torso y fija el abdomen para no arquear la lumbar.',
    variantes:
      '• ==En polea con cuerda==: permite separar las manos abajo para una contracción más profunda del **dorsal**.\n' +
      '• ==Con mancuerna en banco==: gran estiramiento en la parte alta (involucra también serrato y algo de pectoral).',
  },
  hiperextensiones: {
    instrucciones:
      '• Ajusta la almohadilla justo **debajo de la cadera** (para que puedas doblarte desde la cadera, no desde la cintura).\n' +
      '• Baja con la espalda controlada y sube hasta alinear el cuerpo en **línea recta**, apretando fuerte glúteos y espalda baja.',
    cuidados:
      '• __No subas más allá de la línea recta__: hiperextender la espalda hacia atrás comprime los discos lumbares.\n' +
      '• Evita subir con tirones rápidos.',
    variantes:
      '• ==Espalda recta y foco en apretar glúteos==: trabaja intensamente **glúteos e isquios**.\n' +
      '• ==Espalda levemente redondeada al subir==: aísla más el **glúteo** y quita carga lumbar.\n' +
      '• ==Con disco abrazado al pecho==: añade sobrecarga progresiva cuando sea fácil con peso corporal.',
  },
  encogimientos: {
    instrucciones:
      '• Sostén barra o mancuernas a los costados con brazos relajados y completamente rectos.\n' +
      '• Eleva los hombros **directo hacia las orejas**, mantén **1–2 segundos arriba** y baja lento hasta estirar por completo.',
    cuidados:
      '• __No hagas círculos con los hombros__: girar con peso no aporta más trabajo y desgasta la articulación.\n' +
      '• No adelantes la cabeza ("cuello de tortuga") al subir el peso.',
    variantes:
      '• ==Con mancuernas a los lados==: postura más natural y cómoda.\n' +
      '• ==Con ligera inclinación del torso hacia adelante==: alinea mejor las fibras del **trapecio superior y medio**.',
  },

  /* ===================== HOMBROS ===================== */
  press_militar_barra: {
    instrucciones:
      '• De pie (o sentado), toma la barra un poco más ancho que los hombros con **agarre prono** y antebrazos verticales.\n' +
      '• Aprieta **glúteos y abdomen** fuerte, inclina apenas la cabeza atrás para que pase la barra y empuja recto hacia arriba.\n' +
      '• Apenas la barra pase la frente, "mete la cabeza" ligeramente al frente para terminar alineado sobre tus hombros.',
    cuidados:
      '• __No arquees la espalda baja__ para convertirlo en press inclinado: apretar los glúteos bloquea la pelvis.\n' +
      '• Mantén los codos ligeramente **adelantados** a la barra (no apuntando atrás).',
    variantes:
      '• ==De pie==: mayor demanda de **core** y fuerza funcional total.\n' +
      '• ==Sentado con respaldo==: elimina el impulso de piernas y aísla más el **deltoides anterior**.\n' +
      '• ==Push press (pequeño impulso de piernas)==: variante avanzada para sobrecargar el descenso.',
  },
  press_militar_manc: {
    instrucciones:
      '• Siéntate en un banco casi vertical (80°–85°, un punto menos de 90° es más cómodo) o hazlo de pie.\n' +
      '• Lleva los codos ligeramente **hacia adelante (30° en plano escapular)**, no totalmente abiertos a los lados.\n' +
      '• Empuja arriba en arco suave sin golpear las mancuernas y baja controlado hasta la altura de las orejas/hombros.',
    cuidados:
      '• __No abras los codos en línea recta a los costados__: el ángulo a 30° hacia adelante protege muchísimo el manguito rotador.\n' +
      '• Evita despegar la espalda baja del respaldo al empujar.',
    variantes:
      '• ==Agarre prono (palmas al frente)==: énfasis clásico en **deltoides anterior y lateral**.\n' +
      '• ==Agarre neutro (palmas enfrentadas)==: la opción más amigable para hombros sensibles.\n' +
      '• ==Unilateral de pie==: obliga al core y oblicuos a estabilizar intensamente.',
  },
  press_arnold: {
    instrucciones:
      '• Comienza con las mancuernas frente a tu pecho y las **palmas mirando hacia ti** (supino).\n' +
      '• Al empujar hacia arriba, ve **rotando las muñecas** suavemente hasta terminar con las palmas al frente.\n' +
      '• Invierte la rotación de forma controlada al bajar.',
    cuidados:
      '• Usa un peso un poco **menor** que en press militar normal para mantener la rotación fluida y sin tirones.\n' +
      '• No arquees la espalda baja.',
    variantes:
      '• ==Sentado con respaldo==: mayor control para concentrarte en la rotación del **hombro anterior y lateral**.\n' +
      '• ==De pie==: suma estabilización del torso.',
  },
  flexiones_pica: {
    instrucciones:
      '• Colócate en posición de "V" invertida (cadera alta, manos al ancho de hombros).\n' +
      '• Baja llevando la **coronilla hacia adelante de tus manos** (formando un triángulo entre manos y cabeza, no entre las manos).\n' +
      '• Empuja firme hacia atrás y arriba.',
    cuidados:
      '• __No abras los codos demasiado__: dirígelos ligeramente hacia atrás.\n' +
      '• Si te cuesta estirar las piernas, flexiona un poco las rodillas para mantener la espalda recta.',
    variantes:
      '• ==Pies elevados en un cajón o banco==: aumenta mucho la carga vertical sobre los **hombros**.\n' +
      '• ==Manos sobre paralelas o bloques==: permite bajar más profundo.',
  },
  elev_laterales: {
    instrucciones:
      '• De pie o sentado, inclina apenas el torso adelante (5°–10°) y lleva los brazos a los lados ligeramente **adelantados (~20°–30°, plano escapular)**.\n' +
      '• Sube pensando en ==empujar el peso hacia las paredes laterales==, no solo hacia el techo, hasta la altura de los hombros.\n' +
      '• Baja en 2–3 segundos sin dejar caer los brazos de golpe.',
    cuidados:
      '• __No subas los hombros hacia las orejas__ (eso activa el trapecio y le quita trabajo al deltoides lateral).\n' +
      '• Evita girar los pulgares hacia abajo ("vaciar jarra"): puede pellizcar el hombro. Mantén las manos **neutras** o pulgar levemente arriba.',
    variantes:
      '• ==Con mancuernas==: mayor tensión en la parte alta del recorrido.\n' +
      '• ==En polea baja (cable por detrás o delante)==: tensión máxima desde abajo (estiramiento), excelente para hipertrofia.\n' +
      '• ==Inclinado sujetándote de un poste (unilateral)==: amplía el rango y aísla brutalmente el **deltoides lateral**.',
  },
  elev_frontales: {
    instrucciones:
      '• De pie con el abdomen firme, eleva las mancuernas o disco al frente con codos casi estirados hasta la **altura de los hombros**.\n' +
      '• Baja controlado sin balancear el torso.',
    cuidados:
      '• __No te inclines hacia atrás__ para ayudar a subir el peso.\n' +
      '• Ten en cuenta que el deltoides anterior ya trabaja mucho en los press; prioriza calidad y control.',
    variantes:
      '• ==Agarre neutro (pulgares arriba / disco)==: más cómodo para la articulación del hombro.\n' +
      '• ==Agarre prono (palmas abajo)==: aislamiento directo del **deltoides anterior**.\n' +
      '• ==En polea baja==: mantiene tensión desde el inicio.',
  },
  pajaros: {
    instrucciones:
      '• Inclina el torso casi paralelo al suelo (o apoya el pecho en un banco inclinado / usa máquina reverse pec deck).\n' +
      '• Con codos suavemente doblados, abre los brazos hacia los costados y ligeramente atrás pensando en **alejar las manos del cuerpo**.\n' +
      '• Baja lento sin perder tensión.',
    cuidados:
      '• __No juntes demasiado las escápulas__ si quieres aislar el **deltoides posterior** (juntarlas mucho traslada el foco a romboides/trapecio).\n' +
      '• Usa cargas ligeras a moderadas con alta precisión.',
    variantes:
      '• ==Agarre neutro (palmas enfrentadas) vs. prono==: prueba ambos; el neutro suele dar menos tensión en el hombro y más foco posterior.\n' +
      '• ==En polea cruzada (sin agarres, tomando el cable)==: ofrece la mejor línea de fuerza para el **deltoides posterior**.',
  },
  face_pull: {
    instrucciones:
      '• Coloca la polea con cuerda a la altura de la cara o ligeramente arriba.\n' +
      '• Tira de la cuerda hacia tu **frente / ojos**, separando las manos y **rotando externamente** los hombros (terminas en postura de "doble bíceps").\n' +
      '• Aguanta **1 segundo** apretando atrás y regresa despacio.',
    cuidados:
      '• __No tires hacia el pecho__ ni dejes los codos caídos debajo de las muñecas: las manos deben llegar a la par o por detrás de los codos.\n' +
      '• No te eches para atrás con el peso del cuerpo.',
    variantes:
      '• ==Agarre con pulgares hacia atrás (por debajo de la cuerda)==: facilita muchísimo la **rotación externa** para cuidar el manguito rotador.\n' +
      '• ==Arrodillado o sentado==: elimina cualquier balanceo.',
  },
  remo_menton: {
    instrucciones:
      '• Toma barra, mancuernas o polea con agarre **al ancho de los hombros** (no demasiado cerrado).\n' +
      '• Tira dirigiendo los **codos hacia arriba y afuera** hasta la altura del pecho alto (no hace falta tocar el mentón).\n' +
      '• Baja controlado.',
    cuidados:
      '• __Evita el agarre muy cerrado__ si sientes molestia en el hombro: un agarre al ancho de hombros o con **mancuernas/cuerda** reduce muchísimo el pinzamiento.\n' +
      '• No subas los codos por encima de los hombros.',
    variantes:
      '• ==Agarre más ancho (hombros)==: enfoca más el **deltoides lateral**.\n' +
      '• ==Con mancuernas o cuerda en polea==: movimiento más libre y respetuoso con las muñecas y hombros.',
  },

  /* ===================== BRAZOS ===================== */
  curl_barra: {
    instrucciones:
      '• De pie con pies firmes, toma la barra con **agarre supino** (palmas arriba) al ancho de hombros.\n' +
      '• Mantén los codos cerca de tus costados y flexiona subiendo la barra con control hasta contraer fuerte el **bíceps**.\n' +
      '• Baja en 2–3 segundos hasta extender casi por completo.',
    cuidados:
      '• __No balancees la espalda__ ni eches los codos muy adelante al subir.\n' +
      '• Si te duelen las muñecas o antebrazos con barra recta, cambia a **barra Z**.',
    variantes:
      '• ==Agarre más ancho==: ligero énfasis en la **cabeza corta** (cara interna del bíceps).\n' +
      '• ==Agarre más estrecho==: ligero énfasis en la **cabeza larga** (pico externo).\n' +
      '• ==Barra Z==: agarre semi-supino mucho más cómodo para muñecas.',
  },
  curl_manc: {
    instrucciones:
      '• Sostén las mancuernas a los lados con brazos extendidos.\n' +
      '• Al subir, gira las palmas hacia arriba (**supinación**, llevando el meñique hacia arriba) apretando bien el bíceps.\n' +
      '• Baja despacio manteniendo los codos estables.',
    cuidados:
      '• __Evita subir los hombros__ ni columpiar las mancuernas.\n' +
      '• Controla el último tramo de la bajada para aprovechar el estiramiento.',
    variantes:
      '• ==Alterno==: permite máxima concentración en cada brazo.\n' +
      '• ==Simultáneo==: ahorra tiempo y exige más estabilidad de core.\n' +
      '• ==Curl concentrado (codo en el muslo)==: cero inercia, máxima contracción.',
  },
  curl_martillo: {
    instrucciones:
      '• Toma las mancuernas (o cuerda en polea) con **agarre neutro** (palmas enfrentadas, pulgares apuntando arriba).\n' +
      '• Flexiona los codos sin girar las muñecas, manteniendo los codos fijos a los costados.\n' +
      '• Baja controlado hasta estirar.',
    cuidados:
      '• __No dejes que las muñecas se doblen__ ni balancees el torso.\n' +
      '• Evita subir los codos demasiado hacia adelante.',
    variantes:
      '• ==Recto al frente==: equilibrio entre **braquial, bíceps y braquiorradial (antebrazo)**.\n' +
      '• ==Cruzado hacia el pecho (cross-body)==: gran énfasis en **braquial y cabeza larga**.\n' +
      '• ==En polea con cuerda==: tensión continua de principio a fin.',
  },
  curl_predicador: {
    instrucciones:
      '• Apoya firmemente la parte trasera de los brazos (tríceps) sobre el banco inclinado, con las axilas bien encajadas en el borde.\n' +
      '• Baja **muy controlado** hasta casi extender el codo y sube apretando el bíceps sin despegar los codos del banco.',
    cuidados:
      '• __Cuidado al final de la bajada__: no extiendas de golpe ni rebotes con peso pesado para proteger el tendón distal del bíceps.\n' +
      '• No levantes el trasero del asiento para impulsar.',
    variantes:
      '• ==Banco Scott (inclinado)==: máxima dificultad abajo (estiramiento).\n' +
      '• ==Curl spider (pecho apoyado en banco inclinado, brazos colgando)==: máxima tensión arriba (contracción).\n' +
      '• ==Unilateral con mancuerna==: corrige desbalances.',
  },
  curl_polea: {
    instrucciones:
      '• Coloca la polea abajo. Para **curl tradicional**, mira hacia la polea con codos a los lados.\n' +
      '• Para ==curl Bayesian (unilateral)==, dale la **espalda a la polea** y da un paso adelante para que tu brazo quede **detrás del torso**.\n' +
      '• Flexiona manteniendo el codo quieto y estira completo al volver.',
    cuidados:
      '• __No adelantes el hombro__ al subir en el curl Bayesian; deja el brazo ligeramente atrás para exprimir la cabeza larga.\n' +
      '• Evita tirones al iniciar la repetición.',
    variantes:
      '• ==Barra recta/Z==: trabajo bilateral rápido y constante.\n' +
      '• ==Unilateral de espaldas (Bayesian)==: uno de los mejores ejercicios para hipertrofia de **cabeza larga del bíceps**.',
  },
  curl_inclinado: {
    instrucciones:
      '• Siéntate en un banco inclinado a **45°–60°** con la espalda y cabeza apoyadas y deja colgar los brazos **verticales detrás de tu torso**.\n' +
      '• Haz el curl con palmas arriba manteniendo los codos apuntando siempre al suelo.\n' +
      '• Baja lento hasta estirar por completo.',
    cuidados:
      '• __No adelantes los codos al subir__: perderías el estiramiento único de este ejercicio.\n' +
      '• Usa menos peso que en curl de pie; el ángulo lo hace mucho más exigente.',
    variantes:
      '• ==Banco más recostado (45°)==: estiramiento extremo de la **cabeza larga del bíceps**.\n' +
      '• ==Banco más vertical (60°)==: más cómodo si tienes poca movilidad de hombro.',
  },
  curl_invertido: {
    instrucciones:
      '• Toma la barra (preferiblemente barra Z) con **agarre prono** (palmas mirando hacia abajo).\n' +
      '• Mantén los codos pegados a los costados y sube manteniendo las muñecas **firmes y rectas**.\n' +
      '• Baja controlado.',
    cuidados:
      '• __No dobles las muñecas hacia abajo__ por exceso de peso.\n' +
      '• Controla la bajada para estimular bien los extensores del **antebrazo**.',
    variantes:
      '• ==Barra Z==: mucho más cómoda para muñecas.\n' +
      '• ==En polea baja==: tensión más uniforme en todo el recorrido.',
  },
  press_frances: {
    instrucciones:
      '• Acostado en banco, sostén la barra Z o mancuernas arriba con los brazos ligeramente inclinados **hacia atrás (~10°–15°)** respecto a la vertical.\n' +
      '• Flexiona solo los codos bajando el peso **detrás de la cabeza** (no solo a la frente) para estirar bien la cabeza larga del tríceps.\n' +
      '• Extiende fuerte manteniendo los codos firmes.',
    cuidados:
      '• __Si te duelen los codos__, usa mancuernas con agarre neutro, inclina ligeramente los brazos atrás y baja el peso.\n' +
      '• No abras excesivamente los codos hacia afuera.',
    variantes:
      '• ==Bajando detrás de la cabeza==: máximo estiramiento de la **cabeza larga del tríceps**.\n' +
      '• ==En banco levemente inclinado (30°)==: acentúa todavía más el estiramiento.\n' +
      '• ==Con mancuernas (agarre neutro)==: más amigable para codos y muñecas.',
  },
  ext_triceps_polea: {
    instrucciones:
      '• Coloca la polea arriba, inclina muy levemente el torso y **pega los codos a tus costados**.\n' +
      '• Empuja hacia abajo extendiendo por completo los codos y aguanta un instante abajo.\n' +
      '• Sube controlado hasta que los antebrazos superen ligeramente los 90° sin despegar los codos.',
    cuidados:
      '• __No uses el peso de tu cuerpo__ inclinándote encima de la barra.\n' +
      '• Evita que los codos se muevan hacia adelante y atrás como si remaras.',
    variantes:
      '• ==Con barra recta o V (prono)==: permite mover más carga sobre **cabeza lateral y medial**.\n' +
      '• ==Con cuerda (neutro)==: abre ligeramente las manos abajo para una gran contracción final.\n' +
      '• ==Agarre supino (palmas arriba)==: requiere menos peso y da gran sensación en la cabeza medial.\n' +
      '• ==Unilateral==: foco total en cada brazo sin compensaciones.',
  },
  ext_triceps_cabeza: {
    instrucciones:
      '• Con el brazo (o ambos) elevado **por encima de la cabeza**, flexiona el codo bajando el peso detrás de la nuca hasta lograr un __estiramiento profundo__.\n' +
      '• Extiende arriba apretando el tríceps sin arquear la espalda baja.',
    cuidados:
      '• __Aprieta el abdomen__ para no sacar panza ni arquear la lumbar.\n' +
      '• Mantén el codo apuntando hacia arriba/adelante (evita que se abra demasiado al costado).',
    variantes:
      '• ==En polea (de espaldas con cuerda)==: la mejor curva de resistencia y súper cómodo para los codos.\n' +
      '• ==Unilateral con mancuerna==: permite elegir el ángulo exacto más cómodo para tu hombro y codo.',
  },
  patada_triceps: {
    instrucciones:
      '• Inclina el torso paralelo al suelo (apoyado en banco) y fija el codo **a la altura del torso**.\n' +
      '• Extiende el antebrazo hacia atrás hasta alinear el brazo completamente recto y aguanta **1 segundo**.\n' +
      '• Baja controlado sin balancear el hombro.',
    cuidados:
      '• __El brazo superior no se mueve__: solo pivota el codo.\n' +
      '• Evita usar demasiado peso que te obligue a pegar tirones.',
    variantes:
      '• ==En polea baja (sin agarre)==: muy superior a la mancuerna porque mantiene **tensión continua** en todo el recorrido.',
  },
  fondos_triceps: {
    instrucciones:
      '• En paralelas o máquina, mantén el **torso lo más vertical posible** y los **codos pegados** hacia atrás.\n' +
      '• Baja controlado hasta unos 90° de flexión de codo y empuja fuerte hasta extender.',
    cuidados:
      '• En __fondos en banco__, no bajes excesivamente si sientes tensión en la parte delantera del hombro (los fondos en paralelas o máquina suelen ser más seguros para el hombro).\n' +
      '• Mantén los hombros bajos, lejos de las orejas.',
    variantes:
      '• ==Torso recto + codos pegados==: enfoque máximo en **tríceps**.\n' +
      '• ==Inclinando el torso hacia adelante==: traslada más trabajo al **pecho inferior**.',
  },
  press_cerrado: {
    instrucciones:
      '• Acostado en banco plano, toma la barra con un agarre **al ancho de tus hombros** (no con las manos pegadas).\n' +
      '• Baja la barra pegando los **codos cerca del torso** hacia la parte baja del pecho y empuja potente.',
    cuidados:
      '• __No juntes demasiado las manos__: un agarre ultra-cerrado dobla las muñecas y no trabaja más el tríceps que el ancho de hombros.\n' +
      '• Mantén escápulas retraídas igual que en press banca normal.',
    variantes:
      '• ==En multipower (Smith)==: te permite enfocarte 100% en empujar con el **tríceps** sin preocuparte por el equilibrio.',
  },

  /* ===================== PIERNAS ===================== */
  sentadilla_barra: {
    instrucciones:
      '• Coloca la barra sobre la parte superior de la espalda (trapecios), pies al ancho de hombros y puntas levemente afuera (15°–30°).\n' +
      '• Toma aire hacia el abdomen (**bracing**), baja doblando rodillas y cadera a la vez buscando al menos **romper el paralelo**.\n' +
      '• Empuja con todo el pie (trípode: talón, base del dedo gordo y meñique) subiendo en bloque.',
    cuidados:
      '• __Evita que las rodillas colapsen hacia adentro__ (valgo): empújalas en línea con la punta de tus pies.\n' +
      '• No levantes los talones; si te falta movilidad de tobillo, usa **discos bajo los talones** o zapatillas de halterofilia.\n' +
      '• Mantén el pecho firme sin redondear la lumbar abajo.',
    variantes:
      '• ==Barra alta (sobre el trapecio) + torso vertical==: máximo énfasis en **cuádriceps**.\n' +
      '• ==Barra baja (sobre deltoides posterior) + más inclinación==: permite mover más kilos y suma más **glúteos e isquios**.\n' +
      '• ==Talones elevados==: permite mayor avance de rodilla y aísla aún más el **cuádriceps**.',
  },
  sentadilla_frontal: {
    instrucciones:
      '• Apoya la barra sobre la **parte frontal de los hombros** con los codos bien altos (agarre limpio o brazos cruzados).\n' +
      '• Desciende manteniendo el **torso súper vertical** y los codos siempre arriba.\n' +
      '• Sube empujando firme con los cuádriceps.',
    cuidados:
      '• __Si bajan los codos, se cae la barra__: mantén el pecho alto y el core durísimo.\n' +
      '• Si te cuesta la movilidad de muñeca en agarre halterofilia, usa **brazos cruzados** o straps.',
    variantes:
      '• ==Con talones elevados==: profundidad máxima y estímulo brutal de **cuádriceps**.',
  },
  sentadilla_goblet: {
    instrucciones:
      '• Sostén una mancuerna o kettlebell pegada al pecho (o sin peso si es sentadilla libre).\n' +
      '• Baja profundo llevando las rodillas hacia afuera (los codos pueden pasar por dentro de las rodillas abajo) manteniendo la espalda recta.\n' +
      '• Sube empujando el suelo con toda la planta del pie.',
    cuidados:
      '• __No dejes que el peso te tire hacia adelante__: mantén el pecho orgulloso.\n' +
      '• Apoya siempre toda la planta del pie (sin despegar talones).',
    variantes:
      '• ==Talones elevados + pies más juntos==: foco extremo en **cuádriceps**.\n' +
      '• ==Pies más anchos + puntas afuera==: suma más **glúteos y aductores**.',
  },
  sentadilla_bulgara: {
    instrucciones:
      '• Apoya el empeine del pie trasero en un banco (altura de la rodilla o un poco menos) y da un paso cómodo al frente con la pierna de trabajo.\n' +
      '• Reparte casi todo tu peso (**80%–90%**) en la pierna delantera; el pie de atrás es solo equilibrio.\n' +
      '• Baja controlado hasta que la rodilla trasera casi toque el suelo y empuja firme con la pierna delantera.',
    cuidados:
      '• __No pongas el pie delantero en línea exacta con el trasero__ (como cuerda floja): sepáralos al ancho de tus caderas para tener **equilibrio**.\n' +
      '• Evita que la rodilla delantera se meta hacia adentro al subir.\n' +
      '• No empujes con la pierna trasera ni hiperextiendas la lumbar.',
    variantes:
      '• ==Enfoque en GLÚTEOS e ISQUIOS==: __inclina el torso hacia adelante__ (~20°–30°) y lleva la cadera **hacia atrás** al bajar (la tibia delantera queda casi vertical).\n' +
      '• ==Enfoque en CUÁDRICEPS==: __torso más vertical__ y baja recto dejando que la **rodilla avance** cómodamente sobre la punta del pie.\n' +
      '• ==Una sola mancuerna (mano contraria a la pierna delantera)==: permite sujetarte con la mano libre para tener estabilidad total y cargar más peso.',
  },
  sentadilla_hack: {
    instrucciones:
      '• Apoya firmemente espalda, hombros y glúteos contra el respaldo de la máquina.\n' +
      '• Destraba los seguros, baja lo más profundo que te permita tu movilidad sin despegar la lumbar ni los talones, y empuja controlado.',
    cuidados:
      '• __No despegues la espalda baja__ ni los talones en la parte inferior.\n' +
      '• Evita bloquear las rodillas de golpe arriba.',
    variantes:
      '• ==Pies más abajo y cerrados en la plataforma==: máximo rango de rodilla y foco total en **cuádriceps**.\n' +
      '• ==Pies más arriba y abiertos==: reduce la flexión de rodilla y traslada más trabajo a **glúteos y aductores**.',
  },
  sentadilla_sumo: {
    instrucciones:
      '• Abre los pies bastante más ancho que los hombros y gira las puntas hacia afuera (**35°–45°**).\n' +
      '• Baja manteniendo el torso relativamente vertical y abriendo activamente las rodillas en dirección a tus pies.\n' +
      '• Sube apretando **aductores y glúteos**.',
    cuidados:
      '• __Las rodillas deben seguir la línea de los pies__, nunca colapsar hacia adentro.\n' +
      '• No abras tanto los pies que te impida bajar profundo con comodidad.',
    variantes:
      '• ==Con mancuerna/kettlebell entre las piernas==: muy cómodo para espalda baja.\n' +
      '• ==Sobre dos steps/bloques==: permite bajar aún más profundo para estirar **aductores y glúteos**.',
  },
  prensa: {
    instrucciones:
      '• Siéntate pegando **espalda baja y glúteos** bien atrás contra el respaldo y agárrate firme de las manillas laterales.\n' +
      '• Baja la plataforma controlado hasta donde tus rodillas lleguen cerca del pecho __sin que se levante la cadera__ del asiento.\n' +
      '• Empuja con toda la planta del pie sin bloquear totalmente las rodillas.',
    cuidados:
      '• __NUNCA bloquees las rodillas__ por completo con cargas pesadas.\n' +
      '• __No dejes que el glúteo se despegue__ abajo: eso redondea la columna lumbar bajo carga.\n' +
      '• No pongas las manos empujando tus rodillas.',
    variantes:
      '• ==Pies abajo en la plataforma==: mayor flexión de rodilla → foco fuerte en **cuádriceps**.\n' +
      '• ==Pies arriba en la plataforma==: mayor flexión de cadera → foco en **glúteos e isquios**.\n' +
      '• ==Pies anchos y puntas afuera==: suma más trabajo de **aductores**.\n' +
      '• ==Unilateral (a una pierna)==: excelente para corregir asimetrías y usar menos discos.',
  },
  zancadas: {
    instrucciones:
      '• Da un paso firme manteniendo los pies separados al ancho de cadera (no en línea recta) y baja controladamente hasta que ambas rodillas formen ~90°.\n' +
      '• Empuja principalmente con la **pierna delantera** para volver o avanzar.',
    cuidados:
      '• __No golpees la rodilla trasera__ contra el suelo.\n' +
      '• Mantén la rodilla delantera estable y alineada con el pie.',
    variantes:
      '• ==Zancada inversa (paso hacia atrás)==: la más amigable con las rodillas y gran enfoque en **glúteos**.\n' +
      '• ==Paso largo + torso levemente inclinado adelante==: enfatiza **glúteo e isquios**.\n' +
      '• ==Paso corto + torso vertical==: enfatiza **cuádriceps**.',
  },
  peso_muerto_rumano: {
    instrucciones:
      '• Empieza de pie con barra o mancuernas pegadas a los muslos y las rodillas **ligeramente flexionadas** (fijas en ~15°).\n' +
      '• Inicia el movimiento empujando la ==cadera hacia atrás== (como cerrando una puerta con el glúteo) mientras bajas el peso pegado a tus piernas.\n' +
      '• Baja solo hasta donde tu cadera deje de ir atrás (suele ser debajo de la rodilla o media canilla) y sube apretando **glúteos e isquios**.',
    cuidados:
      '• __No bajes doblando la espalda__ solo para tocar el suelo: cuando la cadera frena, ahí termina tu rango.\n' +
      '• Mantén el peso siempre **pegado al cuerpo** (si se aleja, sobrecarga la lumbar).\n' +
      '• Escápulas firmes y cuello neutro.',
    variantes:
      '• ==Rodillas casi estiradas (piernas rígidas)==: tensión extrema en **isquiotibiales**.\n' +
      '• ==Rodillas un poco más dobladas (~20°–25°)==: traslada más enfoque al **glúteo mayor**.\n' +
      '• ==Unilateral (o con pie atrás apoyado en punta / B-stance)==: brutal para **isquios y glúteo** con la mitad de carga lumbar.',
  },
  ext_cuadriceps: {
    instrucciones:
      '• Ajusta el respaldo para que la **articulación de tu rodilla** quede alineada exactamente con el eje de giro de la máquina.\n' +
      '• Agárrate firme de las asas para fijar la cadera, extiende las piernas hasta arriba aguantando **1 segundo** y baja lento en 2–3 segundos.',
    cuidados:
      '• __No levantes la cadera__ del asiento al subir ni patees con impulso.\n' +
      '• Coloca el rodillo inferior justo sobre el tobillo (no en la mitad de la canilla ni en los dedos).',
    variantes:
      '• ==Respaldo más reclinado hacia atrás==: estira más el **recto femoral** (porción central del cuádriceps).\n' +
      '• ==Unilateral (una pierna)==: gran control e igualación de fuerza.',
  },
  curl_femoral: {
    instrucciones:
      '• Alinea la rodilla con el eje de la máquina y ajusta bien el rodillo (y el soporte de muslos en el sentado).\n' +
      '• Flexiona las rodillas con fuerza llevando los talones atrás/abajo, aprieta **1 segundo** y estira despacio en 2–3 segundos.',
    cuidados:
      '• En el __acostado__, __no despegues la cadera__ del banco al doblar las piernas (aprieta los glúteos contra la almohadilla).\n' +
      '• Evita usar tirones de espalda.',
    variantes:
      '• ==Curl femoral sentado==: al tener la cadera flexionada, el isquio trabaja más estirado (suele generar **más hipertrofia**).\n' +
      '• ==Curl femoral acostado==: trabaja el isquio más acortado, excelente complemento.\n' +
      '• ==Puntas de pies hacia ti (dorsiflexión)==: involucra algo más el gemelo para ayudarte; ==en punta (plantiflexión)== aísla más el **isquio**.',
  },
  aductores: {
    instrucciones:
      '• Siéntate con espalda apoyada, abre las piernas hasta un estiramiento cómodo y cierra apretando los muslos **1 segundo**.\n' +
      '• Abre de vuelta muy despacio controlando el peso.',
    cuidados:
      '• __No abras demasiado brusco__ al empezar la serie: los aductores son sensibles a tirones si están fríos.\n' +
      '• Controla la fase de apertura (excéntrica) sin dejar que las placas golpeen.',
    variantes:
      '• ==Respaldo levemente inclinado atrás vs. erguido==: cambia ligeramente el énfasis entre las fibras del aductor mayor y largo.',
  },
  hip_thrust: {
    instrucciones:
      '• Apoya la **parte baja de los omóplatos** sobre el borde del banco, barra acolchada sobre el pliegue de la cadera.\n' +
      '• Coloca los pies de forma que arriba tus **canillas queden verticales** (rodillas a 90°).\n' +
      '• Empuja con los talones subiendo la cadera hasta quedar paralela al suelo, haciendo una ligera **retroversión pélvica** (meter pelvis) y apretando fuerte los glúteos arriba.',
    cuidados:
      '• __Mantén la mirada al frente (mentón recogido)__: si miras al techo, arquearás la espalda baja.\n' +
      '• No empujes tan alto que hiperextiendas la lumbar; la fuerza sale de apretar el **glúteo**.',
    variantes:
      '• ==Pies en posición media (canillas a 90° arriba)==: máximo foco en **glúteo mayor**.\n' +
      '• ==Pies más alejados==: aumenta la participación de los **isquios**.\n' +
      '• ==Pies más cerca del cuerpo==: aumenta la participación del **cuádriceps**.\n' +
      '• ==Unilateral o B-stance (un pie levemente adelantado)==: altísima activación con menos peso.',
  },
  abductores: {
    instrucciones:
      '• Siéntate firme, abre las piernas hacia afuera empujando con la cara externa de las rodillas/muslos y mantén **1 segundo** en máxima apertura.\n' +
      '• Cierra despacio manteniendo la tensión.',
    cuidados:
      '• __No rebotes rápido__: el glúteo medio responde mucho mejor a repeticiones controladas y pausadas.',
    variantes:
      '• ==Espalda erguida contra el respaldo==: foco clásico en **glúteo medio**.\n' +
      '• ==Torso inclinado hacia adelante (sujetándote al frente)==: estira más las fibras del **glúteo medio y mayor superior**.\n' +
      '• ==En polea de pie==: gran estímulo también en la pierna de apoyo.',
  },
  patada_gluteo: {
    instrucciones:
      '• Con tobillera en polea baja (o en máquina), inclina ligeramente el torso y fija bien el abdomen.\n' +
      '• Extiende la pierna hacia atrás (y apenas afuera ~15°–20°) apretando el **glúteo** al final sin mover la espalda baja.\n' +
      '• Regresa controlado.',
    cuidados:
      '• __No patees tan alto que arquees la lumbar__: el movimiento es de cadera, no de espalda.\n' +
      '• Evita girar la cadera hacia afuera.',
    variantes:
      '• ==Patada recta atrás==: foco en **glúteo mayor**.\n' +
      '• ==Patada en diagonal (~30° hacia afuera)==: mayor activación del **glúteo medio**.',
  },
  step_up: {
    instrucciones:
      '• Coloca un pie completo sobre un cajón o banco (altura aprox. de tu rodilla).\n' +
      '• Inclina levemente el torso adelante y sube haciendo **toda la fuerza con la pierna de arriba**, sin impulsarte con el pie de abajo.\n' +
      '• Baja muy despacio controlando el descenso.',
    cuidados:
      '• __Evita rebotar con la pierna trasera__ en el suelo (imagina tocar el piso con el talón de la pierna libre para no impulsarte).\n' +
      '• Mantén la rodilla alineada con el pie.',
    variantes:
      '• ==Torso inclinado adelante + cajón más alto==: foco brutal en **glúteos**.\n' +
      '• ==Torso más vertical + cajón medio==: mayor participación de **cuádriceps**.',
  },
  peso_muerto_sumo: {
    instrucciones:
      '• Abre mucho los pies (puntas a 35°–45°), rodillas empujando hacia afuera y brazos rectos cayendo **por dentro de las piernas**.\n' +
      '• Acerca la cadera a la barra con el torso más erguido que en el convencional, saca holgura y empuja el suelo separándolo con tus pies.',
    cuidados:
      '• __Empuja las rodillas hacia afuera__ todo el tiempo (no dejes que colapsen hacia la barra).\n' +
      '• Mantén la espalda neutra y bloquea apretando los glúteos arriba.',
    variantes:
      '• ==Postura semi-sumo==: punto medio ideal si te falta movilidad de cadera para el sumo muy ancho.\n' +
      '• ==Comparado con el convencional==: exige más a **glúteos, aductores y cuádriceps** y reduce el estrés en la zona lumbar.',
  },
  pantorrillas: {
    instrucciones:
      '• Apoya la parte delantera del pie (metatarso) en el borde del escalón o plataforma.\n' +
      '• Baja los talones **lo máximo posible** y haz una ==pausa de 1–2 segundos abajo== para eliminar el rebote del tendón de Aquiles.\n' +
      '• Sube todo lo que puedas apretando fuerte arriba.',
    cuidados:
      '• __No rebotes rápido__: el tendón de Aquiles funciona como un resorte y si rebotas el músculo casi no trabaja.\n' +
      '• Usa rango completo en cada repetición.',
    variantes:
      '• ==Rodilla extendida (de pie o en prensa)==: trabaja principalmente el **gastrocnemio** (la parte visible y voluminosa).\n' +
      '• ==Rodilla flexionada a 90° (sentado)==: aísla el **sóleo** (músculo profundo que da grosor lateral).\n' +
      '• ==A una pierna==: multiplica la intensidad sin necesidad de grandes máquinas.',
  },

  /* ===================== CORE ===================== */
  plancha: {
    instrucciones:
      '• Apoya antebrazos y puntas de pies manteniendo una **línea recta** de cabeza a talones.\n' +
      '• Aprieta **glúteos, cuádriceps y abdomen**, metiendo ligeramente la pelvis (retroversión) como si llevaras los codos hacia los pies.',
    cuidados:
      '• __No dejes hundir la espalda baja__ ni subas la cadera en pico.\n' +
      '• Respira de forma constante; no aguantes la respiración.',
    variantes:
      '• ==Plancha RKC (codos un poco más adelante + máxima tensión)==: mucho más intensa en menos segundos.\n' +
      '• ==Con disco en la espalda==: para progresar cuando pasas fácilmente de 60 segundos.',
  },
  plancha_lateral: {
    instrucciones:
      '• Apoya un antebrazo justo debajo del hombro y eleva la cadera formando una **línea recta lateral**.\n' +
      '• Sostén firme evitando que la cadera caiga o rote.',
    cuidados:
      '• __Mantén el hombro alejado de la oreja__ (empujando el suelo con el antebrazo).\n' +
      '• Alinea cabeza, pecho y pelvis.',
    variantes:
      '• ==Rodilla inferior apoyada==: versión más accesible.\n' +
      '• ==Elevando la pierna superior (estrella)==: dispara el trabajo de **oblicuos y glúteo medio**.',
  },
  crunch: {
    instrucciones:
      '• Acostado boca arriba con rodillas dobladas, enfócate en ==acercar las costillas a la pelvis== (flexionar la columna dorsal), despegando los hombros del suelo.\n' +
      '• Exhala fuerte al subir, aguanta 1 segundo y baja lento.',
    cuidados:
      '• __No tires del cuello con las manos__: coloca los dedos suavemente detrás de las orejas o cruzados en el pecho.\n' +
      '• No hace falta subir hasta sentarte (eso trabaja sobre todo flexores de cadera).',
    variantes:
      '• ==Crunch bicicleta==: añade rotación controlada para activar **oblicuos**.\n' +
      '• ==Con disco en el pecho==: suma resistencia progresiva.',
  },
  crunch_polea: {
    instrucciones:
      '• Arrodillado frente a la polea alta (o en máquina), fija las manos junto a tu cabeza y **bloquea la cadera** (no la sientes en los talones).\n' +
      '• Enrolla la espalda llevando los codos hacia los muslos/rodillas mientras exhalas, y vuelve despacio.',
    cuidados:
      '• __No bajes doblando solo la cadera con espalda recta__: tienes que __curvar la columna__ para que trabaje el recto abdominal.\n' +
      '• Mantén la cuerda pegada a la cabeza, no jales con los brazos.',
    variantes:
      '• ==Con ligera rotación hacia cada rodilla==: enfatiza **oblicuos** además del recto abdominal.',
  },
  elev_piernas: {
    instrucciones:
      '• Cuélgate de la barra (o apoya brazos en fondos), estabiliza el cuerpo y sube las piernas/rodillas **enrollando la pelvis hacia arriba** (no solo levantando las piernas a 90°).\n' +
      '• Baja lento evitando balancearte.',
    cuidados:
      '• __El secreto está en redondear la espalda baja arriba__: si la pelvis no gira, solo trabajan los flexores de cadera.\n' +
      '• Controla el descenso para no columpiarte.',
    variantes:
      '• ==Rodillas dobladas==: más fácil de controlar la pelvis.\n' +
      '• ==Piernas estiradas (pies a la barra)==: máxima dificultad.\n' +
      '• ==Subiendo hacia los costados==: suma fuerte estímulo en **oblicuos**.',
  },
  rueda_abs: {
    instrucciones:
      '• De rodillas con la rueda en las manos, redondea ligeramente la espalda baja (**pelvis metida**) y rueda hacia adelante manteniendo el abdomen duro.\n' +
      '• Avanza solo hasta donde puedas mantener la lumbar firme y vuelve tirando desde el **core y dorsales**.',
    cuidados:
      '• __NUNCA dejes arquear la zona lumbar__ al estirarte: si pasa, acorta el recorrido hasta ganar fuerza.\n' +
      '• Mantén los brazos rectos.',
    variantes:
      '• ==Frente a una pared==: usa la pared como tope para controlar el rango y progresar seguro.\n' +
      '• ==De pie==: nivel avanzado.',
  },
  russian_twist: {
    instrucciones:
      '• Sentado con el torso inclinado atrás (~45°) y espalda larga, gira el **pecho y hombros** de lado a lado (no solo los brazos) manteniendo el abdomen activo.',
    cuidados:
      '• __No encorves la espalda baja__ ni gires rápido con tirones.\n' +
      '• Apoyar los talones en el suelo suele dar mejor control lumbar que flotar los pies.',
    variantes:
      '• ==Pies apoyados==: mayor estabilidad y control.\n' +
      '• ==Con disco o balón medicinal==: aumenta la carga en **oblicuos**.',
  },
  pallof: {
    instrucciones:
      '• Colócate de costado a una polea a la altura del pecho, toma el agarre con ambas manos frente al esternón y da un paso lateral para generar tensión.\n' +
      '• **Empuja las manos recto al frente** resistiendo que el cable te gire el torso, mantén **2 segundos** y regresa al pecho.',
    cuidados:
      '• __No dejes que el torso ni los hombros roten__ hacia la polea.\n' +
      '• Rodillas semiflexionadas, glúteos y abdomen firmes.',
    variantes:
      '• ==De rodillas==: elimina ayuda de piernas y exige más al **core**.\n' +
      '• ==Pies más juntos==: reduce la base de apoyo y dispara la dificultad.\n' +
      '• ==Sostener extendido y subir/bajar los brazos==: trabaja anti-rotación y anti-extensión a la vez.',
  },
  woodchopper: {
    instrucciones:
      '• De lado a la polea, toma el agarre con ambas manos y realiza un movimiento **diagonal** rotando el torso y la cadera con los brazos casi estirados.\n' +
      '• Controla el regreso sin dejar que la polea te jale bruscamente.',
    cuidados:
      '• __Acompaña girando el pie trasero__ para no torcer la rodilla.\n' +
      '• El giro nace del core y las caderas, no solo de los brazos.',
    variantes:
      '• ==Polea alta hacia abajo==: énfasis diagonal descendente.\n' +
      '• ==Polea baja hacia arriba==: enfatiza **oblicuos** y hombros en patrón ascendente.',
  },
  dead_bug: {
    instrucciones:
      '• Acostado boca arriba, brazos al techo y piernas a 90°, **aplasta la espalda baja contra el suelo**.\n' +
      '• Extiende lentamente un brazo atrás y la pierna contraria hacia el suelo sin despegar la lumbar; vuelve y alterna.',
    cuidados:
      '• __Si la espalda baja se arquea y despega del piso__, baja menos la pierna hasta controlar la tensión abdominal.\n' +
      '• Hazlo muy lento exhalando al estirar.',
    variantes:
      '• ==Presionando un balón entre mano y rodilla contraria==: multiplica la activación profunda del **transverso abdominal**.',
  },

  /* ===================== OTROS ===================== */
  farmer_walk: {
    instrucciones:
      '• Toma mancuernas o kettlebells pesadas a los lados, **pecho alto**, hombros atrás y abajo (sin encoger).\n' +
      '• Camina con pasos firmes y controlados manteniendo el torso completamente recto.',
    cuidados:
      '• __No te inclines de lado a lado__ como pingüino ni redondees los hombros adelante.\n' +
      '• Levanta y baja el peso del suelo doblando las piernas (como peso muerto), no la espalda.',
    variantes:
      '• ==Maleta (un solo lado / suitcase carry)==: brutal para **oblicuos y estabilidad lateral**.',
  },
  clean: {
    instrucciones:
      '• Inicia similar a un peso muerto con espalda firme, acelera explotando la **extensión de cadera y rodillas** al pasar la barra sobre los muslos.\n' +
      '• Encoge hombros y deslízate rápido debajo de la barra recibiéndola sobre los hombros con los **codos bien altos**.',
    cuidados:
      '• __Aprende primero la técnica con barra vacía o peso ligero__: es un movimiento técnico y rápido.\n' +
      '• La fuerza sale de las **piernas y cadera**, no de jalar con los brazos.',
    variantes:
      '• ==Hang clean (desde la altura de las rodillas/muslos)==: más fácil de aprender y excelente para potencia.\n' +
      '• ==Con mancuernas o kettlebell==: menor exigencia técnica de muñeca.',
  },
  kb_swing: {
    instrucciones:
      '• Pies un poco más anchos que los hombros, kettlebell al frente. Haz una **bisagra de cadera** llevando la pesa entre las piernas.\n' +
      '• Extiende la cadera con **potencia explosiva** apretando fuerte glúteos y abdomen para que la pesa flote hasta la altura del pecho (los brazos solo son cuerdas).',
    cuidados:
      '• __No es una sentadilla ni una elevación frontal__: el impulso viene 100% de la **cadera**, no de los hombros ni de doblar mucho las rodillas.\n' +
      '• No arquees la lumbar arriba.',
    variantes:
      '• ==Swing ruso (hasta el pecho)==: más seguro para hombros y enfocado en potencia de **glúteos e isquios**.\n' +
      '• ==Swing a una mano==: agrega demanda anti-rotacional en el core y agarre.',
  },
  burpees: {
    instrucciones:
      '• Baja a cuclillas, apoya las manos, lleva los pies atrás a plancha (opcional: hacer flexión), recoge los pies y da un **salto vertical** con brazos arriba.',
    cuidados:
      '• __Mantén el abdomen firme__ al saltar a plancha para que la espalda baja no se hunda.\n' +
      '• Aterriza suave flexionando las rodillas.',
    variantes:
      '• ==Sin flexión y dando pasos atrás en vez de saltar==: versión de **bajo impacto**.\n' +
      '• ==Con flexión completa y salto alto==: máxima intensidad cardiovascular.',
  },
  remo_gironda: {
    instrucciones:
      '• Siéntate en la polea baja con los pies firmes, rodillas semiflexionadas y **pecho alto**.\n' +
      '• Tira del agarre hacia la ==parte baja del abdomen== llevando los codos hacia atrás y pegados al torso, juntando bien los omóplatos.\n' +
      '• En ==Remo Gironda unilateral==, usa un agarre de una mano, permite un estiramiento largo hacia adelante (sin girar en exceso la lumbar) y jala el codo hacia tu cadera.',
    cuidados:
      '• __No balancees el torso atrás y adelante__ para mover más peso: inclínate apenas unos grados o quédate fijo.\n' +
      '• Mantén los hombros bajos (lejos de las orejas) durante toda la serie.',
    variantes:
      '• ==Agarre estrecho neutro (triángulo) / unilateral codo pegado==: foco principal en **dorsales**.\n' +
      '• ==Agarre ancho prono hacia el pecho==: traslada el énfasis a **espalda media, romboides y deltoides posterior**.\n' +
      '• ==Gironda unilateral==: mayor recorrido, corrige asimetrías y da una contracción lateral brutal del dorsal.',
  },
  remo_meadows: {
    instrucciones:
      '• Coloca una barra en un soporte landmine (o esquina), párate de costado al extremo cargado y apoya el codo libre sobre tu muslo.\n' +
      '• Toma el extremo grueso de la barra con **agarre prono** y tira llevando el codo hacia afuera y atrás (~45°–60°).\n' +
      '• Baja profundo sintiendo el estiramiento del dorsal y espalda media.',
    cuidados:
      '• __Usa straps si el extremo grueso limita tu agarre__ para que la espalda trabaje al 100%.\n' +
      '• Mantén la espalda neutra sin girar bruscamente el torso.',
    variantes:
      '• ==Codo pegado al costado==: más **dorsal bajo**.\n' +
      '• ==Codo abierto a 60°==: enorme estímulo en **espalda media y deltoides posterior**.',
  },
  dead_hang: {
    instrucciones:
      '• Cuélgate de una barra fija con **agarre prono** al ancho de hombros y brazos totalmente estirados.\n' +
      '• Respira profundo y relajado mientras sostienes el tiempo objetivo.',
    cuidados:
      '• __Si sientes molestia aguda en el hombro__, pasa a un colgado **activo** (bajando ligeramente los hombros) en vez de soltarte del todo.\n' +
      '• Baja con control al soltar.',
    variantes:
      '• ==Colgado pasivo (hombros relajados)==: máxima descompresión y movilidad de hombro.\n' +
      '• ==Colgado activo (escápulas deprimidas)==: fortalece la base de las dominadas y el **agarre**.',
  },
  curl_zottman: {
    instrucciones:
      '• Sube las mancuernas como un **curl supino** normal (palmas hacia arriba).\n' +
      '• Al llegar arriba, ==gira las muñecas a prono (palmas hacia abajo)== y baja **muy lento (3 segundos)**.\n' +
      '• Abajo vuelve a girar a supino para repetir.',
    cuidados:
      '• __Usa un peso moderado__: la bajada prona exige muchísimo al **braquiorradial y extensores del antebrazo**.\n' +
      '• Mantén los codos fijos junto al torso.',
    variantes:
      '• ==Sentado en banco inclinado==: cero inercia y mayor estiramiento del bíceps.',
  },
  curl_muneca: {
    instrucciones:
      '• Apoya los antebrazos sobre tus muslos o un banco plano dejando las muñecas libres por el borde.\n' +
      '• Deja caer la barra/mancuernas hacia los dedos con control y enrolla subiendo fuerte la muñeca.',
    cuidados:
      '• __No uses cargas excesivas__ que irriten el tendón de la muñeca o el codo.\n' +
      '• Haz recorridos completos y pausados.',
    variantes:
      '• ==Palmas arriba (flexión de muñeca)==: trabaja los **flexores** (cara interna del antebrazo).\n' +
      '• ==Palmas abajo (extensión de muñeca)==: trabaja los **extensores** (cara externa).',
  },
  peso_muerto_trap: {
    instrucciones:
      '• Párate dentro de la barra hexagonal, pies al ancho de cadera y agarre neutro a los costados.\n' +
      '• Saca pecho, aprieta abdomen y empuja el suelo con las piernas subiendo en bloque hasta quedar erguido.',
    cuidados:
      '• __Espalda neutra siempre__: no redondees la zona lumbar al despegar.\n' +
      '• No hiperextiendas la espalda arriba.',
    variantes:
      '• ==Asas altas==: rango más corto, ideal para principiantes o cargas máximas.\n' +
      '• ==Asas bajas==: mayor profundidad y más estímulo en **cuádriceps y glúteos**.',
  },
  wall_sit: {
    instrucciones:
      '• Apoya toda la espalda contra una pared y deslízate hasta que tus rodillas y caderas formen **90°** (muslos paralelos al suelo).\n' +
      '• Mantén las manos fuera de los muslos y aguanta el tiempo objetivo respirando parejo.',
    cuidados:
      '• __No apoyes las manos en las piernas__ para ayudarte.\n' +
      '• Alinea las rodillas sobre los tobillos (sin que colapsen hacia adentro).',
    variantes:
      '• ==A una pierna==: multiplica la intensidad.\n' +
      '• ==Con disco sobre los muslos==: añade sobrecarga progresiva.',
  },
  buenos_dias: {
    instrucciones:
      '• Coloca la barra sobre la espalda alta como en sentadilla, rodillas **ligeramente flexionadas** y abdomen muy firme.\n' +
      '• Haz una ==bisagra de cadera== empujando el glúteo atrás hasta inclinar el torso casi paralelo al suelo (o donde frene tu cadera) y sube apretando **isquios y glúteos**.',
    cuidados:
      '• __Empieza muy ligero__: la palanca sobre la espalda es grande; nunca permitas que se redondee la lumbar.\n' +
      '• Usa los soportes de seguridad del rack a la altura del punto más bajo.',
    variantes:
      '• ==Sentado en banco==: aísla aún más espalda baja y glúteos sin involucrar rodillas.\n' +
      '• ==Con banda elástica==: excelente calentamiento de cadena posterior.',
  },
  pull_through: {
    instrucciones:
      '• De espaldas a una polea baja con cuerda entre las piernas, da dos pasos al frente para tensar el cable.\n' +
      '• Empuja la cadera bien atrás (espalda recta, brazos estirados como cuerdas) y extiende la cadera adelante apretando fuerte los **glúteos**.',
    cuidados:
      '• __No jales con los brazos ni arquees la lumbar arriba__: la fuerza sale 100% de extender la cadera.',
    variantes:
      '• ==Pies algo más abiertos==: mayor comodidad para el cable y algo más de aductores.',
  },
  hollow_hold: {
    instrucciones:
      '• Acostado boca arriba, **aplasta la espalda baja contra el piso**, despega escápulas y extiende piernas y brazos cerca del suelo formando una "banana" suave.\n' +
      '• Sostén el tiempo objetivo respirando corto sin perder contacto lumbar.',
    cuidados:
      '• __Si la espalda baja se despega del suelo__, sube más las piernas o dobla una rodilla para mantener la técnica perfecta.',
    variantes:
      '• ==Rodillas dobladas y brazos al frente==: versión inicial.\n' +
      '• ==Brazos atrás sobre la cabeza y piernas bajas==: máxima tensión del **core**.',
  },
  trineo: {
    instrucciones:
      '• En ==empuje==: inclina el torso a 45°, brazos firmes (estirados o flexionados) y da pasos potentes empujando desde el antepié.\n' +
      '• En ==arrastre hacia atrás==: espalda erguida, toma las correas y camina atrás extendiendo completamente cada rodilla para bombardear los **cuádriceps**.',
    cuidados:
      '• __Mantén el core firme__ para no arquear la espalda baja al empujar pesado.\n' +
      '• Registra la distancia en **metros** o el **tiempo** de cada pasada.',
    variantes:
      '• ==Empuje pesado (10–20 m)==: fuerza y potencia de **piernas y glúteos**.\n' +
      '• ==Arrastre hacia atrás==: excelente para **cuádriceps y salud de rodillas** con cero dolor muscular excéntrico.',
  },

  /* ===================== NUEVOS: COPENHAGUE Y PLIOMETRÍA ===================== */
  flexiones_explosivas: {
    instrucciones:
      '• Colócate en posición de flexión con el cuerpo en **línea recta** y manos firmes al ancho de hombros.\n' +
      '• Baja controlado hasta casi rozar el suelo con el pecho y **empuja explosivamente** despegando las manos del suelo (puedes dar un aplauso rápido en el aire).\n' +
      '• Aterriza absorbiendo el impacto ==doblando inmediatamente los codos== para proteger muñecas y hombros.',
    cuidados:
      '• __No aterrices con los brazos bloqueados__: entra suave en la siguiente flexión.\n' +
      '• Mantén abdomen y glúteos apretados para que no se hunda la zona lumbar.\n' +
      '• Prioriza **velocidad y altura** por sobre hacer muchas repeticiones fatigado (series de 3–8 reps con buen descanso).',
    variantes:
      '• ==Flexiones pliométricas en banco (manos elevadas)==: más accesibles para ganar explosividad antes de pasar al suelo.\n' +
      '• ==Con aplauso==: máxima potencia de empuje de **pecho y tríceps**.\n' +
      '• ==Despegue sin aplauso (aterrizando sobre discos o steps)==: gran transferencia de potencia horizontal.',
  },
  plancha_copenhague: {
    instrucciones:
      '• Acuéstate de costado junto a un banco estable, apoya el **antebrazo inferior** justo debajo del hombro y coloca la cara interna de la **pierna superior** sobre el banco.\n' +
      '• Eleva la cadera empujando con la pierna apoyada hasta formar una **línea recta de cabeza a tobillo**, dejando la pierna inferior suspendida en el aire.\n' +
      '• Sostén el tiempo objetivo respirando parejo y repite exactamente el mismo tiempo por el otro lado.',
    cuidados:
      '• __Empieza progresivo__: los aductores son muy exigidos en este ejercicio; si sientes tirón en la ingle, apoya la **rodilla** en vez del tobillo.\n' +
      '• __No dejes caer la cadera__ ni gires el pecho hacia el suelo.\n' +
      '• Mantén el hombro de apoyo activo y alejado de la oreja.',
    variantes:
      '• ==Palanca corta (rodilla superior sobre el banco)==: versión ideal para empezar y construir fuerza sin sobrecargar la ingle.\n' +
      '• ==Palanca larga (pie/tobillo superior sobre el banco)==: máxima exigencia para **aductores y oblicuos**.\n' +
      '• ==Dinámica (subiendo y bajando la pierna inferior)==: suma reto de estabilidad pélvica y prevención de pubalgia.',
  },
  box_jump: {
    instrucciones:
      '• Párate frente a un cajón firme a ~30–40 cm de distancia, pies al ancho de cadera.\n' +
      '• Haz un rápido contramovimiento llevando la **cadera atrás y brazos atrás**, y explota hacia arriba extendiendo tobillos, rodillas y cadera a la vez.\n' +
      '• Aterriza **suave y silencioso** sobre el cajón con toda la planta del pie (rodillas alineadas, sin colapsar adentro), ponte de pie y __baja caminando__ (no saltando atrás).',
    cuidados:
      '• __Baja paso a paso del cajón__: saltar hacia atrás repetidamente sobrecarga el tendón de Aquiles sin añadir beneficio.\n' +
      '• Usa una altura que te permita aterrizar con la cadera alta (en media sentadilla), no encogido al máximo.\n' +
      '• Realiza series cortas (**3–6 reps**) descansando bien para entrenar ==potencia real==, no fatiga.',
    variantes:
      '• ==Salto desde pausa (sin rebote)==: exige máxima producción de fuerza desde cero.\n' +
      '• ==Unilateral (a una pierna en cajón bajo)==: excelente para fuerza explosiva y estabilidad de rodilla.',
  },
  broad_jump: {
    instrucciones:
      '• Párate con pies al ancho de cadera, lleva los brazos hacia atrás mientras flexionas cadera y rodillas.\n' +
      '• Impúlsate **hacia adelante y arriba** (~45°) proyectando los brazos al frente y extendiendo completamente piernas y glúteos.\n' +
      '• Aterriza estable absorbiendo el impacto con rodillas semiflexionadas y la cadera atrás; puedes medirlo en **reps** o en **metros recorridos**.',
    cuidados:
      '• __Aterriza con rodillas firmes en línea con los pies__ (evita que colapsen hacia adentro).\n' +
      '• Hazlo sobre superficie con buen agarre (caucho, pasto o colchoneta firme) para no resbalar.',
    variantes:
      '• ==Saltos continuos (por metros)==: enlaza 3–5 saltos seguidos buscando cubrir la máxima distancia con control.\n' +
      '• ==Salto único con pausa y medición==: ideal para medir progreso de potencia horizontal semana a semana.',
  },
  jump_squat: {
    instrucciones:
      '• Colócate en posición de sentadilla (peso corporal o carga muy ligera), baja controlado hasta ~media sentadilla o paralelo.\n' +
      '• Invierte el movimiento con **máxima velocidad** saltando lo más alto posible.\n' +
      '• Aterriza suave en puntas pasando a toda la planta y amortiguando con rodillas y cadera.',
    cuidados:
      '• __Evita cargas pesadas__: si usas mancuernas o chaleco, que sea ligero (10%–20% de tu peso) para mantener la velocidad explosiva.\n' +
      '• No aterrices rígido ni con rodillas hacia adentro.',
    variantes:
      '• ==Con pausa abajo (2 seg)==: elimina el reflejo elástico y desarrolla pura fuerza concéntrica.\n' +
      '• ==Continuos con rebote rápido==: mayor enfoque en potencia reactiva de **cuádriceps y pantorrillas**.',
  },
  lunge_jumps: {
    instrucciones:
      '• Parte en posición de zancada (una pierna adelante y otra atrás, ambas rodillas a ~90°).\n' +
      '• Impúlsate explosivamente hacia arriba, **cambia las piernas en el aire** y aterriza suave en la zancada contraria.\n' +
      '• Usa el braceo coordinado (como al correr) para equilibrar y ganar altura.',
    cuidados:
      '• __No golpees la rodilla trasera__ contra el suelo al aterrizar.\n' +
      '• Mantén el torso firme y la rodilla delantera estable sin tambalear hacia adentro.',
    variantes:
      '• ==Con pausa de 1 segundo entre saltos==: mucho mayor control de rodilla y calidad técnica.\n' +
      '• ==Sin cambiar de pierna (split squat jump)==: repite con el mismo lado para aislar una pierna antes de cambiar.',
  },
  depth_jump: {
    instrucciones:
      '• Párate sobre un cajón bajo a medio (25–45 cm). Da un paso al frente para **dejarte caer** (no saltes hacia arriba al bajar).\n' +
      '• Apenas tus pies toquen el suelo, ==rebota lo más rápido y alto posible== minimizando el tiempo de contacto con el piso.\n' +
      '• Aterriza controlado y descansa bien entre repeticiones.',
    cuidados:
      '• __Ejercicio pliométrico avanzado__: requiere buena base de fuerza en sentadilla y tobillos sanos.\n' +
      '• __No uses un cajón demasiado alto__: si tus talones golpean fuerte o te hundes mucho al caer, baja la altura.\n' +
      '• Mantén volumen bajo (**3–5 reps por serie**).',
    variantes:
      '• ==Drop landing (solo caída y aterrizaje inmóvil)==: primer paso perfecto para aprender a absorber impacto antes de rebotar.\n' +
      '• ==Depth jump hacia cajón o en longitud==: transfiere la reactividad a salto vertical u horizontal.',
  },
  skater_jumps: {
    instrucciones:
      '• Apoyado sobre una pierna, empuja lateralmente de forma explosiva **hacia el costado contrario** (como un patinador).\n' +
      '• Aterriza sobre la otra pierna amortiguando suave con cadera atrás y manteniendo el equilibrio **1 segundo** antes de volver al otro lado.\n' +
      '• Acompaña con los brazos de forma natural.',
    cuidados:
      '• __Fija la rodilla de aterrizaje__: evita que se hunda hacia adentro al frenar el impulso lateral.\n' +
      '• Empieza con saltos moderados y amplía la distancia conforme domines la estabilidad.',
    variantes:
      '• ==Con pausa (stick)==: máxima estabilidad de **glúteo medio, rodilla y tobillo**.\n' +
      '• ==Rítmicos y continuos==: añade componente de agilidad y acondicionamiento.',
  },
  single_leg_hop: {
    instrucciones:
      '• Párate sobre una sola pierna, haz una ligera flexión y **salta hacia adelante** impulsándote fuerte desde tobillo, rodilla y cadera.\n' +
      '• Aterriza estable sobre la **misma pierna** absorbiendo el impacto con rodilla alineada; puedes hacerlo por repeticiones o cubrir una distancia en **metros**.',
    cuidados:
      '• __Comienza con saltos cortos y controlados__: la carga en tobillo y rodilla es unilateral.\n' +
      '• Iguala siempre la cantidad de saltos o metros en ambas piernas.',
    variantes:
      '• ==Con pausa en cada aterrizaje==: enfocado en estabilidad y control neuromuscular.\n' +
      '• ==Saltos continuos reactivos (por metros)==: máxima potencia elástica de **pantorrilla y pierna**.',
  },
  salto_cuerda: {
    instrucciones:
      '• Mantén los codos pegados a los costados y gira la cuerda únicamente con las **muñecas** (no con los hombros).\n' +
      '• Da saltos cortos y ligeros (apenas 2–3 cm del suelo) cayendo sobre el **antepié** con rodillas ligeramente blandas.\n' +
      '• Registra cada serie por **tiempo (segundos)** o por número de saltos.',
    cuidados:
      '• __Evita saltar demasiado alto o caer sobre los talones__: desgasta innecesariamente las canillas y rodillas.\n' +
      '• Ajusta el largo de la cuerda (pisándola al centro, los mangos deben llegar a la altura de tus axilas).',
    variantes:
      '• ==Salto alterno (boxeador)==: reduce impacto y permite aguantar mucho más tiempo.\n' +
      '• ==Saltos dobles (double-unders)==: explosividad intensa de **pantorrillas y coordinación**.',
  },
  medball_slam: {
    instrucciones:
      '• Toma un balón medicinal (preferiblemente sin rebote / slam ball), elévalo **sobre la cabeza** extendiendo todo el cuerpo y poniéndote casi en puntas de pie.\n' +
      '• Lanza el balón **con máxima violencia contra el suelo** frente a tus pies usando abdomen, dorsales y flexión de cadera.\n' +
      '• Recógelo doblando las piernas (espalda recta) y repite.',
    cuidados:
      '• __Verifica que el balón no rebote fuerte__ antes de lanzarlo con todo para evitar golpes en la cara.\n' +
      '• No redondees la lumbar al recogerlo del piso.',
    variantes:
      '• ==Slam rotacional (de lado a lado)==: potencia explosiva brutal para **oblicuos**.\n' +
      '• ==De rodillas==: aísla la potencia del **core y tren superior**.',
  },
  medball_chest: {
    instrucciones:
      '• Párate frente a una pared sólida (a 1,5–2 m), sostén el balón medicinal pegado al pecho con los **codos a ~45°**.\n' +
      '• Empuja el balón **explosivamente contra la pared** extendiendo rápido pecho, hombros y tríceps.\n' +
      '• Recíbelo amortiguando hacia el pecho y vuelve a lanzar.',
    cuidados:
      '• __Usa una pared resistente__ (concreto/ladrillo, nunca tabique liviano).\n' +
      '• Mantén el abdomen firme y un pie ligeramente adelantado para no inclinarte atrás.',
    variantes:
      '• ==Acostado boca arriba lanzando al techo (o con compañero)==: transferencia directa a la velocidad del **press banca**.\n' +
      '• ==Con un paso explosivo adelante==: suma potencia de todo el cuerpo.',
  },
};
