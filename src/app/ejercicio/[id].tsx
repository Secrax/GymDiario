import { useCallback, useMemo, useState } from 'react';
import { View } from 'react-native';
import { Stack, router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import {
  obtenerEjercicio,
  progresoEjercicio,
  type Ejercicio,
  type PuntoProgreso,
} from '@/db/repo';
import { fechaCorta } from '@/utils/fecha';
import { formatoKg } from '@/utils/numeros';
import { Chip, Etiqueta, Fila, Pantalla, Stat, Tarjeta, Texto, Vacio } from '@/components/ui';
import { GraficoLinea } from '@/components/Graficos';

type Metrica = 'max_kg' | 'mejor_1rm' | 'volumen';

export default function EjercicioProgresoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const ejId = Number(id);
  const db = useSQLiteContext();

  const [ejercicio, setEjercicio] = useState<Ejercicio | null>(null);
  const [puntos, setPuntos] = useState<PuntoProgreso[]>([]);
  const [metrica, setMetrica] = useState<Metrica>('max_kg');

  const cargar = useCallback(async () => {
    if (!ejId) return;
    const [e, p] = await Promise.all([obtenerEjercicio(db, ejId), progresoEjercicio(db, ejId)]);
    setEjercicio(e);
    setPuntos(p);
  }, [db, ejId]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const prKg = useMemo(() => Math.max(0, ...puntos.map((p) => p.max_kg)), [puntos]);
  const pr1rm = useMemo(() => Math.max(0, ...puntos.map((p) => p.mejor_1rm)), [puntos]);

  const datosGrafico = useMemo(
    () =>
      puntos.map((p) => ({
        etiqueta: fechaCorta(p.fecha).slice(0, 5),
        valor: p[metrica],
      })),
    [puntos, metrica]
  );

  return (
    <>
      <Stack.Screen options={{ title: ejercicio?.nombre ?? 'Progreso' }} />
      <Pantalla>
        {ejercicio && (
          <Fila gap={8}>
            <Etiqueta texto={ejercicio.grupo} />
            <Texto v="sec">
              {ejercicio.tipo === 'compuesto' ? 'Ejercicio compuesto' : 'Ejercicio de aislamiento'}
            </Texto>
          </Fila>
        )}

        <Fila>
          <Stat valor={formatoKg(prKg)} etiqueta="Peso máximo (PR)" />
          <Stat valor={formatoKg(pr1rm)} etiqueta="1RM estimado" />
          <Stat valor={String(puntos.length)} etiqueta="Sesiones" />
        </Fila>

        <Tarjeta style={{ gap: 10 }}>
          <Texto v="subtitulo">Evolución</Texto>
          <Fila style={{ flexWrap: 'wrap' }}>
            <Chip texto="Peso máx." activo={metrica === 'max_kg'} onPress={() => setMetrica('max_kg')} />
            <Chip texto="1RM est." activo={metrica === 'mejor_1rm'} onPress={() => setMetrica('mejor_1rm')} />
            <Chip texto="Volumen" activo={metrica === 'volumen'} onPress={() => setMetrica('volumen')} />
          </Fila>
          <GraficoLinea datos={datosGrafico} unidad="kg" />
        </Tarjeta>

        <View style={{ gap: 8 }}>
          <Texto v="subtitulo">Historial de este ejercicio</Texto>
          {puntos.length === 0 ? (
            <Vacio icono="stats-chart-outline" titulo="Sin registros" />
          ) : (
            [...puntos].reverse().map((p) => (
              <Tarjeta key={p.sesion_id} onPress={() => router.push(`/sesion/${p.sesion_id}`)}>
                <Fila style={{ justifyContent: 'space-between' }}>
                  <View style={{ gap: 2 }}>
                    <Texto negrita>{fechaCorta(p.fecha)}</Texto>
                    <Texto v="pequeno">Volumen: {formatoKg(p.volumen)}</Texto>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Texto negrita>
                      {formatoKg(p.max_kg)} × {p.reps_en_max}
                    </Texto>
                    <Texto v="pequeno">1RM ~{formatoKg(p.mejor_1rm)}</Texto>
                  </View>
                </Fila>
              </Tarjeta>
            ))
          )}
        </View>
      </Pantalla>
    </>
  );
}
