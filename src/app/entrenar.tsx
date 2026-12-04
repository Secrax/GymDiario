import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Switch, TextInput, View } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import Ionicons from '@expo/vector-icons/Ionicons';
import type { UnidadEjercicio } from '@/db/catalogo';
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
} from '@/db/repo';
import { DIAS, fechaCorta, hoyISO } from '@/utils/fecha';
import { PERFIL_DEFECTO, type PerfilEntrenamiento } from '@/utils/analisisRutina';
import { descansoRecomendado, formatoReloj } from '@/utils/descanso';
import {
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

interface SerieForm {
  idKey: string;
  kg: string;
  reps: string;
}

interface EjercicioForm {
  ejercicioId: number;
  nombre: string;
  grupo: string;
  subgrupo: string;
  enfoque: string;
  tipo: string;
  unidad: UnidadEjercicio;
  imagen: string;
  musculos: string;
  pesoCorporal: boolean;
  usaLastre: boolean;
  instrucciones: string;
  cuidados: string;
  variantes: string;
  objetivo?: string;
  anterior?: string | null;
  series: SerieForm[];
}

const UNIDADES: { valor: UnidadEjercicio; etiqueta: string }[] = [
  { valor: 'reps', etiqueta: 'Reps' },
  { valor: 'tiempo', etiqueta: 'Seg' },
  { valor: 'metros', etiqueta: 'Metros' },
];

let seq = 1;
const nuevaSerie = (kg = '', reps = ''): SerieForm => ({ idKey: `s_${seq++}`, kg, reps });

export default function EntrenarScreen() {
  const params = useLocalSearchParams<{ dia?: string; sesionId?: string }>();
  const diaParam = params.dia ? Number(params.dia) : null;
  const sesionIdParam = params.sesionId ? Number(params.sesionId) : null;

  const db = useSQLiteContext();
  const { c, f, oscuro } = useTema();
  const colorSub = oscuro ? '#90CAF9' : '#1565C0';

  const [fecha, setFecha] = useState(hoyISO());
  const [nombre, setNombre] = useState('');
  const [notas, setNotas] = useState('');
  const [diaAsociado, setDiaAsociado] = useState<number | null>(diaParam);
  const [perfil, setPerfil] = useState<PerfilEntrenamiento>(PERFIL_DEFECTO);
  const [ejercicios, setEjercicios] = useState<EjercicioForm[]>([]);
  const [modalEj, setModalEj] = useState(false);
  const [ficha, setFicha] = useState<DatosFichaEjercicio | null>(null);
  const [descansoActivo, setDescansoActivo] = useState<{
    key: number;
    segundos: number;
    etiqueta: string;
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

        const mapa = new Map<number, EjercicioForm>();
        for (const s of sers) {
          const esCorp = s.peso_corporal === 1;
          const u = normalizarUnidad(s.unidad);
          if (!mapa.has(s.ejercicio_id)) {
            const ult = await ultimasSeries(db, s.ejercicio_id, sesionIdParam);
            mapa.set(s.ejercicio_id, {
              ejercicioId: s.ejercicio_id,
              nombre: s.nombre,
              grupo: s.grupo,
              subgrupo: s.subgrupo,
              enfoque: s.enfoque,
              tipo: s.tipo,
              unidad: u,
              imagen: s.imagen,
              musculos: s.musculos,
              pesoCorporal: esCorp,
              usaLastre: false,
              instrucciones: s.instrucciones,
              cuidados: s.cuidados,
              variantes: s.variantes,
              anterior: ult
                ? `${fechaCorta(ult.fecha)}: ${ult.series
                    .map((x) => formatoSerieCorta(x.kg, x.reps, esCorp, ult.unidad))
                    .join(', ')}`
                : null,
              series: [],
            });
          }
          const entry = mapa.get(s.ejercicio_id)!;
          if (esCorp && s.kg > 0) entry.usaLastre = true;
          entry.series.push(
            nuevaSerie(esCorp && s.kg === 0 ? '' : numATexto(s.kg), String(s.reps))
          );
        }
        setEjercicios(Array.from(mapa.values()));
      } else if (diaParam) {
        const [d, rut] = await Promise.all([obtenerDia(db, diaParam), listarRutinaDia(db, diaParam)]);
        if (cancelado) return;
        setNombre(d?.nombre || `Rutina de ${DIAS[diaParam - 1]}`);
        setDiaAsociado(diaParam);

        const lista: EjercicioForm[] = [];
        for (const r of rut) {
          const esCorp = r.peso_corporal === 1;
          const u = normalizarUnidad(r.unidad);
          const ult = await ultimasSeries(db, r.ejercicio_id);
          const detalleRutina = parseSeriesDetalle(r.series_detalle);
          const fuente = detalleRutina.length > 0 ? detalleRutina : ult?.series ?? [];
          const count = Math.max(1, fuente.length || r.series_obj);
          const usaLastre = esCorp && fuente.some((x) => x.kg > 0);
          const repBase = String(parseInt(r.reps_obj, 10) || '');
          const kgBase = r.kg_obj !== null && !(esCorp && r.kg_obj === 0) ? numATexto(r.kg_obj) : '';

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
            imagen: r.imagen,
            musculos: r.musculos,
            pesoCorporal: esCorp,
            usaLastre: usaLastre || (esCorp && (r.kg_obj ?? 0) > 0),
            instrucciones: r.instrucciones,
            cuidados: r.cuidados,
            variantes: r.variantes,
            objetivo: `${r.series_obj}×${r.reps_obj} ${sufijoUnidad(u)}`,
            anterior: ult
              ? `${fechaCorta(ult.fecha)}: ${ult.series
                  .map((x) => formatoSerieCorta(x.kg, x.reps, esCorp, ult.unidad))
                  .join(', ')}`
              : null,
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

  const agregarEjercicio = async (ej: Ejercicio) => {
    setModalEj(false);
    const esCorp = ej.peso_corporal === 1;
    const u = normalizarUnidad(ej.unidad);
    const ult = await ultimasSeries(db, ej.id, sesionIdParam);
    const usaLastre = esCorp && !!ult?.series.some((x) => x.kg > 0);
    const seriesInit =
      ult && ult.series.length > 0
        ? ult.series.map((x) => nuevaSerie(esCorp && x.kg === 0 ? '' : numATexto(x.kg), String(x.reps)))
        : [nuevaSerie(), nuevaSerie(), nuevaSerie()];

    setEjercicios((prev) => [
      ...prev,
      {
        ejercicioId: ej.id,
        nombre: ej.nombre,
        grupo: ej.grupo,
        subgrupo: ej.subgrupo,
        enfoque: ej.enfoque,
        tipo: ej.tipo,
        unidad: ult?.unidad ?? u,
        imagen: ej.imagen,
        musculos: ej.musculos,
        pesoCorporal: esCorp,
        usaLastre,
        instrucciones: ej.instrucciones,
        cuidados: ej.cuidados,
        variantes: ej.variantes,
        anterior: ult
          ? `${fechaCorta(ult.fecha)}: ${ult.series
              .map((x) => formatoSerieCorta(x.kg, x.reps, esCorp, ult.unidad))
              .join(', ')}`
          : null,
        series: seriesInit,
      },
    ]);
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

  const cambiarUnidad = (ejIdx: number, unidad: UnidadEjercicio) => {
    setEjercicios((prev) => prev.map((ej, i) => (i === ejIdx ? { ...ej, unidad } : ej)));
  };

  const anotarCronometro = (ejIdx: number, segundos: number) => {
    setEjercicios((prev) =>
      prev.map((ej, i) => {
        if (i !== ejIdx) return ej;
        const idxVacio = ej.series.findIndex((s) => s.reps.trim() === '');
        if (idxVacio >= 0) {
          return {
            ...ej,
            series: ej.series.map((s, j) => (j === idxVacio ? { ...s, reps: String(segundos) } : s)),
          };
        }
        const ult = ej.series[ej.series.length - 1];
        return {
          ...ej,
          series: [...ej.series, nuevaSerie(ult?.kg ?? '', String(segundos))],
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
        return { ...ej, series: [...ej.series, nuevaSerie(ultima?.kg ?? '', ultima?.reps ?? '')] };
      })
    );
  };

  const quitarSerie = (ejIdx: number, sIdx: number) => {
    setEjercicios((prev) =>
      prev.map((ej, i) =>
        i !== ejIdx ? ej : { ...ej, series: ej.series.filter((_, j) => j !== sIdx) }
      )
    );
  };

  const quitarEjercicio = (ejIdx: number) => {
    Alert.alert('Quitar ejercicio', `¿Quitar "${ejercicios[ejIdx].nombre}" de este entrenamiento?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Quitar',
        style: 'destructive',
        onPress: () => setEjercicios((prev) => prev.filter((_, i) => i !== ejIdx)),
      },
    ]);
  };

  const onGuardar = async () => {
    const ejerciciosValidos = ejercicios
      .map((ej) => ({
        ejercicioId: ej.ejercicioId,
        unidad: ej.unidad,
        series: ej.series
          .map((s) => {
            const reps = parseInt(s.reps.trim(), 10);
            const kgTexto = s.kg.trim();
            const kg =
              ej.pesoCorporal && (!ej.usaLastre || kgTexto === '') ? 0 : parseNum(kgTexto);
            return { kg, reps };
          })
          .filter((s) => !Number.isNaN(s.reps) && s.reps > 0 && !Number.isNaN(s.kg) && s.kg >= 0),
      }))
      .filter((ej) => ej.series.length > 0);

    if (ejerciciosValidos.length === 0) {
      Alert.alert(
        'Sin series registradas',
        'Anota al menos una serie válida con repeticiones, tiempo o metros (y kilogramos si corresponde).'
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

  let seriesCompletas = 0;
  for (const ej of ejercicios) {
    for (const s of ej.series) {
      const reps = parseInt(s.reps.trim(), 10);
      const kgTexto = s.kg.trim();
      const kg = ej.pesoCorporal && (!ej.usaLastre || kgTexto === '') ? 0 : parseNum(kgTexto);
      if (!Number.isNaN(kg) && kg >= 0 && !Number.isNaN(reps) && reps > 0) {
        seriesCompletas++;
      }
    }
  }

  return (
    <>
      <Stack.Screen
        options={{ title: sesionIdParam ? 'Editar entrenamiento' : 'Entrenamiento' }}
      />
      <View style={{ flex: 1, backgroundColor: c.fondo }}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: 16, paddingBottom: 48, gap: 12 }}
          keyboardShouldPersistTaps="handled"
        >
          <Tarjeta style={{ gap: 10 }}>
            <Fila style={{ justifyContent: 'space-between' }}>
              <Texto v="pequeno">FECHA: {fechaCorta(fecha)}</Texto>
              <Texto v="pequeno" color={c.acento} negrita>
                {ejercicios.length} ejercicios · {seriesCompletas} series
              </Texto>
            </Fila>
            <Entrada
              etiqueta="Nombre del entrenamiento"
              value={nombre}
              onChangeText={setNombre}
              placeholder="Ej: Pecho y Tríceps"
            />
            <Entrada
              etiqueta="Notas (opcional)"
              value={notas}
              onChangeText={setNotas}
              placeholder="Cómo te sentiste, molestias, etc."
            />
          </Tarjeta>

          {!cargando && ejercicios.length === 0 ? (
            <Vacio
              icono="barbell-outline"
              titulo="Sin ejercicios todavía"
              texto="Toca 'Agregar ejercicio' para empezar a registrar tus series."
            />
          ) : (
            ejercicios.map((ej, ejIdx) => {
              const desc = descansoRecomendado(perfil.objetivo, ej.tipo);
              return (
                <Tarjeta key={`${ej.ejercicioId}_${ejIdx}`} style={{ gap: 10 }}>
                  <Fila style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <View style={{ flex: 1, gap: 4 }}>
                      <Texto v="subtitulo">{ej.nombre}</Texto>
                      <Fila gap={6} style={{ flexWrap: 'wrap' }}>
                        <Etiqueta texto={ej.grupo} />
                        {ej.subgrupo ? <Etiqueta texto={ej.subgrupo} color={colorSub} /> : null}
                        {ej.pesoCorporal && <Etiqueta texto="Peso corporal" color={c.exito} />}
                        {ej.objetivo ? <Texto v="pequeno">Obj: {ej.objetivo}</Texto> : null}
                      </Fila>
                      {ej.anterior ? (
                        <Texto v="pequeno" color={c.acento}>
                          Última vez ({ej.anterior})
                        </Texto>
                      ) : null}
                    </View>
                    <Fila gap={0}>
                      <BotonIcono
                        icono="information-circle-outline"
                        etiqueta="Ver técnica"
                        color={c.acento}
                        onPress={() =>
                          setFicha({
                            nombre: ej.nombre,
                            grupo: ej.grupo,
                            subgrupo: ej.subgrupo,
                            enfoque: ej.enfoque,
                            tipo: ej.tipo,
                            unidad: ej.unidad,
                            imagen: ej.imagen,
                            musculos: ej.musculos,
                            peso_corporal: ej.pesoCorporal,
                            instrucciones: ej.instrucciones,
                            cuidados: ej.cuidados,
                            variantes: ej.variantes,
                          })
                        }
                      />
                      <BotonIcono
                        icono="trash-outline"
                        etiqueta="Quitar ejercicio"
                        color={c.peligro}
                        onPress={() => quitarEjercicio(ejIdx)}
                      />
                    </Fila>
                  </Fila>

                  {/* Selector rápido de unidad (Reps / Seg / Metros) */}
                  <Fila style={{ justifyContent: 'space-between' }}>
                    <Texto v="pequeno">Medir por:</Texto>
                    <Fila gap={6}>
                      {UNIDADES.map((u) => (
                        <Chip
                          key={u.valor}
                          texto={u.etiqueta}
                          activo={ej.unidad === u.valor}
                          onPress={() => cambiarUnidad(ejIdx, u.valor)}
                        />
                      ))}
                    </Fila>
                  </Fila>

                  {ej.pesoCorporal && (
                    <Fila
                      style={{
                        justifyContent: 'space-between',
                        backgroundColor: c.superficie2,
                        borderRadius: 10,
                        paddingHorizontal: 10,
                        paddingVertical: 6,
                      }}
                    >
                      <Texto v="pequeno">Agregar peso extra (lastre en kg)</Texto>
                      <Switch
                        value={ej.usaLastre}
                        onValueChange={(v) => toggleLastre(ejIdx, v)}
                        trackColor={{ false: c.borde, true: c.acentoSuave }}
                        thumbColor={ej.usaLastre ? c.acento : c.textoSec}
                      />
                    </Fila>
                  )}

                  {ej.unidad === 'tiempo' && (
                    <CronometroSerie onAnotar={(seg) => anotarCronometro(ejIdx, seg)} />
                  )}

                  <Fila style={{ paddingHorizontal: 4 }}>
                    <Texto v="pequeno" style={{ width: 34 }}>
                      Serie
                    </Texto>
                    {(!ej.pesoCorporal || ej.usaLastre) && (
                      <Texto v="pequeno" style={{ flex: 1, textAlign: 'center' }}>
                        {ej.pesoCorporal ? '+ Lastre (kg)' : 'Kilogramos (kg)'}
                      </Texto>
                    )}
                    <Texto v="pequeno" style={{ flex: 1, textAlign: 'center' }}>
                      {nombreColumnaUnidad(ej.unidad)}
                    </Texto>
                    <View style={{ width: 34 }} />
                  </Fila>

                  {ej.series.map((s, sIdx) => (
                    <Fila key={s.idKey} gap={8}>
                      <Texto negrita style={{ width: 34, textAlign: 'center' }}>
                        {sIdx + 1}
                      </Texto>
                      {(!ej.pesoCorporal || ej.usaLastre) && (
                        <TextInput
                          value={s.kg}
                          onChangeText={(v) => cambiarSerie(ejIdx, sIdx, 'kg', v)}
                          keyboardType="decimal-pad"
                          placeholder={ej.pesoCorporal ? '+0' : '0'}
                          placeholderTextColor={c.textoSec}
                          style={{
                            flex: 1,
                            backgroundColor: c.superficie2,
                            color: c.texto,
                            borderRadius: 10,
                            paddingVertical: 9,
                            paddingHorizontal: 10,
                            textAlign: 'center',
                            fontSize: f(15),
                            fontWeight: '600',
                          }}
                        />
                      )}
                      <TextInput
                        value={s.reps}
                        onChangeText={(v) => cambiarSerie(ejIdx, sIdx, 'reps', v)}
                        keyboardType="number-pad"
                        placeholder="0"
                        placeholderTextColor={c.textoSec}
                        style={{
                          flex: 1,
                          backgroundColor: c.superficie2,
                          color: c.texto,
                          borderRadius: 10,
                          paddingVertical: 9,
                          paddingHorizontal: 10,
                          textAlign: 'center',
                          fontSize: f(15),
                          fontWeight: '600',
                        }}
                      />
                      <BotonIcono
                        icono="close-circle-outline"
                        etiqueta="Quitar serie"
                        tam={20}
                        onPress={() => quitarSerie(ejIdx, sIdx)}
                      />
                    </Fila>
                  ))}

                  <Boton
                    titulo="Agregar serie"
                    icono="add"
                    tipo="secundario"
                    compacto
                    onPress={() => agregarSerie(ejIdx)}
                  />

                  {/* Descanso recomendado debajo del ejercicio + botón rápido de temporizador */}
                  <View
                    style={{
                      backgroundColor: c.superficie2,
                      borderRadius: 10,
                      paddingHorizontal: 10,
                      paddingVertical: 8,
                    }}
                  >
                    <Fila style={{ justifyContent: 'space-between' }}>
                      <View style={{ flex: 1, paddingRight: 8 }}>
                        <Texto v="pequeno" negrita>
                          Descanso ({desc.etiquetaObjetivo}): {desc.rangoTexto}
                        </Texto>
                      </View>
                      <Pressable
                        onPress={() =>
                          setDescansoActivo({
                            key: Date.now(),
                            segundos: desc.segundosDefecto,
                            etiqueta: ej.nombre,
                          })
                        }
                        style={{
                          backgroundColor: c.acentoSuave,
                          paddingHorizontal: 10,
                          paddingVertical: 5,
                          borderRadius: 8,
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: 4,
                        }}
                      >
                        <Ionicons name="timer-outline" size={15} color={c.acento} />
                        <Texto v="pequeno" negrita color={c.acento}>
                          {formatoReloj(desc.segundosDefecto)}
                        </Texto>
                      </Pressable>
                    </Fila>
                  </View>
                </Tarjeta>
              );
            })
          )}

          <Boton
            titulo="Agregar ejercicio"
            icono="add-circle-outline"
            tipo="secundario"
            onPress={() => setModalEj(true)}
          />

          <Boton
            titulo={sesionIdParam ? 'Guardar cambios' : 'Guardar entrenamiento'}
            icono="checkmark"
            onPress={onGuardar}
            cargando={guardando}
          />
        </ScrollView>

        {descansoActivo && (
          <TemporizadorDescanso
            key={descansoActivo.key}
            segundosIniciales={descansoActivo.segundos}
            etiqueta={descansoActivo.etiqueta}
            onCerrar={() => setDescansoActivo(null)}
          />
        )}

        <SelectorEjercicio
          visible={modalEj}
          onCerrar={() => setModalEj(false)}
          onElegir={agregarEjercicio}
          excluidos={ejercicios.map((e) => e.ejercicioId)}
        />

        <FichaEjercicio ejercicio={ficha} objetivo={perfil.objetivo} onCerrar={() => setFicha(null)} />
      </View>
    </>
  );
}
