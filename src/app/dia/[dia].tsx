import { useCallback, useMemo, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Switch, TextInput, View } from 'react-native';
import { Stack, router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import Ionicons from '@expo/vector-icons/Ionicons';
import type { UnidadEjercicio } from '@/db/catalogo';
import {
  agregarARutina,
  borrarBorradorEntrenamiento,
  contarEjerciciosPorDia,
  duplicarDiaRutina,
  editarRutinaEjercicio,
  eliminarRutinaEjercicio,
  guardarDia,
  leerBorradorEntrenamiento,
  leerPerfilEntrenamiento,
  listarDias,
  listarRutinaDia,
  normalizarUnidad,
  obtenerDia,
  parseSeriesDetalle,
  reordenarRutina,
  type DiaRutina,
  type Ejercicio,
  type RutinaEjercicio,
  type SerieInput,
} from '@/db/repo';
import { DIAS } from '@/utils/fecha';
import {
  PERFIL_DEFECTO,
  analizarDiaRutina,
  type PerfilEntrenamiento,
} from '@/utils/analisisRutina';
import { descansoRecomendado } from '@/utils/descanso';
import {
  RANGOS_PREDEFINIDOS,
  formatearRango,
  parsearRango,
} from '@/utils/progresion';
import {
  formatoKg,
  formatoSerieCorta,
  nombreColumnaUnidad,
  numATexto,
  parseNum,
  sufijoUnidad,
} from '@/utils/numeros';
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
  Vacio,
} from '@/components/ui';
import { SelectorEjercicio } from '@/components/SelectorEjercicio';
import { FichaEjercicio } from '@/components/FichaEjercicio';
import { TextoEnriquecido } from '@/components/TextoEnriquecido';
import { cancelarAvisoDescanso } from '@/services/notificaciones';

interface SerieEdit {
  kg: string;
  reps: string;
}

const UNIDADES: { valor: UnidadEjercicio; etiqueta: string }[] = [
  { valor: 'reps', etiqueta: 'Reps' },
  { valor: 'tiempo', etiqueta: 'Tiempo (seg)' },
  { valor: 'metros', etiqueta: 'Metros (m)' },
];

