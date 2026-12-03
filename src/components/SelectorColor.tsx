import { useState } from 'react';
import { Modal, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useTema } from '@/theme/TemaContext';
import { Boton, Fila, Texto } from './ui';

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function hexARgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  if (h.length !== 6) return [30, 136, 229];
  return [
    parseInt(h.slice(0, 2), 16) || 0,
    parseInt(h.slice(2, 4), 16) || 0,
    parseInt(h.slice(4, 6), 16) || 0,
  ];
}

function rgbAHex(r: number, g: number, b: number) {
  const f = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return `#${f(r)}${f(g)}${f(b)}`.toUpperCase();
}

function BarraCanal({
  etiqueta,
  valor,
  color,
  onChange,
}: {
  etiqueta: string;
  valor: number;
  color: string;
  onChange: (v: number) => void;
}) {
  const { c } = useTema();
  const [ancho, setAncho] = useState(1);

  const actualizar = (x: number) => {
    const pct = clamp(x / Math.max(ancho, 1), 0, 1);
    onChange(Math.round(pct * 255));
  };

  return (
    <View style={{ gap: 4 }}>
      <Fila style={{ justifyContent: 'space-between' }}>
        <Texto v="sec">{etiqueta}</Texto>
        <Texto v="sec" negrita>
          {valor}
        </Texto>
      </Fila>
      <View
        onLayout={(e) => setAncho(e.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={(e) => actualizar(e.nativeEvent.locationX)}
        onResponderMove={(e) => actualizar(e.nativeEvent.locationX)}
        style={{
          height: 28,
          borderRadius: 14,
          backgroundColor: c.superficie2,
          overflow: 'hidden',
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            width: `${(valor / 255) * 100}%`,
            height: '100%',
            backgroundColor: color,
            borderRadius: 14,
          }}
        />
      </View>
    </View>
  );
}

export function SelectorColor({
  visible,
  colorInicial,
  onCerrar,
  onElegir,
}: {
  visible: boolean;
  colorInicial: string;
  onCerrar: () => void;
  onElegir: (hex: string) => void;
}) {
  const { c, f } = useTema();
  const [rgb, setRgb] = useState<[number, number, number]>(() => hexARgb(colorInicial));
  const [hexTexto, setHexTexto] = useState(colorInicial.toUpperCase());

  const hexActual = rgbAHex(rgb[0], rgb[1], rgb[2]);

  const setCanal = (idx: 0 | 1 | 2, val: number) => {
    const next: [number, number, number] = [...rgb] as [number, number, number];
    next[idx] = val;
    setRgb(next);
    setHexTexto(rgbAHex(next[0], next[1], next[2]));
  };

  const onHexChange = (t: string) => {
    const limpio = t.toUpperCase();
    setHexTexto(limpio);
    const conHash = limpio.startsWith('#') ? limpio : `#${limpio}`;
    if (/^#[0-9A-F]{6}$/.test(conHash)) {
      setRgb(hexARgb(conHash));
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCerrar}>
      <Pressable
        onPress={onCerrar}
        style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.55)',
          justifyContent: 'center',
          padding: 20,
        }}
      >
        <Pressable
          onPress={() => {}}
          style={{
            backgroundColor: c.superficie,
            borderRadius: 18,
            padding: 18,
            gap: 14,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: c.borde,
          }}
        >
          <Texto v="subtitulo">Color personalizado</Texto>

          <Fila gap={12}>
            <View
              style={{
                width: 56,
                height: 56,
                borderRadius: 14,
                backgroundColor: hexActual,
                borderWidth: 1,
                borderColor: c.borde,
              }}
            />
            <View style={{ flex: 1, gap: 4 }}>
              <Texto v="pequeno">Código HEX</Texto>
              <TextInput
                value={hexTexto}
                onChangeText={onHexChange}
                autoCapitalize="characters"
                maxLength={7}
                placeholder="#1E88E5"
                placeholderTextColor={c.textoSec}
                style={{
                  backgroundColor: c.superficie2,
                  color: c.texto,
                  borderRadius: 10,
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  fontSize: f(15),
                  fontWeight: '600',
                }}
              />
            </View>
          </Fila>

          <BarraCanal etiqueta="Rojo (R)" valor={rgb[0]} color="#E53935" onChange={(v) => setCanal(0, v)} />
          <BarraCanal etiqueta="Verde (G)" valor={rgb[1]} color="#43A047" onChange={(v) => setCanal(1, v)} />
          <BarraCanal etiqueta="Azul (B)" valor={rgb[2]} color="#1E88E5" onChange={(v) => setCanal(2, v)} />

          <Fila style={{ justifyContent: 'flex-end', marginTop: 4 }}>
            <Boton titulo="Cancelar" tipo="secundario" onPress={onCerrar} compacto />
            <Boton
              titulo="Aplicar"
              onPress={() => {
                onElegir(hexActual);
                onCerrar();
              }}
              compacto
            />
          </Fila>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
