import { Component, input, output } from '@angular/core';

/** Banner de error con opción de reintentar. */
@Component({
  imports: [],
  selector: 'app-error-banner',
  styleUrl: './error-banner.component.scss',
  templateUrl: './error-banner.component.html',
})
export class ErrorBannerComponent {
  /** Mensaje de error a mostrar. */
  readonly message = input.required<string>();
  /** Se emite cuando el usuario pulsa «Reintentar». */
  readonly retry = output<void>();
}
