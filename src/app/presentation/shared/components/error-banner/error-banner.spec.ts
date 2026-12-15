import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ErrorBanner } from './error-banner';

describe('ErrorBanner', () => {
  let component: ErrorBanner;
  let fixture: ComponentFixture<ErrorBanner>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ErrorBanner],
    }).compileComponents();

    fixture = TestBed.createComponent(ErrorBanner);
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

  it('emite retry al pulsar «Reintentar»', () => {
    const retry = vi.fn();
    component.retry.subscribe(retry);
    element.querySelector<HTMLButtonElement>('.banner__retry')?.click();
    expect(retry).toHaveBeenCalledTimes(1);
  });
});
