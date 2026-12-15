import { TestBed } from '@angular/core/testing';
import { ProductEntity, ProductModel } from '@domain';
import { firstValueFrom, of } from 'rxjs';
import { IProductsAdapter } from '../../../adapters';
import { ProductMapper } from '../../../mappers';
import { ProductsRepository } from './product.repository';

describe('ProductsRepository', () => {
  const entity: ProductEntity = {
    id: 'abc',
    name: 'Producto',
    description: 'Descripción del producto',
    logo: 'https://example.com/logo.png',
    date_release: '2026-01-01T00:00:00.000+00:00',
    date_revision: '2027-01-01T00:00:00.000+00:00',
  };
  const model: ProductModel = {
    id: 'abc',
    name: 'Producto',
    description: 'Descripción del producto',
    logo: 'https://example.com/logo.png',
    releaseDate: '2026-01-01',
    revisionDate: '2027-01-01',
  };

  let adapter: { [K in keyof IProductsAdapter]: ReturnType<typeof vi.fn> };
  let repository: ProductsRepository;

  beforeEach(() => {
    adapter = {
      getAll: vi.fn(() => of([entity])),
      create: vi.fn(() => of(entity)),
      update: vi.fn(() => of(entity)),
      delete: vi.fn(() => of(undefined)),
      verifyId: vi.fn(() => of(true)),
    };
    TestBed.configureTestingModule({
      providers: [
        ProductsRepository,
        ProductMapper,
        { provide: IProductsAdapter, useValue: adapter },
      ],
    });
    repository = TestBed.inject(ProductsRepository);
  });

  it('getAll convierte las entidades en modelos', async () => {
    await expect(firstValueFrom(repository.getAll())).resolves.toEqual([model]);
  });

  it('create envía la entidad y devuelve el modelo', async () => {
    await expect(firstValueFrom(repository.create(model))).resolves.toEqual(model);
    expect(adapter.create).toHaveBeenCalledWith({
      ...entity,
      date_release: '2026-01-01',
      date_revision: '2027-01-01',
    });
  });

  it('update envía la entidad y devuelve el modelo', async () => {
    await expect(firstValueFrom(repository.update(model))).resolves.toEqual(model);
    expect(adapter.update).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'abc', date_release: '2026-01-01' }),
    );
  });

  it('delete envía la petición con el id', async () => {
    await firstValueFrom(repository.delete('abc'));
    expect(adapter.delete).toHaveBeenCalledWith({ id: 'abc' });
  });

  it('verifyId envía la petición con el id y devuelve la respuesta', async () => {
    await expect(firstValueFrom(repository.verifyId('abc'))).resolves.toBe(true);
    expect(adapter.verifyId).toHaveBeenCalledWith({ id: 'abc' });
  });
});
