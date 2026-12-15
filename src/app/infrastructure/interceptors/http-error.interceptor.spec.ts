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
    [400, 'La solicitud no es válida.'],
    [401, 'No tienes permisos para realizar esta acción.'],
    [404, 'No se encontró el producto solicitado.'],
    [500, 'Error interno del servidor. Intenta más tarde.'],
    [503, 'Error interno del servidor. Intenta más tarde.'],
    [418, 'Ocurrió un error inesperado. Intenta nuevamente.'],
  ])('traduce el estado %i', async (status, message) => {
    await expect(failWith(status)).rejects.toThrow(message);
  });

  it('traduce los errores de red', async () => {
    const result = firstValueFrom(http.get(url));
    controller.expectOne(url).error(new ProgressEvent('error'));
    await expect(result).rejects.toThrow(
      'No se pudo conectar con el servidor. Verifica tu conexión.',
    );
  });

  it('usa el mensaje por defecto para errores que no son HTTP', async () => {
    const next: HttpHandlerFn = () => throwError(() => new TypeError('fallo interno'));
    const result = TestBed.runInInjectionContext(() =>
      firstValueFrom(httpErrorInterceptor(new HttpRequest('GET', url), next)),
    );
    await expect(result).rejects.toThrow('Ocurrió un error inesperado. Intenta nuevamente.');
  });

  it('no altera las respuestas exitosas', async () => {
    const result = firstValueFrom(http.get(url));
    controller.expectOne(url).flush({ ok: true });
    await expect(result).resolves.toEqual({ ok: true });
  });
});
