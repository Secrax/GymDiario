import { Modal, Platform, Pressable, ScrollView, StatusBar, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import type { GrupoMuscular, TipoEjercicio, UnidadEjercicio } from '@/db/catalogo';
import type { ObjetivoUsuario } from '@/utils/analisisRutina';
import { descansoRecomendado } from '@/utils/descanso';
import { useTema } from '@/theme/TemaContext';
import { Boton, Etiqueta, Fila, Tarjeta, Texto } from './ui';
import { TextoEnriquecido } from './TextoEnriquecido';
import { ImagenMusculo } from './ImagenMusculo';

export interface DatosFichaEjercicio {
  nombre: string;
  grupo: GrupoMuscular | string;
  subgrupo?: string;
  enfoque?: string;
  tipo: TipoEjercicio | string;
  unidad?: UnidadEjercicio | string;
  imagen?: string;
  musculos?: string;
  peso_corporal?: number | boolean;
  instrucciones?: string;
  cuidados?: string;
  variantes?: string;
}

export function FichaEjercicio({
  ejercicio,
  objetivo = 'hipertrofia',
  onCerrar,
  onAgregar,
  textoBotonAgregar = 'Agregar ejercicio',
}: {
  ejercicio: DatosFichaEjercicio | null;
  objetivo?: ObjetivoUsuario;
  onCerrar: () => void;
  onAgregar?: () => void;
  textoBotonAgregar?: string;
}) {
  const { c, oscuro } = useTema();
  const insets = useSafeAreaInsets();
  const topInset =
    Math.max(insets.top, Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 12) + 12;
  const bottomInset = Math.max(insets.bottom, 16);

  if (!ejercicio) return null;

  const tieneGuia = Boolean(
    ejercicio.instrucciones?.trim() || ejercicio.cuidados?.trim() || ejercicio.variantes?.trim()
  );
  const colorSubgrupo = oscuro ? '#90CAF9' : '#1565C0';
  const colorCuidado = oscuro ? '#FFB74D' : '#E65100';
  const colorVariante = oscuro ? '#81C784' : '#2E7D32';
  const desc = descansoRecomendado(objetivo, ejercicio.tipo);
  const etiquetaUnidad =
    ejercicio.unidad === 'tiempo' ? 'Por tiempo (seg)' : ejercicio.unidad === 'metros' ? 'Por metros (m)' : null;

  return (
    <Modal visible={!!ejercicio} animationType="slide" statusBarTranslucent={false} onRequestClose={onCerrar}>
      <View style={{ flex: 1, backgroundColor: c.fondo, paddingTop: topInset }}>
        <Fila
          style={{
            paddingHorizontal: 16,
            paddingBottom: 12,
            justifyContent: 'space-between',
            borderBottomWidth: 1,
            borderBottomColor: c.borde,
          }}
        >
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Texto v="pequeno" color={c.acento} negrita>
              GUÍA DEL EJERCICIO
            </Texto>
            <Texto v="subtitulo" numberOfLines={2}>
              {ejercicio.nombre}
            </Texto>
          </View>
          <Pressable onPress={onCerrar} hitSlop={10} accessibilityLabel="Cerrar guía">
            <Ionicons name="close" size={26} color={c.texto} />
          </Pressable>
        </Fila>

        <ScrollView
          contentContainerStyle={{ padding: 16, paddingBottom: bottomInset + 24, gap: 12 }}
        >
          <ImagenMusculo
            imagen={ejercicio.imagen}
            musculos={ejercicio.musculos}
            grupo={ejercicio.grupo}
            subgrupo={ejercicio.subgrupo}
          />

          <Fila gap={6} style={{ flexWrap: 'wrap' }}>
            <Etiqueta texto={ejercicio.grupo} />
            {ejercicio.subgrupo ? <Etiqueta texto={ejercicio.subgrupo} color={colorSubgrupo} /> : null}
            <Etiqueta
              texto={ejercicio.tipo === 'compuesto' ? 'Compuesto' : 'Aislamiento'}
              color={c.textoSec}
            />
            {Boolean(ejercicio.peso_corporal) && <Etiqueta texto="Peso corporal" color={c.exito} />}
            {etiquetaUnidad && <Etiqueta texto={etiquetaUnidad} color={c.acento} />}
          </Fila>

          {ejercicio.enfoque ? (
            <View
              style={{
                backgroundColor: c.acentoSuave,
                borderRadius: 12,
                padding: 12,
                borderLeftWidth: 4,
                borderLeftColor: c.acento,
                gap: 2,
              }}
            >
              <Texto v="pequeno" negrita color={c.acento}>
                ENFOQUE PRINCIPAL
              </Texto>
              <Texto negrita>{ejercicio.enfoque}</Texto>
            </View>
          ) : null}

          <Tarjeta style={{ gap: 4 }}>
            <Fila gap={8}>
              <Ionicons name="timer-outline" size={19} color={c.acento} />
              <Texto negrita>
                Descanso sugerido ({desc.etiquetaObjetivo}): {desc.rangoTexto}
              </Texto>
            </Fila>
            <Texto v="pequeno">{desc.nota}</Texto>
          </Tarjeta>

          {ejercicio.instrucciones ? (
            <Tarjeta style={{ gap: 10 }}>
              <Fila gap={8}>
                <Ionicons name="fitness-outline" size={20} color={c.acento} />
                <Texto v="subtitulo">Cómo realizarlo</Texto>
              </Fila>
              <TextoEnriquecido texto={ejercicio.instrucciones} colorVinieta={c.acento} />
            </Tarjeta>
          ) : null}

          {ejercicio.cuidados ? (
            <Tarjeta style={{ gap: 10 }}>
              <Fila gap={8}>
                <Ionicons name="shield-checkmark-outline" size={20} color={colorCuidado} />
                <Texto v="subtitulo">Cuidados y errores comunes</Texto>
              </Fila>
              <TextoEnriquecido texto={ejercicio.cuidados} colorVinieta={colorCuidado} />
            </Tarjeta>
          ) : null}

          {ejercicio.variantes ? (
            <Tarjeta style={{ gap: 10 }}>
              <Fila gap={8}>
                <Ionicons name="options-outline" size={20} color={colorVariante} />
                <Texto v="subtitulo">Variantes, agarres y enfoque</Texto>
              </Fila>
              <TextoEnriquecido texto={ejercicio.variantes} colorVinieta={colorVariante} />
            </Tarjeta>
          ) : null}

          {!tieneGuia && (
            <Tarjeta style={{ gap: 6 }}>
              <Texto negrita>Sin guía escrita todavía</Texto>
              <Texto v="sec">
                Este es un ejercicio personalizado. Puedes agregarle su técnica, cuidados y variantes
                editándolo desde Ajustes → Catálogo de ejercicios.
              </Texto>
            </Tarjeta>
          )}
        </ScrollView>

        <View
          style={{
            paddingHorizontal: 16,
            paddingTop: 10,
            paddingBottom: bottomInset,
            borderTopWidth: 1,
            borderTopColor: c.borde,
            backgroundColor: c.superficie,
          }}
        >
          {onAgregar ? (
            <Fila>
              <Boton titulo="Cerrar" tipo="secundario" onPress={onCerrar} style={{ flex: 1 }} />
              <Boton titulo={textoBotonAgregar} icono="add" onPress={onAgregar} style={{ flex: 1.5 }} />
            </Fila>
          ) : (
            <Boton titulo="Entendido" onPress={onCerrar} />
          )}
        </View>
      </View>
    </Modal>
  );
}
