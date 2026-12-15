import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of } from 'rxjs';
import { IProductsInteractor } from '../../interactors';
import { VerifyProductIdUseCase } from './verify-product-id.usecase';

describe('VerifyProductIdUseCase', () => {
  const result = true;
  let interactor: { verifyId: ReturnType<typeof vi.fn> };
  let useCase: VerifyProductIdUseCase;

  beforeEach(() => {
    interactor = { verifyId: vi.fn(() => of(result)) };
    TestBed.configureTestingModule({
      providers: [
        { provide: IProductsInteractor, useValue: interactor },
        { provide: VerifyProductIdUseCase, useFactory: () => new VerifyProductIdUseCase() },
      ],
    });
    useCase = TestBed.inject(VerifyProductIdUseCase);
  });

  it('delega en IProductsInteractor.verifyId', async () => {
    await expect(firstValueFrom(useCase.execute('abc'))).resolves.toEqual(result);
    expect(interactor.verifyId).toHaveBeenCalledWith('abc');
  });
});
