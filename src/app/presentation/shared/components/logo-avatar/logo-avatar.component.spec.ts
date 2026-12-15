import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LogoAvatarComponent } from './logo-avatar.component';

describe('LogoAvatarComponent', () => {
  let component: LogoAvatarComponent;
  let fixture: ComponentFixture<LogoAvatarComponent>;
  let element: HTMLElement;

  const render = async (name: string, src = '') => {
    fixture.componentRef.setInput('name', name);
    fixture.componentRef.setInput('src', src);
    await fixture.whenStable();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LogoAvatarComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LogoAvatarComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
  });

  it('should create', async () => {
    await render('Tarjeta');
    expect(component).toBeTruthy();
  });

  it('muestra la imagen cuando hay URL', async () => {
    await render('Tarjeta de crédito', 'https://example.com/logo.png');
    const img = element.querySelector('img');
    expect(img?.getAttribute('src')).toBe('https://example.com/logo.png');
    expect(img?.getAttribute('alt')).toBe('Logo de Tarjeta de crédito');
  });

  it.each([
    ['Tarjeta de crédito', 'TD'],
    ['  cuenta   ahorros  ', 'CA'],
    ['Inversión', 'I'],
  ])('sin URL muestra las iniciales de «%s»', async (name, initials) => {
    await render(name);
    expect(element.querySelector('img')).toBeNull();
    expect(element.querySelector('.avatar--fallback')?.textContent?.trim()).toBe(initials);
  });

  it('muestra las iniciales si la imagen no carga', async () => {
    await render('Tarjeta de crédito', 'https://example.com/roto.png');
    element.querySelector('img')?.dispatchEvent(new Event('error'));
    await fixture.whenStable();
    expect(element.querySelector('img')).toBeNull();
    expect(element.querySelector('.avatar--fallback')?.textContent?.trim()).toBe('TD');
  });

  it('vuelve a intentar la imagen cuando cambia la URL', async () => {
    await render('Tarjeta', 'https://example.com/roto.png');
    element.querySelector('img')?.dispatchEvent(new Event('error'));
    await fixture.whenStable();

    fixture.componentRef.setInput('src', 'https://example.com/nuevo.png');
    await fixture.whenStable();
    expect(element.querySelector('img')?.getAttribute('src')).toBe('https://example.com/nuevo.png');
  });
});
