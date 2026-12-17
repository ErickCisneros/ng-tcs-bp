import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

/** Banner de error con opción de reintentar. */
@Component({
  selector: 'app-error-banner',
  imports: [TranslatePipe],
  templateUrl: './error-banner.component.html',
  styleUrl: './error-banner.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ErrorBannerComponent {
  /** Mensaje de error a mostrar. */
  readonly message = input.required<string>();
  /** Se emite cuando el usuario pulsa «Reintentar». */
  readonly retry = output<void>();
}
