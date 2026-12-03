import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { useTema } from '@/theme/TemaContext';
import { formatoNum } from '@/utils/numeros';
import { Texto } from './ui';

export interface PuntoGrafico {
  etiqueta: string;
  valor: number;
}

export function GraficoLinea({
  datos,
  unidad = 'kg',
  alto = 190,
}: {
  datos: PuntoGrafico[];
  unidad?: string;
  alto?: number;
}) {
  const { c } = useTema();
  const [ancho, setAncho] = useState(300);

  if (datos.length === 0) {
    return (
      <View style={{ paddingVertical: 24, alignItems: 'center' }}>
        <Texto v="sec">Aún no hay datos suficientes para graficar.</Texto>
      </View>
    );
  }

  const padL = 46;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const w = Math.max(ancho, 200);
  const h = alto;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const vals = datos.map((d) => d.valor);
  let minV = Math.min(...vals);
  let maxV = Math.max(...vals);
  if (minV === maxV) {
    minV = Math.max(0, minV - 5);
    maxV = maxV + 5;
  } else {
    const margen = (maxV - minV) * 0.12;
    minV = Math.max(0, minV - margen);
    maxV = maxV + margen;
  }

  const xDe = (i: number) =>
    datos.length === 1 ? padL + plotW / 2 : padL + (i / (datos.length - 1)) * plotW;
  const yDe = (v: number) => padT + plotH - ((v - minV) / (maxV - minV)) * plotH;

  const puntos = datos.map((d, i) => ({ x: xDe(i), y: yDe(d.valor), ...d }));
  const pathLinea = puntos.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const pathArea =
    puntos.length > 1
      ? `${pathLinea} L ${puntos[puntos.length - 1].x} ${padT + plotH} L ${puntos[0].x} ${padT + plotH} Z`
      : '';

  const ticksY = [minV, (minV + maxV) / 2, maxV];
  const indicesX =
    datos.length <= 4
      ? datos.map((_, i) => i)
      : [0, Math.floor((datos.length - 1) / 2), datos.length - 1];

  return (
    <View onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
      <Svg width={w} height={h}>
        {ticksY.map((t, idx) => {
          const y = yDe(t);
          return (
            <G key={idx}>
              <Line
                x1={padL}
                x2={w - padR}
                y1={y}
                y2={y}
                stroke={c.borde}
                strokeDasharray="3,3"
                strokeWidth={1}
              />
              <SvgText x={padL - 6} y={y + 4} fill={c.textoSec} fontSize={10} textAnchor="end">
                {formatoNum(t, 0)}
              </SvgText>
            </G>
          );
        })}

        {pathArea ? <Path d={pathArea} fill={c.acento} opacity={0.14} /> : null}
        {puntos.length > 1 && (
          <Path d={pathLinea} fill="none" stroke={c.acento} strokeWidth={2.5} strokeLinejoin="round" />
        )}

        {puntos.map((p, i) => (
          <Circle key={i} cx={p.x} cy={p.y} r={4} fill={c.acento} stroke={c.superficie} strokeWidth={1.5} />
        ))}

        {indicesX.map((i) => (
          <SvgText
            key={i}
            x={puntos[i].x}
            y={h - 8}
            fill={c.textoSec}
            fontSize={10}
            textAnchor={i === 0 ? 'start' : i === datos.length - 1 ? 'end' : 'middle'}
          >
            {puntos[i].etiqueta}
          </SvgText>
        ))}
      </Svg>
      <Texto v="pequeno" style={{ textAlign: 'right', marginTop: -4 }}>
        Último: {formatoNum(datos[datos.length - 1].valor, 1)} {unidad}
      </Texto>
    </View>
  );
}

export function GraficoBarras({
  datos,
  unidad = 'kg',
  alto = 180,
}: {
  datos: PuntoGrafico[];
  unidad?: string;
  alto?: number;
}) {
  const { c } = useTema();
  const [ancho, setAncho] = useState(300);

  if (datos.length === 0) {
    return (
      <View style={{ paddingVertical: 24, alignItems: 'center' }}>
        <Texto v="sec">Aún no hay entrenamientos registrados.</Texto>
      </View>
    );
  }

  const ultimos = datos.slice(-8);
  const padL = 46;
  const padR = 12;
  const padT = 16;
  const padB = 28;
  const w = Math.max(ancho, 200);
  const h = alto;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const maxV = Math.max(...ultimos.map((d) => d.valor), 1);
  const slotW = plotW / ultimos.length;
  const barW = Math.min(28, Math.max(10, slotW * 0.6));

  const ticksY = [0, maxV / 2, maxV];

  return (
    <View onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
      <Svg width={w} height={h}>
        {ticksY.map((t, idx) => {
          const y = padT + plotH - (t / maxV) * plotH;
          return (
            <G key={idx}>
              <Line
                x1={padL}
                x2={w - padR}
                y1={y}
                y2={y}
                stroke={c.borde}
                strokeDasharray="3,3"
                strokeWidth={1}
              />
              <SvgText x={padL - 6} y={y + 4} fill={c.textoSec} fontSize={10} textAnchor="end">
                {formatoNum(t, 0)}
              </SvgText>
            </G>
          );
        })}

        {ultimos.map((d, i) => {
          const bh = Math.max(2, (d.valor / maxV) * plotH);
          const x = padL + i * slotW + (slotW - barW) / 2;
          const y = padT + plotH - bh;
          return (
            <G key={i}>
              <Rect x={x} y={y} width={barW} height={bh} rx={4} fill={c.acento} />
              <SvgText
                x={x + barW / 2}
                y={h - 8}
                fill={c.textoSec}
                fontSize={10}
                textAnchor="middle"
              >
                {d.etiqueta}
              </SvgText>
            </G>
          );
        })}
      </Svg>
      <Texto v="pequeno" style={{ textAlign: 'right', marginTop: -4 }}>
        Último: {formatoNum(ultimos[ultimos.length - 1].valor, 0)} {unidad}
      </Texto>
    </View>
  );
}
