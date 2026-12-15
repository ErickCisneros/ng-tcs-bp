import { inject, Injectable } from '@angular/core';
import { ProductModel } from '@domain';
import { Observable, switchMap, throwError } from 'rxjs';
import { IProductsRepository } from '../../../repositories';
import { IProductsInteractor } from '../../contracts';

@Injectable()
export class ProductsInteractor implements IProductsInteractor {
  private readonly repository = inject(IProductsRepository);

  getAll(): Observable<ProductModel[]> {
    return this.repository.getAll();
  }

  create(product: ProductModel): Observable<ProductModel> {
    return this.repository
      .verifyId(product.id)
      .pipe(
        switchMap((exists) =>
          exists
            ? throwError(() => new Error(`El producto con ID ${product.id} ya existe`))
            : this.repository.create(product),
        ),
      );
  }

  update(product: ProductModel): Observable<ProductModel> {
    return this.repository.update(product);
  }

  delete(id: string): Observable<void> {
    return this.repository.delete(id);
  }

  verifyId(id: string): Observable<boolean> {
    return this.repository.verifyId(id);
  }
}
