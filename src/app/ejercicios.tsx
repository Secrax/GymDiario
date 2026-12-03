import { useCallback, useMemo, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { GRUPOS, type GrupoMuscular, type TipoEjercicio } from '@/db/catalogo';
import {
  crearEjercicio,
  editarEjercicio,
  eliminarEjercicio,
  listarEjercicios,
  type Ejercicio,
} from '@/db/repo';
import { coincideBusqueda } from '@/utils/texto';
import { useTema } from '@/theme/TemaContext';
import {
  Boton,
  BotonIcono,
  Chip,
  Entrada,
  Etiqueta,
  Fila,
  Pantalla,
  Tarjeta,
  Texto,
} from '@/components/ui';

export default function EjerciciosScreen() {
  const db = useSQLiteContext();
  const { c } = useTema();
  const [lista, setLista] = useState<Ejercicio[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [grupoFiltro, setGrupoFiltro] = useState<GrupoMuscular | 'Todos'>('Todos');

  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [nombre, setNombre] = useState('');
  const [grupo, setGrupo] = useState<GrupoMuscular>('Pecho');
  const [tipo, setTipo] = useState<TipoEjercicio>('compuesto');
  const [pesoCorporal, setPesoCorporal] = useState(false);

  const cargar = useCallback(async () => {
    setLista(await listarEjercicios(db));
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const filtrados = useMemo(() => {
    return lista.filter((e) => {
      if (grupoFiltro !== 'Todos' && e.grupo !== grupoFiltro) return false;
      return coincideBusqueda(busqueda, e.nombre, e.grupo, e.peso_corporal ? 'peso corporal' : '');
    });
  }, [lista, busqueda, grupoFiltro]);

  const abrirNuevo = () => {
    setEditId(null);
    setNombre('');
    setGrupo(grupoFiltro === 'Todos' ? 'Pecho' : grupoFiltro);
    setTipo('compuesto');
    setPesoCorporal(false);
    setModal(true);
  };

  const abrirEditar = (e: Ejercicio) => {
    setEditId(e.id);
    setNombre(e.nombre);
    setGrupo(e.grupo);
    setTipo(e.tipo);
    setPesoCorporal(e.peso_corporal === 1);
    setModal(true);
  };

  const guardar = async () => {
    if (!nombre.trim()) {
      Alert.alert('Falta el nombre', 'Escribe un nombre para el ejercicio.');
      return;
    }
    if (editId) {
      await editarEjercicio(db, editId, nombre, grupo, tipo, pesoCorporal);
    } else {
      await crearEjercicio(db, nombre, grupo, tipo, pesoCorporal);
    }
    setModal(false);
    cargar();
  };

  const borrar = (e: Ejercicio) => {
    Alert.alert(
      'Eliminar ejercicio',
      `¿Eliminar "${e.nombre}"? Si tiene entrenamientos registrados, se archivará para conservar tu progreso.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            await eliminarEjercicio(db, e.id);
            cargar();
          },
        },
      ]
    );
  };

  return (
    <Pantalla>
      <Entrada
        value={busqueda}
        onChangeText={setBusqueda}
        placeholder="Buscar sin tildes ni orden (ej: extensiones)..."
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        <Chip texto="Todos" activo={grupoFiltro === 'Todos'} onPress={() => setGrupoFiltro('Todos')} />
        {GRUPOS.map((g) => (
          <Chip key={g} texto={g} activo={grupoFiltro === g} onPress={() => setGrupoFiltro(g)} />
        ))}
      </ScrollView>

      <Boton titulo="Nuevo ejercicio" icono="add" onPress={abrirNuevo} />

      <Texto v="pequeno">{filtrados.length} ejercicios</Texto>

      {filtrados.map((e) => (
        <Tarjeta key={e.id} onPress={() => abrirEditar(e)}>
          <Fila style={{ justifyContent: 'space-between' }}>
            <View style={{ flex: 1, gap: 4 }}>
              <Texto negrita>{e.nombre}</Texto>
              <Fila gap={6} style={{ flexWrap: 'wrap' }}>
                <Etiqueta texto={e.grupo} />
                <Texto v="pequeno">{e.tipo === 'compuesto' ? 'Compuesto' : 'Aislamiento'}</Texto>
                {e.peso_corporal === 1 && <Etiqueta texto="Corporal" color={c.exito} />}
                {e.personalizado === 1 && <Texto v="pequeno">· Propio</Texto>}
              </Fila>
            </View>
            <BotonIcono
              icono="trash-outline"
              etiqueta="Eliminar"
              color={c.peligro}
              onPress={() => borrar(e)}
            />
          </Fila>
        </Tarjeta>
      ))}

      <Modal visible={modal} transparent animationType="fade" onRequestClose={() => setModal(false)}>
        <Pressable
          onPress={() => setModal(false)}
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', padding: 20 }}
        >
          <Pressable
            onPress={() => {}}
            style={{
              backgroundColor: c.superficie,
              borderRadius: 16,
              padding: 18,
              gap: 12,
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: c.borde,
            }}
          >
            <Texto v="subtitulo">{editId ? 'Editar ejercicio' : 'Nuevo ejercicio'}</Texto>
            <Entrada etiqueta="Nombre" value={nombre} onChangeText={setNombre} placeholder="Nombre del ejercicio" />
            <View style={{ gap: 6 }}>
              <Texto v="sec">Grupo muscular</Texto>
              <Fila style={{ flexWrap: 'wrap' }}>
                {GRUPOS.map((g) => (
                  <Chip key={g} texto={g} activo={grupo === g} onPress={() => setGrupo(g)} />
                ))}
              </Fila>
            </View>
            <View style={{ gap: 6 }}>
              <Texto v="sec">Tipo</Texto>
              <Fila>
                <Chip texto="Compuesto" activo={tipo === 'compuesto'} onPress={() => setTipo('compuesto')} />
                <Chip texto="Aislamiento" activo={tipo === 'aislamiento'} onPress={() => setTipo('aislamiento')} />
              </Fila>
            </View>
            <Fila style={{ justifyContent: 'space-between' }}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Texto negrita>Peso corporal</Texto>
                <Texto v="pequeno">Peso extra opcional (ej: flexiones, dominadas).</Texto>
              </View>
              <Switch
                value={pesoCorporal}
                onValueChange={setPesoCorporal}
                trackColor={{ false: c.superficie2, true: c.acentoSuave }}
                thumbColor={pesoCorporal ? c.acento : c.textoSec}
              />
            </Fila>
            <Fila style={{ justifyContent: 'flex-end', marginTop: 4 }}>
              <Boton titulo="Cancelar" tipo="secundario" compacto onPress={() => setModal(false)} />
              <Boton titulo="Guardar" compacto onPress={guardar} />
            </Fila>
          </Pressable>
        </Pressable>
      </Modal>
    </Pantalla>
  );
}
