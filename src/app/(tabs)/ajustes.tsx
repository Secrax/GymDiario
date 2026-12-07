import { useCallback, useState } from 'react';
import { Alert, Linking, Pressable, Switch, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  ESCALAS_LETRA,
  PALETA_ACENTOS,
  useTema,
  type ModoTema,
} from '@/theme/TemaContext';
import {
  PREFS_ENTRENO_DEFECTO,
  guardarPerfilEntrenamiento,
  guardarPreferenciasEntreno,
  guardarVisibilidadProgreso,
  leerPerfilEntrenamiento,
  leerPreferenciasEntreno,
  leerVisibilidadProgreso,
  type PreferenciasEntreno,
  type SeccionProgreso,
  type VisibilidadProgreso,
} from '@/db/repo';
import {
  PERFIL_DEFECTO,
  type NivelUsuario,
  type ObjetivoUsuario,
  type PerfilEntrenamiento,
} from '@/utils/analisisRutina';
import { Boton, Chip, Fila, Pantalla, Tarjeta, Texto } from '@/components/ui';
import { SelectorColor } from '@/components/SelectorColor';
import { exportarRespaldo, importarRespaldo } from '@/services/respaldo';
import {
  buscarActualizacion,
  descargarEInstalarApk,
  versionActual,
} from '@/services/actualizacion';

const MODOS: { valor: ModoTema; etiqueta: string }[] = [
  { valor: 'sistema', etiqueta: 'Sistema' },
  { valor: 'claro', etiqueta: 'Claro' },
  { valor: 'oscuro', etiqueta: 'Oscuro' },
];

const SECCIONES_PROGRESO: { clave: SeccionProgreso; etiqueta: string }[] = [
  { clave: 'resumen', etiqueta: 'Resumen y rachas' },
  { clave: 'calendario', etiqueta: 'Calendario de asistencia' },
  { clave: 'corporal', etiqueta: 'Peso corporal y medidas' },
  { clave: 'records', etiqueta: 'Récords personales (PR)' },
];

const NIVELES: { valor: NivelUsuario; etiqueta: string }[] = [
  { valor: 'principiante', etiqueta: 'Principiante' },
  { valor: 'intermedio', etiqueta: 'Intermedio' },
  { valor: 'avanzado', etiqueta: 'Avanzado' },
];

const OBJETIVOS: { valor: ObjetivoUsuario; etiqueta: string }[] = [
  { valor: 'hipertrofia', etiqueta: 'Hipertrofia' },
  { valor: 'fuerza', etiqueta: 'Fuerza' },
  { valor: 'salud', etiqueta: 'Salud' },
];

