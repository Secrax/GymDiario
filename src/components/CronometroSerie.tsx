import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { formatoReloj } from '@/utils/descanso';
import { useTema } from '@/theme/TemaContext';
import { Fila, Texto } from './ui';

/** Cronómetro en vivo para ejercicios medidos por tiempo (ej. Plancha, Wall sit, Dead hang). */
export function CronometroSerie({ onAnotar }: { onAnotar: (segundos: number) => void }) {
  const { c } = useTema();
  const [segundos, setSegundos] = useState(0);
  const [corriendo, setCorriendo] = useState(false);

  useEffect(() => {
    if (!corriendo) return;
    const id = setInterval(() => setSegundos((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [corriendo]);

  const anotar = () => {
    if (segundos <= 0) return;
    setCorriendo(false);
    onAnotar(segundos);
    setSegundos(0);
  };

  return (
    <View
      style={{
        backgroundColor: c.superficie2,
        borderRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 8,
      }}
    >
      <Fila style={{ justifyContent: 'space-between' }}>
        <Fila gap={6}>
          <Ionicons name="stopwatch-outline" size={18} color={c.acento} />
          <Texto negrita color={corriendo ? c.acento : c.texto}>
            {formatoReloj(segundos)}
          </Texto>
          <Texto v="pequeno">({segundos}s)</Texto>
        </Fila>

        <Fila gap={6}>
          <Pressable
            onPress={() => setCorriendo((x) => !x)}
            style={{
              backgroundColor: c.acento,
              paddingHorizontal: 10,
              paddingVertical: 5,
              borderRadius: 8,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Ionicons name={corriendo ? 'pause' : 'play'} size={14} color={c.sobreAcento} />
            <Texto v="pequeno" negrita color={c.sobreAcento}>
              {corriendo ? 'Pausar' : 'Iniciar'}
            </Texto>
          </Pressable>

          {segundos > 0 && (
            <>
              <Pressable
                onPress={anotar}
                style={{
                  backgroundColor: c.exito,
                  paddingHorizontal: 10,
                  paddingVertical: 5,
                  borderRadius: 8,
                }}
              >
                <Texto v="pequeno" negrita color="#FFFFFF">
                  Anotar
                </Texto>
              </Pressable>
              <Pressable
                onPress={() => {
                  setCorriendo(false);
                  setSegundos(0);
                }}
                hitSlop={8}
                style={{ padding: 4 }}
              >
                <Ionicons name="refresh" size={16} color={c.textoSec} />
              </Pressable>
            </>
          )}
        </Fila>
      </Fila>
    </View>
  );
}
