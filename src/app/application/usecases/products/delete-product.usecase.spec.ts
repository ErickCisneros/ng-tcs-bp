import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of } from 'rxjs';
import { IProductsInteractor } from '../../interactors';
import { DeleteProductUseCase } from './delete-product.usecase';

describe('DeleteProductUseCase', () => {
  const result = undefined;
  let interactor: { delete: ReturnType<typeof vi.fn> };
  let useCase: DeleteProductUseCase;

  beforeEach(() => {
    interactor = { delete: vi.fn(() => of(result)) };
    TestBed.configureTestingModule({
      providers: [
        { provide: IProductsInteractor, useValue: interactor },
        { provide: DeleteProductUseCase, useFactory: () => new DeleteProductUseCase() },
      ],
    });
    useCase = TestBed.inject(DeleteProductUseCase);
  });

  it('delega en IProductsInteractor.delete', async () => {
    await expect(firstValueFrom(useCase.execute('abc'))).resolves.toEqual(result);
    expect(interactor.delete).toHaveBeenCalledWith('abc');
  });
});
