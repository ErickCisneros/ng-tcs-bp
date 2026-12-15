import { Component, input, output } from '@angular/core';

/** Banner de error con opción de reintentar. */
@Component({
  imports: [],
  selector: 'app-error-banner',
  styleUrl: './error-banner.scss',
  templateUrl: './error-banner.html',
})
export class ErrorBanner {
  /** Mensaje de error a mostrar. */
  readonly message = input.required<string>();
  /** Se emite cuando el usuario pulsa «Reintentar». */
  readonly retry = output<void>();
}
