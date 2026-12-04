import { Image, View, type ImageSourcePropType } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { useTema } from '@/theme/TemaContext';
import { Texto } from './ui';

type ClaveMusculo =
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
  | 'oblicuos'
  | 'cuerpo_completo';

const IMAGENES: Partial<Record<ClaveMusculo, ImageSourcePropType>> = {
  pecho_medio: require('../../assets/musculos/pecho_medio.jpg'),
  pecho_superior: require('../../assets/musculos/pecho_superior.jpg'),
  pecho_inferior: require('../../assets/musculos/pecho_inferior.jpg'),
  dorsales: require('../../assets/musculos/dorsales.jpg'),
  espalda_media: require('../../assets/musculos/espalda_media.jpg'),
  trapecio: require('../../assets/musculos/trapecio.jpg'),
  lumbares: require('../../assets/musculos/lumbares.jpg'),
  deltoides_anterior: require('../../assets/musculos/deltoides_anterior.jpg'),
  deltoides_lateral: require('../../assets/musculos/deltoides_lateral.jpg'),
  deltoides_posterior: require('../../assets/musculos/deltoides_posterior.jpg'),
  biceps: require('../../assets/musculos/biceps.jpg'),
};

const ETIQUETA_VISTA: Record<ClaveMusculo, { titulo: string; vista: string }> = {
  pecho_medio: { titulo: 'Pectoral mayor', vista: 'Vista frontal' },
  pecho_superior: { titulo: 'Pecho superior (haz clavicular)', vista: 'Vista frontal' },
  pecho_inferior: { titulo: 'Pecho inferior (fibras bajas)', vista: 'Vista frontal' },
  dorsales: { titulo: 'Dorsal ancho', vista: 'Vista posterior' },
  espalda_media: { titulo: 'Espalda media (romboides / trapecio medio)', vista: 'Vista posterior' },
  trapecio: { titulo: 'Trapecio superior', vista: 'Vista posterior' },
  lumbares: { titulo: 'Zona lumbar (erectores espinales)', vista: 'Vista posterior' },
  deltoides_anterior: { titulo: 'Deltoides anterior', vista: 'Vista frontal' },
  deltoides_lateral: { titulo: 'Deltoides lateral', vista: 'Vista frontal' },
  deltoides_posterior: { titulo: 'Deltoides posterior', vista: 'Vista posterior' },
  biceps: { titulo: 'Bíceps braquial', vista: 'Vista frontal' },
  triceps: { titulo: 'Tríceps braquial', vista: 'Vista posterior' },
  antebrazos: { titulo: 'Antebrazos y braquiorradial', vista: 'Vista frontal' },
  cuadriceps: { titulo: 'Cuádriceps', vista: 'Vista frontal' },
  isquios: { titulo: 'Isquiotibiales (isquios)', vista: 'Vista posterior' },
  gluteos: { titulo: 'Glúteo mayor y medio', vista: 'Vista posterior' },
  aductores: { titulo: 'Aductores (cara interna del muslo)', vista: 'Vista frontal' },
  pantorrillas: { titulo: 'Pantorrillas (gemelo y sóleo)', vista: 'Vista posterior' },
  abdominales: { titulo: 'Recto abdominal y core', vista: 'Vista frontal' },
  oblicuos: { titulo: 'Oblicuos', vista: 'Vista frontal' },
  cuerpo_completo: { titulo: 'Cuerpo completo', vista: 'Vista frontal' },
};

function resolverClave(grupo: string, subgrupo?: string): ClaveMusculo {
  const s = (subgrupo || '').toLowerCase();
  const g = (grupo || '').toLowerCase();

  if (s.includes('superior')) return 'pecho_superior';
  if (s.includes('inferior')) return 'pecho_inferior';
  if (s.includes('pecho')) return 'pecho_medio';
  if (s.includes('dorsal')) return 'dorsales';
  if (s.includes('media')) return 'espalda_media';
  if (s.includes('trapecio')) return 'trapecio';
  if (s.includes('lumbar')) return 'lumbares';
  if (s.includes('anterior')) return 'deltoides_anterior';
  if (s.includes('lateral')) return 'deltoides_lateral';
  if (s.includes('posterior')) return 'deltoides_posterior';
  if (s.includes('bíceps') || s.includes('biceps')) return 'biceps';
  if (s.includes('tríceps') || s.includes('triceps')) return 'triceps';
  if (s.includes('antebrazo') || s.includes('agarre')) return 'antebrazos';
  if (s.includes('cuádriceps') || s.includes('cuadriceps')) return 'cuadriceps';
  if (s.includes('isquio')) return 'isquios';
  if (s.includes('glúteo') || s.includes('gluteo')) return 'gluteos';
  if (s.includes('aductor')) return 'aductores';
  if (s.includes('pantorrilla')) return 'pantorrillas';
  if (s.includes('oblicuo')) return 'oblicuos';
  if (s.includes('abdom') || s.includes('estabil')) return 'abdominales';
  if (s.includes('completo')) return 'cuerpo_completo';

  if (g.includes('pecho')) return 'pecho_medio';
  if (g.includes('espalda')) return 'dorsales';
  if (g.includes('hombro')) return 'deltoides_lateral';
  if (g.includes('brazo')) return 'biceps';
  if (g.includes('pierna')) return 'cuadriceps';
  if (g.includes('core')) return 'abdominales';
  return 'cuerpo_completo';
}