export default function DiaRutinaScreen() {
  const { dia: diaParam } = useLocalSearchParams<{ dia: string }>();
  const diaNum = Math.max(1, Math.min(7, Number(diaParam) || 1));
  const db = useSQLiteContext();
  const { c, f, oscuro } = useTema();
  const colorSub = oscuro ? '#90CAF9' : '#1565C0';

  const [nombre, setNombre] = useState('');
  const [activo, setActivo] = useState(false);
  const [ejercicios, setEjercicios] = useState<RutinaEjercicio[]>([]);
  const [perfil, setPerfil] = useState<PerfilEntrenamiento>(PERFIL_DEFECTO);
  const [modalAgregar, setModalAgregar] = useState(false);
  const [modalCopiar, setModalCopiar] = useState(false);
  const [otrosDias, setOtrosDias] = useState<{ dia: DiaRutina; cant: number }[]>([]);
  const [ficha, setFicha] = useState<RutinaEjercicio | null>(null);

  const [editando, setEditando] = useState<RutinaEjercicio | null>(null);
  const [edUnidad, setEdUnidad] = useState<UnidadEjercicio>('reps');
  const [edRepsMin, setEdRepsMin] = useState('8');
  const [edRepsMax, setEdRepsMax] = useState('10');
  const [edSeries, setEdSeries] = useState<SerieEdit[]>([]);
  const [edNotas, setEdNotas] = useState('');

  const cargar = useCallback(async () => {
    const [d, lista, perf] = await Promise.all([
      obtenerDia(db, diaNum),
      listarRutinaDia(db, diaNum),
      leerPerfilEntrenamiento(db),
    ]);
    if (d) {
      setNombre(d.nombre);
      setActivo(d.activo === 1);
    }
    setEjercicios(lista);
    setPerfil(perf);
  }, [db, diaNum]);

  const avisosDia = useMemo(() => analizarDiaRutina(ejercicios, perfil), [ejercicios, perfil]);
  const colorAdv = oscuro ? '#FFB74D' : '#E65100';
  const colorSug = oscuro ? '#64B5F6' : '#1565C0';

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const onGuardarCabecera = async (nuevoNombre: string, nuevoActivo: boolean) => {
    setNombre(nuevoNombre);
    setActivo(nuevoActivo);
    await guardarDia(db, diaNum, nuevoNombre, nuevoActivo);
  };

  const abrirCopiarDia = async () => {
    const [todosDias, conteos] = await Promise.all([listarDias(db), contarEjerciciosPorDia(db)]);
    setOtrosDias(
      todosDias
        .filter((d) => d.dia !== diaNum)
        .map((d) => ({ dia: d, cant: conteos[d.dia] ?? 0 }))
    );
    setModalCopiar(true);
  };

  const ejecutarCopia = async (destino: number) => {
    const n = await duplicarDiaRutina(db, diaNum, destino);
    setModalCopiar(false);
    Alert.alert(
      'Día duplicado',
      `Se copiaron ${n} ejercicios de ${DIAS[diaNum - 1]} a ${DIAS[destino - 1]}.`
    );
  };

  const confirmarCopiarA = (destino: number, cantDestino: number) => {
    if (cantDestino > 0) {
      Alert.alert(
        `Reemplazar ${DIAS[destino - 1]}`,
        `${DIAS[destino - 1]} ya tiene ${cantDestino} ejercicios. ¿Reemplazarlos por la rutina de ${DIAS[diaNum - 1]}?`,
        [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Copiar y reemplazar', style: 'destructive', onPress: () => ejecutarCopia(destino) },
        ]
      );
    } else {
      ejecutarCopia(destino);
    }
  };

  const onAgregarEjercicio = async (ej: Ejercicio) => {
    setModalAgregar(false);
    const u = normalizarUnidad(ej.unidad);
    const rMin = u === 'tiempo' ? 30 : u === 'metros' ? 20 : ej.grupo === 'Pliometría' ? 4 : 8;
    const rMax = u === 'tiempo' ? 60 : u === 'metros' ? 30 : ej.grupo === 'Pliometría' ? 6 : 10;
    await agregarARutina(
      db,
      diaNum,
      ej.id,
      3,
      `${rMin}-${rMax}`,
      ej.peso_corporal ? 0 : null,
      u,
      rMin,
      rMax
    );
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
    const u = normalizarUnidad(item.unidad);
    const fallbackRango = parsearRango(item.reps_obj, u);
    const rMin = item.reps_min > 0 ? item.reps_min : fallbackRango.min;
    const rMax = item.reps_max >= rMin ? item.reps_max : Math.max(rMin, fallbackRango.max);

    setEditando(item);
    setEdUnidad(u);
    setEdRepsMin(String(rMin));
    setEdRepsMax(String(rMax));
    setEdNotas(item.notas);
    const guardadas = parseSeriesDetalle(item.series_detalle);
    if (guardadas.length > 0) {
      setEdSeries(
        guardadas.map((s) => ({
          kg: item.peso_corporal && s.kg === 0 ? '' : numATexto(s.kg),
          reps: String(s.reps),
        }))
      );
    } else {
      const n = Math.max(1, item.series_obj);
      const repBase = String(rMin);
      const kgBase =
        item.kg_obj !== null && !(item.peso_corporal && item.kg_obj === 0)
          ? numATexto(item.kg_obj)
          : '';
      setEdSeries(Array.from({ length: n }, () => ({ kg: kgBase, reps: repBase })));
    }
  };

  const cambiarUnidadEd = (nueva: UnidadEjercicio) => {
    setEdUnidad(nueva);
    if (nueva === 'tiempo') {
      setEdRepsMin('30');
      setEdRepsMax('60');
    } else if (nueva === 'metros') {
      setEdRepsMin('20');
      setEdRepsMax('30');
    } else {
      setEdRepsMin('8');
      setEdRepsMax('10');
    }
  };

  const cambiarSerieEd = (idx: number, campo: 'kg' | 'reps', valor: string) => {
    setEdSeries((prev) => prev.map((s, i) => (i === idx ? { ...s, [campo]: valor } : s)));
  };

  const agregarSerieEd = () => {
    setEdSeries((prev) => {
      const ult = prev[prev.length - 1];
      return [...prev, { kg: ult?.kg ?? '', reps: ult?.reps ?? edRepsMin }];
    });
  };

  const quitarSerieEd = (idx: number) => {
    setEdSeries((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== idx)));
  };

  const guardarEdicion = async () => {
    if (!editando) return;
    const esCorp = editando.peso_corporal === 1;
    const detalle: SerieInput[] = [];
    let tieneAlgunPeso = false;

    for (const s of edSeries) {
      const reps = parseInt(s.reps.trim(), 10);
      const kgRaw = s.kg.trim();
      const kg = kgRaw === '' ? 0 : parseNum(kgRaw);
      if (kgRaw !== '' && !Number.isNaN(kg)) tieneAlgunPeso = true;
      if (!Number.isNaN(reps) && reps > 0 && !Number.isNaN(kg) && kg >= 0) {
        detalle.push({ kg, reps });
      }
    }

    const rMinRaw = parseInt(edRepsMin.trim(), 10);
    const rMaxRaw = parseInt(edRepsMax.trim(), 10);
    const defMin = edUnidad === 'tiempo' ? 30 : edUnidad === 'metros' ? 20 : 8;
    const defMax = edUnidad === 'tiempo' ? 60 : edUnidad === 'metros' ? 30 : 10;
    const rMin = !Number.isNaN(rMinRaw) && rMinRaw > 0 ? rMinRaw : defMin;
    const rMax = !Number.isNaN(rMaxRaw) && rMaxRaw >= rMin ? rMaxRaw : Math.max(rMin, defMax);

    const numSeries = Math.max(1, edSeries.length);
    const maxKg = detalle.length > 0 && (tieneAlgunPeso || esCorp) ? Math.max(...detalle.map((d) => d.kg)) : null;
    const rangoStr = rMin === rMax ? String(rMin) : `${rMin}-${rMax}`;

    await editarRutinaEjercicio(
      db,
      editando.id,
      numSeries,
      rangoStr,
      edNotas.trim(),
      maxKg,
      tieneAlgunPeso || esCorp ? detalle : [],
      edUnidad,
      rMin,
      rMax
    );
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
          <Fila gap={8}>
            {ejercicios.length > 0 && (
              <Boton
                titulo="Copiar día"
                icono="copy-outline"
                tipo="secundario"
                compacto
                onPress={abrirCopiarDia}
              />
            )}
            <Boton titulo="Agregar" icono="add" compacto onPress={() => setModalAgregar(true)} />
          </Fila>
        </Fila>

        {perfil.mostrarRecomendaciones && avisosDia.length > 0 && (
          <View style={{ gap: 8 }}>
            {avisosDia.map((av) => {
              const col =
                av.severidad === 'advertencia'
                  ? colorAdv
                  : av.severidad === 'ok'
                    ? c.exito
                    : colorSug;
              return (
                <View
                  key={av.id}
                  style={{
                    backgroundColor: col + '18',
                    borderRadius: 12,
                    padding: 11,
                    borderLeftWidth: 3,
                    borderLeftColor: col,
                    gap: 4,
                  }}
                >
                  <Fila gap={6}>
                    <Ionicons
                      name={
                        av.severidad === 'advertencia'
                          ? 'alert-circle-outline'
                          : av.severidad === 'ok'
                            ? 'checkmark-circle-outline'
                            : 'bulb-outline'
                      }
                      size={18}
                      color={col}
                    />
                    <Texto v="pequeno" negrita color={col} style={{ flex: 1 }}>
                      {av.titulo}
                    </Texto>
                  </Fila>
                  <TextoEnriquecido texto={av.detalle} colorVinieta={col} />
                </View>
              );
            })}
          </View>
        )}

        {ejercicios.length === 0 ? (
          <Vacio
            icono="barbell-outline"
            titulo="Sin ejercicios aún"
            texto="Agrega ejercicios para armar la rutina de este día. Puedes definir sus pesos y se actualizarán solos al entrenar."
          />
        ) : (
          ejercicios.map((item, idx) => {
            const u = normalizarUnidad(item.unidad);
            const detalle = parseSeriesDetalle(item.series_detalle);
            const desc = descansoRecomendado(perfil.objetivo, item.tipo);
            return (
              <Tarjeta key={item.id} onPress={() => abrirEdicion(item)} style={{ gap: 6 }}>
                <Fila style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <View style={{ flex: 1, gap: 4 }}>
                    <Texto negrita>{item.nombre}</Texto>
                    <Fila gap={6} style={{ flexWrap: 'wrap' }}>
                      <Etiqueta texto={item.grupo} />
                      {item.subgrupo ? <Etiqueta texto={item.subgrupo} color={colorSub} /> : null}
                      {item.peso_corporal === 1 && <Etiqueta texto="Corporal" color={c.exito} />}
                      <Texto v="sec">
                        {item.series_obj} series · rango{' '}
                        {formatearRango(
                          item.reps_min || parsearRango(item.reps_obj, u).min,
                          item.reps_max || parsearRango(item.reps_obj, u).max
                        )}{' '}
                        {sufijoUnidad(u)}
                      </Texto>
                    </Fila>
                    {detalle.length > 0 ? (
                      <Texto v="pequeno" color={c.acento}>
                        Series guardadas:{' '}
                        {detalle.map((s) => formatoSerieCorta(s.kg, s.reps, item.peso_corporal, u)).join(', ')}
                      </Texto>
                    ) : item.kg_obj !== null && item.kg_obj > 0 ? (
                      <Texto v="pequeno" color={c.acento}>
                        Peso base: {item.peso_corporal ? `+${formatoKg(item.kg_obj)}` : formatoKg(item.kg_obj)}
                      </Texto>
                    ) : (
                      <Texto v="pequeno">Toca para definir pesos, unidad y series</Texto>
                    )}
                    <Fila gap={4}>
                      <Ionicons name="timer-outline" size={13} color={c.textoSec} />
                      <Texto v="pequeno">
                        Descanso ({desc.etiquetaObjetivo}): {desc.rangoTexto}
                      </Texto>
                    </Fila>
                    {item.notas ? <Texto v="pequeno">{item.notas}</Texto> : null}
                  </View>

                  <Fila gap={0}>
                    <BotonIcono
                      icono="information-circle-outline"
                      etiqueta="Ver técnica"
                      color={c.acento}
                      onPress={() => setFicha(item)}
                    />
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
            );
          })
        )}

        {ejercicios.length > 0 && (
          <Boton
            titulo={`Entrenar rutina de ${DIAS[diaNum - 1]}`}
            icono="play"
            onPress={async () => {
              const borr = await leerBorradorEntrenamiento(db);
              if (borr && borr.ejercicios.length > 0) {
                Alert.alert(
                  'Entrenamiento en curso',
                  `Tienes "${borr.nombre || 'un entrenamiento'}" sin terminar. ¿Quieres continuar donde quedaste o empezar ${DIAS[diaNum - 1]} desde cero?`,
                  [
                    { text: 'Cancelar', style: 'cancel' },
                    {
                      text: 'Continuar donde quedaste',
                      onPress: () => router.push({ pathname: '/entrenar', params: { reanudar: '1' } }),
                    },
                    {
                      text: 'Empezar nuevo',
                      style: 'destructive',
                      onPress: async () => {
                        await cancelarAvisoDescanso();
                        await borrarBorradorEntrenamiento(db);
                        router.push({ pathname: '/entrenar', params: { dia: String(diaNum) } });
                      },
                    },
                  ]
                );
              } else {
                router.push({ pathname: '/entrenar', params: { dia: String(diaNum) } });
              }
            }}
            style={{ marginTop: 6 }}
          />
        )}

        <SelectorEjercicio
          visible={modalAgregar}
          onCerrar={() => setModalAgregar(false)}
          onElegir={onAgregarEjercicio}
          excluidos={ejercicios.map((e) => e.ejercicio_id)}
        />

        <FichaEjercicio ejercicio={ficha} objetivo={perfil.objetivo} onCerrar={() => setFicha(null)} />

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
                maxHeight: '88%',
                gap: 12,
                borderWidth: StyleSheet.hairlineWidth,
                borderColor: c.borde,
              }}
            >
              <Fila style={{ justifyContent: 'space-between' }}>
                <Texto v="subtitulo" style={{ flex: 1 }}>
                  {editando?.nombre}
                </Texto>
                {editando && (
                  <BotonIcono
                    icono="information-circle-outline"
                    etiqueta="Ver técnica"
                    color={c.acento}
                    onPress={() => {
                      const ej = editando;
                      setEditando(null);
                      setFicha(ej);
                    }}
                  />
                )}
              </Fila>

              <ScrollView contentContainerStyle={{ gap: 12 }} keyboardShouldPersistTaps="handled">
                <View style={{ gap: 6 }}>
                  <Texto v="pequeno" negrita>
                    Medir este ejercicio por:
                  </Texto>
                  <Fila style={{ flexWrap: 'wrap' }}>
                    {UNIDADES.filter(
                      (u) => u.valor !== 'metros' || editando?.permite_metros === 1 || edUnidad === 'metros'
                    ).map((u) => (
                      <Chip
                        key={u.valor}
                        texto={u.etiqueta}
                        activo={edUnidad === u.valor}
                        onPress={() => cambiarUnidadEd(u.valor)}
                      />
                    ))}
                  </Fila>
                </View>

                {/* Rango objetivo para sobrecarga progresiva */}
                <View
                  style={{
                    backgroundColor: c.superficie2,
                    borderRadius: 12,
                    padding: 12,
                    gap: 8,
                  }}
                >
                  <Texto v="pequeno" negrita color={c.acento}>
                    Rango objetivo (carga progresiva)
                  </Texto>
                  <Texto v="pequeno">
                    Cada semana subirás +1 {edUnidad === 'reps' ? 'rep' : sufijoUnidad(edUnidad)} hasta llegar al máximo en todas tus series; ahí te sugeriremos subir el peso.
                  </Texto>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                    {RANGOS_PREDEFINIDOS[edUnidad].map(([mn, mx]) => {
                      const activoChip = edRepsMin === String(mn) && edRepsMax === String(mx);
                      return (
                        <Chip
                          key={`${mn}-${mx}`}
                          texto={`${mn}–${mx} ${sufijoUnidad(edUnidad)}`}
                          activo={activoChip}
                          onPress={() => {
                            setEdRepsMin(String(mn));
                            setEdRepsMax(String(mx));
                          }}
                        />
                      );
                    })}
                  </ScrollView>
                  <Fila gap={10}>
                    <View style={{ flex: 1, gap: 4 }}>
                      <Texto v="pequeno">Mínimo</Texto>
                      <TextInput
                        value={edRepsMin}
                        onChangeText={setEdRepsMin}
                        keyboardType="number-pad"
                        placeholder="6"
                        placeholderTextColor={c.textoSec}
                        style={{
                          backgroundColor: c.superficie,
                          color: c.texto,
                          borderRadius: 10,
                          paddingVertical: 8,
                          paddingHorizontal: 10,
                          textAlign: 'center',
                          fontSize: f(15),
                          fontWeight: '700',
                          borderWidth: StyleSheet.hairlineWidth,
                          borderColor: c.borde,
                        }}
                      />
                    </View>
                    <Texto negrita style={{ marginTop: 18 }}>
                      a
                    </Texto>
                    <View style={{ flex: 1, gap: 4 }}>
                      <Texto v="pequeno">Máximo (tope)</Texto>
                      <TextInput
                        value={edRepsMax}
                        onChangeText={setEdRepsMax}
                        keyboardType="number-pad"
                        placeholder="10"
                        placeholderTextColor={c.textoSec}
                        style={{
                          backgroundColor: c.superficie,
                          color: c.texto,
                          borderRadius: 10,
                          paddingVertical: 8,
                          paddingHorizontal: 10,
                          textAlign: 'center',
                          fontSize: f(15),
                          fontWeight: '700',
                          borderWidth: StyleSheet.hairlineWidth,
                          borderColor: c.borde,
                        }}
                      />
                    </View>
                  </Fila>
                </View>

                <View style={{ gap: 8 }}>
                  <Texto v="pequeno" negrita>
                    Series y peso inicial (opcional):
                  </Texto>
                  <Fila style={{ paddingHorizontal: 4 }}>
                    <Texto v="pequeno" style={{ width: 28 }}>
                      #
                    </Texto>
                    <Texto v="pequeno" style={{ flex: 1, textAlign: 'center' }}>
                      {editando?.peso_corporal ? '+ Lastre (kg)' : 'Kilogramos'}
                    </Texto>
                    <Texto v="pequeno" style={{ flex: 1, textAlign: 'center' }}>
                      {nombreColumnaUnidad(edUnidad)}
                    </Texto>
                    <View style={{ width: 32 }} />
                  </Fila>

                  {edSeries.map((s, i) => (
                    <Fila key={i} gap={6}>
                      <Texto negrita style={{ width: 28, textAlign: 'center' }}>
                        {i + 1}
                      </Texto>
                      <TextInput
                        value={s.kg}
                        onChangeText={(v) => cambiarSerieEd(i, 'kg', v)}
                        keyboardType="decimal-pad"
                        placeholder={editando?.peso_corporal ? 'Corporal' : '0'}
                        placeholderTextColor={c.textoSec}
                        style={{
                          flex: 1,
                          backgroundColor: c.superficie2,
                          color: c.texto,
                          borderRadius: 10,
                          paddingVertical: 8,
                          paddingHorizontal: 8,
                          textAlign: 'center',
                          fontSize: f(14),
                          fontWeight: '600',
                        }}
                      />
                      <TextInput
                        value={s.reps}
                        onChangeText={(v) => cambiarSerieEd(i, 'reps', v)}
                        keyboardType="number-pad"
                        placeholder={edRepsMin || '8'}
                        placeholderTextColor={c.textoSec}
                        style={{
                          flex: 1,
                          backgroundColor: c.superficie2,
                          color: c.texto,
                          borderRadius: 10,
                          paddingVertical: 8,
                          paddingHorizontal: 8,
                          textAlign: 'center',
                          fontSize: f(14),
                          fontWeight: '600',
                        }}
                      />
                      <BotonIcono
                        icono="close-circle-outline"
                        etiqueta="Quitar serie"
                        tam={18}
                        onPress={() => quitarSerieEd(i)}
                      />
                    </Fila>
                  ))}

                  <Boton
                    titulo="Agregar serie"
                    icono="add"
                    tipo="secundario"
                    compacto
                    onPress={agregarSerieEd}
                  />
                </View>

                <Entrada
                  etiqueta="Notas (opcional)"
                  value={edNotas}
                  onChangeText={setEdNotas}
                  placeholder="Ej: Descanso 2 min, agarre neutro..."
                />
              </ScrollView>

              <Fila style={{ justifyContent: 'flex-end', marginTop: 4 }}>
                <Boton titulo="Cancelar" tipo="secundario" compacto onPress={() => setEditando(null)} />
                <Boton titulo="Guardar" compacto onPress={guardarEdicion} />
              </Fila>
            </Pressable>
          </Pressable>
        </Modal>

        {/* Modal duplicar este día en otro día de la semana */}
        <Modal
          visible={modalCopiar}
          transparent
          animationType="fade"
          onRequestClose={() => setModalCopiar(false)}
        >
          <Pressable
            onPress={() => setModalCopiar(false)}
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
                gap: 10,
                borderWidth: StyleSheet.hairlineWidth,
                borderColor: c.borde,
              }}
            >
              <Texto v="subtitulo">Copiar {DIAS[diaNum - 1]} a otro día</Texto>
              <Texto v="pequeno">
                Elige en qué día quieres duplicar estos {ejercicios.length} ejercicios (útil para Frecuencia 2).
              </Texto>
              <View style={{ gap: 8 }}>
                {otrosDias.map(({ dia, cant }) => (
                  <Tarjeta
                    key={dia.dia}
                    onPress={() => confirmarCopiarA(dia.dia, cant)}
                    style={{ paddingVertical: 10, paddingHorizontal: 12 }}
                  >
                    <Fila style={{ justifyContent: 'space-between' }}>
                      <View style={{ flex: 1 }}>
                        <Texto negrita>{DIAS[dia.dia - 1]}</Texto>
                        <Texto v="pequeno">
                          {cant > 0
                            ? `${dia.nombre || 'Activo'} · ${cant} ejercicios (se reemplazará)`
                            : 'Día libre / sin ejercicios'}
                        </Texto>
                      </View>
                      <Ionicons name="copy-outline" size={20} color={c.acento} />
                    </Fila>
                  </Tarjeta>
                ))}
              </View>
              <Boton
                titulo="Cancelar"
                tipo="secundario"
                compacto
                onPress={() => setModalCopiar(false)}
              />
            </Pressable>
          </Pressable>
        </Modal>
      </Pantalla>
    </>
  );
}
