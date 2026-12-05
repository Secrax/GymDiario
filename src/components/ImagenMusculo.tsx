import { Image, View, type ImageSourcePropType } from 'react-native';
import type { ClaveImagenMusculo } from '@/db/catalogo';
import { useTema } from '@/theme/TemaContext';
import { Texto } from './ui';

/**
 * Imágenes 3D uniformes (estilo maniquí liso sin músculos faciales) organizadas en:
 *  - `assets/musculos/aislados/`    -> ejercicios que trabajan 1 grupo muscular concreto (19/19)
 *  - `assets/musculos/combinados/`  -> ejercicios que trabajan 2 o 3 grupos musculares a la vez (12/12)
 */
const IMAGENES_3D: Record<ClaveImagenMusculo, ImageSourcePropType> = {
  // ===== AISLADOS (19/19 en 3D) =====
  pecho_medio: require('../../assets/musculos/aislados/pecho_medio.jpg'),
  pecho_superior: require('../../assets/musculos/aislados/pecho_superior.jpg'),
  pecho_inferior: require('../../assets/musculos/aislados/pecho_inferior.jpg'),
  dorsales: require('../../assets/musculos/aislados/dorsales.jpg'),
  espalda_media: require('../../assets/musculos/aislados/espalda_media.jpg'),
  trapecio: require('../../assets/musculos/aislados/trapecio.jpg'),
  lumbares: require('../../assets/musculos/aislados/lumbares.jpg'),
  deltoides_anterior: require('../../assets/musculos/aislados/deltoides_anterior.jpg'),
  deltoides_lateral: require('../../assets/musculos/aislados/deltoides_lateral.jpg'),
  deltoides_posterior: require('../../assets/musculos/aislados/deltoides_posterior.jpg'),
  biceps: require('../../assets/musculos/aislados/biceps.jpg'),
  triceps: require('../../assets/musculos/aislados/triceps.jpg'),
  antebrazos: require('../../assets/musculos/aislados/antebrazos.jpg'),
  cuadriceps: require('../../assets/musculos/aislados/cuadriceps.jpg'),
  isquios: require('../../assets/musculos/aislados/isquios.jpg'),
  gluteos: require('../../assets/musculos/aislados/gluteos.jpg'),
  aductores: require('../../assets/musculos/aislados/aductores.jpg'),
  pantorrillas: require('../../assets/musculos/aislados/pantorrillas.jpg'),
  abdominales: require('../../assets/musculos/aislados/abdominales.jpg'),

  // ===== COMBINADOS (12/12 en 3D) =====
  cuadriceps_gluteos: require('../../assets/musculos/combinados/cuadriceps_gluteos.jpg'),
  cuadriceps_gluteos_aductores: require('../../assets/musculos/combinados/cuadriceps_gluteos_aductores.jpg'),
  cuadriceps_gluteos_pantorrillas: require('../../assets/musculos/combinados/cuadriceps_gluteos_pantorrillas.jpg'),
  gluteos_isquios_lumbares: require('../../assets/musculos/combinados/gluteos_isquios_lumbares.jpg'),
  deltoides_anterior_lateral: require('../../assets/musculos/combinados/deltoides_anterior_lateral.jpg'),
  deltoides_posterior_espalda_media: require('../../assets/musculos/combinados/deltoides_posterior_espalda_media.jpg'),
  dorsales_espalda_media: require('../../assets/musculos/combinados/dorsales_espalda_media.jpg'),
  pecho_deltoides_anterior: require('../../assets/musculos/combinados/pecho_deltoides_anterior.jpg'),
  pecho_triceps: require('../../assets/musculos/combinados/pecho_triceps.jpg'),
  biceps_antebrazos: require('../../assets/musculos/combinados/biceps_antebrazos.jpg'),
  abdominales_oblicuos: require('../../assets/musculos/combinados/abdominales_oblicuos.jpg'),
  cuerpo_completo: require('../../assets/musculos/combinados/cuerpo_completo.jpg'),
};

