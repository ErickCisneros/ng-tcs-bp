import { Routes } from '@angular/router';

/**
 * Rutas raíz de la aplicación.
 *
 * @remarks
 * - `''` redirige a `products`.
 * - `products` carga de forma diferida las rutas del módulo de productos.
 * - Cualquier otra ruta (`**`) redirige a `products`.
 */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'products' },
  {
    path: 'products',
    loadChildren: () => import('@presentation/products/routes').then((m) => m.PRODUCTS_ROUTES),
  },
  { path: '**', redirectTo: 'products' },
];
