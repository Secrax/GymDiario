import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { DIAS_CORTOS, MESES, aISO, diaSemana, fechaCorta, hoyISO } from '@/utils/fecha';
import { useTema } from '@/theme/TemaContext';
import { Fila, Texto } from './ui';

export function CalendarioMes({
  fechas,
  diasActivos = [],
  fechaInicio,
}: {
  fechas: string[];
  diasActivos?: number[];
  fechaInicio?: string;
}) {
  const { c, f, oscuro } = useTema();
  const hoy = new Date();
  const hoyStr = hoyISO();
  const [anio, setAnio] = useState(hoy.getFullYear());
  const [mes, setMes] = useState(hoy.getMonth()); // 0..11

  const setFechas = useMemo(() => new Set(fechas), [fechas]);
  const setActivos = useMemo(() => new Set(diasActivos), [diasActivos]);
  const inicio = fechaInicio || hoyStr;

  const verde = oscuro ? '#43A047' : '#2E7D32';
  const rojo = oscuro ? '#EF5350' : '#D32F2F';

  const celdas = useMemo(() => {
    const primero = new Date(anio, mes, 1);
    const offset = diaSemana(primero) - 1; // 0 = lunes
    const diasEnMes = new Date(anio, mes + 1, 0).getDate();
    const arr: Array<{ dia: number | null; iso: string | null; dow: number }> = [];
    for (let i = 0; i < offset; i++) arr.push({ dia: null, iso: null, dow: 0 });
    for (let d = 1; d <= diasEnMes; d++) {
      const dt = new Date(anio, mes, d);
      arr.push({ dia: d, iso: aISO(dt), dow: diaSemana(dt) });
    }
    while (arr.length % 7 !== 0) arr.push({ dia: null, iso: null, dow: 0 });
    return arr;
  }, [anio, mes]);

  const cambiarMes = (delta: -1 | 1) => {
    let m = mes + delta;
    let y = anio;
    if (m < 0) {
      m = 11;
      y -= 1;
    } else if (m > 11) {
      m = 0;
      y += 1;
    }
    setMes(m);
    setAnio(y);
  };

  const tituloMes = `${MESES[mes][0].toUpperCase()}${MESES[mes].slice(1)} ${anio}`;

  return (
    <View style={{ gap: 10 }}>
      <Fila style={{ justifyContent: 'space-between' }}>
        <Pressable onPress={() => cambiarMes(-1)} hitSlop={10} style={{ padding: 4 }}>
          <Ionicons name="chevron-back" size={22} color={c.texto} />
        </Pressable>
        <Texto negrita>{tituloMes}</Texto>
        <Pressable onPress={() => cambiarMes(1)} hitSlop={10} style={{ padding: 4 }}>
          <Ionicons name="chevron-forward" size={22} color={c.texto} />
        </Pressable>
      </Fila>

      <View style={{ flexDirection: 'row' }}>
        {DIAS_CORTOS.map((d, idx) => {
          const esRutina = setActivos.has(idx + 1);
          return (
            <View key={d} style={{ flex: 1, alignItems: 'center' }}>
              <Texto v="pequeno" negrita color={esRutina ? c.acento : c.textoSec}>
                {d}
              </Texto>
            </View>
          );
        })}
      </View>

      <View style={{ gap: 6 }}>
        {Array.from({ length: celdas.length / 7 }).map((_, fila) => (
          <View key={fila} style={{ flexDirection: 'row' }}>
            {celdas.slice(fila * 7, fila * 7 + 7).map((celda, col) => {
              const iso = celda.iso;
              const entrenado = !!iso && setFechas.has(iso);
              const esHoy = iso === hoyStr;
              const esDiaRutina = celda.dow > 0 && setActivos.has(celda.dow);
              // Rojo: era día de rutina, ya pasó (< hoy), desde la fecha de registro y no fue
              const faltado = !!iso && !entrenado && esDiaRutina && iso >= inicio && iso < hoyStr;

              const bg = entrenado ? verde : faltado ? rojo : 'transparent';
              const txtColor = entrenado || faltado ? '#FFFFFF' : c.texto;

              return (
                <View key={col} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', height: 38 }}>
                  {celda.dia !== null && (
                    <View style={{ alignItems: 'center', gap: 2 }}>
                      <View
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: 15,
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: bg,
                          borderWidth: esHoy ? 2 : esDiaRutina && !entrenado && !faltado && iso && iso >= hoyStr ? 1 : 0,
                          borderColor: esHoy ? c.acento : c.borde,
                        }}
                      >
                        <Texto
                          style={{
                            fontSize: f(13),
                            fontWeight: entrenado || faltado || esHoy ? '700' : '400',
                            color: txtColor,
                          }}
                        >
                          {celda.dia}
                        </Texto>
                      </View>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        ))}
      </View>

      <Fila style={{ flexWrap: 'wrap', justifyContent: 'center', gap: 12, paddingTop: 4 }}>
        <Fila gap={5}>
          <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: verde }} />
          <Texto v="pequeno">Fuiste</Texto>
        </Fila>
        <Fila gap={5}>
          <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: rojo }} />
          <Texto v="pequeno">Faltaste (rutina)</Texto>
        </Fila>
        <Fila gap={5}>
          <View
            style={{
              width: 10,
              height: 10,
              borderRadius: 5,
              borderWidth: 1,
              borderColor: c.borde,
            }}
          />
          <Texto v="pequeno">Descanso / pendiente</Texto>
        </Fila>
      </Fila>
      <Texto v="pequeno" style={{ textAlign: 'center' }}>
        Seguimiento desde {fechaCorta(inicio)}
      </Texto>
    </View>
  );
}
