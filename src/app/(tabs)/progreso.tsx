import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { Pressable, Switch, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  contarSesiones,
  fechasEntrenadas,
  guardarVisibilidadProgreso,
  leerVisibilidadProgreso,
  listarDias,
  listarRegistrosCorporales,
  normalizarUnidad,
  obtenerFechaInicio,
  recordsPorEjercicio,
  type RegistroCorporal,
  type ResumenRecord,
  type SeccionProgreso,
  type VisibilidadProgreso,
} from '@/db/repo';
import { fechaCorta, hoyISO } from '@/utils/fecha';
import { formatoKg, formatoValorUnidad } from '@/utils/numeros';
import { calcularRacha, type EstadisticasRacha } from '@/utils/racha';
import { useTema } from '@/theme/TemaContext';
import { Etiqueta, Fila, Pantalla, Stat, Tarjeta, Texto, Vacio } from '@/components/ui';
import { CalendarioMes } from '@/components/CalendarioMes';
import { SeccionPesoCorporal } from '@/components/SeccionPesoCorporal';

const AYUDAS: Record<SeccionProgreso, string> = {
  resumen:
    'Muestra tu racha actual y máxima según los días fijos de tu rutina. Los días de descanso no cortan tu racha, y si faltas a un día fijo pero vas otro día de esa misma semana para compensar, la racha se mantiene activa.',
  calendario:
    'Mapa visual de asistencia desde que empezaste en la app: verde son los días en que entrenaste (incluidos días extra), rojo son los días de rutina a los que faltaste y sin color son tus días de descanso.',
  corporal:
    'Registra tu peso corporal y medidas opcionales de forma 100% local. La línea verde de Promedio 7d suaviza las subidas y bajadas diarias de agua para mostrarte tu tendencia real.',
  records:
    'Tu mejor marca histórica (PR) en series efectivas (sin contar calentamientos). En ejercicios con peso verás tu peso máximo y tu 1RM estimado; en peso corporal verás tus repeticiones máximas o lastre extra.',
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
  const { c, oscuro } = useTema();
  const colorSub = oscuro ? '#90CAF9' : '#1565C0';

  const [fechas, setFechas] = useState<string[]>([]);
  const [totalSesiones, setTotalSesiones] = useState(0);
  const [diasActivos, setDiasActivos] = useState<number[]>([]);
  const [fechaInicio, setFechaInicio] = useState(hoyISO());
  const [records, setRecords] = useState<ResumenRecord[]>([]);
  const [corporales, setCorporales] = useState<RegistroCorporal[]>([]);
  const [vis, setVis] = useState<VisibilidadProgreso>({
    resumen: true,
    calendario: true,
    corporal: true,
    records: true,
  });

  const cargar = useCallback(async () => {
    const [f, tot, d, fi, r, corp, pref] = await Promise.all([
      fechasEntrenadas(db),
      contarSesiones(db),
      listarDias(db),
      obtenerFechaInicio(db),
      recordsPorEjercicio(db),
      listarRegistrosCorporales(db),
      leerVisibilidadProgreso(db),
    ]);
    setFechas(f);
    setTotalSesiones(tot);
    setDiasActivos(d.filter((x) => x.activo === 1).map((x) => x.dia));
    setFechaInicio(fi);
    setRecords(r);
    setCorporales(corp);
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
    () => calcularRacha(fechas, totalSesiones, diasActivos, fechaInicio),
    [fechas, totalSesiones, diasActivos, fechaInicio]
  );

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
        titulo="Peso corporal y medidas"
        ayuda={AYUDAS.corporal}
        visible={vis.corporal}
        onToggle={(v) => toggleSeccion('corporal', v)}
      >
        <SeccionPesoCorporal registros={corporales} onRecargar={cargar} />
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
              const u = normalizarUnidad(r.unidad);
              const sinPeso = r.max_kg === 0;
              return (
                <Tarjeta key={r.ejercicio_id} onPress={() => router.push(`/ejercicio/${r.ejercicio_id}`)}>
                  <Fila style={{ justifyContent: 'space-between' }}>
                    <View style={{ flex: 1, gap: 4 }}>
                      <Texto negrita>{r.nombre}</Texto>
                      <Fila gap={6} style={{ flexWrap: 'wrap' }}>
                        <Etiqueta texto={r.grupo} />
                        {r.subgrupo ? <Etiqueta texto={r.subgrupo} color={colorSub} /> : null}
                        {esCorp && <Etiqueta texto="Corporal" color={c.exito} />}
                        <Texto v="pequeno">
                          {r.sesiones} {r.sesiones === 1 ? 'sesión' : 'sesiones'} · últ. {fechaCorta(r.ultima)}
                        </Texto>
                      </Fila>
                    </View>
                    <View style={{ alignItems: 'flex-end', marginRight: 4 }}>
                      {sinPeso ? (
                        <>
                          <Texto negrita color={c.acento}>
                            {formatoValorUnidad(r.max_reps, u)}
                          </Texto>
                          <Texto v="pequeno">{esCorp ? 'Peso corporal' : 'Mejor marca'}</Texto>
                        </>
                      ) : (
                        <>
                          <Texto negrita color={c.acento}>
                            {esCorp ? `+${formatoKg(r.max_kg)}` : formatoKg(r.max_kg)}
                          </Texto>
                          <Texto v="pequeno">
                            {u === 'reps' && r.mejor_1rm > 0
                              ? `1RM ~${formatoKg(r.mejor_1rm)}`
                              : `Máx. ${formatoValorUnidad(r.max_reps, u)}`}
                          </Texto>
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
