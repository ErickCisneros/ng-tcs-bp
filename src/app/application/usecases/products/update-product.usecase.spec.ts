import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of } from 'rxjs';
import { IProductsInteractor } from '../../interactors';
import { UpdateProductUseCase } from './update-product.usecase';

describe('UpdateProductUseCase', () => {
  const result = {
    id: 'abc',
    name: 'Producto',
    description: 'Descripción',
    logo: 'https://example.com/l.png',
    releaseDate: '2026-01-01',
    revisionDate: '2027-01-01',
  };
  let interactor: { update: ReturnType<typeof vi.fn> };
  let useCase: UpdateProductUseCase;

  beforeEach(() => {
    interactor = { update: vi.fn(() => of(result)) };
    TestBed.configureTestingModule({
      providers: [
        { provide: IProductsInteractor, useValue: interactor },
        { provide: UpdateProductUseCase, useFactory: () => new UpdateProductUseCase() },
      ],
    });
    useCase = TestBed.inject(UpdateProductUseCase);
  });

  it('delega en IProductsInteractor.update', async () => {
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
    expect(interactor.update).toHaveBeenCalledWith(expect.objectContaining({ id: 'abc' }));
  });
});
