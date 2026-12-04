import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Vibration, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { formatoReloj } from '@/utils/descanso';
import { useTema } from '@/theme/TemaContext';
import { Fila, Texto } from './ui';

const PRESETS_SEG = [60, 90, 120, 180, 300];

export function TemporizadorDescanso({
  segundosIniciales,
  etiqueta,
  rangoTexto,
  objetivoTexto,
  onCerrar,
}: {
  segundosIniciales: number;
  etiqueta?: string;
  rangoTexto?: string;
  objetivoTexto?: string;
  onCerrar: () => void;
}) {
  const { c, f } = useTema();
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, 18) + 12;

  const [totalBase, setTotalBase] = useState(Math.max(10, segundosIniciales));
  const [restante, setRestante] = useState(Math.max(10, segundosIniciales));
  const [activo, setActivo] = useState(true);
  const [termino, setTermino] = useState(false);
  const [minimizado, setMinimizado] = useState(false);

  useEffect(() => {
    const base = Math.max(10, segundosIniciales);
    setTotalBase(base);
    setRestante(base);
    setActivo(true);
    setTermino(false);
    setMinimizado(false);
  }, [segundosIniciales]);

  useEffect(() => {
    if (!activo || restante <= 0) return;
    const id = setInterval(() => {
      setRestante((prev) => {
        if (prev <= 1) {
          setActivo(false);
          setTermino(true);
          setMinimizado(false); // re-abrir grande al terminar para avisar claramente
          Vibration.vibrate([0, 350, 150, 350, 150, 400]);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [activo, restante]);

  const ajustar = (delta: number) => {
    setTermino(false);
    setRestante((prev) => {
      const next = Math.max(5, prev + delta);
      if (next > totalBase) setTotalBase(next);
      return next;
    });
    setActivo(true);
  };

  const reiniciar = (seg?: number) => {
    const nuevo = Math.max(10, seg ?? segundosIniciales);
    setTotalBase(nuevo);
    setRestante(nuevo);
    setTermino(false);
    setActivo(true);
  };

  const progreso = totalBase > 0 ? Math.max(0, Math.min(1, restante / totalBase)) : 0;

  // Cuando está minimizado se muestra arriba de la pantalla (NUNCA tapado por la barra de Android)
  if (minimizado) {
    return (
      <Pressable
        onPress={() => setMinimizado(false)}
        style={({ pressed }) => ({
          marginHorizontal: 16,
          marginTop: 8,
          backgroundColor: termino ? c.exito : c.acento,
          borderRadius: 14,
          paddingHorizontal: 14,
          paddingVertical: 10,
          opacity: pressed ? 0.9 : 1,
        })}
      >
        <Fila style={{ justifyContent: 'space-between' }}>
          <Fila gap={10} style={{ flex: 1 }}>
            <Ionicons
              name={termino ? 'checkmark-circle' : 'timer'}
              size={22}
              color={termino ? '#FFFFFF' : c.sobreAcento}
            />
            <View style={{ flex: 1 }}>
              <Texto
                negrita
                color={termino ? '#FFFFFF' : c.sobreAcento}
                style={{ fontVariant: ['tabular-nums'], fontSize: f(18) }}
              >
                {formatoReloj(restante)}
              </Texto>
              <Texto
                v="pequeno"
                color={termino ? '#FFFFFFDD' : c.sobreAcento + 'DD'}
                numberOfLines={1}
              >
                {termino ? '¡Descanso listo! Toca para abrir' : 'Descansando · Toca para agrandar'}
              </Texto>
            </View>
          </Fila>
          <Fila gap={8}>
            {!termino && (
              <Pressable
                onPress={(e) => {
                  e.stopPropagation();
                  setActivo((a) => !a);
                }}
                hitSlop={8}
                style={{
                  backgroundColor: 'rgba(255,255,255,0.22)',
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Ionicons
                  name={activo ? 'pause' : 'play'}
                  size={18}
                  color={termino ? '#FFFFFF' : c.sobreAcento}
                />
              </Pressable>
            )}
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                onCerrar();
              }}
              hitSlop={8}
              style={{
                backgroundColor: 'rgba(255,255,255,0.22)',
                width: 38,
                height: 38,
                borderRadius: 10,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="close" size={20} color={termino ? '#FFFFFF' : c.sobreAcento} />
            </Pressable>
          </Fila>
        </Fila>
      </Pressable>
    );
  }

  return (
    <Modal
      visible
      transparent
      animationType="slide"
      statusBarTranslucent={false}
      onRequestClose={() => (termino ? onCerrar() : setMinimizado(true))}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.68)',
          justifyContent: 'flex-end',
        }}
      >
        <View
          style={{
            backgroundColor: c.superficie,
            borderTopLeftRadius: 26,
            borderTopRightRadius: 26,
            paddingHorizontal: 20,
            paddingTop: 20,
            paddingBottom: bottomPad,
            gap: 16,
            borderTopWidth: 1,
            borderColor: termino ? c.exito : c.borde,
          }}
        >
          {/* Cabecera */}
          <Fila style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <View style={{ flex: 1, paddingRight: 10, gap: 3 }}>
              <Fila gap={6}>
                <Ionicons
                  name={termino ? 'checkmark-circle' : 'timer-outline'}
                  size={20}
                  color={termino ? c.exito : c.acento}
                />
                <Texto v="pequeno" negrita color={termino ? c.exito : c.acento}>
                  {termino ? '¡DESCANSO TERMINADO!' : 'TEMPORIZADOR DE DESCANSO'}
                </Texto>
              </Fila>
              {etiqueta ? (
                <Texto v="subtitulo" numberOfLines={2}>
                  {etiqueta}
                </Texto>
              ) : null}
              {rangoTexto ? (
                <Texto v="pequeno">
                  Sugerido{objetivoTexto ? ` (${objetivoTexto})` : ''}: {rangoTexto}
                </Texto>
              ) : null}
            </View>

            {!termino && (
              <Pressable
                onPress={() => setMinimizado(true)}
                style={({ pressed }) => ({
                  backgroundColor: c.superficie2,
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  borderRadius: 12,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 4,
                  opacity: pressed ? 0.75 : 1,
                })}
              >
                <Ionicons name="chevron-down" size={18} color={c.texto} />
                <Texto v="pequeno" negrita>
                  Minimizar
                </Texto>
              </Pressable>
            )}
          </Fila>

          {/* Reloj gigante y barra de progreso */}
          <View
            style={{
              backgroundColor: termino ? c.exito + '18' : c.superficie2,
              borderRadius: 20,
              paddingVertical: 24,
              paddingHorizontal: 16,
              alignItems: 'center',
              gap: 14,
              borderWidth: 2,
              borderColor: termino ? c.exito : activo ? c.acento + '55' : c.borde,
            }}
          >
            <Texto
              negrita
              color={termino ? c.exito : c.texto}
              style={{
                fontSize: Math.round(f(64)),
                lineHeight: Math.round(f(72)),
                fontVariant: ['tabular-nums'],
                letterSpacing: 1,
              }}
            >
              {formatoReloj(restante)}
            </Texto>

            <View
              style={{
                width: '100%',
                height: 10,
                borderRadius: 99,
                backgroundColor: c.borde,
                overflow: 'hidden',
              }}
            >
              <View
                style={{
                  width: `${Math.round((termino ? 1 : progreso) * 100)}%`,
                  height: '100%',
                  borderRadius: 99,
                  backgroundColor: termino ? c.exito : c.acento,
                }}
              />
            </View>

            <Texto v="sec" color={termino ? c.exito : c.textoSec} negrita={termino}>
              {termino
                ? '¡Listo para la siguiente serie!'
                : activo
                  ? 'Cuenta regresiva en curso'
                  : 'En pausa'}
            </Texto>
          </View>

          {/* Botones rápidos de tiempo predefinido */}
          <View style={{ gap: 6 }}>
            <Texto v="pequeno">Cambiar tiempo rápido:</Texto>
            <Fila gap={8} style={{ justifyContent: 'space-between' }}>
              {PRESETS_SEG.map((seg) => (
                <Pressable
                  key={seg}
                  onPress={() => reiniciar(seg)}
                  style={({ pressed }) => ({
                    flex: 1,
                    backgroundColor: totalBase === seg ? c.acentoSuave : c.superficie2,
                    borderWidth: 1,
                    borderColor: totalBase === seg ? c.acento : c.borde,
                    borderRadius: 12,
                    paddingVertical: 10,
                    alignItems: 'center',
                    opacity: pressed ? 0.75 : 1,
                  })}
                >
                  <Texto
                    v="pequeno"
                    negrita
                    color={totalBase === seg ? c.acento : c.texto}
                    style={{ fontVariant: ['tabular-nums'] }}
                  >
                    {formatoReloj(seg)}
                  </Texto>
                </Pressable>
              ))}
            </Fila>
          </View>

          {/* Controles grandes para pulgar (-30s / Pausar / +30s) */}
          <Fila gap={10}>
            <Pressable
              onPress={() => ajustar(-30)}
              style={({ pressed }) => ({
                flex: 1,
                minHeight: 56,
                borderRadius: 14,
                backgroundColor: c.superficie2,
                borderWidth: StyleSheet.hairlineWidth,
                borderColor: c.borde,
                alignItems: 'center',
                justifyContent: 'center',
                opacity: pressed ? 0.75 : 1,
              })}
            >
              <Texto negrita style={{ fontSize: f(17) }}>
                -30 s
              </Texto>
            </Pressable>

            <Pressable
              onPress={() => (termino ? reiniciar() : setActivo((a) => !a))}
              style={({ pressed }) => ({
                flex: 1.4,
                minHeight: 56,
                borderRadius: 14,
                backgroundColor: c.acento,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                opacity: pressed ? 0.85 : 1,
              })}
            >
              <Ionicons
                name={termino ? 'refresh' : activo ? 'pause' : 'play'}
                size={22}
                color={c.sobreAcento}
              />
              <Texto negrita color={c.sobreAcento} style={{ fontSize: f(16) }}>
                {termino ? 'Repetir' : activo ? 'Pausar' : 'Reanudar'}
              </Texto>
            </Pressable>

            <Pressable
              onPress={() => ajustar(30)}
              style={({ pressed }) => ({
                flex: 1,
                minHeight: 56,
                borderRadius: 14,
                backgroundColor: c.superficie2,
                borderWidth: StyleSheet.hairlineWidth,
                borderColor: c.borde,
                alignItems: 'center',
                justifyContent: 'center',
                opacity: pressed ? 0.75 : 1,
              })}
            >
              <Texto negrita style={{ fontSize: f(17) }}>
                +30 s
              </Texto>
            </Pressable>
          </Fila>

          {/* Acciones inferiores (Reiniciar / Terminar descanso) */}
          <Fila gap={10}>
            <Pressable
              onPress={() => reiniciar()}
              style={({ pressed }) => ({
                flex: 1,
                minHeight: 50,
                borderRadius: 14,
                backgroundColor: c.superficie2,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                opacity: pressed ? 0.75 : 1,
              })}
            >
              <Ionicons name="refresh-outline" size={20} color={c.texto} />
              <Texto negrita>Reiniciar</Texto>
            </Pressable>

            <Pressable
              onPress={onCerrar}
              style={({ pressed }) => ({
                flex: 1.4,
                minHeight: 50,
                borderRadius: 14,
                backgroundColor: termino ? c.exito : c.acentoSuave,
                borderWidth: termino ? 0 : 1,
                borderColor: c.acento,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <Ionicons
                name="checkmark-circle"
                size={20}
                color={termino ? '#FFFFFF' : c.acento}
              />
              <Texto negrita color={termino ? '#FFFFFF' : c.acento}>
                {termino ? 'Continuar rutina' : 'Terminar descanso'}
              </Texto>
            </Pressable>
          </Fila>
        </View>
      </View>
    </Modal>
  );
}
