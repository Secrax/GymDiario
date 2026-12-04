import { useEffect, useState } from 'react';
import { Pressable, Vibration, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { formatoReloj } from '@/utils/descanso';
import { useTema } from '@/theme/TemaContext';
import { Fila, Texto } from './ui';

export function TemporizadorDescanso({
  segundosIniciales,
  etiqueta,
  onCerrar,
}: {
  segundosIniciales: number;
  etiqueta?: string;
  onCerrar: () => void;
}) {
  const { c } = useTema();
  const [restante, setRestante] = useState(segundosIniciales);
  const [activo, setActivo] = useState(true);
  const [termino, setTermino] = useState(false);

  useEffect(() => {
    setRestante(segundosIniciales);
    setActivo(true);
    setTermino(false);
  }, [segundosIniciales]);

  useEffect(() => {
    if (!activo || restante <= 0) return;
    const id = setInterval(() => {
      setRestante((prev) => {
        if (prev <= 1) {
          setActivo(false);
          setTermino(true);
          Vibration.vibrate([0, 350, 150, 350]);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [activo, restante]);

  const ajustar = (delta: number) => {
    setTermino(false);
    setRestante((prev) => Math.max(5, prev + delta));
    setActivo(true);
  };

  return (
    <View
      style={{
        backgroundColor: termino ? c.exito : c.superficie,
        borderTopWidth: 2,
        borderTopColor: termino ? c.exito : c.acento,
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 8,
      }}
    >
      <Fila style={{ justifyContent: 'space-between' }}>
        <Fila gap={8}>
          <Ionicons
            name={termino ? 'checkmark-circle' : 'timer-outline'}
            size={22}
            color={termino ? '#FFFFFF' : c.acento}
          />
          <View>
            <Texto v="pequeno" color={termino ? '#FFFFFF' : c.textoSec}>
              {termino ? '¡Descanso terminado!' : etiqueta ? `Descanso · ${etiqueta}` : 'Descanso'}
            </Texto>
            <Texto v="subtitulo" color={termino ? '#FFFFFF' : c.texto}>
              {formatoReloj(restante)}
            </Texto>
          </View>
        </Fila>

        <Fila gap={8}>
          {!termino && (
            <>
              <Pressable
                onPress={() => ajustar(-30)}
                style={{
                  backgroundColor: c.superficie2,
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                  borderRadius: 8,
                }}
              >
                <Texto v="pequeno" negrita>
                  -30s
                </Texto>
              </Pressable>
              <Pressable
                onPress={() => ajustar(30)}
                style={{
                  backgroundColor: c.superficie2,
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                  borderRadius: 8,
                }}
              >
                <Texto v="pequeno" negrita>
                  +30s
                </Texto>
              </Pressable>
              <Pressable
                onPress={() => setActivo((a) => !a)}
                style={{
                  backgroundColor: c.acento,
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                  borderRadius: 8,
                }}
              >
                <Ionicons name={activo ? 'pause' : 'play'} size={16} color={c.sobreAcento} />
              </Pressable>
            </>
          )}
          <Pressable onPress={onCerrar} hitSlop={10} style={{ padding: 4 }}>
            <Ionicons name="close" size={22} color={termino ? '#FFFFFF' : c.textoSec} />
          </Pressable>
        </Fila>
      </Fila>
    </View>
  );
}
