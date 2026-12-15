import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from '@presentation/layout';
// Importación directa (no desde '@presentation/shared'): el barril completo arrastraría
// todos los componentes compartidos al bundle inicial en lugar de a los chunks diferidos.
import { SnackbarComponent } from '@presentation/shared/components/snackbar';

/**
 * Componente raíz de la aplicación.
 *
 * @remarks
 * Renderiza la cabecera, el `router-outlet` con la página activa y el snackbar global
 * de notificaciones.
 */
@Component({
  imports: [RouterOutlet, HeaderComponent, SnackbarComponent],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  /** Título de la aplicación. */
  protected readonly title = signal('ng-tcs-bp');
}
