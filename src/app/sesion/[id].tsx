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
import { fechaLarga, formatoDuracion } from '@/utils/fecha';
import { formatoPesoSerie, formatoValorUnidad } from '@/utils/numeros';
import { normalizarUnidad } from '@/db/repo';
import { useTema } from '@/theme/TemaContext';
import { Boton, Etiqueta, Fila, Pantalla, Stat, Tarjeta, Texto } from '@/components/ui';

type SerieConNombre = Serie & {
  nombre: string;
  grupo: string;
  subgrupo: string;
  peso_corporal: number;
};

export default function SesionDetalleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const sesionId = Number(id);
  const db = useSQLiteContext();
  const { c, oscuro } = useTema();
  const colorSub = oscuro ? '#90CAF9' : '#1565C0';
  const colorCalent = oscuro ? '#FFB74D' : '#E65100';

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
      {
        ejercicioId: number;
        nombre: string;
        grupo: string;
        subgrupo: string;
        pesoCorporal: boolean;
        series: SerieConNombre[];
      }
    >();
    for (const s of series) {
      if (!mapa.has(s.ejercicio_id)) {
        mapa.set(s.ejercicio_id, {
          ejercicioId: s.ejercicio_id,
          nombre: s.nombre,
          grupo: s.grupo,
          subgrupo: s.subgrupo,
          pesoCorporal: s.peso_corporal === 1,
          series: [],
        });
      }
      mapa.get(s.ejercicio_id)!.series.push(s);
    }
    return Array.from(mapa.values());
  }, [series]);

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
          <Stat
            valor={String(series.filter((s) => s.es_calentamiento === 0).length)}
            etiqueta="Series efectivas"
          />
          {sesion.duracion_seg > 0 && (
            <Stat valor={formatoDuracion(sesion.duracion_seg)} etiqueta="Duración" />
          )}
        </Fila>

        {grupos.map((g) => {
          let numEf = 0;
          return (
            <Tarjeta
              key={g.ejercicioId}
              onPress={() => router.push(`/ejercicio/${g.ejercicioId}`)}
              style={{ gap: 8 }}
            >
              <View style={{ gap: 4 }}>
                <Texto v="subtitulo">{g.nombre}</Texto>
                <Fila gap={6} style={{ flexWrap: 'wrap' }}>
                  <Etiqueta texto={g.grupo} />
                  {g.subgrupo ? <Etiqueta texto={g.subgrupo} color={colorSub} /> : null}
                </Fila>
              </View>
              {g.series.map((s) => {
                const esCal = s.es_calentamiento === 1;
                const etiquetaSerie = esCal ? 'Calentamiento' : `Serie ${++numEf}`;
                return (
                  <Fila key={s.id} style={{ justifyContent: 'space-between', paddingVertical: 2 }}>
                    <Texto v="sec" color={esCal ? colorCalent : c.textoSec} negrita={esCal}>
                      {etiquetaSerie}
                    </Texto>
                    <Fila gap={8}>
                      <Texto negrita>
                        {formatoPesoSerie(s.kg, g.pesoCorporal)} ×{' '}
                        {formatoValorUnidad(s.reps, normalizarUnidad(s.unidad))}
                      </Texto>
                      {!esCal && s.rir !== null && s.rir !== undefined && (
                        <Texto v="pequeno" color={c.acento}>
                          RIR {s.rir >= 3 ? '3+' : s.rir}
                        </Texto>
                      )}
                    </Fila>
                  </Fila>
                );
              })}
            </Tarjeta>
          );
        })}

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
