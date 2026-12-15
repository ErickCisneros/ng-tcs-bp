import { ProductModel } from '@domain';
import { Observable } from 'rxjs';

export abstract class IProductsInteractor {
  abstract getAll(): Observable<ProductModel[]>;
  abstract create(product: ProductModel): Observable<ProductModel>;
  abstract update(product: ProductModel): Observable<ProductModel>;
  abstract delete(id: string): Observable<void>;
  abstract verifyId(id: string): Observable<boolean>;
}
