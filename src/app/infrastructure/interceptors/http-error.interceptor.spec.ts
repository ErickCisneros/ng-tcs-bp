import {
  HttpClient,
  HttpHandlerFn,
  HttpRequest,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom, throwError } from 'rxjs';
import { httpErrorInterceptor } from './http-error.interceptor';

describe('httpErrorInterceptor', () => {
  const url = 'http://api.test/bp/products';
  let http: HttpClient;
  let controller: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([httpErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
  });

  afterEach(() => controller.verify());

  const failWith = (status: number) => {
    const result = firstValueFrom(http.get(url));
    controller.expectOne(url).flush(null, { status, statusText: 'Error' });
    return result;
  };

  it.each([
    [400, 'errors.http.badRequest'],
    [401, 'errors.http.unauthorized'],
    [404, 'errors.http.notFound'],
    [500, 'errors.http.server'],
    [503, 'errors.http.server'],
    [418, 'errors.http.unexpected'],
  ])('convierte el estado %i en su clave de traducción', async (status, message) => {
    await expect(failWith(status)).rejects.toThrow(message);
  });

  it('convierte los errores de red en su clave de traducción', async () => {
    const result = firstValueFrom(http.get(url));
    controller.expectOne(url).error(new ProgressEvent('error'));
    await expect(result).rejects.toThrow('errors.http.network');
  });

  it('usa el mensaje por defecto para errores que no son HTTP', async () => {
    const next: HttpHandlerFn = () => throwError(() => new TypeError('fallo interno'));
    const result = TestBed.runInInjectionContext(() =>
      firstValueFrom(httpErrorInterceptor(new HttpRequest('GET', url), next)),
    );
    await expect(result).rejects.toThrow('errors.http.unexpected');
  });

  it('no altera las respuestas exitosas', async () => {
    const result = firstValueFrom(http.get(url));
    controller.expectOne(url).flush({ ok: true });
    await expect(result).resolves.toEqual({ ok: true });
  });
});
