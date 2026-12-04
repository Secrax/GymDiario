import { useCallback, useMemo, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import {
  GRUPOS,
  SUBGRUPOS,
  type GrupoMuscular,
  type TipoEjercicio,
  type UnidadEjercicio,
} from '@/db/catalogo';
import {
  crearEjercicio,
  editarEjercicio,
  eliminarEjercicio,
  leerPerfilEntrenamiento,
  listarEjercicios,
  normalizarUnidad,
  type Ejercicio,
} from '@/db/repo';
import type { ObjetivoUsuario } from '@/utils/analisisRutina';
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
import { FichaEjercicio } from '@/components/FichaEjercicio';

const UNIDADES: { valor: UnidadEjercicio; etiqueta: string }[] = [
  { valor: 'reps', etiqueta: 'Repeticiones' },
  { valor: 'tiempo', etiqueta: 'Tiempo (seg)' },
  { valor: 'metros', etiqueta: 'Metros (m)' },
];

export default function EjerciciosScreen() {
  const db = useSQLiteContext();
  const { c, oscuro } = useTema();
  const colorSub = oscuro ? '#90CAF9' : '#1565C0';

  const [lista, setLista] = useState<Ejercicio[]>([]);
  const [objetivo, setObjetivo] = useState<ObjetivoUsuario>('hipertrofia');
  const [busqueda, setBusqueda] = useState('');
  const [grupoFiltro, setGrupoFiltro] = useState<GrupoMuscular | 'Todos'>('Todos');
  const [subgrupoFiltro, setSubgrupoFiltro] = useState<string>('Todos');
  const [ficha, setFicha] = useState<Ejercicio | null>(null);

  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [nombre, setNombre] = useState('');
  const [grupo, setGrupo] = useState<GrupoMuscular>('Pecho');
  const [subgrupo, setSubgrupo] = useState<string>(SUBGRUPOS.Pecho[0]);
  const [enfoque, setEnfoque] = useState('');
  const [tipo, setTipo] = useState<TipoEjercicio>('compuesto');
  const [unidad, setUnidad] = useState<UnidadEjercicio>('reps');
  const [permiteMetros, setPermiteMetros] = useState(false);
  const [imagenEdit, setImagenEdit] = useState('');
  const [musculosEdit, setMusculosEdit] = useState('');
  const [pesoCorporal, setPesoCorporal] = useState(false);
  const [instrucciones, setInstrucciones] = useState('');
  const [cuidados, setCuidados] = useState('');
  const [variantes, setVariantes] = useState('');

  const cargar = useCallback(async () => {
    const [ejs, perf] = await Promise.all([listarEjercicios(db), leerPerfilEntrenamiento(db)]);
    setLista(ejs);
    setObjetivo(perf.objetivo);
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const seleccionarGrupoFiltro = (g: GrupoMuscular | 'Todos') => {
    setGrupoFiltro(g);
    setSubgrupoFiltro('Todos');
  };

  const cambiarGrupoForm = (g: GrupoMuscular) => {
    setGrupo(g);
    setSubgrupo(SUBGRUPOS[g][0] ?? '');
  };

  const filtrados = useMemo(() => {
    return lista.filter((e) => {
      if (grupoFiltro !== 'Todos' && e.grupo !== grupoFiltro) return false;
      if (subgrupoFiltro !== 'Todos' && e.subgrupo !== subgrupoFiltro) return false;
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
  }, [lista, busqueda, grupoFiltro, subgrupoFiltro]);

  const abrirNuevo = () => {
    const gInit = grupoFiltro === 'Todos' ? 'Pecho' : grupoFiltro;
    setEditId(null);
    setNombre('');
    setGrupo(gInit);
    setSubgrupo(subgrupoFiltro !== 'Todos' ? subgrupoFiltro : SUBGRUPOS[gInit][0] ?? '');
    setEnfoque('');
    setTipo('compuesto');
    setUnidad('reps');
    setPermiteMetros(false);
    setImagenEdit('');
    setMusculosEdit('');
    setPesoCorporal(false);
    setInstrucciones('');
    setCuidados('');
    setVariantes('');
    setModal(true);
  };

  const abrirEditar = (e: Ejercicio) => {
    setEditId(e.id);
    setNombre(e.nombre);
    setGrupo(e.grupo);
    setSubgrupo(e.subgrupo || SUBGRUPOS[e.grupo]?.[0] || '');
    setEnfoque(e.enfoque || '');
    setTipo(e.tipo);
    setUnidad(normalizarUnidad(e.unidad));
    setPermiteMetros(e.permite_metros === 1);
    setImagenEdit(e.imagen || '');
    setMusculosEdit(e.musculos || '');
    setPesoCorporal(e.peso_corporal === 1);
    setInstrucciones(e.instrucciones || '');
    setCuidados(e.cuidados || '');
    setVariantes(e.variantes || '');
    setModal(true);
  };

  const guardar = async () => {
    if (!nombre.trim()) {
      Alert.alert('Falta el nombre', 'Escribe un nombre para el ejercicio.');
      return;
    }
    const payload = {
      nombre,
      grupo,
      subgrupo,
      enfoque,
      tipo,
      unidad,
      permiteMetros: permiteMetros || unidad === 'metros',
      imagen: imagenEdit,
      musculos: musculosEdit || subgrupo,
      pesoCorporal,
      instrucciones,
      cuidados,
      variantes,
    };
    if (editId) {
      await editarEjercicio(db, editId, payload);
    } else {
      await crearEjercicio(db, payload);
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
        placeholder="Buscar ejercicio o músculo (ej: gironda, isquios)..."
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        <Chip texto="Todos" activo={grupoFiltro === 'Todos'} onPress={() => seleccionarGrupoFiltro('Todos')} />
        {GRUPOS.map((g) => (
          <Chip key={g} texto={g} activo={grupoFiltro === g} onPress={() => seleccionarGrupoFiltro(g)} />
        ))}
      </ScrollView>

      {grupoFiltro !== 'Todos' && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          <Chip
            texto={`Todo ${grupoFiltro}`}
            activo={subgrupoFiltro === 'Todos'}
            onPress={() => setSubgrupoFiltro('Todos')}
          />
          {(SUBGRUPOS[grupoFiltro] ?? []).map((sg) => (
            <Chip
              key={sg}
              texto={sg}
              activo={subgrupoFiltro === sg}
              onPress={() => setSubgrupoFiltro(sg)}
            />
          ))}
        </ScrollView>
      )}

      <Boton titulo="Nuevo ejercicio" icono="add" onPress={abrirNuevo} />

      <Texto v="pequeno">
        {filtrados.length} ejercicios · Toca (i) para ver guía, o la tarjeta para editar
      </Texto>

      {filtrados.map((e) => (
        <Tarjeta key={e.id} onPress={() => abrirEditar(e)}>
          <Fila style={{ justifyContent: 'space-between' }}>
            <View style={{ flex: 1, gap: 4 }}>
              <Texto negrita>{e.nombre}</Texto>
              <Fila gap={6} style={{ flexWrap: 'wrap' }}>
                <Etiqueta texto={e.grupo} />
                {e.subgrupo ? <Etiqueta texto={e.subgrupo} color={colorSub} /> : null}
                <Texto v="pequeno">{e.tipo === 'compuesto' ? 'Compuesto' : 'Aislamiento'}</Texto>
                {e.peso_corporal === 1 && <Etiqueta texto="Corporal" color={c.exito} />}
                {e.unidad === 'tiempo' && <Etiqueta texto="Tiempo" color={c.acento} />}
                {e.unidad === 'metros' && <Etiqueta texto="Metros" color={c.acento} />}
                {e.personalizado === 1 && <Texto v="pequeno">· Propio</Texto>}
              </Fila>
            </View>
            <Fila gap={0}>
              <BotonIcono
                icono="information-circle-outline"
                etiqueta="Ver guía"
                color={c.acento}
                onPress={() => setFicha(e)}
              />
              <BotonIcono
                icono="trash-outline"
                etiqueta="Eliminar"
                color={c.peligro}
                onPress={() => borrar(e)}
              />
            </Fila>
          </Fila>
        </Tarjeta>
      ))}

      <FichaEjercicio ejercicio={ficha} objetivo={objetivo} onCerrar={() => setFicha(null)} />

      <Modal visible={modal} transparent animationType="fade" onRequestClose={() => setModal(false)}>
        <Pressable
          onPress={() => setModal(false)}
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', padding: 18 }}
        >
          <Pressable
            onPress={() => {}}
            style={{
              backgroundColor: c.superficie,
              borderRadius: 16,
              padding: 18,
              maxHeight: '88%',
              gap: 12,
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: c.borde,
            }}
          >
            <Texto v="subtitulo">{editId ? 'Editar ejercicio' : 'Nuevo ejercicio'}</Texto>
            <ScrollView contentContainerStyle={{ gap: 12 }} keyboardShouldPersistTaps="handled">
              <Entrada etiqueta="Nombre" value={nombre} onChangeText={setNombre} placeholder="Nombre del ejercicio" />

              <View style={{ gap: 6 }}>
                <Texto v="sec">Zona principal</Texto>
                <Fila style={{ flexWrap: 'wrap' }}>
                  {GRUPOS.map((g) => (
                    <Chip key={g} texto={g} activo={grupo === g} onPress={() => cambiarGrupoForm(g)} />
                  ))}
                </Fila>
              </View>

              <View style={{ gap: 6 }}>
                <Texto v="sec">Músculo concreto</Texto>
                <Fila style={{ flexWrap: 'wrap' }}>
                  {(SUBGRUPOS[grupo] ?? []).map((sg) => (
                    <Chip key={sg} texto={sg} activo={subgrupo === sg} onPress={() => setSubgrupo(sg)} />
                  ))}
                </Fila>
              </View>

              <View style={{ gap: 6 }}>
                <Texto v="sec">Medir por</Texto>
                <Fila style={{ flexWrap: 'wrap' }}>
                  {UNIDADES.map((u) => (
                    <Chip key={u.valor} texto={u.etiqueta} activo={unidad === u.valor} onPress={() => setUnidad(u.valor)} />
                  ))}
                </Fila>
              </View>

              <Entrada
                etiqueta="Enfoque del trabajo (opcional)"
                value={enfoque}
                onChangeText={setEnfoque}
                placeholder="Ej: Empuje horizontal · fuerza de pecho"
              />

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
                  <Texto v="pequeno">Peso extra opcional (ej: flexiones, dominadas, plancha).</Texto>
                </View>
                <Switch
                  value={pesoCorporal}
                  onValueChange={setPesoCorporal}
                  trackColor={{ false: c.superficie2, true: c.acentoSuave }}
                  thumbColor={pesoCorporal ? c.acento : c.textoSec}
                />
              </Fila>

              <Entrada
                etiqueta="Cómo realizarlo (opcional)"
                value={instrucciones}
                onChangeText={setInstrucciones}
                placeholder="Pasos para hacerlo bien..."
                multiline
                numberOfLines={3}
                style={{ minHeight: 72, textAlignVertical: 'top' }}
              />

              <Entrada
                etiqueta="Cuidados y errores comunes (opcional)"
                value={cuidados}
                onChangeText={setCuidados}
                placeholder="Postura, cuidados de articulaciones..."
                multiline
                numberOfLines={2}
                style={{ minHeight: 60, textAlignVertical: 'top' }}
              />

              <Entrada
                etiqueta="Variantes y agarres (opcional)"
                value={variantes}
                onChangeText={setVariantes}
                placeholder="Prono, supino, inclinación..."
                multiline
                numberOfLines={2}
                style={{ minHeight: 60, textAlignVertical: 'top' }}
              />
            </ScrollView>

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
