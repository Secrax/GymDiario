import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSQLiteContext } from 'expo-sqlite';
import Ionicons from '@expo/vector-icons/Ionicons';
import { GRUPOS, type GrupoMuscular, type TipoEjercicio } from '@/db/catalogo';
import { crearEjercicio, listarEjercicios, type Ejercicio } from '@/db/repo';
import { coincideBusqueda } from '@/utils/texto';
import { useTema } from '@/theme/TemaContext';
import { Boton, Chip, Entrada, Etiqueta, Fila, Texto } from './ui';

export function SelectorEjercicio({
  visible,
  onCerrar,
  onElegir,
  excluidos = [],
}: {
  visible: boolean;
  onCerrar: () => void;
  onElegir: (ej: Ejercicio) => void;
  excluidos?: number[];
}) {
  const db = useSQLiteContext();
  const { c } = useTema();
  const insets = useSafeAreaInsets();
  const topInset =
    Math.max(insets.top, Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 12) + 12;
  const bottomInset = Math.max(insets.bottom, 16);

  const [lista, setLista] = useState<Ejercicio[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [grupo, setGrupo] = useState<GrupoMuscular | 'Todos'>('Todos');
  const [creando, setCreando] = useState(false);
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevoGrupo, setNuevoGrupo] = useState<GrupoMuscular>('Pecho');
  const [nuevoTipo, setNuevoTipo] = useState<TipoEjercicio>('compuesto');
  const [nuevoCorporal, setNuevoCorporal] = useState(false);

  useEffect(() => {
    if (visible) {
      listarEjercicios(db).then(setLista);
      setBusqueda('');
      setCreando(false);
    }
  }, [visible, db]);

  const filtrados = useMemo(() => {
    return lista.filter((e) => {
      if (grupo !== 'Todos' && e.grupo !== grupo) return false;
      return coincideBusqueda(busqueda, e.nombre, e.grupo, e.peso_corporal ? 'peso corporal' : '');
    });
  }, [lista, busqueda, grupo]);

  const onCrear = async () => {
    const nombre = nuevoNombre.trim();
    if (!nombre) {
      Alert.alert('Falta el nombre', 'Escribe un nombre para el ejercicio.');
      return;
    }
    const id = await crearEjercicio(db, nombre, nuevoGrupo, nuevoTipo, nuevoCorporal);
    const nuevo: Ejercicio = {
      id,
      nombre,
      grupo: nuevoGrupo,
      tipo: nuevoTipo,
      peso_corporal: nuevoCorporal ? 1 : 0,
      instrucciones: '',
      personalizado: 1,
      archivado: 0,
    };
    setNuevoNombre('');
    setNuevoCorporal(false);
    setCreando(false);
    onElegir(nuevo);
  };

  return (
    <Modal visible={visible} animationType="slide" statusBarTranslucent={false} onRequestClose={onCerrar}>
      <View style={{ flex: 1, backgroundColor: c.fondo, paddingTop: topInset }}>
        <Fila style={{ paddingHorizontal: 16, justifyContent: 'space-between', marginBottom: 10 }}>
          <Texto v="subtitulo">{creando ? 'Nuevo ejercicio' : 'Elegir ejercicio'}</Texto>
          <Pressable onPress={onCerrar} hitSlop={10}>
            <Ionicons name="close" size={26} color={c.texto} />
          </Pressable>
        </Fila>

        {creando ? (
          <ScrollView
            contentContainerStyle={{ padding: 16, paddingBottom: bottomInset + 20, gap: 14 }}
            keyboardShouldPersistTaps="handled"
          >
            <Entrada
              etiqueta="Nombre del ejercicio"
              value={nuevoNombre}
              onChangeText={setNuevoNombre}
              placeholder="Ej: Press militar con mancuernas"
              autoFocus
            />

            <View style={{ gap: 6 }}>
              <Texto v="sec">Grupo muscular</Texto>
              <Fila style={{ flexWrap: 'wrap' }}>
                {GRUPOS.map((g) => (
                  <Chip key={g} texto={g} activo={nuevoGrupo === g} onPress={() => setNuevoGrupo(g)} />
                ))}
              </Fila>
            </View>

            <View style={{ gap: 6 }}>
              <Texto v="sec">Tipo (para futuras recomendaciones de sobrecarga)</Texto>
              <Fila>
                <Chip
                  texto="Compuesto"
                  activo={nuevoTipo === 'compuesto'}
                  onPress={() => setNuevoTipo('compuesto')}
                />
                <Chip
                  texto="Aislamiento"
                  activo={nuevoTipo === 'aislamiento'}
                  onPress={() => setNuevoTipo('aislamiento')}
                />
              </Fila>
            </View>

            <Fila style={{ justifyContent: 'space-between' }}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Texto negrita>Ejercicio de peso corporal</Texto>
                <Texto v="pequeno">El peso extra (kg) será opcional (ej: flexiones, dominadas).</Texto>
              </View>
              <Switch
                value={nuevoCorporal}
                onValueChange={setNuevoCorporal}
                trackColor={{ false: c.superficie2, true: c.acentoSuave }}
                thumbColor={nuevoCorporal ? c.acento : c.textoSec}
              />
            </Fila>

            <Fila style={{ marginTop: 8 }}>
              <Boton titulo="Volver" tipo="secundario" onPress={() => setCreando(false)} style={{ flex: 1 }} />
              <Boton titulo="Crear y agregar" onPress={onCrear} style={{ flex: 1 }} />
            </Fila>
          </ScrollView>
        ) : (
          <>
            <View style={{ paddingHorizontal: 16, gap: 10, marginBottom: 8 }}>
              <Entrada
                value={busqueda}
                onChangeText={setBusqueda}
                placeholder="Buscar sin tildes ni orden (ej: press pallof)..."
              />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                <Chip texto="Todos" activo={grupo === 'Todos'} onPress={() => setGrupo('Todos')} />
                {GRUPOS.map((g) => (
                  <Chip key={g} texto={g} activo={grupo === g} onPress={() => setGrupo(g)} />
                ))}
              </ScrollView>
              <Boton
                titulo="Crear ejercicio nuevo"
                icono="add-circle-outline"
                tipo="secundario"
                compacto
                onPress={() => {
                  setNuevoNombre(busqueda.trim());
                  setCreando(true);
                }}
              />
            </View>

            <FlatList
              data={filtrados}
              keyExtractor={(item) => String(item.id)}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: bottomInset + 24, gap: 8 }}
              renderItem={({ item }) => {
                const yaEsta = excluidos.includes(item.id);
                return (
                  <Pressable
                    onPress={() => onElegir(item)}
                    style={({ pressed }) => ({
                      backgroundColor: c.superficie,
                      borderRadius: 12,
                      padding: 12,
                      borderWidth: StyleSheet.hairlineWidth,
                      borderColor: c.borde,
                      opacity: pressed ? 0.7 : 1,
                    })}
                  >
                    <Fila style={{ justifyContent: 'space-between' }}>
                      <View style={{ flex: 1, gap: 4 }}>
                        <Texto negrita>{item.nombre}</Texto>
                        <Fila gap={6} style={{ flexWrap: 'wrap' }}>
                          <Etiqueta texto={item.grupo} />
                          <Texto v="pequeno">{item.tipo === 'compuesto' ? 'Compuesto' : 'Aislamiento'}</Texto>
                          {item.peso_corporal === 1 && <Etiqueta texto="Corporal" color={c.exito} />}
                        </Fila>
                      </View>
                      {yaEsta ? (
                        <Texto v="pequeno" color={c.acento}>
                          Agregado
                        </Texto>
                      ) : (
                        <Ionicons name="add" size={22} color={c.acento} />
                      )}
                    </Fila>
                  </Pressable>
                );
              }}
            />
          </>
        )}
      </View>
    </Modal>
  );
}
