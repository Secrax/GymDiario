import { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { formatoKg, numATexto, parseNum } from '@/utils/numeros';
import { useTema } from '@/theme/TemaContext';
import { Boton, Chip, Fila, Texto } from './ui';

const BARRAS = [
  { etiqueta: 'Olímpica (20 kg)', peso: 20 },
  { etiqueta: 'Corta (15 kg)', peso: 15 },
  { etiqueta: 'Barra Z (10 kg)', peso: 10 },
  { etiqueta: 'Solo discos (0 kg)', peso: 0 },
];

const DISCOS_ESTANDAR: { peso: number; color: string; alto: number }[] = [
  { peso: 25, color: '#D32F2F', alto: 54 },
  { peso: 20, color: '#1976D2', alto: 52 },
  { peso: 15, color: '#FBC02D', alto: 46 },
  { peso: 10, color: '#388E3C', alto: 42 },
  { peso: 5, color: '#546E7A', alto: 36 },
  { peso: 2.5, color: '#78909C', alto: 30 },
  { peso: 1.25, color: '#90A4AE', alto: 24 },
];

function calcularDiscosPorLado(totalKg: number, barraKg: number) {
  const cargaDiscos = Math.max(0, totalKg - barraKg);
  let porLado = cargaDiscos / 2;
  const discos: { peso: number; color: string; alto: number }[] = [];

  for (const d of DISCOS_ESTANDAR) {
    while (porLado + 0.001 >= d.peso && discos.length < 14) {
      discos.push(d);
      porLado = Math.round((porLado - d.peso) * 100) / 100;
    }
  }

  const pesoLogrado = Math.round((barraKg + discos.reduce((s, d) => s + d.peso, 0) * 2) * 100) / 100;
  const diferencia = Math.round((totalKg - pesoLogrado) * 100) / 100;
  return { discos, pesoLogrado, diferencia, porLadoExacto: cargaDiscos / 2 };
}

export function CalculadoraDiscos({
  visible,
  pesoInicial,
  barraDefecto = 20,
  onCambiarBarra,
  onAplicar,
  onCerrar,
}: {
  visible: boolean;
  pesoInicial: number;
  barraDefecto?: number;
  onCambiarBarra?: (kg: number) => void;
  onAplicar?: (pesoTotalKg: number) => void;
  onCerrar: () => void;
}) {
  const { c, f } = useTema();
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, 16) + 10;

  const [pesoTxt, setPesoTxt] = useState(pesoInicial > 0 ? numATexto(pesoInicial) : '60');
  const [barraKg, setBarraKg] = useState(barraDefecto);

  useEffect(() => {
    if (visible) {
      setPesoTxt(pesoInicial > 0 ? numATexto(pesoInicial) : '60');
      setBarraKg(barraDefecto);
    }
  }, [visible, pesoInicial, barraDefecto]);

  const totalNum = useMemo(() => {
    const n = parseNum(pesoTxt);
    return Number.isNaN(n) || n < 0 ? 0 : n;
  }, [pesoTxt]);

  const resultado = useMemo(() => calcularDiscosPorLado(totalNum, barraKg), [totalNum, barraKg]);

  const ajustarPeso = (delta: number) => {
    const next = Math.max(0, Math.round((totalNum + delta) * 10) / 10);
    setPesoTxt(numATexto(next));
  };

  const elegirBarra = (kg: number) => {
    setBarraKg(kg);
    onCambiarBarra?.(kg);
  };

  // Agrupar discos iguales para el resumen en texto (ej: "1×20 kg + 1×10 kg + 1×2,5 kg")
  const resumenAgrupado = useMemo(() => {
    const m = new Map<number, number>();
    for (const d of resultado.discos) {
      m.set(d.peso, (m.get(d.peso) ?? 0) + 1);
    }
    return Array.from(m.entries());
  }, [resultado.discos]);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCerrar}>
      <Pressable
        onPress={onCerrar}
        style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.62)', justifyContent: 'flex-end' }}
      >
        <Pressable
          onPress={() => {}}
          style={{
            backgroundColor: c.superficie,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            paddingHorizontal: 18,
            paddingTop: 18,
            paddingBottom: bottomPad,
            maxHeight: '88%',
            gap: 14,
            borderTopWidth: 1,
            borderColor: c.borde,
          }}
        >
          <Fila style={{ justifyContent: 'space-between' }}>
            <Fila gap={8}>
              <Ionicons name="barbell-outline" size={22} color={c.acento} />
              <Texto v="subtitulo">Calculadora de discos</Texto>
            </Fila>
            <Pressable onPress={onCerrar} hitSlop={10}>
              <Ionicons name="close" size={24} color={c.texto} />
            </Pressable>
          </Fila>

          <ScrollView contentContainerStyle={{ gap: 14 }} keyboardShouldPersistTaps="handled">
            {/* Peso total objetivo */}
            <View style={{ gap: 8 }}>
              <Texto v="pequeno" negrita>
                Peso total a levantar (kg)
              </Texto>
              <Fila gap={8}>
                <Pressable
                  onPress={() => ajustarPeso(-5)}
                  style={{
                    backgroundColor: c.superficie2,
                    borderRadius: 10,
                    paddingHorizontal: 10,
                    paddingVertical: 10,
                  }}
                >
                  <Texto v="pequeno" negrita>
                    -5
                  </Texto>
                </Pressable>
                <Pressable
                  onPress={() => ajustarPeso(-2.5)}
                  style={{
                    backgroundColor: c.superficie2,
                    borderRadius: 10,
                    paddingHorizontal: 10,
                    paddingVertical: 10,
                  }}
                >
                  <Texto v="pequeno" negrita>
                    -2,5
                  </Texto>
                </Pressable>
                <TextInput
                  value={pesoTxt}
                  onChangeText={setPesoTxt}
                  keyboardType="decimal-pad"
                  placeholder="60"
                  placeholderTextColor={c.textoSec}
                  style={{
                    flex: 1,
                    backgroundColor: c.superficie2,
                    color: c.texto,
                    borderRadius: 12,
                    paddingVertical: 10,
                    textAlign: 'center',
                    fontSize: f(20),
                    fontWeight: '800',
                  }}
                />
                <Pressable
                  onPress={() => ajustarPeso(2.5)}
                  style={{
                    backgroundColor: c.superficie2,
                    borderRadius: 10,
                    paddingHorizontal: 10,
                    paddingVertical: 10,
                  }}
                >
                  <Texto v="pequeno" negrita>
                    +2,5
                  </Texto>
                </Pressable>
                <Pressable
                  onPress={() => ajustarPeso(5)}
                  style={{
                    backgroundColor: c.superficie2,
                    borderRadius: 10,
                    paddingHorizontal: 10,
                    paddingVertical: 10,
                  }}
                >
                  <Texto v="pequeno" negrita>
                    +5
                  </Texto>
                </Pressable>
              </Fila>
            </View>

            {/* Peso de barra */}
            <View style={{ gap: 6 }}>
              <Texto v="pequeno" negrita>
                Tipo de barra
              </Texto>
              <Fila style={{ flexWrap: 'wrap' }}>
                {BARRAS.map((b) => (
                  <Chip
                    key={b.peso}
                    texto={b.etiqueta}
                    activo={barraKg === b.peso}
                    onPress={() => elegirBarra(b.peso)}
                  />
                ))}
              </Fila>
            </View>

            {/* Esquema visual de un lado de la barra */}
            <View
              style={{
                backgroundColor: c.superficie2,
                borderRadius: 16,
                padding: 16,
                gap: 12,
                borderWidth: StyleSheet.hairlineWidth,
                borderColor: c.borde,
              }}
            >
              <Fila style={{ justifyContent: 'space-between' }}>
                <Texto v="pequeno" negrita color={c.acento}>
                  CARGA EN CADA LADO DE LA BARRA
                </Texto>
                <Texto v="pequeno" negrita>
                  {formatoKg(Math.max(0, (resultado.pesoLogrado - barraKg) / 2))} / lado
                </Texto>
              </Fila>

              {totalNum < barraKg ? (
                <Texto v="sec">
                  El peso objetivo ({formatoKg(totalNum)}) es menor que la barra ({formatoKg(barraKg)}). Elige una barra más liviana o «Solo discos».
                </Texto>
              ) : resultado.discos.length === 0 ? (
                <Texto v="sec">Solo la barra vacía ({formatoKg(barraKg)}), sin discos adicionales.</Texto>
              ) : (
                <>
                  {/* Dibujo horizontal de la manga con discos */}
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      minHeight: 68,
                      paddingVertical: 6,
                    }}
                  >
                    {/* Barra central */}
                    <View
                      style={{
                        width: 44,
                        height: 10,
                        backgroundColor: c.textoSec,
                        borderTopLeftRadius: 4,
                        borderBottomLeftRadius: 4,
                      }}
                    />
                    {/* Tope de manga */}
                    <View
                      style={{
                        width: 8,
                        height: 22,
                        backgroundColor: c.texto,
                        borderRadius: 2,
                        marginRight: 2,
                      }}
                    />
                    {/* Discos */}
                    {resultado.discos.map((d, i) => (
                      <View
                        key={i}
                        style={{
                          width: d.peso >= 10 ? 22 : 18,
                          height: d.alto,
                          backgroundColor: d.color,
                          borderRadius: 5,
                          marginHorizontal: 1.5,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Texto
                          color="#FFFFFF"
                          negrita
                          style={{ fontSize: d.peso === 1.25 ? 8 : 10 }}
                        >
                          {d.peso === 2.5 ? '2,5' : d.peso === 1.25 ? '1¼' : String(d.peso)}
                        </Texto>
                      </View>
                    ))}
                    {/* Punta libre de la manga */}
                    <View
                      style={{
                        width: 24,
                        height: 10,
                        backgroundColor: c.textoSec,
                        borderTopRightRadius: 4,
                        borderBottomRightRadius: 4,
                        marginLeft: 2,
                      }}
                    />
                  </View>

                  <View style={{ gap: 4 }}>
                    <Texto negrita style={{ textAlign: 'center' }}>
                      {resumenAgrupado
                        .map(([p, cant]) => `${cant} × ${numATexto(p)} kg`)
                        .join('  +  ')}
                    </Texto>
                    <Texto v="pequeno" style={{ textAlign: 'center' }}>
                      Total cargado: {formatoKg(resultado.pesoLogrado)}
                      {barraKg > 0 ? ` (barra ${numATexto(barraKg)} kg + discos)` : ''}
                    </Texto>
                    {Math.abs(resultado.diferencia) > 0.05 && (
                      <Texto v="pequeno" color={c.acento} style={{ textAlign: 'center' }}>
                        Nota: con discos estándar (hasta 1,25 kg) lo más cercano es{' '}
                        {formatoKg(resultado.pesoLogrado)} (faltan {formatoKg(resultado.diferencia)}).
                      </Texto>
                    )}
                  </View>
                </>
              )}
            </View>
          </ScrollView>

          <Fila gap={10}>
            <Boton titulo="Cerrar" tipo="secundario" onPress={onCerrar} style={{ flex: 1 }} />
            {onAplicar && totalNum > 0 && (
              <Boton
                titulo={`Usar ${formatoKg(resultado.pesoLogrado)}`}
                icono="checkmark"
                onPress={() => {
                  onAplicar(resultado.pesoLogrado);
                  onCerrar();
                }}
                style={{ flex: 1.4 }}
              />
            )}
          </Fila>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
