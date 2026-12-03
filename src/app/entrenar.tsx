import { useEffect, useState } from 'react';
import { Alert, TextInput, View } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import {
  guardarSesion,
  listarRutinaDia,
  obtenerDia,
  obtenerSesion,
  seriesDeSesion,
  ultimasSeries,
  type Ejercicio,
} from '@/db/repo';
import { DIAS, fechaCorta, hoyISO } from '@/utils/fecha';
import { formatoKg, numATexto, parseNum } from '@/utils/numeros';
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

interface SerieForm {
  idKey: string;
  kg: string;
  reps: string;
}

interface EjercicioForm {
  ejercicioId: number;
  nombre: string;
  grupo: string;
  objetivo?: string;
  anterior?: string | null;
  series: SerieForm[];
}

let seq = 1;
const nuevaSerie = (kg = '', reps = ''): SerieForm => ({ idKey: `s_${seq++}`, kg, reps });

export default function EntrenarScreen() {
  const params = useLocalSearchParams<{ dia?: string; sesionId?: string }>();
  const diaParam = params.dia ? Number(params.dia) : null;
  const sesionIdParam = params.sesionId ? Number(params.sesionId) : null;

  const db = useSQLiteContext();
  const { c, f } = useTema();

  const [fecha, setFecha] = useState(hoyISO());
  const [nombre, setNombre] = useState('');
  const [notas, setNotas] = useState('');
  const [diaAsociado, setDiaAsociado] = useState<number | null>(diaParam);
  const [ejercicios, setEjercicios] = useState<EjercicioForm[]>([]);
  const [modalEj, setModalEj] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let cancelado = false;

    async function cargar() {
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
          if (!mapa.has(s.ejercicio_id)) {
            const ult = await ultimasSeries(db, s.ejercicio_id, sesionIdParam);
            mapa.set(s.ejercicio_id, {
              ejercicioId: s.ejercicio_id,
              nombre: s.nombre,
              grupo: s.grupo,
              anterior: ult
                ? `${fechaCorta(ult.fecha)}: ${ult.series
                    .map((x) => `${numATexto(x.kg)}×${x.reps}`)
                    .join(', ')}`
                : null,
              series: [],
            });
          }
          mapa.get(s.ejercicio_id)!.series.push(nuevaSerie(numATexto(s.kg), String(s.reps)));
        }
        setEjercicios(Array.from(mapa.values()));
      } else if (diaParam) {
        const [d, rut] = await Promise.all([obtenerDia(db, diaParam), listarRutinaDia(db, diaParam)]);
        if (cancelado) return;
        setNombre(d?.nombre || `Rutina de ${DIAS[diaParam - 1]}`);
        setDiaAsociado(diaParam);

        const lista: EjercicioForm[] = [];
        for (const r of rut) {
          const ult = await ultimasSeries(db, r.ejercicio_id);
          const count = Math.max(1, r.series_obj);
          const seriesInit: SerieForm[] = [];
          for (let i = 0; i < count; i++) {
            const prev = ult?.series[i];
            seriesInit.push(
              nuevaSerie(prev ? numATexto(prev.kg) : '', prev ? String(prev.reps) : '')
            );
          }
          lista.push({
            ejercicioId: r.ejercicio_id,
            nombre: r.nombre,
            grupo: r.grupo,
            objetivo: `${r.series_obj}×${r.reps_obj}`,
            anterior: ult
              ? `${fechaCorta(ult.fecha)}: ${ult.series
                  .map((x) => `${numATexto(x.kg)}×${x.reps}`)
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
    const ult = await ultimasSeries(db, ej.id, sesionIdParam);
    const prev0 = ult?.series[0];
    setEjercicios((prev) => [
      ...prev,
      {
        ejercicioId: ej.id,
        nombre: ej.nombre,
        grupo: ej.grupo,
        anterior: ult
          ? `${fechaCorta(ult.fecha)}: ${ult.series
              .map((x) => `${numATexto(x.kg)}×${x.reps}`)
              .join(', ')}`
          : null,
        series: [
          nuevaSerie(prev0 ? numATexto(prev0.kg) : '', prev0 ? String(prev0.reps) : ''),
          nuevaSerie(),
          nuevaSerie(),
        ],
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
        series: ej.series
          .map((s) => ({
            kg: parseNum(s.kg),
            reps: parseInt(s.reps.trim(), 10),
          }))
          .filter((s) => !Number.isNaN(s.reps) && s.reps > 0 && !Number.isNaN(s.kg) && s.kg >= 0),
      }))
      .filter((ej) => ej.series.length > 0);

    if (ejerciciosValidos.length === 0) {
      Alert.alert(
        'Sin series registradas',
        'Anota al menos una serie con kilogramos (puede ser 0 si es peso corporal) y repeticiones.'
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
      });
      router.back();
    } catch (e) {
      Alert.alert('Error al guardar', e instanceof Error ? e.message : 'No se pudo guardar.');
    } finally {
      setGuardando(false);
    }
  };

  // Volumen en vivo
  let volumenTotal = 0;
  let seriesCompletas = 0;
  for (const ej of ejercicios) {
    for (const s of ej.series) {
      const kg = parseNum(s.kg);
      const reps = parseInt(s.reps.trim(), 10);
      if (!Number.isNaN(kg) && kg >= 0 && !Number.isNaN(reps) && reps > 0) {
        volumenTotal += kg * reps;
        seriesCompletas++;
      }
    }
  }

  return (
    <>
      <Stack.Screen
        options={{ title: sesionIdParam ? 'Editar entrenamiento' : 'Entrenamiento' }}
      />
      <Pantalla>
        <Tarjeta style={{ gap: 10 }}>
          <Fila style={{ justifyContent: 'space-between' }}>
            <Texto v="pequeno">FECHA: {fechaCorta(fecha)}</Texto>
            <Texto v="pequeno" color={c.acento} negrita>
              {seriesCompletas} series · {formatoKg(volumenTotal)}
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
          ejercicios.map((ej, ejIdx) => (
            <Tarjeta key={`${ej.ejercicioId}_${ejIdx}`} style={{ gap: 10 }}>
              <Fila style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <View style={{ flex: 1, gap: 4 }}>
                  <Texto v="subtitulo">{ej.nombre}</Texto>
                  <Fila gap={6}>
                    <Etiqueta texto={ej.grupo} />
                    {ej.objetivo ? <Texto v="pequeno">Obj: {ej.objetivo}</Texto> : null}
                  </Fila>
                  {ej.anterior ? (
                    <Texto v="pequeno" color={c.acento}>
                      Última vez: {ej.anterior}
                    </Texto>
                  ) : null}
                </View>
                <BotonIcono
                  icono="trash-outline"
                  etiqueta="Quitar ejercicio"
                  color={c.peligro}
                  onPress={() => quitarEjercicio(ejIdx)}
                />
              </Fila>

              <Fila style={{ paddingHorizontal: 4 }}>
                <Texto v="pequeno" style={{ width: 34 }}>
                  Serie
                </Texto>
                <Texto v="pequeno" style={{ flex: 1, textAlign: 'center' }}>
                  Kilogramos (kg)
                </Texto>
                <Texto v="pequeno" style={{ flex: 1, textAlign: 'center' }}>
                  Repeticiones
                </Texto>
                <View style={{ width: 34 }} />
              </Fila>

              {ej.series.map((s, sIdx) => (
                <Fila key={s.idKey} gap={8}>
                  <Texto negrita style={{ width: 34, textAlign: 'center' }}>
                    {sIdx + 1}
                  </Texto>
                  <TextInput
                    value={s.kg}
                    onChangeText={(v) => cambiarSerie(ejIdx, sIdx, 'kg', v)}
                    keyboardType="decimal-pad"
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
            </Tarjeta>
          ))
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

        <SelectorEjercicio
          visible={modalEj}
          onCerrar={() => setModalEj(false)}
          onElegir={agregarEjercicio}
          excluidos={ejercicios.map((e) => e.ejercicioId)}
        />
      </Pantalla>
    </>
  );
}
