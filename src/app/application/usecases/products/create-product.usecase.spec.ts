import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of } from 'rxjs';
import { IProductsInteractor } from '../../interactors';
import { CreateProductUseCase } from './create-product.usecase';

describe('CreateProductUseCase', () => {
  const result = {
    id: 'abc',
    name: 'Producto',
    description: 'Descripción',
    logo: 'https://example.com/l.png',
    releaseDate: '2026-01-01',
    revisionDate: '2027-01-01',
  };
  let interactor: { create: ReturnType<typeof vi.fn> };
  let useCase: CreateProductUseCase;

  beforeEach(() => {
    interactor = { create: vi.fn(() => of(result)) };
    TestBed.configureTestingModule({
      providers: [
        { provide: IProductsInteractor, useValue: interactor },
        { provide: CreateProductUseCase, useFactory: () => new CreateProductUseCase() },
      ],
    });
    useCase = TestBed.inject(CreateProductUseCase);
  });

  it('delega en IProductsInteractor.create', async () => {
    await expect(
      firstValueFrom(
        useCase.execute({
          id: 'abc',
          name: 'Producto',
          description: 'Descripción',
          logo: 'https://example.com/l.png',
          releaseDate: '2026-01-01',
          revisionDate: '2027-01-01',
        }),
      ),
    ).resolves.toEqual(result);
    expect(interactor.create).toHaveBeenCalledWith(expect.objectContaining({ id: 'abc' }));
  });
});
