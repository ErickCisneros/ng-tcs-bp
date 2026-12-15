import { inject } from '@angular/core';
import { ProductModel } from '@domain';
import { Observable } from 'rxjs';
import { IProductsInteractor } from '../../interactors';
import { Usecase } from '../usecase';

export class GetProductsUseCase implements Usecase<void, Observable<ProductModel[]>> {
  private readonly interactor = inject(IProductsInteractor);

  execute(): Observable<ProductModel[]> {
    return this.interactor.getAll();
  }
}
