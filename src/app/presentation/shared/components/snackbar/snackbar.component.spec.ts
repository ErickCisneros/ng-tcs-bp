import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SnackbarService } from '../../services/snackbar';
import { SnackbarComponent } from './snackbar.component';

describe('SnackbarComponent', () => {
  let fixture: ComponentFixture<SnackbarComponent>;
  let element: HTMLElement;
  let service: SnackbarService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [SnackbarComponent] }).compileComponents();
    fixture = TestBed.createComponent(SnackbarComponent);
    element = fixture.nativeElement;
    service = TestBed.inject(SnackbarService);
    await fixture.whenStable();
  });

  afterEach(() => service.dismiss());

  it('no muestra notificaciones al iniciar', () => {
    expect(element.querySelector('.snackbar')).toBeNull();
  });

  it('muestra la notificación del servicio en una región accesible', async () => {
    service.show('Producto creado con éxito');
    await fixture.whenStable();
    const region = element.querySelector('.snackbar-region');
    expect(region?.getAttribute('role')).toBe('status');
    expect(region?.getAttribute('aria-live')).toBe('polite');
    expect(element.querySelector('.snackbar')?.textContent).toContain('Producto creado con éxito');
  });

  it('cierra la notificación con el botón', async () => {
    service.show('Hola');
    await fixture.whenStable();
    element.querySelector<HTMLButtonElement>('.snackbar__close')?.click();
    await fixture.whenStable();
    expect(service.message()).toBeNull();
    expect(element.querySelector('.snackbar')).toBeNull();
  });
});
