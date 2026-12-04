import { Image, View, type ImageSourcePropType } from 'react-native';
import type { ClaveImagenMusculo } from '@/db/catalogo';
import { useTema } from '@/theme/TemaContext';
import { Texto } from './ui';

/**
 * Mapa de imágenes 3D reutilizables en `assets/musculos/` organizadas por músculo individual
 * o combinación exacta de músculos trabajados (ej: `biceps.jpg`, `biceps_antebrazos.jpg`,
 * `gluteos_isquios_lumbares.jpg`).
 *
 * Las entradas comentadas o pendientes se activan automáticamente apenas se generen las fotos 3D
 * cuando se libere la cuota de generación de imágenes.
 */
const IMAGENES_3D: Partial<Record<ClaveImagenMusculo, ImageSourcePropType>> = {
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
  pecho_triceps: { titulo: 'Tríceps · Pecho', vista: 'Vista compuesta' },
  dorsales_espalda_media: { titulo: 'Dorsales · Espalda media', vista: 'Vista posterior' },
  deltoides_anterior_lateral: { titulo: 'Deltoides anterior · Lateral', vista: 'Vista frontal' },
  deltoides_posterior_espalda_media: { titulo: 'Deltoides posterior · Espalda media', vista: 'Vista posterior' },
  biceps_antebrazos: { titulo: 'Bíceps · Antebrazos', vista: 'Vista frontal' },
  cuadriceps_gluteos: { titulo: 'Cuádriceps · Glúteos', vista: 'Vista piernas' },
  cuadriceps_gluteos_aductores: { titulo: 'Cuádriceps · Glúteos · Aductores', vista: 'Vista piernas' },
  gluteos_isquios_lumbares: { titulo: 'Glúteos · Isquios · Lumbares', vista: 'Vista posterior' },
  abdominales_oblicuos: { titulo: 'Abdominales · Oblicuos', vista: 'Vista frontal' },
  cuerpo_completo: { titulo: 'Cuerpo completo', vista: 'Vista frontal' },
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
      {src ? (
        <Image
          source={src}
          resizeMode="contain"
          style={{ width: '100%', height: 240, backgroundColor: '#FFFFFF' }}
        />
      ) : (
        <View
          style={{
            width: '100%',
            height: 140,
            backgroundColor: '#F3F6FA',
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 20,
            gap: 6,
          }}
        >
          <Texto color="#0E2439" negrita style={{ textAlign: 'center' }}>
            Ilustración 3D ({clave}.jpg)
          </Texto>
          <Texto color="#5F6670" v="pequeno" style={{ textAlign: 'center' }}>
            {tituloMostrar}
          </Texto>
        </View>
      )}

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
