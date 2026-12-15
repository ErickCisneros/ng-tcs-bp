export const PRODUCT_RULES = {
  id: { min: 3, max: 10 },
  name: { min: 5, max: 100 },
  description: { min: 10, max: 200 },
} as const;

/** Fecha local de hoy (yyyy-MM-dd). No usa toISOString para evitar el desfase UTC-5 de Ecuador. */
export const todayIsoDate = (): string => {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
};

export const addOneYear = (isoDate: string): string => {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(Date.UTC(year + 1, month - 1, day)).toISOString().slice(0, 10);
};

export const isReleaseDateValid = (release: string, today: string = todayIsoDate()): boolean =>
  release >= today;

export const isRevisionDateValid = (release: string, revision: string): boolean =>
  revision === addOneYear(release);

const ALLOWED_PROTOCOLS = ['http:', 'https:'];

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
