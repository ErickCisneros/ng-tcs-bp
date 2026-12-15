import { Provider } from '@angular/core';
import {
  CreateProductUseCase,
  DeleteProductUseCase,
  GetProductsUseCase,
  IProductsAdapter,
  IProductsInteractor,
  IProductsRepository,
  ProductMapper,
  ProductsInteractor,
  ProductsRepository,
  UpdateProductUseCase,
  VerifyProductIdUseCase,
} from '@application';
import { ProductsAdapter } from '../../adapters';

export const PRODUCTS_IOC: Provider[] = [
  ProductMapper,
  { provide: IProductsAdapter, useClass: ProductsAdapter },
  { provide: IProductsRepository, useClass: ProductsRepository },
  { provide: IProductsInteractor, useClass: ProductsInteractor },
  { provide: GetProductsUseCase, useFactory: () => new GetProductsUseCase() },
  { provide: CreateProductUseCase, useFactory: () => new CreateProductUseCase() },
  { provide: UpdateProductUseCase, useFactory: () => new UpdateProductUseCase() },
  { provide: DeleteProductUseCase, useFactory: () => new DeleteProductUseCase() },
  { provide: VerifyProductIdUseCase, useFactory: () => new VerifyProductIdUseCase() },
];
