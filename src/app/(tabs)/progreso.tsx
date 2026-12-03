import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { Pressable, Switch, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  fechasEntrenadas,
  guardarVisibilidadProgreso,
  leerVisibilidadProgreso,
  listarDias,
  obtenerFechaInicio,
  recordsPorEjercicio,
  volumenPorSesion,
  type ResumenRecord,
  type SeccionProgreso,
  type VisibilidadProgreso,
} from '@/db/repo';
import { aISO, desdeISO, fechaCorta, hoyISO, inicioSemana } from '@/utils/fecha';
import { formatoKg } from '@/utils/numeros';
import { calcularRacha, type EstadisticasRacha } from '@/utils/racha';
import { useTema } from '@/theme/TemaContext';
import { Chip, Etiqueta, Fila, Pantalla, Stat, Tarjeta, Texto, Vacio } from '@/components/ui';
import { CalendarioMes } from '@/components/CalendarioMes';
import { GraficoBarras, type PuntoGrafico } from '@/components/Graficos';

const AYUDAS: Record<SeccionProgreso, string> = {
  resumen:
    'Muestra tu racha actual y máxima según los días fijos de tu rutina. Los días de descanso no cortan tu racha, y si faltas a un día fijo pero vas otro día de esa misma semana para compensar, la racha se mantiene activa.',
  calendario:
    'Mapa visual de asistencia desde que empezaste en la app: verde son los días en que entrenaste (incluidos días extra), rojo son los días de rutina a los que faltaste y sin color son tus días de descanso.',
  volumen:
    'El volumen total suma kilogramos × repeticiones de todas tus series. Verlo por semana o por sesión te ayuda a saber si estás haciendo más trabajo total a lo largo del tiempo (sobrecarga progresiva).',
  records:
    'Tu mejor marca histórica (PR) en cada ejercicio. En ejercicios con peso verás tu peso máximo y tu 1RM estimado (el peso aproximado que podrías levantar a 1 repetición); en ejercicios de peso corporal verás tus repeticiones máximas o tu lastre extra.',
};

function SeccionCard({
  titulo,
  ayuda,
  visible,
  onToggle,
  children,
}: {
  titulo: string;
  ayuda: string;
  visible: boolean;
  onToggle: (v: boolean) => void;
  children: ReactNode;
}) {
  const { c } = useTema();
  const [mostrarAyuda, setMostrarAyuda] = useState(false);

  return (
    <Tarjeta style={{ gap: 10 }}>
      <Fila style={{ justifyContent: 'space-between' }}>
        <Fila gap={6} style={{ flex: 1 }}>
          <Texto v="subtitulo">{titulo}</Texto>
          <Pressable
            onPress={() => setMostrarAyuda((x) => !x)}
            hitSlop={10}
            accessibilityLabel={`Información sobre ${titulo}`}
          >
            <Ionicons
              name={mostrarAyuda ? 'help-circle' : 'help-circle-outline'}
              size={20}
              color={mostrarAyuda ? c.acento : c.textoSec}
            />
          </Pressable>
        </Fila>
        <Switch
          value={visible}
          onValueChange={onToggle}
          trackColor={{ false: c.superficie2, true: c.acentoSuave }}
          thumbColor={visible ? c.acento : c.textoSec}
        />
      </Fila>

      {mostrarAyuda && (
        <View
          style={{
            backgroundColor: c.superficie2,
            borderRadius: 10,
            padding: 10,
            gap: 4,
          }}
        >
          <Texto v="pequeno" negrita color={c.acento}>
            ¿Qué muestra esto?
          </Texto>
          <Texto v="pequeno">{ayuda}</Texto>
        </View>
      )}

      {visible && children}
    </Tarjeta>
  );
}

