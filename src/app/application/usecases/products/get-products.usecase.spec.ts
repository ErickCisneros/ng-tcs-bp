import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of } from 'rxjs';
import { IProductsInteractor } from '../../interactors';
import { GetProductsUseCase } from './get-products.usecase';

describe('GetProductsUseCase', () => {
  const result = [
    {
      id: 'abc',
      name: 'Producto',
      description: 'Descripción',
      logo: 'https://example.com/l.png',
      releaseDate: '2026-01-01',
      revisionDate: '2027-01-01',
    },
  ];
  let interactor: { getAll: ReturnType<typeof vi.fn> };
  let useCase: GetProductsUseCase;

  beforeEach(() => {
    interactor = { getAll: vi.fn(() => of(result)) };
    TestBed.configureTestingModule({
      providers: [
        { provide: IProductsInteractor, useValue: interactor },
        { provide: GetProductsUseCase, useFactory: () => new GetProductsUseCase() },
      ],
    });
    useCase = TestBed.inject(GetProductsUseCase);
  });

  it('delega en IProductsInteractor.getAll', async () => {
    await expect(firstValueFrom(useCase.execute())).resolves.toEqual(result);
    expect(interactor.getAll).toHaveBeenCalledWith();
  });
});
