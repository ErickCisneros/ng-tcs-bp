import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { HeaderComponent } from './header.component';

@Component({ template: '' })
class DummyPage {}

describe('HeaderComponent', () => {
  let fixture: ComponentFixture<HeaderComponent>;
  let element: HTMLElement;
  let router: Router;

  const navigate = async (url: string) => {
    await router.navigateByUrl(url);
    await fixture.whenStable();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HeaderComponent],
      providers: [
        provideRouter([
          { path: '', pathMatch: 'full', redirectTo: 'products' },
          { path: 'products', component: DummyPage },
          { path: 'products/new', component: DummyPage },
        ]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HeaderComponent);
    element = fixture.nativeElement;
    router = TestBed.inject(Router);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('muestra el logo del banco', () => {
    expect(element.querySelector('img.logo')?.getAttribute('alt')).toBe('Banco Pichincha');
  });

  it('no muestra el enlace de regreso antes de navegar', () => {
    expect(element.querySelector('.back')).toBeNull();
  });

  it('no muestra el enlace de regreso en el listado', async () => {
    await navigate('/products');
    expect(element.querySelector('.back')).toBeNull();
  });

  it('no muestra el enlace de regreso en el listado con query params o fragmento', async () => {
    await navigate('/products?page=2#top');
    expect(element.querySelector('.back')).toBeNull();
  });

  it('no muestra el enlace de regreso tras redirigir al listado', async () => {
    await navigate('/');
    expect(element.querySelector('.back')).toBeNull();
  });

  it('muestra el enlace de regreso fuera del listado', async () => {
    await navigate('/products/new');
    const back = element.querySelector('.back');
    expect(back?.textContent).toContain('Regresar');
    expect(back?.getAttribute('href')).toBe('/products');
  });

  it('muestra el switch de idioma a la derecha', () => {
    expect(element.querySelector('.header__end app-language-switch')).not.toBeNull();
  });

  it('traduce el enlace de regreso al cambiar de idioma', async () => {
    await navigate('/products/new');
    TestBed.inject(TranslateService).use('en');
    await fixture.whenStable();
    expect(element.querySelector('.back')?.textContent).toContain('Back');
  });
});
