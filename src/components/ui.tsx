import type { ComponentProps, ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTema } from '@/theme/TemaContext';

export type IconName = ComponentProps<typeof Ionicons>['name'];

type Variante = 'titulo' | 'subtitulo' | 'normal' | 'sec' | 'pequeno';
const TAM: Record<Variante, number> = { titulo: 24, subtitulo: 18, normal: 15, sec: 14, pequeno: 12 };

export function Texto({
  v = 'normal',
  color,
  negrita,
  style,
  children,
  ...rest
}: {
  v?: Variante;
  color?: string;
  negrita?: boolean;
  style?: StyleProp<TextStyle>;
  children?: ReactNode;
} & Omit<ComponentProps<typeof Text>, 'style'>) {
  const { c, f } = useTema();
  return (
    <Text
      {...rest}
      style={[
        {
          fontSize: f(TAM[v]),
          color: color ?? (v === 'sec' || v === 'pequeno' ? c.textoSec : c.texto),
          fontWeight: negrita || v === 'titulo' || v === 'subtitulo' ? '700' : '400',
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

export function Pantalla({
  children,
  scroll = true,
  style,
}: {
  children: ReactNode;
  scroll?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { c } = useTema();
  if (!scroll) return <View style={[{ flex: 1, backgroundColor: c.fondo, padding: 16 }, style]}>{children}</View>;
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.fondo }}
      contentContainerStyle={[{ padding: 16, paddingBottom: 48, gap: 12 }, style]}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );
}

export function Tarjeta({
  children,
  style,
  onPress,
  onLongPress,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  onLongPress?: () => void;
}) {
  const { c } = useTema();
  const base: ViewStyle = {
    backgroundColor: c.superficie,
    borderRadius: 14,
    padding: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: c.borde,
  };
  if (onPress || onLongPress) {
    return (
      <Pressable
        onPress={onPress}
        onLongPress={onLongPress}
        style={({ pressed }) => [base, { opacity: pressed ? 0.7 : 1 }, style]}
      >
        {children}
      </Pressable>
    );
  }
  return <View style={[base, style]}>{children}</View>;
}

export function Boton({
  titulo,
  onPress,
  icono,
  tipo = 'primario',
  deshabilitado,
  cargando,
  style,
  compacto,
}: {
  titulo: string;
  onPress: () => void;
  icono?: IconName;
  tipo?: 'primario' | 'secundario' | 'peligro' | 'texto';
  deshabilitado?: boolean;
  cargando?: boolean;
  style?: StyleProp<ViewStyle>;
  compacto?: boolean;
}) {
  const { c, f } = useTema();
  const fondo =
    tipo === 'primario' ? c.acento : tipo === 'peligro' ? c.peligro : tipo === 'secundario' ? c.superficie2 : 'transparent';
  const color =
    tipo === 'primario' ? c.sobreAcento : tipo === 'peligro' ? '#FFFFFF' : tipo === 'texto' ? c.acento : c.texto;
  return (
    <Pressable
      onPress={onPress}
      disabled={deshabilitado || cargando}
      style={({ pressed }) => [
        {
          backgroundColor: fondo,
          borderRadius: 12,
          paddingVertical: compacto ? 8 : 13,
          paddingHorizontal: compacto ? 12 : 16,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          opacity: deshabilitado ? 0.45 : pressed ? 0.75 : 1,
        },
        style,
      ]}
    >
      {cargando ? (
        <ActivityIndicator color={color} />
      ) : (
        icono && <Ionicons name={icono} size={f(compacto ? 16 : 19)} color={color} />
      )}
      <Text style={{ color, fontSize: f(compacto ? 14 : 15), fontWeight: '600' }}>{titulo}</Text>
    </Pressable>
  );
}

export function BotonIcono({
  icono,
  onPress,
  color,
  tam = 22,
  etiqueta,
}: {
  icono: IconName;
  onPress: () => void;
  color?: string;
  tam?: number;
  etiqueta: string;
}) {
  const { c, f } = useTema();
  return (
    <Pressable
      onPress={onPress}
      hitSlop={10}
      accessibilityLabel={etiqueta}
      style={({ pressed }) => ({ padding: 6, opacity: pressed ? 0.5 : 1 })}
    >
      <Ionicons name={icono} size={f(tam)} color={color ?? c.textoSec} />
    </Pressable>
  );
}

export function Entrada(props: ComponentProps<typeof TextInput> & { etiqueta?: string }) {
  const { c, f } = useTema();
  const { etiqueta, style, ...rest } = props;
  return (
    <View style={{ gap: 4 }}>
      {etiqueta ? <Texto v="sec">{etiqueta}</Texto> : null}
      <TextInput
        placeholderTextColor={c.textoSec}
        {...rest}
        style={[
          {
            backgroundColor: c.superficie2,
            color: c.texto,
            borderRadius: 10,
            paddingHorizontal: 12,
            paddingVertical: 10,
            fontSize: f(15),
          },
          style,
        ]}
      />
    </View>
  );
}

export function Chip({
  texto,
  activo,
  onPress,
}: {
  texto: string;
  activo?: boolean;
  onPress?: () => void;
}) {
  const { c, f } = useTema();
  return (
    <Pressable
      onPress={onPress}
      style={{
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 20,
        backgroundColor: activo ? c.acento : c.superficie2,
      }}
    >
      <Text style={{ color: activo ? c.sobreAcento : c.texto, fontSize: f(13), fontWeight: '600' }}>{texto}</Text>
    </Pressable>
  );
}

export function Vacio({ icono, titulo, texto }: { icono: IconName; titulo: string; texto?: string }) {
  const { c, f } = useTema();
  return (
    <View style={{ alignItems: 'center', padding: 28, gap: 8 }}>
      <Ionicons name={icono} size={f(46)} color={c.textoSec} />
      <Texto v="subtitulo" style={{ textAlign: 'center' }}>
        {titulo}
      </Texto>
      {texto ? (
        <Texto v="sec" style={{ textAlign: 'center' }}>
          {texto}
        </Texto>
      ) : null}
    </View>
  );
}

export function Fila({
  children,
  style,
  gap = 8,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  gap?: number;
}) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]}>{children}</View>;
}

export function Etiqueta({ texto, color }: { texto: string; color?: string }) {
  const { c, f } = useTema();
  return (
    <View
      style={{
        backgroundColor: color ? color + '26' : c.acentoSuave,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 8,
        alignSelf: 'flex-start',
      }}
    >
      <Text style={{ color: color ?? c.acento, fontSize: f(11), fontWeight: '700' }}>{texto}</Text>
    </View>
  );
}

export function Stat({ valor, etiqueta }: { valor: string; etiqueta: string }) {
  return (
    <Tarjeta style={{ flex: 1, alignItems: 'center', paddingVertical: 12 }}>
      <Texto v="subtitulo">{valor}</Texto>
      <Texto v="pequeno" style={{ textAlign: 'center' }}>
        {etiqueta}
      </Texto>
    </Tarjeta>
  );
}