export default function ProgresoScreen() {
  const db = useSQLiteContext();
  const { c } = useTema();

  const [fechas, setFechas] = useState<string[]>([]);
  const [diasActivos, setDiasActivos] = useState<number[]>([]);
  const [fechaInicio, setFechaInicio] = useState(hoyISO());
  const [volumenes, setVolumenes] = useState<Array<{ id: number; fecha: string; volumen: number }>>([]);
  const [records, setRecords] = useState<ResumenRecord[]>([]);
  const [modoVol, setModoVol] = useState<'semanal' | 'sesion'>('semanal');
  const [vis, setVis] = useState<VisibilidadProgreso>({
    resumen: true,
    calendario: true,
    volumen: true,
    records: true,
  });

  const cargar = useCallback(async () => {
    const [f, d, fi, v, r, pref] = await Promise.all([
      fechasEntrenadas(db),
      listarDias(db),
      obtenerFechaInicio(db),
      volumenPorSesion(db),
      recordsPorEjercicio(db),
      leerVisibilidadProgreso(db),
    ]);
    setFechas(f);
    setDiasActivos(d.filter((x) => x.activo === 1).map((x) => x.dia));
    setFechaInicio(fi);
    setVolumenes(v);
    setRecords(r);
    setVis(pref);
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const toggleSeccion = async (sec: SeccionProgreso, valor: boolean) => {
    setVis((prev) => ({ ...prev, [sec]: valor }));
    await guardarVisibilidadProgreso(db, sec, valor);
  };

  const est: EstadisticasRacha = useMemo(
    () => calcularRacha(fechas, volumenes.length, diasActivos, fechaInicio),
    [fechas, volumenes.length, diasActivos, fechaInicio]
  );

  const datosVolumen: PuntoGrafico[] = useMemo(() => {
    if (modoVol === 'sesion') {
      return volumenes.map((v) => ({
        etiqueta: fechaCorta(v.fecha).slice(0, 5),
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
      <SeccionCard
        titulo="Resumen y rachas"
        ayuda={AYUDAS.resumen}
        visible={vis.resumen}
        onToggle={(v) => toggleSeccion('resumen', v)}
      >
        <Fila>
          <Stat valor={`${est.rachaActual}d`} etiqueta="Racha actual" />
          <Stat valor={`${est.rachaMaxima}d`} etiqueta="Mejor racha" />
        </Fila>
        <Fila>
          <Stat
            valor={est.metaEstaSemana > 0 ? `${est.estaSemana}/${est.metaEstaSemana}` : String(est.estaSemana)}
            etiqueta="Esta semana"
          />
          <Stat valor={String(est.esteMes)} etiqueta="Este mes" />
          <Stat valor={String(est.totalSesiones)} etiqueta="Sesiones" />
        </Fila>
      </SeccionCard>

      <SeccionCard
        titulo="Calendario de asistencia"
        ayuda={AYUDAS.calendario}
        visible={vis.calendario}
        onToggle={(v) => toggleSeccion('calendario', v)}
      >
        <CalendarioMes fechas={fechas} diasActivos={diasActivos} fechaInicio={fechaInicio} />
      </SeccionCard>

      <SeccionCard
        titulo="Volumen total"
        ayuda={AYUDAS.volumen}
        visible={vis.volumen}
        onToggle={(v) => toggleSeccion('volumen', v)}
      >
        <Fila style={{ justifyContent: 'space-between' }}>
          <Texto v="pequeno">Suma de kg × repeticiones</Texto>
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
        <GraficoBarras datos={datosVolumen} unidad="kg" />
      </SeccionCard>

      <SeccionCard
        titulo="Récords personales (PR)"
        ayuda={AYUDAS.records}
        visible={vis.records}
        onToggle={(v) => toggleSeccion('records', v)}
      >
        {records.length === 0 ? (
          <Vacio
            icono="trophy-outline"
            titulo="Sin récords todavía"
            texto="Registra tu primer entrenamiento para ver tus récords y gráficos de peso por ejercicio."
          />
        ) : (
          <View style={{ gap: 8 }}>
            {records.map((r) => {
              const esCorp = r.peso_corporal === 1;
              const soloCorporal = esCorp && r.max_kg === 0;
              return (
                <Tarjeta key={r.ejercicio_id} onPress={() => router.push(`/ejercicio/${r.ejercicio_id}`)}>
                  <Fila style={{ justifyContent: 'space-between' }}>
                    <View style={{ flex: 1, gap: 4 }}>
                      <Texto negrita>{r.nombre}</Texto>
                      <Fila gap={6} style={{ flexWrap: 'wrap' }}>
                        <Etiqueta texto={r.grupo} />
                        {esCorp && <Etiqueta texto="Corporal" color={c.exito} />}
                        <Texto v="pequeno">
                          {r.sesiones} {r.sesiones === 1 ? 'sesión' : 'sesiones'} · últ. {fechaCorta(r.ultima)}
                        </Texto>
                      </Fila>
                    </View>
                    <View style={{ alignItems: 'flex-end', marginRight: 4 }}>
                      {soloCorporal ? (
                        <>
                          <Texto negrita color={c.acento}>
                            {r.max_reps} reps
                          </Texto>
                          <Texto v="pequeno">Peso corporal</Texto>
                        </>
                      ) : (
                        <>
                          <Texto negrita color={c.acento}>
                            {esCorp ? `+${formatoKg(r.max_kg)}` : formatoKg(r.max_kg)}
                          </Texto>
                          <Texto v="pequeno">1RM ~{formatoKg(r.mejor_1rm)}</Texto>
                        </>
                      )}
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={c.textoSec} />
                  </Fila>
                </Tarjeta>
              );
            })}
          </View>
        )}
      </SeccionCard>
    </Pantalla>
  );
}
