/**
 * Reglas de negocio de los productos financieros: longitudes permitidas por campo.
 *
 * @remarks
 * `min` y `max` indican el número mínimo y máximo de caracteres de cada campo.
 */
export const PRODUCT_RULES = {
  id: { min: 3, max: 10 },
  name: { min: 5, max: 100 },
  description: { min: 10, max: 200 },
} as const;

/**
 * Obtiene la fecha local de hoy.
 *
 * @remarks
 * No usa `toISOString` para evitar el desfase UTC-5 de Ecuador.
 *
 * @returns Fecha de hoy en formato `yyyy-MM-dd`.
 */
export const todayIsoDate = (): string => {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
};

/**
 * Suma exactamente un año a una fecha.
 *
 * @param isoDate - Fecha en formato `yyyy-MM-dd`.
 * @returns La fecha un año después, en formato `yyyy-MM-dd`.
 *
 * @example
 * ```ts
 * addOneYear('2025-03-10'); // '2026-03-10'
 * ```
 */
export const addOneYear = (isoDate: string): string => {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(Date.UTC(year + 1, month - 1, day)).toISOString().slice(0, 10);
};

/**
 * Indica si la fecha de liberación es válida: debe ser hoy o una fecha posterior.
 *
 * @param release - Fecha de liberación (`yyyy-MM-dd`).
 * @param today - Fecha de referencia (`yyyy-MM-dd`); por defecto, hoy.
 * @returns `true` si `release` es igual o posterior a `today`.
 */
export const isReleaseDateValid = (release: string, today: string = todayIsoDate()): boolean =>
  release >= today;

/**
 * Indica si la fecha de revisión es válida: debe ser exactamente un año después de la liberación.
 *
 * @param release - Fecha de liberación (`yyyy-MM-dd`).
 * @param revision - Fecha de revisión (`yyyy-MM-dd`).
 * @returns `true` si `revision` es igual a `release` más un año.
 */
export const isRevisionDateValid = (release: string, revision: string): boolean =>
  revision === addOneYear(release);

/** Protocolos aceptados para las URL de los logos. */
const ALLOWED_PROTOCOLS = ['http:', 'https:'];

/**
 * Indica si un texto es una URL `http` o `https` válida.
 *
 * @remarks
 * Rechaza valores con espacios y exige que el host sea `localhost` o contenga al menos un punto.
 *
 * @param value - Texto a validar.
 * @returns `true` si el texto es una URL HTTP(S) válida.
 */
export const isHttpUrl = (value: string): boolean => {
  if (/\s/.test(value)) {
    return false;
  }
  try {
    const { protocol, hostname } = new URL(value);
    return (
      ALLOWED_PROTOCOLS.includes(protocol) && (hostname === 'localhost' || hostname.includes('.'))
    );
  } catch {
    return false;
  }
};
