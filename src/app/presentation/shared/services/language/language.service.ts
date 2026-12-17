import { DOCUMENT, Injectable, computed, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';
import { Observable, tap } from 'rxjs';

/** Idiomas que soporta la aplicación. */
export const SUPPORTED_LANGUAGES = ['es', 'en'] as const;

/** Idioma soportado por la aplicación. */
export type AppLanguage = (typeof SUPPORTED_LANGUAGES)[number];

/** Idioma que se muestra la primera vez o si el guardado no es válido. */
export const DEFAULT_LANGUAGE: AppLanguage = 'es';

/** Clave de `localStorage` donde se recuerda el idioma elegido. */
export const LANGUAGE_STORAGE_KEY = 'bp-language';

/**
 * Indica si un valor es un idioma soportado.
 *
 * @param value - Valor a comprobar.
 * @returns `true` si `value` está en {@link SUPPORTED_LANGUAGES}.
 */
const isSupported = (value: unknown): value is AppLanguage =>
  SUPPORTED_LANGUAGES.includes(value as AppLanguage);

/**
 * Gestiona el idioma activo de la aplicación sobre `ngx-translate`.
 *
 * @remarks
 * Recuerda la elección en `localStorage` y mantiene sincronizados el atributo `lang`
 * del documento y el título de la pestaña.
 */
@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly translate = inject(TranslateService);
  private readonly document = inject(DOCUMENT);
  private readonly title = inject(Title);

  /** Idioma activo; {@link DEFAULT_LANGUAGE} mientras no se haya cargado ninguno. */
  readonly current = computed<AppLanguage>(() => {
    const lang = this.translate.currentLang();
    return isSupported(lang) ? lang : DEFAULT_LANGUAGE;
  });

  /**
   * Activa el idioma guardado (o el predeterminado).
   *
   * @returns Observable que completa cuando las traducciones están cargadas; se usa como
   * inicializador de la aplicación para no mostrar claves sin traducir.
   */
  init(): Observable<unknown> {
    return this.apply(this.readStoredLanguage() ?? DEFAULT_LANGUAGE);
  }

  /**
   * Cambia al idioma indicado y lo recuerda.
   *
   * @param lang - Idioma a activar.
   */
  use(lang: AppLanguage): void {
    this.writeStoredLanguage(lang);
    this.apply(lang).subscribe();
  }

  /** Alterna entre español e inglés. */
  toggle(): void {
    this.use(this.current() === 'es' ? 'en' : 'es');
  }

  /**
   * Carga el idioma y actualiza el documento cuando sus traducciones están listas.
   *
   * @param lang - Idioma a activar.
   * @returns Observable de la carga de traducciones.
   */
  private apply(lang: AppLanguage): Observable<unknown> {
    return this.translate.use(lang).pipe(
      tap(() => {
        this.document.documentElement.lang = lang;
        this.title.setTitle(this.translate.instant('app.title'));
      }),
    );
  }

  /** Lee el idioma guardado; `null` si no hay uno válido o el almacenamiento falla. */
  private readStoredLanguage(): AppLanguage | null {
    try {
      const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
      return isSupported(stored) ? stored : null;
    } catch {
      return null;
    }
  }

  /** Guarda el idioma; si el almacenamiento no está disponible, solo dura la sesión. */
  private writeStoredLanguage(lang: AppLanguage): void {
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
    } catch {
      // Navegación privada o almacenamiento bloqueado: el idioma no se recuerda.
    }
  }
}
