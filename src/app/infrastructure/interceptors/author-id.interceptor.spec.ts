import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_BASE_URL, AUTHOR_ID } from '../config';
import { authorIdInterceptor } from './author-id.interceptor';

describe('authorIdInterceptor', () => {
  let http: HttpClient;
  let controller: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authorIdInterceptor])),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: 'http://api.test' },
        { provide: AUTHOR_ID, useValue: 'autor-1' },
      ],
    });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
  });

  afterEach(() => controller.verify());

  it('añade la cabecera authorId a las peticiones al API', () => {
    http.get('http://api.test/bp/products').subscribe();
    const req = controller.expectOne('http://api.test/bp/products');
    expect(req.request.headers.get('authorId')).toBe('autor-1');
    req.flush([]);
  });

  it('no modifica las peticiones a otros dominios', () => {
    http.get('https://otro.test/recurso').subscribe();
    const req = controller.expectOne('https://otro.test/recurso');
    expect(req.request.headers.has('authorId')).toBe(false);
    req.flush({});
  });
});
