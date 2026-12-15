import { TestBed } from '@angular/core/testing';
import { ProductModel } from '@domain';
import { firstValueFrom, of } from 'rxjs';
import { IProductsRepository } from '../../../repositories';
import { ProductsInteractor } from './product.interactor';

describe('ProductsInteractor', () => {
  const product: ProductModel = {
    id: 'abc',
    name: 'Producto',
    description: 'Descripción del producto',
    logo: 'https://example.com/logo.png',
    releaseDate: '2026-01-01',
    revisionDate: '2027-01-01',
  };

  let repository: { [K in keyof IProductsRepository]: ReturnType<typeof vi.fn> };
  let interactor: ProductsInteractor;

  beforeEach(() => {
    repository = {
      getAll: vi.fn(() => of([product])),
      create: vi.fn(() => of(product)),
      update: vi.fn(() => of(product)),
      delete: vi.fn(() => of(undefined)),
      verifyId: vi.fn(() => of(false)),
    };
    TestBed.configureTestingModule({
      providers: [ProductsInteractor, { provide: IProductsRepository, useValue: repository }],
    });
    interactor = TestBed.inject(ProductsInteractor);
  });

  it('getAll delega en el repositorio', async () => {
    await expect(firstValueFrom(interactor.getAll())).resolves.toEqual([product]);
  });

  describe('create', () => {
    it('crea el producto cuando el ID no existe', async () => {
      await expect(firstValueFrom(interactor.create(product))).resolves.toEqual(product);
      expect(repository.verifyId).toHaveBeenCalledWith('abc');
      expect(repository.create).toHaveBeenCalledWith(product);
    });

    it('falla sin crear cuando el ID ya existe', async () => {
      repository.verifyId.mockReturnValue(of(true));
      await expect(firstValueFrom(interactor.create(product))).rejects.toThrow(
        'El producto con ID abc ya existe',
      );
      expect(repository.create).not.toHaveBeenCalled();
    });
  });

  it('update delega en el repositorio', async () => {
    await expect(firstValueFrom(interactor.update(product))).resolves.toEqual(product);
    expect(repository.update).toHaveBeenCalledWith(product);
  });

  it('delete delega en el repositorio', async () => {
    await firstValueFrom(interactor.delete('abc'));
    expect(repository.delete).toHaveBeenCalledWith('abc');
  });

  it('verifyId delega en el repositorio', async () => {
    await expect(firstValueFrom(interactor.verifyId('abc'))).resolves.toBe(false);
    expect(repository.verifyId).toHaveBeenCalledWith('abc');
  });
});
