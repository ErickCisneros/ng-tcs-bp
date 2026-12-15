import { Type } from '@angular/core';
import { ProductFormPage } from '../pages/product-form/product-form.page';
import { ProductsListPage } from '../pages/products-list/products-list.page';
import { PRODUCTS_ROUTES } from './products.routes';

describe('PRODUCTS_ROUTES', () => {
  const load = (path: string) =>
    (
      PRODUCTS_ROUTES.find((route) => route.path === path)?.loadComponent as () => Promise<
        Type<unknown>
      >
    )();

  it('define el listado, el registro y la edición', () => {
    expect(PRODUCTS_ROUTES.map(({ path }) => path)).toEqual(['', 'new', 'edit/:id']);
  });

  it('la ruta vacía carga el listado', async () => {
    await expect(load('')).resolves.toBe(ProductsListPage);
  });

  it.each(['new', 'edit/:id'])('%s carga el formulario', async (path) => {
    await expect(load(path)).resolves.toBe(ProductFormPage);
  });
});
