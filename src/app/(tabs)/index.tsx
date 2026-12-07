import { useCallback, useMemo, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  borrarBorradorEntrenamiento,
  contarEjerciciosPorDia,
  fechasEntrenadas,
  leerBorradorEntrenamiento,
  listarDias,
  listarRutinaDia,
  listarSesiones,
  normalizarUnidad,
  obtenerFechaInicio,
  type BorradorEntrenamiento,
  type DiaRutina,
  type RutinaEjercicio,
  type SesionResumen,
} from '@/db/repo';
import { cancelarAvisoDescanso } from '@/services/notificaciones';
import {
  DIAS,
  DIAS_CORTOS,
  aISO,
  diaSemana,
  fechaLarga,
  formatoDuracion,
  hoyISO,
  inicioSemana,
  sumarDias,
} from '@/utils/fecha';
import { formatoKg, sufijoUnidad } from '@/utils/numeros';
import { calcularRacha } from '@/utils/racha';
import { useTema } from '@/theme/TemaContext';
import { Boton, Etiqueta, Fila, Pantalla, Stat, Tarjeta, Texto } from '@/components/ui';
import { CalendarioMes } from '@/components/CalendarioMes';

export default function HoyScreen() {
  const db = useSQLiteContext();
  const { c, oscuro } = useTema();

  const hoy = hoyISO();
  const diaHoy = diaSemana(new Date());
  const verde = oscuro ? '#43A047' : '#2E7D32';
  const rojo = oscuro ? '#EF5350' : '#D32F2F';

  const [dias, setDias] = useState<DiaRutina[]>([]);
  const [conteos, setConteos] = useState<Record<number, number>>({});
  const [rutinaHoy, setRutinaHoy] = useState<RutinaEjercicio[]>([]);
  const [sesionesHoy, setSesionesHoy] = useState<SesionResumen[]>([]);
  const [fechas, setFechas] = useState<string[]>([]);
  const [fechaInicio, setFechaInicio] = useState(hoy);
  const [totalSesiones, setTotalSesiones] = useState(0);
  const [borrador, setBorrador] = useState<BorradorEntrenamiento | null>(null);
  const [modalOtra, setModalOtra] = useState(false);
  const [modalCalendario, setModalCalendario] = useState(false);

  const cargar = useCallback(async () => {
    const [d, cnt, rut, sesiones, fchs, fi, borr] = await Promise.all([
      listarDias(db),
      contarEjerciciosPorDia(db),
      listarRutinaDia(db, diaHoy),
      listarSesiones(db),
      fechasEntrenadas(db),
      obtenerFechaInicio(db),
      leerBorradorEntrenamiento(db),
    ]);
    setDias(d);
    setConteos(cnt);
    setRutinaHoy(rut);
    setSesionesHoy(sesiones.filter((s) => s.fecha === hoy));
    setFechas(fchs);
    setTotalSesiones(sesiones.length);
    setFechaInicio(fi);
    setBorrador(borr && borr.ejercicios.length > 0 ? borr : null);
  }, [db, diaHoy, hoy]);

  const abrirNuevoEntreno = (dia?: number) => {
    const navegar = () => {
      if (dia) {
        router.push({ pathname: '/entrenar', params: { dia: String(dia) } });
      } else {
        router.push('/entrenar');
      }
    };
    if (!borrador) {
      navegar();
      return;
    }
    Alert.alert(
      'Entrenamiento en curso',
      `Tienes "${borrador.nombre || 'un entrenamiento'}" sin terminar. ¿Quieres continuar donde quedaste o empezar uno nuevo?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Continuar donde quedaste',
          onPress: () => router.push({ pathname: '/entrenar', params: { reanudar: '1' } }),
        },
        {
          text: 'Empezar nuevo',
          style: 'destructive',
          onPress: async () => {
            await cancelarAvisoDescanso();
            await borrarBorradorEntrenamiento(db);
            setBorrador(null);
            navegar();
          },
        },
      ]
    );
  };

  const descartarBorrador = () => {
    if (!borrador) return;
    Alert.alert(
      'Descartar entrenamiento en curso',
      `¿Seguro que quieres borrar el borrador de "${borrador.nombre || 'Entrenamiento'}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Descartar',
          style: 'destructive',
          onPress: async () => {
            await cancelarAvisoDescanso();
            await borrarBorradorEntrenamiento(db);
            setBorrador(null);
          },
        },
      ]
    );
  };

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const diasActivos = useMemo(() => dias.filter((d) => d.activo === 1).map((d) => d.dia), [dias]);
  const est = useMemo(
    () => calcularRacha(fechas, totalSesiones, diasActivos, fechaInicio),
    [fechas, totalSesiones, diasActivos, fechaInicio]
  );

  const semanaActual = useMemo(() => {
    const lun = inicioSemana(new Date());
    const setF = new Set(fechas);
    const setA = new Set(diasActivos);
    return Array.from({ length: 7 }, (_, i) => {
      const dt = sumarDias(lun, i);
      const iso = aISO(dt);
      const dow = i + 1;
      const entreno = setF.has(iso);
      const rutina = setA.has(dow);
      const faltado = !entreno && rutina && iso >= fechaInicio && iso < hoy;
      return { etiqueta: DIAS_CORTOS[i], iso, entreno, rutina, faltado, esHoy: iso === hoy };
    });
  }, [fechas, diasActivos, fechaInicio, hoy]);

  const infoHoy = dias.find((d) => d.dia === diaHoy);
  const activoHoy = infoHoy?.activo === 1;
  const diasConRutina = dias.filter((d) => d.activo === 1 || (conteos[d.dia] ?? 0) > 0);

  return (
    <Pantalla>
      <View style={{ gap: 2 }}>
        <Texto v="titulo">GymDiario</Texto>
        <Texto v="sec">{fechaLarga(hoy)}</Texto>
      </View>

      {borrador && (
        <Tarjeta
          style={{
            gap: 10,
            borderWidth: 1.5,
            borderColor: c.acento,
            backgroundColor: c.acentoSuave,
          }}
        >
          <Fila gap={8}>
            <Ionicons name="play-circle" size={24} color={c.acento} />
            <View style={{ flex: 1 }}>
              <Texto v="pequeno" negrita color={c.acento}>
                ENTRENAMIENTO EN CURSO (AUTOGUARDADO)
              </Texto>
              <Texto v="subtitulo" numberOfLines={1}>
                {borrador.nombre || 'Entrenamiento'}
              </Texto>
              <Texto v="pequeno">
                Ejercicio {(borrador.indiceActual ?? 0) + 1} de {borrador.ejercicios.length}
                {borrador.inicioMs
                  ? ` · ⏱ ${formatoDuracion(Math.max(60, Math.round((Date.now() - borrador.inicioMs) / 1000)))}`
                  : ''}
              </Texto>
            </View>
          </Fila>
          <Fila gap={8}>
            <Boton
              titulo="Continuar donde quedaste"
              icono="play"
              compacto
              onPress={() => router.push({ pathname: '/entrenar', params: { reanudar: '1' } })}
              style={{ flex: 1.6 }}
            />
            <Boton
              titulo="Descartar"
              tipo="secundario"
              compacto
              onPress={descartarBorrador}
              style={{ flex: 0.9 }}
            />
          </Fila>
        </Tarjeta>
      )}

      <Fila>
        <Tarjeta
          onPress={() => setModalCalendario(true)}
          style={{ flex: 1, alignItems: 'center', paddingVertical: 12 }}
        >
          <Fila gap={4}>
            <Texto v="subtitulo" color={c.acento}>
              {est.rachaActual}d
            </Texto>
            <Ionicons name="calendar-outline" size={14} color={c.acento} />
          </Fila>
          <Texto v="pequeno" style={{ textAlign: 'center' }}>
            Racha (ver mapa)
          </Texto>
        </Tarjeta>
        <Stat
          valor={est.metaEstaSemana > 0 ? `${est.estaSemana}/${est.metaEstaSemana}` : String(est.estaSemana)}
          etiqueta="Esta semana"
        />
        <Stat valor={String(est.totalSesiones)} etiqueta="Total días" />
      </Fila>

      {/* Mapa rápido de la semana actual (tocar abre el calendario completo verde/rojo) */}
      <Tarjeta onPress={() => setModalCalendario(true)} style={{ gap: 8 }}>
        <Fila style={{ justifyContent: 'space-between' }}>
          <Texto v="pequeno" negrita>
            MAPA DE ESTA SEMANA
          </Texto>
          <Texto v="pequeno" color={c.acento}>
            Ver calendario completo
          </Texto>
        </Fila>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {semanaActual.map((d) => (
            <View key={d.iso} style={{ alignItems: 'center', gap: 4, flex: 1 }}>
              <Texto v="pequeno" color={d.esHoy ? c.acento : c.textoSec} negrita={d.esHoy}>
                {d.etiqueta}
              </Texto>
              <View
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: 9,
                  backgroundColor: d.entreno ? verde : d.faltado ? rojo : 'transparent',
                  borderWidth: d.entreno || d.faltado ? 0 : d.rutina ? 2 : 1,
                  borderColor: d.esHoy ? c.acento : d.rutina ? c.acento : c.borde,
                }}
              />
            </View>
          ))}
        </View>
      </Tarjeta>

      <Tarjeta style={{ gap: 10 }}>
        <Fila style={{ justifyContent: 'space-between' }}>
          <View style={{ flex: 1, gap: 2 }}>
            <Texto v="pequeno">RUTINA DE HOY ({DIAS[diaHoy - 1].toUpperCase()})</Texto>
            <Texto v="subtitulo">
              {activoHoy ? infoHoy?.nombre || `Rutina de ${DIAS[diaHoy - 1]}` : 'Día de descanso'}
            </Texto>
          </View>
          {activoHoy && <Etiqueta texto={`${rutinaHoy.length} ej.`} />}
        </Fila>

        {activoHoy && rutinaHoy.length > 0 ? (
          <View style={{ gap: 6 }}>
            {rutinaHoy.map((ej, i) => (
              <Fila key={ej.id} style={{ justifyContent: 'space-between' }}>
                <Texto style={{ flex: 1 }} numberOfLines={1}>
                  {i + 1}. {ej.nombre}
                </Texto>
                <Texto v="sec">
                  {ej.series_obj}×{ej.reps_obj}{' '}
                  {ej.unidad !== 'reps' ? sufijoUnidad(normalizarUnidad(ej.unidad)) : ''}
                </Texto>
              </Fila>
            ))}
          </View>
        ) : (
          <Texto v="sec">
            {activoHoy
              ? 'Este día está activo, pero aún no tiene ejercicios.'
              : 'Hoy es descanso según tu rutina (tu racha no se corta). Igual puedes entrenar otra rutina o hacer un entrenamiento libre.'}
          </Texto>
        )}

        <Fila style={{ marginTop: 4 }}>
          {activoHoy && rutinaHoy.length > 0 ? (
            <Boton
              titulo="Iniciar entrenamiento"
              icono="play"
              onPress={() => abrirNuevoEntreno(diaHoy)}
              style={{ flex: 1 }}
            />
          ) : (
            <Boton
              titulo="Entrenar hoy"
              icono="play"
              onPress={() => setModalOtra(true)}
              style={{ flex: 1 }}
            />
          )}
        </Fila>

        <Fila>
          <Boton
            titulo="Otra rutina"
            icono="swap-horizontal"
            tipo="secundario"
            compacto
            onPress={() => setModalOtra(true)}
            style={{ flex: 1 }}
          />
          <Boton
            titulo="Editar rutina"
            icono="create-outline"
            tipo="secundario"
            compacto
            onPress={() => router.push(`/dia/${diaHoy}`)}
            style={{ flex: 1 }}
          />
        </Fila>
      </Tarjeta>

      {sesionesHoy.length > 0 && (
        <View style={{ gap: 8 }}>
          <Texto v="subtitulo">Registrado hoy</Texto>
          {sesionesHoy.map((s) => (
            <Tarjeta key={s.id} onPress={() => router.push(`/sesion/${s.id}`)}>
              <Fila style={{ justifyContent: 'space-between' }}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Texto negrita>{s.nombre || 'Entrenamiento'}</Texto>
                  <Texto v="sec">
                    {s.ejercicios} ejercicios · {s.series} series
                    {s.duracion_seg > 0 ? ` · ${formatoDuracion(s.duracion_seg)}` : ` · ${formatoKg(s.volumen)}`}
                  </Texto>
                </View>
                <Ionicons name="checkmark-circle" size={24} color={c.exito} />
              </Fila>
            </Tarjeta>
          ))}
        </View>
      )}

      {diasConRutina.length === 0 && (
        <Tarjeta onPress={() => router.push('/(tabs)/rutina')} style={{ gap: 6 }}>
          <Fila gap={10}>
            <Ionicons name="calendar-outline" size={24} color={c.acento} />
            <View style={{ flex: 1 }}>
              <Texto negrita>Configura tu semana</Texto>
              <Texto v="sec">Elige qué días vas al gimnasio y agrega tus ejercicios.</Texto>
            </View>
            <Ionicons name="chevron-forward" size={20} color={c.textoSec} />
          </Fila>
        </Tarjeta>
      )}

      {/* Modal: Mapa de calendario verde/rojo */}
      <Modal
        visible={modalCalendario}
        transparent
        animationType="fade"
        onRequestClose={() => setModalCalendario(false)}
      >
        <Pressable
          onPress={() => setModalCalendario(false)}
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', padding: 18 }}
        >
          <Pressable
            onPress={() => {}}
            style={{
              backgroundColor: c.superficie,
              borderRadius: 16,
              padding: 16,
              gap: 12,
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: c.borde,
            }}
          >
            <Fila style={{ justifyContent: 'space-between' }}>
              <Texto v="subtitulo">Mapa de asistencia y racha</Texto>
              <Pressable onPress={() => setModalCalendario(false)} hitSlop={10}>
                <Ionicons name="close" size={24} color={c.texto} />
              </Pressable>
            </Fila>
            <Texto v="pequeno">
              Tu racha se basa en cumplir los días semanales de tu rutina ({est.metaEstaSemana} por semana). Los
              descansos no la cortan y si compensas otro día de la semana sigue viva.
            </Texto>
            <CalendarioMes fechas={fechas} diasActivos={diasActivos} fechaInicio={fechaInicio} />
            <Boton titulo="Cerrar" tipo="secundario" compacto onPress={() => setModalCalendario(false)} />
          </Pressable>
        </Pressable>
      </Modal>

      {/* Modal: Elegir otra rutina */}
      <Modal visible={modalOtra} transparent animationType="fade" onRequestClose={() => setModalOtra(false)}>
        <Pressable
          onPress={() => setModalOtra(false)}
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', padding: 20 }}
        >
          <Pressable
            onPress={() => {}}
            style={{
              backgroundColor: c.superficie,
              borderRadius: 16,
              padding: 16,
              maxHeight: '80%',
              gap: 10,
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: c.borde,
            }}
          >
            <Texto v="subtitulo">¿Qué rutina vas a entrenar?</Texto>
            <ScrollView contentContainerStyle={{ gap: 8 }}>
              <Tarjeta
                onPress={() => {
                  setModalOtra(false);
                  abrirNuevoEntreno();
                }}
              >
                <Fila style={{ justifyContent: 'space-between' }}>
                  <View>
                    <Texto negrita>Entrenamiento libre</Texto>
                    <Texto v="pequeno">Agrega los ejercicios que quieras sobre la marcha</Texto>
                  </View>
                  <Ionicons name="add-circle-outline" size={22} color={c.acento} />
                </Fila>
              </Tarjeta>

              {dias.map((d) => {
                const cant = conteos[d.dia] ?? 0;
                if (cant === 0) return null;
                return (
                  <Tarjeta
                    key={d.dia}
                    onPress={() => {
                      setModalOtra(false);
                      abrirNuevoEntreno(d.dia);
                    }}
                  >
                    <Fila style={{ justifyContent: 'space-between' }}>
                      <View style={{ flex: 1 }}>
                        <Texto negrita>
                          {DIAS[d.dia - 1]}
                          {d.nombre ? ` — ${d.nombre}` : ''}
                        </Texto>
                        <Texto v="pequeno">{cant} ejercicios</Texto>
                      </View>
                      <Ionicons name="play-circle-outline" size={22} color={c.acento} />
                    </Fila>
                  </Tarjeta>
                );
              })}
            </ScrollView>
            <Boton titulo="Cerrar" tipo="secundario" compacto onPress={() => setModalOtra(false)} />
          </Pressable>
        </Pressable>
      </Modal>
    </Pantalla>
  );
}
