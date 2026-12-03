import { useCallback, useMemo, useState } from 'react';
import { Alert, View } from 'react-native';
import { Stack, router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import {
  eliminarSesion,
  obtenerSesion,
  seriesDeSesion,
  type Serie,
  type Sesion,
} from '@/db/repo';
import { fechaLarga } from '@/utils/fecha';
import { formatoKg, formatoPesoSerie } from '@/utils/numeros';
import { Boton, Etiqueta, Fila, Pantalla, Stat, Tarjeta, Texto } from '@/components/ui';

type SerieConNombre = Serie & { nombre: string; grupo: string; peso_corporal: number };

export default function SesionDetalleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const sesionId = Number(id);
  const db = useSQLiteContext();

  const [sesion, setSesion] = useState<Sesion | null>(null);
  const [series, setSeries] = useState<SerieConNombre[]>([]);

  const cargar = useCallback(async () => {
    if (!sesionId) return;
    const [s, sers] = await Promise.all([obtenerSesion(db, sesionId), seriesDeSesion(db, sesionId)]);
    setSesion(s);
    setSeries(sers);
  }, [db, sesionId]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const grupos = useMemo(() => {
    const mapa = new Map<
      number,
      { ejercicioId: number; nombre: string; grupo: string; pesoCorporal: boolean; series: SerieConNombre[] }
    >();
    for (const s of series) {
      if (!mapa.has(s.ejercicio_id)) {
        mapa.set(s.ejercicio_id, {
          ejercicioId: s.ejercicio_id,
          nombre: s.nombre,
          grupo: s.grupo,
          pesoCorporal: s.peso_corporal === 1,
          series: [],
        });
      }
      mapa.get(s.ejercicio_id)!.series.push(s);
    }
    return Array.from(mapa.values());
  }, [series]);

  const volumenTotal = useMemo(() => series.reduce((acc, s) => acc + s.kg * s.reps, 0), [series]);

  const onEliminar = () => {
    Alert.alert('Eliminar entrenamiento', '¿Seguro que quieres eliminar este entrenamiento? No se puede deshacer.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          await eliminarSesion(db, sesionId);
          router.back();
        },
      },
    ]);
  };

  if (!sesion) return <Pantalla>{null}</Pantalla>;

  return (
    <>
      <Stack.Screen options={{ title: sesion.nombre || 'Entrenamiento' }} />
      <Pantalla>
        <View style={{ gap: 2 }}>
          <Texto v="titulo">{sesion.nombre || 'Entrenamiento'}</Texto>
          <Texto v="sec">{fechaLarga(sesion.fecha)}</Texto>
          {sesion.notas ? <Texto style={{ marginTop: 6 }}>{sesion.notas}</Texto> : null}
        </View>

        <Fila>
          <Stat valor={String(grupos.length)} etiqueta="Ejercicios" />
          <Stat valor={String(series.length)} etiqueta="Series" />
          <Stat valor={formatoKg(volumenTotal)} etiqueta="Volumen" />
        </Fila>

        {grupos.map((g) => (
          <Tarjeta key={g.ejercicioId} onPress={() => router.push(`/ejercicio/${g.ejercicioId}`)} style={{ gap: 8 }}>
            <Fila style={{ justifyContent: 'space-between' }}>
              <Texto v="subtitulo" style={{ flex: 1 }}>
                {g.nombre}
              </Texto>
              <Etiqueta texto={g.grupo} />
            </Fila>
            {g.series.map((s) => (
              <Fila key={s.id} style={{ justifyContent: 'space-between', paddingVertical: 2 }}>
                <Texto v="sec">Serie {s.numero}</Texto>
                <Texto negrita>
                  {formatoPesoSerie(s.kg, g.pesoCorporal)} × {s.reps} reps
                </Texto>
              </Fila>
            ))}
          </Tarjeta>
        ))}

        <Fila style={{ marginTop: 8 }}>
          <Boton
            titulo="Editar"
            icono="create-outline"
            tipo="secundario"
            onPress={() => router.push({ pathname: '/entrenar', params: { sesionId: String(sesionId) } })}
            style={{ flex: 1 }}
          />
          <Boton
            titulo="Eliminar"
            icono="trash-outline"
            tipo="peligro"
            onPress={onEliminar}
            style={{ flex: 1 }}
          />
        </Fila>
      </Pantalla>
    </>
  );
}
