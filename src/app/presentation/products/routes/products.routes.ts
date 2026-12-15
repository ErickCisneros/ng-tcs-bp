import { Routes } from '@angular/router';

/** Carga diferida de la página de formulario, compartida por las rutas de alta y edición. */
const loadProductForm = () =>
  import('../pages/product-form/product-form.page').then((m) => m.ProductFormPage);

/**
 * Rutas del módulo de productos.
 *
 * @remarks
 * - `''`: listado de productos.
 * - `new`: formulario de registro.
 * - `edit/:id`: formulario de edición del producto `id`.
 */
export const PRODUCTS_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('../pages/products-list/products-list.page').then((m) => m.ProductsListPage),
  },
  { path: 'new', loadComponent: loadProductForm },
  { path: 'edit/:id', loadComponent: loadProductForm },
];
