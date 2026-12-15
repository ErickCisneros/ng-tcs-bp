import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ProductEntity } from '@domain';
import { firstValueFrom } from 'rxjs';
import { API_BASE_URL } from '../../config';
import { ProductsAdapter } from './products.adapter';

describe('ProductsAdapter', () => {
  const baseUrl = 'http://api.test';
  const endpoint = `${baseUrl}/bp/products`;
  const product: ProductEntity = {
    id: 'abc',
    name: 'Producto',
    description: 'Descripción del producto',
    logo: 'https://example.com/logo.png',
    date_release: '2026-01-01',
    date_revision: '2027-01-01',
  };

  let adapter: ProductsAdapter;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        ProductsAdapter,
        { provide: API_BASE_URL, useValue: baseUrl },
      ],
    });
    adapter = TestBed.inject(ProductsAdapter);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  describe('getAll', () => {
    it('hace GET al endpoint y acepta un arreglo', async () => {
      const result = firstValueFrom(adapter.getAll());
      const req = http.expectOne(endpoint);
      expect(req.request.method).toBe('GET');
      req.flush([product]);
      await expect(result).resolves.toEqual([product]);
    });

    it('desenvuelve la respuesta { data }', async () => {
      const result = firstValueFrom(adapter.getAll());
      http.expectOne(endpoint).flush({ data: [product] });
      await expect(result).resolves.toEqual([product]);
    });

    it('devuelve un arreglo vacío si la respuesta no trae datos', async () => {
      const result = firstValueFrom(adapter.getAll());
      http.expectOne(endpoint).flush(null);
      await expect(result).resolves.toEqual([]);
    });
  });

  describe.each(['create', 'update'] as const)('%s', (method) => {
    const httpMethod = method === 'create' ? 'POST' : 'PUT';

    it(`hace ${httpMethod} con el producto en el cuerpo`, async () => {
      const result = firstValueFrom(adapter[method](product));
      const req = http.expectOne(endpoint);
      expect(req.request.method).toBe(httpMethod);
      expect(req.request.body).toEqual(product);
      req.flush({ message: 'ok', data: { ...product, name: 'Desde el API' } });
      await expect(result).resolves.toEqual({ ...product, name: 'Desde el API' });
    });

    it('acepta el producto directamente en el cuerpo', async () => {
      const result = firstValueFrom(adapter[method](product));
      http.expectOne(endpoint).flush({ ...product, name: 'Directo' });
      await expect(result).resolves.toEqual({ ...product, name: 'Directo' });
    });

    it('toma el primer elemento cuando el cuerpo es un arreglo', async () => {
      const result = firstValueFrom(adapter[method](product));
      http.expectOne(endpoint).flush([{ ...product, name: 'Primero' }]);
      await expect(result).resolves.toEqual({ ...product, name: 'Primero' });
    });

    it('devuelve la petición cuando el cuerpo no contiene un producto', async () => {
      const result = firstValueFrom(adapter[method](product));
      http.expectOne(endpoint).flush({ message: 'Product added successfully' });
      await expect(result).resolves.toEqual(product);
    });

    it('falla con los errores de validación cuando el API responde 206', async () => {
      const result = firstValueFrom(adapter[method](product));
      http
        .expectOne(endpoint)
        .flush(
          { name: 'requerido', logo: 'inválido' },
          { status: 206, statusText: 'Partial Content' },
        );
      await expect(result).rejects.toThrow('name: requerido, logo: inválido');
    });

    it('falla con un mensaje vacío cuando la respuesta 206 no trae cuerpo', async () => {
      const result = firstValueFrom(adapter[method](product));
      http.expectOne(endpoint).flush(null, { status: 206, statusText: 'Partial Content' });
      await expect(result).rejects.toThrow(/^$/);
    });
  });

  it('delete hace DELETE con el id como parámetro', async () => {
    const result = firstValueFrom(adapter.delete({ id: 'abc' }));
    const req = http.expectOne((r) => r.url === endpoint && r.params.get('id') === 'abc');
    expect(req.request.method).toBe('DELETE');
    expect(req.request.responseType).toBe('text');
    req.flush('Product removed successfully');
    await expect(result).resolves.toBeUndefined();
  });

  it('verifyId hace GET a /verification con el id como parámetro', async () => {
    const result = firstValueFrom(adapter.verifyId({ id: 'abc' }));
    const req = http.expectOne(
      (r) => r.url === `${endpoint}/verification` && r.params.get('id') === 'abc',
    );
    expect(req.request.method).toBe('GET');
    req.flush(true);
    await expect(result).resolves.toBe(true);
  });
});
