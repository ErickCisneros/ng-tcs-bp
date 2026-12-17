import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { LanguageService } from '../../services/language';

/**
 * Switch ES/EN para cambiar el idioma de la aplicación.
 *
 * @remarks
 * Es un único botón con `role="switch"`: activado significa inglés. La opción activa se
 * resalta con un indicador que se desliza entre «ES» y «EN».
 */
@Component({
  selector: 'app-language-switch',
  imports: [TranslatePipe],
  templateUrl: './language-switch.component.html',
  styleUrl: './language-switch.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanguageSwitchComponent {
  protected readonly language = inject(LanguageService);

  /** `true` cuando el idioma activo es inglés. */
  protected readonly isEnglish = computed(() => this.language.current() === 'en');
}
