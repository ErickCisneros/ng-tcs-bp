import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ErrorBannerComponent } from './error-banner.component';

describe('ErrorBannerComponent', () => {
  let component: ErrorBannerComponent;
  let fixture: ComponentFixture<ErrorBannerComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ErrorBannerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ErrorBannerComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    fixture.componentRef.setInput('message', 'No se pudieron cargar los productos');
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('muestra el mensaje como alerta', () => {
    const banner = element.querySelector('[role="alert"]');
    expect(banner?.textContent).toContain('No se pudieron cargar los productos');
  });

  it('traduce el mensaje cuando es una clave de traducción', async () => {
    fixture.componentRef.setInput('message', 'errors.http.network');
    await fixture.whenStable();
    expect(element.querySelector('[role="alert"]')?.textContent).toContain(
      'No se pudo conectar con el servidor. Verifica tu conexión.',
    );
    expect(element.querySelector('.banner__retry')?.textContent?.trim()).toBe('Reintentar');
  });

  it('emite retry al pulsar «Reintentar»', () => {
    const retry = vi.fn();
    component.retry.subscribe(retry);
    element.querySelector<HTMLButtonElement>('.banner__retry')?.click();
    expect(retry).toHaveBeenCalledTimes(1);
  });
});
