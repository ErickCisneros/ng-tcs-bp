import { TestBed } from '@angular/core/testing';
import { SnackbarService } from './snackbar.service';

describe('SnackbarService', () => {
  let service: SnackbarService;

  beforeEach(() => {
    vi.useFakeTimers();
    service = TestBed.inject(SnackbarService);
  });

  afterEach(() => vi.useRealTimers());

  it('no muestra ningún mensaje al iniciar', () => {
    expect(service.message()).toBeNull();
  });

  it('show muestra el mensaje', () => {
    service.show('Hola');
    expect(service.message()).toEqual({ id: 0, text: 'Hola' });
  });

  it('show guarda los parámetros de la traducción', () => {
    service.show('products.messages.created', { name: 'Cuenta' });
    expect(service.message()).toEqual({
      id: 0,
      text: 'products.messages.created',
      params: { name: 'Cuenta' },
    });
  });

  it('cierra el mensaje automáticamente a los 4 segundos', () => {
    service.show('Hola');
    vi.advanceTimersByTime(3999);
    expect(service.message()).not.toBeNull();
    vi.advanceTimersByTime(1);
    expect(service.message()).toBeNull();
  });

  it('un mensaje nuevo reemplaza al anterior, con otro id, y reinicia el tiempo', () => {
    service.show('Primero');
    vi.advanceTimersByTime(3000);
    service.show('Segundo');
    expect(service.message()).toEqual({ id: 1, text: 'Segundo' });

    vi.advanceTimersByTime(3000);
    expect(service.message()?.text).toBe('Segundo');
    vi.advanceTimersByTime(1000);
    expect(service.message()).toBeNull();
  });

  it('dismiss cierra el mensaje y cancela el cierre automático', () => {
    service.show('Hola');
    service.dismiss();
    expect(service.message()).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  });
});
