import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Modal, Pressable, StyleSheet, Vibration, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import type { EstadoDescansoPersistido } from '@/db/repo';
import { cancelarAvisoDescanso, programarAvisoDescanso } from '@/services/notificaciones';
import { formatoReloj } from '@/utils/descanso';
import { useTema } from '@/theme/TemaContext';
import { Fila, Texto } from './ui';

const PRESETS_SEG = [60, 90, 120, 180, 300];

function calcularRestante(e: EstadoDescansoPersistido): number {
  if (e.pausado) return Math.max(0, Math.round(e.restantePausado));
  return Math.max(0, Math.ceil((e.finMs - Date.now()) / 1000));
}

export function TemporizadorDescanso({
  estado,
  onActualizar,
  onCerrar,
}: {
  estado: EstadoDescansoPersistido;
  onActualizar: (nuevo: EstadoDescansoPersistido) => void;
  onCerrar: () => void;
}) {
  const { c, f } = useTema();
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, 18) + 12;

  const [restante, setRestante] = useState(() => calcularRestante(estado));
  const vibroFinRef = useRef<number>(0);

  // Sincronizar con el reloj real del sistema (resiste bloqueo de pantalla y cambio de app)
  const sincronizar = useCallback(() => {
    const r = calcularRestante(estado);
    setRestante(r);
    if (!estado.pausado && r <= 0 && vibroFinRef.current !== estado.finMs) {
      vibroFinRef.current = estado.finMs;
      Vibration.vibrate([0, 350, 150, 350, 150, 400]);
      if (estado.minimizado) {
        onActualizar({ ...estado, minimizado: false });
      }
    }
  }, [estado, onActualizar]);

  useEffect(() => {
    sincronizar();
    if (estado.pausado) return;
    const id = setInterval(sincronizar, 350);
    return () => clearInterval(id);
  }, [estado.pausado, estado.finMs, sincronizar]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (next) => {
      if (next === 'active') sincronizar();
    });
    return () => sub.remove();
  }, [sincronizar]);

  // Programar o cancelar la notificación nativa del sistema para avisar en segundo plano
  useEffect(() => {
    if (!estado.pausado && estado.finMs > Date.now() + 1200) {
      programarAvisoDescanso(estado.finMs, estado.etiqueta);
    } else {
      cancelarAvisoDescanso();
    }
  }, [estado.pausado, estado.finMs, estado.etiqueta]);

  const termino = !estado.pausado && restante <= 0;

  const ajustar = (delta: number) => {
    const baseActual = calcularRestante(estado);
    const nuevoRestante = Math.max(5, baseActual + delta);
    const nuevoTotal = Math.max(estado.totalBase, nuevoRestante);
    const nuevoFin = Date.now() + nuevoRestante * 1000;
    vibroFinRef.current = 0;
    onActualizar({
      ...estado,
      finMs: nuevoFin,
      totalBase: nuevoTotal,
      pausado: false,
      restantePausado: nuevoRestante,
    });
    setRestante(nuevoRestante);
  };

  const togglePausa = () => {
    if (termino) {
      reiniciar(estado.totalBase);
      return;
    }
    if (estado.pausado) {
      const r = Math.max(1, estado.restantePausado);
      const nuevoFin = Date.now() + r * 1000;
      vibroFinRef.current = 0;
      onActualizar({
        ...estado,
        pausado: false,
        finMs: nuevoFin,
        restantePausado: r,
      });
    } else {
      const r = calcularRestante(estado);
      onActualizar({
        ...estado,
        pausado: true,
        restantePausado: Math.max(1, r),
      });
      setRestante(Math.max(1, r));
    }
  };

  const reiniciar = (seg?: number) => {
    const nuevo = Math.max(10, seg ?? estado.totalBase);
    const nuevoFin = Date.now() + nuevo * 1000;
    vibroFinRef.current = 0;
    onActualizar({
      ...estado,
      finMs: nuevoFin,
      totalBase: nuevo,
      pausado: false,
      restantePausado: nuevo,
    });
    setRestante(nuevo);
  };

  const cerrarTodo = () => {
    cancelarAvisoDescanso();
    onCerrar();
  };

  const progreso = estado.totalBase > 0 ? Math.max(0, Math.min(1, restante / estado.totalBase)) : 0;

  // Minimizado: píldora arriba de la pantalla (nunca tapada por botones de Android)
  if (estado.minimizado) {
    return (
      <Pressable
        onPress={() => onActualizar({ ...estado, minimizado: false })}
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
                {termino
                  ? '¡Descanso listo! Toca para abrir'
                  : estado.pausado
                    ? 'En pausa · Toca para agrandar'
                    : 'Sigue corriendo en 2º plano · Toca para agrandar'}
              </Texto>
            </View>
          </Fila>
          <Fila gap={8}>
            {!termino && (
              <Pressable
                onPress={(e) => {
                  e.stopPropagation();
                  togglePausa();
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
                  name={estado.pausado ? 'play' : 'pause'}
                  size={18}
                  color={termino ? '#FFFFFF' : c.sobreAcento}
                />
              </Pressable>
            )}
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                cerrarTodo();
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
      onRequestClose={() => (termino ? cerrarTodo() : onActualizar({ ...estado, minimizado: true }))}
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
              {estado.etiqueta ? (
                <Texto v="subtitulo" numberOfLines={2}>
                  {estado.etiqueta}
                </Texto>
              ) : null}
              {estado.rangoTexto ? (
                <Texto v="pequeno">
                  Sugerido{estado.objetivoTexto ? ` (${estado.objetivoTexto})` : ''}:{' '}
                  {estado.rangoTexto}
                </Texto>
              ) : null}
            </View>

            {!termino && (
              <Pressable
                onPress={() => onActualizar({ ...estado, minimizado: true })}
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
              borderColor: termino ? c.exito : !estado.pausado ? c.acento + '55' : c.borde,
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
                : estado.pausado
                  ? 'En pausa'
                  : 'Sigue corriendo aunque apagues la pantalla o cambies de app'}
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
                    backgroundColor: estado.totalBase === seg ? c.acentoSuave : c.superficie2,
                    borderWidth: 1,
                    borderColor: estado.totalBase === seg ? c.acento : c.borde,
                    borderRadius: 12,
                    paddingVertical: 10,
                    alignItems: 'center',
                    opacity: pressed ? 0.75 : 1,
                  })}
                >
                  <Texto
                    v="pequeno"
                    negrita
                    color={estado.totalBase === seg ? c.acento : c.texto}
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
              onPress={togglePausa}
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
                name={termino ? 'refresh' : estado.pausado ? 'play' : 'pause'}
                size={22}
                color={c.sobreAcento}
              />
              <Texto negrita color={c.sobreAcento} style={{ fontSize: f(16) }}>
                {termino ? 'Repetir' : estado.pausado ? 'Reanudar' : 'Pausar'}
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
              onPress={cerrarTodo}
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
