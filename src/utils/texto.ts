/** Quita tildes/diacríticos y pasa a minúsculas. */
export function normalizarTexto(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/** Raíz simple en español para tolerar plural/singular (ej: extensiones -> extension). */
function variantesPalabra(palabra: string): string[] {
  const vars = [palabra];
  if (palabra.length > 4 && palabra.endsWith('es')) {
    vars.push(palabra.slice(0, -2));
  }
  if (palabra.length > 3 && palabra.endsWith('s')) {
    vars.push(palabra.slice(0, -1));
  }
  return vars;
}

/**
 * Coincide sin importar tildes, mayúsculas, orden de palabras ni plural simple.
 * Ej: "press pallof" encuentra "Pallof press"; "extensiones" encuentra "Extensión de tríceps".
 */
export function coincideBusqueda(consulta: string, ...campos: string[]): boolean {
  const q = normalizarTexto(consulta);
  if (!q) return true;
  const texto = normalizarTexto(campos.join(' '));
  const tokens = q.split(/\s+/).filter(Boolean);
  return tokens.every((tok) => variantesPalabra(tok).some((v) => texto.includes(v)));
}
