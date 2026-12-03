import { useCallback, useMemo, useState } from 'react';
import { View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  fechasEntrenadas,
  recordsPorEjercicio,
  volumenPorSesion,
  type ResumenRecord,
} from '@/db/repo';
import { aISO, desdeISO, fechaCorta, inicioSemana } from '@/utils/fecha';
import { formatoKg } from '@/utils/numeros';
import { calcularRacha, type EstadisticasRacha } from '@/utils/racha';
import { useTema } from '@/theme/TemaContext';
import { Chip, Etiqueta, Fila, Pantalla, Stat, Tarjeta, Texto, Vacio } from '@/components/ui';
import { CalendarioMes } from '@/components/CalendarioMes';
import { GraficoBarras, type PuntoGrafico } from '@/components/Graficos';

export default function ProgresoScreen() {
  const db = useSQLiteContext();
  const { c } = useTema();

  const [fechas, setFechas] = useState<string[]>([]);
  const [volumenes, setVolumenes] = useState<Array<{ id: number; fecha: string; volumen: number }>>([]);
  const [records, setRecords] = useState<ResumenRecord[]>([]);
  const [modoVol, setModoVol] = useState<'semanal' | 'sesion'>('semanal');

  const cargar = useCallback(async () => {
    const [f, v, r] = await Promise.all([
      fechasEntrenadas(db),
      volumenPorSesion(db),
      recordsPorEjercicio(db),
    ]);
    setFechas(f);
    setVolumenes(v);
    setRecords(r);
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const est: EstadisticasRacha = useMemo(
    () => calcularRacha(fechas, volumenes.length),
    [fechas, volumenes.length]
  );

  const datosVolumen: PuntoGrafico[] = useMemo(() => {
    if (modoVol === 'sesion') {
      return volumenes.map((v) => ({
        etiqueta: fechaCorta(v.fecha).slice(0, 5), // dd-mm
        valor: v.volumen,
      }));
    }
    const porSemana = new Map<string, number>();
    for (const v of volumenes) {
      const lun = aISO(inicioSemana(desdeISO(v.fecha)));
      porSemana.set(lun, (porSemana.get(lun) ?? 0) + v.volumen);
    }
    return Array.from(porSemana.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([lun, vol]) => ({
        etiqueta: fechaCorta(lun).slice(0, 5),
        valor: vol,
      }));
  }, [volumenes, modoVol]);

  return (
    <Pantalla>
      <Fila>
        <Stat valor={`${est.rachaActual}d`} etiqueta="Racha actual" />
        <Stat valor={`${est.rachaMaxima}d`} etiqueta="Mejor racha" />
        <Stat valor={String(est.esteMes)} etiqueta="Este mes" />
        <Stat valor={String(est.totalSesiones)} etiqueta="Sesiones" />
      </Fila>

      <Tarjeta style={{ gap: 10 }}>
        <Texto v="subtitulo">Calendario de asistencia</Texto>
        <CalendarioMes fechas={fechas} />
      </Tarjeta>

      <Tarjeta style={{ gap: 10 }}>
        <Fila style={{ justifyContent: 'space-between' }}>
          <Texto v="subtitulo">Volumen total</Texto>
          <Fila gap={6}>
            <Chip
              texto="Semanal"
              activo={modoVol === 'semanal'}
              onPress={() => setModoVol('semanal')}
            />
            <Chip
              texto="Sesión"
              activo={modoVol === 'sesion'}
              onPress={() => setModoVol('sesion')}
            />
          </Fila>
        </Fila>
        <Texto v="pequeno">Suma de kg × repeticiones</Texto>
        <GraficoBarras datos={datosVolumen} unidad="kg" />
      </Tarjeta>

      <View style={{ gap: 8 }}>
        <Texto v="subtitulo">Récords personales (PR)</Texto>
        {records.length === 0 ? (
          <Vacio
            icono="trophy-outline"
            titulo="Sin récords todavía"
            texto="Registra tu primer entrenamiento para ver tus récords y gráficos de peso por ejercicio."
          />
        ) : (
          records.map((r) => (
            <Tarjeta key={r.ejercicio_id} onPress={() => router.push(`/ejercicio/${r.ejercicio_id}`)}>
              <Fila style={{ justifyContent: 'space-between' }}>
                <View style={{ flex: 1, gap: 4 }}>
                  <Texto negrita>{r.nombre}</Texto>
                  <Fila gap={6}>
                    <Etiqueta texto={r.grupo} />
                    <Texto v="pequeno">
                      {r.sesiones} {r.sesiones === 1 ? 'sesión' : 'sesiones'} · últ. {fechaCorta(r.ultima)}
                    </Texto>
                  </Fila>
                </View>
                <View style={{ alignItems: 'flex-end', marginRight: 4 }}>
                  <Texto negrita color={c.acento}>
                    {formatoKg(r.max_kg)}
                  </Texto>
                  <Texto v="pequeno">1RM ~{formatoKg(r.mejor_1rm)}</Texto>
                </View>
                <Ionicons name="chevron-forward" size={18} color={c.textoSec} />
              </Fila>
            </Tarjeta>
          ))
        )}
      </View>
    </Pantalla>
  );
}
