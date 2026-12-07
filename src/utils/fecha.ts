export const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
export const DIAS_CORTOS = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'];
export const MESES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

const pad = (n: number) => String(n).padStart(2, '0');

/** Fecha local en formato AAAA-MM-DD (así se guarda en la base de datos). */
export function aISO(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function hoyISO() {
  return aISO(new Date());
}

export function desdeISO(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Formato chileno: dd-mm-aaaa */
export function fechaCorta(iso: string) {
  const [y, m, d] = iso.split('-');
  return `${d}-${m}-${y}`;
}

/** 1 = lunes ... 7 = domingo */
export function diaSemana(d: Date) {
  const js = d.getDay();
  return js === 0 ? 7 : js;
}

export function fechaLarga(iso: string) {
  const d = desdeISO(iso);
  return `${DIAS[diaSemana(d) - 1]} ${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`;
}

export function sumarDias(d: Date, n: number) {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

/** Lunes de la semana de la fecha dada. */
export function inicioSemana(d: Date) {
  return sumarDias(new Date(d.getFullYear(), d.getMonth(), d.getDate()), -(diaSemana(d) - 1));
}

/** Formatea una duración en segundos de forma legible (ej. "48 min" o "1 h 12 min"). */
export function formatoDuracion(segundos: number): string {
  if (!segundos || segundos <= 0) return '';
  const mins = Math.max(1, Math.round(segundos / 60));
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const r = mins % 60;
  return r === 0 ? `${h} h` : `${h} h ${r} min`;
}
