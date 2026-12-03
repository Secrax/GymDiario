import { useCallback, useEffect, useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, Switch, View } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import {
  agregarARutina,
  editarRutinaEjercicio,
  eliminarRutinaEjercicio,
  guardarDia,
  listarRutinaDia,
  obtenerDia,
  reordenarRutina,
  type Ejercicio,
  type RutinaEjercicio,
} from '@/db/repo';
import { DIAS } from '@/utils/fecha';
import { useTema } from '@/theme/TemaContext';
import {
  Boton,
  BotonIcono,
  Entrada,
  Etiqueta,
  Fila,
  Pantalla,
  Tarjeta,
  Texto,
  Vacio,
} from '@/components/ui';
import { SelectorEjercicio } from '@/components/SelectorEjercicio';

export default function DiaRutinaScreen() {
  const { dia: diaParam } = useLocalSearchParams<{ dia: string }>();
  const diaNum = Math.max(1, Math.min(7, Number(diaParam) || 1));
  const db = useSQLiteContext();
  const { c } = useTema();

  const [nombre, setNombre] = useState('');
  const [activo, setActivo] = useState(false);
  const [ejercicios, setEjercicios] = useState<RutinaEjercicio[]>([]);
  const [modalAgregar, setModalAgregar] = useState(false);
  const [editando, setEditando] = useState<RutinaEjercicio | null>(null);
  const [edSeries, setEdSeries] = useState('3');
  const [edReps, setEdReps] = useState('10');
  const [edNotas, setEdNotas] = useState('');

  const cargar = useCallback(async () => {
    const [d, lista] = await Promise.all([obtenerDia(db, diaNum), listarRutinaDia(db, diaNum)]);
    if (d) {
      setNombre(d.nombre);
      setActivo(d.activo === 1);
    }
    setEjercicios(lista);
  }, [db, diaNum]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const onGuardarCabecera = async (nuevoNombre: string, nuevoActivo: boolean) => {
    setNombre(nuevoNombre);
    setActivo(nuevoActivo);
    await guardarDia(db, diaNum, nuevoNombre, nuevoActivo);
  };

  const onAgregarEjercicio = async (ej: Ejercicio) => {
    setModalAgregar(false);
    await agregarARutina(db, diaNum, ej.id, 3, '10');
    if (!activo) {
      await guardarDia(db, diaNum, nombre, true);
      setActivo(true);
    }
    cargar();
  };

  const mover = async (idx: number, delta: -1 | 1) => {
    const dest = idx + delta;
    if (dest < 0 || dest >= ejercicios.length) return;
    const copia = [...ejercicios];
    const [item] = copia.splice(idx, 1);
    copia.splice(dest, 0, item);
    setEjercicios(copia);
    await reordenarRutina(
      db,
      copia.map((x) => x.id)
    );
  };

  const onEliminar = (item: RutinaEjercicio) => {
    Alert.alert('Quitar ejercicio', `¿Quitar "${item.nombre}" de ${DIAS[diaNum - 1]}?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Quitar',
        style: 'destructive',
        onPress: async () => {
          await eliminarRutinaEjercicio(db, item.id);
          cargar();
        },
      },
    ]);
  };

  const abrirEdicion = (item: RutinaEjercicio) => {
    setEditando(item);
    setEdSeries(String(item.series_obj));
    setEdReps(item.reps_obj);
    setEdNotas(item.notas);
  };

  const guardarEdicion = async () => {
    if (!editando) return;
    const s = Math.max(1, parseInt(edSeries, 10) || 3);
    await editarRutinaEjercicio(db, editando.id, s, edReps.trim() || '10', edNotas.trim());
    setEditando(null);
    cargar();
  };

  return (
    <>
      <Stack.Screen options={{ title: DIAS[diaNum - 1] }} />
      <Pantalla>
        <Tarjeta style={{ gap: 12 }}>
          <Fila style={{ justifyContent: 'space-between' }}>
            <Texto negrita>Día activo en la rutina</Texto>
            <Switch
              value={activo}
              onValueChange={(v) => onGuardarCabecera(nombre, v)}
              trackColor={{ false: c.superficie2, true: c.acentoSuave }}
              thumbColor={activo ? c.acento : c.textoSec}
            />
          </Fila>
          <Entrada
            etiqueta="Nombre de la rutina (ej: Pecho y Tríceps)"
            value={nombre}
            onChangeText={(t) => onGuardarCabecera(t, activo)}
            placeholder="Ej: Piernas, Empuje, Full Body..."
          />
        </Tarjeta>

        <Fila style={{ justifyContent: 'space-between', marginTop: 4 }}>
          <Texto v="subtitulo">Ejercicios ({ejercicios.length})</Texto>
          <Boton titulo="Agregar" icono="add" compacto onPress={() => setModalAgregar(true)} />
        </Fila>

        {ejercicios.length === 0 ? (
          <Vacio
            icono="barbell-outline"
            titulo="Sin ejercicios aún"
            texto="Agrega ejercicios para armar la rutina de este día."
          />
        ) : (
          ejercicios.map((item, idx) => (
            <Tarjeta key={item.id} onPress={() => abrirEdicion(item)} style={{ gap: 6 }}>
              <Fila style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <View style={{ flex: 1, gap: 4 }}>
                  <Texto negrita>{item.nombre}</Texto>
                  <Fila gap={6}>
                    <Etiqueta texto={item.grupo} />
                    <Texto v="sec">
                      {item.series_obj} series × {item.reps_obj} reps
                    </Texto>
                  </Fila>
                  {item.notas ? <Texto v="pequeno">{item.notas}</Texto> : null}
                </View>

                <Fila gap={0}>
                  <BotonIcono
                    icono="chevron-up"
                    etiqueta="Subir"
                    onPress={() => mover(idx, -1)}
                    color={idx === 0 ? c.borde : c.textoSec}
                  />
                  <BotonIcono
                    icono="chevron-down"
                    etiqueta="Bajar"
                    onPress={() => mover(idx, 1)}
                    color={idx === ejercicios.length - 1 ? c.borde : c.textoSec}
                  />
                  <BotonIcono
                    icono="trash-outline"
                    etiqueta="Quitar"
                    color={c.peligro}
                    onPress={() => onEliminar(item)}
                  />
                </Fila>
              </Fila>
            </Tarjeta>
          ))
        )}

        {ejercicios.length > 0 && (
          <Boton
            titulo={`Entrenar rutina de ${DIAS[diaNum - 1]}`}
            icono="play"
            onPress={() => router.push({ pathname: '/entrenar', params: { dia: String(diaNum) } })}
            style={{ marginTop: 6 }}
          />
        )}

        <SelectorEjercicio
          visible={modalAgregar}
          onCerrar={() => setModalAgregar(false)}
          onElegir={onAgregarEjercicio}
          excluidos={ejercicios.map((e) => e.ejercicio_id)}
        />

        <Modal visible={!!editando} transparent animationType="fade" onRequestClose={() => setEditando(null)}>
          <Pressable
            onPress={() => setEditando(null)}
            style={{
              flex: 1,
              backgroundColor: 'rgba(0,0,0,0.55)',
              justifyContent: 'center',
              padding: 20,
            }}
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
              <Texto v="subtitulo">{editando?.nombre}</Texto>
              <Fila>
                <View style={{ flex: 1 }}>
                  <Entrada
                    etiqueta="Series objetivo"
                    value={edSeries}
                    onChangeText={setEdSeries}
                    keyboardType="number-pad"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Entrada
                    etiqueta="Reps objetivo"
                    value={edReps}
                    onChangeText={setEdReps}
                    placeholder="Ej: 8-12"
                  />
                </View>
              </Fila>
              <Entrada
                etiqueta="Notas (opcional)"
                value={edNotas}
                onChangeText={setEdNotas}
                placeholder="Ej: Descanso 2 min, agarre neutro..."
              />
              <Fila style={{ justifyContent: 'flex-end', marginTop: 4 }}>
                <Boton titulo="Cancelar" tipo="secundario" compacto onPress={() => setEditando(null)} />
                <Boton titulo="Guardar" compacto onPress={guardarEdicion} />
              </Fila>
            </Pressable>
          </Pressable>
        </Modal>
      </Pantalla>
    </>
  );
}