const METADATA: Record<ClaveImagenMusculo, { titulo: string; vista: string }> = {
  pecho_medio: { titulo: 'Pectoral mayor', vista: 'Vista frontal' },
  pecho_superior: { titulo: 'Pecho superior (haz clavicular)', vista: 'Vista frontal' },
  pecho_inferior: { titulo: 'Pecho inferior', vista: 'Vista frontal' },
  dorsales: { titulo: 'Dorsal ancho', vista: 'Vista posterior' },
  espalda_media: { titulo: 'Espalda media (romboides / trapecio medio)', vista: 'Vista posterior' },
  trapecio: { titulo: 'Trapecio superior', vista: 'Vista posterior' },
  lumbares: { titulo: 'Zona lumbar', vista: 'Vista posterior' },
  deltoides_anterior: { titulo: 'Deltoides anterior', vista: 'Vista frontal' },
  deltoides_lateral: { titulo: 'Deltoides lateral', vista: 'Vista frontal' },
  deltoides_posterior: { titulo: 'Deltoides posterior', vista: 'Vista posterior' },
  biceps: { titulo: 'Bíceps braquial', vista: 'Vista frontal' },
  triceps: { titulo: 'Tríceps braquial', vista: 'Vista posterior' },
  antebrazos: { titulo: 'Antebrazos', vista: 'Vista frontal' },
  cuadriceps: { titulo: 'Cuádriceps', vista: 'Vista frontal' },
  isquios: { titulo: 'Isquiotibiales (isquios)', vista: 'Vista posterior' },
  gluteos: { titulo: 'Glúteos', vista: 'Vista posterior' },
  aductores: { titulo: 'Aductores', vista: 'Vista frontal' },
  pantorrillas: { titulo: 'Pantorrillas (gemelo y sóleo)', vista: 'Vista posterior' },
  abdominales: { titulo: 'Recto abdominal', vista: 'Vista frontal' },
  pecho_deltoides_anterior: { titulo: 'Pecho · Deltoides anterior', vista: 'Vista frontal' },
  pecho_triceps: { titulo: 'Pecho · Tríceps', vista: 'Frente y espalda' },
  dorsales_espalda_media: { titulo: 'Dorsales · Espalda media', vista: 'Vista posterior' },
  deltoides_anterior_lateral: { titulo: 'Deltoides anterior · Lateral', vista: 'Vista frontal' },
  deltoides_posterior_espalda_media: { titulo: 'Deltoides posterior · Espalda media', vista: 'Vista posterior' },
  biceps_antebrazos: { titulo: 'Bíceps · Antebrazos', vista: 'Vista frontal' },
  cuadriceps_gluteos: { titulo: 'Cuádriceps · Glúteos', vista: 'Frente y espalda' },
  cuadriceps_gluteos_aductores: { titulo: 'Cuádriceps · Glúteos · Aductores', vista: 'Frente y espalda' },
  cuadriceps_gluteos_pantorrillas: { titulo: 'Cuádriceps · Glúteos · Pantorrillas', vista: 'Frente y espalda' },
  gluteos_isquios_lumbares: { titulo: 'Glúteos · Isquios · Lumbares', vista: 'Vista posterior' },
  abdominales_oblicuos: { titulo: 'Abdominales · Oblicuos', vista: 'Vista frontal' },
  cuerpo_completo: { titulo: 'Cuerpo completo', vista: 'Frente y espalda' },
};

export function resolverClaveImagen(
  imagen?: string,
  grupo?: string,
  subgrupo?: string
): ClaveImagenMusculo {
  if (imagen && imagen in METADATA) return imagen as ClaveImagenMusculo;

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
  if (s.includes('oblicuo') || s.includes('estabil')) return 'abdominales_oblicuos';
  if (s.includes('abdom')) return 'abdominales';
  if (s.includes('completo')) return 'cuerpo_completo';

  if (g.includes('pecho')) return 'pecho_medio';
  if (g.includes('espalda')) return 'dorsales_espalda_media';
  if (g.includes('hombro')) return 'deltoides_anterior_lateral';
  if (g.includes('brazo')) return 'biceps';
  if (g.includes('pierna')) return 'cuadriceps_gluteos';
  if (g.includes('pliometr') || s.includes('salto')) return 'cuadriceps_gluteos_pantorrillas';
  if (g.includes('core')) return 'abdominales_oblicuos';
  return 'cuerpo_completo';
}

export function ImagenMusculo({
  imagen,
  musculos,
  grupo,
  subgrupo,
}: {
  imagen?: string;
  musculos?: string;
  grupo: string;
  subgrupo?: string;
}) {
  const { c } = useTema();
  const clave = resolverClaveImagen(imagen, grupo, subgrupo);
  const src = IMAGENES_3D[clave];
  const meta = METADATA[clave];
  const tituloMostrar = musculos?.trim() || meta.titulo;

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
      <Image
        source={src}
        resizeMode="contain"
        style={{ width: '100%', height: 245, backgroundColor: '#FFFFFF' }}
      />

      <View
        style={{
          width: '100%',
          backgroundColor: '#0E2439',
          paddingHorizontal: 14,
          paddingVertical: 10,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <View style={{ flex: 1, paddingRight: 8 }}>
          <Texto color="#FFFFFF" negrita v="sec">
            {tituloMostrar}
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
