import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import Ionicons from '@expo/vector-icons/Ionicons';
import { listarSesiones, type SesionResumen } from '@/db/repo';
import { fechaLarga, formatoDuracion } from '@/utils/fecha';
import { formatoKg } from '@/utils/numeros';
import { useTema } from '@/theme/TemaContext';
import { Fila, Pantalla, Tarjeta, Texto, Vacio } from '@/components/ui';

export default function HistorialScreen() {
  const db = useSQLiteContext();
  const { c } = useTema();
  const [sesiones, setSesiones] = useState<SesionResumen[]>([]);

  const cargar = useCallback(async () => {
    setSesiones(await listarSesiones(db));
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  return (
    <Pantalla>
      {sesiones.length === 0 ? (
        <Vacio
          icono="time-outline"
          titulo="Aún no hay entrenamientos"
          texto="Cuando registres tu primer entrenamiento aparecerá aquí para que puedas revisarlo o editarlo."
        />
      ) : (
        sesiones.map((s) => (
          <Tarjeta key={s.id} onPress={() => router.push(`/sesion/${s.id}`)}>
            <Fila style={{ justifyContent: 'space-between' }}>
              <View style={{ flex: 1, gap: 4 }}>
                <Texto v="pequeno">{fechaLarga(s.fecha)}</Texto>
                <Texto v="subtitulo">{s.nombre || 'Entrenamiento'}</Texto>
                <Texto v="sec">
                  {s.ejercicios} {s.ejercicios === 1 ? 'ejercicio' : 'ejercicios'} · {s.series}{' '}
                  {s.series === 1 ? 'serie' : 'series'}
                  {s.duracion_seg > 0 ? ` · ⏱ ${formatoDuracion(s.duracion_seg)}` : ` · ${formatoKg(s.volumen)}`}
                </Texto>
                {s.notas ? (
                  <Texto v="pequeno" numberOfLines={2}>
                    {s.notas}
                  </Texto>
                ) : null}
              </View>
              <Ionicons name="chevron-forward" size={20} color={c.textoSec} />
            </Fila>
          </Tarjeta>
        ))
      )}
    </Pantalla>
  );
}
