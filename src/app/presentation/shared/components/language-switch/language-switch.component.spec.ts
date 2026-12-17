import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LANGUAGE_STORAGE_KEY, LanguageService } from '../../services/language';
import { LanguageSwitchComponent } from './language-switch.component';

describe('LanguageSwitchComponent', () => {
  let fixture: ComponentFixture<LanguageSwitchComponent>;
  let button: HTMLButtonElement;

  const options = () =>
    [...fixture.nativeElement.querySelectorAll('.switch__option')] as HTMLElement[];

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [LanguageSwitchComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(LanguageSwitchComponent);
    await fixture.whenStable();
    button = fixture.nativeElement.querySelector('button');
  });

  afterEach(() => localStorage.clear());

  it('es un switch accesible, desactivado en español', () => {
    expect(button.getAttribute('role')).toBe('switch');
    expect(button.getAttribute('aria-checked')).toBe('false');
    expect(button.getAttribute('aria-label')).toBe('Inglés');
    expect(button.title).toBe('Cambiar idioma');
  });

  it('muestra las opciones ES y EN con ES resaltada', () => {
    expect(options().map((option) => option.textContent?.trim())).toEqual(['ES', 'EN']);
    expect(options()[0].classList).toContain('switch__option--active');
    expect(options()[1].classList).not.toContain('switch__option--active');
  });

  it('cambia a inglés al pulsarlo y vuelve a español al pulsarlo otra vez', async () => {
    button.click();
    await fixture.whenStable();
    expect(TestBed.inject(LanguageService).current()).toBe('en');
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('en');
    expect(button.getAttribute('aria-checked')).toBe('true');
    expect(button.classList).toContain('switch--en');
    expect(button.getAttribute('aria-label')).toBe('English');
    expect(options()[1].classList).toContain('switch__option--active');

    button.click();
    await fixture.whenStable();
    expect(button.getAttribute('aria-checked')).toBe('false');
    expect(button.getAttribute('aria-label')).toBe('Inglés');
  });
});
