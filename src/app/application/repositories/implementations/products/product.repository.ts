import { inject, Injectable } from '@angular/core';
import { ProductModel } from '@domain';
import { map, Observable } from 'rxjs';
import { IProductsAdapter } from '../../../adapters';
import { ProductMapper } from '../../../mappers';
import { IProductsRepository } from '../../contracts';

/**
 * Implementación de {@link IProductsRepository} basada en {@link IProductsAdapter}.
 *
 * @remarks
 * Usa {@link ProductMapper} para convertir entre las entidades del API y el modelo de dominio.
 */
@Injectable()
export class ProductsRepository implements IProductsRepository {
  private readonly adapter = inject(IProductsAdapter);
  private readonly mapper = inject(ProductMapper);

  /** {@inheritDoc IProductsRepository.getAll} */
  getAll(): Observable<ProductModel[]> {
    return this.adapter
      .getAll()
      .pipe(map((entities) => entities.map((entity) => this.mapper.mapFrom(entity))));
  }

  /** {@inheritDoc IProductsRepository.create} */
  create(product: ProductModel): Observable<ProductModel> {
    return this.adapter
      .create(this.mapper.mapTo(product))
      .pipe(map((entity) => this.mapper.mapFrom(entity)));
  }

  /** {@inheritDoc IProductsRepository.update} */
  update(product: ProductModel): Observable<ProductModel> {
    return this.adapter
      .update(this.mapper.mapTo(product))
      .pipe(map((entity) => this.mapper.mapFrom(entity)));
  }

  /** {@inheritDoc IProductsRepository.delete} */
  delete(id: string): Observable<void> {
    return this.adapter.delete({ id });
  }

  /** {@inheritDoc IProductsRepository.verifyId} */
  verifyId(id: string): Observable<boolean> {
    return this.adapter.verifyId({ id });
  }
}