export default function AjustesScreen() {
  const db = useSQLiteContext();
  const { c, modo, acento, escala, setModo, setAcento, setEscala } = useTema();
  const [modalColor, setModalColor] = useState(false);
  const [buscando, setBuscando] = useState(false);
  const [descargando, setDescargando] = useState(false);
  const [respaldando, setRespaldando] = useState(false);
  const [visProgreso, setVisProgreso] = useState<VisibilidadProgreso>({
    resumen: true,
    calendario: true,
    corporal: true,
    records: true,
  });
  const [perfil, setPerfil] = useState<PerfilEntrenamiento>(PERFIL_DEFECTO);
  const [prefsEntreno, setPrefsEntreno] = useState<PreferenciasEntreno>(PREFS_ENTRENO_DEFECTO);

  useFocusEffect(
    useCallback(() => {
      Promise.all([
        leerVisibilidadProgreso(db),
        leerPerfilEntrenamiento(db),
        leerPreferenciasEntreno(db),
      ]).then(([v, p, pe]) => {
        setVisProgreso(v);
        setPerfil(p);
        setPrefsEntreno(pe);
      });
    }, [db])
  );

  const toggleSeccion = async (clave: SeccionProgreso, valor: boolean) => {
    setVisProgreso((prev) => ({ ...prev, [clave]: valor }));
    await guardarVisibilidadProgreso(db, clave, valor);
  };

  const cambiarPerfil = async (parcial: Partial<PerfilEntrenamiento>) => {
    setPerfil((prev) => ({ ...prev, ...parcial }));
    await guardarPerfilEntrenamiento(db, parcial);
  };

  const cambiarPrefsEntreno = async (parcial: Partial<PreferenciasEntreno>) => {
    setPrefsEntreno((prev) => ({ ...prev, ...parcial }));
    await guardarPreferenciasEntreno(db, parcial);
  };

  const onExportar = async () => {
    setRespaldando(true);
    try {
      await exportarRespaldo(db);
    } catch (e) {
      Alert.alert('No se pudo exportar', e instanceof Error ? e.message : 'Error inesperado.');
    } finally {
      setRespaldando(false);
    }
  };

  const onImportar = () => {
    Alert.alert(
      'Importar respaldo',
      'Esto reemplazará todas tus rutinas, ejercicios y entrenamientos actuales con los del archivo. ¿Deseas continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Elegir archivo',
          style: 'destructive',
          onPress: async () => {
            setRespaldando(true);
            try {
              const ok = await importarRespaldo(db);
              if (ok) {
                Alert.alert('Respaldo restaurado', 'Tus datos se importaron correctamente.');
              }
            } catch (e) {
              Alert.alert('Error al importar', e instanceof Error ? e.message : 'Error inesperado.');
            } finally {
              setRespaldando(false);
            }
          },
        },
      ]
    );
  };

  const onBuscarActualizacion = async () => {
    setBuscando(true);
    try {
      const info = await buscarActualizacion();
      if (!info.hayNueva) {
        Alert.alert(
          'Estás al día',
          `Tienes la última versión disponible (v${info.versionActual}).`
        );
        return;
      }

      if (!info.urlApk) {
        Alert.alert(
          `Nueva versión v${info.versionRemota}`,
          'Hay una nueva versión disponible, pero aún no tiene archivo APK adjunto. ¿Abrir en GitHub?',
          [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Abrir', onPress: () => Linking.openURL(info.urlRelease) },
          ]
        );
        return;
      }

      const urlApk = info.urlApk;
      Alert.alert(
        `Nueva versión v${info.versionRemota}`,
        `${info.notas ? `${info.notas}\n\n` : ''}¿Quieres descargar e instalar la actualización ahora?`,
        [
          { text: 'Más tarde', style: 'cancel' },
          {
            text: 'Descargar e instalar',
            onPress: async () => {
              setDescargando(true);
              try {
                await descargarEInstalarApk(urlApk, info.versionRemota);
              } catch (e) {
                Alert.alert(
                  'Error al actualizar',
                  e instanceof Error ? e.message : 'No se pudo descargar o abrir el instalador.'
                );
              } finally {
                setDescargando(false);
              }
            },
          },
        ]
      );
    } catch (e) {
      Alert.alert(
        'Sin conexión o error',
        e instanceof Error ? e.message : 'No se pudo revisar si hay actualizaciones.'
      );
    } finally {
      setBuscando(false);
    }
  };

  const esPersonalizado = !PALETA_ACENTOS.includes(acento);

  return (
    <Pantalla>
      <Tarjeta style={{ gap: 14 }}>
        <Texto v="subtitulo">Apariencia</Texto>

        <View style={{ gap: 8 }}>
          <Texto v="sec">Tema</Texto>
          <Fila style={{ flexWrap: 'wrap' }}>
            {MODOS.map((m) => (
              <Chip key={m.valor} texto={m.etiqueta} activo={modo === m.valor} onPress={() => setModo(m.valor)} />
            ))}
          </Fila>
        </View>

        <View style={{ gap: 8 }}>
          <Texto v="sec">Color de acento</Texto>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {PALETA_ACENTOS.map((hex) => {
              const sel = acento === hex;
              return (
                <Pressable
                  key={hex}
                  onPress={() => setAcento(hex)}
                  accessibilityLabel={`Color ${hex}`}
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 19,
                    backgroundColor: hex,
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderWidth: sel ? 3 : 0,
                    borderColor: c.texto,
                  }}
                >
                  {sel && <Ionicons name="checkmark" size={18} color="#FFFFFF" />}
                </Pressable>
              );
            })}
            <Pressable
              onPress={() => setModalColor(true)}
              accessibilityLabel="Elegir color personalizado"
              style={{
                width: 38,
                height: 38,
                borderRadius: 19,
                backgroundColor: esPersonalizado ? acento : c.superficie2,
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: esPersonalizado ? 3 : 1,
                borderColor: esPersonalizado ? c.texto : c.borde,
              }}
            >
              <Ionicons name="color-palette" size={18} color={esPersonalizado ? c.sobreAcento : c.texto} />
            </Pressable>
          </View>
        </View>

        <View style={{ gap: 8 }}>
          <Texto v="sec">Tamaño de letra</Texto>
          <Fila style={{ flexWrap: 'wrap' }}>
            {ESCALAS_LETRA.map((e) => (
              <Chip
                key={e.valor}
                texto={e.etiqueta}
                activo={escala === e.valor}
                onPress={() => setEscala(e.valor)}
              />
            ))}
          </Fila>
        </View>
      </Tarjeta>

      <Tarjeta style={{ gap: 12 }}>
        <Texto v="subtitulo">Perfil y recomendaciones</Texto>
        <Texto v="pequeno">
          Calibra los avisos de frecuencia y series por semana en tu rutina según tu nivel y enfoque.
        </Texto>
        <View style={{ gap: 6 }}>
          <Texto v="sec">Nivel de experiencia</Texto>
          <Fila style={{ flexWrap: 'wrap' }}>
            {NIVELES.map((n) => (
              <Chip
                key={n.valor}
                texto={n.etiqueta}
                activo={perfil.nivel === n.valor}
                onPress={() => cambiarPerfil({ nivel: n.valor })}
              />
            ))}
          </Fila>
        </View>
        <View style={{ gap: 6 }}>
          <Texto v="sec">Objetivo principal</Texto>
          <Fila style={{ flexWrap: 'wrap' }}>
            {OBJETIVOS.map((o) => (
              <Chip
                key={o.valor}
                texto={o.etiqueta}
                activo={perfil.objetivo === o.valor}
                onPress={() => cambiarPerfil({ objetivo: o.valor })}
              />
            ))}
          </Fila>
        </View>
        <Fila style={{ justifyContent: 'space-between' }}>
          <Texto style={{ flex: 1 }}>Mostrar avisos en Rutina</Texto>
          <Switch
            value={perfil.mostrarRecomendaciones}
            onValueChange={(v) => cambiarPerfil({ mostrarRecomendaciones: v })}
            trackColor={{ false: c.superficie2, true: c.acentoSuave }}
            thumbColor={perfil.mostrarRecomendaciones ? c.acento : c.textoSec}
          />
        </Fila>
      </Tarjeta>

      <Tarjeta style={{ gap: 12 }}>
        <Texto v="subtitulo">Durante el entrenamiento</Texto>
        <Fila style={{ justifyContent: 'space-between' }}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Texto negrita>Autoiniciar descanso al marcar ✓</Texto>
            <Texto v="pequeno">
              Abre automáticamente el temporizador de descanso cada vez que completas una serie efectiva.
            </Texto>
          </View>
          <Switch
            value={prefsEntreno.autoDescanso}
            onValueChange={(v) => cambiarPrefsEntreno({ autoDescanso: v })}
            trackColor={{ false: c.superficie2, true: c.acentoSuave }}
            thumbColor={prefsEntreno.autoDescanso ? c.acento : c.textoSec}
          />
        </Fila>
        <Fila style={{ justifyContent: 'space-between' }}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Texto negrita>Mostrar RIR por serie (opcional)</Texto>
            <Texto v="pequeno">
              Anota cuántas repeticiones te quedaron en reserva (0 = al fallo, 1–2 = muy cerca, 3+ = cómodo).
            </Texto>
          </View>
          <Switch
            value={prefsEntreno.mostrarRir}
            onValueChange={(v) => cambiarPrefsEntreno({ mostrarRir: v })}
            trackColor={{ false: c.superficie2, true: c.acentoSuave }}
            thumbColor={prefsEntreno.mostrarRir ? c.acento : c.textoSec}
          />
        </Fila>
      </Tarjeta>

      <Tarjeta style={{ gap: 10 }}>
        <Texto v="subtitulo">Secciones de Progreso</Texto>
        <Texto v="pequeno">Elige qué apartados quieres ver abiertos en la pestaña Progreso.</Texto>
        {SECCIONES_PROGRESO.map((sec) => (
          <Fila key={sec.clave} style={{ justifyContent: 'space-between' }}>
            <Texto>{sec.etiqueta}</Texto>
            <Switch
              value={visProgreso[sec.clave]}
              onValueChange={(v) => toggleSeccion(sec.clave, v)}
              trackColor={{ false: c.superficie2, true: c.acentoSuave }}
              thumbColor={visProgreso[sec.clave] ? c.acento : c.textoSec}
            />
          </Fila>
        ))}
      </Tarjeta>

      <Tarjeta onPress={() => router.push('/ejercicios')} style={{ gap: 4 }}>
        <Fila style={{ justifyContent: 'space-between' }}>
          <Fila gap={10}>
            <Ionicons name="barbell-outline" size={22} color={c.acento} />
            <View>
              <Texto negrita>Catálogo de ejercicios</Texto>
              <Texto v="pequeno">Ver, crear o editar tus ejercicios</Texto>
            </View>
          </Fila>
          <Ionicons name="chevron-forward" size={20} color={c.textoSec} />
        </Fila>
      </Tarjeta>

      <Tarjeta style={{ gap: 10 }}>
        <Texto v="subtitulo">Respaldo local</Texto>
        <Texto v="sec">
          Todos tus datos se guardan solo en este teléfono. Exporta un archivo para respaldarlos o pasarlos a otro
          dispositivo.
        </Texto>
        <Fila>
          <Boton
            titulo="Exportar"
            icono="share-outline"
            tipo="secundario"
            onPress={onExportar}
            cargando={respaldando}
            style={{ flex: 1 }}
          />
          <Boton
            titulo="Importar"
            icono="download-outline"
            tipo="secundario"
            onPress={onImportar}
            deshabilitado={respaldando}
            style={{ flex: 1 }}
          />
        </Fila>
      </Tarjeta>

      <Tarjeta style={{ gap: 10 }}>
        <Fila style={{ justifyContent: 'space-between' }}>
          <Texto v="subtitulo">Actualizaciones</Texto>
          <Texto v="sec">v{versionActual()}</Texto>
        </Fila>
        <Texto v="sec">Busca nuevas versiones publicadas en GitHub Releases y descárgalas directo al teléfono.</Texto>
        <Boton
          titulo={descargando ? 'Descargando APK...' : 'Buscar actualización'}
          icono="cloud-download-outline"
          onPress={onBuscarActualizacion}
          cargando={buscando || descargando}
        />
      </Tarjeta>

      {modalColor && (
        <SelectorColor
          visible={modalColor}
          colorInicial={acento}
          onCerrar={() => setModalColor(false)}
          onElegir={setAcento}
        />
      )}
    </Pantalla>
  );
}
