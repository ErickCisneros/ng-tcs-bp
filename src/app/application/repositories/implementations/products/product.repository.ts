import { inject, Injectable } from '@angular/core';
import { ProductModel } from '@domain';
import { map, Observable } from 'rxjs';
import { IProductsAdapter } from '../../../adapters';
import { ProductMapper } from '../../../mappers';
import { IProductsRepository } from '../../contracts';

@Injectable()
export class ProductsRepository implements IProductsRepository {
  private readonly adapter = inject(IProductsAdapter);
  private readonly mapper = inject(ProductMapper);

  getAll(): Observable<ProductModel[]> {
    return this.adapter
      .getAll()
      .pipe(map((entities) => entities.map((entity) => this.mapper.mapFrom(entity))));
  }

  create(product: ProductModel): Observable<ProductModel> {
    return this.adapter
      .create(this.mapper.mapTo(product))
      .pipe(map((entity) => this.mapper.mapFrom(entity)));
  }

  update(product: ProductModel): Observable<ProductModel> {
    return this.adapter
      .update(this.mapper.mapTo(product))
      .pipe(map((entity) => this.mapper.mapFrom(entity)));
  }

  delete(id: string): Observable<void> {
    return this.adapter.delete({ id });
  }

  verifyId(id: string): Observable<boolean> {
    return this.adapter.verifyId({ id });
  }
}
