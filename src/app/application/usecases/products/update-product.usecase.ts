import { inject } from '@angular/core';
import { ProductModel } from '@domain';
import { Observable } from 'rxjs';
import { IProductsInteractor } from '../../interactors';
import { Usecase } from '../usecase';

export class UpdateProductUseCase implements Usecase<ProductModel, Observable<ProductModel>> {
  private readonly interactor = inject(IProductsInteractor);

  execute(product: ProductModel): Observable<ProductModel> {
    return this.interactor.update(product);
  }
}