const CYAN = '#1CA9E6';
const CYAN_STROKE = '#0E78A8';
const BASE = '#C5CBD3';
const SHADE = '#A2AAB5';
const LINE = '#7D8794';

/** Diagrama anatómico limpio en el mismo estilo gris + celeste para los músculos sin foto 3D aún. */
function DiagramaAnatomicoSvg({ clave }: { clave: ClaveMusculo }) {
  const esPosterior =
    clave === 'triceps' || clave === 'isquios' || clave === 'gluteos' || clave === 'pantorrillas';

  return (
    <Svg width={230} height={230} viewBox="0 0 220 260">
      {/* Silueta base anatómica */}
      <G>
        {/* Cabeza y cuello */}
        <Ellipse cx="110" cy="24" rx="14" ry="17" fill={BASE} stroke={LINE} strokeWidth="1.2" />
        <Rect x="102" y="38" width="16" height="14" rx="4" fill={SHADE} />

        {/* Torso */}
        <Path
          d="M74 52 Q110 44 146 52 L140 128 Q110 136 80 128 Z"
          fill={BASE}
          stroke={LINE}
          strokeWidth="1.2"
        />

        {/* Brazos superiores */}
        <Path
          d="M74 54 Q58 60 54 88 L50 112 L66 114 L74 84 Z"
          fill={BASE}
          stroke={LINE}
          strokeWidth="1.2"
        />
        <Path
          d="M146 54 Q162 60 166 88 L170 112 L154 114 L146 84 Z"
          fill={BASE}
          stroke={LINE}
          strokeWidth="1.2"
        />

        {/* Antebrazos */}
        <Path
          d="M50 112 L42 156 L54 158 L65 114 Z"
          fill={clave === 'antebrazos' ? CYAN : BASE}
          stroke={clave === 'antebrazos' ? CYAN_STROKE : LINE}
          strokeWidth="1.4"
        />
        <Path
          d="M170 112 L178 156 L166 158 L155 114 Z"
          fill={clave === 'antebrazos' ? CYAN : BASE}
          stroke={clave === 'antebrazos' ? CYAN_STROKE : LINE}
          strokeWidth="1.4"
        />

        {/* Pelvis / caderas */}
        <Path
          d="M80 128 L140 128 L144 156 L110 162 L76 156 Z"
          fill={BASE}
          stroke={LINE}
          strokeWidth="1.2"
        />

        {/* Muslos */}
        <Path
          d="M76 154 L108 158 L104 206 L80 206 Z"
          fill={BASE}
          stroke={LINE}
          strokeWidth="1.2"
        />
        <Path
          d="M144 154 L112 158 L116 206 L140 206 Z"
          fill={BASE}
          stroke={LINE}
          strokeWidth="1.2"
        />

        {/* Piernas inferiores */}
        <Path
          d="M82 206 L103 206 L99 252 L85 252 Z"
          fill={BASE}
          stroke={LINE}
          strokeWidth="1.2"
        />
        <Path
          d="M117 206 L138 206 L135 252 L121 252 Z"
          fill={BASE}
          stroke={LINE}
          strokeWidth="1.2"
        />

        {/* Líneas anatómicas de referencia */}
        {!esPosterior ? (
          <>
            <Path d="M80 68 Q95 82 108 76" fill="none" stroke={SHADE} strokeWidth="1.2" />
            <Path d="M140 68 Q125 82 112 76" fill="none" stroke={SHADE} strokeWidth="1.2" />
            <Path d="M110 60 L110 126" fill="none" stroke={SHADE} strokeWidth="1" />
          </>
        ) : (
          <Path d="M110 48 L110 144" fill="none" stroke={SHADE} strokeWidth="1.4" />
        )}
      </G>

      {/* Resaltado en celeste según el músculo concreto */}
      {clave === 'triceps' && (
        <G>
          <Path
            d="M72 64 Q59 74 55 106 L67 108 Q72 88 74 68 Z"
            fill={CYAN}
            stroke={CYAN_STROKE}
            strokeWidth="1.4"
          />
          <Path
            d="M148 64 Q161 74 165 106 L153 108 Q148 88 146 68 Z"
            fill={CYAN}
            stroke={CYAN_STROKE}
            strokeWidth="1.4"
          />
        </G>
      )}

      {clave === 'abdominales' && (
        <G>
          {[80, 94, 108, 121].map((y, i) => (
            <G key={i}>
              <Rect
                x="96"
                y={y}
                width="12"
                height="11"
                rx="3"
                fill={CYAN}
                stroke={CYAN_STROKE}
                strokeWidth="1.1"
              />
              <Rect
                x="112"
                y={y}
                width="12"
                height="11"
                rx="3"
                fill={CYAN}
                stroke={CYAN_STROKE}
                strokeWidth="1.1"
              />
            </G>
          ))}
        </G>
      )}

      {clave === 'oblicuos' && (
        <G>
          <Path
            d="M78 82 L94 86 L94 128 L81 124 Z"
            fill={CYAN}
            stroke={CYAN_STROKE}
            strokeWidth="1.2"
          />
          <Path
            d="M142 82 L126 86 L126 128 L139 124 Z"
            fill={CYAN}
            stroke={CYAN_STROKE}
            strokeWidth="1.2"
          />
        </G>
      )}

      {clave === 'cuadriceps' && (
        <G>
          <Path
            d="M78 156 Q92 154 106 160 L103 203 Q91 206 81 203 Z"
            fill={CYAN}
            stroke={CYAN_STROKE}
            strokeWidth="1.4"
          />
          <Path
            d="M142 156 Q128 154 114 160 L117 203 Q129 206 139 203 Z"
            fill={CYAN}
            stroke={CYAN_STROKE}
            strokeWidth="1.4"
          />
        </G>
      )}

      {clave === 'aductores' && (
        <G>
          <Path
            d="M97 156 L108 158 L104 198 L95 192 Z"
            fill={CYAN}
            stroke={CYAN_STROKE}
            strokeWidth="1.3"
          />
          <Path
            d="M123 156 L112 158 L116 198 L125 192 Z"
            fill={CYAN}
            stroke={CYAN_STROKE}
            strokeWidth="1.3"
          />
        </G>
      )}

      {clave === 'gluteos' && (
        <G>
          <Ellipse cx="94" cy="144" rx="16" ry="16" fill={CYAN} stroke={CYAN_STROKE} strokeWidth="1.4" />
          <Ellipse cx="126" cy="144" rx="16" ry="16" fill={CYAN} stroke={CYAN_STROKE} strokeWidth="1.4" />
        </G>
      )}

      {clave === 'isquios' && (
        <G>
          <Path
            d="M80 158 Q94 162 106 160 L103 203 L82 203 Z"
            fill={CYAN}
            stroke={CYAN_STROKE}
            strokeWidth="1.4"
          />
          <Path
            d="M140 158 Q126 162 114 160 L117 203 L138 203 Z"
            fill={CYAN}
            stroke={CYAN_STROKE}
            strokeWidth="1.4"
          />
        </G>
      )}

      {clave === 'pantorrillas' && (
        <G>
          <Path
            d="M83 208 Q92 206 102 208 Q104 226 98 242 L86 242 Q80 226 83 208 Z"
            fill={CYAN}
            stroke={CYAN_STROKE}
            strokeWidth="1.4"
          />
          <Path
            d="M118 208 Q128 206 137 208 Q140 226 134 242 L122 242 Q116 226 118 208 Z"
            fill={CYAN}
            stroke={CYAN_STROKE}
            strokeWidth="1.4"
          />
        </G>
      )}

      {clave === 'cuerpo_completo' && (
        <G>
          <Circle cx="70" cy="60" r="9" fill={CYAN} opacity={0.9} />
          <Circle cx="150" cy="60" r="9" fill={CYAN} opacity={0.9} />
          <Path d="M80 58 Q95 54 108 62 L108 78 Q94 82 80 74 Z" fill={CYAN} opacity={0.9} />
          <Path d="M140 58 Q125 54 112 62 L112 78 Q126 82 140 74 Z" fill={CYAN} opacity={0.9} />
          <Rect x="97" y="84" width="26" height="36" rx="6" fill={CYAN} opacity={0.85} />
          <Path d="M80 158 L106 160 L103 202 L82 202 Z" fill={CYAN} opacity={0.9} />
          <Path d="M140 158 L114 160 L117 202 L138 202 Z" fill={CYAN} opacity={0.9} />
        </G>
      )}
    </Svg>
  );
}

