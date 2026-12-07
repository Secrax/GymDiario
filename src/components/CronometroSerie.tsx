import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Pressable, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { formatoReloj } from '@/utils/descanso';
import { useTema } from '@/theme/TemaContext';
import { Fila, Texto } from './ui';

/**
 * Cronómetro en vivo por reloj real (Date.now) para ejercicios medidos por tiempo
 * (Plancha, Wall sit, Dead hang, Copenhague). Sigue contando aunque apagues la pantalla o salgas de la app.
 */
export function CronometroSerie({ onAnotar }: { onAnotar: (segundos: number) => void }) {
  const { c } = useTema();
  const [segundos, setSegundos] = useState(0);
  const [corriendo, setCorriendo] = useState(false);

  const inicioMsRef = useRef<number | null>(null);
  const acumuladoMsRef = useRef<number>(0);

  const sincronizar = useCallback(() => {
    const totalMs =
      acumuladoMsRef.current + (inicioMsRef.current ? Date.now() - inicioMsRef.current : 0);
    setSegundos(Math.max(0, Math.floor(totalMs / 1000)));
  }, []);

  useEffect(() => {
    if (!corriendo) return;
    sincronizar();
    const id = setInterval(sincronizar, 250);
    return () => clearInterval(id);
  }, [corriendo, sincronizar]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (next) => {
      if (next === 'active') sincronizar();
    });
    return () => sub.remove();
  }, [sincronizar]);

  const toggle = () => {
    if (corriendo) {
      if (inicioMsRef.current) {
        acumuladoMsRef.current += Date.now() - inicioMsRef.current;
        inicioMsRef.current = null;
      }
      setCorriendo(false);
      sincronizar();
    } else {
      inicioMsRef.current = Date.now();
      setCorriendo(true);
    }
  };

  const reiniciar = () => {
    inicioMsRef.current = null;
    acumuladoMsRef.current = 0;
    setCorriendo(false);
    setSegundos(0);
  };

  const anotar = () => {
    const totalMs =
      acumuladoMsRef.current + (inicioMsRef.current ? Date.now() - inicioMsRef.current : 0);
    const totalSeg = Math.max(0, Math.floor(totalMs / 1000));
    if (totalSeg <= 0) return;
    reiniciar();
    onAnotar(totalSeg);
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
          <Texto
            negrita
            color={corriendo ? c.acento : c.texto}
            style={{ fontVariant: ['tabular-nums'] }}
          >
            {formatoReloj(segundos)}
          </Texto>
          <Texto v="pequeno">({segundos}s)</Texto>
        </Fila>

        <Fila gap={6}>
          <Pressable
            onPress={toggle}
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
              <Pressable onPress={reiniciar} hitSlop={8} style={{ padding: 4 }}>
                <Ionicons name="refresh" size={16} color={c.textoSec} />
              </Pressable>
            </>
          )}
        </Fila>
      </Fila>
    </View>
  );
}
