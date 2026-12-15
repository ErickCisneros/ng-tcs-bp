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

/**
 * Proveedores de inyección de dependencias del módulo de productos.
 *
 * @remarks
 * Enlaza cada contrato de la capa de aplicación con su implementación
 * (adaptador, repositorio e interactor) y registra el mapper y los casos de uso.
 */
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
