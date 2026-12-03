import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { DIAS_CORTOS, MESES, aISO, diaSemana, hoyISO } from '@/utils/fecha';
import { useTema } from '@/theme/TemaContext';
import { Fila, Texto } from './ui';

export function CalendarioMes({ fechas }: { fechas: string[] }) {
  const { c, f } = useTema();
  const hoy = new Date();
  const hoyStr = hoyISO();
  const [anio, setAnio] = useState(hoy.getFullYear());
  const [mes, setMes] = useState(hoy.getMonth()); // 0..11

  const setFechas = useMemo(() => new Set(fechas), [fechas]);

  const celdas = useMemo(() => {
    const primero = new Date(anio, mes, 1);
    const offset = diaSemana(primero) - 1; // 0 = lunes
    const diasEnMes = new Date(anio, mes + 1, 0).getDate();
    const arr: Array<{ dia: number | null; iso: string | null }> = [];
    for (let i = 0; i < offset; i++) arr.push({ dia: null, iso: null });
    for (let d = 1; d <= diasEnMes; d++) {
      arr.push({ dia: d, iso: aISO(new Date(anio, mes, d)) });
    }
    while (arr.length % 7 !== 0) arr.push({ dia: null, iso: null });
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
        {DIAS_CORTOS.map((d) => (
          <View key={d} style={{ flex: 1, alignItems: 'center' }}>
            <Texto v="pequeno" negrita>
              {d}
            </Texto>
          </View>
        ))}
      </View>

      <View style={{ gap: 6 }}>
        {Array.from({ length: celdas.length / 7 }).map((_, fila) => (
          <View key={fila} style={{ flexDirection: 'row' }}>
            {celdas.slice(fila * 7, fila * 7 + 7).map((celda, col) => {
              const entrenado = !!celda.iso && setFechas.has(celda.iso);
              const esHoy = celda.iso === hoyStr;
              return (
                <View key={col} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', height: 34 }}>
                  {celda.dia !== null && (
                    <View
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 15,
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: entrenado ? c.acento : 'transparent',
                        borderWidth: esHoy ? 2 : 0,
                        borderColor: entrenado ? c.texto : c.acento,
                      }}
                    >
                      <Texto
                        style={{
                          fontSize: f(13),
                          fontWeight: entrenado || esHoy ? '700' : '400',
                          color: entrenado ? c.sobreAcento : c.texto,
                        }}
                      >
                        {celda.dia}
                      </Texto>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}
