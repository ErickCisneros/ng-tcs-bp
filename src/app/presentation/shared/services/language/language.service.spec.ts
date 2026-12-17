import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';
import { DEFAULT_LANGUAGE, LANGUAGE_STORAGE_KEY, LanguageService } from './language.service';

describe('LanguageService', () => {
  let service: LanguageService;
  let translate: TranslateService;

  beforeEach(() => {
    localStorage.clear();
    service = TestBed.inject(LanguageService);
    translate = TestBed.inject(TranslateService);
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('usa el español como idioma predeterminado', () => {
    expect(DEFAULT_LANGUAGE).toBe('es');
    expect(service.current()).toBe('es');
  });

  it('init activa el español cuando no hay idioma guardado', async () => {
    await firstValueFrom(service.init());
    expect(service.current()).toBe('es');
    expect(document.documentElement.lang).toBe('es');
    expect(TestBed.inject(Title).getTitle()).toBe('Productos - Banco Pichincha');
  });

  it('init activa el idioma guardado', async () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'en');
    await firstValueFrom(service.init());
    expect(service.current()).toBe('en');
    expect(document.documentElement.lang).toBe('en');
    expect(TestBed.inject(Title).getTitle()).toBe('Products - Banco Pichincha');
  });

  it('init ignora un idioma guardado no soportado', async () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'fr');
    await firstValueFrom(service.init());
    expect(service.current()).toBe('es');
  });

  it('init usa el predeterminado si el almacenamiento falla', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    await firstValueFrom(service.init());
    expect(service.current()).toBe('es');
  });

  it('use cambia el idioma, lo guarda y traduce los textos', () => {
    service.use('en');
    expect(service.current()).toBe('en');
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('en');
    expect(translate.instant('products.list.add')).toBe('Add');
    expect(document.documentElement.lang).toBe('en');
  });

  it('use cambia el idioma aunque no se pueda guardar', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    service.use('en');
    expect(service.current()).toBe('en');
  });

  it('toggle alterna entre español e inglés', () => {
    service.toggle();
    expect(service.current()).toBe('en');
    service.toggle();
    expect(service.current()).toBe('es');
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('es');
  });

  it('current devuelve el predeterminado si el idioma activo no está soportado', () => {
    translate.use('fr');
    expect(service.current()).toBe('es');
  });
});
