import { useCallback, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  contarEjerciciosPorDia,
  fechasEntrenadas,
  listarDias,
  listarRutinaDia,
  listarSesiones,
  type DiaRutina,
  type RutinaEjercicio,
  type SesionResumen,
} from '@/db/repo';
import { DIAS, diaSemana, fechaLarga, hoyISO } from '@/utils/fecha';
import { formatoKg } from '@/utils/numeros';
import { calcularRacha } from '@/utils/racha';
import { useTema } from '@/theme/TemaContext';
import { Boton, Etiqueta, Fila, Pantalla, Stat, Tarjeta, Texto } from '@/components/ui';

export default function HoyScreen() {
  const db = useSQLiteContext();
  const { c } = useTema();

  const hoy = hoyISO();
  const diaHoy = diaSemana(new Date());

  const [dias, setDias] = useState<DiaRutina[]>([]);
  const [conteos, setConteos] = useState<Record<number, number>>({});
  const [rutinaHoy, setRutinaHoy] = useState<RutinaEjercicio[]>([]);
  const [sesionesHoy, setSesionesHoy] = useState<SesionResumen[]>([]);
  const [racha, setRacha] = useState({ actual: 0, semana: 0, total: 0 });
  const [modalOtra, setModalOtra] = useState(false);

  const cargar = useCallback(async () => {
    const [d, cnt, rut, sesiones, fechas] = await Promise.all([
      listarDias(db),
      contarEjerciciosPorDia(db),
      listarRutinaDia(db, diaHoy),
      listarSesiones(db),
      fechasEntrenadas(db),
    ]);
    setDias(d);
    setConteos(cnt);
    setRutinaHoy(rut);
    setSesionesHoy(sesiones.filter((s) => s.fecha === hoy));
    const est = calcularRacha(fechas, sesiones.length);
    setRacha({ actual: est.rachaActual, semana: est.estaSemana, total: est.totalSesiones });
  }, [db, diaHoy, hoy]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const infoHoy = dias.find((d) => d.dia === diaHoy);
  const activoHoy = infoHoy?.activo === 1;
  const diasConRutina = dias.filter((d) => d.activo === 1 || (conteos[d.dia] ?? 0) > 0);

  return (
    <Pantalla>
      <View style={{ gap: 2 }}>
        <Texto v="titulo">GymDiario</Texto>
        <Texto v="sec">{fechaLarga(hoy)}</Texto>
      </View>

      <Fila>
        <Stat valor={`${racha.actual}d`} etiqueta="Racha actual" />
        <Stat valor={String(racha.semana)} etiqueta="Esta semana" />
        <Stat valor={String(racha.total)} etiqueta="Total días" />
      </Fila>

      <Tarjeta style={{ gap: 10 }}>
        <Fila style={{ justifyContent: 'space-between' }}>
          <View style={{ flex: 1, gap: 2 }}>
            <Texto v="pequeno">RUTINA DE HOY ({DIAS[diaHoy - 1].toUpperCase()})</Texto>
            <Texto v="subtitulo">
              {activoHoy
                ? infoHoy?.nombre || `Rutina de ${DIAS[diaHoy - 1]}`
                : 'Día de descanso'}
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
                  {ej.series_obj}×{ej.reps_obj}
                </Texto>
              </Fila>
            ))}
          </View>
        ) : (
          <Texto v="sec">
            {activoHoy
              ? 'Este día está activo, pero aún no tiene ejercicios.'
              : 'Hoy no tienes rutina fijada. Igual puedes entrenar otra rutina o hacer un entrenamiento libre.'}
          </Texto>
        )}

        <Fila style={{ marginTop: 4 }}>
          {activoHoy && rutinaHoy.length > 0 ? (
            <Boton
              titulo="Iniciar entrenamiento"
              icono="play"
              onPress={() => router.push({ pathname: '/entrenar', params: { dia: String(diaHoy) } })}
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
                    {s.ejercicios} ejercicios · {s.series} series · {formatoKg(s.volumen)}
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
                  router.push('/entrenar');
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
                      router.push({ pathname: '/entrenar', params: { dia: String(d.dia) } });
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
