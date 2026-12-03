import { Text, View } from 'react-native';
import { useTema } from '@/theme/TemaContext';

type Segmento =
  | { tipo: 'normal'; texto: string }
  | { tipo: 'negrita'; texto: string }
  | { tipo: 'subrayado'; texto: string }
  | { tipo: 'remarcado'; texto: string };

const TOKEN_RE = /(\*\*[^*\n]+?\*\*|__[^_\n]+?__|==[^=\n]+?==)/g;

function parsearLinea(linea: string): Segmento[] {
  const res: Segmento[] = [];
  let ultimo = 0;
  let m: RegExpExecArray | null;
  TOKEN_RE.lastIndex = 0;

  while ((m = TOKEN_RE.exec(linea)) !== null) {
    if (m.index > ultimo) {
      res.push({ tipo: 'normal', texto: linea.slice(ultimo, m.index) });
    }
    const raw = m[0];
    if (raw.startsWith('**')) {
      res.push({ tipo: 'negrita', texto: raw.slice(2, -2) });
    } else if (raw.startsWith('__')) {
      res.push({ tipo: 'subrayado', texto: raw.slice(2, -2) });
    } else if (raw.startsWith('==')) {
      res.push({ tipo: 'remarcado', texto: raw.slice(2, -2) });
    }
    ultimo = m.index + raw.length;
  }
  if (ultimo < linea.length) {
    res.push({ tipo: 'normal', texto: linea.slice(ultimo) });
  }
  return res;
}

/**
 * Renderiza texto con saltos de línea, viñetas (`• `), **negrita**, __subrayado__ y ==remarcado==.
 */
export function TextoEnriquecido({
  texto,
  colorVinieta,
}: {
  texto: string;
  colorVinieta?: string;
}) {
  const { c, f } = useTema();
  const lineas = texto
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  return (
    <View style={{ gap: 8 }}>
      {lineas.map((linea, idx) => {
        const esVinieta = linea.startsWith('• ') || linea.startsWith('- ');
        const contenido = esVinieta ? linea.slice(2) : linea;
        const segmentos = parsearLinea(contenido);

        const bloque = (
          <Text
            style={{
              flex: 1,
              fontSize: f(14),
              lineHeight: f(21),
              color: c.texto,
            }}
          >
            {segmentos.map((seg, i) => {
              if (seg.tipo === 'negrita') {
                return (
                  <Text key={i} style={{ fontWeight: '700', color: c.texto }}>
                    {seg.texto}
                  </Text>
                );
              }
              if (seg.tipo === 'subrayado') {
                return (
                  <Text
                    key={i}
                    style={{
                      fontWeight: '700',
                      textDecorationLine: 'underline',
                      color: c.texto,
                    }}
                  >
                    {seg.texto}
                  </Text>
                );
              }
              if (seg.tipo === 'remarcado') {
                return (
                  <Text
                    key={i}
                    style={{
                      fontWeight: '700',
                      color: c.acento,
                      backgroundColor: c.acentoSuave,
                    }}
                  >
                    {` ${seg.texto} `}
                  </Text>
                );
              }
              return <Text key={i}>{seg.texto}</Text>;
            })}
          </Text>
        );

        if (!esVinieta) return <View key={idx}>{bloque}</View>;

        return (
          <View key={idx} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
            <View
              style={{
                width: 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: colorVinieta ?? c.acento,
                marginTop: f(8),
              }}
            />
            {bloque}
          </View>
        );
      })}
    </View>
  );
}
