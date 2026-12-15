import { provideHttpClient } from '@angular/common/http';
import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  CreateProductUseCase,
  DeleteProductUseCase,
  GetProductsUseCase,
  IProductsAdapter,
  IProductsInteractor,
  IProductsRepository,
  ProductsInteractor,
  ProductsRepository,
  UpdateProductUseCase,
  VerifyProductIdUseCase,
} from '@application';
import { ProductsAdapter } from '../../adapters';
import { PRODUCTS_IOC } from './products';

describe('PRODUCTS_IOC', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), ...PRODUCTS_IOC] });
  });

  it('enlaza cada contrato con su implementación', () => {
    expect(TestBed.inject(IProductsAdapter)).toBeInstanceOf(ProductsAdapter);
    expect(TestBed.inject(IProductsRepository)).toBeInstanceOf(ProductsRepository);
    expect(TestBed.inject(IProductsInteractor)).toBeInstanceOf(ProductsInteractor);
  });

  it.each<[string, Type<unknown>]>([
    ['GetProductsUseCase', GetProductsUseCase],
    ['CreateProductUseCase', CreateProductUseCase],
    ['UpdateProductUseCase', UpdateProductUseCase],
    ['DeleteProductUseCase', DeleteProductUseCase],
    ['VerifyProductIdUseCase', VerifyProductIdUseCase],
  ])('registra %s', (_name, useCase) => {
    expect(TestBed.inject(useCase)).toBeInstanceOf(useCase);
  });
});
