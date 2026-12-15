import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { SnackbarService } from '../../services/snackbar';

@Component({
  selector: 'app-snackbar',
  templateUrl: './snackbar.component.html',
  styleUrl: './snackbar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SnackbarComponent {
  protected readonly snackbar = inject(SnackbarService);

  protected readonly messages = computed(() => {
    const message = this.snackbar.message();
    return message ? [message] : [];
  });
}
