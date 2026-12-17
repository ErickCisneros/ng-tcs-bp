import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { SnackbarService } from '../../services/snackbar';

/** Muestra las notificaciones emitidas por {@link SnackbarService}. */
@Component({
  selector: 'app-snackbar',
  imports: [TranslatePipe],
  templateUrl: './snackbar.component.html',
  styleUrl: './snackbar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SnackbarComponent {
  /** Servicio de notificaciones. */
  protected readonly snackbar = inject(SnackbarService);

  /** Mensaje actual como lista, para recorrerlo con `@for` (identificado por `id`) en la plantilla. */
  protected readonly messages = computed(() => {
    const message = this.snackbar.message();
    return message ? [message] : [];
  });
}
