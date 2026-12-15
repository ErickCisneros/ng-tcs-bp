import { ProductEntity, ProductModel } from '@domain';
import { ProductMapper } from './product.mapper';

describe('ProductMapper', () => {
  const mapper = new ProductMapper();

  const entity: ProductEntity = {
    id: 'trj-crd',
    name: 'Tarjeta de crédito',
    description: 'Tarjeta de consumo bajo la modalidad de crédito',
    logo: 'https://example.com/logo.png',
    date_release: '2026-01-01T00:00:00.000+00:00',
    date_revision: '2027-01-01T00:00:00.000+00:00',
  };

  const model: ProductModel = {
    id: 'trj-crd',
    name: 'Tarjeta de crédito',
    description: 'Tarjeta de consumo bajo la modalidad de crédito',
    logo: 'https://example.com/logo.png',
    releaseDate: '2026-01-01',
    revisionDate: '2027-01-01',
  };

  describe('mapFrom', () => {
    it('convierte la entidad en modelo y recorta las fechas a yyyy-MM-dd', () => {
      expect(mapper.mapFrom(entity)).toEqual(model);
    });

    it('mantiene las fechas que ya vienen en formato yyyy-MM-dd', () => {
      const result = mapper.mapFrom({
        ...entity,
        date_release: '2026-02-03',
        date_revision: '2027-02-03',
      });
      expect(result.releaseDate).toBe('2026-02-03');
      expect(result.revisionDate).toBe('2027-02-03');
    });
  });

  describe('mapTo', () => {
    it('convierte el modelo en la entidad que espera el API', () => {
      expect(mapper.mapTo(model)).toEqual({
        ...entity,
        date_release: '2026-01-01',
        date_revision: '2027-01-01',
      });
    });
  });

  it('mapTo y mapFrom son inversos para un modelo', () => {
    expect(mapper.mapFrom(mapper.mapTo(model))).toEqual(model);
  });
});
