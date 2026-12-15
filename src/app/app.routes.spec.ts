import { PRODUCTS_ROUTES } from '@presentation/products/routes';
import { routes } from './app.routes';

describe('routes', () => {
  it('redirige la raíz a products', () => {
    expect(routes[0]).toEqual({ path: '', pathMatch: 'full', redirectTo: 'products' });
  });

  it('carga de forma diferida las rutas de productos', async () => {
    const products = routes.find(({ path }) => path === 'products');
    await expect((products?.loadChildren as () => Promise<unknown>)()).resolves.toBe(
      PRODUCTS_ROUTES,
    );
  });

  it('redirige cualquier otra ruta a products', () => {
    expect(routes.at(-1)).toEqual({ path: '**', redirectTo: 'products' });
  });
});
