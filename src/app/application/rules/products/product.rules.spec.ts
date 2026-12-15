import {
  PRODUCT_RULES,
  addOneYear,
  isHttpUrl,
  isReleaseDateValid,
  isRevisionDateValid,
  todayIsoDate,
} from './product.rules';

describe('product.rules', () => {
  describe('PRODUCT_RULES', () => {
    it('define las longitudes permitidas por campo', () => {
      expect(PRODUCT_RULES).toEqual({
        id: { min: 3, max: 10 },
        name: { min: 5, max: 100 },
        description: { min: 10, max: 200 },
      });
    });
  });

  describe('todayIsoDate', () => {
    afterEach(() => vi.useRealTimers());

    it('devuelve la fecha local en formato yyyy-MM-dd', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date(2026, 2, 5, 10, 30));
      expect(todayIsoDate()).toBe('2026-03-05');
    });

    it('usa la fecha local aunque en UTC ya sea el día siguiente', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date(2026, 11, 31, 23, 59));
      expect(todayIsoDate()).toBe('2026-12-31');
    });
  });

  describe('addOneYear', () => {
    it('suma un año a la fecha', () => {
      expect(addOneYear('2025-03-10')).toBe('2026-03-10');
    });

    it('conserva los ceros a la izquierda de mes y día', () => {
      expect(addOneYear('2026-01-09')).toBe('2027-01-09');
    });

    it('pasa al 1 de marzo cuando parte de un 29 de febrero', () => {
      expect(addOneYear('2024-02-29')).toBe('2025-03-01');
    });
  });

  describe('isReleaseDateValid', () => {
    const today = '2026-06-15';

    it('acepta la fecha de hoy', () => {
      expect(isReleaseDateValid('2026-06-15', today)).toBe(true);
    });

    it('acepta una fecha futura', () => {
      expect(isReleaseDateValid('2026-06-16', today)).toBe(true);
    });

    it('rechaza una fecha pasada', () => {
      expect(isReleaseDateValid('2026-06-14', today)).toBe(false);
    });

    it('usa la fecha de hoy por defecto', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date(2026, 5, 15, 12));
      expect(isReleaseDateValid('2026-06-15')).toBe(true);
      expect(isReleaseDateValid('2026-06-14')).toBe(false);
      vi.useRealTimers();
    });
  });

  describe('isRevisionDateValid', () => {
    it('acepta una revisión exactamente un año después de la liberación', () => {
      expect(isRevisionDateValid('2026-06-15', '2027-06-15')).toBe(true);
    });

    it('rechaza cualquier otra fecha de revisión', () => {
      expect(isRevisionDateValid('2026-06-15', '2027-06-16')).toBe(false);
      expect(isRevisionDateValid('2026-06-15', '2026-06-15')).toBe(false);
    });
  });

  describe('isHttpUrl', () => {
    it.each([
      'https://example.com/logo.png',
      'http://example.com',
      'http://localhost:4200/logo.png',
      'https://sub.dominio.com.ec/img?size=2',
    ])('acepta %s', (url) => {
      expect(isHttpUrl(url)).toBe(true);
    });

    it.each([
      ['un protocolo distinto de http/https', 'ftp://example.com/logo.png'],
      ['un host sin punto', 'https://example'],
      ['espacios', 'https://exa mple.com'],
      ['espacios al inicio', ' https://example.com'],
      ['un texto que no es URL', 'logo.png'],
      ['un texto vacío', ''],
      ['javascript:', 'javascript:alert(1)'],
    ])('rechaza %s', (_case, url) => {
      expect(isHttpUrl(url)).toBe(false);
    });
  });
});
