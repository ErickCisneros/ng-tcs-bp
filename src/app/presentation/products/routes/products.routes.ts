import { Routes } from '@angular/router';

const loadProductForm = () =>
  import('../pages/product-form/product-form.page').then((m) => m.ProductFormPage);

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
