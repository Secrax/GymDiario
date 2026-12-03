import { useCallback, useState } from 'react';
import { Switch, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  contarEjerciciosPorDia,
  guardarDia,
  listarDias,
  type DiaRutina,
} from '@/db/repo';
import { DIAS } from '@/utils/fecha';
import { useTema } from '@/theme/TemaContext';
import { Etiqueta, Fila, Pantalla, Tarjeta, Texto } from '@/components/ui';

export default function RutinaScreen() {
  const db = useSQLiteContext();
  const { c } = useTema();
  const [dias, setDias] = useState<DiaRutina[]>([]);
  const [conteos, setConteos] = useState<Record<number, number>>({});

  const cargar = useCallback(async () => {
    const [d, cnt] = await Promise.all([listarDias(db), contarEjerciciosPorDia(db)]);
    setDias(d);
    setConteos(cnt);
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const toggleDia = async (d: DiaRutina, activo: boolean) => {
    await guardarDia(db, d.dia, d.nombre, activo);
    setDias((prev) => prev.map((x) => (x.dia === d.dia ? { ...x, activo: activo ? 1 : 0 } : x)));
  };

  const activos = dias.filter((d) => d.activo === 1).length;

  return (
    <Pantalla>
      <Tarjeta style={{ gap: 4 }}>
        <Texto v="subtitulo">Tu semana de gimnasio</Texto>
        <Texto v="sec">
          Activa los días fijos que vas al gimnasio ({activos} de 7) y toca cada día para armar su rutina.
        </Texto>
      </Tarjeta>

      {dias.map((d) => {
        const cant = conteos[d.dia] ?? 0;
        const activo = d.activo === 1;
        return (
          <Tarjeta key={d.dia} onPress={() => router.push(`/dia/${d.dia}`)}>
            <Fila style={{ justifyContent: 'space-between' }}>
              <View style={{ flex: 1, gap: 4 }}>
                <Fila gap={8}>
                  <Texto v="subtitulo">{DIAS[d.dia - 1]}</Texto>
                  {activo ? (
                    <Etiqueta texto="Día de entreno" />
                  ) : (
                    <Texto v="pequeno">Descanso</Texto>
                  )}
                </Fila>
                <Texto v="sec">
                  {d.nombre ? d.nombre : activo ? 'Sin nombre de rutina' : 'Toca para configurar'}
                </Texto>
                <Texto v="pequeno">
                  {cant === 0
                    ? 'Sin ejercicios'
                    : cant === 1
                      ? '1 ejercicio'
                      : `${cant} ejercicios`}
                </Texto>
              </View>

              <Fila gap={4}>
                <Switch
                  value={activo}
                  onValueChange={(v) => toggleDia(d, v)}
                  trackColor={{ false: c.superficie2, true: c.acentoSuave }}
                  thumbColor={activo ? c.acento : c.textoSec}
                />
                <Ionicons name="chevron-forward" size={20} color={c.textoSec} />
              </Fila>
            </Fila>
          </Tarjeta>
        );
      })}
    </Pantalla>
  );
}
