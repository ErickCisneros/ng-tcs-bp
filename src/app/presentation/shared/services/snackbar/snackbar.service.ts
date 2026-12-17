import { Injectable, signal } from '@angular/core';
import { InterpolationParameters } from '@ngx-translate/core';

/** Notificación mostrada en el snackbar. */
export interface SnackbarMessage {
  /** Identificador único, para distinguir mensajes consecutivos con el mismo texto. */
  id: number;
  /** Clave de traducción del texto (un texto sin clave se muestra tal cual). */
  text: string;
  /** Valores interpolados en la traducción. */
  params?: InterpolationParameters;
}

/** Tiempo (ms) que permanece visible cada notificación. */
const DURATION_MS = 4000;

/**
 * Servicio global para mostrar notificaciones breves (snackbar).
 *
 * @remarks
 * Solo muestra un mensaje a la vez: uno nuevo reemplaza al anterior.
 */
@Injectable({ providedIn: 'root' })
export class SnackbarService {
  /** Siguiente identificador de mensaje. */
  private nextId = 0;
  /** Temporizador del cierre automático. */
  private timer: ReturnType<typeof setTimeout> | undefined;
  /** Mensaje visible actualmente. */
  private readonly current = signal<SnackbarMessage | null>(null);

  /** Mensaje visible actualmente (solo lectura), o `null`. */
  readonly message = this.current.asReadonly();

  /**
   * Muestra una notificación que se cierra automáticamente.
   *
   * @param text - Clave de traducción del texto de la notificación.
   * @param params - Valores interpolados en la traducción.
   */
  show(text: string, params?: InterpolationParameters): void {
    clearTimeout(this.timer);
    this.current.set({ id: this.nextId++, text, params });
    this.timer = setTimeout(() => this.dismiss(), DURATION_MS);
  }

  /** Cierra la notificación actual. */
  dismiss(): void {
    clearTimeout(this.timer);
    this.current.set(null);
  }
}
