/** Formatea números al estilo chileno: coma decimal y punto de miles. */
export function formatoNum(n: number, decimales = 1) {
  const fijo = Number.isInteger(n) ? n.toFixed(0) : n.toFixed(decimales);
  const [ent, dec] = fijo.split('.');
  const miles = ent.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return dec && Number(dec) !== 0 ? `${miles},${dec.replace(/0+$/, '')}` : miles;
}

export function formatoKg(n: number) {
  return `${formatoNum(n, 2)} kg`;
}

/** Acepta "62,5" o "62.5". Devuelve NaN si no es válido. */
export function parseNum(texto: string) {
  const t = texto.trim().replace(',', '.');
  if (t === '') return NaN;
  return Number(t);
}

/** Texto de input: número -> "62,5" */
export function numATexto(n: number | null | undefined) {
  if (n === null || n === undefined || Number.isNaN(n)) return '';
  return String(n).replace('.', ',');
}
