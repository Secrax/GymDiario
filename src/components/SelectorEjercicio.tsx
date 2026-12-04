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
import {
  GRUPOS,
  SUBGRUPOS,
  type GrupoMuscular,
  type TipoEjercicio,
  type UnidadEjercicio,
} from '@/db/catalogo';
import { crearEjercicio, leerPerfilEntrenamiento, listarEjercicios, type Ejercicio } from '@/db/repo';
import type { ObjetivoUsuario } from '@/utils/analisisRutina';
import { coincideBusqueda } from '@/utils/texto';
import { useTema } from '@/theme/TemaContext';
import { Boton, Chip, Entrada, Etiqueta, Fila, Texto } from './ui';
import { FichaEjercicio } from './FichaEjercicio';

const UNIDADES: { valor: UnidadEjercicio; etiqueta: string }[] = [
  { valor: 'reps', etiqueta: 'Repeticiones' },
  { valor: 'tiempo', etiqueta: 'Tiempo (seg)' },
  { valor: 'metros', etiqueta: 'Metros (m)' },
];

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
  const { c, oscuro } = useTema();
  const insets = useSafeAreaInsets();
  const topInset =
    Math.max(insets.top, Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 12) + 12;
  const bottomInset = Math.max(insets.bottom, 16);
  const colorSub = oscuro ? '#90CAF9' : '#1565C0';

  const [lista, setLista] = useState<Ejercicio[]>([]);
  const [objetivo, setObjetivo] = useState<ObjetivoUsuario>('hipertrofia');
  const [busqueda, setBusqueda] = useState('');
  const [grupo, setGrupo] = useState<GrupoMuscular | 'Todos'>('Todos');
  const [subgrupo, setSubgrupo] = useState<string>('Todos');
  const [ficha, setFicha] = useState<Ejercicio | null>(null);

  const [creando, setCreando] = useState(false);
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevoGrupo, setNuevoGrupo] = useState<GrupoMuscular>('Pecho');
  const [nuevoSubgrupo, setNuevoSubgrupo] = useState<string>(SUBGRUPOS.Pecho[0]);
  const [nuevoEnfoque, setNuevoEnfoque] = useState('');
  const [nuevoTipo, setNuevoTipo] = useState<TipoEjercicio>('compuesto');
  const [nuevaUnidad, setNuevaUnidad] = useState<UnidadEjercicio>('reps');
  const [nuevoCorporal, setNuevoCorporal] = useState(false);
  const [nuevoInstrucciones, setNuevoInstrucciones] = useState('');
  const [nuevoCuidados, setNuevoCuidados] = useState('');
  const [nuevoVariantes, setNuevoVariantes] = useState('');

  useEffect(() => {
    if (visible) {
      Promise.all([listarEjercicios(db), leerPerfilEntrenamiento(db)]).then(([ejs, perf]) => {
        setLista(ejs);
        setObjetivo(perf.objetivo);
      });
      setBusqueda('');
      setCreando(false);
      setFicha(null);
    }
  }, [visible, db]);

  const seleccionarGrupo = (g: GrupoMuscular | 'Todos') => {
    setGrupo(g);
    setSubgrupo('Todos');
  };

  const cambiarNuevoGrupo = (g: GrupoMuscular) => {
    setNuevoGrupo(g);
    setNuevoSubgrupo(SUBGRUPOS[g][0] ?? '');
  };

  const filtrados = useMemo(() => {
    return lista.filter((e) => {
      if (grupo !== 'Todos' && e.grupo !== grupo) return false;
      if (subgrupo !== 'Todos' && e.subgrupo !== subgrupo) return false;
      return coincideBusqueda(
        busqueda,
        e.nombre,
        e.grupo,
        e.subgrupo,
        e.musculos,
        e.enfoque,
        e.peso_corporal ? 'peso corporal' : ''
      );
    });
  }, [lista, busqueda, grupo, subgrupo]);

  const onCrear = async () => {
    const nombre = nuevoNombre.trim();
    if (!nombre) {
      Alert.alert('Falta el nombre', 'Escribe un nombre para el ejercicio.');
      return;
    }
    const id = await crearEjercicio(db, {
      nombre,
      grupo: nuevoGrupo,
      subgrupo: nuevoSubgrupo,
      enfoque: nuevoEnfoque,
      tipo: nuevoTipo,
      unidad: nuevaUnidad,
      permiteMetros: nuevaUnidad === 'metros',
      musculos: nuevoSubgrupo,
      pesoCorporal: nuevoCorporal,
      instrucciones: nuevoInstrucciones,
      cuidados: nuevoCuidados,
      variantes: nuevoVariantes,
    });
    const nuevo: Ejercicio = {
      id,
      nombre,
      grupo: nuevoGrupo,
      subgrupo: nuevoSubgrupo,
      enfoque: nuevoEnfoque.trim(),
      tipo: nuevoTipo,
      unidad: nuevaUnidad,
      permite_metros: nuevaUnidad === 'metros' ? 1 : 0,
      imagen: '',
      musculos: nuevoSubgrupo,
      peso_corporal: nuevoCorporal ? 1 : 0,
      instrucciones: nuevoInstrucciones.trim(),
      cuidados: nuevoCuidados.trim(),
      variantes: nuevoVariantes.trim(),
      personalizado: 1,
      archivado: 0,
    };
    setNuevoNombre('');
    setNuevoEnfoque('');
    setNuevoInstrucciones('');
    setNuevoCuidados('');
    setNuevoVariantes('');
    setNuevaUnidad('reps');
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
            contentContainerStyle={{ padding: 16, paddingBottom: bottomInset + 24, gap: 14 }}
            keyboardShouldPersistTaps="handled"
          >
            <Entrada
              etiqueta="Nombre del ejercicio"
              value={nuevoNombre}
              onChangeText={setNuevoNombre}
              placeholder="Ej: Remo Gironda unilateral"
              autoFocus
            />

            <View style={{ gap: 6 }}>
              <Texto v="sec">Zona principal</Texto>
              <Fila style={{ flexWrap: 'wrap' }}>
                {GRUPOS.map((g) => (
                  <Chip key={g} texto={g} activo={nuevoGrupo === g} onPress={() => cambiarNuevoGrupo(g)} />
                ))}
              </Fila>
            </View>

            <View style={{ gap: 6 }}>
              <Texto v="sec">Músculo concreto</Texto>
              <Fila style={{ flexWrap: 'wrap' }}>
                {(SUBGRUPOS[nuevoGrupo] ?? []).map((sg) => (
                  <Chip
                    key={sg}
                    texto={sg}
                    activo={nuevoSubgrupo === sg}
                    onPress={() => setNuevoSubgrupo(sg)}
                  />
                ))}
              </Fila>
            </View>

            <View style={{ gap: 6 }}>
              <Texto v="sec">Medir por</Texto>
              <Fila style={{ flexWrap: 'wrap' }}>
                {UNIDADES.map((u) => (
                  <Chip
                    key={u.valor}
                    texto={u.etiqueta}
                    activo={nuevaUnidad === u.valor}
                    onPress={() => setNuevaUnidad(u.valor)}
                  />
                ))}
              </Fila>
            </View>

            <Entrada
              etiqueta="Enfoque del trabajo (opcional)"
              value={nuevoEnfoque}
              onChangeText={setNuevoEnfoque}
              placeholder="Ej: Estiramiento profundo de isquios"
            />

            <View style={{ gap: 6 }}>
              <Texto v="sec">Tipo</Texto>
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
                <Texto v="pequeno">El peso extra (kg) será opcional (ej: flexiones, dominadas, plancha).</Texto>
              </View>
              <Switch
                value={nuevoCorporal}
                onValueChange={setNuevoCorporal}
                trackColor={{ false: c.superficie2, true: c.acentoSuave }}
                thumbColor={nuevoCorporal ? c.acento : c.textoSec}
              />
            </Fila>

            <Entrada
              etiqueta="Cómo realizarlo (opcional)"
              value={nuevoInstrucciones}
              onChangeText={setNuevoInstrucciones}
              placeholder="Pasos clave para ejecutarlo bien..."
              multiline
              numberOfLines={3}
              style={{ minHeight: 72, textAlignVertical: 'top' }}
            />

            <Entrada
              etiqueta="Cuidados y errores comunes (opcional)"
              value={nuevoCuidados}
              onChangeText={setNuevoCuidados}
              placeholder="Postura, lesiones a evitar..."
              multiline
              numberOfLines={2}
              style={{ minHeight: 60, textAlignVertical: 'top' }}
            />

            <Entrada
              etiqueta="Variantes y agarres (opcional)"
              value={nuevoVariantes}
              onChangeText={setNuevoVariantes}
              placeholder="Prono, supino, inclinación..."
              multiline
              numberOfLines={2}
              style={{ minHeight: 60, textAlignVertical: 'top' }}
            />

            <Fila style={{ marginTop: 8 }}>
              <Boton titulo="Volver" tipo="secundario" onPress={() => setCreando(false)} style={{ flex: 1 }} />
              <Boton titulo="Crear y agregar" onPress={onCrear} style={{ flex: 1 }} />
            </Fila>
          </ScrollView>
        ) : (
          <>
            <View style={{ paddingHorizontal: 16, gap: 8, marginBottom: 8 }}>
              <Entrada
                value={busqueda}
                onChangeText={setBusqueda}
                placeholder="Buscar ejercicio o músculo (ej: gironda, isquios)..."
              />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                <Chip texto="Todos" activo={grupo === 'Todos'} onPress={() => seleccionarGrupo('Todos')} />
                {GRUPOS.map((g) => (
                  <Chip key={g} texto={g} activo={grupo === g} onPress={() => seleccionarGrupo(g)} />
                ))}
              </ScrollView>
              {grupo !== 'Todos' && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                  <Chip
                    texto={`Todo ${grupo}`}
                    activo={subgrupo === 'Todos'}
                    onPress={() => setSubgrupo('Todos')}
                  />
                  {(SUBGRUPOS[grupo] ?? []).map((sg) => (
                    <Chip key={sg} texto={sg} activo={subgrupo === sg} onPress={() => setSubgrupo(sg)} />
                  ))}
                </ScrollView>
              )}
              <Fila style={{ justifyContent: 'space-between' }}>
                <Texto v="pequeno">Toca para agregar · Toca (i) para ver técnica</Texto>
                <Boton
                  titulo="Nuevo"
                  icono="add"
                  tipo="secundario"
                  compacto
                  onPress={() => {
                    setNuevoNombre(busqueda.trim());
                    if (grupo !== 'Todos') {
                      setNuevoGrupo(grupo);
                      setNuevoSubgrupo(subgrupo !== 'Todos' ? subgrupo : SUBGRUPOS[grupo][0] ?? '');
                    }
                    setCreando(true);
                  }}
                />
              </Fila>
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
                          {item.subgrupo ? <Etiqueta texto={item.subgrupo} color={colorSub} /> : null}
                          <Texto v="pequeno">{item.tipo === 'compuesto' ? 'Compuesto' : 'Aislamiento'}</Texto>
                          {item.peso_corporal === 1 && <Etiqueta texto="Corporal" color={c.exito} />}
                          {item.unidad === 'tiempo' && <Etiqueta texto="Tiempo" color={c.acento} />}
                          {item.unidad === 'metros' && <Etiqueta texto="Metros" color={c.acento} />}
                        </Fila>
                      </View>
                      <Fila gap={4}>
                        <Pressable
                          onPress={(e) => {
                            e.stopPropagation();
                            setFicha(item);
                          }}
                          hitSlop={10}
                          accessibilityLabel={`Ver guía de ${item.nombre}`}
                          style={{ padding: 6 }}
                        >
                          <Ionicons name="information-circle-outline" size={23} color={c.acento} />
                        </Pressable>
                        {yaEsta ? (
                          <Texto v="pequeno" color={c.acento}>
                            Listo
                          </Texto>
                        ) : (
                          <Ionicons name="add" size={22} color={c.acento} />
                        )}
                      </Fila>
                    </Fila>
                  </Pressable>
                );
              }}
            />
          </>
        )}

        <FichaEjercicio
          ejercicio={ficha}
          objetivo={objetivo}
          onCerrar={() => setFicha(null)}
          onAgregar={
            ficha
              ? () => {
                  const elegido = ficha;
                  setFicha(null);
                  onElegir(elegido);
                }
              : undefined
          }
        />
      </View>
    </Modal>
  );
}
