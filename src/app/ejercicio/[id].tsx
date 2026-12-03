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
import { formatoKg, formatoPesoSerie } from '@/utils/numeros';
import { useTema } from '@/theme/TemaContext';
import { Boton, Chip, Etiqueta, Fila, Pantalla, Stat, Tarjeta, Texto, Vacio } from '@/components/ui';
import { GraficoLinea } from '@/components/Graficos';
import { FichaEjercicio } from '@/components/FichaEjercicio';

type Metrica = 'max_kg' | 'max_reps' | 'mejor_1rm';

export default function EjercicioProgresoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const ejId = Number(id);
  const db = useSQLiteContext();
  const { c, oscuro } = useTema();
  const colorSub = oscuro ? '#90CAF9' : '#1565C0';

  const [ejercicio, setEjercicio] = useState<Ejercicio | null>(null);
  const [puntos, setPuntos] = useState<PuntoProgreso[]>([]);
  const [metrica, setMetrica] = useState<Metrica>('max_kg');
  const [verGuia, setVerGuia] = useState(false);

  const cargar = useCallback(async () => {
    if (!ejId) return;
    const [e, p] = await Promise.all([obtenerEjercicio(db, ejId), progresoEjercicio(db, ejId)]);
    setEjercicio(e);
    setPuntos(p);
    if (e?.peso_corporal === 1 && p.every((x) => x.max_kg === 0)) {
      setMetrica('max_reps');
    }
  }, [db, ejId]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const esCorp = ejercicio?.peso_corporal === 1;
  const prKg = useMemo(() => Math.max(0, ...puntos.map((p) => p.max_kg)), [puntos]);
  const prReps = useMemo(() => Math.max(0, ...puntos.map((p) => p.max_reps)), [puntos]);
  const pr1rm = useMemo(() => Math.max(0, ...puntos.map((p) => p.mejor_1rm)), [puntos]);
  const soloCorporal = esCorp && prKg === 0;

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
          <View style={{ gap: 8 }}>
            <Fila gap={6} style={{ flexWrap: 'wrap' }}>
              <Etiqueta texto={ejercicio.grupo} />
              {ejercicio.subgrupo ? <Etiqueta texto={ejercicio.subgrupo} color={colorSub} /> : null}
              {esCorp && <Etiqueta texto="Peso corporal" color={c.exito} />}
              <Texto v="sec">
                {ejercicio.tipo === 'compuesto' ? 'Compuesto' : 'Aislamiento'}
              </Texto>
            </Fila>
            <Boton
              titulo="Ver guía, cuidados y variantes"
              icono="information-circle-outline"
              tipo="secundario"
              compacto
              onPress={() => setVerGuia(true)}
            />
          </View>
        )}

        <Fila>
          {soloCorporal ? (
            <Stat valor={`${prReps} reps`} etiqueta="Máx. repeticiones" />
          ) : (
            <Stat
              valor={esCorp ? `+${formatoKg(prKg)}` : formatoKg(prKg)}
              etiqueta={esCorp ? 'Máx. lastre (PR)' : 'Peso máximo (PR)'}
            />
          )}
          {soloCorporal ? (
            <Stat valor={String(puntos.length)} etiqueta="Sesiones" />
          ) : (
            <>
              <Stat valor={formatoKg(pr1rm)} etiqueta="1RM estimado" />
              <Stat valor={String(puntos.length)} etiqueta="Sesiones" />
            </>
          )}
        </Fila>

        <Tarjeta style={{ gap: 10 }}>
          <Texto v="subtitulo">Evolución</Texto>
          <Fila style={{ flexWrap: 'wrap' }}>
            {esCorp && (
              <Chip texto="Máx. reps" activo={metrica === 'max_reps'} onPress={() => setMetrica('max_reps')} />
            )}
            {!soloCorporal && (
              <>
                <Chip
                  texto={esCorp ? 'Lastre máx.' : 'Peso máx.'}
                  activo={metrica === 'max_kg'}
                  onPress={() => setMetrica('max_kg')}
                />
                <Chip texto="1RM est." activo={metrica === 'mejor_1rm'} onPress={() => setMetrica('mejor_1rm')} />
              </>
            )}
          </Fila>
          <GraficoLinea datos={datosGrafico} unidad={metrica === 'max_reps' ? 'reps' : 'kg'} />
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
                    <Texto v="pequeno">Máx. {p.max_reps} reps en una serie</Texto>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Texto negrita>
                      {formatoPesoSerie(p.max_kg, esCorp)} × {p.max_kg > 0 ? p.reps_en_max : p.max_reps}
                    </Texto>
                    {p.mejor_1rm > 0 && <Texto v="pequeno">1RM ~{formatoKg(p.mejor_1rm)}</Texto>}
                  </View>
                </Fila>
              </Tarjeta>
            ))
          )}
        </View>

        <FichaEjercicio ejercicio={verGuia ? ejercicio : null} onCerrar={() => setVerGuia(false)} />
      </Pantalla>
    </>
  );
}
