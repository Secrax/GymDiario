import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { guardarAjuste, leerAjustes } from '@/db/repo';

export type ModoTema = 'sistema' | 'claro' | 'oscuro';

export const PALETA_ACENTOS = [
  '#E53935', // rojo
  '#FB8C00', // naranjo
  '#FDD835', // amarillo
  '#43A047', // verde
  '#00897B', // verde azulado
  '#1E88E5', // azul
  '#3949AB', // índigo
  '#8E24AA', // morado
  '#D81B60', // rosado
  '#6D4C41', // café
];

export const ESCALAS_LETRA = [
  { valor: 0.9, etiqueta: 'Pequeña' },
  { valor: 1, etiqueta: 'Normal' },
  { valor: 1.15, etiqueta: 'Grande' },
  { valor: 1.3, etiqueta: 'Muy grande' },
];

export interface Colores {
  fondo: string;
  superficie: string;
  superficie2: string;
  texto: string;
  textoSec: string;
  borde: string;
  acento: string;
  sobreAcento: string;
  acentoSuave: string;
  peligro: string;
  exito: string;
}

export interface Tema {
  oscuro: boolean;
  c: Colores;
  /** tamaño de letra escalado */
  f: (base: number) => number;
  modo: ModoTema;
  acento: string;
  escala: number;
  setModo: (m: ModoTema) => void;
  setAcento: (hex: string) => void;
  setEscala: (n: number) => void;
}

/** Elige texto blanco o negro según el brillo del color de fondo. */
export function contraste(hex: string) {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.6 ? '#111111' : '#FFFFFF';
}

export function conAlpha(hex: string, alpha: number) {
  const a = Math.round(alpha * 255)
    .toString(16)
    .padStart(2, '0');
  return `${hex.slice(0, 7)}${a}`;
}

const TemaContext = createContext<Tema | null>(null);

export function TemaProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const sistema = useColorScheme();
  const [cargado, setCargado] = useState(false);
  const [modo, setModoState] = useState<ModoTema>('sistema');
  const [acento, setAcentoState] = useState(PALETA_ACENTOS[5]);
  const [escala, setEscalaState] = useState(1);

  useEffect(() => {
    leerAjustes(db).then((a) => {
      if (a.modo === 'claro' || a.modo === 'oscuro' || a.modo === 'sistema') setModoState(a.modo);
      if (a.acento && /^#[0-9A-Fa-f]{6}$/.test(a.acento)) setAcentoState(a.acento.toUpperCase());
      if (a.escala && !Number.isNaN(Number(a.escala))) setEscalaState(Number(a.escala));
      setCargado(true);
    });
  }, [db]);

  const setModo = useCallback(
    (m: ModoTema) => {
      setModoState(m);
      guardarAjuste(db, 'modo', m);
    },
    [db]
  );
  const setAcento = useCallback(
    (hex: string) => {
      setAcentoState(hex.toUpperCase());
      guardarAjuste(db, 'acento', hex.toUpperCase());
    },
    [db]
  );
  const setEscala = useCallback(
    (n: number) => {
      setEscalaState(n);
      guardarAjuste(db, 'escala', String(n));
    },
    [db]
  );

  const oscuro = modo === 'oscuro' || (modo === 'sistema' && sistema === 'dark');

  const tema = useMemo<Tema>(() => {
    const c: Colores = oscuro
      ? {
          fondo: '#0F1115',
          superficie: '#1A1D23',
          superficie2: '#252931',
          texto: '#F2F3F5',
          textoSec: '#A0A6B1',
          borde: '#2F343D',
          acento,
          sobreAcento: contraste(acento),
          acentoSuave: conAlpha(acento, 0.22),
          peligro: '#EF5350',
          exito: '#66BB6A',
        }
      : {
          fondo: '#F4F5F7',
          superficie: '#FFFFFF',
          superficie2: '#ECEEF1',
          texto: '#15171A',
          textoSec: '#5F6670',
          borde: '#DDE0E4',
          acento,
          sobreAcento: contraste(acento),
          acentoSuave: conAlpha(acento, 0.14),
          peligro: '#D32F2F',
          exito: '#2E7D32',
        };
    return {
      oscuro,
      c,
      f: (base: number) => Math.round(base * escala),
      modo,
      acento,
      escala,
      setModo,
      setAcento,
      setEscala,
    };
  }, [oscuro, acento, escala, modo, setModo, setAcento, setEscala]);

  if (!cargado) return null;
  return <TemaContext.Provider value={tema}>{children}</TemaContext.Provider>;
}

export function useTema() {
  const t = useContext(TemaContext);
  if (!t) throw new Error('useTema debe usarse dentro de TemaProvider');
  return t;
}