export function ImagenMusculo({ grupo, subgrupo }: { grupo: string; subgrupo?: string }) {
  const { c } = useTema();
  const clave = resolverClave(grupo, subgrupo);
  const src = IMAGENES[clave];
  const meta = ETIQUETA_VISTA[clave];

  return (
    <View
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: c.borde,
        alignItems: 'center',
      }}
    >
      {src ? (
        <Image
          source={src}
          resizeMode="contain"
          style={{ width: '100%', height: 240, backgroundColor: '#FFFFFF' }}
        />
      ) : (
        <View style={{ paddingVertical: 10, alignItems: 'center', width: '100%', backgroundColor: '#FFFFFF' }}>
          <DiagramaAnatomicoSvg clave={clave} />
        </View>
      )}

      <View
        style={{
          width: '100%',
          backgroundColor: '#0E2439',
          paddingHorizontal: 14,
          paddingVertical: 9,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <View style={{ flex: 1, paddingRight: 8 }}>
          <Texto color="#FFFFFF" negrita v="sec">
            {meta.titulo}
          </Texto>
        </View>
        <View
          style={{
            backgroundColor: '#1CA9E633',
            paddingHorizontal: 8,
            paddingVertical: 3,
            borderRadius: 8,
          }}
        >
          <Texto color="#7DD8FF" v="pequeno" negrita>
            {meta.vista}
          </Texto>
        </View>
      </View>
    </View>
  );
}
