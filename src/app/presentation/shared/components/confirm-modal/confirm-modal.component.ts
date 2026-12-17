import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  input,
  output,
  viewChild,
} from '@angular/core';
import { InterpolationParameters, TranslatePipe } from '@ngx-translate/core';

/**
 * Modal de confirmación basado en el elemento nativo `<dialog>`.
 *
 * @remarks
 * Mientras `busy` es `true` no se puede cancelar (ni con Escape ni con clic en el fondo).
 */
@Component({
  selector: 'app-confirm-modal',
  imports: [TranslatePipe],
  templateUrl: './confirm-modal.component.html',
  styleUrl: './confirm-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmModalComponent {
  /** Controla si el modal está abierto. */
  readonly open = input(false);
  /** Clave de traducción del mensaje de confirmación. */
  readonly message = input.required<string>();
  /** Valores interpolados en el mensaje. */
  readonly messageParams = input<InterpolationParameters>();
  /** Clave de traducción del botón de confirmación. */
  readonly confirmLabel = input('common.confirm');
  /** Clave de traducción del botón de cancelación. */
  readonly cancelLabel = input('common.cancel');
  /** Indica que la acción confirmada está en curso. */
  readonly busy = input(false);
  /** Clave de traducción del error a mostrar dentro del modal, o `null`. */
  readonly errorMessage = input<string | null>(null);

  /** Se emite al confirmar. */
  readonly confirmed = output<void>();
  /** Se emite al cancelar. */
  readonly cancelled = output<void>();

  /** Elemento `<dialog>` nativo. */
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  /** Abre o cierra el `<dialog>` según el input `open`. */
  private readonly syncWithOpenState = effect(() => {
    const element = this.dialog().nativeElement;
    if (this.open() && !element.open) {
      element.showModal();
    } else if (!this.open() && element.open) {
      element.close();
    }
  });

  /**
   * Intercepta la cancelación nativa (tecla Escape) para delegarla en {@link ConfirmModalComponent.requestCancel}.
   *
   * @param event - Evento `cancel` del diálogo.
   */
  protected onNativeCancel(event: Event): void {
    event.preventDefault();
    this.requestCancel();
  }

  /**
   * Cancela al hacer clic en el fondo, fuera del contenido.
   *
   * @param event - Evento de clic.
   */
  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) {
      this.requestCancel();
    }
  }

  /** Emite `cancelled` si no hay una acción en curso. */
  protected requestCancel(): void {
    if (!this.busy()) {
      this.cancelled.emit();
    }
  }
}
