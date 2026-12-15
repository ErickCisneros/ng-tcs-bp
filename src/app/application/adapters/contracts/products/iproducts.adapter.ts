import {
  CreateProductRequest,
  ProductEntity,
  ProductIdRequest,
  UpdateProductRequest,
} from '@domain';
import { Observable } from 'rxjs';

export abstract class IProductsAdapter {
  abstract getAll(): Observable<ProductEntity[]>;
  abstract create(request: CreateProductRequest): Observable<ProductEntity>;
  abstract update(request: UpdateProductRequest): Observable<ProductEntity>;
  abstract delete(request: ProductIdRequest): Observable<void>;
  abstract verifyId(request: ProductIdRequest): Observable<boolean>;
}
