import { type ComponentRef, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import Ionicons from '@expo/vector-icons/Ionicons';
import type { TipoEjercicio, UnidadEjercicio } from '@/db/catalogo';
import {
  guardarSesion,
  leerPerfilEntrenamiento,
  listarRutinaDia,
  normalizarUnidad,
  obtenerDia,
  obtenerSesion,
  parseSeriesDetalle,
  seriesDeSesion,
  ultimasSeries,
  type Ejercicio,
  type SerieInput,
} from '@/db/repo';
import { DIAS, fechaCorta, hoyISO } from '@/utils/fecha';
import { PERFIL_DEFECTO, type PerfilEntrenamiento } from '@/utils/analisisRutina';
import { descansoRecomendado, formatoReloj } from '@/utils/descanso';
import {
  calcularSugerenciaProgresion,
  compararConAnterior,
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
  Tarjeta,
  Texto,
  Vacio,
} from '@/components/ui';
import { SelectorEjercicio } from '@/components/SelectorEjercicio';
import { FichaEjercicio, type DatosFichaEjercicio } from '@/components/FichaEjercicio';
import { TemporizadorDescanso } from '@/components/TemporizadorDescanso';
import { CronometroSerie } from '@/components/CronometroSerie';
import { TextoEnriquecido } from '@/components/TextoEnriquecido';

interface SerieForm {
  idKey: string;
  kg: string;
  reps: string;
  hecha: boolean;
}

interface UltimaMarca {
  fecha: string;
  unidad: UnidadEjercicio;
  series: SerieInput[];
}

interface EjercicioForm {
  ejercicioId: number;
  nombre: string;
  grupo: string;
  subgrupo: string;
  enfoque: string;
  tipo: TipoEjercicio;
  unidad: UnidadEjercicio;
  permiteMetros: boolean;
  repsMin: number;
  repsMax: number;
  imagen: string;
  musculos: string;
  pesoCorporal: boolean;
  usaLastre: boolean;
  instrucciones: string;
  cuidados: string;
  variantes: string;
  ultima: UltimaMarca | null;
  decisionProgresion: 'pendiente' | 'subir' | 'mantener';
  series: SerieForm[];
}

const UNIDADES: { valor: UnidadEjercicio; etiqueta: string }[] = [
  { valor: 'reps', etiqueta: 'Reps' },
  { valor: 'tiempo', etiqueta: 'Seg' },
  { valor: 'metros', etiqueta: 'Metros' },
];

let seq = 1;
const nuevaSerie = (kg = '', reps = '', hecha = false): SerieForm => ({
  idKey: `s_${seq++}`,
  kg,
  reps,
  hecha,
});

function extraerSeriesValidas(ej: EjercicioForm): SerieInput[] {
  const res: SerieInput[] = [];
  for (const s of ej.series) {
    const reps = parseInt(s.reps.trim(), 10);
    const kgTexto = s.kg.trim();
    const kg = ej.pesoCorporal && (!ej.usaLastre || kgTexto === '') ? 0 : parseNum(kgTexto);
    if (!Number.isNaN(reps) && reps > 0 && !Number.isNaN(kg) && kg >= 0) {
      res.push({ kg, reps });
    }
  }
  return res;
}

export default function EntrenarScreen() {
  const params = useLocalSearchParams<{ dia?: string; sesionId?: string }>();
  const diaParam = params.dia ? Number(params.dia) : null;
  const sesionIdParam = params.sesionId ? Number(params.sesionId) : null;

  const db = useSQLiteContext();
  const { c, f, oscuro } = useTema();
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 14);
  const topModalInset =
    Math.max(insets.top, Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 12) + 10;
  const colorSub = oscuro ? '#90CAF9' : '#1565C0';

  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const [fecha, setFecha] = useState(hoyISO());
  const [nombre, setNombre] = useState('');
  const [notas, setNotas] = useState('');
  const [diaAsociado, setDiaAsociado] = useState<number | null>(diaParam);
  const [perfil, setPerfil] = useState<PerfilEntrenamiento>(PERFIL_DEFECTO);
  const [ejercicios, setEjercicios] = useState<EjercicioForm[]>([]);
  const [indiceActual, setIndiceActual] = useState(0);
  const [paso, setPaso] = useState<'ejercicios' | 'resumen'>('ejercicios');
  const [modalLista, setModalLista] = useState(false);
  const [modalEj, setModalEj] = useState(false);
  const [ficha, setFicha] = useState<DatosFichaEjercicio | null>(null);
  const [descansoActivo, setDescansoActivo] = useState<{
    key: number;
    segundos: number;
    etiqueta: string;
    rangoTexto: string;
    objetivoTexto: string;
  } | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let cancelado = false;

    async function cargar() {
      const perf = await leerPerfilEntrenamiento(db);
      if (!cancelado) setPerfil(perf);

      if (sesionIdParam) {
        const [ses, sers] = await Promise.all([
          obtenerSesion(db, sesionIdParam),
          seriesDeSesion(db, sesionIdParam),
        ]);
        if (cancelado || !ses) return;
        setFecha(ses.fecha);
        setNombre(ses.nombre);
        setNotas(ses.notas);
        setDiaAsociado(ses.dia);

        const rutMapa = new Map<number, { min: number; max: number }>();
        if (ses.dia) {
          const rut = await listarRutinaDia(db, ses.dia);
          for (const r of rut) {
            const p = parsearRango(r.reps_obj, normalizarUnidad(r.unidad));
            rutMapa.set(r.ejercicio_id, {
              min: r.reps_min || p.min,
              max: r.reps_max || p.max,
            });
          }
        }

        const mapa = new Map<number, EjercicioForm>();
        for (const s of sers) {
          const esCorp = s.peso_corporal === 1;
          const u = normalizarUnidad(s.unidad);
          if (!mapa.has(s.ejercicio_id)) {
            const ult = await ultimasSeries(db, s.ejercicio_id, sesionIdParam);
            const rConf = rutMapa.get(s.ejercicio_id) ?? parsearRango('', u);
            mapa.set(s.ejercicio_id, {
              ejercicioId: s.ejercicio_id,
              nombre: s.nombre,
              grupo: s.grupo,
              subgrupo: s.subgrupo,
              enfoque: s.enfoque,
              tipo: s.tipo,
              unidad: u,
              permiteMetros: s.permite_metros === 1 || u === 'metros',
              repsMin: rConf.min,
              repsMax: rConf.max,
              imagen: s.imagen,
              musculos: s.musculos,
              pesoCorporal: esCorp,
              usaLastre: false,
              instrucciones: s.instrucciones,
              cuidados: s.cuidados,
              variantes: s.variantes,
              ultima: ult,
              decisionProgresion: 'mantener',
              series: [],
            });
          }
          const entry = mapa.get(s.ejercicio_id)!;
          if (esCorp && s.kg > 0) entry.usaLastre = true;
          entry.series.push(
            nuevaSerie(esCorp && s.kg === 0 ? '' : numATexto(s.kg), String(s.reps), true)
          );
        }
        setEjercicios(Array.from(mapa.values()));
      } else if (diaParam) {
        const [d, rut] = await Promise.all([
          obtenerDia(db, diaParam),
          listarRutinaDia(db, diaParam),
        ]);
        if (cancelado) return;
        setNombre(d?.nombre || `Rutina de ${DIAS[diaParam - 1]}`);
        setDiaAsociado(diaParam);

        const lista: EjercicioForm[] = [];
        for (const r of rut) {
          const esCorp = r.peso_corporal === 1;
          const u = normalizarUnidad(r.unidad);
          const ult = await ultimasSeries(db, r.ejercicio_id);
          const fallback = parsearRango(r.reps_obj, u);
          const repsMin = r.reps_min > 0 ? r.reps_min : fallback.min;
          const repsMax = r.reps_max >= repsMin ? r.reps_max : Math.max(repsMin, fallback.max);

          // Pre-llenamos con lo hecho en la última sesión (o lo configurado en la rutina si es primera vez)
          const detalleRutina = parseSeriesDetalle(r.series_detalle);
          const fuente =
            ult && ult.unidad === u && ult.series.length > 0
              ? ult.series
              : detalleRutina.length > 0
                ? detalleRutina
                : [];
          const count = Math.max(1, fuente.length || r.series_obj);
          const usaLastre = esCorp && fuente.some((x) => x.kg > 0);
          const repBase = String(repsMin);
          const kgBase =
            r.kg_obj !== null && !(esCorp && r.kg_obj === 0) ? numATexto(r.kg_obj) : '';

          const seriesInit: SerieForm[] = [];
          for (let i = 0; i < count; i++) {
            const prev = fuente[i];
            if (prev) {
              seriesInit.push(
                nuevaSerie(esCorp && prev.kg === 0 ? '' : numATexto(prev.kg), String(prev.reps))
              );
            } else {
              seriesInit.push(nuevaSerie(kgBase, repBase));
            }
          }

          lista.push({
            ejercicioId: r.ejercicio_id,
            nombre: r.nombre,
            grupo: r.grupo,
            subgrupo: r.subgrupo,
            enfoque: r.enfoque,
            tipo: r.tipo,
            unidad: u,
            permiteMetros: r.permite_metros === 1 || u === 'metros',
            repsMin,
            repsMax,
            imagen: r.imagen,
            musculos: r.musculos,
            pesoCorporal: esCorp,
            usaLastre: usaLastre || (esCorp && (r.kg_obj ?? 0) > 0),
            instrucciones: r.instrucciones,
            cuidados: r.cuidados,
            variantes: r.variantes,
            ultima: ult,
            decisionProgresion: 'pendiente',
            series: seriesInit,
          });
        }
        setEjercicios(lista);
      } else {
        setNombre('Entrenamiento libre');
      }
      if (!cancelado) setCargando(false);
    }

    cargar();
    return () => {
      cancelado = true;
    };
  }, [db, diaParam, sesionIdParam]);

  // Ajustar índice si cambia el largo de la lista
  useEffect(() => {
    if (ejercicios.length > 0 && indiceActual >= ejercicios.length) {
      setIndiceActual(ejercicios.length - 1);
    }
  }, [ejercicios.length, indiceActual]);

  const irAEjercicio = (idx: number) => {
    const clamped = Math.max(0, Math.min(ejercicios.length - 1, idx));
    setIndiceActual(clamped);
    setPaso('ejercicios');
    setModalLista(false);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const agregarEjercicio = async (ej: Ejercicio) => {
    setModalEj(false);
    const esCorp = ej.peso_corporal === 1;
    const u = normalizarUnidad(ej.unidad);
    const ult = await ultimasSeries(db, ej.id, sesionIdParam);
    const uFinal = ult?.unidad ?? u;
    const defRango =
      uFinal === 'tiempo'
        ? { min: 30, max: 60 }
        : uFinal === 'metros'
          ? { min: 20, max: 30 }
          : ej.grupo === 'Pliometría'
            ? { min: 4, max: 6 }
            : { min: 8, max: 10 };
    const usaLastre = esCorp && !!ult?.series.some((x) => x.kg > 0);
    const seriesInit =
      ult && ult.series.length > 0
        ? ult.series.map((x) =>
            nuevaSerie(esCorp && x.kg === 0 ? '' : numATexto(x.kg), String(x.reps))
          )
        : [nuevaSerie('', String(defRango.min)), nuevaSerie('', String(defRango.min)), nuevaSerie('', String(defRango.min))];

    const nuevoIdx = ejercicios.length;
    setEjercicios((prev) => [
      ...prev,
      {
        ejercicioId: ej.id,
        nombre: ej.nombre,
        grupo: ej.grupo,
        subgrupo: ej.subgrupo,
        enfoque: ej.enfoque,
        tipo: ej.tipo,
        unidad: uFinal,
        permiteMetros: ej.permite_metros === 1 || uFinal === 'metros',
        repsMin: defRango.min,
        repsMax: defRango.max,
        imagen: ej.imagen,
        musculos: ej.musculos,
        pesoCorporal: esCorp,
        usaLastre,
        instrucciones: ej.instrucciones,
        cuidados: ej.cuidados,
        variantes: ej.variantes,
        ultima: ult,
        decisionProgresion: 'pendiente',
        series: seriesInit,
      },
    ]);
    setIndiceActual(nuevoIdx);
    setPaso('ejercicios');
    setModalLista(false);
    setTimeout(() => scrollRef.current?.scrollTo({ y: 0, animated: true }), 60);
  };

  const cambiarSerie = (ejIdx: number, sIdx: number, campo: 'kg' | 'reps', valor: string) => {
    setEjercicios((prev) =>
      prev.map((ej, i) =>
        i !== ejIdx
          ? ej
          : {
              ...ej,
              series: ej.series.map((s, j) => (j === sIdx ? { ...s, [campo]: valor } : s)),
            }
      )
    );
  };

  const toggleSerieHecha = (ejIdx: number, sIdx: number) => {
    setEjercicios((prev) =>
      prev.map((ej, i) =>
        i !== ejIdx
          ? ej
          : {
              ...ej,
              series: ej.series.map((s, j) => (j === sIdx ? { ...s, hecha: !s.hecha } : s)),
            }
      )
    );
  };

  const cambiarUnidad = (ejIdx: number, unidad: UnidadEjercicio) => {
    setEjercicios((prev) =>
      prev.map((ej, i) => {
        if (i !== ejIdx) return ej;
        const nuevoRango =
          unidad === 'tiempo'
            ? { min: 30, max: 60 }
            : unidad === 'metros'
              ? { min: 20, max: 30 }
              : { min: 8, max: 10 };
        return {
          ...ej,
          unidad,
          repsMin: nuevoRango.min,
          repsMax: nuevoRango.max,
          decisionProgresion: 'pendiente',
        };
      })
    );
  };

  const aplicarSubidaPeso = (ejIdx: number, pesoSugerido: number, repsReset: number) => {
    setEjercicios((prev) =>
      prev.map((ej, i) => {
        if (i !== ejIdx) return ej;
        const kgTxt = numATexto(pesoSugerido);
        const repTxt = String(repsReset);
        return {
          ...ej,
          usaLastre: ej.pesoCorporal ? true : ej.usaLastre,
          decisionProgresion: 'subir',
          series: ej.series.map((s) => ({ ...s, kg: kgTxt, reps: repTxt, hecha: false })),
        };
      })
    );
  };

  const mantenerPesoActual = (ejIdx: number) => {
    setEjercicios((prev) =>
      prev.map((ej, i) => {
        if (i !== ejIdx) return ej;
        // Restaurar valores exactos de la última sesión si el usuario cambió desde 'subir'
        const seriesBase =
          ej.ultima && ej.ultima.unidad === ej.unidad && ej.ultima.series.length > 0
            ? ej.ultima.series.map((x) =>
                nuevaSerie(ej.pesoCorporal && x.kg === 0 ? '' : numATexto(x.kg), String(x.reps))
              )
            : ej.series;
        return {
          ...ej,
          usaLastre: ej.pesoCorporal
            ? !!ej.ultima?.series.some((x) => x.kg > 0)
            : ej.usaLastre,
          decisionProgresion: 'mantener',
          series: ej.decisionProgresion === 'subir' ? seriesBase : ej.series,
        };
      })
    );
  };

  const rellenarMetaReps = (ejIdx: number, repsObjetivo: number[]) => {
    setEjercicios((prev) =>
      prev.map((ej, i) => {
        if (i !== ejIdx) return ej;
        return {
          ...ej,
          series: ej.series.map((s, sIdx) => ({
            ...s,
            reps: String(repsObjetivo[sIdx] ?? repsObjetivo[repsObjetivo.length - 1] ?? s.reps),
          })),
        };
      })
    );
  };

  const anotarCronometro = (ejIdx: number, segundos: number) => {
    setEjercicios((prev) =>
      prev.map((ej, i) => {
        if (i !== ejIdx) return ej;
        const idxPendiente = ej.series.findIndex((s) => !s.hecha);
        if (idxPendiente >= 0) {
          return {
            ...ej,
            series: ej.series.map((s, j) =>
              j === idxPendiente ? { ...s, reps: String(segundos), hecha: true } : s
            ),
          };
        }
        const ult = ej.series[ej.series.length - 1];
        return {
          ...ej,
          series: [...ej.series, nuevaSerie(ult?.kg ?? '', String(segundos), true)],
        };
      })
    );
  };

  const toggleLastre = (ejIdx: number, activo: boolean) => {
    setEjercicios((prev) =>
      prev.map((ej, i) => {
        if (i !== ejIdx) return ej;
        return {
          ...ej,
          usaLastre: activo,
          series: activo ? ej.series : ej.series.map((s) => ({ ...s, kg: '' })),
        };
      })
    );
  };

  const agregarSerie = (ejIdx: number) => {
    setEjercicios((prev) =>
      prev.map((ej, i) => {
        if (i !== ejIdx) return ej;
        const ultima = ej.series[ej.series.length - 1];
        return {
          ...ej,
          series: [...ej.series, nuevaSerie(ultima?.kg ?? '', ultima?.reps ?? '')],
        };
      })
    );
  };

  const quitarSerie = (ejIdx: number, sIdx: number) => {
    setEjercicios((prev) =>
      prev.map((ej, i) => {
        if (i !== ejIdx) return ej;
        if (ej.series.length <= 1) return ej;
        return { ...ej, series: ej.series.filter((_, j) => j !== sIdx) };
      })
    );
  };

  const quitarEjercicio = (ejIdx: number) => {
    Alert.alert(
      'Quitar ejercicio',
      `¿Quitar "${ejercicios[ejIdx].nombre}" de este entrenamiento?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Quitar',
          style: 'destructive',
          onPress: () => setEjercicios((prev) => prev.filter((_, i) => i !== ejIdx)),
        },
      ]
    );
  };

  const abrirResumen = () => {
    setDescansoActivo(null);
    setModalLista(false);
    setPaso('resumen');
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const onGuardar = async () => {
    const ejerciciosValidos = ejercicios
      .map((ej) => ({
        ejercicioId: ej.ejercicioId,
        unidad: ej.unidad,
        series: extraerSeriesValidas(ej),
      }))
      .filter((ej) => ej.series.length > 0);

    if (ejerciciosValidos.length === 0) {
      Alert.alert(
        'Sin series registradas',
        'Anota al menos una serie válida con repeticiones, tiempo o metros antes de guardar.'
      );
      return;
    }

    setGuardando(true);
    try {
      await guardarSesion(db, {
        id: sesionIdParam,
        fecha,
        dia: diaAsociado,
        nombre: nombre.trim() || 'Entrenamiento',
        notas: notas.trim(),
        ejercicios: ejerciciosValidos,
        actualizarRutina: true,
      });
      router.back();
    } catch (e) {
      Alert.alert('Error al guardar', e instanceof Error ? e.message : 'No se pudo guardar.');
    } finally {
      setGuardando(false);
    }
  };

  // Estadísticas para el resumen
  const resumenDatos = useMemo(() => {
    const items = ejercicios.map((ej, idx) => {
      const validas = extraerSeriesValidas(ej);
      const comp =
        validas.length > 0 ? compararConAnterior(validas, ej.ultima, ej.unidad) : null;
      return { ej, idx, validas, comp };
    });
    const realizados = items.filter((x) => x.validas.length > 0);
    const omitidos = items.filter((x) => x.validas.length === 0);
    const totalSeries = realizados.reduce((acc, x) => acc + x.validas.length, 0);
    const totalMejoras = realizados.filter((x) => x.comp?.tipo === 'mejora').length;
    return { realizados, omitidos, totalSeries, totalMejoras };
  }, [ejercicios]);

  const ejActual = ejercicios[indiceActual] ?? null;
  const sugerenciaActual = useMemo(() => {
    if (!ejActual) return null;
    return calcularSugerenciaProgresion({
      grupo: ejActual.grupo,
      tipo: ejActual.tipo,
      pesoCorporal: ejActual.pesoCorporal,
      unidad: ejActual.unidad,
      repsMin: ejActual.repsMin,
      repsMax: ejActual.repsMax,
      ultima: ejActual.ultima,
    });
  }, [ejActual]);

  const descActual = ejActual ? descansoRecomendado(perfil.objetivo, ejActual.tipo) : null;

  return (
    <>
      <Stack.Screen
        options={{
          title:
            paso === 'resumen'
              ? 'Resumen del día'
              : sesionIdParam
                ? 'Editar entrenamiento'
                : nombre || 'Entrenamiento',
        }}
      />

      <View style={{ flex: 1, backgroundColor: c.fondo }}>
        {/* Barra de progreso superior (solo en vista guiada) */}
        {paso === 'ejercicios' && ejercicios.length > 0 && (
          <View
            style={{
              backgroundColor: c.superficie,
              borderBottomWidth: StyleSheet.hairlineWidth,
              borderBottomColor: c.borde,
              paddingHorizontal: 16,
              paddingVertical: 10,
              gap: 8,
            }}
          >
            <Fila style={{ justifyContent: 'space-between' }}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Texto v="pequeno" negrita color={c.acento}>
                  EJERCICIO {indiceActual + 1} DE {ejercicios.length}
                </Texto>
                <Texto v="pequeno" numberOfLines={1}>
                  {fechaCorta(fecha)} · {resumenDatos.totalSeries} series anotadas
                </Texto>
              </View>
              <Fila gap={8}>
                <Pressable
                  onPress={() => setModalLista(true)}
                  style={({ pressed }) => ({
                    backgroundColor: c.superficie2,
                    borderWidth: StyleSheet.hairlineWidth,
                    borderColor: c.borde,
                    borderRadius: 10,
                    paddingHorizontal: 12,
                    paddingVertical: 7,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 5,
                    opacity: pressed ? 0.75 : 1,
                  })}
                >
                  <Ionicons name="list-outline" size={17} color={c.texto} />
                  <Texto v="pequeno" negrita>
                    Lista ({ejercicios.length})
                  </Texto>
                </Pressable>
                <Pressable
                  onPress={() => setModalEj(true)}
                  style={({ pressed }) => ({
                    backgroundColor: c.acentoSuave,
                    borderRadius: 10,
                    paddingHorizontal: 10,
                    paddingVertical: 7,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 4,
                    opacity: pressed ? 0.75 : 1,
                  })}
                >
                  <Ionicons name="add" size={17} color={c.acento} />
                  <Texto v="pequeno" negrita color={c.acento}>
                    Agregar
                  </Texto>
                </Pressable>
              </Fila>
            </Fila>

            {/* Barra segmentada por ejercicio */}
            <View style={{ flexDirection: 'row', gap: 4 }}>
              {ejercicios.map((e, i) => {
                const tieneHechas = e.series.some((s) => s.hecha);
                const esActual = i === indiceActual;
                return (
                  <Pressable
                    key={`${e.ejercicioId}_${i}`}
                    onPress={() => irAEjercicio(i)}
                    style={{
                      flex: 1,
                      height: 7,
                      borderRadius: 99,
                      backgroundColor: esActual
                        ? c.acento
                        : tieneHechas
                          ? c.exito
                          : c.borde,
                    }}
                  />
                );
              })}
            </View>
          </View>
        )}

        {/* Temporizador (si está minimizado aparece aquí arriba, NUNCA tapado por botones de Android) */}
        {descansoActivo && (
          <TemporizadorDescanso
            key={descansoActivo.key}
            segundosIniciales={descansoActivo.segundos}
            etiqueta={descansoActivo.etiqueta}
            rangoTexto={descansoActivo.rangoTexto}
            objetivoTexto={descansoActivo.objetivoTexto}
            onCerrar={() => setDescansoActivo(null)}
          />
        )}

        {/* ================= PASO 1: EJERCICIO DEDICADO UNO A UNO ================= */}
        {paso === 'ejercicios' ? (
          <>
            <ScrollView
              ref={scrollRef}
              style={{ flex: 1 }}
              contentContainerStyle={{ padding: 16, paddingBottom: 28, gap: 12 }}
              keyboardShouldPersistTaps="handled"
            >
              {!cargando && !ejActual ? (
                <View style={{ gap: 16, paddingTop: 24 }}>
                  <Vacio
                    icono="barbell-outline"
                    titulo="Sin ejercicios todavía"
                    texto="Agrega tu primer ejercicio para comenzar este entrenamiento guiado paso a paso."
                  />
                  <Boton
                    titulo="Agregar primer ejercicio"
                    icono="add-circle-outline"
                    onPress={() => setModalEj(true)}
                  />
                </View>
              ) : ejActual ? (
                <>
                  {/* Cabecera del ejercicio actual + botón destacado de técnica */}
                  <Tarjeta style={{ gap: 10 }}>
                    <Fila style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <View style={{ flex: 1, gap: 6 }}>
                        <Texto v="titulo" style={{ fontSize: f(21) }}>
                          {ejActual.nombre}
                        </Texto>
                        <Fila gap={6} style={{ flexWrap: 'wrap' }}>
                          <Etiqueta texto={ejActual.grupo} />
                          {ejActual.subgrupo ? (
                            <Etiqueta texto={ejActual.subgrupo} color={colorSub} />
                          ) : null}
                          <Etiqueta
                            texto={`Rango: ${formatearRango(ejActual.repsMin, ejActual.repsMax)} ${sufijoUnidad(ejActual.unidad)}`}
                            color={c.acento}
                          />
                          {ejActual.pesoCorporal && <Etiqueta texto="Corporal" color={c.exito} />}
                        </Fila>
                      </View>
                      <BotonIcono
                        icono="trash-outline"
                        etiqueta="Quitar ejercicio"
                        color={c.peligro}
                        onPress={() => quitarEjercicio(indiceActual)}
                      />
                    </Fila>

                    {/* Botón grande y claro de ayuda / técnica (igual que al agregar a rutina) */}
                    <Pressable
                      onPress={() =>
                        setFicha({
                          nombre: ejActual.nombre,
                          grupo: ejActual.grupo,
                          subgrupo: ejActual.subgrupo,
                          enfoque: ejActual.enfoque,
                          tipo: ejActual.tipo,
                          unidad: ejActual.unidad,
                          imagen: ejActual.imagen,
                          musculos: ejActual.musculos,
                          peso_corporal: ejActual.pesoCorporal,
                          instrucciones: ejActual.instrucciones,
                          cuidados: ejActual.cuidados,
                          variantes: ejActual.variantes,
                        })
                      }
                      style={({ pressed }) => ({
                        backgroundColor: c.acentoSuave,
                        borderRadius: 12,
                        paddingHorizontal: 14,
                        paddingVertical: 11,
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        opacity: pressed ? 0.78 : 1,
                      })}
                    >
                      <Fila gap={8} style={{ flex: 1 }}>
                        <Ionicons name="book-outline" size={20} color={c.acento} />
                        <View style={{ flex: 1 }}>
                          <Texto negrita color={c.acento}>
                            Cómo hacer este ejercicio
                          </Texto>
                          <Texto v="pequeno">
                            Ver músculo 3D, técnica, cuidados y variantes
                          </Texto>
                        </View>
                      </Fila>
                      <Ionicons name="chevron-forward" size={18} color={c.acento} />
                    </Pressable>
                  </Tarjeta>

                  {/* Tarjeta de Carga Progresiva (Doble Progresión) */}
                  {sugerenciaActual && (
                    <View
                      style={{
                        backgroundColor:
                          sugerenciaActual.tipo === 'subir_peso'
                            ? c.exito + '18'
                            : c.acento + '15',
                        borderRadius: 14,
                        padding: 14,
                        borderWidth: 1,
                        borderColor:
                          sugerenciaActual.tipo === 'subir_peso'
                            ? c.exito + '66'
                            : c.acento + '44',
                        gap: 10,
                      }}
                    >
                      <Fila gap={8}>
                        <Ionicons
                          name={
                            sugerenciaActual.tipo === 'subir_peso'
                              ? 'trophy'
                              : sugerenciaActual.tipo === 'subir_reps'
                                ? 'trending-up'
                                : 'flag-outline'
                          }
                          size={22}
                          color={sugerenciaActual.tipo === 'subir_peso' ? c.exito : c.acento}
                        />
                        <Texto
                          negrita
                          color={sugerenciaActual.tipo === 'subir_peso' ? c.exito : c.acento}
                          style={{ flex: 1, fontSize: f(15) }}
                        >
                          {sugerenciaActual.titulo}
                        </Texto>
                      </Fila>

                      <TextoEnriquecido
                        texto={sugerenciaActual.detalle}
                        colorVinieta={
                          sugerenciaActual.tipo === 'subir_peso' ? c.exito : c.acento
                        }
                      />

                      {ejActual.ultima && (
                        <Texto v="pequeno">
                          Última sesión ({fechaCorta(ejActual.ultima.fecha)}):{' '}
                          {ejActual.ultima.series
                            .map((x) =>
                              formatoSerieCorta(
                                x.kg,
                                x.reps,
                                ejActual.pesoCorporal,
                                ejActual.ultima!.unidad
                              )
                            )
                            .join('  ·  ')}
                        </Texto>
                      )}

                      {/* Caso tope alcanzado: el usuario decide si subir peso o mantener */}
                      {sugerenciaActual.tipo === 'subir_peso' &&
                        sugerenciaActual.pesoSugerido !== undefined &&
                        sugerenciaActual.repsReset !== undefined && (
                          ejActual.decisionProgresion === 'pendiente' ? (
                            <View style={{ gap: 8, marginTop: 2 }}>
                              <Boton
                                titulo={`Subir a ${formatoKg(sugerenciaActual.pesoSugerido)} kg × ${sugerenciaActual.repsReset} ${sufijoUnidad(ejActual.unidad)}`}
                                icono="arrow-up-circle"
                                onPress={() =>
                                  aplicarSubidaPeso(
                                    indiceActual,
                                    sugerenciaActual.pesoSugerido!,
                                    sugerenciaActual.repsReset!
                                  )
                                }
                              />
                              <Boton
                                titulo={
                                  sugerenciaActual.pesoActual > 0
                                    ? `Mantener ${formatoKg(sugerenciaActual.pesoActual)} kg esta semana`
                                    : 'Mantener peso corporal esta semana'
                                }
                                tipo="secundario"
                                compacto
                                onPress={() => mantenerPesoActual(indiceActual)}
                              />
                            </View>
                          ) : (
                            <Fila
                              style={{
                                justifyContent: 'space-between',
                                backgroundColor: c.superficie,
                                borderRadius: 10,
                                paddingHorizontal: 12,
                                paddingVertical: 8,
                              }}
                            >
                              <Fila gap={6} style={{ flex: 1 }}>
                                <Ionicons
                                  name="checkmark-circle"
                                  size={18}
                                  color={c.exito}
                                />
                                <Texto v="pequeno" negrita style={{ flex: 1 }}>
                                  {ejActual.decisionProgresion === 'subir'
                                    ? `Subida aplicada: ${formatoKg(sugerenciaActual.pesoSugerido)} kg × ${sugerenciaActual.repsReset}`
                                    : 'Manteniendo el peso de la semana pasada'}
                                </Texto>
                              </Fila>
                              <Pressable
                                onPress={() =>
                                  ejActual.decisionProgresion === 'subir'
                                    ? mantenerPesoActual(indiceActual)
                                    : aplicarSubidaPeso(
                                        indiceActual,
                                        sugerenciaActual.pesoSugerido!,
                                        sugerenciaActual.repsReset!
                                      )
                                }
                              >
                                <Texto v="pequeno" negrita color={c.acento}>
                                  Cambiar
                                </Texto>
                              </Pressable>
                            </Fila>
                          )
                        )}

                      {/* Caso sumar +1 rep: botón cómodo opcional para rellenar el objetivo */}
                      {sugerenciaActual.tipo === 'subir_reps' &&
                        sugerenciaActual.repsObjetivoPorSerie && (
                          <Pressable
                            onPress={() =>
                              rellenarMetaReps(
                                indiceActual,
                                sugerenciaActual.repsObjetivoPorSerie!
                              )
                            }
                            style={({ pressed }) => ({
                              alignSelf: 'flex-start',
                              backgroundColor: c.superficie,
                              borderWidth: 1,
                              borderColor: c.acento,
                              borderRadius: 10,
                              paddingHorizontal: 12,
                              paddingVertical: 7,
                              flexDirection: 'row',
                              alignItems: 'center',
                              gap: 6,
                              opacity: pressed ? 0.75 : 1,
                            })}
                          >
                            <Ionicons name="sparkles-outline" size={16} color={c.acento} />
                            <Texto v="pequeno" negrita color={c.acento}>
                              Rellenar meta sugerida en las series
                            </Texto>
                          </Pressable>
                        )}
                    </View>
                  )}

                  {/* Tarjeta principal de registro de series */}
                  <Tarjeta style={{ gap: 12 }}>
                    {/* Selector de unidad (Metros SOLO si el ejercicio permite metros) */}
                    <Fila style={{ justifyContent: 'space-between' }}>
                      <Texto v="pequeno" negrita>
                        Medir por:
                      </Texto>
                      <Fila gap={6}>
                        {UNIDADES.filter(
                          (u) =>
                            u.valor !== 'metros' ||
                            ejActual.permiteMetros ||
                            ejActual.unidad === 'metros'
                        ).map((u) => (
                          <Chip
                            key={u.valor}
                            texto={u.etiqueta}
                            activo={ejActual.unidad === u.valor}
                            onPress={() => cambiarUnidad(indiceActual, u.valor)}
                          />
                        ))}
                      </Fila>
                    </Fila>

                    {ejActual.pesoCorporal && (
                      <Fila
                        style={{
                          justifyContent: 'space-between',
                          backgroundColor: c.superficie2,
                          borderRadius: 10,
                          paddingHorizontal: 12,
                          paddingVertical: 6,
                        }}
                      >
                        <Texto v="pequeno">Agregar peso extra (lastre en kg)</Texto>
                        <Switch
                          value={ejActual.usaLastre}
                          onValueChange={(v) => toggleLastre(indiceActual, v)}
                          trackColor={{ false: c.borde, true: c.acentoSuave }}
                          thumbColor={ejActual.usaLastre ? c.acento : c.textoSec}
                        />
                      </Fila>
                    )}

                    {ejActual.unidad === 'tiempo' && (
                      <CronometroSerie
                        onAnotar={(seg) => anotarCronometro(indiceActual, seg)}
                      />
                    )}

                    {/* Encabezado de columnas */}
                    <Fila style={{ paddingHorizontal: 4 }}>
                      <Texto v="pequeno" style={{ width: 32, textAlign: 'center' }}>
                        #
                      </Texto>
                      {(!ejActual.pesoCorporal || ejActual.usaLastre) && (
                        <Texto v="pequeno" style={{ flex: 1, textAlign: 'center' }}>
                          {ejActual.pesoCorporal ? '+ Lastre (kg)' : 'Kilogramos (kg)'}
                        </Texto>
                      )}
                      <Texto v="pequeno" style={{ flex: 1, textAlign: 'center' }}>
                        {nombreColumnaUnidad(ejActual.unidad)}
                      </Texto>
                      <Texto v="pequeno" style={{ width: 42, textAlign: 'center' }}>
                        Listo
                      </Texto>
                      <View style={{ width: 28 }} />
                    </Fila>

                    {/* Filas de series */}
                    {ejActual.series.map((s, sIdx) => (
                      <View
                        key={s.idKey}
                        style={{
                          backgroundColor: s.hecha ? c.exito + '16' : 'transparent',
                          borderRadius: 12,
                          paddingVertical: 4,
                          paddingHorizontal: 2,
                        }}
                      >
                        <Fila gap={8}>
                          <View
                            style={{
                              width: 30,
                              height: 30,
                              borderRadius: 15,
                              backgroundColor: s.hecha ? c.exito : c.superficie2,
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <Texto
                              negrita
                              v="pequeno"
                              color={s.hecha ? '#FFFFFF' : c.texto}
                            >
                              {sIdx + 1}
                            </Texto>
                          </View>

                          {(!ejActual.pesoCorporal || ejActual.usaLastre) && (
                            <TextInput
                              value={s.kg}
                              onChangeText={(v) => cambiarSerie(indiceActual, sIdx, 'kg', v)}
                              keyboardType="decimal-pad"
                              placeholder={ejActual.pesoCorporal ? '+0' : '0'}
                              placeholderTextColor={c.textoSec}
                              style={{
                                flex: 1,
                                backgroundColor: c.superficie2,
                                color: c.texto,
                                borderRadius: 12,
                                paddingVertical: 11,
                                paddingHorizontal: 10,
                                textAlign: 'center',
                                fontSize: f(16),
                                fontWeight: '700',
                              }}
                            />
                          )}

                          <TextInput
                            value={s.reps}
                            onChangeText={(v) => cambiarSerie(indiceActual, sIdx, 'reps', v)}
                            keyboardType="number-pad"
                            placeholder="0"
                            placeholderTextColor={c.textoSec}
                            style={{
                              flex: 1,
                              backgroundColor: c.superficie2,
                              color: c.texto,
                              borderRadius: 12,
                              paddingVertical: 11,
                              paddingHorizontal: 10,
                              textAlign: 'center',
                              fontSize: f(16),
                              fontWeight: '700',
                            }}
                          />

                          <Pressable
                            onPress={() => toggleSerieHecha(indiceActual, sIdx)}
                            accessibilityLabel={`Marcar serie ${sIdx + 1}`}
                            style={({ pressed }) => ({
                              width: 42,
                              height: 42,
                              borderRadius: 12,
                              backgroundColor: s.hecha ? c.exito : c.superficie2,
                              borderWidth: s.hecha ? 0 : 1,
                              borderColor: c.borde,
                              alignItems: 'center',
                              justifyContent: 'center',
                              opacity: pressed ? 0.75 : 1,
                            })}
                          >
                            <Ionicons
                              name="checkmark"
                              size={22}
                              color={s.hecha ? '#FFFFFF' : c.textoSec}
                            />
                          </Pressable>

                          <Pressable
                            onPress={() => quitarSerie(indiceActual, sIdx)}
                            disabled={ejActual.series.length <= 1}
                            hitSlop={8}
                            style={{ width: 28, alignItems: 'center' }}
                          >
                            <Ionicons
                              name="close-circle-outline"
                              size={20}
                              color={ejActual.series.length <= 1 ? c.borde : c.textoSec}
                            />
                          </Pressable>
                        </Fila>
                      </View>
                    ))}

                    <Boton
                      titulo="Agregar serie"
                      icono="add"
                      tipo="secundario"
                      compacto
                      onPress={() => agregarSerie(indiceActual)}
                    />
                  </Tarjeta>

                  {/* Botón grande y cómodo para abrir el Temporizador de Descanso */}
                  {descActual && (
                    <Tarjeta style={{ gap: 10 }}>
                      <Fila style={{ justifyContent: 'space-between' }}>
                        <View style={{ flex: 1, gap: 2 }}>
                          <Texto negrita>Descanso entre series</Texto>
                          <Texto v="pequeno">
                            Sugerido ({descActual.etiquetaObjetivo}): {descActual.rangoTexto}
                          </Texto>
                        </View>
                        <Ionicons name="timer-outline" size={24} color={c.acento} />
                      </Fila>

                      <Pressable
                        onPress={() =>
                          setDescansoActivo({
                            key: Date.now(),
                            segundos: descActual.segundosDefecto,
                            etiqueta: ejActual.nombre,
                            rangoTexto: descActual.rangoTexto,
                            objetivoTexto: descActual.etiquetaObjetivo,
                          })
                        }
                        style={({ pressed }) => ({
                          backgroundColor: c.acentoSuave,
                          borderWidth: 1.5,
                          borderColor: c.acento,
                          borderRadius: 14,
                          paddingVertical: 14,
                          paddingHorizontal: 16,
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 10,
                          opacity: pressed ? 0.8 : 1,
                        })}
                      >
                        <Ionicons name="timer" size={22} color={c.acento} />
                        <Texto negrita color={c.acento} style={{ fontSize: f(16) }}>
                          Iniciar temporizador ({formatoReloj(descActual.segundosDefecto)})
                        </Texto>
                      </Pressable>
                    </Tarjeta>
                  )}
                </>
              ) : null}
            </ScrollView>

            {/* Barra inferior fija de navegación (con margen seguro para botones de Android) */}
            {ejercicios.length > 0 && (
              <View
                style={{
                  backgroundColor: c.superficie,
                  borderTopWidth: StyleSheet.hairlineWidth,
                  borderTopColor: c.borde,
                  paddingHorizontal: 16,
                  paddingTop: 12,
                  paddingBottom: bottomInset,
                }}
              >
                <Fila gap={10}>
                  <Pressable
                    disabled={indiceActual === 0}
                    onPress={() => irAEjercicio(indiceActual - 1)}
                    style={({ pressed }) => ({
                      flex: 1,
                      minHeight: 50,
                      borderRadius: 14,
                      backgroundColor: c.superficie2,
                      borderWidth: StyleSheet.hairlineWidth,
                      borderColor: c.borde,
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      opacity: indiceActual === 0 ? 0.4 : pressed ? 0.75 : 1,
                    })}
                  >
                    <Ionicons name="arrow-back" size={19} color={c.texto} />
                    <Texto negrita>Anterior</Texto>
                  </Pressable>

                  {indiceActual < ejercicios.length - 1 ? (
                    <Pressable
                      onPress={() => irAEjercicio(indiceActual + 1)}
                      style={({ pressed }) => ({
                        flex: 1.5,
                        minHeight: 50,
                        borderRadius: 14,
                        backgroundColor: c.acento,
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                        opacity: pressed ? 0.85 : 1,
                      })}
                    >
                      <Texto negrita color={c.sobreAcento} style={{ fontSize: f(15) }}>
                        Siguiente ejercicio
                      </Texto>
                      <Ionicons name="arrow-forward" size={19} color={c.sobreAcento} />
                    </Pressable>
                  ) : (
                    <Pressable
                      onPress={abrirResumen}
                      style={({ pressed }) => ({
                        flex: 1.5,
                        minHeight: 50,
                        borderRadius: 14,
                        backgroundColor: c.exito,
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                        opacity: pressed ? 0.85 : 1,
                      })}
                    >
                      <Ionicons name="checkmark-done" size={20} color="#FFFFFF" />
                      <Texto negrita color="#FFFFFF" style={{ fontSize: f(15) }}>
                        Finalizar y ver resumen
                      </Texto>
                    </Pressable>
                  )}
                </Fila>
              </View>
            )}
          </>
        ) : (
          /* ================= PASO 2: RESUMEN FINAL DEL DÍA ================= */
          <>
            <ScrollView
              ref={scrollRef}
              style={{ flex: 1 }}
              contentContainerStyle={{ padding: 16, paddingBottom: 28, gap: 14 }}
              keyboardShouldPersistTaps="handled"
            >
              {/* Encabezado resumen */}
              <Tarjeta
                style={{
                  gap: 12,
                  borderColor: c.exito + '66',
                  borderWidth: 1,
                }}
              >
                <Fila gap={10}>
                  <View
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 22,
                      backgroundColor: c.exito + '22',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Ionicons name="trophy" size={24} color={c.exito} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Texto v="subtitulo">Resumen de hoy</Texto>
                    <Texto v="pequeno">Fecha: {fechaCorta(fecha)}</Texto>
                  </View>
                </Fila>

                <Fila gap={8}>
                  <View
                    style={{
                      flex: 1,
                      backgroundColor: c.superficie2,
                      borderRadius: 12,
                      padding: 10,
                      alignItems: 'center',
                    }}
                  >
                    <Texto v="subtitulo" color={c.acento}>
                      {resumenDatos.realizados.length}
                    </Texto>
                    <Texto v="pequeno">Ejercicios</Texto>
                  </View>
                  <View
                    style={{
                      flex: 1,
                      backgroundColor: c.superficie2,
                      borderRadius: 12,
                      padding: 10,
                      alignItems: 'center',
                    }}
                  >
                    <Texto v="subtitulo" color={c.acento}>
                      {resumenDatos.totalSeries}
                    </Texto>
                    <Texto v="pequeno">Series</Texto>
                  </View>
                  <View
                    style={{
                      flex: 1,
                      backgroundColor: c.superficie2,
                      borderRadius: 12,
                      padding: 10,
                      alignItems: 'center',
                    }}
                  >
                    <Texto v="subtitulo" color={c.exito}>
                      {resumenDatos.totalMejoras}
                    </Texto>
                    <Texto v="pequeno">Mejoras</Texto>
                  </View>
                </Fila>

                <Entrada
                  etiqueta="Nombre de la sesión"
                  value={nombre}
                  onChangeText={setNombre}
                  placeholder="Ej: Pecho y Tríceps"
                />
                <Entrada
                  etiqueta="Notas del día (opcional)"
                  value={notas}
                  onChangeText={setNotas}
                  placeholder="Cómo te sentiste, sensaciones, molestias..."
                />
              </Tarjeta>

              <Texto v="subtitulo">Detalle realizado</Texto>

              {resumenDatos.realizados.length === 0 ? (
                <Vacio
                  icono="alert-circle-outline"
                  titulo="No hay series completas"
                  texto="Vuelve a editar y anota al menos una serie para poder guardar este entrenamiento."
                />
              ) : (
                resumenDatos.realizados.map(({ ej, idx, validas, comp }) => {
                  const colorComp =
                    comp?.tipo === 'mejora'
                      ? c.exito
                      : comp?.tipo === 'nuevo'
                        ? c.acento
                        : c.textoSec;
                  return (
                    <Tarjeta
                      key={`${ej.ejercicioId}_${idx}`}
                      onPress={() => irAEjercicio(idx)}
                      style={{ gap: 8 }}
                    >
                      <Fila style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <View style={{ flex: 1, gap: 4 }}>
                          <Texto negrita>{ej.nombre}</Texto>
                          <Fila gap={6} style={{ flexWrap: 'wrap' }}>
                            <Etiqueta texto={ej.grupo} />
                            {ej.subgrupo ? (
                              <Etiqueta texto={ej.subgrupo} color={colorSub} />
                            ) : null}
                            {comp && <Etiqueta texto={comp.texto} color={colorComp} />}
                          </Fila>
                        </View>
                        <Texto v="pequeno" color={c.acento} negrita>
                          Editar
                        </Texto>
                      </Fila>

                      <View style={{ gap: 4, paddingTop: 2 }}>
                        {validas.map((s, sIdx) => (
                          <Fila
                            key={sIdx}
                            style={{
                              justifyContent: 'space-between',
                              backgroundColor: c.superficie2,
                              borderRadius: 8,
                              paddingHorizontal: 10,
                              paddingVertical: 6,
                            }}
                          >
                            <Texto v="pequeno">Serie {sIdx + 1}</Texto>
                            <Texto v="sec" negrita>
                              {formatoSerieCorta(s.kg, s.reps, ej.pesoCorporal, ej.unidad)}
                            </Texto>
                          </Fila>
                        ))}
                      </View>
                    </Tarjeta>
                  );
                })
              )}

              {resumenDatos.omitidos.length > 0 && (
                <Tarjeta style={{ gap: 6 }}>
                  <Texto v="pequeno" negrita>
                    Sin series anotadas ({resumenDatos.omitidos.length} · no se guardarán):
                  </Texto>
                  {resumenDatos.omitidos.map(({ ej, idx }) => (
                    <Pressable key={`${ej.ejercicioId}_${idx}`} onPress={() => irAEjercicio(idx)}>
                      <Fila style={{ justifyContent: 'space-between', paddingVertical: 4 }}>
                        <Texto v="sec">{ej.nombre}</Texto>
                        <Texto v="pequeno" color={c.acento}>
                          Completar →
                        </Texto>
                      </Fila>
                    </Pressable>
                  ))}
                </Tarjeta>
              )}
            </ScrollView>

            {/* Footer fijo del resumen con safe area */}
            <View
              style={{
                backgroundColor: c.superficie,
                borderTopWidth: StyleSheet.hairlineWidth,
                borderTopColor: c.borde,
                paddingHorizontal: 16,
                paddingTop: 12,
                paddingBottom: bottomInset,
              }}
            >
              <Fila gap={10}>
                <Boton
                  titulo="Volver a editar"
                  icono="arrow-back"
                  tipo="secundario"
                  onPress={() => setPaso('ejercicios')}
                  style={{ flex: 1 }}
                />
                <Boton
                  titulo={sesionIdParam ? 'Guardar cambios' : 'Guardar entrenamiento'}
                  icono="checkmark"
                  onPress={onGuardar}
                  cargando={guardando}
                  style={{ flex: 1.4 }}
                />
              </Fila>
            </View>
          </>
        )}

        {/* Modal de lista rápida de ejercicios del día */}
        <Modal
          visible={modalLista}
          animationType="slide"
          statusBarTranslucent={false}
          onRequestClose={() => setModalLista(false)}
        >
          <View style={{ flex: 1, backgroundColor: c.fondo, paddingTop: topModalInset }}>
            <Fila
              style={{
                paddingHorizontal: 16,
                justifyContent: 'space-between',
                marginBottom: 12,
              }}
            >
              <View>
                <Texto v="subtitulo">Ejercicios de hoy</Texto>
                <Texto v="pequeno">Toca cualquiera para ir directo a ese ejercicio</Texto>
              </View>
              <Pressable onPress={() => setModalLista(false)} hitSlop={10}>
                <Ionicons name="close" size={26} color={c.texto} />
              </Pressable>
            </Fila>

            <ScrollView
              contentContainerStyle={{
                paddingHorizontal: 16,
                paddingBottom: bottomInset + 20,
                gap: 8,
              }}
            >
              {ejercicios.map((e, i) => {
                const validas = extraerSeriesValidas(e).length;
                const hechas = e.series.filter((s) => s.hecha).length;
                const esActual = i === indiceActual && paso === 'ejercicios';
                return (
                  <Tarjeta
                    key={`${e.ejercicioId}_${i}`}
                    onPress={() => irAEjercicio(i)}
                    style={{
                      borderColor: esActual ? c.acento : c.borde,
                      borderWidth: esActual ? 1.5 : StyleSheet.hairlineWidth,
                    }}
                  >
                    <Fila style={{ justifyContent: 'space-between' }}>
                      <Fila gap={10} style={{ flex: 1 }}>
                        <View
                          style={{
                            width: 30,
                            height: 30,
                            borderRadius: 15,
                            backgroundColor:
                              hechas === e.series.length && e.series.length > 0
                                ? c.exito
                                : esActual
                                  ? c.acento
                                  : c.superficie2,
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Texto
                            v="pequeno"
                            negrita
                            color={
                              (hechas === e.series.length && e.series.length > 0) || esActual
                                ? '#FFFFFF'
                                : c.texto
                            }
                          >
                            {i + 1}
                          </Texto>
                        </View>
                        <View style={{ flex: 1, gap: 2 }}>
                          <Texto negrita numberOfLines={1}>
                            {e.nombre}
                          </Texto>
                          <Texto v="pequeno">
                            {e.grupo} · {validas} series · rango{' '}
                            {formatearRango(e.repsMin, e.repsMax)} {sufijoUnidad(e.unidad)}
                          </Texto>
                        </View>
                      </Fila>
                      <Ionicons
                        name={esActual ? 'play-circle' : 'chevron-forward'}
                        size={20}
                        color={esActual ? c.acento : c.textoSec}
                      />
                    </Fila>
                  </Tarjeta>
                );
              })}

              <View style={{ gap: 10, marginTop: 8 }}>
                <Boton
                  titulo="Agregar otro ejercicio"
                  icono="add-circle-outline"
                  tipo="secundario"
                  onPress={() => {
                    setModalLista(false);
                    setModalEj(true);
                  }}
                />
                {ejercicios.length > 0 && (
                  <Boton
                    titulo="Ir al resumen y finalizar"
                    icono="checkmark-done"
                    onPress={abrirResumen}
                  />
                )}
              </View>
            </ScrollView>
          </View>
        </Modal>

        <SelectorEjercicio
          visible={modalEj}
          onCerrar={() => setModalEj(false)}
          onElegir={agregarEjercicio}
          excluidos={ejercicios.map((e) => e.ejercicioId)}
        />

        <FichaEjercicio
          ejercicio={ficha}
          objetivo={perfil.objetivo}
          onCerrar={() => setFicha(null)}
        />
      </View>
    </>
  );
}
