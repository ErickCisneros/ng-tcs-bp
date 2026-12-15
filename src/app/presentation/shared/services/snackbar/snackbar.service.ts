import { Injectable, signal } from '@angular/core';

/** Notificación mostrada en el snackbar. */
export interface SnackbarMessage {
  /** Identificador único, para distinguir mensajes consecutivos con el mismo texto. */
  id: number;
  /** Texto de la notificación. */
  text: string;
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
   * @param text - Texto de la notificación.
   */
  show(text: string): void {
    clearTimeout(this.timer);
    this.current.set({ id: this.nextId++, text });
    this.timer = setTimeout(() => this.dismiss(), DURATION_MS);
  }

  /** Cierra la notificación actual. */
  dismiss(): void {
    clearTimeout(this.timer);
    this.current.set(null);
  }
}
